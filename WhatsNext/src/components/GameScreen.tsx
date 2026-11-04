import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { RoundControls } from "../hooks/useGame";
import { SequenceDisplay } from "./SequenceDisplay";
import { AnswerOptions } from "./AnswerOptions";
import { ExplanationCard } from "./ExplanationCard";

interface Props extends RoundControls {
  /** Unique key for the current round, used for the transition between puzzles. */
  roundKey: string;
  nextLabel?: string;
  /** Optional content above the sequence (e.g. Daily Challenge progress). */
  top?: ReactNode;
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function GameScreen({ round, choose, next, roundKey, nextLabel = "Next Pattern", top }: Props) {
  const { puzzle, solved, wrong, wrongNonce } = round;

  // Keyboard: 1–4 pick an answer, Enter continues after a correct answer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (isTypingTarget(e.target)) return;
      if (/^[1-4]$/.test(e.key)) {
        e.preventDefault();
        choose(Number(e.key) - 1);
      } else if (e.key === "Enter" && solved) {
        // A focused button handles Enter itself; avoid acting twice.
        if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, next, solved]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.section
        key={roundKey}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="flex w-full flex-col items-center gap-6 sm:gap-8"
        aria-label="Puzzle"
      >
        {top}
        <SequenceDisplay puzzle={puzzle} solved={solved} />

        <div className="flex flex-col items-center gap-1.5">
          <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-700 sm:text-xl dark:text-zinc-200">
            Which one comes next?
          </h2>
          <p className="h-5 text-sm font-medium" aria-live="assertive">
            {!solved && wrong.length > 0 && (
              <motion.span
                key={wrongNonce}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-rose-600 dark:text-rose-400"
              >
                Not quite. Try again!
              </motion.span>
            )}
          </p>
        </div>

        <AnswerOptions
          options={puzzle.options}
          correct={puzzle.correctAnswer}
          wrong={wrong}
          solved={solved}
          wrongNonce={wrongNonce}
          onChoose={choose}
        />

        <div className="w-full min-h-[1px]">
          <AnimatePresence>
            {solved && (
              <ExplanationCard
                explanation={puzzle.explanation}
                nextLabel={nextLabel}
                onNext={next}
                tries={wrong.length}
              />
            )}
          </AnimatePresence>
        </div>

        {!solved && (
          <p className="hidden text-xs text-zinc-400 sm:block dark:text-zinc-500">
            Press <kbd className="rounded border border-zinc-300 px-1 font-mono dark:border-zinc-600">1</kbd>–
            <kbd className="rounded border border-zinc-300 px-1 font-mono dark:border-zinc-600">4</kbd> to answer
          </p>
        )}
      </motion.section>
    </AnimatePresence>
  );
}
