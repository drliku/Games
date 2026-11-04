import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { Results } from '../hooks/useTypingEngine';
import { WpmChart } from './WpmChart';
import { Button } from './ui';

interface Props {
  results: Results;
  onRetry: () => void;
  onNew: () => void;
}

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function Detail({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl bg-surface px-4 py-3 ring-1 ring-line" title={hint}>
      <div className="font-brand text-sm text-sub">{label}</div>
      <div className="mt-1 font-brand text-3xl leading-none text-ink tabular-nums">{value}</div>
    </div>
  );
}

export const ResultsView = forwardRef<HTMLButtonElement, Props>(function ResultsView({ results, onRetry, onNew }, newRef) {
  return (
    <motion.section
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
      variants={{ show: { transition: { staggerChildren: 0.07 } } }}
      className="flex w-full flex-col gap-7"
      aria-live="polite"
    >
      <motion.h2 variants={item} className="flex items-center gap-3 font-brand text-2xl text-ink sm:text-3xl">
        <span className="h-1 w-8 rounded-full bg-accent" aria-hidden />
        Typing Test Complete
      </motion.h2>

      <motion.div variants={item} className="flex flex-wrap items-end gap-x-12 gap-y-4">
        <div>
          <div className="font-brand text-base text-sub">wpm</div>
          <div className="font-brand text-8xl leading-none text-accent tabular-nums sm:text-9xl">{Math.round(results.wpm)}</div>
        </div>
        <div>
          <div className="font-brand text-base text-sub">accuracy</div>
          <div className="font-brand text-6xl leading-none text-ink tabular-nums sm:text-7xl">
            {Math.round(results.accuracy)}
            <span className="text-4xl text-sub">%</span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Detail label="Correct" value={String(results.correctChars)} hint="Correctly typed characters (used for WPM)" />
        <Detail label="Incorrect" value={String(results.incorrectChars)} hint="Mistyped characters, including ones you corrected" />
        <Detail label="Raw wpm" value={String(Math.round(results.raw))} hint="Speed counting every typed character" />
        <Detail label="Duration" value={`${results.duration}s`} />
        <Detail label="Mode" value={results.mode === 'facts' ? 'Facts' : 'Words'} />
      </motion.div>

      <motion.div variants={item} className="rounded-2xl bg-surface p-4 ring-1 ring-line sm:p-5">
        <WpmChart samples={results.samples} />
      </motion.div>

      <motion.div variants={item} className="flex flex-wrap items-center gap-3">
        <Button onClick={onRetry}>
          <RotateCcw size={16} /> Try Again
        </Button>
        <Button ref={newRef} variant="primary" onClick={onNew}>
          New Test <ArrowRight size={16} />
        </Button>
        <span className="ml-auto hidden items-center gap-1.5 text-xs text-sub sm:flex">
          <kbd>tab</kbd> + <kbd>enter</kbd> new test
        </span>
      </motion.div>
    </motion.section>
  );
});
