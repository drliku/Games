import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { edgeBetween } from '../../logic/graph';
import type { Hint } from '../../logic/hint';
import { mulberry32, hashString } from '../../logic/rng';
import { isCrossBlocked } from '../../logic/rules';
import type { Bridges, Graph, Puzzle } from '../../logic/types';
import { BoardDefs, BridgeShape, CELL, IslandBase, IslandTop, PAD, R, type IslandState } from './art';

interface BoardProps {
  puzzle: Puzzle;
  graph: Graph;
  bridges: Bridges;
  satisfied: boolean[];
  over: boolean[];
  locked: boolean;
  celebrate: boolean;
  hint: Hint | null;
  onSetEdge: (edge: number, count: number) => void;
  onInvalid: (message: string) => void;
  onSelect: () => void;
}

interface Drag {
  from: number;
  pointerId: number;
  sx: number;
  sy: number;
  moved: boolean;
}

type Check = { ok: true; edge: number; next: number } | { ok: false; message: string };

const px = (x: number) => PAD + x * CELL;

export function Board(props: BoardProps) {
  const { puzzle, graph, bridges, satisfied, over, locked, celebrate, hint, onSetEdge, onInvalid, onSelect } = props;
  const svgRef = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [flash, setFlash] = useState<{ a: number; b: number; key: number } | null>(null);
  const [ghosts, setGhosts] = useState<{ edge: number; count: number; key: number }[]>([]);
  const prevBridges = useRef<Bridges>(bridges);

  const seedBase = useMemo(() => hashString(puzzle.id), [puzzle.id]);
  const W = (puzzle.width - 1) * CELL + PAD * 2;
  const H = (puzzle.height - 1) * CELL + PAD * 2 + 10;

  // Reset interaction state when the puzzle changes or the board locks.
  useEffect(() => {
    setSelected(null);
    setDrag(null);
    setHover(null);
  }, [puzzle.id, locked]);

  // Bridges that were removed fade out as "ghosts".
  useEffect(() => {
    const prev = prevBridges.current;
    prevBridges.current = bridges;
    if (prev.length !== bridges.length) return;
    const gone: { edge: number; count: number; key: number }[] = [];
    for (let e = 0; e < bridges.length; e++) {
      if (bridges[e] < prev[e] && bridges[e] === 0) gone.push({ edge: e, count: prev[e], key: Date.now() + e });
    }
    if (!gone.length) return;
    setGhosts((g) => [...g, ...gone]);
    const t = window.setTimeout(() => setGhosts((g) => g.filter((x) => !gone.includes(x))), 320);
    return () => window.clearTimeout(t);
  }, [bridges]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 700);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toSvg = useCallback((e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: pt.x, y: pt.y };
  }, []);

  const islandAt = useCallback(
    (p: { x: number; y: number }) => {
      let best: number | null = null;
      let bestD = Math.max(R + 12, CELL * 0.5);
      for (const isl of puzzle.islands) {
        const d = Math.hypot(px(isl.x) - p.x, px(isl.y) - p.y);
        if (d < bestD) {
          bestD = d;
          best = isl.id;
        }
      }
      return best;
    },
    [puzzle.islands],
  );

  const bridgeAt = useCallback(
    (p: { x: number; y: number }) => {
      for (const e of graph.edges) {
        if (!bridges[e.id]) continue;
        const A = puzzle.islands[e.a];
        const B = puzzle.islands[e.b];
        if (e.horizontal) {
          if (Math.abs(p.y - px(A.y)) < 22 && p.x > px(A.x) + R * 0.6 && p.x < px(B.x) - R * 0.6) return e.id;
        } else if (Math.abs(p.x - px(A.x)) < 22 && p.y > px(A.y) + R * 0.5 && p.y < px(B.y) - R * 0.5) {
          return e.id;
        }
      }
      return null;
    },
    [graph.edges, bridges, puzzle.islands],
  );

  const check = useCallback(
    (a: number, b: number): Check => {
      const A = puzzle.islands[a];
      const B = puzzle.islands[b];
      if (A.x !== B.x && A.y !== B.y) return { ok: false, message: 'Bridges run in straight lines, horizontally or vertically.' };
      const edge = edgeBetween(graph, a, b);
      if (edge === undefined) return { ok: false, message: 'Another island is in the way.' };
      const count = bridges[edge];
      if (count === 0 && isCrossBlocked(graph, bridges, edge)) return { ok: false, message: "Bridges can't cross each other." };
      return { ok: true, edge, next: (count + 1) % 3 };
    },
    [puzzle.islands, graph, bridges],
  );

  const connect = useCallback(
    (a: number, b: number) => {
      const c = check(a, b);
      if (c.ok) onSetEdge(c.edge, c.next);
      else {
        setFlash({ a, b, key: Date.now() });
        onInvalid(c.message);
      }
    },
    [check, onSetEdge, onInvalid],
  );

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (locked || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = toSvg(e);
    setPointer(p);
    const isl = islandAt(p);
    if (isl !== null) {
      if (selected !== null && selected !== isl) {
        connect(selected, isl);
        setSelected(null);
        return;
      }
      svgRef.current?.setPointerCapture(e.pointerId);
      setDrag({ from: isl, pointerId: e.pointerId, sx: p.x, sy: p.y, moved: false });
      if (selected !== isl) {
        setSelected(isl);
        onSelect();
      }
      return;
    }
    const br = bridgeAt(p);
    if (br !== null) onSetEdge(br, (bridges[br] + 1) % 3);
    setSelected(null);
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (locked) return;
    const p = toSvg(e);
    setPointer(p);
    setHover(islandAt(p));
    if (drag && !drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 18) {
      setDrag({ ...drag, moved: true });
    }
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const p = toSvg(e);
    const target = islandAt(p);
    if (drag.moved) {
      if (target !== null && target !== drag.from) connect(drag.from, target);
      setSelected(null);
    } else if (target === drag.from && selected === drag.from && wasSelectedBefore.current) {
      // A second tap on the selected island deselects it.
      setSelected(null);
    }
    setDrag(null);
    if (e.pointerType !== 'mouse') setHover(null);
  };

  // Track whether the island was already selected before this press began.
  const wasSelectedBefore = useRef(false);
  const onPointerDownCapture = (e: ReactPointerEvent<SVGSVGElement>) => {
    const isl = islandAt(toSvg(e));
    wasSelectedBefore.current = isl !== null && isl === selected;
  };

  // ----- derived render data -----

  const preview = useMemo(() => {
    if (selected === null) return null;
    const target = hover !== null && hover !== selected ? hover : null;
    if (target === null) return null;
    return { a: selected, b: target, check: check(selected, target) };
  }, [selected, hover, check]);

  const guides = useMemo(() => {
    if (selected === null) return [];
    return graph.incident[selected].filter((e) => bridges[e] > 0 || !isCrossBlocked(graph, bridges, e));
  }, [selected, graph, bridges]);

  const celebrateDelays = useMemo(() => {
    if (!celebrate) return null;
    const depth = puzzle.islands.map(() => -1);
    depth[0] = 0;
    const queue = [0];
    while (queue.length) {
      const i = queue.shift()!;
      for (const e of graph.incident[i]) {
        if (!bridges[e]) continue;
        const ed = graph.edges[e];
        const j = ed.a === i ? ed.b : ed.a;
        if (depth[j] < 0) {
          depth[j] = depth[i] + 1;
          queue.push(j);
        }
      }
    }
    return depth.map((d) => Math.max(0, d) * 110);
  }, [celebrate, puzzle.islands, graph, bridges]);

  const islandState = (i: number): IslandState => {
    if (flash && flash.b === i) return 'invalid';
    if (selected === i) return 'selected';
    if (over[i]) return 'over';
    if (satisfied[i]) return 'satisfied';
    if (preview && preview.b === i && preview.check.ok) return 'target';
    return 'idle';
  };

  const center = (i: number) => ({ x: px(puzzle.islands[i].x), y: px(puzzle.islands[i].y) });

  const gridDots = useMemo(() => {
    const occupied = new Set(puzzle.islands.map((i) => i.y * 1024 + i.x));
    const dots: { x: number; y: number }[] = [];
    for (let y = 0; y < puzzle.height; y++)
      for (let x = 0; x < puzzle.width; x++) if (!occupied.has(y * 1024 + x)) dots.push({ x: px(x), y: px(y) });
    return dots;
  }, [puzzle]);

  const sparkles = useMemo(() => {
    const rnd = mulberry32(seedBase);
    return Array.from({ length: 10 }, () => ({ x: rnd() * W, y: rnd() * H, d: rnd() * 4 }));
  }, [seedBase, W, H]);

  const hintEdge = hint ? graph.edges[hint.edge] : null;

  return (
    <svg
      ref={svgRef}
      className={`board ${celebrate ? 'is-celebrating' : ''} ${selected !== null ? 'has-selection' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHover(null);
      }}
      role="application"
      aria-label="Puzzle board"
    >
      <BoardDefs />

      {gridDots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="2.6" className="grid-dot" />
      ))}

      {celebrate &&
        sparkles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="3" className="sparkle" style={{ animationDelay: `${s.d * 0.3}s` }} />
        ))}

      {puzzle.islands.map((isl) => (
        <IslandBase key={isl.id} cx={px(isl.x)} cy={px(isl.y)} seed={seedBase + isl.id * 101} state={islandState(isl.id)} />
      ))}

      {/* Guides to every island the selection can reach. */}
      {guides.map((e) => {
        const ed = graph.edges[e];
        const a = center(ed.a);
        const b = center(ed.b);
        return <line key={`g${e}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="guide" />;
      })}

      {ghosts.map((gh) => {
        const ed = graph.edges[gh.edge];
        const a = center(ed.a);
        const b = center(ed.b);
        return <BridgeShape key={`x${gh.key}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} horizontal={ed.horizontal} count={gh.count} className="leaving" />;
      })}

      {graph.edges.map((ed) => {
        const c = bridges[ed.id];
        if (!c) return null;
        const a = center(ed.a);
        const b = center(ed.b);
        const removing = preview?.check.ok && preview.check.edge === ed.id && preview.check.next === 0;
        return (
          <BridgeShape
            key={`b${ed.id}-${c}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            horizontal={ed.horizontal}
            count={c}
            className={`enter ${removing ? 'will-remove' : ''}`}
          />
        );
      })}

      {preview && preview.check.ok && preview.check.next > 0 && (() => {
        const ed = graph.edges[preview.check.edge];
        const a = center(ed.a);
        const b = center(ed.b);
        return <BridgeShape x1={a.x} y1={a.y} x2={b.x} y2={b.y} horizontal={ed.horizontal} count={preview.check.next} className="preview" />;
      })()}

      {hintEdge && (() => {
        const a = center(hintEdge.a);
        const b = center(hintEdge.b);
        return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`hint-line ${hint?.kind}`} />;
      })()}

      {preview && !preview.check.ok && (() => {
        const a = center(preview.a);
        const b = center(preview.b);
        return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="invalid-line soft" />;
      })()}

      {flash && (() => {
        const a = center(flash.a);
        const b = center(flash.b);
        return <line key={flash.key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="invalid-line flash" />;
      })()}

      {puzzle.islands.map((isl) => (
        <IslandTop
          key={isl.id}
          id={isl.id}
          cx={px(isl.x)}
          cy={px(isl.y)}
          n={isl.n}
          seed={seedBase + isl.id * 101}
          state={islandState(isl.id)}
          hinted={!!hint && (hintEdge?.a === isl.id || hintEdge?.b === isl.id || hint.focus === isl.id)}
          celebrateDelay={celebrateDelays ? celebrateDelays[isl.id] : null}
        />
      ))}

      {drag?.moved && pointer && (preview === null || !preview.check.ok) && (() => {
        const a = center(drag.from);
        return (
          <g className="drag-line">
            <line x1={a.x} y1={a.y} x2={pointer.x} y2={pointer.y} />
            <circle cx={pointer.x} cy={pointer.y} r="7" />
          </g>
        );
      })()}
    </svg>
  );
}
