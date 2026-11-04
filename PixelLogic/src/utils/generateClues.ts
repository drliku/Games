import type { Clues, Matrix } from '../types/puzzle';

/** Clue for a single line of 0/1 (truthy = filled) values. An empty line yields [0]. */
export function lineClue(line: ArrayLike<number | boolean>): number[] {
  const groups: number[] = [];
  let run = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === 1 || line[i] === true) {
      run++;
    } else if (run > 0) {
      groups.push(run);
      run = 0;
    }
  }
  if (run > 0) groups.push(run);
  return groups.length ? groups : [0];
}

export function generateClues(solution: Matrix): Clues {
  const h = solution.length;
  const w = h ? solution[0].length : 0;
  const rows = solution.map((r) => lineClue(r));
  const cols: number[][] = [];
  for (let c = 0; c < w; c++) {
    const col: number[] = [];
    for (let r = 0; r < h; r++) col.push(solution[r][c]);
    cols.push(lineClue(col));
  }
  return { rows, cols };
}

export function cluesEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
