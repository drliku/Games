import { memo } from 'react';
import { CROSSED, FILLED } from '../types/puzzle';

interface Props {
  state: number;
  r: number;
  c: number;
  size: number;
  /** Colour shown once the puzzle is solved (undefined while playing). */
  revealColor?: string;
  revealDelay?: number;
  hinted?: boolean;
  cursor?: boolean;
}

export const PuzzleCell = memo(function PuzzleCell({ state, r, c, size, revealColor, revealDelay, hinted, cursor }: Props) {
  const div5 = size >= 10;
  const cls = [
    'pl-cell',
    div5 && (c + 1) % 5 === 0 && c < size - 1 ? 'div-r' : '',
    div5 && (r + 1) % 5 === 0 && r < size - 1 ? 'div-b' : '',
    c === size - 1 ? 'last-c' : '',
    r === size - 1 ? 'last-r' : '',
    hinted ? 'pl-hint' : '',
    cursor ? 'pl-cursor' : '',
  ].join(' ');
  return (
    <div
      className={cls}
      style={revealColor ? { backgroundColor: revealColor, transitionDelay: `${revealDelay ?? 0}ms` } : undefined}
    >
      {state === FILLED && <div className="pl-fill" style={revealColor ? { transitionDelay: `${revealDelay ?? 0}ms` } : undefined} />}
      {state === CROSSED && (
        <svg className="pl-cross" viewBox="0 0 10 10" aria-hidden>
          <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
});
