import { defaultPieces } from "react-chessboard";
import type { BoardPiece } from "@/types/chess";
import { describePiece, pieceCode } from "@/lib/chess/squares";

/** Renders the same SVG piece set used on the board, for cards and icons. */
export function PieceImage({ piece, className }: { piece: BoardPiece; className?: string }) {
  const render = defaultPieces[pieceCode(piece)];
  return (
    <span className={`inline-block ${className ?? ""}`} role="img" aria-label={describePiece(piece)}>
      {render?.({ svgStyle: { width: "100%", height: "100%" } })}
    </span>
  );
}
