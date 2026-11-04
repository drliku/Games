import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { ELEMENT_MAP } from '../data/elements';
import { CATEGORY_MAP } from '../data/categories';
import { Icon } from './Icon';

export interface CanvasCard {
  uid: string;
  id: string;
  x: number;
  y: number;
  anim?: 'pop' | 'spawn' | 'shake';
  animKey?: number;
}

export interface Burst {
  uid: string;
  x: number;
  y: number;
  color: string;
  big: boolean;
}

export interface CanvasHandle {
  screenToWorld(x: number, y: number): { x: number; y: number };
  centerWorld(): { x: number; y: number };
  cardAt(x: number, y: number, excludeUid?: string): string | null;
  isOverCanvas(x: number, y: number): boolean;
}

interface Props {
  cards: CanvasCard[];
  bursts: Burst[];
  externalHover: string | null;
  onMoveCard(uid: string, x: number, y: number): void;
  onCombineCards(dragUid: string, targetUid: string): void;
  onRemoveCard(uid: string): void;
  onDuplicateCard(uid: string): void;
  onCardInfo(id: string): void;
  onClear(): void;
  onPickup(): void;
  onDrop(): void;
  children?: ReactNode;
}

interface View {
  x: number;
  y: number;
  z: number;
}

const MIN_Z = 0.4;
const MAX_Z = 2.2;
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z));

export const Canvas = forwardRef<CanvasHandle, Props>(function Canvas(props, ref) {
  const { cards, bursts, externalHover, onMoveCard, onCombineCards, onRemoveCard, onDuplicateCard, onPickup, onDrop } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, z: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [hoverUid, setHoverUid] = useState<string | null>(null);
  const [overTrash, setOverTrash] = useState(false);

  // Centre the world origin in the viewport on mount.
  useEffect(() => {
    const r = rootRef.current?.getBoundingClientRect();
    if (r) setView({ x: r.width / 2, y: r.height / 2, z: 1 });
  }, []);

  const screenToWorld = useCallback((sx: number, sy: number) => {
    const r = rootRef.current!.getBoundingClientRect();
    const v = viewRef.current;
    return { x: (sx - r.left - v.x) / v.z, y: (sy - r.top - v.y) / v.z };
  }, []);

  const cardAt = useCallback((x: number, y: number, exclude?: string) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const uid = (el as HTMLElement).dataset?.cardUid;
      if (uid && uid !== exclude) return uid;
    }
    return null;
  }, []);

  const isOverCanvas = useCallback((x: number, y: number) => {
    const r = rootRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      screenToWorld,
      cardAt,
      isOverCanvas,
      centerWorld() {
        const r = rootRef.current!.getBoundingClientRect();
        return screenToWorld(r.left + r.width / 2, r.top + r.height / 2);
      },
    }),
    [screenToWorld, cardAt, isOverCanvas],
  );

  // ── Card dragging ──
  const drag = useRef<{
    uid: string;
    el: HTMLElement;
    pointerId: number;
    startX: number;
    startY: number;
    offX: number;
    offY: number;
    moved: boolean;
    lastX: number;
    lastY: number;
  } | null>(null);
  const lastTap = useRef<{ uid: string; t: number } | null>(null);

  const onCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, card: CanvasCard) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-card-action]')) return;
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const w = screenToWorld(e.clientX, e.clientY);
    drag.current = {
      uid: card.uid,
      el,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offX: card.x - w.x,
      offY: card.y - w.y,
      moved: false,
      lastX: card.x,
      lastY: card.y,
    };
  };

  const onCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 4) return;
      d.moved = true;
      setDragUid(d.uid);
      onPickup();
    }
    const w = screenToWorld(e.clientX, e.clientY);
    d.lastX = w.x + d.offX;
    d.lastY = w.y + d.offY;
    d.el.style.left = `${d.lastX}px`;
    d.el.style.top = `${d.lastY}px`;
    const target = cardAt(e.clientX, e.clientY, d.uid);
    setHoverUid((h) => (h === target ? h : target));
    const trash = !!document.elementsFromPoint(e.clientX, e.clientY).find((el) => (el as HTMLElement).dataset?.dropzone === 'remove');
    setOverTrash((t) => (t === trash ? t : trash));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    setDragUid(null);
    setHoverUid(null);
    setOverTrash(false);
    if (!d.moved) {
      // Tap / click: double-tap duplicates.
      const now = performance.now();
      if (lastTap.current && lastTap.current.uid === d.uid && now - lastTap.current.t < 320) {
        lastTap.current = null;
        onDuplicateCard(d.uid);
      } else lastTap.current = { uid: d.uid, t: now };
      return;
    }
    if (cancelled) {
      onMoveCard(d.uid, d.lastX, d.lastY);
      return;
    }
    const removeZone = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((el) => (el as HTMLElement).dataset?.dropzone === 'remove');
    if (removeZone) {
      onRemoveCard(d.uid);
      return;
    }
    const target = cardAt(e.clientX, e.clientY, d.uid);
    if (target) {
      onCombineCards(d.uid, target);
      return;
    }
    onDrop();
    onMoveCard(d.uid, d.lastX, d.lastY);
  };

  // ── Panning & pinch zoom on the background ──
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; z: number; midX: number; midY: number; vx: number; vy: number } | null>(null);
  const pan = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  const onBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-card-uid], [data-ui]')) return;
    rootRef.current!.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const v = viewRef.current;
    if (pointers.current.size === 1) {
      pan.current = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y };
    } else if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      const r = rootRef.current!.getBoundingClientRect();
      pan.current = null;
      pinch.current = {
        dist: Math.hypot(p1.x - p2.x, p1.y - p2.y),
        z: v.z,
        midX: (p1.x + p2.x) / 2 - r.left,
        midY: (p1.y + p2.y) / 2 - r.top,
        vx: v.x,
        vy: v.y,
      };
    }
  };

  const onBgPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size >= 2) {
      const [p1, p2] = [...pointers.current.values()];
      const p = pinch.current;
      const z = clampZ((p.z * Math.hypot(p1.x - p2.x, p1.y - p2.y)) / p.dist);
      const k = z / p.z;
      setView({ z, x: p.midX - (p.midX - p.vx) * k, y: p.midY - (p.midY - p.vy) * k });
    } else if (pan.current) {
      const p = pan.current;
      setView((v) => ({ ...v, x: p.vx + (e.clientX - p.x), y: p.vy + (e.clientY - p.y) }));
    }
  };

  const onBgPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) pan.current = null;
    else if (pointers.current.size === 1) {
      const [p] = [...pointers.current.values()];
      const v = viewRef.current;
      pan.current = { x: p.x, y: p.y, vx: v.x, vy: v.y };
    }
  };

  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    const r = rootRef.current!.getBoundingClientRect();
    const px = cx ?? r.width / 2;
    const py = cy ?? r.height / 2;
    setView((v) => {
      const z = clampZ(v.z * factor);
      const k = z / v.z;
      return { z, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
    });
  }, []);

  useEffect(() => {
    const el = rootRef.current!;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-ui]')) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const resetView = () => {
    const r = rootRef.current!.getBoundingClientRect();
    if (!cards.length) return setView({ x: r.width / 2, y: r.height / 2, z: 1 });
    const xs = cards.map((c) => c.x);
    const ys = cards.map((c) => c.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const spanX = Math.max(...xs) - Math.min(...xs) + 220;
    const spanY = Math.max(...ys) - Math.min(...ys) + 160;
    const z = clampZ(Math.min(1.2, r.width / spanX, r.height / spanY));
    setView({ z, x: r.width / 2 - cx * z, y: r.height / 2 - cy * z });
  };

  const gridSize = 32 * view.z;
  const highlighted = hoverUid ?? externalHover;

  return (
    <div
      ref={rootRef}
      className={`canvas ${dragUid ? 'is-dragging' : ''}`}
      style={{
        backgroundSize: `${gridSize}px ${gridSize}px, ${gridSize * 4}px ${gridSize * 4}px`,
        backgroundPosition: `${view.x}px ${view.y}px, ${view.x}px ${view.y}px`,
      }}
      onPointerDown={onBgPointerDown}
      onPointerMove={onBgPointerMove}
      onPointerUp={onBgPointerUp}
      onPointerCancel={onBgPointerUp}
    >
      <div className="world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}>
        {bursts.map((b) => (
          <BurstFx key={b.uid} burst={b} />
        ))}
        {cards.map((c) => (
          <CardView
            key={`${c.uid}:${c.animKey ?? 0}`}
            card={c}
            dragging={dragUid === c.uid}
            highlighted={highlighted === c.uid}
            onPointerDown={onCardPointerDown}
            onPointerMove={onCardPointerMove}
            onPointerUp={endDrag}
            onRemove={onRemoveCard}
            onInfo={props.onCardInfo}
          />
        ))}
      </div>

      {props.children}

      <div className={`trash ${dragUid ? 'show' : ''} ${overTrash ? 'over' : ''}`} data-dropzone="remove" data-ui>
        <Icon name="trash" /> <span>Drop to remove</span>
      </div>

      <div className="canvas-tools" data-ui>
        <button className="tool-btn" onClick={() => zoomAt(1 / 1.2)} title="Zoom out" aria-label="Zoom out">
          <Icon name="minus" />
        </button>
        <span className="zoom-label">{Math.round(view.z * 100)}%</span>
        <button className="tool-btn" onClick={() => zoomAt(1.2)} title="Zoom in" aria-label="Zoom in">
          <Icon name="plus" />
        </button>
        <button className="tool-btn" onClick={resetView} title="Fit cards in view" aria-label="Fit view">
          <Icon name="target" />
        </button>
        <button className="tool-btn" onClick={props.onClear} title="Clear canvas" aria-label="Clear canvas" disabled={!cards.length}>
          <Icon name="broom" />
        </button>
      </div>
    </div>
  );
});

interface CardViewProps {
  card: CanvasCard;
  dragging: boolean;
  highlighted: boolean;
  onPointerDown(e: React.PointerEvent<HTMLDivElement>, card: CanvasCard): void;
  onPointerMove(e: React.PointerEvent<HTMLDivElement>): void;
  onPointerUp(e: React.PointerEvent<HTMLDivElement>, cancelled: boolean): void;
  onRemove(uid: string): void;
  onInfo(id: string): void;
}

const CardView = memo(function CardView({ card, dragging, highlighted, onPointerDown, onPointerMove, onPointerUp, onRemove, onInfo }: CardViewProps) {
  const el = ELEMENT_MAP[card.id];
  if (!el) return null;
  const color = CATEGORY_MAP[el.category].color;
  return (
    <div
      className={`card ${dragging ? 'dragging' : ''} ${highlighted ? 'target' : ''} ${card.anim ? `anim-${card.anim}` : ''}`}
      style={{ left: card.x, top: card.y, ['--accent' as string]: color }}
      data-card-uid={card.uid}
      onPointerDown={(e) => onPointerDown(e, card)}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => onPointerUp(e, false)}
      onPointerCancel={(e) => onPointerUp(e, true)}
    >
      <span className="card-emoji">{el.emoji}</span>
      <span className="card-name">{el.name}</span>
      <button className="card-action info" data-card-action onClick={() => onInfo(card.id)} aria-label={`About ${el.name}`}>
        i
      </button>
      <button className="card-action remove" data-card-action onClick={() => onRemove(card.uid)} aria-label={`Remove ${el.name}`}>
        ×
      </button>
    </div>
  );
});

const BurstFx = memo(function BurstFx({ burst }: { burst: Burst }) {
  const count = burst.big ? 22 : 10;
  const parts = useRef(
    Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const dist = (burst.big ? 90 : 55) + Math.random() * (burst.big ? 70 : 30);
      return {
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        size: 4 + Math.random() * (burst.big ? 7 : 4),
        delay: Math.random() * 80,
      };
    }),
  ).current;
  return (
    <div className={`burst ${burst.big ? 'big' : ''}`} style={{ left: burst.x, top: burst.y, ['--accent' as string]: burst.color }}>
      <span className="burst-ring" />
      {burst.big && <span className="burst-ring r2" />}
      {parts.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{
            ['--dx' as string]: `${p.dx}px`,
            ['--dy' as string]: `${p.dy}px`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}ms`,
          }}
        />
      ))}
    </div>
  );
});
