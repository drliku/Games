import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { Invention, Side } from '../types/invention';
import { InventionImage } from './InventionImage';

export type CardOutcome = 'idle' | 'picked-correct' | 'picked-wrong' | 'was-correct' | 'neutral';

interface Props {
  invention: Invention;
  side: Side;
  outcome: CardOutcome;
  onSelect: (side: Side) => void;
}

const frame: Record<CardOutcome, string> = {
  idle: 'border-line dark:border-line-dark hover:border-ink/25 dark:hover:border-ink-dark/30 hover:shadow-lift',
  neutral: 'border-line dark:border-line-dark opacity-90',
  'picked-correct': 'border-emerald-500 ring-4 ring-emerald-500/20 dark:border-emerald-400',
  'was-correct': 'border-emerald-500 ring-4 ring-emerald-500/20 dark:border-emerald-400',
  'picked-wrong': 'border-red-600 ring-4 ring-red-600/20 dark:border-red-400',
};

export function InventionCard({ invention, side, outcome, onSelect }: Props) {
  const revealed = outcome !== 'idle';
  const good = outcome === 'picked-correct' || outcome === 'was-correct';
  const bad = outcome === 'picked-wrong';
  const key = side === 'left' ? '1' : '2';

  return (
    <div className="flex min-w-0 flex-col">
      <motion.button
        type="button"
        onClick={() => onSelect(side)}
        disabled={revealed}
        aria-label={
          revealed
            ? `${invention.name}, ${invention.displayDate}${good ? ', came first' : ''}${outcome.startsWith('picked') ? ', your choice' : ''}`
            : `Choose ${invention.name} (${side} card, key ${key})`
        }
        whileHover={revealed ? undefined : { scale: 1.015, y: -2 }}
        whileTap={revealed ? undefined : { scale: 0.985 }}
        animate={outcome.startsWith('picked') ? { scale: [1, 1.025, 1] } : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
        className={`group relative flex w-full flex-col overflow-hidden rounded-3xl border bg-card text-left shadow-soft transition-[border-color,box-shadow,opacity] duration-300 disabled:cursor-default dark:bg-card-dark ${frame[outcome]}`}
      >
        <InventionImage invention={invention} eager className="aspect-[16/10] w-full sm:aspect-[4/3]" />

        {!revealed && (
          <span className="kbd absolute left-3 top-3 hidden !bg-card/90 shadow-sm backdrop-blur md:inline-flex dark:!bg-card-dark/90" aria-hidden>
            {key}
          </span>
        )}

        <AnimatePresence>
          {(good || bad) && (
            <motion.span
              initial={{ scale: 0, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 22, delay: 0.05 }}
              className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg ${good ? 'bg-emerald-500' : 'bg-red-600'}`}
              aria-hidden
            >
              {good ? <Check size={24} strokeWidth={3} /> : <X size={24} strokeWidth={3} />}
            </motion.span>
          )}
        </AnimatePresence>

        <div className="flex flex-1 flex-col gap-1 px-5 pb-5 pt-4 sm:px-6">
          <h3 className="font-display text-[1.75rem] font-semibold uppercase leading-none tracking-wide sm:text-3xl">{invention.name}</h3>

          <div className="mt-2 min-h-[3.75rem]">
            <AnimatePresence mode="wait" initial={false}>
              {revealed ? (
                <motion.div
                  key="date"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <p
                    className={`font-display text-3xl font-bold tabular-nums tracking-tight ${
                      good ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink dark:text-ink-dark'
                    }`}
                  >
                    {invention.displayDate}
                  </p>
                  <p className="mt-0.5 text-sm leading-snug text-ink-soft dark:text-ink-softdark">{invention.milestone}</p>
                </motion.div>
              ) : (
                <motion.p
                  key="hidden"
                  exit={{ opacity: 0 }}
                  className="font-display text-3xl font-bold tracking-[0.2em] text-ink/15 dark:text-ink-dark/15"
                  aria-hidden
                >
                  ????
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.button>

      {/* Fixed-height credit row keeps both cards aligned whether or not a credit is shown. */}
      <p className="mt-2 h-4 truncate px-2 text-[11px] leading-4 text-ink-soft/80 dark:text-ink-softdark/80">
        {revealed && invention.imageAttribution && (
          <>
            Image:{' '}
            <a
              href={invention.imagePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded underline decoration-dotted underline-offset-2 hover:text-ink dark:hover:text-ink-dark"
            >
              {invention.imageAttribution}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
