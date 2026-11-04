/**
 * Generates Light Lab levels 4–25. Each level is built backwards from a real beam path, then
 * scrambled; the exhaustive solver confirms it's solvable and sets par. Deterministic (seeded).
 */
import { LightData, Mirror, Wall, trace, solve, movesNeeded, MIRROR_STEPS } from '../src/puzzles/light/engine';
import { lightContent, lightHints } from './level-content';

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s += 0x6d2b79f5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

type P = { x: number; y: number };
const DIRV: Record<number, P> = { 0: { x: 1, y: 0 }, 45: { x: 1, y: 1 }, 90: { x: 0, y: 1 }, 135: { x: -1, y: 1 }, 180: { x: -1, y: 0 }, 225: { x: -1, y: -1 }, 270: { x: 0, y: -1 }, 315: { x: 1, y: -1 } };
const norm = (a: number) => ((a % 360) + 360) % 360;
const G = 40;
const inBox = (p: P, m = 0) => p.x >= 80 + m && p.x <= 720 - m && p.y >= 60 + m && p.y <= 460 - m;
const d2 = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
function segPointDist(a: P, b: P, p: P) {
  const vx = b.x - a.x, vy = b.y - a.y; const L = vx * vx + vy * vy;
  const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / L)) : 0;
  return Math.hypot(a.x + vx * t - p.x, a.y + vy * t - p.y);
}
function segRect(a: P, b: P, w: Wall, pad: number) {
  // sample along the segment (good enough for axis-aligned rects at this scale)
  const n = Math.ceil(d2(a, b) / 4);
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n;
    if (x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + pad) return true;
  }
  return false;
}

interface Params { pathMirrors: number; diag: boolean; walls: number; decoys: number; fixed: number; anySide: boolean }

function attempt(r: () => number, p: Params): (LightData & { pathIdx: number[] }) | null {
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  // emitter on an edge
  const side = p.anySide ? pick(['L', 'R', 'T', 'B']) : 'L';
  const gy = () => 60 + G * (1 + Math.floor(r() * 9)), gx = () => 80 + G * (1 + Math.floor(r() * 15));
  let em: P & { angle: number };
  if (side === 'L') em = { x: 64, y: gy(), angle: 0 };
  else if (side === 'R') em = { x: 736, y: gy(), angle: 180 };
  else if (side === 'T') em = { x: gx(), y: 40, angle: 90 };
  else em = { x: gx(), y: 480, angle: 270 };

  const pts: P[] = [em];
  const mirrors: Mirror[] = [];
  let cur: P = em, dir = em.angle;
  const legs: [P, P][] = [];
  for (let i = 0; i <= p.pathMirrors; i++) {
    const last = i === p.pathMirrors;
    let placed = false;
    for (let tries = 0; tries < 40 && !placed; tries++) {
      const v = DIRV[dir];
      const diagLeg = v.x !== 0 && v.y !== 0;
      const n = diagLeg ? 2 + Math.floor(r() * 5) : 3 + Math.floor(r() * 9);
      const q = { x: cur.x + v.x * G * n, y: cur.y + v.y * G * n };
      if (!inBox(q, last ? 0 : 10)) continue;
      if (pts.some((o) => d2(o, q) < 90)) continue;
      // the new leg must keep clear of earlier mirrors, and earlier legs must keep clear of q
      if (mirrors.some((m) => d2(m, cur) > 1 && segPointDist(cur, q, m) < 48)) continue;
      if (legs.slice(0, -1).some(([a, b]) => segPointDist(a, b, q) < 60) || (legs.length && segPointDist(legs[legs.length - 1][0], legs[legs.length - 1][1], q) < 60 && d2(q, cur) < 60)) continue;
      if (last) { pts.push(q); legs.push([cur, q]); placed = true; break; }
      const turns = (p.diag ? [45, 90, 135, -45, -90, -135] : [90, -90]);
      const nd = norm(dir + pick(turns));
      const phi = norm((dir + nd + (Math.abs(dir - nd) > 180 ? 360 : 0)) / 2) % 180;
      const step = Math.round(phi / 22.5) % MIRROR_STEPS;
      mirrors.push({ x: q.x, y: q.y, step });
      pts.push(q); legs.push([cur, q]);
      cur = q; dir = nd; placed = true;
    }
    if (!placed) return null;
  }
  const target = pts[pts.length - 1];
  const data: LightData = { emitter: em, target: { x: target.x, y: target.y, r: 24 }, mirrors: mirrors.map((m) => ({ ...m })), walls: [] };
  const sol = mirrors.map((m) => m.step);
  const t0 = trace(data, sol);
  if (!t0.hitTarget || t0.mirrorHits.join() !== mirrors.map((_, i) => i).join()) return null;

  // walls: keep clear of the true beam, the mirrors and the crystal
  for (let k = 0, tries = 0; k < p.walls && tries < 300; tries++) {
    const vert = r() < 0.5;
    const w: Wall = vert
      ? { x: 100 + Math.floor(r() * 15) * G, y: 40 + Math.floor(r() * 9) * G, w: 34, h: 80 + Math.floor(r() * 4) * G }
      : { x: 100 + Math.floor(r() * 14) * G, y: 50 + Math.floor(r() * 10) * G, w: 80 + Math.floor(r() * 4) * G, h: 34 };
    if (w.x + w.w > 780 || w.y + w.h > 500) continue;
    if (legs.some(([a, b]) => segRect(a, b, w, 14))) continue;
    if ([...mirrors, target, em].some((o) => o.x > w.x - 48 && o.x < w.x + w.w + 48 && o.y > w.y - 48 && o.y < w.y + w.h + 48)) continue;
    if (data.walls.some((o) => w.x < o.x + o.w + 30 && w.x + w.w + 30 > o.x && w.y < o.y + o.h + 30 && w.y + w.h + 30 > o.y)) continue;
    data.walls.push(w); k++;
  }
  // decoy mirrors off the route
  const decoyIdx: number[] = [];
  for (let k = 0, tries = 0; k < p.decoys && tries < 300; tries++) {
    const q = { x: 120 + Math.floor(r() * 14) * G, y: 80 + Math.floor(r() * 10) * G };
    if (legs.some(([a, b]) => segPointDist(a, b, q) < 56)) continue;
    if ([...data.mirrors, target, em].some((o) => d2(o, q) < 100)) continue;
    if (data.walls.some((w) => q.x > w.x - 44 && q.x < w.x + w.w + 44 && q.y > w.y - 44 && q.y < w.y + w.h + 44)) continue;
    decoyIdx.push(data.mirrors.length);
    data.mirrors.push({ x: q.x, y: q.y, step: Math.floor(r() * 8) });
    k++;
  }
  const solution = data.mirrors.map((m) => m.step);
  if (!trace(data, solution).hitTarget) return null;
  // bolt some route mirrors in place, scramble the rest
  const route = mirrors.map((_, i) => i);
  const fixed = new Set<number>();
  while (fixed.size < Math.min(p.fixed, route.length - 2)) fixed.add(1 + Math.floor(r() * (route.length - 1)));
  data.mirrors.forEach((m, i) => {
    if (fixed.has(i)) { m.fixed = true; return; }
    if (i < mirrors.length) { let s; do { s = Math.floor(r() * 8); } while (s === solution[i]); m.step = s; }
  });
  data.solution = solution;
  if (trace(data).hitTarget) return null;
  return { ...data, pathIdx: route };
}

export function generateLight() {
  const out = [];
  for (let i = 4; i <= 25; i++) {
    const p: Params = {
      pathMirrors: Math.min(7, 2 + Math.floor((i - 4) / 3)),
      diag: i >= 6,
      walls: Math.min(7, 2 + Math.floor((i - 4) / 3)),
      decoys: i < 8 ? 0 : i < 17 ? 1 : 2,
      fixed: i < 12 ? 0 : i < 20 ? 1 : 2,
      anySide: i >= 9,
    };
    const r = rng(1000 + i * 7919);
    let lvl = null; let n = 0;
    while (!lvl) {
      n++;
      const cand = attempt(r, p);
      if (!cand) continue;
      const movable = cand.mirrors.filter((m) => !m.fixed).length;
      const init = cand.mirrors.map((m) => m.step);
      let par: number;
      if (movable <= 4) {
        const best = solve(cand, init);
        if (!best) continue;
        par = movesNeeded(init, best);
        // reject if a shortcut makes the level much easier than intended
        const routeMovable = cand.mirrors.slice(0, p.pathMirrors).filter((m) => !m.fixed).length;
        if (par < routeMovable - 1) continue;
      } else par = movesNeeded(init, cand.solution!);
      const { pathIdx, ...data } = cand;
      void pathIdx;
      const c = lightContent[i - 4];
      const fixedN = data.mirrors.filter((m) => m.fixed).length;
      const movN = data.mirrors.length - fixedN;
      const objective = `Light the crystal. ${movN} mirror${movN === 1 ? '' : 's'} can turn${fixedN ? `, ${fixedN} ${fixedN === 1 ? 'is' : 'are'} bolted down` : ''}.`;
      lvl = { id: `light-${i}`, lab: 'light', index: i, title: c.title, objective, hint: lightHints[(i - 4) % lightHints.length], fact: c.fact, par, data };
      if (n > 20000) throw new Error('light gen stuck ' + i);
    }
    out.push(lvl);
  }
  return out;
}
