import { AnimatePresence, motion } from 'framer-motion';

export type FeedbackKind = 'correct' | 'bonus' | 'repeat' | 'invalid';

export interface Feedback {
  kind: FeedbackKind;
  word: string;
  id: number;
}

interface Props {
  /** Letters currently selected on the wheel. */
  current: string;
  feedback: Feedback | null;
}

const LABEL: Record<FeedbackKind, string> = {
  correct: '',
  bonus: 'Bonus Word!',
  repeat: 'Already found',
  invalid: 'Not a word',
};

/** The word being spelled, plus result feedback after submission. */
export default function WordDisplay({ current, feedback }: Props) {
  const showing = current ? { text: current, kind: null } : feedback ? { text: feedback.word, kind: feedback.kind } : null;
  const kind = showing?.kind ?? null;

  const tone =
    kind === 'correct'
      ? 'bg-emerald-500 text-white shadow-[0_0_24px_rgb(16_185_129/0.5)]'
      : kind === 'bonus'
        ? 'bg-amber-400 text-slate-900 shadow-[0_0_24px_rgb(251_191_36/0.45)]'
        : kind === 'repeat' || kind === 'invalid'
          ? 'bg-rose-500/90 text-white'
          : 'accent-grad text-white';

  const shake = kind === 'repeat' || kind === 'invalid';

  return (
    <div className="relative flex h-12 items-center justify-center" aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="popLayout">
        {showing && (
          <motion.div
            key={current ? 'current' : `fb-${feedback?.id}`}
            className={`font-display flex h-10 items-center rounded-lg px-4 text-2xl font-bold tracking-[0.12em] ${tone}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              opacity: 1,
              scale: kind === 'correct' || kind === 'bonus' ? [1, 1.12, 1] : 1,
              x: shake ? [0, -10, 10, -7, 7, -3, 0] : 0,
            }}
            exit={{ opacity: 0, scale: 0.9, y: kind === 'correct' ? -16 : 0 }}
            transition={{ duration: shake ? 0.4 : 0.22 }}
            layout="size"
          >
            {showing.text}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!current && feedback && LABEL[feedback.kind] && (
          <motion.span
            key={`label-${feedback.id}`}
            className={`absolute -bottom-3 whitespace-nowrap text-xs font-bold uppercase tracking-wider ${feedback.kind === 'bonus' ? 'text-amber-300' : 'text-rose-300'}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {LABEL[feedback.kind]}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only">{feedback && !current ? `${feedback.word}: ${feedback.kind === 'correct' ? 'correct' : LABEL[feedback.kind]}` : ''}</span>
    </div>
  );
}
