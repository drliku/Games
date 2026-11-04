import * as THREE from 'three';

/**
 * Auto-analysis of a four-legged skeleton from its rest pose, plus procedural
 * keyframe clips (idle, graze, walk, happy) authored on those real bones.
 *
 * The horse models ship with an auto-rig (generic "Bone_000…" names and a
 * different bone count per horse) and no animations, so anatomy is found from
 * geometry instead of names:
 *   - feet  = the four lowest bone tips; a leg = the chain from a foot up to
 *             the first branching bone (hip / shoulder)
 *   - head  = the highest bone tip (an ear); neck = its chain back to the spine
 *   - tail  = the remaining tip furthest behind the body
 *   - front = direction from the legs' centre toward the head
 */

export interface LegInfo {
  bones: THREE.Bone[];
  front: boolean;
  left: boolean;
}

export interface QuadrupedInfo {
  root: THREE.Bone;
  /** Model-space unit vectors (y = 0) for the body's forward and left directions. */
  forward: THREE.Vector3;
  lateral: THREE.Vector3;
  legs: LegInfo[];
  neck: THREE.Bone[];
  tail: THREE.Bone[];
  height: number;
  legLength: number;
  /** Model-space point between the four legs (where a rider sits above). */
  centre: THREE.Vector3;
}

const UP = new THREE.Vector3(0, 1, 0);

function boneChildren(b: THREE.Object3D): THREE.Bone[] {
  return b.children.filter((c) => (c as THREE.Bone).isBone) as THREE.Bone[];
}

/** Analyse a model whose transform is identity and whose bones are in rest pose. */
export function analyzeQuadruped(model: THREE.Object3D): QuadrupedInfo | null {
  model.updateMatrixWorld(true);
  const bones: THREE.Bone[] = [];
  model.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.push(o as THREE.Bone);
  });
  if (bones.length < 8) return null;

  const pos = new Map<THREE.Bone, THREE.Vector3>();
  for (const b of bones) pos.set(b, b.getWorldPosition(new THREE.Vector3()));
  const height = Math.max(...bones.map((b) => pos.get(b)!.y));
  const leaves = bones.filter((b) => boneChildren(b).length === 0);
  const root = bones.find((b) => !(b.parent as THREE.Bone)?.isBone)!;

  // Feet: the four lowest tips, and they must actually touch the ground.
  const feet = [...leaves].sort((a, b) => pos.get(a)!.y - pos.get(b)!.y).slice(0, 4).filter((b) => pos.get(b)!.y < height * 0.15);
  if (feet.length < 4) return null;

  const chainUp = (tip: THREE.Bone, stop: (b: THREE.Bone) => boolean): THREE.Bone[] => {
    const chain = [tip];
    let cur = tip.parent as THREE.Bone;
    while (cur?.isBone && !stop(cur)) {
      chain.unshift(cur);
      cur = cur.parent as THREE.Bone;
    }
    return chain;
  };
  const legChains = feet.map((f) => chainUp(f, (b) => boneChildren(b).length > 1));

  // Spine = every ancestor of the leg attachment points.
  const spine = new Set<THREE.Bone>();
  for (const chain of legChains) {
    let cur = chain[0].parent as THREE.Bone;
    while (cur?.isBone) {
      spine.add(cur);
      cur = cur.parent as THREE.Bone;
    }
  }

  const footSet = new Set(feet);
  const others = leaves.filter((l) => !footSet.has(l));
  if (!others.length) return null;
  const headTip = others.reduce((a, b) => (pos.get(a)!.y > pos.get(b)!.y ? a : b));
  const headPath = chainUp(headTip, (b) => spine.has(b));
  const neck = headPath.slice(0, Math.max(1, headPath.length - 2));

  const legCentre = new THREE.Vector3();
  legChains.forEach((c) => legCentre.add(pos.get(c[0])!));
  legCentre.multiplyScalar(1 / legChains.length);
  const forward = pos.get(headTip)!.clone().sub(legCentre).setY(0).normalize();
  const lateral = new THREE.Vector3().crossVectors(UP, forward).normalize();

  // Tail: the remaining tip furthest behind the body.
  const headSet = new Set(headPath);
  let tail: THREE.Bone[] = [];
  const tailCandidates = others.filter((l) => !headSet.has(l) && !chainUp(l, (b) => spine.has(b)).some((b) => headSet.has(b)));
  if (tailCandidates.length) {
    const tip = tailCandidates.reduce((a, b) => (pos.get(a)!.dot(forward) < pos.get(b)!.dot(forward) ? a : b));
    if (pos.get(tip)!.clone().sub(legCentre).dot(forward) < 0) tail = chainUp(tip, (b) => spine.has(b));
  }

  const legs: LegInfo[] = legChains.map((chain) => {
    const top = pos.get(chain[0])!.clone().sub(legCentre);
    return { bones: chain, front: top.dot(forward) > 0, left: top.dot(lateral) > 0 };
  });
  const legLength = Math.max(...legChains.map((c) => pos.get(c[0])!.y - pos.get(c[c.length - 1])!.y));

  return { root, forward, lateral, legs, neck, tail, height, legLength, centre: legCentre.clone().setY(0) };
}

// ---- Clip authoring ---------------------------------------------------------

type AngleFn = (t: number) => number;

/** Collects rotations (about model-space axes) per bone and bakes them into a clip. */
class ClipBuilder {
  private motions = new Map<THREE.Bone, Array<{ axis: THREE.Vector3; angle: AngleFn }>>();
  private positions = new Map<THREE.Bone, { dir: THREE.Vector3; amount: AngleFn }>();

  constructor(private model: THREE.Object3D) {}

  rotate(bone: THREE.Bone | undefined, modelAxis: THREE.Vector3, angle: AngleFn): void {
    if (!bone) return;
    let list = this.motions.get(bone);
    if (!list) this.motions.set(bone, (list = []));
    list.push({ axis: modelAxis.clone().normalize(), angle });
  }

  /** Move a bone along a model-space direction (e.g. a gentle body bob). */
  translate(bone: THREE.Bone, modelDir: THREE.Vector3, amount: AngleFn): void {
    this.positions.set(bone, { dir: modelDir.clone(), amount });
  }

  build(name: string, duration: number, fps = 20): THREE.AnimationClip {
    this.model.updateMatrixWorld(true);
    const frames = Math.max(2, Math.round(duration * fps));
    const times: number[] = [];
    for (let i = 0; i <= frames; i++) times.push((i / frames) * duration);
    const tracks: THREE.KeyframeTrack[] = [];
    const worldQ = new THREE.Quaternion();
    const q = new THREE.Quaternion();
    const dq = new THREE.Quaternion();
    const modelInv = new THREE.Quaternion().copy(this.model.getWorldQuaternion(new THREE.Quaternion())).invert();

    for (const [bone, list] of this.motions) {
      // Express each model-space axis in the bone's own frame (rest pose).
      bone.getWorldQuaternion(worldQ);
      const boneInModel = modelInv.clone().multiply(worldQ).invert();
      const localAxes = list.map((m) => m.axis.clone().applyQuaternion(boneInModel));
      const values: number[] = [];
      for (const t of times) {
        q.copy(bone.quaternion);
        list.forEach((m, i) => q.multiply(dq.setFromAxisAngle(localAxes[i], m.angle(t))));
        values.push(q.x, q.y, q.z, q.w);
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(`${bone.name}.quaternion`, times, values));
    }

    for (const [bone, { dir, amount }] of this.positions) {
      const parent = bone.parent!;
      const base = bone.getWorldPosition(new THREE.Vector3());
      const values: number[] = [];
      for (const t of times) {
        const local = parent.worldToLocal(base.clone().addScaledVector(dir, amount(t)));
        values.push(local.x, local.y, local.z);
      }
      tracks.push(new THREE.VectorKeyframeTrack(`${bone.name}.position`, times, values));
    }
    return new THREE.AnimationClip(name, duration, tracks);
  }
}

/** Sign that makes a positive rotation about `axis` move `tip` along `dir`. */
function signToward(pivot: THREE.Bone, tip: THREE.Bone, axis: THREE.Vector3, dir: THREE.Vector3): number {
  const v = tip.getWorldPosition(new THREE.Vector3()).sub(pivot.getWorldPosition(new THREE.Vector3()));
  return Math.sign(new THREE.Vector3().crossVectors(axis, v).dot(dir)) || 1;
}

const TAU = Math.PI * 2;

export interface QuadrupedClips {
  idle: THREE.AnimationClip;
  graze: THREE.AnimationClip;
  walk: THREE.AnimationClip;
  happy: THREE.AnimationClip;
  gallop: THREE.AnimationClip;
  /** Ground speed (model units/s) at which the walk cycle's hooves don't slide. */
  walkSpeed: number;
  gallopSpeed: number;
}

export function createQuadrupedClips(model: THREE.Object3D, info: QuadrupedInfo): QuadrupedClips {
  const { forward, lateral, legs, neck, tail } = info;
  const down = new THREE.Vector3(0, -1, 0);
  const back = forward.clone().negate();

  const neckSign = neck.length > 0 ? signToward(neck[0], neck[neck.length - 1], lateral, down) : 1;
  const tailRoot = tail[0];

  const addTail = (b: ClipBuilder, amp: number, cycles: number, duration: number) => {
    tail.slice(0, 4).forEach((bone, i) => {
      b.rotate(bone, forward, (t) => amp * (0.6 + i * 0.25) * Math.sin(TAU * cycles * (t / duration) - i * 0.7));
    });
  };

  // --- Idle: slow head nod, a glance to the side, lazy tail swishes, breathing.
  const idleD = 6;
  const idle = new ClipBuilder(model);
  if (neck[0]) idle.rotate(neck[0], lateral, (t) => neckSign * 0.05 * Math.sin(TAU * (t / idleD)));
  const head = neck[neck.length - 1];
  if (head && head !== neck[0]) idle.rotate(head, new THREE.Vector3(0, 1, 0), (t) => 0.18 * Math.sin(TAU * (t / idleD) + 1));
  addTail(idle, 0.22, 2, idleD);
  idle.translate(info.root, new THREE.Vector3(0, 1, 0), (t) => 0.008 * info.height * Math.sin(TAU * 3 * (t / idleD)));

  // --- Graze: neck lowered toward the grass with small nibbling motions.
  const grazeD = 3;
  const graze = new ClipBuilder(model);
  const share = [0.5, 0.3, 0.2, 0.1];
  neck.slice(0, 4).forEach((bone, i) => {
    graze.rotate(bone, lateral, (t) => neckSign * (1.05 * share[i] + (i === 0 ? 0.04 * Math.sin(TAU * 3 * (t / grazeD)) : 0)));
  });
  if (head) graze.rotate(head, lateral, (t) => neckSign * 0.08 * Math.max(0, Math.sin(TAU * 4 * (t / grazeD))));
  addTail(graze, 0.18, 1, grazeD);

  // --- Walk: four-beat lateral gait (LH, LF, RH, RF), knees fold on the swing.
  const walkD = 1.2;
  const walk = new ClipBuilder(model);
  const phaseOf = (leg: LegInfo) => (leg.left ? 0 : 0.5) + (leg.front ? 0.25 : 0);
  const swingAmp = 0.34;
  for (const leg of legs) {
    const [upper, ...rest] = leg.bones;
    const foot = leg.bones[leg.bones.length - 1];
    const phase = phaseOf(leg);
    const swing = signToward(upper, foot, lateral, forward);
    walk.rotate(upper, lateral, (t) => swing * swingAmp * (leg.front ? 1 : 0.85) * Math.sin(TAU * (t / walkD - phase)));
    // Knee/hock: the joint around 40% of the leg height folds the hoof back while it swings forward.
    const footY = foot.getWorldPosition(new THREE.Vector3()).y;
    const topY = upper.getWorldPosition(new THREE.Vector3()).y;
    const knee = rest.reduce<THREE.Bone | undefined>((best, b) => {
      const d = Math.abs(b.getWorldPosition(new THREE.Vector3()).y - (footY + (topY - footY) * 0.4));
      return !best || d < Math.abs(best.getWorldPosition(new THREE.Vector3()).y - (footY + (topY - footY) * 0.4)) ? b : best;
    }, undefined);
    if (knee && knee !== foot) {
      const fold = signToward(knee, foot, lateral, back);
      walk.rotate(knee, lateral, (t) => fold * 0.7 * Math.max(0, Math.cos(TAU * (t / walkD - phase))) ** 2);
    }
  }
  if (neck[0]) walk.rotate(neck[0], lateral, (t) => neckSign * (0.08 + 0.06 * Math.sin(TAU * 2 * (t / walkD))));
  addTail(walk, 0.12, 1, walkD);
  walk.translate(info.root, new THREE.Vector3(0, 1, 0), (t) => 0.012 * info.height * Math.cos(TAU * 2 * (t / walkD)));

  // --- Happy: quick head tosses and a lively tail (played when petted).
  const happyD = 1.6;
  const happy = new ClipBuilder(model);
  if (neck[0]) happy.rotate(neck[0], lateral, (t) => -neckSign * 0.18 * Math.abs(Math.sin(TAU * 2 * (t / happyD))));
  if (head) happy.rotate(head, lateral, (t) => -neckSign * 0.12 * Math.sin(TAU * 2 * (t / happyD)));
  addTail(happy, 0.4, 4, happyD);

  // --- Gallop: a three/four-beat rotary gallop. The hind legs strike close
  // together, then the front pair; big swings, deep knee folds, the neck pumps
  // with the stride and the body rocks fore and aft.
  const gallopD = 0.62;
  const gallopAmp = 0.62;
  const gallop = new ClipBuilder(model);
  const gallopPhase = (leg: LegInfo) => (leg.front ? 0.45 : 0) + (leg.left ? 0 : 0.1);
  for (const leg of legs) {
    const [upper, ...rest] = leg.bones;
    const foot = leg.bones[leg.bones.length - 1];
    const phase = gallopPhase(leg);
    const swing = signToward(upper, foot, lateral, forward);
    gallop.rotate(upper, lateral, (t) => swing * gallopAmp * Math.sin(TAU * (t / gallopD - phase)));
    const footY = foot.getWorldPosition(new THREE.Vector3()).y;
    const topY = upper.getWorldPosition(new THREE.Vector3()).y;
    const kneeTarget = footY + (topY - footY) * 0.4;
    const knee = rest.reduce<THREE.Bone | undefined>((best, b) => {
      const d = Math.abs(b.getWorldPosition(new THREE.Vector3()).y - kneeTarget);
      return !best || d < Math.abs(best.getWorldPosition(new THREE.Vector3()).y - kneeTarget) ? b : best;
    }, undefined);
    if (knee && knee !== foot) {
      const fold = signToward(knee, foot, lateral, back);
      gallop.rotate(knee, lateral, (t) => fold * 1.1 * Math.max(0, Math.cos(TAU * (t / gallopD - phase))) ** 2);
    }
  }
  if (neck[0]) gallop.rotate(neck[0], lateral, (t) => neckSign * (0.05 + 0.14 * Math.sin(TAU * (t / gallopD) + 0.6)));
  addTail(gallop, 0.1, 1, gallopD);
  gallop.rotate(info.root, lateral, (t) => 0.06 * Math.sin(TAU * (t / gallopD)));
  gallop.translate(info.root, new THREE.Vector3(0, 1, 0), (t) => 0.035 * info.height * Math.sin(TAU * (t / gallopD) + 1.2));

  if (!tailRoot) console.info('[horse] no tail chain found; tail motion skipped');

  // Stance: each hoof sweeps 2·L·sin(A) during ~55% of the cycle (~40% at the gallop).
  const walkSpeed = (2 * info.legLength * Math.sin(swingAmp)) / (0.55 * walkD);
  const gallopSpeed = (2 * info.legLength * Math.sin(gallopAmp)) / (0.4 * gallopD);
  return {
    idle: idle.build('Idle', idleD),
    graze: graze.build('Graze', grazeD),
    walk: walk.build('Walk', walkD),
    happy: happy.build('Happy', happyD),
    gallop: gallop.build('Gallop', gallopD),
    walkSpeed,
    gallopSpeed,
  };
}
