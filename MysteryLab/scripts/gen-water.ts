/**
 * Generates Water Works levels 4–25 on the 7×5 grid: a random pipe route from tap to tank, side
 * branches capped by valves, valves on the route, decoy pipes and rocks, then scrambled.
 * Par = tiles that differ from the built solution (an upper bound; the checker confirms solvable).
 */
import { DIRS, E, N, S, W, Tile, PipeKind, flow, parseGrid, diffTiles, rotateBits, WaterData } from '../src/puzzles/water/engine';
import { waterContent, waterHints } from './level-content';
import { rng } from './gen-light';

const ROWS = 5, COLS = 7;
const STEP: Record<number, [number, number]> = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [W]: [0, -1] };
const opp = (d: number) => (d === N ? S : d === S ? N : d === E ? W : E);
const BASE: Record<string, number> = { I: N | S, L: N | E, T: N | E | S, X: 15, V: N | S };

function fit(kind: PipeKind, bits: number): number {
  for (let r = 0; r < 4; r++) if (rotateBits(BASE[kind], r) === bits) return r;
  return -1;
}
function tok(t: Tile | null): string {
  if (!t) return '.. ';
  if (t.k === 'R') return 'R. ';
  if (t.k === 'V') return `V${t.r}${t.open ? 'o' : 'c'}`;
  return `${t.k}${t.r}${t.fixed ? '*' : '.'}`;
}
const ser = (g: (Tile | null)[][]) => g.map((row) => row.map(tok).join(' ').replace(/\s+$/, ''));

interface Params { minLen: number; maxLen: number; routeValves: number; tees: number; crosses: number; fixed: number; decoys: number; rocks: number }

function attempt(r: () => number, p: Params) {
  const src = Math.floor(r() * ROWS), dst = Math.floor(r() * ROWS);
  // random self-avoiding walk with backtracking
  const path: [number, number][] = [[src, 0]];
  const used = new Set([`${src},0`]);
  const ok = (y: number, x: number) => y >= 0 && y < ROWS && x >= 0 && x < COLS && !used.has(`${y},${x}`);
  let guard = 0;
  const walk = (): boolean => {
    if (++guard > 20000) return false;
    const [y, x] = path[path.length - 1];
    if (y === dst && x === COLS - 1) return path.length >= p.minLen && path.length <= p.maxLen;
    if (path.length >= p.maxLen) return false;
    const dirs = [...DIRS].sort(() => r() - 0.5);
    for (const d of dirs) {
      const [dy, dx] = STEP[d]; const ny = y + dy, nx = x + dx;
      if (!ok(ny, nx)) continue;
      path.push([ny, nx]); used.add(`${ny},${nx}`);
      if (walk()) return true;
      path.pop(); used.delete(`${ny},${nx}`);
    }
    return false;
  };
  if (!walk()) return null;

  const g: (Tile | null)[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  const bits: number[] = path.map((_, i) => {
    const [y, x] = path[i];
    const inD = i === 0 ? W : (() => { const [py, px] = path[i - 1]; return py < y ? N : py > y ? S : px < x ? W : E; })();
    const outD = i === path.length - 1 ? E : (() => { const [ny, nx] = path[i + 1]; return ny < y ? N : ny > y ? S : nx < x ? W : E; })();
    return inD | outD;
  });
  path.forEach(([y, x], i) => {
    const b = bits[i];
    const k: PipeKind = b === (N | S) || b === (E | W) ? 'I' : 'L';
    g[y][x] = { k, r: fit(k, b) };
  });
  const free = (y: number, x: number) => y >= 0 && y < ROWS && x >= 0 && x < COLS && !g[y][x];
  const idxs = path.map((_, i) => i).sort(() => r() - 0.5);
  // crosses: straight route tiles whose two side cells are free, capped by closed valves
  let crosses = 0, tees = 0, valves = 0;
  for (const i of idxs) {
    const [y, x] = path[i]; const t = g[y][x]!;
    if (crosses < p.crosses && t.k === 'I') {
      const sides = bits[i] === (N | S) ? [E, W] : [N, S];
      if (sides.every((d) => free(y + STEP[d][0], x + STEP[d][1]))) {
        g[y][x] = { k: 'X', r: 0, fixed: true };
        for (const d of sides) { const [vy, vx] = [y + STEP[d][0], x + STEP[d][1]]; g[vy][vx] = { k: 'V', r: d === N || d === S ? 0 : 1, fixed: true, open: false }; }
        crosses++; continue;
      }
    }
    if (tees < p.tees && (t.k === 'I' || t.k === 'L')) {
      const extra = DIRS.filter((d) => !(bits[i] & d) && free(y + STEP[d][0], x + STEP[d][1]));
      if (extra.length) {
        const d = extra[Math.floor(r() * extra.length)];
        g[y][x] = { k: 'T', r: fit('T', bits[i] | d) };
        const [vy, vx] = [y + STEP[d][0], x + STEP[d][1]];
        g[vy][vx] = { k: 'V', r: d === N || d === S ? 0 : 1, fixed: true, open: false };
        tees++; continue;
      }
    }
    if (valves < p.routeValves && t.k === 'I' && i > 0) {
      g[y][x] = { k: 'V', r: bits[i] === (N | S) ? 0 : 1, fixed: true, open: true };
      valves++;
    }
  }
  if (tees < p.tees || crosses < p.crosses) return null;
  // fixed route pipes (given), never the first tile
  const fixable = path.map((pt, i) => ({ pt, i })).filter(({ pt: [y, x], i }) => i > 0 && (g[y][x]!.k === 'I' || g[y][x]!.k === 'L'));
  fixable.sort(() => r() - 0.5).slice(0, p.fixed).forEach(({ pt: [y, x] }) => { g[y][x]!.fixed = true; });
  // decoys and rocks
  const empties: [number, number][] = [];
  g.forEach((row, y) => row.forEach((t, x) => { if (!t) empties.push([y, x]); }));
  empties.sort(() => r() - 0.5);
  let e = 0;
  for (let k = 0; k < p.rocks && e < empties.length; k++, e++) { const [y, x] = empties[e]; g[y][x] = { k: 'R', r: 0, fixed: true }; }
  const kinds: PipeKind[] = ['I', 'L', 'L', 'T'];
  for (let k = 0; k < p.decoys && e < empties.length; k++, e++) { const [y, x] = empties[e]; g[y][x] = { k: kinds[Math.floor(r() * kinds.length)], r: Math.floor(r() * 4), fixed: r() < 0.25 }; }

  const data: WaterData = { rows: ROWS, cols: COLS, source: src, target: dst, grid: [], solution: ser(g) };
  if (!flow(data, parseGrid(data.solution)).solved) return null;
  // scramble: rotate movable route tiles, flip valves to the wrong state
  const init = g.map((row) => row.map((t) => (t ? { ...t } : null)));
  path.forEach(([y, x]) => {
    const t = init[y][x]!;
    if (t.k === 'V') { t.open = r() < 0.25 ? t.open : !t.open; return; }
    if (t.fixed) return;
    t.r = (t.r + 1 + Math.floor(r() * 3)) % 4;
  });
  init.forEach((row) => row.forEach((t) => { if (t && t.k === 'V' && !t.open && !path.some(([y, x]) => init[y][x] === t)) t.open = r() < 0.8; }));
  data.grid = ser(init);
  const g0 = parseGrid(data.grid);
  if (flow(data, g0).solved) return null;
  const par = diffTiles(g0, parseGrid(data.solution)).length;
  return { data, par };
}

export function generateWater() {
  const out = [];
  for (let i = 4; i <= 25; i++) {
    const p: Params = {
      minLen: Math.min(20, 5 + Math.floor(i * 0.6)), maxLen: Math.min(26, 10 + Math.floor(i * 0.6)),
      routeValves: i < 6 ? 0 : i < 15 ? 1 : 2,
      tees: i < 5 ? 0 : i < 12 ? 1 : i < 20 ? 2 : 3,
      crosses: i < 9 ? 0 : i < 18 ? 1 : 2,
      fixed: Math.max(1, 5 - Math.floor(i / 5)),
      decoys: Math.min(8, 2 + Math.floor(i / 4)),
      rocks: i % 3 === 0 ? 2 : 1,
    };
    const r = rng(9000 + i * 15485863);
    let lvl = null;
    for (let n = 0; !lvl; n++) {
      if (n > 5000) throw new Error('water gen stuck ' + i);
      const cand = attempt(r, p);
      if (!cand) continue;
      const c = waterContent[i - 4];
      const v = cand.data.solution.join(' ').split(/\s+/).filter((t) => t.startsWith('V')).length;
      const objective = `Connect the tap to the tank with no spills.${v ? ` ${v} valve${v === 1 ? '' : 's'} to set.` : ''}`;
      lvl = { id: `water-${i}`, lab: 'water', index: i, title: c.title, objective, hint: waterHints[(i - 4) % waterHints.length], fact: c.fact, par: cand.par, data: cand.data };
    }
    out.push(lvl);
  }
  return out;
}
