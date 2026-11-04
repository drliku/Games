import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Clues } from '../types/puzzle';
import { FILLED } from '../types/puzzle';
import { cluesEqual, lineClue } from '../utils/generateClues';
import { ClueNumbers } from './ClueNumbers';
import { PuzzleGrid, type Tool } from './PuzzleGrid';

const slotFor = (cell: number) => {
  const font = Math.max(11, Math.min(18, Math.round(cell * 0.46)));
  return { font, slot: Math.max(Math.round(cell * 0.6), Math.round(font * 1.3)) };
};

export interface BoardMetrics {
  fit: number;
  cell: number;
}

/** Largest cell size at which the grid plus its clues fits in w Ã— h. */
export function fitCellSize(size: number, rowLen: number, colLen: number, w: number, h: number, maxCell: number) {
  for (let cell = maxCell; cell > 8; cell--) {
    const { slot } = slotFor(cell);
    if (size * cell + rowLen * slot + 14 <= w && size * cell + colLen * slot + 12 <= h) return cell;
  }
  return 8;
}

interface Props {
  size: number;
  clues: Clues;
  board: number[];
  tool: Tool;
  /** Minimum cell size in px (used for zooming). */
  minCell?: number;
  maxCell?: number;
  disabled?: boolean;
  reveal?: (string | null)[][];
  revealPaper?: string;
  hinted?: number | null;
  cursor?: number | null;
  emphasizeRows?: number[];
  emphasizeCols?: number[];
  onMetrics?: (m: BoardMetrics) => void;
  onStrokeStart: () => void;
  onPaint: (index: number, to: number) => void;
  onStrokeEnd: () => void;
  onHoverCell?: (index: number | null) => void;
}

export function PuzzleBoard(props: Props) {
  const { size, clues, board, minCell = 0, maxCell = 48, onMetrics } = props;
  const outer = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);

  useLayoutEffect(() => {
    const el = outer.current!;
    const measure = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rowLen = Math.max(...clues.rows.map((c) => c.length));
  const colLen = Math.max(...clues.cols.map((c) => c.length));
  const fit = area.w ? fitCellSize(size, rowLen, colLen, area.w, area.h, maxCell) : 0;
  // Zoom sets a minimum cell size; the board then scrolls with sticky clues.
  const cell = fit ? Math.max(fit, minCell) : 0;
  const { font: baseFont, slot } = slotFor(cell);
  // Column clues sit in one cell's width, so two-digit numbers must fit it.
  const hasTwoDigit = clues.cols.some((c) => c.some((n) => n >= 10));
  const font = hasTwoDigit ? Math.min(baseFont, Math.floor((cell - 2) / 1.2)) : baseFont;

  useEffect(() => {
    if (fit) onMetrics?.({ fit, cell });
  }, [fit, cell, onMetrics]);

  // A line counts as "done" once its filled cells match the clue exactly.
  const done = useMemo(() => {
    const rows: boolean[] = [];
    const cols: boolean[] = [];
    for (let r = 0; r < size; r++) {
      const line = board.slice(r * size, r * size + size).map((v) => (v === FILLED ? 1 : 0));
      rows.push(cluesEqual(lineClue(line), clues.rows[r]));
    }
    for (let c = 0; c < size; c++) {
      const line: number[] = [];
      for (let r = 0; r < size; r++) line.push(board[r * size + c] === FILLED ? 1 : 0);
      cols.push(cluesEqual(lineClue(line), clues.cols[c]));
    }
    return { rows, cols };
  }, [board, clues, size]);

  const setHoverCell = (h: { r: number; c: number } | null) => {
    setHover(h);
    props.onHoverCell?.(h ? h.r * size + h.c : null);
  };
  const cursorPos = props.cursor != null ? { r: Math.floor(props.cursor / size), c: props.cursor % size } : null;
  const active = hover ?? cursorPos;

  const rowClueW = rowLen * slot + 10;
  const colClueH = colLen * slot + 8;

  return (
    <div ref={outer} className="no-scrollbar relative flex h-full w-full overflow-auto" onContextMenu={(e) => e.preventDefault()}>
      {cell > 0 && (
        <div
          className="m-auto grid p-1"
          style={{ gridTemplateColumns: `${rowClueW}px ${size * cell}px`, gridTemplateRows: `${colClueH}px ${size * cell}px` }}
        >
          <div className="sticky left-0 top-0 z-30 bg-[var(--board-bg,var(--bg))]" />
          <div className="sticky top-0 z-20 flex items-end bg-[var(--board-bg,var(--bg))]">
            <ClueNumbers
              clues={clues.cols}
              orientation="col"
              cell={cell}
              slot={slot}
              font={font}
              done={done.cols}
              active={active?.c ?? null}
              emphasize={props.emphasizeCols}
            />
          </div>
          <div className="sticky left-0 z-20 flex justify-end bg-[var(--board-bg,var(--bg))]">
            <ClueNumbers
              clues={clues.rows}
              orientation="row"
              cell={cell}
              slot={slot}
              font={font}
              done={done.rows}
              active={active?.r ?? null}
              emphasize={props.emphasizeRows}
            />
          </div>
          <PuzzleGrid
            size={size}
            board={board}
            cell={cell}
            tool={props.tool}
            disabled={props.disabled}
            reveal={props.reveal}
            revealPaper={props.revealPaper}
            hinted={props.hinted}
            cursor={props.cursor}
            hover={hover}
            onHover={setHoverCell}
            onStrokeStart={props.onStrokeStart}
            onPaint={props.onPaint}
            onStrokeEnd={props.onStrokeEnd}
          />
        </div>
      )}
    </div>
  );
}
