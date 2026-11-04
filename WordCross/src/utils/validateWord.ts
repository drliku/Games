import type { Puzzle, PuzzleProgress, SubmitResult } from '../types/puzzle';
import { canFormFromLetters } from './letters';

export const MIN_WORD_LENGTH = 3;

/**
 * Classify a submitted word against a puzzle without mutating anything.
 * Duplicate target words (same word in two slots) fill the lowest-index
 * unfound slot first.
 */
export function classifyWord(puzzle: Puzzle, progress: PuzzleProgress, raw: string): SubmitResult {
  const word = raw.trim().toUpperCase();
  if (word.length < MIN_WORD_LENGTH) return { kind: 'tooShort', word };
  if (!canFormFromLetters(word, puzzle.letters)) return { kind: 'invalid', word };

  const found = new Set(progress.foundSlots);
  let matchedAny = false;
  for (let i = 0; i < puzzle.placements.length; i++) {
    if (puzzle.placements[i].word !== word) continue;
    matchedAny = true;
    if (!found.has(i)) return { kind: 'correct', word, slot: i };
  }
  if (matchedAny) return { kind: 'repeat', word };

  if (puzzle.bonus.includes(word)) {
    return progress.bonus.includes(word) ? { kind: 'repeat', word } : { kind: 'bonus', word };
  }
  return { kind: 'invalid', word };
}

/** Apply a classification result to progress, returning new progress. */
export function applyResult(progress: PuzzleProgress, result: SubmitResult): PuzzleProgress {
  if (result.kind === 'correct') {
    return { ...progress, foundSlots: [...progress.foundSlots, result.slot].sort((a, b) => a - b) };
  }
  if (result.kind === 'bonus') {
    return { ...progress, bonus: [...progress.bonus, result.word] };
  }
  return progress;
}

export function submitWord(puzzle: Puzzle, progress: PuzzleProgress, raw: string) {
  const result = classifyWord(puzzle, progress, raw);
  return { result, progress: applyResult(progress, result) };
}
