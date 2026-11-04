"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { AlertCircle, CheckCircle2, Info, Lightbulb } from "lucide-react";

export type FeedbackState = { tone: "success" | "error" | "warning" | "info"; message: string; key: number } | null;

const STYLES = {
  success: { box: "border-success/40 bg-success-soft", icon: CheckCircle2, iconClass: "text-success", anim: "animate-pop-in" },
  error: { box: "border-danger/30 bg-danger-soft", icon: AlertCircle, iconClass: "text-danger", anim: "animate-shake" },
  warning: { box: "border-gold/50 bg-gold-soft", icon: AlertCircle, iconClass: "text-gold-strong", anim: "animate-shake" },
  info: { box: "border-line bg-muted", icon: Info, iconClass: "text-ink-soft", anim: "animate-fade-in" },
};

export function FeedbackBanner({ feedback }: { feedback: FeedbackState }) {
  return (
    <div aria-live="polite" className="mt-4 empty:hidden">
      {feedback && (
        <div key={feedback.key} className={clsx("flex gap-3 rounded-2xl border px-4 py-3.5", STYLES[feedback.tone].box, STYLES[feedback.tone].anim)}>
          {(() => {
            const Icon = STYLES[feedback.tone].icon;
            return <Icon className={clsx("mt-0.5 size-5 shrink-0", STYLES[feedback.tone].iconClass)} strokeWidth={2.4} />;
          })()}
          <p className="text-[15px] font-semibold leading-snug text-ink">{feedback.message}</p>
        </div>
      )}
    </div>
  );
}

/** Progressive hints: each press reveals the next one. */
export function useHints(hints: string[]) {
  const [shown, setShown] = useState(0);
  return {
    shown,
    canReveal: shown < hints.length,
    reveal: () => setShown((n) => Math.min(n + 1, hints.length)),
    visible: hints.slice(0, shown),
  };
}

export function HintList({ hints }: { hints: string[] }) {
  if (hints.length === 0) return null;
  return (
    <div className="mt-4 space-y-2">
      {hints.map((h, i) => (
        <div key={i} className="flex animate-slide-up gap-2.5 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-gold-strong" strokeWidth={2.4} />
          <p className="text-[14.5px] leading-snug text-ink">{h}</p>
        </div>
      ))}
    </div>
  );
}
