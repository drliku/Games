import { memo } from 'react';

interface Props {
  clues: number[][];
  orientation: 'row' | 'col';
  cell: number;
  slot: number;
  font: number;
  /** Lines whose filled cells currently match their clue. */
  done: boolean[];
  active: number | null;
  /** Extra emphasis for specific lines (used by the tutorial). */
  emphasize?: number[];
}

export const ClueNumbers = memo(function ClueNumbers({ clues, orientation, cell, slot, font, done, active, emphasize }: Props) {
  const isRow = orientation === 'row';
  return (
    <div className={`flex ${isRow ? 'flex-col' : 'flex-row'}`}>
      {clues.map((clue, i) => {
        const on = active === i || emphasize?.includes(i);
        return (
          <div
            key={i}
            className={`flex items-center transition-colors duration-150 ${
              isRow ? 'flex-row justify-end pr-1.5' : 'flex-col justify-end pb-1'
            } ${on ? 'bg-accent/15 text-ink' : ''} ${done[i] && !on ? 'text-faint/45' : 'text-ink'} ${
              isRow ? 'rounded-l-md' : 'rounded-t-md'
            }`}
            style={isRow ? { height: cell } : { width: cell }}
            aria-label={`${isRow ? 'Row' : 'Column'} ${i + 1} clue ${clue.join(' ')}`}
          >
            {clue.map((n, k) => (
              <span
                key={k}
                className={`text-center font-semibold tabular-nums leading-none ${emphasize?.includes(i) ? 'text-accent' : ''}`}
                style={{
                  fontSize: font,
                  width: isRow ? slot : undefined,
                  height: isRow ? undefined : slot,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {n}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
});
