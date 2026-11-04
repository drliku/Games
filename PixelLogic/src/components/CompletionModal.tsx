import { motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, Sparkles } from 'lucide-react';
import type { Puzzle } from '../types/puzzle';
import { REVEAL_PAPER } from '../data/palette';
import { Dialog } from './Dialog';
import { PixelPreview } from './PixelPreview';

const PROPER: Record<string, string> = { 'Eiffel Tower': 'the Eiffel Tower', Saturn: 'Saturn' };

/** "a butterfly", "an owl", "the letter A", "cherries" … */
export function revealPhrase(name: string): string {
  if (PROPER[name]) return PROPER[name];
  if (name.startsWith('Letter ')) return `the letter ${name.slice(7)}`;
  const lower = name.toLowerCase();
  if (/[^s]s$/.test(lower)) return lower;
  return `${/^[aeiou]/.test(lower) ? 'an' : 'a'} ${lower}`;
}

interface Props {
  open: boolean;
  puzzle: Puzzle;
  hasNext: boolean;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
}

export function CompletionModal({ open, puzzle, hasNext, onNext, onBack, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} label="Puzzle complete">
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
          className="rounded-2xl border border-line bg-panel-2 p-3 shadow-[var(--shadow)]"
        >
          <PixelPreview colors={puzzle.colors!} px={168} paper={REVEAL_PAPER} />
        </motion.div>
        <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-success">
          <Sparkles className="h-3.5 w-3.5" /> Puzzle Complete!
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold text-ink">You revealed {revealPhrase(puzzle.name)}!</h2>
        <p className="mt-1.5 text-sm text-faint">{puzzle.description ?? 'Nice logic — every clue checks out.'}</p>
        <div className="mt-6 grid w-full grid-cols-2 gap-2">
          <button onClick={onBack} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-muted hover:bg-panel-2 hover:text-ink">
            <LayoutGrid className="h-4 w-4" /> Back to Puzzles
          </button>
          <button
            autoFocus
            onClick={hasNext ? onNext : onBack}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-accent to-accent-2 text-sm font-semibold text-white shadow-md shadow-accent/25 hover:brightness-110"
          >
            {hasNext ? 'Next Puzzle' : 'All done'} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Dialog>
  );
}
