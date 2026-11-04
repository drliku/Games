import { motion } from 'framer-motion';
import { ArrowRight, Eye, Grid3x3, PartyPopper } from 'lucide-react';
import Modal from './Modal';

interface Props {
  open: boolean;
  wordCount: number;
  bonusCount: number;
  hasNext: boolean;
  onNext: () => void;
  onView: () => void;
  onSelect: () => void;
}

export default function CompletionModal({ open, wordCount, bonusCount, hasNext, onNext, onView, onSelect }: Props) {
  return (
    <Modal open={open} onClose={onView} title="Puzzle Complete!" hideClose>
      <div className="flex flex-col items-center text-center">
        <motion.div
          className="accent-grad grid size-20 place-items-center rounded-full text-white shadow-[0_0_40px_var(--glow)]"
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.1 }}
        >
          <PartyPopper size={38} aria-hidden="true" />
        </motion.div>
        <p className="mt-4 text-lg text-slate-300">You discovered all the words!</p>
        <div className="mt-4 flex gap-3 text-sm">
          <span className="rounded-full bg-white/5 px-3 py-1.5">{wordCount} words</span>
          {bonusCount > 0 && <span className="rounded-full bg-amber-400/15 px-3 py-1.5 text-amber-200">{bonusCount} bonus</span>}
        </div>
        <div className="mt-6 flex w-full flex-col gap-2.5">
          {hasNext ? (
            <button
              onClick={onNext}
              className="accent-grad flex items-center justify-center gap-2 rounded-2xl py-3.5 text-lg font-bold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            >
              Next Puzzle <ArrowRight size={20} aria-hidden="true" />
            </button>
          ) : (
            <p className="rounded-2xl bg-white/5 py-3 text-slate-300">That was the final puzzle — amazing work!</p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={onView} className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-3 font-semibold transition hover:bg-white/10">
              <Eye size={18} aria-hidden="true" /> View grid
            </button>
            <button onClick={onSelect} className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-3 font-semibold transition hover:bg-white/10">
              <Grid3x3 size={18} aria-hidden="true" /> Puzzles
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
