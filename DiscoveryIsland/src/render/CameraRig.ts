import * as THREE from 'three';
import { CONFIG } from '../config';
import { angleDelta, clamp, dampAngle, dampFactor, DEG2RAD } from '../core/math';
import type { PixelRenderer } from './PixelRenderer';

/** Camera's collision radius: smaller than the player's, so a probe that starts at the player never begins inside a wall. */
const CAMERA_RADIUS = 0.3;

/**
 * Over-the-shoulder third-person camera (3D-platformer style).
 *
 * - Sits behind and above the player, aiming slightly ahead so the character
 *   stays in the lower third of the frame.
 * - Lazily swings behind the player while they walk *away* from the camera;
 *   strafing or walking toward the camera doesn't spin it, so there's no
 *   "circling" when holding left/right.
 * - Mouse drag orbits (yaw + pitch); auto-follow resumes after a short pause.
 */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  /** Kept for the renderer API; perspective views don't use art-pixel snapping. */
  readonly subTexelOffset = new THREE.Vector2();

  yaw = 0;
  pitch = CONFIG.camera.pitchDeg * DEG2RAD;
  private focus = new THREE.Vector3();
  private swingTarget: number | null = null;
  private dragging = false;
  private lastDrag = -Infinity;
  private lastX = 0;
  private lastY = 0;
  private clock = 0;
  private fwd = new THREE.Vector3();
  private lookAt = new THREE.Vector3();
  private desired = new THREE.Vector3();
  /** 1 = full distance; less while a wall would be behind the camera. */
  private pull = 1;

  /**
   * Returns how far (0–1) the camera can go from the player toward its ideal
   * spot before hitting a building (set by the game once the world exists).
   */
  /** Off during cutscenes: the camera then only pulls in, it doesn't swing around. */
  autoAvoid = true;

  obstacleTest: ((ax: number, az: number, bx: number, bz: number, radius: number) => number) | null = null;

  constructor(private pixel: PixelRenderer, private canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, 0.1, CONFIG.render.fogFar + 25);
    canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  /** Camera-relative movement axes on the ground plane. */
  groundAxes(forward: THREE.Vector3, right: THREE.Vector3): void {
    forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    right.set(-Math.cos(this.yaw), 0, Math.sin(this.yaw));
  }

  /** Point in front of the camera (on the ground) — used to centre the shadow map. */
  groundAhead(distance: number, out: THREE.Vector3): THREE.Vector3 {
    return out.set(this.focus.x + Math.sin(this.yaw) * distance, this.focus.y, this.focus.z + Math.cos(this.yaw) * distance);
  }

  resize(): void {
    const p = this.pixel;
    // The low-res target is padded by a texel on each side; widen the FOV to
    // match so the visible part keeps exactly the configured framing.
    const tanHalf = Math.tan((CONFIG.camera.fov * DEG2RAD) / 2) * (p.lowHeight / p.visibleLowHeight);
    this.camera.fov = (2 * Math.atan(tanHalf)) / DEG2RAD;
    this.camera.aspect = p.lowWidth / p.lowHeight;
    this.camera.updateProjectionMatrix();
  }

  /** Jump directly to a framing (spawn / restart / title). */
  snapTo(target: THREE.Vector3, yaw: number): void {
    this.focus.set(target.x, target.y, target.z);
    this.yaw = yaw;
    this.pitch = CONFIG.camera.pitchDeg * DEG2RAD;
    this.swingTarget = null;
    this.pull = 1;
    this.apply(Infinity);
  }

  /** Smoothly swing around to a yaw (e.g. from the title shot to behind the player). */
  swingTo(yaw: number): void {
    this.swingTarget = yaw;
  }

  getFocus(): THREE.Vector3 {
    return this.focus;
  }

  /**
   * @param target   player position
   * @param playerYaw player facing
   * @param moveDir  normalised world move intent (zero vector when idle)
   */
  update(target: THREE.Vector3, playerYaw: number, moveDir: THREE.Vector3, dt: number): void {
    const cfg = CONFIG.camera;
    this.clock += dt;
    const k = dampFactor(cfg.followSharpness, dt);
    this.focus.x += (target.x - this.focus.x) * k;
    this.focus.z += (target.z - this.focus.z) * k;
    // Height follows more lazily so jumps don't bob the whole view.
    this.focus.y += (target.y - this.focus.y) * dampFactor(4, dt);

    if (this.swingTarget !== null) {
      this.yaw = dampAngle(this.yaw, this.swingTarget, 3.2, dt);
      if (Math.abs(angleDelta(this.yaw, this.swingTarget)) < 0.01 || this.dragging) this.swingTarget = null;
    } else if (!this.dragging && this.clock - this.lastDrag > cfg.dragCooldown && moveDir.lengthSq() > 0) {
      this.groundAxes(this.fwd, this.lookAt);
      // Squared so diagonals only drift the camera gently.
      const forwardness = Math.max(0, moveDir.dot(this.fwd)) ** 2;
      this.yaw = dampAngle(this.yaw, playerYaw, cfg.autoYawSharpness * forwardness, dt);
    }
    this.avoidWalls();
    this.apply(dt);
  }

  dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }

  /** How far (0–1) the camera could pull back at a given yaw before touching a building. */
  private clearanceAt(yaw: number): number {
    if (!this.obstacleTest) return 1;
    const cfg = CONFIG.camera;
    const back = cfg.lookAhead - Math.cos(this.pitch) * cfg.distance; // negative: behind the player
    return this.obstacleTest(
      this.focus.x,
      this.focus.z,
      this.focus.x + Math.sin(yaw) * back,
      this.focus.z + Math.cos(yaw) * back,
      CAMERA_RADIUS,
    );
  }

  /** True when the ideal camera spot at this yaw is at least ~2 m from any building. */
  private roomyAt(yaw: number): boolean {
    if (!this.obstacleTest) return true;
    const cfg = CONFIG.camera;
    const back = cfg.lookAhead - Math.cos(this.pitch) * cfg.distance;
    const x = this.focus.x + Math.sin(yaw) * back;
    const z = this.focus.z + Math.cos(yaw) * back;
    return this.obstacleTest(x, z, x, z, 2.2) === 1;
  }

  /**
   * With a wall right behind the camera there's no room for a good view, so
   * swing around to the nearest open side (unless the player is steering
   * the camera with the mouse).
   */
  private avoidWalls(): void {
    if (!this.autoAvoid) return;
    if (this.dragging || this.clock - this.lastDrag < CONFIG.camera.dragCooldown) return;
    if (this.swingTarget !== null || this.clearanceAt(this.yaw) >= 0.55) return;
    // Commit to the nearest spot that is reachable *and* has room around it
    // (not hugging a wall); failing that, the clearest direction.
    let best = this.yaw;
    let bestClear = this.clearanceAt(this.yaw);
    for (const step of [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, Math.PI]) {
      for (const dir of [1, -1]) {
        const yaw = this.yaw + step * dir;
        const clear = this.clearanceAt(yaw);
        if (clear >= 0.95 && this.roomyAt(yaw)) {
          this.swingTarget = yaw;
          return;
        }
        if (clear > bestClear + 0.05) {
          best = yaw;
          bestClear = clear;
        }
      }
    }
    if (best !== this.yaw) this.swingTarget = best;
  }

  private apply(dt: number): void {
    const cfg = CONFIG.camera;
    const sy = Math.sin(this.yaw);
    const cy = Math.cos(this.yaw);
    this.lookAt.set(this.focus.x + sy * cfg.lookAhead, this.focus.y + cfg.lookHeight, this.focus.z + cy * cfg.lookAhead);
    const horiz = Math.cos(this.pitch) * cfg.distance;
    this.desired.set(
      this.lookAt.x - sy * horiz,
      this.lookAt.y + Math.sin(this.pitch) * cfg.distance,
      this.lookAt.z - cy * horiz,
    );

    // Camera collision: never end up inside a building. Measure from the
    // player's head (always outside walls) toward the ideal camera spot; snap
    // in immediately when blocked, drift back out gently when clear.
    const hx = this.focus.x;
    const hy = this.focus.y + cfg.lookHeight;
    const hz = this.focus.z;
    const clear = this.obstacleTest ? this.obstacleTest(hx, hz, this.desired.x, this.desired.z, CAMERA_RADIUS) : 1;
    this.pull = clear < this.pull ? clear : this.pull + (clear - this.pull) * dampFactor(2.5, dt);
    this.camera.position.set(
      hx + (this.desired.x - hx) * this.pull,
      // Rise a little when pulled in, so we look over the shoulder instead of into the back.
      hy + (this.desired.y - hy) * this.pull + (1 - this.pull) * 1.3,
      hz + (this.desired.z - hz) * this.pull,
    );
    this.camera.lookAt(this.lookAt);
    this.camera.updateMatrixWorld();
  }

  private onDown = (e: PointerEvent): void => {
    this.dragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.canvas.setPointerCapture?.(e.pointerId);
  };

  private onMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    const s = CONFIG.camera.dragSensitivity;
    this.yaw -= (e.clientX - this.lastX) * s;
    this.pitch = clamp(this.pitch + (e.clientY - this.lastY) * s * 0.7, CONFIG.camera.minPitchDeg * DEG2RAD, CONFIG.camera.maxPitchDeg * DEG2RAD);
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.lastDrag = this.clock;
    this.swingTarget = null;
  };

  private onUp = (): void => {
    if (this.dragging) this.lastDrag = this.clock;
    this.dragging = false;
  };

  private onContextMenu = (e: Event): void => e.preventDefault();
}
