import { motion } from "framer-motion";
import { ArrowRight, CalendarDays } from "lucide-react";

interface Props {
  onStart: () => void;
  onDaily: () => void;
  hasProgress: boolean;
}

const PREVIEW = ["2", "4", "8", "16"];
const STEPS = ["Study the sequence.", "Find the hidden pattern.", "Choose what comes next."];

export function HomeScreen({ onStart, onDaily, hasProgress }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col items-center text-center"
    >
      {/* Mirrors The Brain Maze wordmark: coral squared type, a rule leading into the second line. */}
      <h1 className="flex flex-col items-end font-display text-[clamp(3rem,15vw,7.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.01em] text-accent">
        <span>What&rsquo;s</span>
        <span className="flex items-center gap-[0.14em]">
          <span aria-hidden className="h-[0.1em] w-[1.15em] rounded-[2px] bg-accent" />
          <span>
            Next<span className="text-ink dark:text-white">?</span>
          </span>
        </span>
      </h1>
      <p className="mt-5 text-lg text-zinc-500 sm:text-xl dark:text-zinc-400">Spot the pattern. Find the answer.</p>

      <div className="mt-10 flex items-center gap-1.5 sm:gap-2.5" aria-label="Example: 2, 4, 8, 16, then a question mark">
        {PREVIEW.map((n, i) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07, duration: 0.25 }}
            className="flex items-center gap-1.5 sm:gap-2.5"
            aria-hidden
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-zinc-200 bg-white font-display text-lg font-semibold shadow-soft sm:h-14 sm:w-14 sm:text-xl dark:border-zinc-700 dark:bg-zinc-800/70">
              {n}
            </span>
            <span className="text-zinc-300 dark:text-zinc-600">→</span>
          </motion.div>
        ))}
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.25 }}
          className="grid h-12 w-12 place-items-center rounded-xl border border-dashed border-accent/60 bg-accent-soft/60 font-display text-xl font-bold text-accent-ink sm:h-14 sm:w-14 dark:border-accent-dark/60 dark:bg-accent-dark/10 dark:text-accent-dark"
        >
          ?
        </motion.span>
      </div>

      <button type="button" onClick={onStart} className="btn-primary mt-10 px-9 py-4 text-lg">
        {hasProgress ? "Continue Playing" : "Start Playing"}
        <ArrowRight size={20} />
      </button>
      <button
        type="button"
        onClick={onDaily}
        className="mt-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-zinc-500 underline-offset-4 hover:text-ink hover:underline dark:text-zinc-400 dark:hover:text-white"
      >
        <CalendarDays size={15} /> Try today&rsquo;s Daily Challenge
      </button>

      <ol className="mt-14 grid w-full max-w-xl gap-3 text-left sm:grid-cols-3 sm:gap-4">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 px-4 py-3 dark:border-zinc-700/60">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-sm font-bold text-accent-ink dark:bg-accent-dark/15 dark:text-accent-dark">
              {i + 1}
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-300">{step}</span>
          </li>
        ))}
      </ol>
    </motion.section>
  );
}
