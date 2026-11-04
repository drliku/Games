import { useCallback, useSyncExternalStore } from 'react';
import type { Puzzle, PuzzleProgress } from '../types/puzzle';
import { loadState, saveState, type SavedState, type Settings } from '../utils/storage';
import { emptyProgress, isPuzzleComplete } from '../utils/gameLogic';

/** A tiny persistent store shared by every screen. */
let state: SavedState = loadState();
const listeners = new Set<() => void>();

function setState(next: SavedState) {
  state = next;
  saveState(state);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const getSavedState = () => state;

export function useSavedState(): SavedState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function useSettings() {
  const { settings } = useSavedState();
  const update = useCallback((patch: Partial<Settings>) => {
    setState({ ...state, settings: { ...state.settings, ...patch } });
  }, []);
  return [settings, update] as const;
}

export function savePuzzleProgress(puzzle: Puzzle, progress: PuzzleProgress) {
  const done = isPuzzleComplete(puzzle, progress);
  const completed = done
    ? state.completed.includes(puzzle.id) ? state.completed : [...state.completed, puzzle.id]
    : state.completed;
  setState({ ...state, completed, progress: { ...state.progress, [puzzle.id]: progress }, lastPuzzle: puzzle.id });
}

export function markOpened(puzzleId: string) {
  if (state.lastPuzzle !== puzzleId) setState({ ...state, lastPuzzle: puzzleId });
}

export function resetPuzzle(puzzleId: string) {
  const progress = { ...state.progress };
  delete progress[puzzleId];
  setState({ ...state, progress, completed: state.completed.filter((id) => id !== puzzleId) });
}

export function resetAllProgress() {
  setState({ ...state, progress: {}, completed: [], lastPuzzle: null });
}

/** Progress for a puzzle (always a fresh object for unseen puzzles). */
export function usePuzzleProgress(puzzle: Puzzle) {
  const saved = useSavedState();
  const progress = saved.progress[puzzle.id] ?? emptyProgress();
  const save = useCallback((next: PuzzleProgress) => savePuzzleProgress(puzzle, next), [puzzle]);
  return [progress, save] as const;
}

/** Whether a puzzle has started-but-unfinished progress. */
export function isInProgress(saved: SavedState, id: string) {
  const p = saved.progress[id];
  return !!p && !saved.completed.includes(id) && (p.foundSlots.length > 0 || p.bonus.length > 0 || p.revealed.length > 0);
}
