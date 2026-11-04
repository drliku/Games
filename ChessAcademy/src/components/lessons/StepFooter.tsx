"use client";

import { ArrowRight, Lightbulb, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface StepFooterProps {
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryTone?: "primary" | "success";
  onHint?: () => void;
  hintDisabled?: boolean;
  onReset?: () => void;
  resetDisabled?: boolean;
  status?: string;
}

export function StepFooter({
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryTone = "primary",
  onHint,
  hintDisabled,
  onReset,
  resetDisabled,
  status,
}: StepFooterProps) {
  return (
    <div className="flex items-center gap-2">
      {onHint && (
        <Button variant="secondary" size="lg" onClick={onHint} disabled={hintDisabled} icon={<Lightbulb className="size-[18px]" />} aria-label="Show a hint" className="px-4">
          <span className="hidden sm:inline">Hint</span>
        </Button>
      )}
      {onReset && (
        <Button variant="secondary" size="lg" onClick={onReset} disabled={resetDisabled} icon={<RotateCcw className="size-[18px]" />} aria-label="Reset the board" className="px-4">
          <span className="hidden sm:inline">Reset</span>
        </Button>
      )}
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-3">
        {status && <span className="hidden truncate text-sm font-semibold text-ink-faint xl:inline">{status}</span>}
        <Button
          size="lg"
          variant={primaryTone}
          onClick={onPrimary}
          disabled={primaryDisabled}
          iconRight={<ArrowRight className="size-[18px]" strokeWidth={2.6} />}
          className="min-w-[150px] flex-1 sm:flex-none"
          data-testid="lesson-primary"
        >
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}
