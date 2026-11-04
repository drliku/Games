// Pure game-state logic: moves, undo, reset, hints, completion.
// The UI holds a GameState and replaces it with the result of these functions.

import { evaluate, type EvalResult, type Layout } from './circuit';
import { layoutOf, type Puzzle } from './generator';
import { rotateMask, turnsTo } from './grid';

export type Move =
  | { t: 'rotate'; cell: number; d: 1 | -1 }
  | { t: 'toggle'; cell: number }
  | { t: 'hint'; cell: number; fromRot: number; toRot: number; fromClosed: boolean; toClosed: boolean };

export interface GameState {
  puzzle: Puzzle;
  layout: Layout;
  /** Cumulative rotation per tile (not wrapped, so animations always turn the right way). */
  rot: number[];
  closed: boolean[];
  history: Move[];
  hintsUsed: number;
  result: EvalResult;
  solved: boolean;
}

export interface Snapshot {
  id: string;
  rot: number[];
  closed: boolean[];
  history: Move[];
  hintsUsed: number;
}

function withResult(s: Omit<GameState, 'result' | 'solved'>): GameState {
  const result = evaluate(s.layout, s.rot, s.closed);
  return { ...s, result, solved: result.ok };
}

export function newGame(puzzle: Puzzle): GameState {
  return withResult({
    puzzle,
    layout: layoutOf(puzzle),
    rot: puzzle.initialRot.slice(),
    closed: puzzle.initialClosed.slice(),
    history: [],
    hintsUsed: 0,
  });
}

export const moveCount = (s: GameState): number => s.history.length;

export function isInteractive(s: GameState, cell: number): boolean {
  const t = s.layout.tiles[cell];
  if (!t || t.kind === 'empty') return false;
  return t.kind === 'switch' || !t.locked;
}

function apply(s: GameState, m: Move): GameState {
  const rot = s.rot.slice();
  const closed = s.closed.slice();
  if (m.t === 'rotate') rot[m.cell] += m.d;
  else if (m.t === 'toggle') closed[m.cell] = !closed[m.cell];
  else {
    rot[m.cell] = m.toRot;
    closed[m.cell] = m.toClosed;
  }
  return withResult({ ...s, rot, closed, history: [...s.history, m], hintsUsed: s.hintsUsed + (m.t === 'hint' ? 1 : 0) });
}

/** Tap a tile: rotate it (clockwise by default) or flip a switch. No-op once solved. */
export function tap(s: GameState, cell: number, d: 1 | -1 = 1): GameState {
  if (s.solved || !isInteractive(s, cell)) return s;
  if (s.layout.tiles[cell].kind === 'switch') return apply(s, { t: 'toggle', cell });
  return apply(s, { t: 'rotate', cell, d });
}

export function undo(s: GameState): GameState {
  const m = s.history[s.history.length - 1];
  if (!m || s.solved) return s;
  const rot = s.rot.slice();
  const closed = s.closed.slice();
  if (m.t === 'rotate') rot[m.cell] -= m.d;
  else if (m.t === 'toggle') closed[m.cell] = !closed[m.cell];
  else {
    rot[m.cell] = m.fromRot;
    closed[m.cell] = m.fromClosed;
  }
  return withResult({ ...s, rot, closed, history: s.history.slice(0, -1) });
}

/** Back to the starting position. Rotations keep turning forward so the animation stays smooth. */
export function reset(s: GameState): GameState {
  const rot = s.rot.map((r, c) => {
    const target = s.puzzle.initialRot[c];
    const delta = (((target - r) % 4) + 4) % 4;
    return r + delta;
  });
  return withResult({ ...s, rot, closed: s.puzzle.initialClosed.slice(), history: [] });
}

export function isTileCorrect(s: GameState, cell: number): boolean {
  const p = s.puzzle;
  const t = p.tiles[cell];
  if (t.kind === 'switch') return s.closed[cell] === p.solutionClosed[cell];
  if (p.solutionMask[cell] < 0) return true;
  return rotateMask(t.base, s.rot[cell]) === p.solutionMask[cell];
}

export interface Hint {
  cell: number;
  move: Move;
}

/**
 * One useful move toward the reference solution: the first wrong circuit tile
 * nearest the battery, then switches, then trap-branch wiring. Once every
 * circuit tile matches, the puzzle is guaranteed solved (decoys can't touch it).
 */
export function findHint(s: GameState): Hint | null {
  if (s.solved) return null;
  const p = s.puzzle;
  const essential = p.order.filter((c) => p.role[c] === 'essential');
  const trap = p.order.filter((c) => p.role[c] === 'trap');
  const passes = [
    essential.filter((c) => p.tiles[c].kind !== 'switch'),
    [...essential, ...trap].filter((c) => p.tiles[c].kind === 'switch'),
    trap.filter((c) => p.tiles[c].kind !== 'switch'),
  ];
  for (const cells of passes) {
    for (const c of cells) {
      if (isTileCorrect(s, c)) continue;
      const t = p.tiles[c];
      if (t.kind === 'switch') {
        return {
          cell: c,
          move: { t: 'hint', cell: c, fromRot: s.rot[c], toRot: s.rot[c], fromClosed: s.closed[c], toClosed: !s.closed[c] },
        };
      }
      if (t.locked) continue;
      const k = turnsTo(t.base, s.rot[c], p.solutionMask[c]);
      if (k === null || k === 0) continue;
      return {
        cell: c,
        move: { t: 'hint', cell: c, fromRot: s.rot[c], toRot: s.rot[c] + k, fromClosed: s.closed[c], toClosed: s.closed[c] },
      };
    }
  }
  return null;
}

export function applyHint(s: GameState): { state: GameState; cell: number } | null {
  const h = findHint(s);
  if (!h) return null;
  return { state: apply(s, h.move), cell: h.cell };
}

export function stars(moves: number, par: number, hintsUsed: number): 1 | 2 | 3 {
  let st: 1 | 2 | 3 = moves <= par ? 3 : moves <= Math.ceil(par * 1.5) + 2 ? 2 : 1;
  if (hintsUsed > 0 && st === 3) st = 2;
  return st;
}

export function snapshot(s: GameState): Snapshot {
  return { id: s.puzzle.id, rot: s.rot, closed: s.closed, history: s.history, hintsUsed: s.hintsUsed };
}

export function restore(puzzle: Puzzle, snap: Snapshot | undefined): GameState {
  const n = puzzle.w * puzzle.h;
  if (!snap || snap.id !== puzzle.id || snap.rot.length !== n || snap.closed.length !== n) return newGame(puzzle);
  const s = withResult({
    puzzle,
    layout: layoutOf(puzzle),
    rot: snap.rot.slice(),
    closed: snap.closed.slice(),
    history: snap.history.slice(),
    hintsUsed: snap.hintsUsed,
  });
  return s.solved ? newGame(puzzle) : s;
}
