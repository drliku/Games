import type { Matrix } from '../types/puzzle';
import { generateClues, lineClue, cluesEqual } from './generateClues';
import { countSolutions, lineSolve } from './puzzleSolver';

export interface ValidationReport {
  valid: boolean;
  /** Clues are well-formed and match the solution. */
  cluesValid: boolean;
  /** Fully solvable by row/column logic alone — no guessing required. */
  lineSolvable: boolean;
  /** Exactly one grid satisfies the clues (found by complete search). */
  unique: boolean;
  /** The solver's unique answer equals the stored solution matrix. */
  matchesSolution: boolean;
  /** Number of cells the line solver could not determine. */
  undetermined: number;
  errors: string[];
}

export function validatePuzzle(solution: Matrix, opts: { checkUniqueness?: boolean } = {}): ValidationReport {
  const errors: string[] = [];
  const h = solution.length;
  const w = h ? solution[0].length : 0;
  if (!h || solution.some((r) => r.length !== w)) errors.push('Solution must be a non-empty rectangle');
  if (solution.some((r) => r.some((v) => v !== 0 && v !== 1))) errors.push('Solution may only contain 0 and 1');

  const clues = generateClues(solution);
  let cluesValid = errors.length === 0;
  const checkLines = (lines: number[][], length: number, label: string) =>
    lines.forEach((clue, i) => {
      const sum = clue.reduce((a, b) => a + b, 0) + Math.max(0, clue.length - 1);
      if (sum > length || clue.some((n) => n < 0) || (clue.includes(0) && clue.length !== 1)) {
        cluesValid = false;
        errors.push(`${label} ${i} has an impossible clue`);
      }
    });
  checkLines(clues.rows, w, 'Row');
  checkLines(clues.cols, h, 'Column');
  // Re-derive clues from the matrix to be sure they line up.
  solution.forEach((row, r) => {
    if (!cluesEqual(lineClue(row), clues.rows[r])) cluesValid = false;
  });

  // Solve from the clues ONLY — the stored solution is never consulted here.
  const ls = lineSolve(clues);
  let undetermined = 0;
  ls.grid.forEach((v) => {
    if (v === -1) undetermined++;
  });
  const lineSolvable = !ls.contradiction && ls.solved;

  let unique = lineSolvable; // line-solvable implies exactly one solution
  let candidate = lineSolvable ? ls.grid : null;
  if (opts.checkUniqueness || !lineSolvable) {
    const search = countSolutions(clues, 2);
    unique = search.count === 1 && !search.exhausted;
    candidate = search.count >= 1 ? search.solutions[0] : null;
    if (search.count > 1) errors.push('Puzzle has multiple solutions');
    if (search.count === 0) errors.push('Puzzle has no solution');
  }
  if (!lineSolvable) errors.push(`Puzzle requires guessing (${undetermined} undetermined cells)`);

  let matchesSolution = false;
  if (candidate) {
    matchesSolution = true;
    for (let r = 0; r < h && matchesSolution; r++)
      for (let c = 0; c < w; c++)
        if (candidate[r * w + c] !== solution[r][c]) {
          matchesSolution = false;
          break;
        }
  }
  if (candidate && !matchesSolution) errors.push('Solver result differs from stored solution');

  return {
    valid: cluesValid && lineSolvable && unique && matchesSolution && errors.length === 0,
    cluesValid,
    lineSolvable,
    unique,
    matchesSolution,
    undetermined,
    errors,
  };
}
