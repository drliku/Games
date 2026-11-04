import { Chess, validateFen, type Move } from "chess.js";
import type { MoveSpec, PieceKind, Square } from "@/types/chess";

export const EMPTY_FEN = "8/8/8/8/8/8/8/8 w - - 0 1";
export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/**
 * Why a position can't be played, or null if it's fine. Beyond chess.js's FEN
 * syntax checks, this rejects positions chess.js would accept but that can't
 * arise in a real game: missing or extra kings, and the side that just moved
 * being in check. In such a position the side to move could "capture the king",
 * which breaks the game.
 */
export function positionError(fen: string): string | null {
  const check = validateFen(fen);
  if (!check.ok) return check.error ?? "invalid FEN";
  const placement = fen.split(/\s+/)[0];
  if ((placement.match(/K/g) ?? []).length !== 1 || (placement.match(/k/g) ?? []).length !== 1) {
    return "each side must have exactly one king";
  }
  const parts = fen.trim().split(/\s+/);
  parts[1] = parts[1] === "w" ? "b" : "w";
  parts[3] = "-";
  if (new Chess(parts.join(" ")).inCheck()) return "the side that just moved is in check";
  return null;
}

export function isLegalFen(fen: string): boolean {
  return positionError(fen) === null;
}

/** Creates a chess.js game, throwing a descriptive error for an illegal position. */
export function createGame(fen: string): Chess {
  const error = positionError(fen);
  if (error) throw new Error(`Illegal position "${fen}": ${error}`);
  return new Chess(fen);
}

export interface LegalTarget {
  to: Square;
  capture: boolean;
}

export function legalTargets(game: Chess, from: Square): LegalTarget[] {
  return game.moves({ square: from, verbose: true }).map((m) => ({
    to: m.to as Square,
    capture: m.isCapture() || m.isEnPassant(),
  }));
}

export function legalTargetsFromFen(fen: string, from: Square): LegalTarget[] {
  return legalTargets(createGame(fen), from);
}

/** Attempts a move on a copy; returns the move or null when illegal. */
export function tryMove(fen: string, spec: MoveSpec): Move | null {
  const game = createGame(fen);
  try {
    return game.move({ from: spec.from, to: spec.to, promotion: spec.promotion });
  } catch {
    return null;
  }
}

export function isPromotionMove(game: Chess, from: Square, to: Square): boolean {
  return game
    .moves({ square: from, verbose: true })
    .some((m) => m.to === to && m.promotion !== undefined);
}

export function sameMove(a: MoveSpec, b: MoveSpec): boolean {
  return a.from === b.from && a.to === b.to && (a.promotion ?? "q") === (b.promotion ?? "q");
}

/** Plain-language movement rules used to explain an illegal attempt. */
export const MOVEMENT_RULES: Record<PieceKind, string> = {
  p: "Pawns move straight forward one square (two on their very first move) and capture one square diagonally forward.",
  r: "Rooks move in straight lines along a rank or a file, and they cannot jump over pieces.",
  b: "Bishops move diagonally, and they cannot jump over pieces.",
  n: "Knights move in an L-shape: two squares one way, then one square to the side. They can jump over pieces.",
  q: "Queens move any distance in a straight line or diagonally, but cannot jump over pieces.",
  k: "Kings move one square in any direction and may never move into check.",
};
