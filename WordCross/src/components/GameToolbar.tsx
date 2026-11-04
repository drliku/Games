import type { ReactNode } from 'react';
import { Lightbulb, Star } from 'lucide-react';

interface Props {
  bonusCount: number;
  onBonus: () => void;
  onHint: () => void;
  hintDisabled: boolean;
  children: ReactNode;
}

const btn =
  'relative grid size-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-slate-200 transition hover:bg-white/10 active:scale-90 disabled:opacity-40';

/** Row under the crossword: bonus words · current word · hint. */
export default function GameToolbar({ bonusCount, onBonus, onHint, hintDisabled, children }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button className={btn} onClick={onBonus} aria-label={`Bonus words: ${bonusCount} found`}>
        <Star size={22} className={bonusCount ? 'fill-amber-300 text-amber-300' : ''} />
        {bonusCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-xs font-bold text-slate-900">
            {bonusCount}
          </span>
        )}
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <button className={btn} onClick={onHint} disabled={hintDisabled} aria-label="Hint: reveal one letter">
        <Lightbulb size={22} className="text-yellow-200" />
      </button>
    </div>
  );
}
