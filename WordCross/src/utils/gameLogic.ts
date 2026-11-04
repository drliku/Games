import type { Puzzle, PuzzleProgress } from '../types/puzzle';
import { cellKey } from './letters';
import { placementCells } from './validatePuzzle';

export const emptyProgress = (): PuzzleProgress => ({ foundSlots: [], revealed: [], bonus: [] });

export function isPuzzleComplete(puzzle: Puzzle, progress: PuzzleProgress): boolean {
  const found = new Set(progress.foundSlots);
  return puzzle.placements.every((_, i) => found.has(i));
}

/** Cells whose letters are shown because a word containing them was found. */
export function foundCells(puzzle: Puzzle, progress: PuzzleProgress): Set<string> {
  const cells = new Set<string>();
  for (const i of progress.foundSlots) {
    const p = puzzle.placements[i];
    if (!p) continue;
    for (const [r, c] of placementCells(p)) cells.add(cellKey(r, c));
  }
  return cells;
}

/**
 * Pick the next cell to reveal: the first hidden cell of the first unfinished
 * slot (in slot order). Returns null when every unfinished word is fully visible.
 */
export function nextHintCell(puzzle: Puzzle, progress: PuzzleProgress): { row: number; col: number; slot: number } | null {
  const visible = foundCells(puzzle, progress);
  for (const k of progress.revealed) visible.add(k);
  const found = new Set(progress.foundSlots);
  for (let i = 0; i < puzzle.placements.length; i++) {
    if (found.has(i)) continue;
    for (const [r, c] of placementCells(puzzle.placements[i])) {
      if (!visible.has(cellKey(r, c))) return { row: r, col: c, slot: i };
    }
  }
  return null;
}

export function applyHint(puzzle: Puzzle, progress: PuzzleProgress) {
  const cell = nextHintCell(puzzle, progress);
  if (!cell) return { cell: null, progress };
  return {
    cell,
    progress: { ...progress, revealed: [...progress.revealed, cellKey(cell.row, cell.col)] },
  };
}

/** Indices of found slots passing through a cell. */
export function slotsAtCell(puzzle: Puzzle, row: number, col: number): number[] {
  const out: number[] = [];
  puzzle.placements.forEach((p, i) => {
    if (placementCells(p).some(([r, c]) => r === row && c === col)) out.push(i);
  });
  return out;
}
