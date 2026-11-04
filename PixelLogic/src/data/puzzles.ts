import type { Difficulty, Puzzle } from '../types/puzzle';
import { PALETTE } from './palette';
import { PUZZLE_SOURCES } from './puzzles.generated';

/** Converts an art string grid into a solution matrix and colour map. */
export function fromArt(art: string[]): Pick<Puzzle, 'solution' | 'colors'> {
  return {
    solution: art.map((row) => [...row].map((ch) => (ch === '.' ? 0 : 1))),
    colors: art.map((row) => [...row].map((ch) => (ch === '.' ? null : PALETTE[ch] ?? PALETTE['#']))),
  };
}

export const PUZZLES: Puzzle[] = PUZZLE_SOURCES.map((src) => ({
  id: src.id,
  name: src.name,
  size: src.size,
  difficulty: src.difficulty,
  description: src.description,
  ...fromArt(src.art),
}));

const BY_ID = new Map(PUZZLES.map((p) => [p.id, p]));

export const getPuzzle = (id: string) => BY_ID.get(id);

export const puzzlesFor = (difficulty: Difficulty) => PUZZLES.filter((p) => p.difficulty === difficulty);

/** 1-based number of a puzzle within its difficulty. */
export function puzzleNumber(p: Puzzle): number {
  return puzzlesFor(p.difficulty).findIndex((q) => q.id === p.id) + 1;
}

export function nextPuzzle(p: Puzzle): Puzzle | undefined {
  const list = puzzlesFor(p.difficulty);
  const i = list.findIndex((q) => q.id === p.id);
  return list[i + 1];
}
