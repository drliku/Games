import type { Puzzle } from '../types/puzzle';
import { validatePuzzle } from '../utils/validatePuzzle';
import raw from './puzzles.generated.json';

/**
 * The puzzle collection, compiled by `npm run puzzles` (scripts/buildPuzzles.ts).
 * Each puzzle is re-validated on load; anything broken is never shown.
 */
const all = raw as Puzzle[];

export const puzzles: Puzzle[] = all.filter((p) => {
  const errors = validatePuzzle(p);
  if (errors.length) console.error('Skipping invalid puzzle', errors);
  return errors.length === 0;
});

const byId = new Map(puzzles.map((p) => [p.id, p]));

export const getPuzzle = (id: string) => byId.get(id);

export function nextPuzzleId(id: string): string | null {
  const i = puzzles.findIndex((p) => p.id === id);
  return i >= 0 && i < puzzles.length - 1 ? puzzles[i + 1].id : null;
}
