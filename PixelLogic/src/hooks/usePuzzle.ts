import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Puzzle } from '../types/puzzle';
import { UNKNOWN } from '../types/puzzle';
import { generateClues } from '../utils/generateClues';
import { isComplete } from '../utils/checkCompletion';
import { findHint, gameReducer, initialGame } from '../utils/gameState';
import { decodeBoard, encodeBoard } from '../utils/storage';
import { getSave, updateSave } from './useLocalStorage';

/** All game state for one puzzle, persisted to localStorage after every move. */
export function usePuzzle(puzzle: Puzzle) {
  const cells = puzzle.size * puzzle.size;
  const [state, dispatch] = useReducer(gameReducer, undefined, () =>
    initialGame(cells, decodeBoard(getSave().progress[puzzle.id], cells)),
  );
  const clues = useMemo(() => generateClues(puzzle.solution), [puzzle]);
  const complete = useMemo(() => isComplete(state.board, puzzle.solution), [state.board, puzzle]);
  const [hinted, setHinted] = useState<{ i: number; n: number } | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Remember the last opened puzzle.
  useEffect(() => {
    updateSave((s) => (s.lastPuzzle === puzzle.id && s.lastDifficulty === puzzle.difficulty ? s : { ...s, lastPuzzle: puzzle.id, lastDifficulty: puzzle.difficulty }));
  }, [puzzle]);

  // Persist after every committed move (not on every cell of a drag).
  const inStroke = state.stroke !== null;
  useEffect(() => {
    if (inStroke) return;
    const encoded = encodeBoard(state.board);
    const blank = state.board.every((v) => v === UNKNOWN);
    updateSave((s) => {
      const progressSaved = blank ? !(puzzle.id in s.progress) : s.progress[puzzle.id] === encoded;
      if (progressSaved && (!complete || s.completed[puzzle.id])) return s;
      const progress = { ...s.progress };
      if (blank) delete progress[puzzle.id];
      else progress[puzzle.id] = encoded;
      const completed = complete ? { ...s.completed, [puzzle.id]: true as const } : s.completed;
      return { ...s, progress, completed };
    });
  }, [state.board, inStroke, complete, puzzle.id]);

  // Make sure an in-flight drag is never lost when the tab is hidden/closed.
  useEffect(() => {
    const flush = () => {
      if (stateRef.current.stroke) dispatch({ type: 'endStroke' });
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const hint = useCallback(() => {
    const s = stateRef.current;
    if (isComplete(s.board, puzzle.solution)) return;
    const h = findHint(s.board, puzzle);
    if (!h) return;
    dispatch({ type: 'apply', changes: [{ i: h.i, to: h.to }] });
    setHinted((prev) => ({ i: h.i, n: (prev?.n ?? 0) + 1 }));
  }, [puzzle]);

  useEffect(() => {
    if (!hinted) return;
    const t = setTimeout(() => setHinted(null), 1700);
    return () => clearTimeout(t);
  }, [hinted]);

  return {
    board: state.board,
    clues,
    complete,
    canUndo: state.past.length > 0 || (state.stroke?.length ?? 0) > 0,
    canRedo: state.future.length > 0,
    hasProgress: state.board.some((v) => v !== UNKNOWN),
    hinted,
    beginStroke: useCallback(() => dispatch({ type: 'beginStroke' }), []),
    paint: useCallback((index: number, to: number) => dispatch({ type: 'paint', index, to }), []),
    endStroke: useCallback(() => dispatch({ type: 'endStroke' }), []),
    set: useCallback((index: number, to: number) => dispatch({ type: 'apply', changes: [{ i: index, to }] }), []),
    undo: useCallback(() => dispatch({ type: 'undo' }), []),
    redo: useCallback(() => dispatch({ type: 'redo' }), []),
    reset: useCallback(() => dispatch({ type: 'reset' }), []),
    hint,
  };
}
