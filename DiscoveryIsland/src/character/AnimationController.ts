import * as THREE from 'three';
import { CONFIG } from '../config';
import { clamp, dampFactor } from '../core/math';
import { createIdleClip } from './IdleClip';
import { createRideClip } from './RideClip';

export type LocomotionState = 'idle' | 'walk' | 'run' | 'air' | 'talk' | 'ride';

const FOOT_BONES = {
  left: ['LeftFoot', 'LeftToeBase'],
  right: ['RightFoot', 'RightToeBase'],
} as const;

/**
 * Drives the character's skeleton:
 *  - idle / walk / run / air state machine with cross-fades,
 *  - an airborne pose for jumps and falls (the flight frame of the Running
 *    clip: the asset has no dedicated jump animation),
 *  - phase-matched walk↔run transitions,
 *  - playback speed matched to the clip's measured stride (no foot sliding),
 *  - foot grounding (keeps the planted foot on the floor),
 *  - footstep events from actual foot contacts.
 */
export class AnimationController {
  readonly mixer: THREE.AnimationMixer;
  private actions: Record<LocomotionState, THREE.AnimationAction>;
  private state: LocomotionState = 'idle';
  /** Ground speed (units/s) at which each clip's feet don't slide. */
  readonly naturalSpeed: Record<'walk' | 'run', number>;

  private bindHeight = new Map<THREE.Bone, number>();
  private feet: Record<'left' | 'right', THREE.Bone[]>;
  private contact = { left: true, right: true };
  private groundOffset = 0;
  private tmp = new THREE.Vector3();

  onFootstep: ((foot: 'left' | 'right') => void) | null = null;
  /** NPCs: use the talking idle while standing still. */
  talking = false;
  /** Seated on a horse: hold the riding pose, lifted to ideHeight (no foot grounding). */
  riding = false;
  rideHeight = 0;

  /**
   * @param model     imported character root (identity transform when constructed)
   * @param offsetNode node whose Y is adjusted for foot grounding
   * @param refNode   node that defines "ground level" (the player root)
   */
  constructor(
    private model: THREE.Object3D,
    clips: THREE.AnimationClip[],
    bones: Map<string, THREE.Bone>,
    private offsetNode: THREE.Object3D,
    private refNode: THREE.Object3D,
    opts: { talk?: boolean; ride?: boolean } = {},
  ) {
    const find = (re: RegExp) => clips.find((c) => re.test(c.name));
    const walk = find(/walk/i);
    const run = find(/run/i) ?? walk;
    if (!walk || !run) throw new Error('Character needs at least a walking animation.');
    // Prefer an authored idle if the asset ever ships one.
    const idle = find(/idle/i) ?? createIdleClip(model, walk);
    // Authored now, while the bones are still in their rest pose.
    const talk = opts.talk ? createIdleClip(model, walk, 6, { talk: true }) : idle;
    const ride = opts.ride ? createRideClip(model) : idle;

    this.feet = {
      left: FOOT_BONES.left.map((n) => bones.get(n)).filter(Boolean) as THREE.Bone[],
      right: FOOT_BONES.right.map((n) => bones.get(n)).filter(Boolean) as THREE.Bone[],
    };

    // Rest-pose heights of the foot bones (the mesh's soles sit on y=0 here).
    model.updateMatrixWorld(true);
    for (const b of [...this.feet.left, ...this.feet.right]) {
      this.bindHeight.set(b, b.getWorldPosition(this.tmp).y - model.getWorldPosition(new THREE.Vector3()).y);
    }

    this.mixer = new THREE.AnimationMixer(model);
    this.naturalSpeed = {
      walk: this.measureGroundSpeed(walk),
      run: run === walk ? this.measureGroundSpeed(walk) * 1.8 : this.measureGroundSpeed(run),
    };
    console.info(
      `[animation] idle: "${idle.name}" (${idle.duration.toFixed(1)}s), natural speeds → walk ${this.naturalSpeed.walk.toFixed(2)} u/s, run ${this.naturalSpeed.run.toFixed(2)} u/s`,
    );

    this.actions = {
      idle: this.mixer.clipAction(idle),
      walk: this.mixer.clipAction(walk),
      run: this.mixer.clipAction(run),
      air: this.mixer.clipAction(find(/jump/i) ?? this.createAirPose(run)),
      talk: this.mixer.clipAction(talk),
      ride: this.mixer.clipAction(ride),
    };
    for (const a of Object.values(this.actions)) a.setLoop(THREE.LoopRepeat, Infinity);
    this.actions.idle.play();
  }

  get current(): LocomotionState {
    return this.state;
  }

  /** Hard reset to idle (restart). */
  reset(): void {
    this.mixer.stopAllAction();
    this.state = 'idle';
    this.actions.idle.reset().play();
    this.groundOffset = 0;
    this.offsetNode.position.y = 0;
  }

  update(dt: number, speed: number, wantsRun: boolean, airborne = false): void {
    let next: LocomotionState = this.riding ? 'ride' : airborne ? 'air' : this.pickState(speed, wantsRun);
    if (next === 'idle' && this.talking) next = 'talk';
    if (next !== this.state) this.transition(next);

    if (CONFIG.animation.matchSpeedToStride) {
      if (this.state === 'walk') this.actions.walk.timeScale = clamp(speed / this.naturalSpeed.walk, 0.55, 1.6);
      if (this.state === 'run') this.actions.run.timeScale = clamp(speed / this.naturalSpeed.run, 0.6, 1.5);
    }

    this.mixer.update(dt);
    if (this.state === 'ride') {
      this.groundOffset = 0;
      this.offsetNode.position.y = this.rideHeight;
      this.contact.left = this.contact.right = true;
      return;
    }
    this.groundFeet(dt, speed);
  }

  private pickState(speed: number, wantsRun: boolean): LocomotionState {
    const { idleThreshold, walkSpeed } = CONFIG.player;
    if (this.state === 'idle' || this.state === 'talk') {
      if (speed < idleThreshold * 1.2) return 'idle';
    } else if (speed < idleThreshold) return 'idle';
    if (wantsRun && speed > walkSpeed * 1.08) return 'run';
    if (this.state === 'run' && speed > walkSpeed * 1.02) return 'run';
    return 'walk';
  }

  private transition(next: LocomotionState): void {
    const from = this.actions[this.state];
    const to = this.actions[next];
    const fade = CONFIG.animation.crossFade;
    to.reset();
    to.enabled = true;
    to.setEffectiveWeight(1);
    // Walk↔run: start the new cycle at the same phase so the feet line up.
    if ((this.state === 'walk' || this.state === 'run') && (next === 'walk' || next === 'run')) {
      const phase = (from.time % from.getClip().duration) / from.getClip().duration;
      to.time = phase * to.getClip().duration;
    }
    to.play();
    const duration = next === 'ride' || this.state === 'ride' ? 0.15 : next === 'air' ? 0.12 : this.state === 'air' ? 0.15 : next === 'idle' ? fade * 1.4 : fade;
    from.crossFadeTo(to, duration, false);
    this.state = next;
  }

  /** Lowest foot is pinned to the ground; also emits footstep events. */
  private groundFeet(dt: number, speed: number): void {
    if (this.state === 'air') {
      // No floor to pin to mid-air; the next touchdown shouldn't count as a step.
      this.groundOffset += (0 - this.groundOffset) * dampFactor(10, dt);
      this.offsetNode.position.y = this.groundOffset;
      this.contact.left = this.contact.right = true;
      return;
    }
    this.refNode.updateMatrixWorld(true);
    const baseY = this.refNode.getWorldPosition(this.tmp).y;
    let minDelta = Infinity;
    const footDelta: Record<'left' | 'right', number> = { left: Infinity, right: Infinity };

    for (const side of ['left', 'right'] as const) {
      for (const bone of this.feet[side]) {
        const y = bone.getWorldPosition(this.tmp).y - baseY - this.groundOffset;
        const d = y - (this.bindHeight.get(bone) ?? 0);
        footDelta[side] = Math.min(footDelta[side], d);
      }
      minDelta = Math.min(minDelta, footDelta[side]);
    }
    if (!Number.isFinite(minDelta)) return;

    const target = clamp(-minDelta, -0.2, 0.2);
    this.groundOffset += (target - this.groundOffset) * dampFactor(18, dt);
    this.offsetNode.position.y = this.groundOffset;

    // Footsteps: a foot "lands" when it returns to the floor.
    for (const side of ['left', 'right'] as const) {
      const h = footDelta[side] + this.groundOffset;
      if (!this.contact[side] && h < 0.03) {
        this.contact[side] = true;
        if (speed > CONFIG.player.idleThreshold && this.state !== 'idle') this.onFootstep?.(side);
      } else if (this.contact[side] && h > 0.07) {
        this.contact[side] = false;
      }
    }
  }

  /**
   * A held pose for jumps/falls: the frame of the run cycle where both feet
   * are highest off the ground (its flight phase), frozen into a clip.
   */
  private createAirPose(run: THREE.AnimationClip): THREE.AnimationClip {
    const mixer = new THREE.AnimationMixer(this.model);
    mixer.clipAction(run).play();
    const feet = [this.feet.left[0], this.feet.right[0]].filter(Boolean);
    let bestT = 0;
    let best = -Infinity;
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * run.duration;
      mixer.setTime(t);
      this.model.updateMatrixWorld(true);
      const lowest = Math.min(...feet.map((b) => b.getWorldPosition(this.tmp).y));
      if (lowest > best) {
        best = lowest;
        bestT = t;
      }
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(this.model);

    const tracks = run.tracks.map((track) => {
      const v = Array.from(track.createInterpolant().evaluate(bestT) as ArrayLike<number>);
      const Track = track.constructor as new (name: string, times: number[], values: number[]) => THREE.KeyframeTrack;
      return new Track(track.name, [0, 1], [...v, ...v]);
    });
    return new THREE.AnimationClip('Air', 1, tracks);
  }

  /**
   * Plays the clip offline and measures how fast the planted foot travels
   * backwards relative to the body: that's the ground speed the clip was
   * authored for.
   */
  private measureGroundSpeed(clip: THREE.AnimationClip): number {
    const mixer = new THREE.AnimationMixer(this.model);
    const action = mixer.clipAction(clip);
    action.play();
    const samples = 120;
    const dt = clip.duration / samples;
    const feet = [this.feet.left[0], this.feet.right[0]].filter(Boolean);
    const frames: { y: number; z: number }[][] = [];
    for (let i = 0; i <= samples; i++) {
      mixer.setTime(i * dt);
      this.model.updateMatrixWorld(true);
      frames.push(
        feet.map((b) => {
          const p = b.getWorldPosition(this.tmp);
          return { y: p.y, z: p.z };
        }),
      );
    }
    // Only frames where a foot is really on the floor (within 2.5 cm of its
    // lowest point) count; this excludes the flight phase of the run cycle.
    const floor = feet.map((_, f) => Math.min(...frames.map((fr) => fr[f].y)));
    let total = 0;
    let count = 0;
    for (let i = 1; i < frames.length; i++) {
      for (let f = 0; f < feet.length; f++) {
        if (frames[i][f].y - floor[f] < 0.025 && frames[i - 1][f].y - floor[f] < 0.025) {
          const v = -(frames[i][f].z - frames[i - 1][f].z) / dt;
          if (v > 0) {
            total += v;
            count++;
          }
        }
      }
    }
    // Bones keep the last sampled pose; the idle action overwrites every bone on its first update.
    action.stop();
    mixer.uncacheRoot(this.model);
    const speed = count ? total / count : 1.4;
    return clamp(speed, 0.5, 8);
  }
}
