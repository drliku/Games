import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { GameState } from '../engine/game';
import { DX, DY } from '../engine/grid';
import { TileView } from './TileView';

interface Props {
  state: GameState;
  onTap: (cell: number, dir: 1 | -1) => void;
  hintCell: number | null;
  celebrate: boolean;
}

export function Board({ state, onTap, hintCell, celebrate }: Props) {
  const { puzzle, result } = state;
  const { w, h, tiles } = puzzle;
  const ref = useRef<HTMLDivElement>(null);

  const firstActive = useMemo(() => {
    const i = tiles.findIndex((t) => t.kind === 'switch' || (t.kind !== 'empty' && !t.locked));
    return i < 0 ? 0 : i;
  }, [tiles]);
  const [focus, setFocus] = useState(firstActive);

  const delays = useMemo(() => {
    const d = new Map<number, number>();
    puzzle.order.forEach((c, i) => d.set(c, i * 38));
    return d;
  }, [puzzle.order]);

  const onFocusCell = useCallback((c: number) => setFocus(c), []);

  const move = (dx: number, dy: number) => {
    let x = focus % w;
    let y = Math.floor(focus / w);
    // Skip over empty cells in the chosen direction.
    for (let step = 0; step < Math.max(w, h); step++) {
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const c = y * w + x;
      if (tiles[c].kind !== 'empty') {
        setFocus(c);
        ref.current?.querySelector<HTMLButtonElement>(`[data-cell="${c}"]`)?.focus();
        return;
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const arrows: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    if (e.key in arrows) {
      e.preventDefault();
      const d = arrows[e.key];
      move(DX[d], DY[d]);
    } else if ((e.key === 'Enter' && e.shiftKey) || e.key === 'q' || e.key === 'Q') {
      e.preventDefault();
      onTap(focus, -1);
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      onTap(focus, 1);
    }
  };

  return (
    <div
      ref={ref}
      className={`board ${celebrate ? 'board-solved' : ''} ${result.short ? 'board-short' : ''}`}
      style={{ '--cols': w, '--rows': h } as React.CSSProperties}
      role="grid"
      aria-label={`Circuit board, ${w} by ${h}`}
      onKeyDown={onKeyDown}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="cf-halo">
            <stop offset="0%" stopColor="var(--bulb-on)" stopOpacity="0.55" />
            <stop offset="45%" stopColor="var(--bulb-on)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--bulb-on)" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
      {tiles.map((t, c) => (
        <TileView
          key={c}
          cell={c}
          row={Math.floor(c / w)}
          col={c % w}
          kind={t.kind}
          base={t.base}
          locked={t.locked}
          plus={t.plus ?? 0}
          rot={state.rot[c]}
          closed={state.closed[c]}
          live={result.live[c]}
          charged={result.charged[c]}
          lit={result.lit[c]}
          brightness={result.brightness[c]}
          short={result.short}
          hinted={hintCell === c}
          focused={focus === c}
          celebrate={celebrate && delays.has(c) ? delays.get(c)! : null}
          onTap={onTap}
          onFocusCell={onFocusCell}
        />
      ))}
    </div>
  );
}
