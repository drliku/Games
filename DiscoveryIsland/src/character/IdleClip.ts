import * as THREE from 'three';
import { shortBoneName } from './CharacterLoader';

/**
 * The supplied GLB contains "Walking" and "Running" but no idle animation,
 * so we author one here as a proper skeletal keyframe clip:
 *
 *  - Pose: arms, hands, spine and head use the *average* pose of the walk
 *    cycle (relaxed arms-down stance taken from the real motion data); hips
 *    and legs use the rest pose so the character stands straight with both
 *    feet planted.
 *  - Motion: slow breathing on the spine/chest, counter-motion on the neck,
 *    shoulders rising slightly, a gentle head glance and a tiny weight shift.
 *
 * Every track drives real bones through the AnimationMixer, so it blends with
 * the imported clips exactly like any artist-made animation would. It can be
 * swapped for a hand-made idle (e.g. Mixamo "Breathing Idle") later: any clip
 * named "Idle" in the GLB takes priority (see AnimationController).
 */
export function createIdleClip(
  root: THREE.Object3D,
  walk: THREE.AnimationClip,
  duration = 6,
  opts: { talk?: boolean; name?: string } = {},
): THREE.AnimationClip {
  const bones = new Map<string, THREE.Bone>();
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.set(shortBoneName(o.name), o as THREE.Bone);
  });

  const walkAverage = averageQuaternions(walk);
  const isLowerBody = (n: string) => n === 'Hips' || /(UpLeg|Leg|Foot|Toe)/.test(n);
  const bases = new Map<THREE.Bone, THREE.Quaternion>();
  for (const [name, bone] of bones) {
    bases.set(bone, isLowerBody(name) ? bone.quaternion.clone() : walkAverage.get(bone.name) ?? bone.quaternion.clone());
  }
  relaxArms(root, bones, bases);

  const fps = 15;
  const frames = Math.round(duration * fps);
  const times = new Float32Array(frames + 1);
  for (let i = 0; i <= frames; i++) times[i] = (i / frames) * duration;

  const tracks: THREE.KeyframeTrack[] = [];
  const q = new THREE.Quaternion();
  const dq = new THREE.Quaternion();
  const e = new THREE.Euler();
  const TAU = Math.PI * 2;
  const breath = (t: number) => Math.sin((t / duration) * TAU * 2); // two breaths per loop
  const slow = (t: number) => Math.sin((t / duration) * TAU); // one cycle per loop

  // Per-bone procedural offsets (radians, applied in bone-local space).
  const motion: Record<string, (t: number) => [number, number, number]> = {
    Spine: (t) => [breath(t) * 0.012, 0, slow(t) * 0.01],
    Spine1: (t) => [breath(t) * 0.018, 0, 0],
    Spine2: (t) => [breath(t) * 0.022, slow(t) * 0.02, 0],
    Neck: (t) => [-breath(t) * 0.02, 0, 0],
    Head: (t) => [-breath(t) * 0.012 + 0.02, Math.sin((t / duration) * TAU + 1.2) * 0.09, -slow(t) * 0.02],
    LeftShoulder: (t) => [0, 0, breath(t) * 0.02],
    RightShoulder: (t) => [0, 0, -breath(t) * 0.02],
    LeftArm: (t) => [breath(t) * 0.025, 0, 0],
    RightArm: (t) => [breath(t) * 0.025, 0, 0],
    LeftForeArm: (t) => [0, 0, breath(t) * 0.02],
    RightForeArm: (t) => [0, 0, -breath(t) * 0.02],
    Hips: (t) => [0, slow(t) * 0.02, slow(t) * 0.012],
  };

  // Talking variant: animated nods (≈1 per second), torso sway and little shrugs.
  if (opts.talk) {
    const nod = (t: number) => Math.sin((t / duration) * TAU * 6);
    const sway = (t: number) => Math.sin((t / duration) * TAU * 2);
    const shrug = (t: number) => Math.max(0, Math.sin((t / duration) * TAU * 3)) ** 2;
    const extra: Record<string, (t: number) => [number, number, number]> = {
      Head: (t) => [nod(t) * 0.08, sway(t) * 0.12, 0],
      Neck: (t) => [nod(t) * 0.03, 0, 0],
      Spine2: (t) => [0, sway(t) * 0.05, sway(t) * 0.02],
      LeftShoulder: (t) => [0, 0, shrug(t) * 0.08],
      RightShoulder: (t) => [0, 0, -shrug(t) * 0.08],
    };
    for (const [name, fn] of Object.entries(extra)) {
      const baseFn = motion[name];
      motion[name] = (t) => {
        const a = baseFn ? baseFn(t) : [0, 0, 0];
        const b = fn(t);
        return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      };
    }
  }

  for (const [name, bone] of bones) {
    void name;
    const base = bases.get(bone)!;
    const fn = motion[name];
    const values = new Float32Array((frames + 1) * 4);
    for (let i = 0; i <= frames; i++) {
      q.copy(base);
      if (fn) {
        const [x, y, z] = fn(times[i]);
        dq.setFromEuler(e.set(x, y, z));
        q.multiply(dq);
      }
      q.toArray(values, i * 4);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${bone.name}.quaternion`, times, values));
  }

  const hips = bones.get('Hips');
  if (hips) {
    const p = hips.position;
    const values = new Float32Array((frames + 1) * 3);
    for (let i = 0; i <= frames; i++) {
      // Chest rises with each breath → hips dip very slightly.
      values.set([p.x, p.y - 0.004 * (breath(times[i]) * 0.5 + 0.5), p.z], i * 3);
    }
    tracks.push(new THREE.VectorKeyframeTrack(`${hips.name}.position`, times, values));
  }

  return new THREE.AnimationClip(opts.name ?? (opts.talk ? 'Talk' : 'Idle'), duration, tracks);
}

/**
 * Some walk cycles carry the arms well away from the body (bulky outfits), so
 * their average looks like a stiff A-pose. If an upper arm points more than
 * ~20° from straight down in the base pose, rotate it in to ~14°.
 */
function relaxArms(root: THREE.Object3D, bones: Map<string, THREE.Bone>, bases: Map<THREE.Bone, THREE.Quaternion>): void {
  const saved = new Map<THREE.Bone, THREE.Quaternion>();
  for (const [bone, q] of bases) {
    saved.set(bone, bone.quaternion.clone());
    bone.quaternion.copy(q);
  }
  root.updateMatrixWorld(true);
  const down = new THREE.Vector3(0, -1, 0);
  const rootInv = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const side of ['Left', 'Right']) {
    const arm = bones.get(`${side}Arm`);
    const hand = bones.get(`${side}Hand`) ?? bones.get(`${side}ForeArm`);
    if (!arm || !hand) continue;
    const v = hand.getWorldPosition(new THREE.Vector3()).sub(arm.getWorldPosition(new THREE.Vector3())).applyQuaternion(rootInv);
    const angle = v.angleTo(down);
    if (angle < 0.35) continue;
    const axis = new THREE.Vector3().crossVectors(v, down).normalize();
    const armInModel = rootInv.clone().multiply(arm.getWorldQuaternion(new THREE.Quaternion()));
    const localAxis = axis.applyQuaternion(armInModel.invert());
    bases.get(arm)!.multiply(new THREE.Quaternion().setFromAxisAngle(localAxis, angle - 0.24));
  }
  for (const [bone, q] of saved) bone.quaternion.copy(q);
  root.updateMatrixWorld(true);
}

/** Sign-aligned mean of every quaternion track in a clip, keyed by node name. */
function averageQuaternions(clip: THREE.AnimationClip): Map<string, THREE.Quaternion> {
  const out = new Map<string, THREE.Quaternion>();
  for (const track of clip.tracks) {
    if (!track.name.endsWith('.quaternion')) continue;
    const node = track.name.slice(0, -'.quaternion'.length);
    const v = track.values;
    const ref = new THREE.Quaternion(v[0], v[1], v[2], v[3]);
    const acc = new THREE.Vector4();
    for (let i = 0; i < v.length; i += 4) {
      const sign = v[i] * ref.x + v[i + 1] * ref.y + v[i + 2] * ref.z + v[i + 3] * ref.w < 0 ? -1 : 1;
      acc.x += v[i] * sign;
      acc.y += v[i + 1] * sign;
      acc.z += v[i + 2] * sign;
      acc.w += v[i + 3] * sign;
    }
    acc.normalize();
    out.set(node, new THREE.Quaternion(acc.x, acc.y, acc.z, acc.w));
  }
  return out;
}
