import { motion } from "framer-motion";
import { ArrowRight, CircleCheck, Lightbulb, SkipForward } from "lucide-react";
import { forwardRef } from "react";
import type { HistoricalFigure } from "../types/game";
import { formatLifespan } from "../utils/formatDates";
import { Portrait } from "./Portrait";

interface PersonRevealProps {
  figure: HistoricalFigure;
  variant: "solved" | "skipped";
  cluesUsed: number;
  onNext: () => void;
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export const PersonReveal = forwardRef<HTMLButtonElement, PersonRevealProps>(function PersonReveal(
  { figure, variant, cluesUsed, onNext },
  nextRef,
) {
  const solved = variant === "solved";

  return (
    <motion.section
      aria-labelledby="reveal-name"
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.05 }}
      className="grid gap-6 md:grid-cols-[minmax(0,15rem)_1fr] md:gap-8"
    >
      <motion.div variants={item} className="mx-auto w-full max-w-[15rem] md:sticky md:top-24 md:mx-0 md:self-start">
        <Portrait
          src={figure.imageUrl}
          name={figure.name}
          eager
          className="aspect-[4/5] w-full rounded-2xl border border-line shadow-card"
        />
      </motion.div>

      <div className="min-w-0">
        <motion.p
          variants={item}
          role="status"
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
            solved ? "bg-success-soft text-success" : "bg-surface-2 text-muted"
          }`}
        >
          {solved ? (
            <>
              <CircleCheck className="h-4 w-4" aria-hidden />
              Correct! It's {figure.name}.
            </>
          ) : (
            <>
              <SkipForward className="h-4 w-4" aria-hidden />
              Skipped — here's who it was
            </>
          )}
        </motion.p>

        <motion.h2
          variants={item}
          id="reveal-name"
          className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight text-heading sm:text-5xl"
        >
          {figure.name}
        </motion.h2>

        <motion.div variants={item} className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="font-semibold text-accent-ink">{formatLifespan(figure)}</span>
          <span aria-hidden className="text-faint">•</span>
          <span>{figure.era}</span>
          <span aria-hidden className="text-faint">•</span>
          <span>{figure.region}</span>
        </motion.div>

        <motion.dl variants={item} className="mt-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Known for</dt>
          <dd className="mt-1 text-lg font-medium">{figure.knownFor}</dd>
        </motion.dl>

        {solved && (
          <motion.p variants={item} className="mt-4 leading-relaxed text-muted">
            {figure.biography}
          </motion.p>
        )}

        <motion.aside
          variants={item}
          className="mt-5 flex gap-3 rounded-2xl border border-accent/30 bg-accent-soft/50 p-4"
          aria-label="Interesting fact"
        >
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <p className="text-sm leading-relaxed sm:text-base">
            <span className="font-semibold text-accent-ink">Did you know? </span>
            {figure.interestingFact}
          </p>
        </motion.aside>

        <motion.div variants={item} className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-faint">
            {solved ? `Solved with ${cluesUsed} of 5 clues` : "Skipped rounds come back in a later cycle."}
          </p>
          <button
            ref={nextRef}
            type="button"
            onClick={onNext}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-base font-semibold text-bg shadow-card transition hover:-translate-y-0.5 hover:bg-accent hover:text-on-accent active:translate-y-0 sm:w-auto"
            aria-keyshortcuts="Enter"
          >
            Next Person
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
});
