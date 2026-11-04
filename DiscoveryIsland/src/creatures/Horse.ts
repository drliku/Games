import * as THREE from 'three';
import { angleDelta, clamp, dampFactor } from '../core/math';
import type { CollisionWorld } from '../physics/Collision';
import type { QuadrupedClips, QuadrupedInfo } from './QuadrupedRig';

export type HorseState = 'idle' | 'graze' | 'walk' | 'happy' | 'gallop';

/**
 * What the horse is doing:
 *  - free:   its own little routine (stand, graze, maybe wander within `bounds`)
 *  - follow: trotting after the player (being led home)
 *  - path:   walking a list of points (into or out of its stall)
 *  - ridden: carrying the player, positioned by the riding code
 */
export type HorseMode = 'free' | 'follow' | 'path' | 'ridden';

export interface Area {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export interface HorseWorld {
  bounds: Area;
  /** Round obstacles horses steer around (trough, shelter…). */
  obstacles: ReadonlyArray<{ x: number; z: number; r: number }>;
  herd: ReadonlyArray<Horse>;
  player: THREE.Vector3;
  rng: () => number;
  /** When set, horses out of their stall slide around trees, fences and walls. */
  collision?: CollisionWorld;
}

/**
 * One horse: the imported model on a pivot that turns its "forward" to +Z,
 * an AnimationMixer with the procedural clips, and a small behaviour loop
 * (stand, graze, wander, follow, be ridden, react happily when petted).
 */
export class Horse {
  readonly root = new THREE.Group();
  readonly mixer: THREE.AnimationMixer;
  yaw: number;
  state: HorseState = 'idle';
  mode: HorseMode = 'free';
  /** Stabled horses stay in their stall; only free-roaming horses wander. */
  wander = true;
  /** Overrides the herd's area (e.g. the runaway's meadow). */
  bounds: Area | null = null;
  /** Height of the saddle above the ground (world units), measured from the mesh. */
  backHeight = 1.4;
  /** Current ground speed (world units/s). */
  speed = 0;
  /** Following: how far behind the leader the horse is along their trail (set by the caller). */
  followGap: number | null = null;
  /** Ground speed actually achieved last frame (after sliding along obstacles). */
  movedSpeed = 0;
  /** How far in front of the model's origin the saddle sits (world units, along the body). */
  readonly seatOffset: number;

  readonly walkSpeed: number;
  readonly gallopSpeed: number;
  private actions: Record<HorseState, THREE.AnimationAction>;
  private current: THREE.AnimationAction;
  private timer: number;
  private target = new THREE.Vector2();
  private tmp = new THREE.Vector2();
  private followTarget: THREE.Vector3 | null = null;
  private path: THREE.Vector2[] = [];
  private pathDone: (() => void) | null = null;
  private pathFace: number | null = null;

  constructor(
    model: THREE.Object3D,
    info: QuadrupedInfo,
    clips: QuadrupedClips,
    readonly scale: number,
    x: number,
    z: number,
    yaw: number,
    rng: () => number,
  ) {
    const pivot = new THREE.Group();
    pivot.rotation.y = -Math.atan2(info.forward.x, info.forward.z); // model forward → +Z
    pivot.add(model);
    this.root.add(pivot);
    this.root.scale.setScalar(scale);
    this.root.position.set(x, 0, z);
    this.yaw = yaw;
    this.root.rotation.y = yaw;
    this.walkSpeed = clips.walkSpeed * scale;
    this.gallopSpeed = clips.gallopSpeed * scale;
    this.seatOffset = info.centre.dot(info.forward) * scale;

    this.mixer = new THREE.AnimationMixer(model);
    this.actions = {
      idle: this.mixer.clipAction(clips.idle),
      graze: this.mixer.clipAction(clips.graze),
      walk: this.mixer.clipAction(clips.walk),
      happy: this.mixer.clipAction(clips.happy),
      gallop: this.mixer.clipAction(clips.gallop),
    };
    // Desynchronise the herd so they don't all breathe in unison.
    this.current = this.actions.idle;
    this.current.play();
    this.current.time = rng() * clips.idle.duration;
    this.timer = 1 + rng() * 4;
  }

  get x(): number {
    return this.root.position.x;
  }

  get z(): number {
    return this.root.position.z;
  }

  /** Body length / half-width in world units (models are ~2.2 long, ~0.6 wide). */
  get bodyRadius(): number {
    return 0.42 * this.scale;
  }

  /** Two circles along the body: what the player bumps into. */
  bodyCircles(out: Array<{ x: number; z: number; r: number }>, start: number): void {
    const fx = Math.sin(this.yaw);
    const fz = Math.cos(this.yaw);
    const off = 0.5 * this.scale;
    out[start] = { x: this.x + fx * off, z: this.z + fz * off, r: this.bodyRadius };
    out[start + 1] = { x: this.x - fx * off, z: this.z - fz * off, r: this.bodyRadius };
  }

  /** Petted by the player: turn a little toward them and toss the head happily. */
  pet(player: THREE.Vector3): void {
    const toPlayer = Math.atan2(player.x - this.x, player.z - this.z);
    this.yaw += angleDelta(this.yaw, toPlayer) * 0.35;
    this.root.rotation.y = this.yaw;
    this.setState('happy', 2.4);
  }

  /** Trot after `target` (kept up to date by the caller), stopping a little behind it. */
  follow(target: THREE.Vector3): void {
    this.mode = 'follow';
    this.followTarget = target;
  }

  /** Walk through the points (ignoring the herd area), then optionally turn to `faceYaw`. */
  walkPath(points: Array<{ x: number; z: number }>, onDone?: () => void, faceYaw?: number): void {
    this.mode = 'path';
    this.path = points.map((p) => new THREE.Vector2(p.x, p.z));
    this.pathDone = onDone ?? null;
    this.pathFace = faceYaw ?? null;
  }

  /** Stand still and do the free routine here. */
  stay(): void {
    this.mode = 'free';
    this.followTarget = null;
    this.path = [];
    this.speed = 0;
    this.setState('idle', 2 + Math.random() * 2);
  }

  /** Jump to a spot instantly (e.g. back into the stall on restart). */
  place(x: number, z: number, yaw: number): void {
    this.root.position.set(x, 0, z);
    this.yaw = yaw;
    this.root.rotation.y = yaw;
    this.stay();
  }

  /** Carrying the player: follow their position and heading, and pick a gait from their speed. */
  ride(x: number, z: number, yaw: number, speed: number, dt: number): void {
    this.mode = 'ridden';
    // (x, z) is where the rider sits; the model's origin is offset along the body.
    this.root.position.set(x - Math.sin(yaw) * this.seatOffset, 0, z - Math.cos(yaw) * this.seatOffset);
    this.yaw = yaw;
    this.root.rotation.y = yaw;
    this.speed = speed;
    this.gait(speed);
    this.mixer.update(dt);
  }

  update(dt: number, world: HorseWorld): void {
    if (this.mode === 'ridden') return; // driven by ride()
    this.timer -= dt;

    if (this.mode === 'follow') this.updateFollow(dt, world);
    else if (this.mode === 'path') this.updatePath(dt);
    else {
      // Curious: a visitor at the stall door makes a grazing horse lift its head.
      const headX = this.x + Math.sin(this.yaw) * 1.3 * this.scale;
      const headZ = this.z + Math.cos(this.yaw) * 1.3 * this.scale;
      const near = Math.hypot(world.player.x - headX, world.player.z - headZ) < 2.4;
      if (near && this.state === 'graze') this.setState('idle', 3 + world.rng() * 2);
      else if (near && this.state === 'idle' && this.timer < 1) this.timer = 1.5;

      if (this.state === 'walk') this.wanderStep(dt, world);
      else if (this.timer <= 0) this.decide(world);
      if (this.state === 'walk') this.actions.walk.timeScale = Math.max(0.4, this.speed / this.walkSpeed);
    }

    this.root.rotation.y = this.yaw;
    this.mixer.update(dt);
  }

  // ---------------------------------------------------------------------------

  /** Idle, walk or gallop with playback matched to the ground speed. */
  private gait(speed: number): void {
    if (speed < 0.2) {
      if (this.state !== 'idle' && this.state !== 'graze' && this.state !== 'happy') this.setState('idle', 3);
      return;
    }
    if (speed < this.walkSpeed * 1.7) {
      if (this.state !== 'walk') this.setState('walk', 999);
      this.actions.walk.timeScale = clamp(speed / this.walkSpeed, 0.45, 1.9);
    } else {
      if (this.state !== 'gallop') this.setState('gallop', 999);
      this.actions.gallop.timeScale = clamp(speed / this.gallopSpeed, 0.6, 1.6);
    }
  }

  private updateFollow(dt: number, world: HorseWorld): void {
    const t = this.followTarget;
    if (!t) return this.stay();
    const dx = t.x - this.x;
    const dz = t.z - this.z;
    const dist = this.followGap ?? Math.hypot(dx, dz);
    const stopAt = 2.6 * this.scale;
    // Speed grows with the gap: walk when close, gallop to catch up.
    const want = dist < stopAt ? 0 : clamp((dist - stopAt) * 1.6, this.walkSpeed * 0.6, this.gallopSpeed * 1.2);
    this.moveToward(Math.atan2(dx, dz), want, dt, world, 2.8);
    this.gait(this.speed);
  }

  private updatePath(dt: number): void {
    const next = this.path[0];
    if (!next) {
      if (this.pathFace !== null) {
        const diff = angleDelta(this.yaw, this.pathFace);
        this.yaw += clamp(diff, -2 * dt, 2 * dt);
        this.gait(0);
        if (Math.abs(diff) > 0.05) return;
      }
      const done = this.pathDone;
      this.pathDone = null;
      this.stay();
      done?.();
      return;
    }
    const dx = next.x - this.x;
    const dz = next.y - this.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.35) {
      this.path.shift();
      return;
    }
    // Stall paths squeeze past walls, so no collision sliding here.
    this.moveToward(Math.atan2(dx, dz), this.walkSpeed * (dist < 1 ? 0.6 : 1), dt, null, 2.4);
    this.gait(this.speed);
  }

  /** Turn toward `heading` and accelerate to `want`, sliding around obstacles when a world is given. */
  private moveToward(heading: number, want: number, dt: number, world: HorseWorld | null, turnRate: number): void {
    const diff = angleDelta(this.yaw, heading);
    this.yaw += clamp(diff, -turnRate * dt, turnRate * dt);
    const target = Math.abs(diff) > 1.2 ? want * 0.3 : want;
    this.speed += (target - this.speed) * dampFactor(target > this.speed ? 2.5 : 5, dt);
    const p = this.root.position;
    let nx = p.x + Math.sin(this.yaw) * this.speed * dt;
    let nz = p.z + Math.cos(this.yaw) * this.speed * dt;
    if (world?.collision) {
      const r = world.collision.resolve(nx, nz, 0.5 * this.scale);
      nx = r.x;
      nz = r.z;
    }
    this.movedSpeed = dt > 0 ? Math.hypot(nx - p.x, nz - p.z) / dt : 0;
    p.x = nx;
    p.z = nz;
  }

  private decide(world: HorseWorld): void {
    const r = world.rng();
    if (this.wander && this.state !== 'walk' && r < 0.45 && this.pickTarget(world)) {
      this.setState('walk', 12);
    } else if (r < 0.75) {
      this.setState('graze', 5 + world.rng() * 7);
    } else {
      this.setState('idle', 3 + world.rng() * 5);
    }
  }

  private pickTarget(world: HorseWorld): boolean {
    const b = this.bounds ?? world.bounds;
    for (let i = 0; i < 24; i++) {
      const x = b.x0 + world.rng() * (b.x1 - b.x0);
      const z = b.z0 + world.rng() * (b.z1 - b.z0);
      const d = Math.hypot(x - this.x, z - this.z);
      if (d < 2 || d > 8) continue;
      if (world.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1)) continue;
      if (world.collision?.overlaps(x, z, 0.8)) continue;
      // A free spot: not right on top of a herd-mate (the paddock is cosy, so be lenient).
      if (world.herd.some((h) => h !== this && Math.hypot(h.x - x, h.z - z) < 1.5 * this.scale)) continue;
      this.target.set(x, z);
      return true;
    }
    return false;
  }

  private wanderStep(dt: number, world: HorseWorld): void {
    const p = this.root.position;
    const to = this.tmp.set(this.target.x - p.x, this.target.y - p.z);
    const dist = to.length();
    if (dist < 0.6 || this.timer <= 0) {
      this.setState(world.rng() < 0.5 ? 'graze' : 'idle', 4 + world.rng() * 6);
      return;
    }
    to.multiplyScalar(1 / dist);

    // Steer around herd-mates and obstacles.
    const avoid = new THREE.Vector2();
    for (const h of world.herd) {
      if (h === this) continue;
      const dx = p.x - h.x;
      const dz = p.z - h.z;
      const d = Math.hypot(dx, dz);
      const reach = 2.4 * this.scale;
      if (d > 0.001 && d < reach) avoid.add(new THREE.Vector2(dx / d, dz / d).multiplyScalar((reach - d) / reach));
    }
    for (const o of world.obstacles) {
      const dx = p.x - o.x;
      const dz = p.z - o.z;
      const d = Math.hypot(dx, dz);
      const reach = o.r + 1.2;
      if (d > 0.001 && d < reach) avoid.add(new THREE.Vector2(dx / d, dz / d).multiplyScalar(1.5 * (reach - d) / reach));
    }
    to.add(avoid.multiplyScalar(1.4)).normalize();

    // Turn slowly like a big animal; walk slower while turning.
    const desired = Math.atan2(to.x, to.y);
    const diff = angleDelta(this.yaw, desired);
    const maxTurn = 1.4 * dt;
    this.yaw += Math.max(-maxTurn, Math.min(maxTurn, diff));
    let targetSpeed = this.walkSpeed * (Math.abs(diff) > 1 ? 0.35 : 1);

    // Don't walk into the player: wait politely.
    const ahead = new THREE.Vector2(p.x + Math.sin(this.yaw) * 1.4 * this.scale, p.z + Math.cos(this.yaw) * 1.4 * this.scale);
    if (Math.hypot(world.player.x - ahead.x, world.player.z - ahead.y) < 1.1 * this.scale) targetSpeed = 0;

    this.speed += (targetSpeed - this.speed) * dampFactor(3, dt);
    let nx = p.x + Math.sin(this.yaw) * this.speed * dt;
    let nz = p.z + Math.cos(this.yaw) * this.speed * dt;
    if (world.collision && this.bounds) {
      const r = world.collision.resolve(nx, nz, 0.5 * this.scale);
      nx = r.x;
      nz = r.z;
    }
    const b = this.bounds ?? world.bounds;
    p.x = Math.min(b.x1, Math.max(b.x0, nx));
    p.z = Math.min(b.z1, Math.max(b.z0, nz));
  }

  private setState(state: HorseState, duration: number): void {
    this.timer = duration;
    if (state !== 'walk' && state !== 'gallop' && this.mode === 'free') this.speed = 0;
    const next = this.actions[state];
    if (state === this.state) {
      if (state === 'happy') next.time = 0; // petted again: restart the toss
      return;
    }
    next.reset().setEffectiveWeight(1).play();
    if (state === 'happy') next.setLoop(THREE.LoopRepeat, Infinity);
    const fade = state === 'graze' || this.state === 'graze' ? 0.8 : state === 'happy' ? 0.2 : 0.35;
    this.current.crossFadeTo(next, fade, false);
    this.current = next;
    this.state = state;
  }
}
