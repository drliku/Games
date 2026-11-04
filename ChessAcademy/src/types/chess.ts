import type { Square } from "chess.js";

export type { Square };

export type PieceColor = "w" | "b";
export type PieceKind = "k" | "q" | "r" | "b" | "n" | "p";
export type BoardOrientation = "white" | "black";

export interface BoardPiece {
  color: PieceColor;
  type: PieceKind;
}

/** Visual tone used to mark teaching squares on the board. */
export type HighlightTone =
  | "focus" // the piece or square the lesson is talking about
  | "target" // where the learner should go
  | "path" // squares a piece can reach / a line being explained
  | "blocked" // squares a piece cannot reach
  | "capture" // an enemy piece that can be taken
  | "light" // light squares explanation
  | "dark"; // dark squares explanation

export type HighlightMap = Partial<Record<Square, HighlightTone>>;

export interface MoveSpec {
  from: Square;
  to: Square;
  promotion?: Exclude<PieceKind, "k" | "p">;
}

export interface BoardArrow {
  from: Square;
  to: Square;
  tone?: "green" | "gold" | "red";
}
