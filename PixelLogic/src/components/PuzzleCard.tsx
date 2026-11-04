import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Puzzle } from '../types/puzzle';
import { REVEAL_PAPER } from '../data/palette';
import { PixelPreview } from './PixelPreview';

export type PuzzleStatus = 'new' | 'progress' | 'solved';

interface Props {
  puzzle: Puzzle;
  number: number;
  status: PuzzleStatus;
  index: number;
  onOpen: () => void;
}

export function PuzzleCard({ puzzle, number, status, index, onOpen }: Props) {
  const solved = status === 'solved';
  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.4), duration: 0.25 }}
      onClick={onOpen}
      className="group flex flex-col items-center rounded-2xl border border-line bg-panel p-3 text-left transition-all hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-[var(--shadow)] focus-visible:border-accent"
      aria-label={`Puzzle ${number}, ${puzzle.size} by ${puzzle.size}, ${solved ? `solved: ${puzzle.name}` : status === 'progress' ? 'in progress' : 'not started'}`}
    >
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-panel-2">
        {solved ? (
          <PixelPreview colors={puzzle.colors!} px={96} paper={REVEAL_PAPER} className="h-[78%] w-[78%]" />
        ) : (
          <span className="font-display text-4xl font-semibold text-faint/60 transition-colors group-hover:text-accent">?</span>
        )}
        {solved && (
          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-success text-white">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        )}
      </div>
      <div className="mt-2.5 flex w-full items-center justify-between gap-1">
        <span className="font-display text-sm font-semibold text-ink">#{number}</span>
        <span className="text-[11px] font-medium text-faint">
          {puzzle.size}×{puzzle.size}
        </span>
      </div>
      <span
        className={`mt-1 w-full truncate text-[11px] font-medium ${
          solved ? 'text-success' : status === 'progress' ? 'text-accent' : 'text-faint'
        }`}
      >
        {solved ? puzzle.name : status === 'progress' ? 'In progress' : 'Not started'}
      </span>
    </motion.button>
  );
}
