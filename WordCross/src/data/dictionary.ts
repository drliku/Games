import type { Puzzle } from '../types/puzzle';

/**
 * Bonus-word dictionary. Rather than shipping a full English word list, each
 * puzzle carries every real word (SCOWL, size ≤ 50) its wheel can spell; see
 * scripts/buildPuzzles.ts. This keeps validation exact and the bundle small.
 */
export function isDictionaryWord(puzzle: Puzzle, word: string): boolean {
  const w = word.toUpperCase();
  return puzzle.words.includes(w) || puzzle.bonus.includes(w);
}
