import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { TileKind } from '../engine/circuit';
import { DX, DY, dirsOf, has, isCorner, isStraight, popcount, rotateDir, rotateMask } from '../engine/grid';

const MID: [number, number][] = [
  [50, 0],
  [100, 50],
  [50, 100],
  [0, 50],
];

/** SVG path for the arms of `base` restricted to `subset` (both in tile-local space). */
function armsPath(base: number, subset: number, lines = false): string {
  if (!subset) return '';
  if (!lines && isCorner(base)) {
    let [a, b] = dirsOf(base);
    if (b !== ((a + 1) & 3)) [a, b] = [b, a];
    return `M${MID[a].join(' ')}A50 50 0 0 0 ${MID[b].join(' ')}`;
  }
  return dirsOf(subset)
    .map((d) => `M50 50L${MID[d].join(' ')}`)
    .join('');
}

/** Straight leads from the tile edge toward the centre, stopping `r` short of it. */
function leadsPath(mask: number, r: number): string {
  return dirsOf(mask)
    .map((d) => `M${MID[d].join(' ')}L${50 + DX[d] * r} ${50 + DY[d] * r}`)
    .join('');
}

function WireLayers({ base, charged, live, lines = false }: { base: number; charged: number; live: number; lines?: boolean }) {
  const liveD = armsPath(base, live, lines);
  return (
    <>
      <path className="w-base" d={armsPath(base, base, lines)} />
      {charged ? <path className="w-charged" d={armsPath(base, charged, lines)} /> : null}
      {liveD && (
        <>
          <path className="w-glow" d={liveD} />
          <path className="w-live" d={liveD} />
          <path className="w-flow" d={liveD} />
        </>
      )}
    </>
  );
}

function LeadLayers({ mask, charged, live, r }: { mask: number; charged: number; live: number; r: number }) {
  return (
    <>
      <path className="w-base" d={leadsPath(mask, r)} />
      {charged ? <path className="w-charged" d={leadsPath(charged, r)} /> : null}
      {live ? (
        <>
          <path className="w-glow" d={leadsPath(live, r)} />
          <path className="w-live" d={leadsPath(live, r)} />
          <path className="w-flow" d={leadsPath(live, r)} />
        </>
      ) : null}
    </>
  );
}

const sign = (x: number, y: number, plus: boolean) =>
  plus ? `M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}` : `M${x - 4} ${y}H${x + 4}`;

export interface TileProps {
  cell: number;
  row: number;
  col: number;
  kind: TileKind;
  base: number;
  locked: boolean;
  plus: number;
  rot: number;
  closed: boolean;
  live: number;
  charged: number;
  lit: boolean;
  brightness: number;
  short: boolean;
  hinted: boolean;
  focused: boolean;
  celebrate: number | null;
  onTap: (cell: number, dir: 1 | -1) => void;
  onFocusCell: (cell: number) => void;
}

function describe(p: TileProps): string {
  const where = `row ${p.row + 1}, column ${p.col + 1}`;
  const m = rotateMask(p.base, p.rot);
  const facing = dirsOf(m)
    .map((d) => ['north', 'east', 'south', 'west'][d])
    .join(' and ');
  switch (p.kind) {
    case 'battery':
      return `Battery at ${where}, fixed`;
    case 'bulb':
      return `Bulb at ${where}, ${p.lit ? 'lit' : 'dark'}, connects ${facing}`;
    case 'switch':
      return `Switch at ${where}, ${p.closed ? 'closed' : 'open'}. Activate to flip.`;
    case 'wire': {
      const shape = popcount(m) === 4 ? 'Cross' : popcount(m) === 3 ? 'T-junction' : isStraight(m) ? 'Straight wire' : 'Corner wire';
      return `${shape} at ${where}, connects ${facing}${p.live ? ', carrying current' : ''}`;
    }
    default:
      return `Empty at ${where}`;
  }
}

function TileViewInner(p: TileProps) {
  const { kind, base, rot, live, charged } = p;
  const [pulse, setPulse] = useState(0);
  const wasLit = useRef(p.lit);
  useEffect(() => {
    if (p.lit && !wasLit.current) setPulse((x) => x + 1);
    wasLit.current = p.lit;
  }, [p.lit]);

  if (kind === 'empty') return <div className="tile tile-empty" aria-hidden="true" />;

  // Live/charged masks are in world space; the drawing rotates, so convert back.
  const liveL = rotateMask(live, -rot);
  const chargedL = rotateMask(charged, -rot) & ~liveL;
  const interactive = kind === 'switch' || !p.locked;

  const cls = [
    'tile',
    `tile-${kind}`,
    interactive ? 'tile-active' : 'tile-fixed',
    p.lit && 'is-lit',
    live && 'is-live',
    p.short && 'is-short',
    p.hinted && 'is-hinted',
    p.celebrate !== null && 'celebrate',
  ]
    .filter(Boolean)
    .join(' ');

  const style = {
    '--b': p.brightness.toFixed(3),
    '--delay': `${p.celebrate ?? 0}ms`,
  } as CSSProperties;

  let body: JSX.Element;
  if (kind === 'wire') {
    const junction = popcount(base) >= 3;
    body = (
      <>
        <WireLayers base={base} charged={chargedL} live={liveL} />
        {junction && <circle className={`junction ${liveL ? 'on' : chargedL ? 'charged' : ''}`} cx="50" cy="50" r="6" />}
      </>
    );
  } else if (kind === 'bulb') {
    body = (
      <>
        <LeadLayers mask={base} charged={chargedL} live={liveL} r={16} />
        <g transform="translate(50 50)">
          <circle className="bulb-halo" r="46" fill="url(#cf-halo)" />
          <circle className="bulb-glass" r="17" />
          <path className="bulb-filament" d="M-7 7V1a7 7 0 0 1 14 0v6" />
        </g>
      </>
    );
  } else if (kind === 'battery') {
    // Batteries are locked, so tile-local and world directions coincide.
    const plusD = p.plus;
    const minusD = dirsOf(base).find((d) => d !== p.plus)!;
    const sx = (d: number) => {
      const perp = (d + 1) & 3;
      return [50 + DX[d] * 32 + DX[perp] * 11, 50 + DY[d] * 32 + DY[perp] * 11] as const;
    };
    const [px, py] = sx(plusD);
    const [mx, my] = sx(minusD);
    body = (
      <>
        <LeadLayers mask={base} charged={chargedL} live={liveL} r={20} />
        <rect className="bat-body" x="30" y="30" width="40" height="40" rx="11" />
        <path className="bat-bolt" d="M52 38 L43 52 H50 L48 62 L57 48 H50 Z" />
        <path className="bat-sign plus" d={sign(px, py, true)} />
        <path className="bat-sign" d={sign(mx, my, false)} />
      </>
    );
  } else {
    // Switch: two contacts and a lever between them.
    const [a, b] = dirsOf(base);
    const ax = 50 + DX[a] * 20;
    const ay = 50 + DY[a] * 20;
    const bx = 50 + DX[b] * 20;
    const by = 50 + DY[b] * 20;
    const leverStyle = { transformOrigin: `${bx}px ${by}px` } as CSSProperties;
    body = (
      <>
        <LeadLayers mask={base} charged={chargedL} live={liveL} r={20} />
        <line
          className={`sw-lever ${p.closed ? 'closed' : 'open'} ${liveL ? 'on' : ''}`}
          x1={bx}
          y1={by}
          x2={ax}
          y2={ay}
          style={leverStyle}
        />
        <circle className={`sw-contact ${has(liveL, a) ? 'on' : ''}`} cx={ax} cy={ay} r="5" />
        <circle className={`sw-contact ${has(liveL, b) ? 'on' : ''}`} cx={bx} cy={by} r="5" />
      </>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      style={style}
      data-cell={p.cell}
      tabIndex={p.focused ? 0 : -1}
      aria-label={describe(p)}
      onClick={() => p.onTap(p.cell, 1)}
      onContextMenu={(e) => {
        e.preventDefault();
        p.onTap(p.cell, -1);
      }}
      onFocus={() => p.onFocusCell(p.cell)}
    >
      <div className="tile-rot" style={{ transform: `rotate(${rot * 90}deg)` }}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {body}
        </svg>
      </div>
      {pulse > 0 && <span key={pulse} className="pulse-ring" />}
    </button>
  );
}

export const TileView = memo(TileViewInner);
