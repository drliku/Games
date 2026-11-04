import { useCallback, useEffect, useRef } from 'react';
import { CROSSED, FILLED, UNKNOWN } from '../types/puzzle';
import { PuzzleCell } from './PuzzleCell';

export type Tool = 'fill' | 'cross' | 'pan';

interface Props {
  size: number;
  board: number[];
  cell: number;
  tool: Tool;
  disabled?: boolean;
  /** Per-cell colours of the revealed artwork; set when the puzzle is solved. */
  reveal?: (string | null)[][];
  revealPaper?: string;
  hinted?: number | null;
  cursor?: number | null;
  hover: { r: number; c: number } | null;
  onHover: (h: { r: number; c: number } | null) => void;
  onStrokeStart: () => void;
  onPaint: (index: number, to: number) => void;
  onStrokeEnd: () => void;
}

interface Drag {
  pointerId: number;
  start: number;
  startState: number;
  target: number;
  axis: 'row' | 'col' | null;
  visited: Set<number>;
}

/**
 * The interactive cell grid. Pointer input is handled at grid level (not per
 * cell) using coordinates, which keeps touch dragging reliable and lets a
 * whole drag be recorded as a single undo step.
 */
export function PuzzleGrid(props: Props) {
  const { size, board, cell, tool, disabled, reveal, revealPaper, hinted, cursor, hover } = props;
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const boardRef = useRef(board);
  boardRef.current = board;
  const cb = useRef(props);
  cb.current = props;

  const cellAt = useCallback(
    (x: number, y: number, clamp: boolean): number | null => {
      const rect = ref.current!.getBoundingClientRect();
      let c = Math.floor(((x - rect.left) / rect.width) * size);
      let r = Math.floor(((y - rect.top) / rect.height) * size);
      if (!clamp && (c < 0 || r < 0 || c >= size || r >= size)) return null;
      c = Math.max(0, Math.min(size - 1, c));
      r = Math.max(0, Math.min(size - 1, r));
      return r * size + c;
    },
    [size],
  );

  const apply = (d: Drag, idx: number) => {
    if (d.visited.has(idx)) return;
    d.visited.add(idx);
    const cur = boardRef.current[idx];
    // Erasing only clears cells like the first one; painting never overwrites
    // a different mark — so a drag can't accidentally double-toggle.
    const allowed = d.target === UNKNOWN ? cur === d.startState : cur === UNKNOWN || cur === d.startState;
    if (allowed && cur !== d.target) cb.current.onPaint(idx, d.target);
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    cb.current.onStrokeEnd();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || tool === 'pan' || drag.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    const idx = cellAt(e.clientX, e.clientY, false);
    if (idx === null) return;
    e.preventDefault();
    ref.current!.setPointerCapture(e.pointerId);
    const markState = e.button === 2 || tool === 'cross' ? CROSSED : FILLED;
    const startState = boardRef.current[idx];
    drag.current = {
      pointerId: e.pointerId,
      start: idx,
      startState,
      target: startState === markState ? UNKNOWN : markState,
      axis: null,
      visited: new Set(),
    };
    cb.current.onStrokeStart();
    apply(drag.current, idx);
    cb.current.onHover({ r: Math.floor(idx / size), c: idx % size });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) {
      if (e.pointerType === 'mouse') {
        const idx = cellAt(e.clientX, e.clientY, false);
        const h = idx === null ? null : { r: Math.floor(idx / size), c: idx % size };
        const prev = cb.current.hover;
        if (h?.r !== prev?.r || h?.c !== prev?.c) cb.current.onHover(h);
      }
      return;
    }
    if (e.pointerId !== d.pointerId) return;
    const idx = cellAt(e.clientX, e.clientY, true)!;
    const sr = Math.floor(d.start / size);
    const sc = d.start % size;
    let r = Math.floor(idx / size);
    let c = idx % size;
    if (!d.axis && idx !== d.start) d.axis = Math.abs(r - sr) > Math.abs(c - sc) ? 'col' : 'row';
    // Lock drags to the starting row or column, and fill every cell in between
    // so fast swipes never skip squares.
    if (d.axis === 'row') r = sr;
    if (d.axis === 'col') c = sc;
    if (d.axis === 'row') for (let k = Math.min(sc, c); k <= Math.max(sc, c); k++) apply(d, sr * size + k);
    else if (d.axis === 'col') for (let k = Math.min(sr, r); k <= Math.max(sr, r); k++) apply(d, k * size + sc);
    const prev = cb.current.hover;
    if (prev?.r !== r || prev?.c !== c) cb.current.onHover({ r, c });
  };

  // Safety net: end the stroke if the component unmounts mid-drag.
  useEffect(() => () => endDrag(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const px = size * cell;
  return (
    <div
      ref={ref}
      className={`pl-grid relative ${tool === 'pan' ? 'pan' : ''} ${reveal ? 'pl-revealed' : ''}`}
      style={
        {
          width: px,
          height: px,
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, ${cell}px)`,
          gridTemplateRows: `repeat(${size}, ${cell}px)`,
          '--cs': `${cell}px`,
          cursor: disabled || tool === 'pan' ? 'default' : 'pointer',
        } as React.CSSProperties
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onPointerLeave={(e) => e.pointerType === 'mouse' && !drag.current && props.onHover(null)}
      onContextMenu={(e) => e.preventDefault()}
      role="grid"
      aria-label={`${size} by ${size} puzzle grid`}
    >
      {board.map((state, i) => {
        const r = Math.floor(i / size);
        const c = i % size;
        return (
          <PuzzleCell
            key={i}
            state={state}
            r={r}
            c={c}
            size={size}
            revealColor={reveal ? reveal[r][c] ?? revealPaper : undefined}
            revealDelay={reveal ? (r + c) * Math.round(700 / size) : undefined}
            hinted={hinted === i}
            cursor={cursor === i}
          />
        );
      })}
      {hover && !reveal && (
        <>
          <div className="pl-band" style={{ left: 0, right: 0, top: hover.r * cell, height: cell }} />
          <div className="pl-band" style={{ top: 0, bottom: 0, left: hover.c * cell, width: cell }} />
        </>
      )}
    </div>
  );
}
