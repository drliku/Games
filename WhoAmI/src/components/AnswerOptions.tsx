import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { HistoricalFigure } from "../types/game";

interface AnswerOptionsProps {
  options: HistoricalFigure[];
  wrongIds: string[];
  /** The wrong option currently flashing red before it settles into its eliminated style. */
  flashId: string | null;
  correctId: string | null;
  disabled: boolean;
  onSelect: (id: string) => void;
}

export function AnswerOptions({ options, wrongIds, flashId, correctId, disabled, onSelect }: AnswerOptionsProps) {
  return (
    <div role="group" aria-label="Possible answers" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((f, i) => {
        const isCorrect = correctId === f.id;
        const isFlashing = flashId === f.id;
        const isEliminated = wrongIds.includes(f.id) && !isFlashing;

        let tone = "border-line bg-surface text-ink hover:border-accent/70 hover:bg-accent-soft/40 hover:-translate-y-0.5 hover:shadow-md";
        if (isCorrect) tone = "border-success bg-success-soft text-success ring-2 ring-success/30";
        else if (isFlashing) tone = "border-danger bg-danger-soft text-danger";
        else if (isEliminated) tone = "border-line bg-surface-2/60 text-faint line-through decoration-faint/60";
        else if (correctId) tone = "border-line bg-surface text-ink opacity-60";

        const inactive = disabled || isEliminated || isCorrect;

        return (
          <motion.button
            key={f.id}
            type="button"
            onClick={() => onSelect(f.id)}
            disabled={inactive}
            aria-disabled={inactive}
            aria-keyshortcuts={String(i + 1)}
            aria-label={`${i + 1}. ${f.name}${isEliminated ? " (incorrect)" : ""}${isCorrect ? " (correct)" : ""}`}
            initial={false}
            animate={
              isFlashing
                ? { x: [0, -8, 8, -6, 6, -3, 0] }
                : isCorrect
                  ? { scale: [1, 1.03, 1] }
                  : { x: 0, scale: 1 }
            }
            transition={{ duration: isFlashing ? 0.35 : 0.3, ease: "easeOut" }}
            className={`group flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-base font-medium shadow-sm transition-[background-color,border-color,color,opacity,box-shadow,transform] duration-200 disabled:cursor-default sm:text-lg ${tone}`}
          >
            <span
              aria-hidden
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs font-semibold transition-colors ${
                isCorrect
                  ? "border-success bg-success text-white"
                  : isFlashing
                    ? "border-danger bg-danger text-white"
                    : "border-line bg-surface-2 text-muted group-hover:border-accent/60 group-hover:text-accent-ink"
              }`}
            >
              {isCorrect ? <Check className="h-4 w-4" /> : isFlashing || isEliminated ? <X className="h-4 w-4" /> : i + 1}
            </span>
            <span className="leading-tight">{f.name}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
