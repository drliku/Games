import { FILLED, type Matrix } from '../types/puzzle';

/**
 * A board is complete when its filled cells are exactly the solution's filled
 * cells. Unknown and crossed cells both count as empty, so players never need
 * to X every blank square.
 */
export function isComplete(board: ArrayLike<number>, solution: Matrix): boolean {
  const w = solution[0].length;
  for (let r = 0; r < solution.length; r++) {
    for (let c = 0; c < w; c++) {
      const filled = board[r * w + c] === FILLED;
      if (filled !== (solution[r][c] === 1)) return false;
    }
  }
  return true;
}
