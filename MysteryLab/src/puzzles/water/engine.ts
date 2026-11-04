/** Pipe-grid logic for Water Works. Directions are bit flags. */
export const N = 1, E = 2, S = 4, W = 8;
export const DIRS = [N, E, S, W] as const;
const DELTA: Record<number, [number, number]> = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [W]: [0, -1] };
export const opposite = (d: number) => (d === N ? S : d === S ? N : d === E ? W : E);

export type PipeKind = 'I' | 'L' | 'T' | 'X' | 'V' | 'R'; // straight, elbow, tee, cross, valve, rock
export interface Tile { k: PipeKind; r: number; fixed?: boolean; open?: boolean }
export type Grid = (Tile | null)[][];

export interface WaterData {
  rows: number; cols: number;
  source: number;       // row index; water enters cell (source, 0) from the west
  target: number;       // row index; tank is east of cell (target, cols-1)
  grid: string[];       // compact rows, see parseGrid
  solution: string[];   // a solved grid in the same format (for hints and tests)
}

const BASE: Record<PipeKind, number> = { I: N | S, L: N | E, T: N | E | S, X: N | E | S | W, V: N | S, R: 0 };

export function rotateBits(b: number, r: number): number {
  let x = b;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) x = ((x << 1) | (x >> 3)) & 15;
  return x;
}
export function openings(t: Tile | null): number { return t ? rotateBits(BASE[t.k], t.r) : 0; }

/** How many distinct orientations a kind has (used for move counting and solving). */
export function rotStates(k: PipeKind): number { return k === 'X' || k === 'R' ? 1 : k === 'I' || k === 'V' ? 2 : 4; }

/**
 * Cell tokens (space-separated): ".." empty, "R." rock, or kind + rotation digit + flag.
 * Flags: "*" fixed, "o" valve open, "c" valve closed, "." rotatable.  e.g. "L2." "I1*" "V1c"
 */
export function parseGrid(rows: string[]): Grid {
  return rows.map((row) => row.trim().split(/\s+/).map((tok) => {
    if (tok === '..') return null;
    const k = tok[0] as PipeKind;
    if (k === 'R') return { k: 'R', r: 0, fixed: true };
    const r = Number(tok[1]);
    const f = tok[2];
    if (k === 'V') return { k, r, fixed: true, open: f === 'o' };
    return { k, r, fixed: f === '*' };
  }));
}

export interface FlowResult {
  dist: number[][];          // -1 = dry, otherwise steps from the source
  leaks: { r: number; c: number; dir: number }[];
  reached: boolean;          // water arrives at the tank inlet
  solved: boolean;           // reached and nothing leaks
  sourceBlocked: boolean;    // first tile doesn't accept water
}

export function flow(d: WaterData, g: Grid): FlowResult {
  const dist = g.map((row) => row.map(() => -1));
  const leaks: FlowResult['leaks'] = [];
  let reached = false;
  const first = g[d.source][0];
  if (!(openings(first) & W)) {
    return { dist, leaks: [{ r: d.source, c: 0, dir: W }], reached: false, solved: false, sourceBlocked: true };
  }
  const q: [number, number][] = [[d.source, 0]];
  dist[d.source][0] = 0;
  while (q.length) {
    const [r, c] = q.shift()!;
    const t = g[r][c]!;
    if (t.k === 'V' && !t.open) continue; // closed valve: water stops here, sealed
    const o = openings(t);
    for (const dir of DIRS) {
      if (!(o & dir)) continue;
      if (r === d.source && c === 0 && dir === W) continue; // inlet
      if (r === d.target && c === d.cols - 1 && dir === E) { reached = true; continue; }
      const [dr, dc] = DELTA[dir];
      const nr = r + dr, nc = c + dc;
      const nt = nr >= 0 && nr < d.rows && nc >= 0 && nc < d.cols ? g[nr][nc] : null;
      if (!nt || !(openings(nt) & opposite(dir))) { leaks.push({ r, c, dir }); continue; }
      if (dist[nr][nc] === -1) { dist[nr][nc] = dist[r][c] + 1; q.push([nr, nc]); }
    }
  }
  return { dist, leaks, reached, solved: reached && leaks.length === 0, sourceBlocked: false };
}

/** Tiles that differ (in effect) between two grids. */
export function diffTiles(a: Grid, b: Grid): [number, number][] {
  const out: [number, number][] = [];
  a.forEach((row, r) => row.forEach((t, c) => {
    const u = b[r][c];
    if (!t || !u) return;
    if (t.k === 'V' ? t.open !== u.open : openings(t) !== openings(u)) out.push([r, c]);
  }));
  return out;
}

/** Exhaustive solver for level checking: minimum number of tiles to change. */
export function minMoves(d: WaterData): number {
  const g = parseGrid(d.grid);
  const vars: { r: number; c: number; n: number }[] = [];
  g.forEach((row, r) => row.forEach((t, c) => {
    if (!t) return;
    if (t.k === 'V') vars.push({ r, c, n: 2 });
    else if (!t.fixed && rotStates(t.k) > 1) vars.push({ r, c, n: rotStates(t.k) });
  }));
  const init = vars.map((v) => { const t = g[v.r][v.c]!; return t.k === 'V' ? (t.open ? 1 : 0) : t.r % v.n; });
  let best = Infinity;
  const cur = init.slice();
  const rec = (i: number, changed: number) => {
    if (changed >= best) return;
    if (i === vars.length) {
      vars.forEach((v, j) => { const t = g[v.r][v.c]!; if (t.k === 'V') t.open = cur[j] === 1; else t.r = cur[j]; });
      if (flow(d, g).solved) best = changed;
      return;
    }
    for (let s = 0; s < vars[i].n; s++) { cur[i] = s; rec(i + 1, changed + (s === init[i] ? 0 : 1)); }
    cur[i] = init[i];
  };
  rec(0, 0);
  return best;
}
