import { BOARD_H, BOARD_W, Vec } from '../../core/types';

/** Mirrors snap to 8 orientations, 22.5° apart (a mirror is two-sided, so 180° = 0°). */
export const MIRROR_STEPS = 8;
export const STEP_DEG = 180 / MIRROR_STEPS;
export const MIRROR_LEN = 76;

export interface Mirror { x: number; y: number; step: number; fixed?: boolean }
export interface Wall { x: number; y: number; w: number; h: number }
export interface LightData {
  emitter: { x: number; y: number; angle: number }; // angle in degrees, 0 = right, 90 = down
  target: { x: number; y: number; r: number };
  mirrors: Mirror[];
  walls: Wall[];
  solution?: number[]; // a known solved orientation for every mirror (hints for big levels)
}

export interface TraceResult {
  points: Vec[];       // beam polyline
  hitTarget: boolean;
  mirrorHits: number[]; // indices of mirrors touched, in order
}

interface Seg { a: Vec; b: Vec; kind: 'mirror' | 'wall'; idx: number }

const rad = (d: number) => (d * Math.PI) / 180;

export function mirrorEnds(m: Mirror): [Vec, Vec] {
  const a = rad(m.step * STEP_DEG);
  const dx = (Math.cos(a) * MIRROR_LEN) / 2;
  const dy = (Math.sin(a) * MIRROR_LEN) / 2;
  return [{ x: m.x - dx, y: m.y - dy }, { x: m.x + dx, y: m.y + dy }];
}

function wallSegs(w: Wall, idx: number): Seg[] {
  const p = [
    { x: w.x, y: w.y }, { x: w.x + w.w, y: w.y },
    { x: w.x + w.w, y: w.y + w.h }, { x: w.x, y: w.y + w.h },
  ];
  return [0, 1, 2, 3].map((i) => ({ a: p[i], b: p[(i + 1) % 4], kind: 'wall' as const, idx }));
}

/** Ray/segment intersection: returns distance t along ray, or null. */
function raySeg(o: Vec, d: Vec, a: Vec, b: Vec): number | null {
  const ex = b.x - a.x, ey = b.y - a.y;
  const den = d.x * ey - d.y * ex;
  if (Math.abs(den) < 1e-9) return null; // parallel
  const t = ((a.x - o.x) * ey - (a.y - o.y) * ex) / den;
  const u = ((a.x - o.x) * d.y - (a.y - o.y) * d.x) / den;
  if (t > 1e-6 && u >= -1e-6 && u <= 1 + 1e-6) return t;
  return null;
}

function rayCircle(o: Vec, d: Vec, c: Vec, r: number): number | null {
  const fx = o.x - c.x, fy = o.y - c.y;
  const b = fx * d.x + fy * d.y;
  const cc = fx * fx + fy * fy - r * r;
  const disc = b * b - cc;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 1e-6 ? t : null;
}

export function trace(data: LightData, steps?: number[]): TraceResult {
  const mirrors = data.mirrors.map((m, i) => ({ ...m, step: steps ? steps[i] : m.step }));
  const segs: Seg[] = [];
  mirrors.forEach((m, i) => { const [a, b] = mirrorEnds(m); segs.push({ a, b, kind: 'mirror', idx: i }); });
  data.walls.forEach((w, i) => segs.push(...wallSegs(w, i)));
  // board edges
  segs.push(...wallSegs({ x: 0, y: 0, w: BOARD_W, h: BOARD_H }, -1));

  let o: Vec = { x: data.emitter.x, y: data.emitter.y };
  let d: Vec = { x: Math.cos(rad(data.emitter.angle)), y: Math.sin(rad(data.emitter.angle)) };
  const points: Vec[] = [o];
  const mirrorHits: number[] = [];
  let lastMirror = -1;

  for (let bounce = 0; bounce < 40; bounce++) {
    let best = Infinity; let hit: Seg | null = null;
    for (const s of segs) {
      if (s.kind === 'mirror' && s.idx === lastMirror) continue;
      const t = raySeg(o, d, s.a, s.b);
      if (t !== null && t < best) { best = t; hit = s; }
    }
    const tt = rayCircle(o, d, data.target, data.target.r);
    if (tt !== null && tt < best) {
      points.push({ x: o.x + d.x * (tt + 6), y: o.y + d.y * (tt + 6) });
      return { points, hitTarget: true, mirrorHits };
    }
    if (!hit || best === Infinity) { points.push({ x: o.x + d.x * 2000, y: o.y + d.y * 2000 }); break; }
    const p = { x: o.x + d.x * best, y: o.y + d.y * best };
    points.push(p);
    if (hit.kind !== 'mirror') break;
    // reflect: d' = d - 2(d·n)n
    const ex = hit.b.x - hit.a.x, ey = hit.b.y - hit.a.y;
    const len = Math.hypot(ex, ey);
    const n = { x: -ey / len, y: ex / len };
    const dot = d.x * n.x + d.y * n.y;
    d = { x: d.x - 2 * dot * n.x, y: d.y - 2 * dot * n.y };
    o = p;
    lastMirror = hit.idx;
    mirrorHits.push(hit.idx);
  }
  return { points, hitTarget: false, mirrorHits };
}

/** Brute-force every orientation of the movable mirrors. Returns the solution
 *  that changes the fewest mirrors from `from` (ties: fewest total steps). */
export function solve(data: LightData, from: number[]): number[] | null {
  const movable = data.mirrors.map((m, i) => (m.fixed ? -1 : i)).filter((i) => i >= 0);
  const cur = from.slice();
  let best: number[] | null = null; let bestCost = Infinity;
  const total = Math.pow(MIRROR_STEPS, movable.length);
  for (let n = 0; n < total; n++) {
    let k = n;
    for (const i of movable) { cur[i] = k % MIRROR_STEPS; k = Math.floor(k / MIRROR_STEPS); }
    let changed = 0, stepsCost = 0;
    for (const i of movable) {
      if (cur[i] !== from[i]) {
        changed++;
        const diff = (cur[i] - from[i] + MIRROR_STEPS) % MIRROR_STEPS;
        stepsCost += Math.min(diff, MIRROR_STEPS - diff);
      }
    }
    const cost = changed * 100 + stepsCost;
    if (cost >= bestCost) continue;
    if (trace(data, cur).hitTarget) { bestCost = cost; best = cur.slice(); }
  }
  return best;
}

export function movesNeeded(from: number[], sol: number[]): number {
  return from.reduce((acc, s, i) => acc + (s !== sol[i] ? 1 : 0), 0);
}
