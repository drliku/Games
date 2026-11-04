export type Direction = 'across' | 'down';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

/** A single word slot in the crossword. `row`/`col` is the first letter. */
export interface WordPlacement {
  word: string;
  row: number;
  col: number;
  dir: Direction;
}

export interface CrosswordLayout {
  rows: number;
  cols: number;
  placements: WordPlacement[];
}

export interface Puzzle {
  id: string;
  /** 1-based display number. */
  number: number;
  letters: string[];
  /** Target words, in slot order (same order as `placements`). */
  words: string[];
  rows: number;
  cols: number;
  placements: WordPlacement[];
  /** Real English words formable from the wheel that are not targets. */
  bonus: string[];
  difficulty: Difficulty;
}

export interface PuzzleProgress {
  /** Slot indices (into `placements`) that have been discovered. */
  foundSlots: number[];
  /** Cells revealed by hints, as "row,col". */
  revealed: string[];
  bonus: string[];
}

export type SubmitResult =
  | { kind: 'correct'; word: string; slot: number }
  | { kind: 'bonus'; word: string }
  | { kind: 'repeat'; word: string }
  | { kind: 'invalid'; word: string }
  | { kind: 'tooShort'; word: string };
