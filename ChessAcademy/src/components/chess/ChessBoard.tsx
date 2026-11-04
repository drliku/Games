"use client";

import { useMemo } from "react";
import { Chessboard, type ChessboardOptions } from "react-chessboard";
import type { BoardArrow, BoardOrientation, HighlightMap, Square } from "@/types/chess";
import type { LegalTarget } from "@/lib/chess/rules";
import { useSettingsStore } from "@/store/settings-store";
import { useAnimationsEnabled } from "@/hooks/use-motion";
import { buildSquareStyles, type FeedbackTone } from "./square-styles";
import { PromotionPicker, type PromotionPiece } from "./PromotionPicker";
import { BoardErrorBoundary } from "./BoardErrorBoundary";

export interface ChessBoardProps {
  id: string;
  fen: string;
  orientation?: BoardOrientation;
  /** Overrides the user's coordinate setting (true forces them on). */
  forceCoordinates?: boolean;
  highlights?: HighlightMap;
  selected?: Square | null;
  legalTargets?: LegalTarget[];
  lastMove?: { from: Square; to: Square } | null;
  feedback?: { square: Square; tone: FeedbackTone } | null;
  arrows?: BoardArrow[];
  /** When false the board ignores all clicks and drags (explanations, demos). */
  interactive?: boolean;
  allowDragging?: boolean;
  canDragPiece?: (square: Square) => boolean;
  onSquareClick?: (square: Square) => void;
  onPieceDrop?: (from: Square, to: Square) => boolean;
  promotion?: { color: "w" | "b"; onChoose: (piece: PromotionPiece) => void; onCancel: () => void } | null;
  label?: string;
}

const ARROW_COLORS = { green: "rgba(46,107,69,0.85)", gold: "rgba(200,150,50,0.9)", red: "rgba(196,72,60,0.85)" };

export function ChessBoard({
  id,
  fen,
  orientation = "white",
  forceCoordinates,
  highlights,
  selected,
  legalTargets,
  lastMove,
  feedback,
  arrows,
  interactive = true,
  allowDragging = true,
  canDragPiece,
  onSquareClick,
  onPieceDrop,
  promotion,
  label = "Chessboard",
}: ChessBoardProps) {
  const showCoordinatesSetting = useSettingsStore((s) => s.showCoordinates);
  const animate = useAnimationsEnabled();
  const showNotation = forceCoordinates || showCoordinatesSetting;

  const squareStyles = useMemo(
    () => buildSquareStyles({ highlights, selected, legalTargets, lastMove, feedback }),
    [highlights, selected, legalTargets, lastMove, feedback],
  );

  const options: ChessboardOptions = {
    id,
    position: fen,
    boardOrientation: orientation,
    showNotation,
    showAnimations: animate,
    animationDurationInMs: animate ? 220 : 0,
    allowDrawingArrows: false,
    allowDragOffBoard: false,
    allowDragging: interactive && allowDragging,
    dragActivationDistance: 4,
    canDragPiece: ({ square }) => interactive && !!square && (canDragPiece ? canDragPiece(square as Square) : true),
    onSquareClick: ({ square }) => {
      if (interactive) onSquareClick?.(square as Square);
    },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      if (!interactive || !targetSquare || !onPieceDrop) return false;
      return onPieceDrop(sourceSquare as Square, targetSquare as Square);
    },
    arrows: (arrows ?? []).map((a) => ({
      startSquare: a.from,
      endSquare: a.to,
      color: ARROW_COLORS[a.tone ?? "green"],
    })),
    squareStyles,
    boardStyle: { borderRadius: "10px", overflow: "hidden" },
    lightSquareStyle: { backgroundColor: "var(--board-light)" },
    darkSquareStyle: { backgroundColor: "var(--board-dark)" },
    lightSquareNotationStyle: { color: "var(--board-dark)" },
    darkSquareNotationStyle: { color: "var(--board-light)" },
    alphaNotationStyle: { fontSize: "clamp(9px, 1.6vw, 12px)", fontWeight: 700, position: "absolute", bottom: 2, right: 4, userSelect: "none" },
    numericNotationStyle: { fontSize: "clamp(9px, 1.6vw, 12px)", fontWeight: 700, position: "absolute", top: 2, left: 3, userSelect: "none" },
    dropSquareStyle: { boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.75)" },
    squareStyle: { cursor: interactive ? "pointer" : "default" },
  };

  return (
    <div
      className="board-frame relative w-full select-none"
      role="group"
      aria-label={label}
      data-interactive={interactive ? "true" : "false"}
    >
      <BoardErrorBoundary>
        {(recovered, key) => (
          <Chessboard
            key={key}
            options={recovered ? { ...options, showAnimations: false, animationDurationInMs: 0 } : options}
          />
        )}
      </BoardErrorBoundary>
      {promotion && <PromotionPicker color={promotion.color} onChoose={promotion.onChoose} onCancel={promotion.onCancel} />}
    </div>
  );
}
