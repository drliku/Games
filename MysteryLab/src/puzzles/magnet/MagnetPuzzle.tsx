import { useEffect, useRef, useState } from 'react';
import { BOARD_H, BOARD_W, PuzzleProps, Vec } from '../../core/types';
import { MagnetLevel } from '../../levels/magnet';
import { boardPoint, dist } from '../../core/board';
import { audio } from '../../core/audio';
import {
  BALL_R, DT, FIELD, GOAL_R, MAGNET_R, MagnetState, RANGE, TRAY_X,
  allWalls, initBall, initMagnets, step, trayPos, validDrop,
} from './engine';

export default function MagnetPuzzle({ level, onMove, onSolved, onNotice, hintToken, locked }: PuzzleProps<MagnetLevel>) {
  const d = level.data;
  const walls = useRef(allWalls(d)).current;
  const ball = useRef(initBall(d));
  const mags = useRef<MagnetState[]>(initMagnets(d));
  const [, setFrame] = useState(0);
  const [falling, setFalling] = useState(false);
  const [won, setWon] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const [badDrop, setBadDrop] = useState(false);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ i: number; from: Vec; wasPlaced: boolean; off: Vec } | null>(null);
  const trail = useRef<Vec[]>([]);
  const state = useRef({ falling: false, won: false });

  // physics loop with a fixed timestep so the ball behaves the same on every screen
  useEffect(() => {
    let raf = 0; let last = performance.now(); let acc = 0; let n = 0;
    const loop = (now: number) => {
      acc += Math.min(0.1, (now - last) / 1000); last = now;
      while (acc >= DT) {
        acc -= DT;
        if (state.current.falling || state.current.won) break;
        const ev = step(d, walls, ball.current, mags.current);
        if (ev === 'goal') {
          state.current.won = true; setWon(true); audio.play('place'); onSolved();
        } else if (ev === 'pit') {
          state.current.falling = true; setFalling(true); audio.play('fail');
          onNotice('The ball dropped into a pit. It is back at the start.');
          window.setTimeout(() => {
            ball.current = initBall(d);
            mags.current = initMagnets(d);
            trail.current = [];
            state.current.falling = false; setFalling(false);
          }, 900);
        }
      }
      if (++n % 3 === 0) {
        const b = ball.current;
        if (Math.hypot(b.vx, b.vy) > 30) { trail.current.push({ x: b.x, y: b.y }); if (trail.current.length > 14) trail.current.shift(); }
        else if (trail.current.length) trail.current.shift();
      }
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [d, walls, onSolved, onNotice]);

  useEffect(() => {
    if (!hintToken) return;
    const b = ball.current;
    const sol = d.solution;
    let k = 0, best = Infinity;
    sol.forEach((p, i) => { const dd = dist(b, p); if (dd < best) { best = dd; k = i; } });
    if (best < 40) k = Math.min(k + 1, sol.length - 1);
    setHintIdx(k);
  }, [hintToken, d]);

  const onDown = (i: number) => (e: React.PointerEvent) => {
    if (locked || state.current.falling) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const m = mags.current[i];
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    drag.current = { i, from: { x: m.x, y: m.y }, wasPlaced: m.placed, off: { x: m.x - p.x, y: m.y - p.y } };
    m.held = true;
    setDragging(i);
    audio.play('pickup');
  };
  const onMoveP = (e: React.PointerEvent) => {
    const g = drag.current; if (!g) return;
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    const m = mags.current[g.i];
    m.x = Math.max(10, Math.min(BOARD_W - 10, p.x + g.off.x));
    m.y = Math.max(10, Math.min(BOARD_H - 10, p.y + g.off.y));
    setBadDrop(m.x < TRAY_X - 6 && !validDrop(d, m));
  };
  const onUp = () => {
    const g = drag.current; if (!g) return;
    drag.current = null; setDragging(null); setBadDrop(false);
    const m = mags.current[g.i];
    m.held = false;
    const moved = dist(m, g.from) > 8;
    if (m.x >= TRAY_X - 6) {           // back to the tray
      Object.assign(m, trayPos(g.i), { placed: false });
      if (g.wasPlaced) { audio.play('click'); onMove(); }
      return;
    }
    if (!validDrop(d, m)) {             // dropped on a wall: put it back
      Object.assign(m, g.from, { placed: g.wasPlaced });
      audio.play('fail');
      onNotice('Magnets can’t sit on a wall. Drop it on the open floor.');
      return;
    }
    m.placed = true;
    audio.play('place');
    if (moved || !g.wasPlaced) { onMove(); if (hintIdx !== null) setHintIdx(null); }
  };

  const b = ball.current;
  const hintPos = hintIdx !== null ? d.solution[hintIdx] : null;

  return (
    <svg ref={svgRef} className="board board-magnet" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
      onPointerMove={onMoveP} onPointerUp={onUp} onPointerCancel={onUp} role="application" aria-label="Magnetic Maze board">
      <defs>
        <pattern id="mtile" width="46" height="46" patternUnits="userSpaceOnUse">
          <rect width="46" height="46" fill="var(--mag-floor)" />
          <rect x="1" y="1" width="44" height="44" rx="6" fill="var(--mag-floor-tile)" />
        </pattern>
        <radialGradient id="steel" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#d5dde6" />
          <stop offset="1" stopColor="#6c7a8a" />
        </radialGradient>
        <radialGradient id="pit" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#0d1424" />
          <stop offset="0.7" stopColor="#1f2a3f" />
          <stop offset="1" stopColor="#47506a" />
        </radialGradient>
      </defs>
      <rect width={BOARD_W} height={BOARD_H} fill="var(--mag-bg)" />
      <rect x={FIELD.x} y={FIELD.y} width={FIELD.w} height={FIELD.h} fill="url(#mtile)" />

      {/* goal */}
      <g transform={`translate(${d.goal.x} ${d.goal.y})`}>
        <circle r={GOAL_R + 8} fill="var(--leaf)" opacity="0.18" className="goal-pulse" />
        <circle r={GOAL_R} fill="var(--mag-goal-fill)" stroke="var(--leaf)" strokeWidth="4" strokeDasharray="6 5" className="goal-ring" />
        <path d="M-7 0 L-2 6 L8 -6" fill="none" stroke="var(--leaf)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* pits */}
      {d.pits.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.r + 3} fill="var(--mag-pit-rim)" />
          <circle cx={p.x} cy={p.y} r={p.r} fill="url(#pit)" />
        </g>
      ))}

      {/* walls (2.5D: shadow block + top face) */}
      {walls.map((w, i) => (
        <rect key={`s${i}`} x={w.x + 3} y={w.y + 7} width={w.w} height={w.h} rx="6" fill="var(--mag-wall-shadow)" />
      ))}
      {walls.map((w, i) => (
        <g key={`w${i}`}>
          <rect x={w.x} y={w.y} width={w.w} height={w.h} rx="6" fill="var(--mag-wall)" />
          <rect x={w.x + 3} y={w.y + 3} width={Math.max(0, w.w - 6)} height={Math.max(0, Math.min(8, w.h - 6))} rx="3" fill="var(--mag-wall-top)" />
        </g>
      ))}

      {/* start pad */}
      <circle cx={d.start.x} cy={d.start.y} r="20" fill="none" stroke="var(--mag-start)" strokeWidth="2" strokeDasharray="3 5" />

      {/* range rings of active magnets */}
      {mags.current.map((m, i) => m.placed && !m.held ? (
        <circle key={`r${i}`} cx={m.x} cy={m.y} r={RANGE} fill="var(--coral)" fillOpacity="0.05" stroke="var(--coral)" strokeOpacity="0.35" strokeDasharray="4 10" className="field-ring" />
      ) : null)}
      {dragging !== null && (
        <circle cx={mags.current[dragging].x} cy={mags.current[dragging].y} r={RANGE} fill="none"
          stroke={badDrop ? 'var(--danger)' : 'var(--coral)'} strokeOpacity="0.5" strokeDasharray="4 8" pointerEvents="none" />
      )}

      {/* tray */}
      <rect x={TRAY_X} y="0" width={BOARD_W - TRAY_X} height={BOARD_H} fill="var(--mag-tray)" />
      <text x={(TRAY_X + BOARD_W) / 2} y="44" textAnchor="middle" className="tray-label">MAGNETS</text>
      {Array.from({ length: d.magnets }, (_, i) => (
        <circle key={i} cx={trayPos(i).x} cy={trayPos(i).y} r={MAGNET_R + 8} fill="var(--mag-tray-slot)" />
      ))}

      {/* hint ghost */}
      {hintPos && (
        <g transform={`translate(${hintPos.x} ${hintPos.y})`} className="hint-ghost" pointerEvents="none">
          <circle r={MAGNET_R + 6} fill="none" stroke="var(--sun)" strokeWidth="4" strokeDasharray="7 5" />
          <circle r="4" fill="var(--sun)" />
        </g>
      )}

      {/* trail + ball */}
      {trail.current.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={BALL_R * (0.3 + i / 30)} fill="var(--mag-trail)" opacity={(i + 1) / 30} />
      ))}
      <g transform={`translate(${b.x} ${b.y})`} className={falling ? 'ball falling' : won ? 'ball won' : 'ball'}>
        <ellipse cx="3" cy="8" rx={BALL_R} ry={BALL_R * 0.45} fill="rgba(0,0,0,.25)" />
        <circle r={BALL_R} fill="url(#steel)" stroke="#5b6878" strokeWidth="1.5" />
      </g>

      {/* magnets */}
      {mags.current.map((m, i) => (
        <g key={i} transform={`translate(${m.x} ${m.y})`} data-testid={`magnet-${i}`}
          className={`magnet${m.held ? ' held' : ''}${m.placed ? ' placed' : ''}`} onPointerDown={onDown(i)}
          role="button" aria-label={`Magnet ${i + 1}, drag onto the board`}>
          <circle r={MAGNET_R + 14} fill="transparent" />
          <ellipse cx="3" cy={m.held ? 22 : 14} rx="20" ry="7" fill="rgba(0,0,0,.22)" />
          <g className="magnet-body">
            <path d="M-17 10 L-17 -4 A17 17 0 0 1 17 -4 L17 10 L7 10 L7 -4 A7 7 0 0 0 -7 -4 L-7 10 Z" fill="var(--magnet-red)" stroke="var(--magnet-edge)" strokeWidth="2" strokeLinejoin="round" />
            <rect x="-17" y="6" width="10" height="9" rx="2" fill="#e7edf4" stroke="var(--magnet-edge)" strokeWidth="2" />
            <rect x="7" y="6" width="10" height="9" rx="2" fill="#e7edf4" stroke="var(--magnet-edge)" strokeWidth="2" />
            <path d="M-12 -12 A13 13 0 0 1 2 -16" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}
