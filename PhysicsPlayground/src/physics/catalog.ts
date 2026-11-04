import type { JointDef, JointKind, MaterialId, ObjDef, ObjKind, Vec } from '../types';
import { MATERIALS } from './materials';
import { uid } from '../utils/math';

/** Object colours built around the Brain Maze coral and navy. */
export const PALETTE = [
  '#F2766B', // brand coral
  '#2BB3A3', // teal
  '#F2B544', // mustard
  '#4A6FD1', // cobalt
  '#E25C50', // deep coral
  '#8E5BA8', // plum
  '#7CC98F', // mint
  '#F59A7A', // peach
  '#3E9BD6', // sky
  '#C94F7C', // raspberry
];

export const STATIC_COLOR = '#2E3A66';

let paletteIdx = 0;
export const nextColor = () => PALETTE[paletteIdx++ % PALETTE.length];

export type ObjInit = Partial<ObjDef> & { kind: ObjKind };

export function makeObj(init: ObjInit, material: MaterialId = 'plastic'): ObjDef {
  const m = MATERIALS[material];
  return {
    id: uid('o'),
    name: init.name ?? init.kind,
    x: 0,
    y: 0,
    angle: 0,
    color: init.color ?? nextColor(),
    material,
    density: m.density,
    friction: m.friction,
    restitution: m.restitution,
    airFriction: 0.003,
    isStatic: false,
    ...init,
  };
}

export const JOINT_DEFAULTS: Record<JointKind, Pick<JointDef, 'stiffness' | 'damping' | 'collide' | 'color'>> = {
  hinge: { stiffness: 1, damping: 0, collide: false, color: '#334155' },
  weld: { stiffness: 1, damping: 0, collide: false, color: '#334155' },
  spring: { stiffness: 0.03, damping: 0.02, collide: true, color: '#0ea5e9' },
  rod: { stiffness: 1, damping: 0, collide: true, color: '#475569' },
  rope: { stiffness: 1, damping: 0, collide: true, color: '#a16207' },
  chain: { stiffness: 1, damping: 0, collide: true, color: '#64748b' },
  pulley: { stiffness: 1, damping: 0, collide: true, color: '#a16207' },
};

export const JOINT_LABELS: Record<JointKind, string> = {
  hinge: 'Hinge',
  weld: 'Weld',
  spring: 'Spring',
  rod: 'Rod',
  rope: 'Rope',
  chain: 'Chain',
  pulley: 'Pulley',
};

export function makeJoint(
  kind: JointKind,
  a: string | null,
  b: string | null,
  pa: Vec,
  pb: Vec,
  extra: Partial<JointDef> = {},
): JointDef {
  return {
    id: uid('j'),
    kind,
    a,
    b,
    pa,
    pb,
    length: 0,
    ...JOINT_DEFAULTS[kind],
    ...(kind === 'hinge' ? { motor: false, motorSpeed: 40, motorTorque: 50 } : {}),
    ...extra,
  };
}

export interface Prefab {
  objects: ObjDef[];
  joints: JointDef[];
}

export type LibraryCategory = 'Shapes' | 'Build' | 'Mechanics' | 'Forces';

export interface LibraryItem {
  id: string;
  label: string;
  category: LibraryCategory;
  hint: string;
  create: (at: Vec) => Prefab;
}

const single = (o: ObjDef): Prefab => ({ objects: [o], joints: [] });

export const LIBRARY: LibraryItem[] = [
  // ── Shapes ────────────────────────────────────────────────
  {
    id: 'ball',
    label: 'Ball',
    category: 'Shapes',
    hint: 'Rolls and bounces',
    create: (at) => single(makeObj({ kind: 'ball', name: 'Ball', r: 20, ...at }, 'rubber')),
  },
  {
    id: 'box',
    label: 'Box',
    category: 'Shapes',
    hint: 'A sturdy crate',
    create: (at) => single(makeObj({ kind: 'box', name: 'Box', w: 50, h: 50, ...at }, 'wood')),
  },
  {
    id: 'triangle',
    label: 'Triangle',
    category: 'Shapes',
    hint: 'Three-sided block',
    create: (at) => single(makeObj({ kind: 'polygon', name: 'Triangle', sides: 3, r: 32, ...at }, 'plastic')),
  },
  {
    id: 'hexagon',
    label: 'Polygon',
    category: 'Shapes',
    hint: 'Change the sides in properties',
    create: (at) => single(makeObj({ kind: 'polygon', name: 'Polygon', sides: 6, r: 28, ...at }, 'plastic')),
  },
  {
    id: 'domino',
    label: 'Domino',
    category: 'Shapes',
    hint: 'Line them up and tip one over',
    create: (at) =>
      single(makeObj({ kind: 'box', name: 'Domino', w: 12, h: 64, color: '#f8fafc', ...at }, 'wood')),
  },
  {
    id: 'plank',
    label: 'Plank',
    category: 'Shapes',
    hint: 'A long loose beam',
    create: (at) => single(makeObj({ kind: 'box', name: 'Plank', w: 180, h: 14, color: '#d4a373', ...at }, 'wood')),
  },
  {
    id: 'weight',
    label: 'Weight',
    category: 'Shapes',
    hint: 'Heavy metal block',
    create: (at) =>
      single(makeObj({ kind: 'box', name: 'Weight', w: 44, h: 44, color: '#475569', ...at }, 'metal')),
  },
  // ── Build ─────────────────────────────────────────────────
  {
    id: 'ramp',
    label: 'Ramp',
    category: 'Build',
    hint: 'Fixed slope',
    create: (at) =>
      single(
        makeObj({ kind: 'ramp', name: 'Ramp', w: 220, h: 110, color: STATIC_COLOR, isStatic: true, ...at }, 'stone'),
      ),
  },
  {
    id: 'platform',
    label: 'Platform',
    category: 'Build',
    hint: 'Fixed flat surface',
    create: (at) =>
      single(
        makeObj({ kind: 'box', name: 'Platform', w: 260, h: 20, color: STATIC_COLOR, isStatic: true, ...at }, 'stone'),
      ),
  },
  {
    id: 'wall',
    label: 'Wall',
    category: 'Build',
    hint: 'Fixed vertical barrier',
    create: (at) =>
      single(makeObj({ kind: 'box', name: 'Wall', w: 20, h: 220, color: STATIC_COLOR, isStatic: true, ...at }, 'stone')),
  },
  {
    id: 'ice',
    label: 'Ice slab',
    category: 'Build',
    hint: 'Fixed, frictionless surface',
    create: (at) =>
      single(makeObj({ kind: 'box', name: 'Ice slab', w: 260, h: 18, isStatic: true, color: '#bae6fd', ...at }, 'ice')),
  },
  {
    id: 'trampoline',
    label: 'Trampoline',
    category: 'Build',
    hint: 'Super bouncy fixed surface',
    create: (at) =>
      single(
        makeObj(
          { kind: 'trampoline', name: 'Trampoline', w: 160, h: 18, isStatic: true, color: '#22c55e', ...at },
          'bouncy',
        ),
      ),
  },
  // ── Mechanics ─────────────────────────────────────────────
  {
    id: 'wheel',
    label: 'Wheel',
    category: 'Mechanics',
    hint: 'Pin it to something with a hinge or motor',
    create: (at) =>
      single(makeObj({ kind: 'wheel', name: 'Wheel', r: 26, color: '#94a3b8', ...at }, 'rubber')),
  },
  {
    id: 'gear',
    label: 'Gear',
    category: 'Mechanics',
    hint: 'Pinned gears mesh with each other',
    create: (at) => {
      const g = makeObj({ kind: 'gear', name: 'Gear', r: 40, teeth: 12, color: '#f59e0b', ...at }, 'metal');
      return { objects: [g], joints: [makeJoint('hinge', null, g.id, { ...at }, { x: 0, y: 0 })] };
    },
  },
  {
    id: 'motor',
    label: 'Spinner',
    category: 'Mechanics',
    hint: 'A motor-driven rotating platform',
    create: (at) => {
      const p = makeObj({ kind: 'box', name: 'Spinner', w: 200, h: 16, color: '#8b5cf6', ...at }, 'metal');
      return {
        objects: [p],
        joints: [
          makeJoint('hinge', null, p.id, { ...at }, { x: 0, y: 0 }, { motor: true, motorSpeed: 20, motorTorque: 90 }),
        ],
      };
    },
  },
  {
    id: 'seesaw',
    label: 'Seesaw',
    category: 'Mechanics',
    hint: 'A plank balanced on a pivot',
    create: (at) => {
      const base = makeObj(
        { kind: 'polygon', name: 'Pivot', sides: 3, r: 30, x: at.x, y: at.y + 9 + 30, color: STATIC_COLOR, isStatic: true },
        'stone',
      );
      const plank = makeObj({ kind: 'box', name: 'Seesaw plank', w: 280, h: 14, color: '#d4a373', ...at }, 'wood');
      return { objects: [base, plank], joints: [makeJoint('hinge', null, plank.id, { ...at }, { x: 0, y: 0 })] };
    },
  },
  {
    id: 'pendulum',
    label: 'Pendulum',
    category: 'Mechanics',
    hint: 'A weight swinging on a rod',
    create: (at) => {
      const bob = makeObj({ kind: 'ball', name: 'Pendulum bob', r: 22, x: at.x + 130, y: at.y + 90, color: '#ef4444' }, 'metal');
      const L = Math.hypot(130, 90);
      return {
        objects: [bob],
        joints: [makeJoint('rod', null, bob.id, { ...at }, { x: 0, y: 0 }, { length: L })],
      };
    },
  },
  {
    id: 'car',
    label: 'Car',
    category: 'Mechanics',
    hint: 'Chassis with two motorised wheels',
    create: (at) => {
      const body = makeObj({ kind: 'box', name: 'Chassis', w: 150, h: 26, color: '#ef4444', ...at }, 'wood');
      const w1 = makeObj({ kind: 'wheel', name: 'Wheel', r: 24, x: at.x - 52, y: at.y + 22, color: '#94a3b8' }, 'rubber');
      const w2 = makeObj({ kind: 'wheel', name: 'Wheel', r: 24, x: at.x + 52, y: at.y + 22, color: '#94a3b8' }, 'rubber');
      const motor = { motor: true, motorSpeed: 50, motorTorque: 60 };
      return {
        objects: [body, w1, w2],
        joints: [
          makeJoint('hinge', body.id, w1.id, { x: -52, y: 22 }, { x: 0, y: 0 }, motor),
          makeJoint('hinge', body.id, w2.id, { x: 52, y: 22 }, { x: 0, y: 0 }, motor),
        ],
      };
    },
  },
  // ── Forces ────────────────────────────────────────────────
  {
    id: 'fan',
    label: 'Fan',
    category: 'Forces',
    hint: 'Blows air in the direction it faces',
    create: (at) =>
      single(
        makeObj(
          {
            kind: 'fan',
            name: 'Fan',
            w: 36,
            h: 60,
            isStatic: true,
            color: '#0ea5e9',
            strength: 50,
            range: 400,
            enabled: true,
            ...at,
          },
          'metal',
        ),
      ),
  },
  {
    id: 'magnet',
    label: 'Attractor',
    category: 'Forces',
    hint: 'Pulls (or pushes) nearby objects',
    create: (at) =>
      single(
        makeObj(
          {
            kind: 'magnet',
            name: 'Attractor',
            r: 22,
            isStatic: true,
            color: '#8b5cf6',
            strength: 50,
            range: 260,
            enabled: true,
            ...at,
          },
          'metal',
        ),
      ),
  },
  {
    id: 'tnt',
    label: 'Explosive',
    category: 'Forces',
    hint: 'Bursts on impact or when tapped in play',
    create: (at) =>
      single(
        makeObj(
          {
            kind: 'tnt',
            name: 'Explosive',
            w: 36,
            h: 36,
            color: '#dc2626',
            power: 60,
            blastRadius: 220,
            trigger: 'impact',
            fuse: 3,
            ...at,
          },
          'wood',
        ),
      ),
  },
];

export const LIBRARY_BY_ID = Object.fromEntries(LIBRARY.map((i) => [i.id, i]));

export const KIND_LABEL: Record<ObjKind, string> = {
  ball: 'Ball',
  box: 'Box',
  polygon: 'Polygon',
  ramp: 'Ramp',
  wheel: 'Wheel',
  gear: 'Gear',
  path: 'Drawing',
  fan: 'Fan',
  magnet: 'Attractor',
  tnt: 'Explosive',
  trampoline: 'Trampoline',
};
