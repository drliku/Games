import * as THREE from 'three';
import { CONFIG } from '../config';
import { dampAngle, dampFactor, DEG2RAD } from '../core/math';
import type { Input } from '../core/Input';
import { AnimationController } from '../character/AnimationController';
import type { LoadedCharacter } from '../character/CharacterLoader';
import { STEP_HEIGHT, type CollisionWorld } from '../physics/Collision';

const FIXED_STEP = 1 / 120;

/**
 * Player controller: camera-relative 8-direction movement with acceleration,
 * collision sliding, stepping up/down ledges, jumping with gravity, smooth
 * turning and animation driving.
 *
 * Hierarchy: root (position + yaw) → groundAdjust (foot grounding Y) → model.
 */
export class Player {
  readonly root = new THREE.Group();
  readonly anim: AnimationController;
  readonly velocity = new THREE.Vector3();
  /** Smoothed actual ground speed (after collisions) – drives the animation. */
  speed = 0;
  yaw = 0;
  enabled = true;
  /** Vertical speed (units/s) and whether the feet are on a floor. */
  vy = 0;
  grounded = true;
  /** Seconds since leaving the floor (0 while grounded). */
  airTime = 0;

  onJump: (() => void) | null = null;
  /** Called on touchdown with the downward speed at impact. */
  onLand: ((impactSpeed: number) => void) | null = null;

  private jumpBuffer = 0;
  private coyote = 0;
  private jumpHeld = false;

  private groundAdjust = new THREE.Group();
  private targetYaw = 0;
  private accumulator = 0;
  private forward = new THREE.Vector3();
  private right = new THREE.Vector3();
  /** Normalised world-space move intent this frame (zero when idle). */
  readonly wish = new THREE.Vector3();
  private running = false;

  /** While riding: the horse's walk/gallop speeds and body radius replace the player's. */
  ride: { walkSpeed: number; runSpeed: number; radius: number; seat: number } | null = null;

  constructor(
    character: LoadedCharacter,
    private input: Input,
    private collision: CollisionWorld,
    private groundAxes: (forward: THREE.Vector3, right: THREE.Vector3) => void,
  ) {
    this.root.name = 'player';
    const s = CONFIG.player.modelScale;
    character.model.scale.setScalar(s);
    this.groundAdjust.add(character.model);
    this.root.add(this.groundAdjust);

    // The controller measures the clips in model space, so build it while the
    // hierarchy is still at the origin.
    this.root.updateMatrixWorld(true);
    this.anim = new AnimationController(character.model, character.clips, character.bones, this.groundAdjust, this.root, { ride: true });
    this.respawn();
  }

  respawn(): void {
    if (this.script) {
      const done = this.script.resolve;
      this.script = null;
      done();
    }
    const sp = CONFIG.player.spawn;
    this.root.position.set(sp.x, 0, sp.z);
    this.yaw = this.targetYaw = sp.facingDeg * DEG2RAD;
    this.root.rotation.y = this.yaw;
    this.velocity.set(0, 0, 0);
    this.speed = 0;
    this.vy = 0;
    this.grounded = true;
    this.airTime = 0;
    this.jumpBuffer = 0;
    this.accumulator = 0;
    this.anim.reset();
  }

  /** A scripted walk (cutscenes): the player follows these points instead of the keyboard. */
  private script: { points: THREE.Vector2[]; timer: number; resolve: () => void } | null = null;

  get scripted(): boolean {
    return this.script !== null;
  }

  /**
   * Walk through the given points with the normal walk animation and
   * collisions; resolves on arrival. Each leg gives up after a short timeout
   * (e.g. if a wall is in the way), so a cutscene can never get stuck.
   */
  walkTo(points: Array<{ x: number; z: number }>): Promise<void> {
    this.script?.resolve();
    return new Promise((resolve) => {
      this.script = { points: points.map((p) => new THREE.Vector2(p.x, p.z)), timer: 0, resolve };
    });
  }

  /** Move instantly (doors, scene changes), standing still and facing `yaw`. */
  teleport(x: number, y: number, z: number, yaw: number): void {
    this.root.position.set(x, y, z);
    this.yaw = this.targetYaw = yaw;
    this.root.rotation.y = yaw;
    this.velocity.set(0, 0, 0);
    this.vy = 0;
    this.grounded = true;
    this.speed = 0;
  }

  update(dt: number): void {
    // Input → world-space wish direction (relative to the fixed camera).
    this.wish.set(0, 0, 0);
    if (this.script) {
      this.followScript(dt);
    } else if (this.enabled) {
      this.groundAxes(this.forward, this.right);
      const i = this.input;
      const fx = (i.isDown('up') ? 1 : 0) - (i.isDown('down') ? 1 : 0);
      const rx = (i.isDown('right') ? 1 : 0) - (i.isDown('left') ? 1 : 0);
      this.wish.addScaledVector(this.forward, fx).addScaledVector(this.right, rx);
      if (this.wish.lengthSq() > 0) this.wish.normalize(); // diagonal ≠ faster
      this.running = i.isDown('run');
      this.jumpHeld = i.isDown('jump');
      // Buffered: a press slightly before landing still jumps.
      if (i.wasPressed('jump') && !this.ride) this.jumpBuffer = CONFIG.player.jumpBuffer;
    } else {
      this.running = false;
      this.jumpHeld = false;
    }

    // Fixed-step simulation: identical feel at 30, 60 or 144 FPS.
    this.accumulator += Math.min(dt, 0.1);
    let moved = 0;
    let simulated = 0;
    while (this.accumulator >= FIXED_STEP) {
      moved += this.step(FIXED_STEP);
      simulated += FIXED_STEP;
      this.accumulator -= FIXED_STEP;
    }

    const actual = simulated > 0 ? moved / simulated : this.speed;
    this.speed += (actual - this.speed) * dampFactor(14, dt);

    this.yaw = dampAngle(this.yaw, this.targetYaw, this.ride ? 4.5 : CONFIG.player.turnSharpness, dt);
    this.root.rotation.y = this.yaw;

    this.airTime = this.grounded ? 0 : this.airTime + dt;
    // A tiny drop (stepping off a kerb) shouldn't flash the jump pose.
    const airborne = !this.grounded && (this.vy > 0 || this.airTime > 0.12);
    this.anim.riding = this.ride !== null;
    this.anim.rideHeight = this.ride?.seat ?? 0;
    this.anim.update(dt, this.speed, this.running, airborne);
  }

  /** Returns distance actually travelled this step. */
  private step(h: number): number {
    const cfg = CONFIG.player;
    const maxSpeed = this.ride ? (this.running ? this.ride.runSpeed : this.ride.walkSpeed) : this.running ? cfg.runSpeed : cfg.walkSpeed;
    const tx = this.wish.x * maxSpeed;
    const tz = this.wish.z * maxSpeed;
    const accelerating = this.wish.lengthSq() > 0;
    // Less grip in the air, so jumps keep their momentum.
    const control = this.grounded ? 1 : cfg.airControl;
    // A horse builds up speed (and slows down) more gradually than a person.
    const grip = this.ride ? 0.25 : 1;
    const k = dampFactor((accelerating ? cfg.acceleration : cfg.deceleration) * control * grip, h);
    this.velocity.x += (tx - this.velocity.x) * k;
    this.velocity.z += (tz - this.velocity.z) * k;
    if (!accelerating && this.velocity.lengthSq() < 1e-4) this.velocity.set(0, 0, 0);

    if (accelerating) this.targetYaw = Math.atan2(this.wish.x, this.wish.z);

    const p = this.root.position;
    const ox = p.x;
    const oz = p.z;
    const res = this.collision.resolve(ox + this.velocity.x * h, oz + this.velocity.z * h, this.ride?.radius ?? cfg.radius, p.y);
    p.x = res.x;
    p.z = res.z;
    this.vertical(h);

    // Kill the velocity component that pushed into an obstacle (prevents "sticky" walls).
    const dx = p.x - ox;
    const dz = p.z - oz;
    const travelled = Math.hypot(dx, dz);
    if (h > 0) {
      const vx = dx / h;
      const vz = dz / h;
      if (vx * vx + vz * vz < this.velocity.lengthSq() * 0.98) {
        this.velocity.x = vx;
        this.velocity.z = vz;
      }
    }
    return travelled;
  }

  private followScript(dt: number): void {
    const s = this.script!;
    const p = this.root.position;
    const target = s.points[0];
    s.timer += dt;
    const dx = target.x - p.x;
    const dz = target.y - p.z;
    const dist = Math.hypot(dx, dz);
    const legTimeout = 0.8 + dist / CONFIG.player.walkSpeed;
    if (dist < 0.12 || s.timer > Math.max(legTimeout, 2.5)) {
      s.points.shift();
      s.timer = 0;
      if (!s.points.length) {
        this.script = null;
        s.resolve();
      }
      return;
    }
    this.wish.set(dx / dist, 0, dz / dist);
    // Ease off near the final point so the stop looks natural.
    if (s.points.length === 1 && dist < 0.5) this.wish.multiplyScalar(Math.max(0.35, dist / 0.5));
    this.running = false;
    this.jumpHeld = false;
  }

  /** Gravity, jumping, landing and walking up/down steps. */
  private vertical(h: number): void {
    const cfg = CONFIG.player;
    const p = this.root.position;
    const floor = this.collision.groundHeight(p.x, p.z);

    if (this.grounded) {
      if (this.jumpBuffer > 0) {
        this.jump();
      } else if (floor <= p.y + STEP_HEIGHT && floor >= p.y - STEP_HEIGHT) {
        p.y = floor; // walk up / down steps
      } else {
        // Walked off a ledge: fall, with a short grace period to still jump.
        this.grounded = false;
        this.coyote = cfg.coyoteTime;
        this.vy = 0;
      }
    } else {
      this.coyote -= h;
      if (this.jumpBuffer > 0 && this.coyote > 0) this.jump();
    }

    if (!this.grounded) {
      // Releasing jump early cuts the arc short; falling is a bit snappier than rising.
      const g = cfg.gravity * (this.vy > 0 ? (this.jumpHeld ? 1 : 2.4) : cfg.fallGravityMultiplier);
      this.vy = Math.max(this.vy - g * h, -cfg.maxFallSpeed);
      p.y += this.vy * h;
      if (p.y <= floor) {
        const impact = -this.vy;
        p.y = floor;
        this.vy = 0;
        this.grounded = true;
        this.onLand?.(impact);
      }
    }
    this.jumpBuffer = Math.max(0, this.jumpBuffer - h);
  }

  private jump(): void {
    this.vy = CONFIG.player.jumpSpeed;
    this.grounded = false;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.onJump?.();
  }
}