import type { BoardSetup, HighlightGroup } from "@/types/lesson";
import type { HighlightMap } from "@/types/chess";
import { EMPTY_FEN, legalTargetsFromFen, type LegalTarget } from "@/lib/chess/rules";

export const EMPTY_BOARD: BoardSetup = { fen: EMPTY_FEN, mode: "display" };

export function toHighlightMap(groups: HighlightGroup[] | undefined): HighlightMap {
  const map: HighlightMap = {};
  for (const g of groups ?? []) for (const sq of g.squares) map[sq] = g.tone;
  return map;
}

/** Legal-move dots requested by an explanation board via `showMovesFrom`. */
export function demonstrationTargets(board: BoardSetup): LegalTarget[] {
  if (board.mode !== "game" || !board.showMovesFrom) return [];
  return legalTargetsFromFen(board.fen, board.showMovesFrom);
}
