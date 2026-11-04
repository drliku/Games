import { Check } from 'lucide-react';
import type { Puzzle } from '../types/puzzle';

interface Props {
  puzzle: Puzzle;
  completed: boolean;
  inProgress: boolean;
  onSelect: () => void;
}

export default function PuzzleCard({ puzzle, completed, inProgress, onSelect }: Props) {
  const status = completed ? 'completed' : inProgress ? 'in progress' : 'not started';
  return (
    <button
      onClick={onSelect}
      aria-label={`Puzzle ${puzzle.number}, ${puzzle.letters.length} letters, ${status}`}
      className={`font-display relative grid aspect-square place-items-center rounded-lg text-lg font-bold transition active:scale-95 ${
        completed
          ? 'cell-filled'
          : 'cell-empty border border-white/5 text-slate-200 hover:border-white/20 hover:brightness-125'
      }`}
    >
      {completed ? <Check size={24} strokeWidth={3} aria-hidden="true" /> : puzzle.number}
      {inProgress && !completed && (
        <span aria-hidden="true" className="accent-grad absolute right-2 top-2 size-2 rounded-full" />
      )}
    </button>
  );
}
