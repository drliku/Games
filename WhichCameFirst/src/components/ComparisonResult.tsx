import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, CircleCheck, CircleX, ExternalLink, Sparkles } from 'lucide-react';
import { forwardRef, useState } from 'react';
import type { Invention } from '../types/invention';
import { buildExplanation } from '../utils/explanation';
import { Timeline } from './Timeline';

interface Props {
  left: Invention;
  right: Invention;
  isCorrect: boolean;
  onNext: () => void;
}

export const ComparisonResult = forwardRef<HTMLButtonElement, Props>(function ComparisonResult(
  { left, right, isCorrect, onNext },
  nextRef,
) {
  const [timelineOpen, setTimelineOpen] = useState(false);
  const ex = buildExplanation(left, right);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mt-8 w-full max-w-3xl"
      aria-labelledby="result-heading"
    >
      <div className="rounded-3xl border border-line bg-card p-6 shadow-soft sm:p-8 dark:border-line-dark dark:bg-card-dark">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              isCorrect
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'
            }`}
          >
            {isCorrect ? <CircleCheck size={18} aria-hidden /> : <CircleX size={18} aria-hidden />}
            <span id="result-heading">{isCorrect ? 'Correct!' : 'Not quite!'}</span>
          </span>
        </div>

        <dl className="mt-5 grid gap-2 sm:grid-cols-2 sm:gap-4">
          {[ex.earlier, ex.later].map((inv, i) => (
            <div key={inv.id} className="flex items-baseline gap-2">
              <dt className="sr-only">{inv.name}</dt>
              <span
                className={`font-display text-lg font-semibold ${i === 0 ? 'text-emerald-700 dark:text-emerald-400' : ''}`}
                aria-hidden
              >
                {inv.name}
              </span>
              <span className="text-ink-soft dark:text-ink-softdark" aria-hidden>—</span>
              <dd className="font-display text-lg font-bold tabular-nums">{inv.displayDate}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 font-display text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{ex.headline}</p>
        <p className="mt-3 leading-relaxed text-ink-soft dark:text-ink-softdark">{ex.body}</p>

        <div className="mt-5 flex gap-3 rounded-2xl bg-accent-soft/70 p-4 text-[15px] leading-relaxed text-ink dark:bg-accent/10 dark:text-ink-dark">
          <Sparkles size={18} className="mt-0.5 shrink-0 text-accent dark:text-accent-dark" aria-hidden />
          <p>
            <span className="font-semibold">Did you know? </span>
            {ex.fact}
          </p>
        </div>

        <div className="mt-5 border-t border-line pt-4 dark:border-line-dark">
          <button
            type="button"
            onClick={() => setTimelineOpen((o) => !o)}
            aria-expanded={timelineOpen}
            aria-controls="timeline-panel"
            className="btn-ghost -ml-3"
          >
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${timelineOpen ? 'rotate-180' : ''}`}
              aria-hidden
            />
            See on Timeline
          </button>
          <AnimatePresence initial={false}>
            {timelineOpen && (
              <motion.div
                id="timeline-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <Timeline earlier={ex.earlier} later={ex.later} />
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft dark:text-ink-softdark">
            <span>Learn more:</span>
            {[ex.earlier, ex.later].map((inv) => (
              <a
                key={inv.id}
                href={inv.sources[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded underline decoration-dotted underline-offset-2 hover:text-ink dark:hover:text-ink-dark"
              >
                {inv.wikiTitle} <ExternalLink size={11} aria-hidden />
                <span className="sr-only">(Wikipedia, opens in a new tab)</span>
              </a>
            ))}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <button ref={nextRef} type="button" onClick={onNext} className="btn-primary w-full px-10 py-4 text-lg sm:w-auto">
          Next Comparison <ArrowRight size={20} aria-hidden />
        </button>
        <span className="hidden text-xs text-ink-soft md:block dark:text-ink-softdark">
          or press <kbd className="kbd">Enter</kbd>
        </span>
      </div>
    </motion.section>
  );
});
