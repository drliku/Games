import { describe, expect, it } from 'vitest';
import { CROSSED, FILLED, UNKNOWN, type Puzzle } from '../types/puzzle';
import { generateClues, lineClue } from './generateClues';
import { isComplete } from './checkCompletion';
import { countSolutions, lineSolve, solveLine } from './puzzleSolver';
import { validatePuzzle } from './validatePuzzle';
import { findHint, gameReducer, initialGame } from './gameState';
import { decodeBoard, emptySave, encodeBoard, loadSave, writeSave, STORAGE_KEY } from './storage';
import { fromArt } from '../data/puzzles';

describe('clue generation', () => {
  it('counts consecutive groups', () => {
    expect(lineClue([1, 1, 0, 1, 1, 1])).toEqual([2, 3]);
    expect(lineClue([1, 1, 1, 0, 1])).toEqual([3, 1]);
    expect(lineClue([0, 1, 0, 1, 0])).toEqual([1, 1]);
    expect(lineClue([1, 1, 1, 1, 1])).toEqual([5]);
  });
  it('returns [0] for an empty line', () => {
    expect(lineClue([0, 0, 0])).toEqual([0]);
  });
  it('builds row and column clues from a solution', () => {
    const heart = [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ];
    const c = generateClues(heart);
    expect(c.rows).toEqual([[1, 1], [5], [5], [3], [1]]);
    expect(c.cols).toEqual([[2], [4], [4], [4], [2]]);
  });
});

describe('solver', () => {
  it('line solver finds forced cells by overlap', () => {
    // A 4 in 5 cells: middle three are certain.
    expect(Array.from(solveLine([-1, -1, -1, -1, -1], [4])!)).toEqual([-1, 1, 1, 1, -1]);
    // 3 1 in 5 cells is fully determined.
    expect(Array.from(solveLine([-1, -1, -1, -1, -1], [3, 1])!)).toEqual([1, 1, 1, 0, 1]);
    // Clue 0 empties the line.
    expect(Array.from(solveLine([-1, -1, -1], [0])!)).toEqual([0, 0, 0]);
  });
  it('line solver detects contradictions', () => {
    expect(solveLine([1, 1, 1], [1])).toBeNull();
    expect(solveLine([0, 0, 0], [2])).toBeNull();
  });
  it('solves a line-solvable puzzle', () => {
    const sol = [
      [0, 0, 1, 0, 0],
      [0, 1, 1, 1, 0],
      [1, 1, 1, 1, 1],
      [0, 1, 0, 1, 0],
      [0, 1, 1, 1, 0],
    ];
    const r = lineSolve(generateClues(sol));
    expect(r.solved).toBe(true);
    expect(Array.from(r.grid)).toEqual(sol.flat());
  });
  it('detects multiple solutions', () => {
    // A 2x2 diagonal: both diagonals satisfy the clues.
    const diag = [
      [1, 0],
      [0, 1],
    ];
    const res = countSolutions(generateClues(diag));
    expect(res.count).toBe(2);
    const v = validatePuzzle(diag);
    expect(v.valid).toBe(false);
    expect(v.unique).toBe(false);
  });
  it('accepts a uniquely solvable puzzle', () => {
    const v = validatePuzzle(fromArt(['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']).solution, { checkUniqueness: true });
    expect(v).toMatchObject({ valid: true, lineSolvable: true, unique: true, matchesSolution: true });
  });
});

const plus: Puzzle = {
  id: 'test-plus',
  name: 'Plus',
  size: 3,
  difficulty: 'beginner',
  ...fromArt(['.#.', '###', '.#.']),
};

describe('completion detection', () => {
  it('is complete when filled cells match, ignoring X vs unknown', () => {
    const b = [UNKNOWN, FILLED, CROSSED, FILLED, FILLED, FILLED, UNKNOWN, FILLED, UNKNOWN];
    expect(isComplete(b, plus.solution)).toBe(true);
  });
  it('is not complete with a missing or extra fill', () => {
    expect(isComplete([0, 1, 0, 1, 1, 1, 0, 0, 0], plus.solution)).toBe(false);
    expect(isComplete([1, 1, 0, 1, 1, 1, 0, 1, 0], plus.solution)).toBe(false);
  });
});

describe('undo / redo', () => {
  it('records single moves and reverts them', () => {
    let s = initialGame(9);
    s = gameReducer(s, { type: 'paint', index: 0, to: FILLED });
    s = gameReducer(s, { type: 'paint', index: 1, to: CROSSED });
    expect(s.past).toHaveLength(2);
    s = gameReducer(s, { type: 'undo' });
    expect(s.board[1]).toBe(UNKNOWN);
    expect(s.board[0]).toBe(FILLED);
    s = gameReducer(s, { type: 'redo' });
    expect(s.board[1]).toBe(CROSSED);
  });
  it('treats a drag as one action', () => {
    let s = initialGame(9);
    s = gameReducer(s, { type: 'beginStroke' });
    for (const i of [0, 1, 2]) s = gameReducer(s, { type: 'paint', index: i, to: FILLED });
    s = gameReducer(s, { type: 'endStroke' });
    expect(s.past).toHaveLength(1);
    s = gameReducer(s, { type: 'undo' });
    expect(s.board.slice(0, 3)).toEqual([0, 0, 0]);
  });
  it('clears redo history after a new move', () => {
    let s = initialGame(9);
    s = gameReducer(s, { type: 'paint', index: 0, to: FILLED });
    s = gameReducer(s, { type: 'undo' });
    expect(s.future).toHaveLength(1);
    s = gameReducer(s, { type: 'paint', index: 4, to: FILLED });
    expect(s.future).toHaveLength(0);
    s = gameReducer(s, { type: 'redo' });
    expect(s.board[0]).toBe(UNKNOWN);
  });
  it('ignores empty strokes and resets fully', () => {
    let s = initialGame(9);
    s = gameReducer(s, { type: 'beginStroke' });
    s = gameReducer(s, { type: 'endStroke' });
    expect(s.past).toHaveLength(0);
    s = gameReducer(s, { type: 'paint', index: 3, to: FILLED });
    s = gameReducer(s, { type: 'reset' });
    expect(s.board.every((v) => v === UNKNOWN)).toBe(true);
    expect(s.past).toHaveLength(0);
  });
  it('records hints as undoable moves without breaking history', () => {
    let s = initialGame(9);
    s = gameReducer(s, { type: 'paint', index: 0, to: FILLED }); // a mistake
    const h = findHint(s.board, plus)!;
    expect(h).toEqual({ i: 0, to: CROSSED });
    s = gameReducer(s, { type: 'apply', changes: [{ i: h.i, to: h.to }] });
    expect(s.past).toHaveLength(2);
    s = gameReducer(s, { type: 'undo' });
    expect(s.board[0]).toBe(FILLED);
  });
});

describe('hints', () => {
  it('reveals a logically deducible cell when there are no mistakes', () => {
    const h = findHint(new Array(9).fill(UNKNOWN), plus)!;
    expect(plus.solution[Math.floor(h.i / 3)][h.i % 3]).toBe(h.to === FILLED ? 1 : 0);
  });
  it('returns null once solved', () => {
    expect(findHint([0, 1, 0, 1, 1, 1, 0, 1, 0], plus)).toBeNull();
  });
});

describe('save / load', () => {
  const mem = () => {
    const store = new Map<string, string>();
    return { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), store };
  };
  it('round-trips boards', () => {
    const b = [0, 1, 2, 1, 0, 0, 2, 2, 1];
    expect(decodeBoard(encodeBoard(b), 9)).toEqual(b);
    expect(decodeBoard('012', 9)).toBeNull();
    expect(decodeBoard('01x012012', 9)).toBeNull();
  });
  it('writes and reads the save file', () => {
    const s = mem();
    const data = { ...emptySave(), theme: 'light' as const, completed: { a: true as const }, progress: { b: '0120' }, lastPuzzle: 'b' };
    writeSave(data, s);
    expect(JSON.parse(s.store.get(STORAGE_KEY)!)).toEqual(data);
    expect(loadSave(s)).toEqual(data);
  });
  it('survives corrupt storage', () => {
    const s = mem();
    s.setItem(STORAGE_KEY, '{not json');
    expect(loadSave(s)).toEqual(emptySave());
  });
});
