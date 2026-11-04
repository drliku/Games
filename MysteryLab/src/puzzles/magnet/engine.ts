import { Vec } from '../../core/types';

export interface Drop { m: number; x: number; y: number }
export interface Rect { x: number; y: number; w: number; h: number }
export interface MagnetData {
  start: Vec;
  goal: Vec;
  walls: Rect[];
  pits: { x: number; y: number; r: number }[];
  magnets: number;          // how many magnets are in the tray
  solution: Drop[];         // magnet drops, in order (used for hints & tests)
}

export const FIELD = { x: 0, y: 0, w: 690, h: 520 };
export const TRAY_X = 700;
export const BALL_R = 14;
export const MAGNET_R = 20;
export const GOAL_R = 26;
export const RANGE = 300;        // px — beyond this the pull is negligible
const K = 1400;                    // pull strength (px/s² right next to the magnet)
const DAMPING = 1.6;              // per second (rolling friction)
const MAX_SPEED = 460;
const STICK_DIST = 20;
export const DT = 1 / 240;

export interface MagnetState {
  x: number; y: number;          // magnet centre
  placed: boolean;               // on the field (false = in tray)
  held: boolean;                 // currently being dragged (lifted, no pull)
}
export interface BallState { x: number; y: number; vx: number; vy: number; stuckTo: number | null }
export type StepEvent = null | 'goal' | 'pit';

export function trayPos(i: number): Vec { return { x: 745, y: 110 + i * 90 }; }

export function initMagnets(d: MagnetData): MagnetState[] {
  return Array.from({ length: d.magnets }, (_, i) => ({ ...trayPos(i), placed: false, held: false }));
}
export function initBall(d: MagnetData): BallState { return { x: d.start.x, y: d.start.y, vx: 0, vy: 0, stuckTo: null }; }

/** Field border walls plus the level's own walls. */
export function allWalls(d: MagnetData): Rect[] {
  const t = 16;
  return [
    { x: FIELD.x, y: FIELD.y, w: FIELD.w, h: t },
    { x: FIELD.x, y: FIELD.y + FIELD.h - t, w: FIELD.w, h: t },
    { x: FIELD.x, y: FIELD.y, w: t, h: FIELD.h },
    { x: FIELD.x + FIELD.w - t, y: FIELD.y, w: t, h: FIELD.h },
    ...d.walls,
  ];
}

export function circleHitsRect(c: Vec, r: number, w: Rect): boolean {
  const cx = Math.max(w.x, Math.min(c.x, w.x + w.w));
  const cy = Math.max(w.y, Math.min(c.y, w.y + w.h));
  return (c.x - cx) ** 2 + (c.y - cy) ** 2 < r * r;
}

/** Can a magnet be dropped here? Must be inside the field and not overlapping a wall. */
export function validDrop(d: MagnetData, p: Vec): boolean {
  if (p.x < FIELD.x || p.x > FIELD.x + FIELD.w || p.y < FIELD.y || p.y > FIELD.y + FIELD.h) return false;
  return !allWalls(d).some((w) => circleHitsRect(p, MAGNET_R - 4, w));
}

/** Advance the ball by one fixed timestep. Mutates `ball`. */
export function step(d: MagnetData, walls: Rect[], ball: BallState, mags: MagnetState[]): StepEvent {
  if (ball.stuckTo !== null) {
    const m = mags[ball.stuckTo];
    if (m && m.placed && !m.held) { ball.x = m.x; ball.y = m.y; ball.vx = ball.vy = 0; return checkGoal(d, ball); }
    ball.stuckTo = null;
  }
  let ax = 0, ay = 0;
  mags.forEach((m, i) => {
    if (!m.placed || m.held) return;
    const dx = m.x - ball.x, dy = m.y - ball.y;
    const dist = Math.hypot(dx, dy);
    if (dist < STICK_DIST) { ball.stuckTo = i; return; }
    if (dist > RANGE) return;
    // inverse-square pull, faded smoothly to zero at the edge of the range
    const fade = 1 - Math.pow(dist / RANGE, 6);
    const a = (K / (1 + (dist / 120) ** 2)) * fade;
    ax += (dx / dist) * a; ay += (dy / dist) * a;
  });
  if (ball.stuckTo !== null) {
    const m = mags[ball.stuckTo];
    ball.x = m.x; ball.y = m.y; ball.vx = ball.vy = 0;
    return checkGoal(d, ball);
  }
  ball.vx += ax * DT; ball.vy += ay * DT;
  const damp = Math.exp(-DAMPING * DT);
  ball.vx *= damp; ball.vy *= damp;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) { ball.vx *= MAX_SPEED / sp; ball.vy *= MAX_SPEED / sp; }
  if (sp < 2 && ax === 0 && ay === 0) { ball.vx = ball.vy = 0; }
  ball.x += ball.vx * DT; ball.y += ball.vy * DT;

  // collide with walls: push out along the contact normal, kill most of the normal velocity
  for (const w of walls) {
    const cx = Math.max(w.x, Math.min(ball.x, w.x + w.w));
    const cy = Math.max(w.y, Math.min(ball.y, w.y + w.h));
    let nx = ball.x - cx, ny = ball.y - cy;
    const dist2 = nx * nx + ny * ny;
    if (dist2 >= BALL_R * BALL_R) continue;
    let dist = Math.sqrt(dist2);
    if (dist < 1e-6) { // centre inside the rect: push out the shortest way
      const opts = [
        { d: ball.x - w.x, nx: -1, ny: 0 }, { d: w.x + w.w - ball.x, nx: 1, ny: 0 },
        { d: ball.y - w.y, nx: 0, ny: -1 }, { d: w.y + w.h - ball.y, nx: 0, ny: 1 },
      ].sort((a, b) => a.d - b.d)[0];
      nx = opts.nx; ny = opts.ny; dist = -opts.d;
    } else { nx /= dist; ny /= dist; }
    const pen = BALL_R - dist;
    ball.x += nx * pen; ball.y += ny * pen;
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) { ball.vx -= 1.25 * vn * nx; ball.vy -= 1.25 * vn * ny; }
  }

  for (const p of d.pits) {
    if (Math.hypot(ball.x - p.x, ball.y - p.y) < p.r - 4) return 'pit';
  }
  return checkGoal(d, ball);
}

function checkGoal(d: MagnetData, ball: BallState): StepEvent {
  return Math.hypot(ball.x - d.goal.x, ball.y - d.goal.y) < GOAL_R - 6 ? 'goal' : null;
}

export function ballAtRest(b: BallState): boolean { return b.stuckTo !== null || Math.hypot(b.vx, b.vy) < 3; }

/** Headless run of a list of drops (used by tests): each drop moves magnet (i % n) and waits for the ball to settle. */
export function simulate(d: MagnetData, drops: Drop[]): { result: StepEvent; trail: Vec[] } {
  const walls = allWalls(d);
  const mags = initMagnets(d);
  const ball = initBall(d);
  const trail: Vec[] = [];
  for (let k = 0; k < drops.length; k++) {
    const i = drops[k].m;
    if (!validDrop(d, drops[k])) return { result: null, trail };
    mags[i].held = true; mags[i].placed = true; mags[i].x = drops[k].x; mags[i].y = drops[k].y;
    // the ball is released while the magnet is lifted for ~0.3s
    for (let s = 0; s < 72; s++) { const e = step(d, walls, ball, mags); if (e) return { result: e, trail }; }
    mags[i].held = false;
    let still = 0;
    for (let s = 0; s < 240 * 10; s++) {
      const e = step(d, walls, ball, mags);
      if (s % 24 === 0) trail.push({ x: ball.x, y: ball.y });
      if (e) return { result: e, trail };
      still = ballAtRest(ball) ? still + 1 : 0;
      if (ball.stuckTo !== null || still > 240) break;
    }
    trail.push({ x: ball.x, y: ball.y });
  }
  return { result: null, trail };
}
