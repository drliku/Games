import { CROSSED, FILLED, UNKNOWN, type Puzzle } from '../types/puzzle';
import { isComplete } from './checkCompletion';
import { generateClues } from './generateClues';
import { findLineDeductions } from './puzzleSolver';

export interface Change {
  i: number;
  from: number;
  to: number;
}
export type Move = Change[];

export interface GameState {
  board: number[];
  past: Move[];
  future: Move[];
  /** Changes made by the drag currently in progress (one undo step). */
  stroke: Move | null;
}

export type GameAction =
  | { type: 'beginStroke' }
  | { type: 'paint'; index: number; to: number }
  | { type: 'endStroke' }
  | { type: 'apply'; changes: { i: number; to: number }[] }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset' }
  | { type: 'load'; board: number[] };

export const initialGame = (cells: number, board?: number[] | null): GameState => ({
  board: board && board.length === cells ? board.slice() : new Array(cells).fill(UNKNOWN),
  past: [],
  future: [],
  stroke: null,
});

const commit = (s: GameState, move: Move): GameState =>
  move.length ? { ...s, past: [...s.past, move], future: [], stroke: null } : { ...s, stroke: null };

export function gameReducer(s: GameState, a: GameAction): GameState {
  switch (a.type) {
    case 'beginStroke':
      return s.stroke ? s : { ...s, stroke: [] };
    case 'paint': {
      if (s.board[a.index] === a.to) return s;
      const change = { i: a.index, from: s.board[a.index], to: a.to };
      const board = s.board.slice();
      board[a.index] = a.to;
      if (s.stroke) return { ...s, board, stroke: [...s.stroke, change] };
      return commit({ ...s, board }, [change]);
    }
    case 'endStroke':
      return s.stroke ? commit(s, s.stroke) : s;
    case 'apply': {
      const base = s.stroke ? commit(s, s.stroke) : s;
      const board = base.board.slice();
      const move: Move = [];
      for (const { i, to } of a.changes) {
        if (board[i] !== to) {
          move.push({ i, from: board[i], to });
          board[i] = to;
        }
      }
      return commit({ ...base, board }, move);
    }
    case 'undo': {
      const base = s.stroke ? commit(s, s.stroke) : s;
      const move = base.past[base.past.length - 1];
      if (!move) return base;
      const board = base.board.slice();
      for (let k = move.length - 1; k >= 0; k--) board[move[k].i] = move[k].from;
      return { board, past: base.past.slice(0, -1), future: [...base.future, move], stroke: null };
    }
    case 'redo': {
      if (s.stroke) return s;
      const move = s.future[s.future.length - 1];
      if (!move) return s;
      const board = s.board.slice();
      for (const c of move) board[c.i] = c.to;
      return { board, past: [...s.past, move], future: s.future.slice(0, -1), stroke: null };
    }
    case 'reset':
      return initialGame(s.board.length);
    case 'load':
      return initialGame(s.board.length, a.board);
  }
}

/**
 * Picks one cell to reveal:
 *  1. a mistake (filled where it should be empty, or crossed where it should be filled);
 *  2. otherwise a cell that can be deduced from a single row or column right now
 *     (preferring cells to fill), so hints teach the next logical step;
 *  3. otherwise any unresolved filled cell.
 */
export function findHint(board: number[], puzzle: Puzzle): { i: number; to: number } | null {
  const { solution, size } = puzzle;
  if (isComplete(board, solution)) return null;
  const sol =(i: number) => solution[Math.floor(i / size)][i % size];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === FILLED && sol(i) === 0) return { i, to: CROSSED };
    if (board[i] === CROSSED && sol(i) === 1) return { i, to: FILLED };
  }
  const known = new Int8Array(board.length);
  board.forEach((v, i) => (known[i] = v === FILLED ? 1 : v === CROSSED ? 0 : -1));
  // After step 1 every known cell is correct, so these deductions are sound.
  const deductions = findLineDeductions(generateClues(solution), known);
  const fill = deductions.find((d) => d.value === 1);
  if (fill) return { i: fill.index, to: FILLED };
  if (deductions[0]) return { i: deductions[0].index, to: CROSSED };
  for (let i = 0; i < board.length; i++) if (board[i] === UNKNOWN && sol(i) === 1) return { i, to: FILLED };
  return null;
}
