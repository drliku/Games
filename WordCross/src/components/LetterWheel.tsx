import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'framer-motion';
import { Shuffle } from 'lucide-react';
import ConnectionLines, { type Point } from './ConnectionLines';
import type { WordSelection } from '../hooks/useWordSelection';

interface Props {
  letters: string[];
  /** order[position] = tile index shown at that position on the circle. */
  order: number[];
  selection: WordSelection;
  tone: 'accent' | 'good' | 'bad';
  disabled?: boolean;
  onSelectSound: (index: number) => void;
  /** Called when a drag across 2+ letters is released. */
  onSubmit: () => void;
  onShuffle: () => void;
}

interface Gesture {
  pointerId: number;
  visited: Set<number>;
  /** Tapped the last selected letter: undo it if the pointer doesn't move on. */
  undoTap: boolean;
}

export function wheelGeometry(count: number) {
  const tile = count <= 4 ? 27 : count === 5 ? 25 : count === 6 ? 23 : 21; // % of wheel
  const radius = 50 - tile / 2 - 4;
  return { tile, radius, hit: (tile / 2) * 0.92 };
}

export function positionOf(index: number, count: number, radius: number): Point {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
  return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

export default function LetterWheel({ letters, order, selection, tone, disabled, onSelectSound, onSubmit, onShuffle }: Props) {
  const wheel = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);

  const n = letters.length;
  const { tile, radius, hit } = wheelGeometry(n);
  // Tile index -> centre point, derived from the current (shuffled) order.
  const centers: Point[] = [];
  order.forEach((t, pos) => (centers[t] = positionOf(pos, n, radius)));

  /** Convert client coordinates to the wheel's 0–100 space. Measured live, so resizing is safe. */
  const toLocal = (e: { clientX: number; clientY: number }): Point | null => {
    const rect = wheel.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return null;
    return { x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 };
  };

  const tileAt = (p: Point) => {
    let best = -1;
    let bestDist = hit;
    centers.forEach((c, t) => {
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d <= bestDist) {
        best = t;
        bestDist = d;
      }
    });
    return best;
  };

  const select = (t: number) => {
    if (selection.add(t)) onSelectSound(selection.get().length - 1);
  };

  const visit = (t: number) => {
    const g = gesture.current;
    if (!g) return;
    const sel = selection.get();
    if (!sel.includes(t)) {
      select(t);
      g.visited.add(t);
      g.undoTap = false;
    } else if (sel.length >= 2 && sel[sel.length - 2] === t) {
      // Dragging back onto the previous letter un-selects the last one.
      selection.popLast();
      g.visited.add(t);
      g.undoTap = false;
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = toLocal(e);
    if (!p) return;
    const t = tileAt(p);
    if (t < 0) return; // e.g. the shuffle button in the middle
    e.preventDefault();
    try {
      wheel.current?.setPointerCapture(e.pointerId);
    } catch {
      // Pointer already gone; the gesture still works without capture.
    }
    const sel = selection.get();
    gesture.current = { pointerId: e.pointerId, visited: new Set([t]), undoTap: sel[sel.length - 1] === t };
    if (!sel.includes(t)) select(t);
    setPointer(p);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    const p = toLocal(e);
    if (!p) return;
    setPointer(p);
    const t = tileAt(p);
    if (t >= 0) visit(t);
  };

  const end = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gesture.current = null;
    setPointer(null);
    if (cancelled) {
      selection.clear();
      return;
    }
    if (g.visited.size >= 2) {
      onSubmit();
    } else if (g.undoTap) {
      // Tapping the last tapped letter again removes it (tap-to-spell mode).
      selection.popLast();
    }
    // A single tap keeps the selection so letters can be tapped one by one.
  };

  const sel = selection.selected;
  const points = sel.map((t) => centers[t]).filter(Boolean);

  return (
    <div
      ref={wheel}
      className="no-select relative aspect-square w-full touch-none"
      style={{ containerType: 'inline-size' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => end(e, false)}
      onPointerCancel={(e) => end(e, true)}
      onContextMenu={(e) => e.preventDefault()}
      role="group"
      aria-label="Letter wheel. Drag across letters, or select letters with Tab and Enter, then press Submit."
    >
      <div className="absolute inset-[3%] rounded-full border border-white/10 bg-slate-800/40 shadow-[inset_0_2px_20px_rgb(0_0_0/0.35)]" />
      <ConnectionLines points={points} pointer={pointer} tone={tone} />

      {order.map((t, pos) => {
        const c = positionOf(pos, n, radius);
        const isSelected = sel.includes(t);
        return (
          <motion.button
            key={t}
            type="button"
            tabIndex={disabled ? -1 : 0}
            aria-label={`Letter ${letters[t]}${isSelected ? ', selected' : ''}`}
            aria-pressed={isSelected}
            className={`font-display absolute grid place-items-center rounded-full font-bold text-white touch-none ${isSelected ? 'accent-grad glow' : 'tile-idle'}`}
            style={{ width: `${tile}%`, height: `${tile}%`, x: '-50%', y: '-50%', fontSize: `${tile * 0.5}cqw` }}
            initial={false}
            animate={{ left: `${c.x}%`, top: `${c.y}%`, scale: isSelected ? 1.1 : 1 }}
            transition={{
              left: { type: 'spring', stiffness: 260, damping: 26 },
              top: { type: 'spring', stiffness: 260, damping: 26 },
              scale: { type: 'spring', stiffness: 700, damping: 30 },
            }}
            onClick={(e) => {
              // Pointer taps are handled by the gesture code; this is keyboard activation.
              if (e.detail !== 0 || disabled) return;
              const cur = selection.get();
              if (!cur.includes(t)) select(t);
              else if (cur[cur.length - 1] === t) selection.popLast();
            }}
          >
            {letters[t]}
          </motion.button>
        );
      })}

      <button
        type="button"
        onClick={onShuffle}
        disabled={disabled}
        aria-label="Shuffle letters"
        className="absolute left-1/2 top-1/2 grid size-[19%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-90 disabled:opacity-40"
      >
        <Shuffle className="size-[45%]" />
      </button>
    </div>
  );
}
