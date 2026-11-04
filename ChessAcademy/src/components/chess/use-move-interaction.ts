"use client";

import { useCallback, useMemo, useState } from "react";
import type { Chess } from "chess.js";
import type { MoveSpec, Square } from "@/types/chess";
import { createGame, isPromotionMove, legalTargets, type LegalTarget } from "@/lib/chess/rules";
import type { PromotionPiece } from "./PromotionPicker";

interface Options {
  fen: string;
  enabled: boolean;
  /** Which squares may be picked up. Defaults to the side to move. */
  canSelect?: (square: Square, game: Chess) => boolean;
  /**
   * Called for every attempted move, legal or not. Return true if the move was
   * played (so a drag-and-drop piece stays on its new square).
   */
  onAttempt: (move: MoveSpec) => boolean;
  /** Called when the learner clicks an empty or unselectable square with nothing selected. */
  onIdleClick?: (square: Square) => void;
}

/**
 * Click-to-move + drag-and-drop selection logic shared by lessons, puzzles and
 * the practice board. All legality comes from chess.js.
 */
export function useMoveInteraction({ fen, enabled, canSelect, onAttempt, onIdleClick }: Options) {
  const game = useMemo(() => createGame(fen), [fen]);
  const [selectedState, setSelected] = useState<{ fen: string; square: Square } | null>(null);
  const [promotionState, setPromotion] = useState<{ fen: string; from: Square; to: Square } | null>(null);

  // Selection and pending promotion are tied to a position; they reset when it changes.
  const selected = selectedState?.fen === fen ? selectedState.square : null;
  const promotion = promotionState?.fen === fen ? promotionState : null;

  const selectable = useCallback(
    (square: Square) => {
      const piece = game.get(square);
      if (!piece || piece.color !== game.turn()) return false;
      return canSelect ? canSelect(square, game) : true;
    },
    [game, canSelect],
  );

  const targets: LegalTarget[] = useMemo(() => (selected ? legalTargets(game, selected) : []), [game, selected]);

  const attempt = useCallback(
    (from: Square, to: Square): boolean => {
      setSelected(null);
      if (isPromotionMove(game, from, to)) {
        setPromotion({ fen, from, to });
        return false;
      }
      return onAttempt({ from, to });
    },
    [game, fen, onAttempt],
  );

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (!enabled) return;
      if (selected === square) {
        setSelected(null);
        return;
      }
      if (selectable(square)) {
        setSelected({ fen, square });
        return;
      }
      if (selected) {
        attempt(selected, square);
        return;
      }
      onIdleClick?.(square);
    },
    [enabled, selected, selectable, attempt, fen, onIdleClick],
  );

  const handleDrop = useCallback(
    (from: Square, to: Square) => {
      if (!enabled || !selectable(from)) return false;
      if (from === to) {
        setSelected({ fen, square: from });
        return false;
      }
      return attempt(from, to);
    },
    [enabled, selectable, attempt, fen],
  );

  const choosePromotion = useCallback(
    (piece: PromotionPiece) => {
      if (!promotion) return;
      setPromotion(null);
      onAttempt({ from: promotion.from, to: promotion.to, promotion: piece });
    },
    [promotion, onAttempt],
  );

  return {
    game,
    selected,
    targets,
    canDrag: selectable,
    handleSquareClick,
    handleDrop,
    clearSelection: () => setSelected(null),
    promotion: promotion
      ? { color: game.turn(), onChoose: choosePromotion, onCancel: () => setPromotion(null) }
      : null,
  };
}
