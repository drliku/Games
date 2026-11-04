"use client";

import { PieceImage } from "./PieceImage";

export type PromotionPiece = "q" | "r" | "b" | "n";

const CHOICES: { piece: PromotionPiece; label: string }[] = [
  { piece: "q", label: "Queen" },
  { piece: "r", label: "Rook" },
  { piece: "b", label: "Bishop" },
  { piece: "n", label: "Knight" },
];

export function PromotionPicker({
  color,
  onChoose,
  onCancel,
}: {
  color: "w" | "b";
  onChoose: (piece: PromotionPiece) => void;
  onCancel: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 grid place-items-center rounded-[10px] bg-ink/40 backdrop-blur-[2px] animate-fade-in">
      <div role="dialog" aria-label="Choose a promotion piece" className="rounded-2xl bg-surface p-4 shadow-lift">
        <p className="mb-3 text-center text-sm font-semibold text-ink">Promote your pawn to:</p>
        <div className="flex gap-2">
          {CHOICES.map((c) => (
            <button
              key={c.piece}
              type="button"
              onClick={() => onChoose(c.piece)}
              className="press grid size-16 place-items-center rounded-xl border border-line bg-muted hover:border-brand hover:bg-brand-soft"
              aria-label={c.label}
            >
              <PieceImage piece={{ color, type: c.piece }} className="size-12" />
            </button>
          ))}
        </div>
        <button type="button" onClick={onCancel} className="mt-3 w-full text-sm font-medium text-ink-soft hover:text-ink">
          Cancel
        </button>
      </div>
    </div>
  );
}
