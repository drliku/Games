export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard';

/** 0/1 matrix: 1 = filled. */
export type Matrix = number[][];

export interface Puzzle {
  id: string;
  name: string;
  size: number;
  difficulty: Difficulty;
  description?: string;
  solution: Matrix;
  /** Optional per-cell CSS colours for the revealed artwork (null for empty cells). */
  colors?: (string | null)[][];
}

/** Player-facing cell state. */
export const UNKNOWN = 0;
export const FILLED = 1;
export const CROSSED = 2;
export type CellState = typeof UNKNOWN | typeof FILLED | typeof CROSSED;

export interface Clues {
  rows: number[][];
  cols: number[][];
}

export interface DifficultyInfo {
  id: Difficulty;
  size: number;
  label: string;
}

export const DIFFICULTIES: DifficultyInfo[] = [
  { id: 'beginner', size: 5, label: 'Beginner' },
  { id: 'easy', size: 10, label: 'Easy' },
  { id: 'medium', size: 15, label: 'Medium' },
  { id: 'hard', size: 20, label: 'Hard' },
];
