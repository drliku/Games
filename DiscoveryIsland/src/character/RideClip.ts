import * as THREE from 'three';
import { shortBoneName } from './CharacterLoader';

/**
 * The character asset has no riding animation, so this authors a seated
 * riding pose as a skeletal clip on the real bones: thighs forward and apart
 * around the horse's barrel, knees bent, a slight forward lean, and both hands
 * forward on the reins, plus a gentle breathing motion.
 *
 * Limbs are aimed in model space (forward = +Z, up = +Y), so it works for any
 * Mixamo-style rig whatever its bones' local axes are. Must be built while the
 * skeleton is in its rest pose.
 */
export function createRideClip(root: THREE.Object3D, duration = 4): THREE.AnimationClip {
  const bones = new Map<string, THREE.Bone>();
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.set(shortBoneName(o.name), o as THREE.Bone);
  });
  const saved = new Map<THREE.Bone, THREE.Quaternion>();
  for (const b of bones.values()) saved.set(b, b.quaternion.clone());

  root.updateMatrixWorld(true);
  const rootInv = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  const v = new THREE.Vector3();

  /** Rotate `bone` so the direction to `child` points along `dir` (model space). */
  const aim = (boneName: string, childName: string, dir: THREE.Vector3) => {
    const bone = bones.get(boneName);
    const child = bones.get(childName);
    if (!bone || !child) return;
    root.updateMatrixWorld(true);
    const from = child.getWorldPosition(v.clone()).sub(bone.getWorldPosition(new THREE.Vector3())).applyQuaternion(rootInv).normalize();
    const to = dir.clone().normalize();
    const delta = new THREE.Quaternion().setFromUnitVectors(from, to); // model space
    // Convert the model-space rotation into the bone's parent-relative frame.
    const boneInModel = rootInv.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    const local = boneInModel.clone().invert().multiply(delta).multiply(boneInModel);
    bone.quaternion.multiply(local);
  };

  for (const [s, side] of [[1, 'Left'], [-1, 'Right']] as const) {
    // Model's left is +X for a character facing +Z.
    aim(`${side}UpLeg`, `${side}Leg`, new THREE.Vector3(s * 0.42, -0.42, 0.8));
    aim(`${side}Leg`, `${side}Foot`, new THREE.Vector3(s * 0.12, -0.96, -0.12));
    aim(`${side}Foot`, `${side}ToeBase`, new THREE.Vector3(s * 0.1, -0.2, 1));
    aim(`${side}Arm`, `${side}ForeArm`, new THREE.Vector3(s * 0.25, -0.85, 0.45));
    aim(`${side}ForeArm`, `${side}Hand`, new THREE.Vector3(-s * 0.3, -0.25, 0.92));
  }
  // A small forward lean, eyes back up to the horizon.
  const spine = bones.get('Spine');
  const head = bones.get('Head');
  const lean = (bone: THREE.Bone | undefined, angle: number) => {
    if (!bone) return;
    root.updateMatrixWorld(true);
    const boneInModel = rootInv.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(boneInModel.clone().invert());
    bone.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(axis, angle));
  };
  lean(spine, 0.12);
  lean(head, -0.1);

  // Bake: the pose, with breathing on the chest.
  const posed = new Map<THREE.Bone, THREE.Quaternion>();
  for (const b of bones.values()) posed.set(b, b.quaternion.clone());
  for (const [b, q] of saved) b.quaternion.copy(q);
  root.updateMatrixWorld(true);

  const fps = 10;
  const frames = Math.round(duration * fps);
  const times = new Float32Array(frames + 1);
  for (let i = 0; i <= frames; i++) times[i] = (i / frames) * duration;
  const tracks: THREE.KeyframeTrack[] = [];
  const e = new THREE.Euler();
  const dq = new THREE.Quaternion();
  for (const [name, bone] of bones) {
    const base = posed.get(bone)!;
    const values = new Float32Array((frames + 1) * 4);
    for (let i = 0; i <= frames; i++) {
      const q = base.clone();
      if (name === 'Spine1' || name === 'Spine2') q.multiply(dq.setFromEuler(e.set(Math.sin((times[i] / duration) * Math.PI * 4) * 0.015, 0, 0)));
      q.toArray(values, i * 4);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${bone.name}.quaternion`, times, values));
  }
  return new THREE.AnimationClip('Ride', duration, tracks);
}

/** Height of the hips above the soles in the rest pose (where the rider's seat is). */
export function hipsHeight(root: THREE.Object3D): number {
  let hips: THREE.Bone | null = null;
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone && shortBoneName(o.name) === 'Hips') hips = o as THREE.Bone;
  });
  if (!hips) return 0.9;
  root.updateMatrixWorld(true);
  return (hips as THREE.Bone).getWorldPosition(new THREE.Vector3()).y - root.getWorldPosition(new THREE.Vector3()).y;
}
