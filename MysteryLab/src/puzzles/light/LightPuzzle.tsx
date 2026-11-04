import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_H, BOARD_W, PuzzleProps } from '../../core/types';
import { LightLevel } from '../../levels/light';
import { boardPoint } from '../../core/board';
import { audio } from '../../core/audio';
import { MIRROR_LEN, MIRROR_STEPS, STEP_DEG, solve, trace } from './engine';

export default function LightPuzzle({ level, onMove, onSolved, hintToken, locked }: PuzzleProps<LightLevel>) {
  const d = level.data;
  // `turns` keeps counting past 8 so the rotate animation always spins the short way round
  const [turns, setTurns] = useState<number[]>(() => d.mirrors.map((m) => m.step));
  const steps = turns.map((t) => ((t % MIRROR_STEPS) + MIRROR_STEPS) % MIRROR_STEPS);
  const result = useMemo(() => trace(d, steps), [d, steps.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ i: number; moved: boolean; startTurn: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const solvedRef = useRef(false);

  useEffect(() => {
    if (result.hitTarget && !solvedRef.current) { solvedRef.current = true; onSolved(); }
  }, [result.hitTarget, onSolved]);

  const turnsRef = useRef(turns);
  turnsRef.current = turns;
  const [hint, setHint] = useState<{ i: number; step: number } | null>(null);
  useEffect(() => {
    if (!hintToken) return;
    const cur = turnsRef.current.map((t) => ((t % MIRROR_STEPS) + MIRROR_STEPS) % MIRROR_STEPS);
    // exhaustive search is instant for a few mirrors; bigger levels use the stored solution
    const movable = d.mirrors.filter((m) => !m.fixed).length;
    const sol = movable <= 4 || !d.solution ? solve(d, cur) : d.solution;
    if (!sol) return;
    const i = sol.findIndex((s, k) => s !== cur[k]);
    setHint(i < 0 ? null : { i, step: sol[i] });
  }, [hintToken, d]);

  const setMirror = (i: number, turn: number) => {
    turnsRef.current = turnsRef.current.map((t, k) => (k === i ? turn : t));
    setTurns(turnsRef.current);
    setHint((h) => (h && h.i === i && ((turn % MIRROR_STEPS) + MIRROR_STEPS) % MIRROR_STEPS === h.step ? null : h));
  };

  const onDown = (i: number) => (e: React.PointerEvent) => {
    if (locked || d.mirrors[i].fixed) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { i, moved: false, startTurn: turnsRef.current[i] };
    setActive(i);
  };
  const onMoveP = (e: React.PointerEvent) => {
    const g = drag.current; if (!g) return;
    const m = d.mirrors[g.i];
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    const dx = p.x - m.x, dy = p.y - m.y;
    if (!g.moved && Math.hypot(dx, dy) < 18) return;
    g.moved = true;
    // the mirror follows the pointer; snap to the nearest 22.5°
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    deg = ((deg % 180) + 180) % 180;
    const target = Math.round(deg / STEP_DEG) % MIRROR_STEPS;
    const cur = turnsRef.current[g.i];
    const curMod = ((cur % MIRROR_STEPS) + MIRROR_STEPS) % MIRROR_STEPS;
    let delta = target - curMod;
    if (delta > MIRROR_STEPS / 2) delta -= MIRROR_STEPS;
    if (delta < -MIRROR_STEPS / 2) delta += MIRROR_STEPS;
    if (delta !== 0) { audio.play('rotate'); setMirror(g.i, cur + delta); }
  };
  const onUp = () => {
    const g = drag.current; if (!g) return;
    drag.current = null; setActive(null);
    if (!g.moved) { audio.play('rotate'); setMirror(g.i, turnsRef.current[g.i] + 1); onMove(`m${g.i}`); }
    else if (turnsRef.current[g.i] !== g.startTurn) onMove(`m${g.i}`);
  };
  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    if (locked || d.mirrors[i].fixed) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); audio.play('rotate'); setMirror(i, turnsRef.current[i] + 1); onMove(`m${i}`); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); audio.play('rotate'); setMirror(i, turnsRef.current[i] - 1); onMove(`m${i}`); }
  };

  const pts = result.points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const lit = result.hitTarget;

  return (
    <svg ref={svgRef} className="board board-light" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
      onPointerMove={onMoveP} onPointerUp={onUp} onPointerCancel={onUp} role="application" aria-label="Light Lab board">
      <defs>
        <pattern id="lgrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.6" fill="var(--light-dot)" />
        </pattern>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="crystalGlow">
          <stop offset="0" stopColor="var(--sun)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mirrorFace" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#cfe6ff" />
          <stop offset="1" stopColor="#8fb2d8" />
        </linearGradient>
      </defs>
      <rect width={BOARD_W} height={BOARD_H} fill="var(--light-board)" />
      <rect width={BOARD_W} height={BOARD_H} fill="url(#lgrid)" />

      {d.walls.map((w, i) => (
        <g key={i}>
          <rect x={w.x + 4} y={w.y + 8} width={w.w} height={w.h} rx="8" fill="var(--light-wall-shadow)" />
          <rect x={w.x} y={w.y} width={w.w} height={w.h} rx="8" fill="var(--light-wall)" />
          <rect x={w.x + 4} y={w.y + 4} width={w.w - 8} height={Math.min(10, w.h - 8)} rx="4" fill="var(--light-wall-top)" />
        </g>
      ))}

      {/* target crystal */}
      <g transform={`translate(${d.target.x} ${d.target.y})`} className={lit ? 'crystal lit' : 'crystal'}>
        {lit && <circle r="70" fill="url(#crystalGlow)" className="crystal-halo" />}
        <ellipse cx="3" cy="26" rx="22" ry="6" fill="rgba(0,0,0,.25)" />
        <path d="M0 -26 L20 -6 L0 24 L-20 -6 Z" fill={lit ? 'var(--sun)' : 'var(--light-crystal)'} stroke="var(--light-crystal-edge)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M0 -26 L8 -6 L0 24 M-20 -6 L20 -6" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
      </g>

      {/* beam */}
      <polyline points={pts} fill="none" stroke="var(--beam-glow)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" filter="url(#glow)" />
      <polyline points={pts} fill="none" stroke="var(--beam)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 16" className="beam-flow" />

      {/* emitter */}
      <g transform={`translate(${d.emitter.x} ${d.emitter.y}) rotate(${d.emitter.angle})`}>
        <rect x="-44" y="-18" width="52" height="36" rx="10" fill="var(--light-emitter)" />
        <rect x="-44" y="-18" width="52" height="12" rx="6" fill="rgba(255,255,255,.18)" />
        <rect x="6" y="-8" width="12" height="16" rx="3" fill="var(--light-emitter-tip)" />
        <circle cx="-26" cy="0" r="5" fill="var(--beam)" className="emitter-led" />
      </g>

      {/* hint ghost */}
      {hint && (() => {
        const m = d.mirrors[hint.i];
        const a = hint.step * STEP_DEG;
        return (
          <g transform={`translate(${m.x} ${m.y}) rotate(${a})`} className="hint-ghost" pointerEvents="none">
            <line x1={-MIRROR_LEN / 2} x2={MIRROR_LEN / 2} y1="0" y2="0" stroke="var(--sun)" strokeWidth="6" strokeDasharray="8 6" strokeLinecap="round" />
          </g>
        );
      })()}

      {/* mirrors */}
      {d.mirrors.map((m, i) => {
        const a = turns[i] * STEP_DEG;
        const isActive = active === i;
        return (
          <g key={i} transform={`translate(${m.x} ${m.y})`} className={`mirror${m.fixed ? ' fixed' : ''}${isActive ? ' active' : ''}${result.mirrorHits.includes(i) ? ' hit' : ''}`}
            tabIndex={m.fixed ? -1 : 0} role="button" aria-label={m.fixed ? 'Fixed mirror' : `Mirror ${i + 1}, tap to rotate`}
            onPointerDown={onDown(i)} onKeyDown={onKey(i)} data-testid={`mirror-${i}`}>
            <ellipse cx="4" cy="10" rx="30" ry="9" fill="rgba(0,0,0,.28)" />
            <circle r="40" fill="transparent" className="hit-area" />
            {!m.fixed && <circle r="34" className="mirror-ring" fill="none" strokeWidth="2" strokeDasharray="3 7" />}
            <g className="mirror-spin" style={{ transform: `rotate(${a}deg)` }}>
              <rect x={-MIRROR_LEN / 2} y="-6" width={MIRROR_LEN} height="12" rx="6" fill={m.fixed ? 'var(--light-fixed)' : 'url(#mirrorFace)'} stroke="var(--light-mirror-edge)" strokeWidth="2" />
              <line x1={-MIRROR_LEN / 2 + 8} x2={MIRROR_LEN / 2 - 8} y1="-2" y2="-2" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
            </g>
            <circle r="7" fill={m.fixed ? 'var(--light-fixed-pin)' : 'var(--light-pin)'} stroke="var(--light-mirror-edge)" strokeWidth="2" />
            {m.fixed && <path d="M-3 -3 L3 3 M3 -3 L-3 3" stroke="var(--light-mirror-edge)" strokeWidth="1.6" />}
          </g>
        );
      })}
    </svg>
  );
}
