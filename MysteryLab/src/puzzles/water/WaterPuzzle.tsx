import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_H, BOARD_W, PuzzleProps } from '../../core/types';
import { WaterLevel } from '../../levels/water';
import { audio } from '../../core/audio';
import { DIRS, E, Grid, N, S, Tile, W, diffTiles, flow, openings, parseGrid, rotateBits } from './engine';

const STEP: Record<number, [number, number]> = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [W]: [0, -1] };

const T = 80; // tile size
const ARM: Record<number, [number, number]> = { [N]: [0, -T / 2], [E]: [T / 2, 0], [S]: [0, T / 2], [W]: [-T / 2, 0] };

/** Pipe arms drawn in the tile's own (unrotated) frame; the group is rotated. */
function baseOpenings(t: Tile) { return openings({ ...t, r: 0 }); }

export default function WaterPuzzle({ level, onMove, onSolved, onStatus, hintToken, locked }: PuzzleProps<WaterLevel>) {
  const d = level.data;
  const x0 = (BOARD_W - d.cols * T) / 2;
  const y0 = (BOARD_H - d.rows * T) / 2;
  const [grid, setGrid] = useState<Grid>(() => parseGrid(d.grid));
  // cumulative turns per tile so rotation always animates clockwise
  const [turns, setTurns] = useState<number[][]>(() => parseGrid(d.grid).map((row) => row.map((t) => t?.r ?? 0)));
  const f = useMemo(() => flow(d, grid), [d, grid]);
  const [hint, setHint] = useState<[number, number] | null>(null);
  const [filling, setFilling] = useState(false);
  const solvedRef = useRef(false);
  const prevWet = useRef<Set<string>>(new Set());
  const wetDelay = useRef<Map<string, number>>(new Map());

  // stagger newly-wet tiles so the water visibly travels along the pipes
  const wetNow = new Set<string>();
  f.dist.forEach((row, r) => row.forEach((v, c) => { if (v >= 0) wetNow.add(`${r},${c}`); }));
  const newWet = [...wetNow].filter((k) => !prevWet.current.has(k));
  if (newWet.length) {
    const minD = Math.min(...newWet.map((k) => { const [r, c] = k.split(',').map(Number); return f.dist[r][c]; }));
    newWet.forEach((k) => { const [r, c] = k.split(',').map(Number); wetDelay.current.set(k, (f.dist[r][c] - minD) * 110); });
  }
  [...wetDelay.current.keys()].forEach((k) => { if (!wetNow.has(k)) wetDelay.current.delete(k); });
  useEffect(() => { prevWet.current = wetNow; }); // eslint-disable-line react-hooks/exhaustive-deps

  const maxDelay = Math.max(0, ...[...wetDelay.current.values()]);
  useEffect(() => {
    if (!f.solved || solvedRef.current) return;
    solvedRef.current = true;
    const t1 = window.setTimeout(() => { setFilling(true); audio.play('water'); }, maxDelay + 250);
    const t2 = window.setTimeout(() => onSolved(), maxDelay + 1900);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [f.solved]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!hintToken) return;
    const sol = parseGrid(d.solution);
    const diffs = diffTiles(grid, sol);
    if (!diffs.length) { setHint(null); return; }
    // point at the differing tile closest to the tap along the solved route
    const sf = flow(d, sol);
    diffs.sort((a, b) => (sf.dist[a[0]][a[1]] < 0 ? 999 : sf.dist[a[0]][a[1]]) - (sf.dist[b[0]][b[1]] < 0 ? 999 : sf.dist[b[0]][b[1]]));
    setHint(diffs[0]);
  }, [hintToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const tapTile = (r: number, c: number) => {
    if (locked || solvedRef.current) return;
    const t = grid[r][c];
    if (!t || t.k === 'R') return;
    if (t.fixed && t.k !== 'V') { audio.play('fail'); return; }
    const g = grid.map((row) => row.slice());
    if (t.k === 'V') { g[r][c] = { ...t, open: !t.open }; audio.play('toggle'); }
    else {
      g[r][c] = { ...t, r: (t.r + 1) % 4 };
      setTurns((tt) => { const n = tt.map((row) => row.slice()); n[r][c] += 1; return n; });
      audio.play('rotate');
    }
    setGrid(g);
    if (hint && hint[0] === r && hint[1] === c) setHint(null);
    onMove(`t${r},${c}`);
  };

  const leakCount = f.dist[d.source][0] >= 0 ? f.leaks.length : 0;
  useEffect(() => {
    if (f.solved) onStatus({ tone: 'good', text: 'No leaks. The tank is filling!' });
    else if (f.sourceBlocked) onStatus({ tone: 'bad', text: 'The first pipe doesn’t face the tap.' });
    else if (leakCount) onStatus({ tone: 'bad', text: `Water is spilling from ${leakCount} open ${leakCount === 1 ? 'end' : 'ends'}.` });
    else onStatus(null);
  }, [leakCount, f.solved, f.sourceBlocked]); // eslint-disable-line react-hooks/exhaustive-deps

  const leakSet = new Set(f.leaks.map((l) => `${l.r},${l.c},${l.dir}`));
  const tankX = x0 + d.cols * T + 14, tankY = y0 + d.target * T - 20;

  return (
    <svg className="board board-water" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} role="application" aria-label="Water Works board">
      <defs>
        <pattern id="wtile" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="var(--water-bg)" />
          <path d="M0 10 Q5 6 10 10 T20 10" fill="none" stroke="var(--water-bg-wave)" strokeWidth="1.2" />
        </pattern>
        <linearGradient id="tankWater" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--water-light)" />
          <stop offset="1" stopColor="var(--water)" />
        </linearGradient>
        <clipPath id="tankClip"><rect x={tankX + 6} y={tankY + 8} width="56" height="104" rx="8" /></clipPath>
      </defs>
      <rect width={BOARD_W} height={BOARD_H} fill="url(#wtile)" />
      <rect x={x0 - 10} y={y0 - 10} width={d.cols * T + 20} height={d.rows * T + 20} rx="18" fill="var(--water-plate-shadow)" transform="translate(0 6)" />
      <rect x={x0 - 10} y={y0 - 10} width={d.cols * T + 20} height={d.rows * T + 20} rx="18" fill="var(--water-plate)" />

      {grid.map((row, r) => row.map((t, c) => {
        const cx = x0 + c * T + T / 2, cy = y0 + r * T + T / 2;
        const key = `${r},${c}`;
        const wet = f.dist[r][c] >= 0;
        const isHint = hint && hint[0] === r && hint[1] === c;
        const cell = <rect x={-T / 2 + 4} y={-T / 2 + 4} width={T - 8} height={T - 8} rx="12" fill="var(--water-cell)" />;
        if (!t) return <g key={key} transform={`translate(${cx} ${cy})`}>{cell}</g>;
        if (t.k === 'R') return (
          <g key={key} transform={`translate(${cx} ${cy})`}>
            {cell}
            <path d="M-24 14 Q-26 -8 -8 -18 Q10 -26 22 -8 Q30 8 18 18 Q0 26 -24 14Z" fill="var(--rock)" stroke="var(--rock-edge)" strokeWidth="2.5" />
            <path d="M-12 -8 Q-2 -14 8 -10" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
        const bo = baseOpenings(t);
        const arms = DIRS.filter((dd) => bo & dd);
        const rotDeg = (t.k === 'V' ? t.r : turns[r][c]) * 90;
        const delay = wetDelay.current.get(key) ?? 0;
        const passes = t.k !== 'V' || t.open;
        const interactive = !t.fixed || t.k === 'V';
        return (
          <g key={key} transform={`translate(${cx} ${cy})`} className={`pipe-tile${interactive ? ' interactive' : ''}${t.fixed && t.k !== 'V' ? ' fixed' : ''}`}
            onClick={() => tapTile(r, c)} data-testid={`tile-${r}-${c}`} role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : -1} aria-label={t.k === 'V' ? `Valve, ${t.open ? 'open' : 'closed'}` : interactive ? 'Pipe, tap to turn' : 'Fixed pipe'}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapTile(r, c); } }}>
            {cell}
            {isHint && <rect x={-T / 2 + 2} y={-T / 2 + 2} width={T - 4} height={T - 4} rx="14" fill="none" stroke="var(--sun)" strokeWidth="4" strokeDasharray="8 6" className="hint-ghost" />}
            <g className="pipe-spin" style={{ transform: `rotate(${rotDeg}deg)` }}>
              {arms.map((a) => <line key={`o${a}`} x1="0" y1="0" x2={ARM[a][0]} y2={ARM[a][1]} stroke="var(--pipe-edge)" strokeWidth="26" />)}
              <circle r="13" fill="var(--pipe-edge)" />
              {arms.map((a) => <line key={`p${a}`} x1="0" y1="0" x2={ARM[a][0] * 0.97} y2={ARM[a][1] * 0.97} stroke={t.fixed && t.k !== 'V' ? 'var(--pipe-fixed)' : 'var(--pipe)'} strokeWidth="19" />)}
              <circle r="9.5" fill={t.fixed && t.k !== 'V' ? 'var(--pipe-fixed)' : 'var(--pipe)'} />
              {arms.map((a) => <rect key={`f${a}`} x={ARM[a][0] * 0.82 - (a === N || a === S ? 16 : 3.5)} y={ARM[a][1] * 0.82 - (a === N || a === S ? 3.5 : 16)} width={a === N || a === S ? 32 : 7} height={a === N || a === S ? 7 : 32} rx="2.5" fill="var(--pipe-edge)" />)}
              {wet && arms.map((a) => {
                if (!passes) { // closed valve: water only fills the side that faces wet pipe
                  const wd = rotateBits(a, t.r);
                  const [dr, dc] = STEP[wd];
                  const isInlet = r === d.source && c === 0 && wd === W;
                  const nb = f.dist[r + dr]?.[c + dc] ?? -1;
                  if (!isInlet && !(nb >= 0 && nb < f.dist[r][c])) return null;
                }
                return <line key={`w${a}`} x1="0" y1="0" x2={ARM[a][0]} y2={ARM[a][1]} stroke="var(--water)" strokeWidth="10" className="water-in" style={{ animationDelay: `${delay}ms` }} />;
              })}
              {wet && <circle r="5" fill="var(--water)" className="water-in" style={{ animationDelay: `${delay}ms` }} />}
              {wet && passes && arms.map((a) => <line key={`s${a}`} x1="0" y1="0" x2={ARM[a][0]} y2={ARM[a][1]} stroke="var(--water-light)" strokeWidth="3" strokeDasharray="4 10" className="water-flow" style={{ animationDelay: `${delay}ms` }} />)}
              {t.k === 'V' && (
                <g className={`valve ${t.open ? 'open' : 'closed'}`}>
                  <circle r="17" fill={t.open ? 'var(--leaf)' : 'var(--danger)'} stroke="var(--pipe-edge)" strokeWidth="3" />
                  <g className="valve-wheel" style={{ transform: `rotate(${t.open ? 0 : 90}deg)` }}>
                    <line x1="0" y1="-12" x2="0" y2="12" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              )}
            </g>
            {t.fixed && t.k !== 'V' && <circle r="5" fill="var(--pipe-edge)" />}
            {DIRS.map((dir) => leakSet.has(`${r},${c},${dir}`) ? (
              <g key={`l${dir}`} transform={`translate(${ARM[dir][0] * 1.0} ${ARM[dir][1] * 1.0})`} className="leak">
                {[0, 1, 2].map((k) => <circle key={k} r="4.5" fill="var(--water)" className={`drop drop${k}`} style={{ ['--dx' as string]: `${(dir === E ? 1 : dir === W ? -1 : 0) * 18 + (k - 1) * 8}px`, ['--dy' as string]: `${(dir === S ? 1 : dir === N ? -1 : 0) * 18 + (k - 1) * 6}px` }} />)}
              </g>
            ) : null)}
          </g>
        );
      }))}

      {/* tap / source */}
      <g transform={`translate(${x0 - 8} ${y0 + d.source * T + T / 2})`}>
        <rect x="-70" y="-15" width="70" height="30" rx="6" fill="var(--pipe-edge)" />
        <rect x="-70" y="-10" width="70" height="20" fill="var(--pipe)" />
        <rect x="-70" y="-5" width="70" height="10" fill="var(--water)" className="source-water" />
        <circle cx="-56" cy="-30" r="16" fill="var(--sky)" stroke="var(--pipe-edge)" strokeWidth="3" />
        <path d="M-56 -40 v20 M-66 -30 h20" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="-60" y="-16" width="8" height="10" fill="var(--pipe-edge)" />
      </g>

      {/* tank */}
      <g>
        <rect x={x0 + d.cols * T} y={y0 + d.target * T + T / 2 - 10} width="20" height="20" fill="var(--pipe)" stroke="var(--pipe-edge)" strokeWidth="3" />
        <rect x={tankX} y={tankY} width="68" height="120" rx="12" fill="var(--tank-glass)" stroke="var(--pipe-edge)" strokeWidth="3" />
        <g clipPath="url(#tankClip)">
          <rect x={tankX + 6} y={tankY + 8} width="56" height="104" fill="url(#tankWater)" className={filling ? 'tank-fill filling' : 'tank-fill'} style={{ transformOrigin: `${tankX + 34}px ${tankY + 112}px` }} />
        </g>
        <path d={`M${tankX + 12} ${tankY + 18} v80`} stroke="rgba(255,255,255,.6)" strokeWidth="4" strokeLinecap="round" />
        {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={tankX + 50} x2={tankX + 62} y1={tankY + 8 + 104 * k} y2={tankY + 8 + 104 * k} stroke="var(--pipe-edge)" strokeWidth="2" />)}
        <text x={tankX + 34} y={tankY + 140} textAnchor="middle" className="board-label">TANK</text>
      </g>

    </svg>
  );
}
