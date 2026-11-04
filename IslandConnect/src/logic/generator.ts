import { buildGraph } from './graph';
import { mulberry32, randInt } from './rng';
import { grade, solve } from './solver';
import type { LevelSpec, Puzzle } from './types';

export interface GenOptions {
  width: number;
  height: number;
  islands: number;
  seed: number;
  /** Accepted difficulty grades (see solver.grade). */
  minGrade?: number;
  maxGrade?: number;
  doubleChance?: number;
  /** Chance of adding extra loop-forming bridges after the tree is grown. */
  extraChance?: number;
  maxAttempts?: number;
  /** Longest bridge, in cells. */
  maxSpan?: number;
}

export interface GenResult {
  spec: LevelSpec;
  grade: number;
  attempts: number;
}

const DIRS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/** Grows a random connected bridge network and returns it as numbered islands. */
function growLayout(rng: () => number, o: Required<GenOptions>): LevelSpec | null {
  const { width: w, height: h } = o;
  // 0 = water, 1 = island, 2 = bridge
  const occ = new Uint8Array(w * h);
  const pts: { x: number; y: number }[] = [];
  const bridges: { a: number; b: number; c: number }[] = [];

  const sx = randInt(rng, 0, w - 1);
  const sy = randInt(rng, 0, h - 1);
  pts.push({ x: sx, y: sy });
  occ[sy * w + sx] = 1;

  const isIsland = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && occ[y * w + x] === 1;

  let tries = 0;
  while (pts.length < o.islands && tries < 2000) {
    tries++;
    const si = Math.floor(rng() * pts.length);
    const s = pts[si];
    const [dx, dy] = DIRS[Math.floor(rng() * 4)];
    const span = Math.min(o.maxSpan, dx !== 0 ? w - 1 : h - 1);
    if (span < 2) continue;
    const dist = randInt(rng, 2, span);
    const tx = s.x + dx * dist;
    const ty = s.y + dy * dist;
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
    if (occ[ty * w + tx] !== 0) continue;
    let clear = true;
    for (let k = 1; k < dist; k++) {
      if (occ[(s.y + dy * k) * w + (s.x + dx * k)] !== 0) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;
    // Keep islands from touching (diagonals included), so every island reads clearly.
    let crowded = false;
    for (let oy = -1; oy <= 1 && !crowded; oy++)
      for (let ox = -1; ox <= 1; ox++) if ((ox || oy) && isIsland(tx + ox, ty + oy)) crowded = true;
    if (crowded) continue;

    for (let k = 1; k < dist; k++) occ[(s.y + dy * k) * w + (s.x + dx * k)] = 2;
    occ[ty * w + tx] = 1;
    pts.push({ x: tx, y: ty });
    bridges.push({ a: si, b: pts.length - 1, c: rng() < o.doubleChance ? 2 : 1 });
  }
  if (pts.length < o.islands) return null;

  // Extra bridges between visible neighbours create loops and richer choices.
  const tmp: Puzzle = {
    id: 'tmp',
    width: w,
    height: h,
    islands: pts.map((pt, i) => ({ id: i, x: pt.x, y: pt.y, n: 0 })),
  };
  const g = buildGraph(tmp);
  const has = new Set(bridges.map((b) => (b.a < b.b ? b.a * 1024 + b.b : b.b * 1024 + b.a)));
  for (const e of g.edges) {
    const k = e.a * 1024 + e.b;
    if (has.has(k) || rng() >= o.extraChance) continue;
    const A = pts[e.a];
    const B = pts[e.b];
    const dx = Math.sign(B.x - A.x);
    const dy = Math.sign(B.y - A.y);
    const dist = Math.abs(B.x - A.x) + Math.abs(B.y - A.y);
    let clear = true;
    for (let s = 1; s < dist; s++) if (occ[(A.y + dy * s) * w + (A.x + dx * s)] !== 0) clear = false;
    if (!clear) continue;
    for (let s = 1; s < dist; s++) occ[(A.y + dy * s) * w + (A.x + dx * s)] = 2;
    bridges.push({ a: e.a, b: e.b, c: rng() < o.doubleChance ? 2 : 1 });
    has.add(k);
  }

  const sums = pts.map(() => 0);
  for (const b of bridges) {
    sums[b.a] += b.c;
    sums[b.b] += b.c;
  }

  const order = pts.map((_, i) => i).sort((i, j) => pts[i].y - pts[j].y || pts[i].x - pts[j].x);
  return { w, h, islands: order.map((i) => [pts[i].x, pts[i].y, sums[i]] as [number, number, number]) };
}

/** Trims empty border rows/columns so the board is framed tightly. */
function trim(spec: LevelSpec): LevelSpec {
  const xs = spec.islands.map((i) => i[0]);
  const ys = spec.islands.map((i) => i[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return {
    w: Math.max(...xs) - minX + 1,
    h: Math.max(...ys) - minY + 1,
    islands: spec.islands.map(([x, y, n]) => [x - minX, y - minY, n]),
  };
}

/**
 * Generates a puzzle whose unique solution is verified by the solver,
 * within the requested difficulty band.
 */
export function generate(opts: GenOptions): GenResult | null {
  const o: Required<GenOptions> = {
    minGrade: 0,
    maxGrade: 2,
    doubleChance: 0.35,
    extraChance: 0.35,
    maxAttempts: 600,
    maxSpan: 5,
    ...(Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)) as GenOptions),
  };
  const rng = mulberry32(o.seed);
  for (let attempt = 1; attempt <= o.maxAttempts; attempt++) {
    const raw = growLayout(rng, o);
    if (!raw) continue;
    const spec = trim(raw);
    // Avoid long thin boards; they look awkward and play poorly.
    if (spec.w < Math.ceil(o.width * 0.75) || spec.h < Math.ceil(o.height * 0.75)) continue;
    const puzzle: Puzzle = {
      id: 'gen',
      width: spec.w,
      height: spec.h,
      islands: spec.islands.map(([x, y, n], i) => ({ id: i, x, y, n })),
    };
    const g = buildGraph(puzzle);
    const result = solve(puzzle, g, 2);
    if (result.count !== 1) continue;
    const gr = grade(puzzle, g).grade;
    if (gr < o.minGrade || gr > o.maxGrade) continue;
    return { spec, grade: gr, attempts: attempt };
  }
  return null;
}
