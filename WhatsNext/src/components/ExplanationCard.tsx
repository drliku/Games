import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface Props {
  explanation: string;
  nextLabel: string;
  onNext: () => void;
  tries: number;
}

export function ExplanationCard({ explanation, nextLabel, onNext, tries }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  // Bring the card into view and focus its button so Enter / Space continue naturally.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const button = buttonRef.current;
      if (!button) return;
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [reduceMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="card mx-auto w-full max-w-md p-5 sm:p-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 size={20} strokeWidth={2.4} />
        <span className="font-display text-lg font-semibold">Correct!</span>
        {tries > 0 && (
          <span className="ml-auto text-xs font-medium text-zinc-400 dark:text-zinc-500">
            {tries + 1} tries
          </span>
        )}
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">{explanation}</p>
      <button ref={buttonRef} type="button" onClick={onNext} className="btn-primary mt-5 w-full">
        {nextLabel}
        <ArrowRight size={18} />
      </button>
    </motion.div>
  );
}
