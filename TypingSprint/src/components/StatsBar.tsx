import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Status } from '../hooks/useTypingEngine';

interface Props {
  status: Status;
  timeLeft: number;
  wpm: number;
  accuracy: number;
  showWpm: boolean;
  showAccuracy: boolean;
  subject?: string;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className={`font-brand text-3xl tabular-nums sm:text-4xl ${accent ? 'text-accent' : 'text-ink'}`}>{value}</span>
      <span className="font-brand text-sm text-sub">{label}</span>
    </div>
  );
}

export const StatsBar = memo(function StatsBar({ status, timeLeft, wpm, accuracy, showWpm, showAccuracy, subject }: Props) {
  const active = status === 'running';
  return (
    <div className="flex min-h-10 items-end justify-between gap-4">
      <div className="flex items-baseline gap-5 sm:gap-7">
        <Stat label="sec" value={String(Math.ceil(timeLeft))} accent />
        {showWpm && (
          <motion.div animate={{ opacity: active ? 1 : 0.35 }}>
            <Stat label="wpm" value={String(Math.round(wpm))} />
          </motion.div>
        )}
        {showAccuracy && (
          <motion.div animate={{ opacity: active ? 1 : 0.35 }}>
            <Stat label="acc" value={`${Math.round(accuracy)}%`} />
          </motion.div>
        )}
      </div>
      <AnimatePresence mode="wait">
        {subject && (
          <motion.span
            key={subject}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="mb-1 hidden rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent sm:inline-block"
          >
            {subject}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
});
