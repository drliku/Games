// Hand-authored layout of Discovery Island. World units ≈ metres. North is −Z
// (the top of the map); the village sits in the middle, the airfield fills the
// northern bulge, the woods and Willow Lake are west, the beach is south-east.

import { CONFIG } from '../config';

export type Vec2 = { x: number; z: number };

export interface PathDef {
  id: string;
  kind: 'dirt' | 'stone';
  width: number;
  points: Vec2[];
}

export interface BuildingSite {
  id: 'dino-museum' | 'teeth-museum' | 'microbiology-lab' | 'space-observatory';
  label: string;
  x: number;
  z: number;
  /** Rotation so the building's local +Z (front door) faces the right way. */
  rotY: number;
  /** Rough footprint radius, used to keep trees away. */
  clearRadius: number;
}

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const PLAZA = { x: 0, z: 0, radius: 5.6 };
export const POND = { x: 13.5, z: -6.5, radius: 3.2 };

/**
 * Horse stable east of the plaza: two rows of stalls (north and south) facing a
 * central aisle that runs west→east and opens toward the village.
 */
export const RANCH = { x0: 12.6, x1: 27.8, z0: -0.5, z1: 9.1, aisleZ0: 2.7, aisleZ1: 5.9 };

export const BUILDINGS: BuildingSite[] = [
  { id: 'dino-museum', label: 'Dinosaur Museum', x: -15, z: -0.5, rotY: Math.PI / 2, clearRadius: 10 },
  { id: 'microbiology-lab', label: 'Microbiology Lab', x: 1, z: -15.5, rotY: 0, clearRadius: 8.5 },
  { id: 'space-observatory', label: 'Space Observatory', x: -16, z: -16, rotY: Math.PI / 4, clearRadius: 7 },
  // South of the plaza, door facing the village.
  { id: 'teeth-museum', label: 'Teeth Museum', x: 1, z: 20.5, rotY: Math.PI, clearRadius: 9 },
];

/**
 * The airfield: an east–west runway along the north shore, a concrete apron
 * crossed by a visitors' walkway, taxiways,
 * hangars on the west side and the control tower on the east.
 */
export const AIRFIELD = {
  runway: { x0: -86, x1: 86, z0: -146, z1: -128 } as Rect,
  apron: { x0: -94, x1: 94, z0: -121, z1: -36 } as Rect,
  taxiways: [
    { x0: -78, x1: -66, z0: -129, z1: -120 },
    { x0: -6, x1: 6, z0: -129, z1: -120 },
    { x0: 66, x1: 78, z0: -129, z1: -120 },
  ] as Rect[],
  /** Centre line of the visitors' walkway across the apron. */
  walkZ: -70,
  /** Noses of the north row point south and stop here; the south row's point north. */
  northNoseZ: -75.5,
  southNoseZ: -64.5,
  hangars: [
    { x: -112, z: -100, w: 24, d: 28 },
    { x: -112, z: -66, w: 24, d: 28 },
  ],
  tower: { x: 110, z: -96 },
  terminal: { x: 110, z: -62 },
};

export interface LakeDef {
  id: string;
  label: string;
  x: number;
  z: number;
  r: number;
  seed: number;
}

export const LAKES: LakeDef[] = [
  { id: 'willow-lake', label: 'Willow Lake', x: -84, z: 8, r: 15, seed: 1.3 },
  { id: 'sunrise-lake', label: 'Sunrise Lake', x: 82, z: -6, r: 16, seed: 2.7 },
  { id: 'lily-lake', label: 'Lily Lake', x: -30, z: 78, r: 12, seed: 4.1 },
];

/** Dense stands of the big hero trees (the minimap labels them too). */
export const FORESTS = [
  { id: 'whispering-woods', label: 'Whispering Woods', x: -112, z: -30, r: 34 },
  { id: 'sequoia-grove', label: 'Sequoia Grove', x: -96, z: 58, r: 26 },
  { id: 'blossom-orchard', label: 'Blossom Orchard', x: 46, z: 40, r: 16 },
  { id: 'pine-ridge', label: 'Pine Ridge', x: 52, z: 92, r: 24 },
];

export const PIER_ANGLE = 44 * (Math.PI / 180);

export const PATHS: PathDef[] = [
  { id: 'to-museum', kind: 'dirt', width: 1.9, points: [{ x: -4.5, z: -0.4 }, { x: -7, z: -1.2 }, { x: -9.3, z: -0.7 }, { x: -10.2, z: -0.5 }] },
  { id: 'to-lab', kind: 'dirt', width: 1.9, points: [{ x: 0.4, z: -4.8 }, { x: 1.6, z: -7.5 }, { x: 0.9, z: -10 }, { x: 1, z: -11.4 }] },
  {
    id: 'to-observatory',
    kind: 'stone',
    width: 1.6,
    points: [{ x: -3.6, z: -3.6 }, { x: -5.4, z: -6.8 }, { x: -8.6, z: -7.6 }, { x: -10.2, z: -9.6 }, { x: -11.6, z: -11.6 }],
  },
  {
    id: 'to-beach',
    kind: 'dirt',
    width: 2.0,
    points: [
      { x: 3.8, z: 3.8 }, { x: 5.4, z: 8.0 }, { x: 8.8, z: 11.0 }, { x: 13.0, z: 13.6 }, { x: 17.5, z: 17.0 },
      { x: 30, z: 27 }, { x: 46, z: 31 }, { x: 62, z: 52 }, { x: 80, z: 68 }, { x: 96, z: 84 }, { x: 102, z: 94 },
    ],
  },
  { id: 'to-ranch', kind: 'dirt', width: 1.7, points: [{ x: 6.4, z: 9.0 }, { x: 9.2, z: 6.4 }, { x: 12.8, z: 4.3 }] },
  { id: 'to-teeth', kind: 'dirt', width: 1.9, points: [{ x: 0.6, z: 4.6 }, { x: 1.4, z: 9 }, { x: 0.8, z: 12.5 }, { x: 1, z: 15.4 }] },
  { id: 'to-pond', kind: 'dirt', width: 1.7, points: [{ x: 5.1, z: -1.6 }, { x: 7.8, z: -2.4 }, { x: 9.8, z: -4.2 }] },
  { id: 'to-meadow', kind: 'dirt', width: 1.7, points: [{ x: -3.2, z: 4.4 }, { x: -5.6, z: 7.6 }, { x: -9.0, z: 9.2 }, { x: -11.5, z: 11.5 }] },
  // Long roads out to the new regions.
  {
    id: 'to-airfield',
    kind: 'stone',
    width: 2.6,
    points: [{ x: 7.4, z: -2.3 }, { x: 8.4, z: -8.6 }, { x: 9.2, z: -16 }, { x: 8.2, z: -24 }, { x: 6, z: -32 }, { x: 4.5, z: -37 }],
  },
  {
    id: 'to-woods',
    kind: 'dirt',
    width: 2.2,
    points: [{ x: -11.5, z: 11.5 }, { x: -20, z: 13.5 }, { x: -34, z: 10 }, { x: -50, z: 6 }, { x: -64, z: 2 }, { x: -78, z: -12 }, { x: -96, z: -26 }, { x: -118, z: -34 }],
  },
  {
    id: 'to-sunrise-lake',
    kind: 'dirt',
    width: 2.2,
    points: [{ x: 30, z: 27 }, { x: 40, z: 16 }, { x: 52, z: 8 }, { x: 61, z: 1 }],
  },
  {
    id: 'to-lily-lake',
    kind: 'dirt',
    width: 2.0,
    points: [{ x: -9.0, z: 9.2 }, { x: -10, z: 22 }, { x: -14, z: 40 }, { x: -20, z: 56 }, { x: -24, z: 64 }],
  },
  {
    id: 'to-sequoias',
    kind: 'dirt',
    width: 1.9,
    points: [{ x: -20, z: 56 }, { x: -44, z: 58 }, { x: -64, z: 56 }, { x: -80, z: 56 }],
  },
  {
    id: 'to-tower',
    kind: 'stone',
    width: 2.2,
    points: [{ x: 94, z: -62 }, { x: 101, z: -62 }, { x: 104, z: -62 }],
  },
];

// ---- Coastline ---------------------------------------------------------------

/** [amplitude (fraction of R), frequency, phase] ripples around the shore. */
const COAST_WAVES: ReadonlyArray<[number, number, number]> = [
  [0.055, 3, 1.1],
  [0.035, 5, 2.3],
  [0.018, 9, 0.4],
  [0.008, 17, 1.9],
];
/** Broad bulges: the airfield's northern headland and a smaller south-east cape. */
const COAST_LOBES: ReadonlyArray<{ angle: number; amp: number; width: number }> = [
  { angle: -Math.PI / 2, amp: 0.36, width: 1.05 },
  { angle: 0.75, amp: 0.08, width: 0.5 },
];

function wrapAngle(a: number): number {
  return a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2));
}

/** Island coastline radius as a function of angle (organic but deterministic). */
export function coastRadius(angle: number): number {
  let k = 1;
  for (const [amp, f, p] of COAST_WAVES) k += amp * Math.sin(f * angle + p);
  for (const l of COAST_LOBES) {
    const d = wrapAngle(angle - l.angle) / l.width;
    k += l.amp * Math.exp(-d * d);
  }
  return CONFIG.world.islandRadius * k;
}

/** Distance from the coastline (positive = outside / in the water). */
export function coastDistance(x: number, z: number): number {
  return Math.hypot(x, z) - coastRadius(Math.atan2(z, x));
}

/** How far the sand reaches inland: a wide beach around the pier, a thin strip elsewhere. */
export function beachWidth(angle: number): number {
  const d = wrapAngle(angle - PIER_ANGLE) / 0.42;
  return 2.6 + 7 * Math.exp(-d * d);
}

/** The same coastline as GLSL (used by the ground and water shaders). */
export function coastGLSL(): string {
  const f = (n: number) => n.toFixed(5);
  const waves = COAST_WAVES.map(([a, fr, p]) => `k += ${f(a)} * sin(${f(fr)} * a + ${f(p)});`).join('\n    ');
  const lobes = COAST_LOBES.map(
    (l) => `{ float d = mod(a - (${f(l.angle)}) + 3.14159265, 6.28318531) - 3.14159265; d /= ${f(l.width)}; k += ${f(l.amp)} * exp(-d * d); }`,
  ).join('\n    ');
  return /* glsl */ `
  float coastRadius(float a) {
    float k = 1.0;
    ${waves}
    ${lobes}
    return ${f(CONFIG.world.islandRadius)} * k;
  }
  float coastDistance(vec2 p) { return length(p) - coastRadius(atan(p.y, p.x)); }
  float beachWidth(float a) {
    float d = (mod(a - ${f(PIER_ANGLE)} + 3.14159265, 6.28318531) - 3.14159265) / 0.42;
    return 2.6 + 7.0 * exp(-d * d);
  }`;
}

/** Largest coast radius anywhere (sizes the ground texture and the sea). */
export const MAX_COAST_RADIUS = (() => {
  let m = 0;
  for (let i = 0; i < 720; i++) m = Math.max(m, coastRadius((i / 720) * Math.PI * 2));
  return m;
})();

/** Bounding box of the coastline (frames the full map). */
export const ISLAND_BOUNDS = (() => {
  const b = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const r = coastRadius(a) + 6;
    b.x0 = Math.min(b.x0, Math.cos(a) * r);
    b.x1 = Math.max(b.x1, Math.cos(a) * r);
    b.z0 = Math.min(b.z0, Math.sin(a) * r);
    b.z1 = Math.max(b.z1, Math.sin(a) * r);
  }
  return b;
})();

// ---- Lakes -------------------------------------------------------------------

export function lakeRadius(l: LakeDef, a: number): number {
  return l.r * (1 + 0.13 * Math.sin(2 * a + l.seed) + 0.07 * Math.sin(3 * a + l.seed * 2.1) + 0.04 * Math.sin(5 * a + l.seed * 0.7));
}

/** Signed distance to the nearest lake shore (negative = in the water). */
export function lakeDistance(x: number, z: number): { dist: number; lake: LakeDef | null } {
  let best = Infinity;
  let lake: LakeDef | null = null;
  for (const l of LAKES) {
    const dx = x - l.x;
    const dz = z - l.z;
    const d = Math.hypot(dx, dz) - lakeRadius(l, Math.atan2(dz, dx));
    if (d < best) {
      best = d;
      lake = l;
    }
  }
  return { dist: best, lake };
}

export function lakeGLSL(): string {
  const f = (n: number) => n.toFixed(4);
  const body = LAKES.map(
    (l) => `{ vec2 q = p - vec2(${f(l.x)}, ${f(l.z)}); float a = atan(q.y, q.x);
      float r = ${f(l.r)} * (1.0 + 0.13 * sin(2.0 * a + ${f(l.seed)}) + 0.07 * sin(3.0 * a + ${f(l.seed * 2.1)}) + 0.04 * sin(5.0 * a + ${f(l.seed * 0.7)}));
      d = min(d, length(q) - r); }`,
  ).join('\n    ');
  return /* glsl */ `
  float lakeDistance(vec2 p) {
    float d = 1e5;
    ${body}
    return d;
  }`;
}

// ---- Path sampling ---------------------------------------------------------

/** Catmull-Rom smoothing so paths wind naturally between control points. */
export function samplePath(points: Vec2[], perSegment = 10): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    // Long road segments get more samples so the curve stays smooth.
    const n = Math.max(perSegment, Math.ceil(Math.hypot(p2.x - p1.x, p2.z - p1.z) / 1.2));
    for (let s = 0; s < n; s++) {
      const t = s / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), z: f(p0.z, p1.z, p2.z, p3.z) });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const sampled = PATHS.map((p) => {
  const pts = samplePath(p.points);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const q of pts) {
    x0 = Math.min(x0, q.x);
    x1 = Math.max(x1, q.x);
    z0 = Math.min(z0, q.z);
    z1 = Math.max(z1, q.z);
  }
  return { def: p, pts, box: { x0, x1, z0, z1 } };
});

function segDist(px: number, pz: number, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const l2 = dx * dx + dz * dz || 1e-6;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / l2));
  return Math.hypot(px - (a.x + dx * t), pz - (a.z + dz * t));
}

/** Distance from (x,z) to the nearest path edge (negative = on a path). */
export function pathDistance(x: number, z: number, maxDist = Infinity): { dist: number; kind: PathDef['kind'] | null } {
  let best = maxDist;
  let kind: PathDef['kind'] | null = null;
  for (const { def, pts, box } of sampled) {
    // Skip whole paths whose bounding box is further away than the best so far.
    const pad = best + def.width / 2;
    if (x < box.x0 - pad || x > box.x1 + pad || z < box.z0 - pad || z > box.z1 + pad) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = segDist(x, z, pts[i], pts[i + 1]) - def.width / 2;
      if (d < best) {
        best = d;
        kind = def.kind;
      }
    }
  }
  return { dist: best, kind };
}

export function sampledPaths(): ReadonlyArray<{ def: PathDef; pts: Vec2[] }> {
  return sampled;
}

// ---- Regions -------------------------------------------------------------------

export function inRect(x: number, z: number, r: Rect, pad = 0): boolean {
  return x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
}

/** Concrete areas (apron, runway, taxiways). */
export function onTarmac(x: number, z: number, pad = 0): boolean {
  const A = AIRFIELD;
  if (inRect(x, z, A.apron, pad) || inRect(x, z, A.runway, pad)) return true;
  return A.taxiways.some((t) => inRect(x, z, t, pad));
}

/** Footprints of the airfield buildings (kept clear of trees). */
export function airfieldBuildingsReserved(x: number, z: number, r: number): boolean {
  for (const h of AIRFIELD.hangars) if (Math.abs(x - h.x) < h.w / 2 + 4 + r && Math.abs(z - h.z) < h.d / 2 + 4 + r) return true;
  for (const b of [AIRFIELD.tower, AIRFIELD.terminal]) if (Math.hypot(x - b.x, z - b.z) < 12 + r) return true;
  return false;
}

export function pierSpot(): { x: number; z: number; rot: number } {
  const coast = coastRadius(PIER_ANGLE);
  const startR = coast - 1.2;
  return {
    x: Math.cos(PIER_ANGLE) * startR,
    z: Math.sin(PIER_ANGLE) * startR,
    rot: Math.atan2(Math.cos(PIER_ANGLE), Math.sin(PIER_ANGLE)),
  };
}

/** True when a decoration at (x,z) with radius r would block something important. */
export function isReserved(x: number, z: number, r: number): boolean {
  if (coastDistance(x, z) > -1.5 - r) return true;
  if (Math.hypot(x - PLAZA.x, z - PLAZA.z) < PLAZA.radius + r + 0.8) return true;
  if (Math.hypot(x - POND.x, z - POND.z) < POND.radius + r + 0.8) return true;
  if (x > RANCH.x0 - 1.2 - r && x < RANCH.x1 + 1.2 + r && z > RANCH.z0 - 1.2 - r && z < RANCH.z1 + 1.2 + r) return true;
  if (onTarmac(x, z, r + 2.5) || airfieldBuildingsReserved(x, z, r)) return true;
  if (lakeDistance(x, z).dist < r + 1.6) return true;
  if (pathDistance(x, z, r + 1).dist < r + 0.7) return true;
  for (const b of BUILDINGS) if (Math.hypot(x - b.x, z - b.z) < b.clearRadius + r) return true;
  const sp = CONFIG.player.spawn;
  if (Math.hypot(x - sp.x, z - sp.z) < 2.5 + r) return true;
  const pier = pierSpot();
  if (Math.hypot(x - pier.x, z - pier.z) < 4 + r) return true;
  return false;
}

// ---- Places shown on the map ---------------------------------------------------

export type PlaceKind = 'museum' | 'teeth' | 'lab' | 'observatory' | 'stable' | 'plaza' | 'pond' | 'lake' | 'forest' | 'airfield' | 'tower' | 'hangar' | 'beach' | 'garden' | 'well';

export interface Place {
  id: string;
  label: string;
  kind: PlaceKind;
  x: number;
  z: number;
  /** Big landmarks are labelled on the minimap too; the rest only on the full map. */
  major?: boolean;
}

export function places(): Place[] {
  const pier = pierSpot();
  const list: Place[] = [
    { id: 'plaza', label: 'Village Plaza', kind: 'plaza', x: PLAZA.x, z: PLAZA.z, major: true },
    { id: 'dino-museum', label: 'Dinosaur Museum', kind: 'museum', x: -15, z: -0.5, major: true },
    { id: 'teeth-museum', label: 'Teeth Museum', kind: 'teeth', x: 1, z: 20.5, major: true },
    { id: 'microbiology-lab', label: 'Microbiology Lab', kind: 'lab', x: 1, z: -15.5, major: true },
    { id: 'space-observatory', label: 'Space Observatory', kind: 'observatory', x: -16, z: -16, major: true },
    { id: 'stable', label: 'Horse Stable', kind: 'stable', x: (RANCH.x0 + RANCH.x1) / 2, z: (RANCH.z0 + RANCH.z1) / 2, major: true },
    { id: 'pond', label: 'Koi Pond', kind: 'pond', x: POND.x, z: POND.z },
    { id: 'garden', label: 'Veggie Garden', kind: 'garden', x: -6.2, z: 14.1 },
    { id: 'well', label: 'Wishing Well', kind: 'well', x: -13.4, z: 13.2 },
    { id: 'airfield', label: 'Jet Airfield', kind: 'airfield', x: 0, z: AIRFIELD.walkZ, major: true },
    { id: 'tower', label: 'Control Tower', kind: 'tower', x: AIRFIELD.tower.x, z: AIRFIELD.tower.z },
    { id: 'hangars', label: 'Hangars', kind: 'hangar', x: AIRFIELD.hangars[0].x, z: (AIRFIELD.hangars[0].z + AIRFIELD.hangars[1].z) / 2 },
    { id: 'beach', label: 'Sunny Beach & Pier', kind: 'beach', x: pier.x - 6, z: pier.z - 6, major: true },
  ];
  for (const l of LAKES) list.push({ id: l.id, label: l.label, kind: 'lake', x: l.x, z: l.z, major: true });
  for (const f of FORESTS) list.push({ id: f.id, label: f.label, kind: 'forest', x: f.x, z: f.z });
  return list;
}
