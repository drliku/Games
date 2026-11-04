/**
 * Generates Magnetic Maze levels 4–25: a random grid maze, partly opened into rooms, with pits
 * beside the route. The solution is found by simulating the real physics, greedily taking the
 * longest safe pull each time, and par is the number of drops it needed.
 */
import { MagnetData, Rect, Drop, simulate, validDrop, circleHitsRect } from '../src/puzzles/magnet/engine';
import { magnetContent, magnetHints } from './level-content';
import { rng } from './gen-light';

interface Params { cols: number; rows: number; braid: number; pits: number; magnets: number }

const X0 = 16, Y0 = 16, W = 658, H = 488, T = 14;

function attempt(r: () => number, p: Params): (MagnetData & { par: number }) | null {
  const { cols, rows } = p;
  const cw = W / cols, ch = H / rows;
  const center = (c: number, rr: number) => ({ x: Math.round(X0 + c * cw + cw / 2), y: Math.round(Y0 + rr * ch + ch / 2) });
  // walls between cells: right[r][c] (between c and c+1), down[r][c] (between r and r+1)
  const right = Array.from({ length: rows }, () => Array(cols).fill(true));
  const down = Array.from({ length: rows }, () => Array(cols).fill(true));
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const sr = Math.floor(r() * rows);
  const stack: [number, number][] = [[sr, 0]]; seen[sr][0] = true;
  while (stack.length) {
    const [y, x] = stack[stack.length - 1];
    const nb = ([[0, 1], [1, 0], [0, -1], [-1, 0]] as const).map(([dy, dx]) => [y + dy, x + dx] as [number, number])
      .filter(([ny, nx]) => ny >= 0 && ny < rows && nx >= 0 && nx < cols && !seen[ny][nx]);
    if (!nb.length) { stack.pop(); continue; }
    const [ny, nx] = nb[Math.floor(r() * nb.length)];
    if (ny === y) right[y][Math.min(x, nx)] = false; else down[Math.min(y, ny)][x] = false;
    seen[ny][nx] = true; stack.push([ny, nx]);
  }
  // open up some extra walls to make rooms and loops
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (x < cols - 1 && right[y][x] && r() < p.braid) right[y][x] = false;
    if (y < rows - 1 && down[y][x] && r() < p.braid) down[y][x] = false;
  }
  // BFS route from start to the farthest cell in the last column
  const open = (y: number, x: number, ny: number, nx: number) =>
    ny === y ? !right[y][Math.min(x, nx)] : !down[Math.min(y, ny)][x];
  const dist = Array.from({ length: rows }, () => Array(cols).fill(-1));
  const prev = new Map<string, [number, number]>();
  const q: [number, number][] = [[sr, 0]]; dist[sr][0] = 0;
  while (q.length) {
    const [y, x] = q.shift()!;
    for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const ny = y + dy, nx = x + dx;
      if (ny < 0 || ny >= rows || nx < 0 || nx >= cols || dist[ny][nx] >= 0 || !open(y, x, ny, nx)) continue;
      dist[ny][nx] = dist[y][x] + 1; prev.set(`${ny},${nx}`, [y, x]); q.push([ny, nx]);
    }
  }
  let gr = 0;
  for (let y = 0; y < rows; y++) if (dist[y][cols - 1] > dist[gr][cols - 1]) gr = y;
  const route: [number, number][] = [];
  let cur: [number, number] | undefined = [gr, cols - 1];
  while (cur) { route.unshift(cur); cur = prev.get(`${cur[0]},${cur[1]}`); }
  if (route.length < cols + Math.floor(rows / 2)) return null;

  const walls: Rect[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (x < cols - 1 && right[y][x]) walls.push({ x: Math.round(X0 + (x + 1) * cw - T / 2), y: Math.round(Y0 + y * ch - T / 2), w: T, h: Math.round(ch + T) });
    if (y < rows - 1 && down[y][x]) walls.push({ x: Math.round(X0 + x * cw - T / 2), y: Math.round(Y0 + (y + 1) * ch - T / 2), w: Math.round(cw + T), h: T });
  }
  // pits: in cells next to the route (open to it), sometimes nudged toward the route
  const onRoute = new Set(route.map(([y, x]) => `${y},${x}`));
  const candidates: [number, number][] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!onRoute.has(`${y},${x}`)) candidates.push([y, x]);
  candidates.sort(() => r() - 0.5);
  const pits: MagnetData['pits'] = [];
  for (const [y, x] of candidates) {
    if (pits.length >= p.pits) break;
    const c = center(x, y);
    const rad = Math.round(Math.min(cw, ch) * (0.24 + r() * 0.08));
    const pit = { x: c.x + Math.round((r() - 0.5) * cw * 0.3), y: c.y + Math.round((r() - 0.5) * ch * 0.3), r: rad };
    if (walls.some((wl) => circleHitsRect(pit, rad + 6, wl))) continue; // keep pits clear of walls
    pits.push(pit);
  }
  const start = center(0, sr), goal = center(cols - 1, gr);
  const d: MagnetData = { start, goal, walls, pits, magnets: p.magnets, solution: [] };

  // greedy physics solve: from the ball's cell, try the farthest route cell first
  const pts = route.map(([y, x]) => center(x, y));
  const sol: Drop[] = [];
  let at = 0;
  while (at < pts.length - 1) {
    let ok = false;
    for (let j = pts.length - 1; j > at; j--) {
      if (Math.hypot(pts[j].x - pts[at].x, pts[j].y - pts[at].y) > 300) continue;
      if (!validDrop(d, pts[j])) continue;
      const trial = [...sol, { m: 0, x: pts[j].x, y: pts[j].y }];
      const res = simulate(d, trial);
      const end = res.trail[res.trail.length - 1];
      const reached = res.result === 'goal' || (res.result === null && end && Math.hypot(end.x - pts[j].x, end.y - pts[j].y) < 3);
      if (reached) { sol.push(trial[trial.length - 1]); at = j; ok = true; if (res.result === 'goal') at = pts.length - 1; break; }
    }
    if (!ok) return null;
  }
  if (simulate(d, sol).result !== 'goal') return null;
  d.solution = sol;
  return { ...d, par: sol.length };
}

export function generateMagnet() {
  const out = [];
  for (let i = 4; i <= 25; i++) {
    const p: Params = {
      cols: i < 8 ? 4 : i < 14 ? 5 : i < 20 ? 6 : 7,
      rows: i < 8 ? 3 : i < 17 ? 4 : 5,
      braid: i < 6 ? 0.1 : i < 15 ? 0.22 : 0.3,
      pits: Math.min(9, 1 + Math.floor((i - 4) / 2.5)),
      magnets: i < 10 ? 1 : 2,
    };
    const r = rng(5000 + i * 104729);
    let lvl = null;
    for (let n = 0; !lvl; n++) {
      if (n > 3000) throw new Error('magnet gen stuck ' + i);
      const cand = attempt(r, p);
      if (!cand) continue;
      const minPar = 3 + Math.floor((i - 4) / 3);
      if (cand.par < minPar) continue;
      const { par, ...data } = cand;
      const c = magnetContent[i - 4];
      const objective = `Lead the ball to the green ring.${data.pits.length ? ` Avoid the ${data.pits.length} pit${data.pits.length === 1 ? '' : 's'}.` : ''}${data.magnets > 1 ? ' You have two magnets.' : ''}`;
      lvl = { id: `magnet-${i}`, lab: 'magnet', index: i, title: c.title, objective, hint: magnetHints[(i - 4) % magnetHints.length], fact: c.fact, par, data };
    }
    out.push(lvl);
  }
  return out;
}
