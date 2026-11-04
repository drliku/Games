import type { BoardPiece, PieceColor, PieceKind, Square } from "@/types/chess";

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

export const ALL_SQUARES: Square[] = RANKS.flatMap((r) => FILES.map((f) => `${f}${r}` as Square));

export function isSquare(value: string): value is Square {
  return /^[a-h][1-8]$/.test(value);
}

export function fileSquares(file: (typeof FILES)[number]): Square[] {
  return RANKS.map((r) => `${file}${r}` as Square);
}

export function rankSquares(rank: (typeof RANKS)[number]): Square[] {
  return FILES.map((f) => `${f}${rank}` as Square);
}

/** a1 is a dark square; colours alternate from there. */
export function squareShade(square: Square): "light" | "dark" {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return (file + rank) % 2 === 0 ? "dark" : "light";
}

export function shadeSquares(shade: "light" | "dark"): Square[] {
  return ALL_SQUARES.filter((s) => squareShade(s) === shade);
}

const PIECE_CHARS: Record<string, BoardPiece> = {
  K: { color: "w", type: "k" },
  Q: { color: "w", type: "q" },
  R: { color: "w", type: "r" },
  B: { color: "w", type: "b" },
  N: { color: "w", type: "n" },
  P: { color: "w", type: "p" },
  k: { color: "b", type: "k" },
  q: { color: "b", type: "q" },
  r: { color: "b", type: "r" },
  b: { color: "b", type: "b" },
  n: { color: "b", type: "n" },
  p: { color: "b", type: "p" },
};

/**
 * Parses only the piece-placement field of a FEN. Works for instructional
 * diagrams that are not legal chess positions (no kings, etc.).
 * Throws on malformed placement strings.
 */
export function parsePlacement(fen: string): Partial<Record<Square, BoardPiece>> {
  const placement = fen.trim().split(/\s+/)[0];
  const rows = placement.split("/");
  if (rows.length !== 8) throw new Error(`FEN placement must have 8 ranks: "${placement}"`);
  const result: Partial<Record<Square, BoardPiece>> = {};
  rows.forEach((row, i) => {
    const rank = 8 - i;
    let file = 0;
    for (const ch of row) {
      if (/[1-8]/.test(ch)) {
        file += Number(ch);
      } else if (PIECE_CHARS[ch]) {
        if (file > 7) throw new Error(`Too many squares in rank ${rank}: "${row}"`);
        result[`${FILES[file]}${rank}` as Square] = PIECE_CHARS[ch];
        file += 1;
      } else {
        throw new Error(`Invalid FEN character "${ch}"`);
      }
    }
    if (file !== 8) throw new Error(`Rank ${rank} does not have 8 squares: "${row}"`);
  });
  return result;
}

export const PIECE_NAMES: Record<PieceKind, string> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};

export const COLOR_NAMES: Record<PieceColor, string> = { w: "white", b: "black" };

export function describePiece(piece: BoardPiece): string {
  return `${COLOR_NAMES[piece.color]} ${PIECE_NAMES[piece.type]}`;
}

/** Key used by react-chessboard's piece set, e.g. "wN". */
export function pieceCode(piece: BoardPiece): string {
  return `${piece.color}${piece.type.toUpperCase()}`;
}
