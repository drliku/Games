import { useEffect, useMemo, useRef, useState } from 'react';
import type { Sample } from '../hooks/useTypingEngine';

const H = 180;
const PAD = { top: 16, right: 12, bottom: 26, left: 36 };

function niceMax(v: number) {
  const step = v <= 40 ? 10 : v <= 100 ? 20 : 40;
  return Math.max(step * 2, Math.ceil((v * 1.1) / step) * step);
}

/** WPM and raw WPM per second, with error markers and a hover crosshair. */
export function WpmChart({ samples }: { samples: Sample[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    const maxY = niceMax(Math.max(10, ...samples.map((s) => Math.max(s.wpm, s.raw))));
    const n = samples.length;
    const iw = Math.max(1, width - PAD.left - PAD.right);
    const ih = H - PAD.top - PAD.bottom;
    const x = (t: number) => PAD.left + (n <= 1 ? iw / 2 : ((t - 1) / (n - 1)) * iw);
    const y = (v: number) => PAD.top + ih - (v / maxY) * ih;
    const path = (key: 'wpm' | 'raw') =>
      samples.map((s, i) => `${i ? 'L' : 'M'}${x(s.t).toFixed(1)},${y(s[key]).toFixed(1)}`).join('');
    const ticks = [0, maxY / 2, maxY];
    const xTicks = n <= 1 ? samples.map((s) => s.t) : Array.from(new Set([1, Math.round((n + 1) / 2), n]));
    return { x, y, wpmPath: path('wpm'), rawPath: path('raw'), ticks, xTicks, iw };
  }, [samples, width]);

  if (samples.length < 2) return null;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left - PAD.left;
    const i = Math.round((px / geo.iw) * (samples.length - 1));
    setHover(Math.min(samples.length - 1, Math.max(0, i)));
  };

  const h = hover !== null ? samples[hover] : null;

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="mb-2 flex items-center gap-4 text-xs text-sub">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-accent" /> wpm
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded border-t-2 border-dashed border-sub" /> raw
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-err" /> errors
        </span>
      </div>
      <svg
        width={width}
        height={H}
        className="block touch-none select-none overflow-visible"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Words per minute over ${samples.length} seconds`}
      >
        {geo.ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={geo.y(t)} y2={geo.y(t)} stroke="var(--border)" strokeWidth={1} />
            <text x={PAD.left - 8} y={geo.y(t)} dy="0.32em" textAnchor="end" className="fill-[var(--text-muted)] font-mono text-[10px]">
              {Math.round(t)}
            </text>
          </g>
        ))}
        {geo.xTicks.map((t) => (
          <text key={t} x={geo.x(t)} y={H - 6} textAnchor="middle" className="fill-[var(--text-muted)] font-mono text-[10px]">
            {t}s
          </text>
        ))}
        <path d={geo.rawPath} fill="none" stroke="var(--text-sub)" strokeOpacity={0.6} strokeWidth={2} strokeDasharray="4 4" strokeLinejoin="round" />
        <path d={geo.wpmPath} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {samples.map((s) =>
          s.errors > 0 ? (
            <circle key={s.t} cx={geo.x(s.t)} cy={PAD.top - 4} r={Math.min(5, 2.5 + s.errors * 0.6)} fill="var(--error)" stroke="var(--bg)" strokeWidth={2} />
          ) : null,
        )}
        {h && (
          <g pointerEvents="none">
            <line x1={geo.x(h.t)} x2={geo.x(h.t)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--text-muted)" strokeWidth={1} />
            <circle cx={geo.x(h.t)} cy={geo.y(h.wpm)} r={5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={2} />
          </g>
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-8 z-10 rounded-lg bg-surface-2 px-3 py-2 text-xs shadow-xl ring-1 ring-line"
          style={{
            left: Math.min(Math.max(geo.x(h.t) + 12, 0), width - 120),
          }}
        >
          <div className="mb-1 font-medium text-ink">{h.t}s</div>
          <div className="flex justify-between gap-4 text-sub">
            wpm <span className="font-mono text-ink">{Math.round(h.wpm)}</span>
          </div>
          <div className="flex justify-between gap-4 text-sub">
            raw <span className="font-mono text-ink">{Math.round(h.raw)}</span>
          </div>
          <div className="flex justify-between gap-4 text-sub">
            errors <span className="font-mono text-ink">{h.errors}</span>
          </div>
        </div>
      )}
    </div>
  );
}
