import type { Invention } from '../types/invention';
import { dateInterval } from '../utils/historyValidation';
import { buildTimelineScale } from '../utils/timelineScale';

interface Props {
  earlier: Invention;
  later: Invention;
}

/** Minimal, to-scale horizontal timeline of the two milestones (with uncertainty ranges when present). */
export function Timeline({ earlier, later }: Props) {
  const scale = buildTimelineScale([earlier, later].map(dateInterval));
  const items = [
    { inv: earlier, color: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', above: true },
    { inv: later, color: 'bg-ink dark:bg-ink-dark', text: 'text-ink dark:text-ink-dark', above: false },
  ];

  const anchor = (pct: number): React.CSSProperties =>
    pct < 18 ? { left: `${pct}%`, transform: 'translateX(-12px)', textAlign: 'left' }
    : pct > 82 ? { right: `${100 - pct}%`, transform: 'translateX(12px)', textAlign: 'right' }
    : { left: `${pct}%`, transform: 'translateX(-50%)', textAlign: 'center' };

  return (
    <figure className="pt-2">
      <div className="relative mx-2 h-44 sm:mx-4" aria-hidden>
        {/* axis */}
        <div className="absolute left-0 right-0 top-1/2 h-px bg-line dark:bg-line-dark" />
        {scale.ticks.map((t) => (
          <div key={t.year} className="absolute top-1/2" style={{ left: `${t.pct}%` }}>
            <div className="h-2 w-px -translate-x-1/2 bg-ink/20 dark:bg-ink-dark/25" />
            <div className="absolute top-3 -translate-x-1/2 whitespace-nowrap text-[10px] tabular-nums text-ink-soft/70 dark:text-ink-softdark/70">
              {t.label}
            </div>
          </div>
        ))}
        {items.map(({ inv, color, text, above }) => {
          const [s, e] = dateInterval(inv);
          const p = scale.pos(inv.comparisonYear);
          const ps = scale.pos(s);
          const pe = scale.pos(e);
          return (
            <div key={inv.id}>
              {s !== e && (
                <div
                  className={`absolute top-1/2 h-2 -translate-y-1/2 rounded-full opacity-25 ${color}`}
                  style={{ left: `${ps}%`, width: `${Math.max(pe - ps, 0.6)}%` }}
                />
              )}
              <div
                className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-card dark:ring-card-dark ${color}`}
                style={{ left: `${p}%` }}
              />
              <div
                className={`absolute w-px ${above ? 'bottom-1/2 h-8' : 'top-1/2 h-8'} bg-ink/15 dark:bg-ink-dark/20`}
                style={{ left: `${p}%` }}
              />
              <div
                className={`absolute max-w-[60%] ${above ? 'bottom-[calc(50%+2.25rem)]' : 'top-[calc(50%+2.25rem)]'} text-xs leading-tight sm:text-sm`}
                style={anchor(p)}
              >
                <div className={`font-display font-bold tabular-nums ${text}`}>{inv.displayDate}</div>
                <div className="truncate text-ink-soft dark:text-ink-softdark">{inv.name}</div>
              </div>
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">
        Timeline: {earlier.displayDate} — {earlier.name}; {later.displayDate} — {later.name}.
      </figcaption>
      {scale.note && (
        <p className="mt-1 text-center text-[11px] text-ink-soft/70 dark:text-ink-softdark/70">{scale.note}</p>
      )}
    </figure>
  );
}
