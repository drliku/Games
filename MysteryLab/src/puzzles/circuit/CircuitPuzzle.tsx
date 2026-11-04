import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARD_H, BOARD_W, BoardStatus, PuzzleProps, Vec } from '../../core/types';
import { CircuitLevel } from '../../levels/circuit';
import { boardPoint, dist } from '../../core/board';
import { audio } from '../../core/audio';
import { BRIGHT, LIT, Part, Wire, analyze, checkGoal, sameWire, terminals } from './engine';

const WIRE_COLORS = ['var(--wire-1)', 'var(--wire-2)', 'var(--wire-3)', 'var(--wire-4)', 'var(--wire-5)'];
const COARSE = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
const SNAP = COARSE ? 52 : 34;
const HIT = COARSE ? 34 : 24;

function wirePath(a: Vec, b: Vec) {
  if (Math.abs(a.x - b.x) < 60) { // nearly vertical: bow out to the side so it doesn't hide behind a part
    return `M${a.x} ${a.y} Q${Math.max(a.x, b.x) + 90} ${(a.y + b.y) / 2} ${b.x} ${b.y}`;
  }
  const sag = Math.min(70, 18 + dist(a, b) * 0.18);
  const mx = (a.x + b.x) / 2, my = Math.max(a.y, b.y) + sag;
  return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
}

const bulbName = (parts: Part[], id: string) => {
  const bulbs = parts.filter((p) => p.kind === 'bulb');
  return bulbs.length > 1 ? `Bulb ${bulbs.findIndex((b) => b.id === id) + 1}` : 'The bulb';
};
const switchName = (parts: Part[], id: string) => {
  const sw = parts.filter((p) => p.kind === 'switch');
  return sw.length > 1 ? `Switch ${sw.findIndex((b) => b.id === id) + 1}` : 'The switch';
};

export default function CircuitPuzzle({ level, onMove, onSolved, onNotice, onStatus, hintToken, locked }: PuzzleProps<CircuitLevel>) {
  const d = level.data;
  const [parts, setParts] = useState<Part[]>(() => d.parts.map((p) => ({ ...p })));
  const [wires, setWires] = useState<Wire[]>([]);
  const [pending, setPending] = useState<{ from: string; to: Vec | null } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hintWire, setHintWire] = useState<Wire | null>(null);
  const [hintSwitch, setHintSwitch] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const downAt = useRef<{ id: string; p: Vec } | null>(null);
  const solvedRef = useRef(false);
  const swallowClick = useRef(false); // pointer capture re-targets the click after a terminal tap to the board

  const terms = useMemo(() => terminals(parts), [parts]);
  const termById = useMemo(() => new Map(terms.map((t) => [t.id, t])), [terms]);
  const allWires = useMemo(() => [...d.wires, ...wires], [d.wires, wires]);
  const res = useMemo(() => analyze(parts, allWires), [parts, allWires]);
  const goal = useMemo(() => checkGoal(d, parts, wires), [d, parts, wires]);

  useEffect(() => {
    if (goal.solved && !solvedRef.current) { solvedRef.current = true; window.setTimeout(onSolved, 700); }
  }, [goal.solved, onSolved]);

  useEffect(() => {
    if (!hintToken) return;
    const missing = d.solution.find((w) => !allWires.some((x) => sameWire(x, w)));
    if (missing) { setHintWire(missing); setHintSwitch(null); return; }
    const shouldClose = d.closeSwitches ?? parts.filter((p) => p.kind === 'switch').map((p) => p.id);
    const open = parts.find((p) => p.kind === 'switch' && !p.closed && shouldClose.includes(p.id));
    setHintWire(null); setHintSwitch(open ? open.id : null);
    if (!open) onNotice('Your wiring has extra wires. Tap a wire to remove it.');
  }, [hintToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const nearestTerm = (p: Vec, exclude?: string) => {
    let best: string | null = null, bd = SNAP;
    for (const t of terms) { if (t.id === exclude) continue; const dd = dist(t, p); if (dd < bd) { bd = dd; best = t.id; } }
    return best;
  };

  const connect = (a: string, b: string) => {
    if (a === b) return;
    const w: Wire = [a, b];
    if (allWires.some((x) => sameWire(x, w))) { onNotice('Those two terminals are already wired.'); return; }
    setWires((ws) => [...ws, w]);
    if (hintWire && sameWire(hintWire, w)) setHintWire(null);
    audio.play('zap');
    onMove();
  };

  const onTermDown = (id: string) => (e: React.PointerEvent) => {
    if (locked) return;
    e.stopPropagation(); e.preventDefault();
    svgRef.current?.setPointerCapture?.(e.pointerId);
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    downAt.current = { id, p };
    setPending({ from: id, to: null });
  };
  const onMoveP = (e: React.PointerEvent) => {
    if (!pending) return;
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    if (downAt.current && dist(p, downAt.current.p) < 8 && !pending.to) return;
    setPending({ from: pending.from, to: p });
  };
  const onUp = (e: React.PointerEvent) => {
    if (!pending) return;
    const p = boardPoint(svgRef.current, e.clientX, e.clientY);
    const from = pending.from;
    const dragged = !!pending.to;
    setPending(null);
    if (dragged) {
      const to = nearestTerm(p, from);
      if (to) connect(from, to); else audio.play('snip');
      setSelected(null);
      return;
    }
    // a tap: first tap selects, second tap on another terminal connects
    swallowClick.current = true;
    if (selected && selected !== from) { connect(selected, from); setSelected(null); }
    else if (selected === from) setSelected(null);
    else { setSelected(from); audio.play('tap'); }
  };

  const removeWire = (i: number) => (e: React.MouseEvent) => {
    if (locked) return;
    e.stopPropagation();
    setWires((ws) => ws.filter((_, k) => k !== i));
    audio.play('snip');
    onMove();
  };
  const toggleSwitch = (id: string) => () => {
    if (locked) return;
    setParts((ps) => ps.map((p) => (p.id === id ? { ...p, closed: !p.closed } : p)));
    if (hintSwitch === id) setHintSwitch(null);
    audio.play('toggle');
  };

  // a short, friendly status line from the goal check
  const status: BoardStatus | null = (() => {
    if (goal.solved) return { tone: 'good', text: 'Circuit complete!' };
    if (goal.short) return { tone: 'bad', text: 'Short circuit! Current skips the bulbs and races straight back to the battery.' };
    const r = goal.reasons[0];
    if (!r) return null;
    const [id, ...rest] = r.split(' ');
    const what = rest.join(' ');
    if (what === 'dark') return { tone: 'info', text: `${bulbName(parts, id)} is not lit yet.` };
    if (what === 'dim') return (res.brightness[id] ?? 0) < LIT
      ? { tone: 'info', text: `${bulbName(parts, id)} is not lit yet.` }
      : { tone: 'info', text: `${bulbName(parts, id)} is glowing, but too dimly. It needs the full voltage.` };
    if (what === 'tooBright') return { tone: 'info', text: `${bulbName(parts, id)} is too bright. It should share the voltage with another bulb.` };
    if (what === 'shouldBeDark') return { tone: 'info', text: `${bulbName(parts, id)} must stay off.` };
    if (what === 'logic') return { tone: 'info', text: 'The switches don’t follow the rule yet. Try each switch on and off.' };
    if (what === 'open') return { tone: 'info', text: `${switchName(parts, id)} is open. Tap it to close it.` };
    if (what.startsWith("doesn't")) return { tone: 'info', text: `${switchName(parts, id)} doesn't turn its bulb off yet. Put it in that bulb's loop.` };
    if (what.startsWith('also')) return { tone: 'info', text: `${switchName(parts, id)} also switches off the other bulb. Give each bulb its own path.` };
    return null;
  })();

  useEffect(() => { onStatus(status); }, [status?.text]); // eslint-disable-line react-hooks/exhaustive-deps

  const wirePos = (id: string) => termById.get(id)!;
  const preview = pending && pending.to ? { a: wirePos(pending.from), b: pending.to } : null;
  const hotTerm = pending?.to ? nearestTerm(pending.to, pending.from) : null;

  return (
    <svg ref={svgRef} className="board board-circuit" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
      onPointerMove={onMoveP} onPointerUp={onUp} onPointerCancel={() => setPending(null)}
      onClick={() => { if (swallowClick.current) { swallowClick.current = false; return; } if (!pending) setSelected(null); }} role="application" aria-label="Circuit Builder board">
      <defs>
        <pattern id="cgrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="var(--circ-board)" />
          <circle cx="12" cy="12" r="2.4" fill="var(--circ-hole)" />
        </pattern>
        <radialGradient id="bulbGlow">
          <stop offset="0" stopColor="var(--sun)" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="var(--sun)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={BOARD_W} height={BOARD_H} fill="url(#cgrid)" />

      {/* wire hit areas sit under the parts so switches stay tappable */}
      {wires.map((w, i) => (
        <path key={`hit-${w[0]}-${w[1]}-${i}`} d={wirePath(wirePos(w[0]), wirePos(w[1]))} fill="none" stroke="transparent" strokeWidth="22"
          className="wire-hit" onClick={removeWire(i)} data-testid={`wire-${i}`}><title>Tap to remove this wire</title></path>
      ))}
      {/* parts */}
      {parts.map((p) => {
        if (p.kind === 'battery') return (
          <g key={p.id} transform={`translate(${p.x} ${p.y})`} className={`battery${goal.short ? ' shorted' : ''}`}>
            <ellipse cx="6" cy="64" rx="34" ry="9" fill="rgba(0,0,0,.18)" />
            <rect x="-30" y="-56" width="60" height="112" rx="14" fill="var(--bat-body)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="-30" y="-56" width="60" height="44" rx="14" fill="var(--bat-cap)" stroke="var(--ink)" strokeWidth="3" />
            <rect x="-22" y="-50" width="10" height="96" rx="5" fill="rgba(255,255,255,.35)" />
            <text y="-26" textAnchor="middle" className="bat-sign">+</text>
            <text y="34" textAnchor="middle" className="bat-sign">−</text>
            <text y="6" textAnchor="middle" className="bat-volt">9V</text>
          </g>
        );
        if (p.kind === 'bulb') {
          const br = res.brightness[p.id] ?? 0;
          const on = br >= LIT && !goal.short;
          const glow = Math.min(1, br);
          return (
            <g key={p.id} transform={`translate(${p.x} ${p.y})`} className={`bulb${on ? ' on' : ''}${on && br >= BRIGHT ? ' bright' : ''}`} data-testid={`bulb-${p.id}`} data-brightness={br.toFixed(2)}>
              {on && <circle r={60 + 50 * glow} cy="-6" fill="url(#bulbGlow)" opacity={0.35 + 0.65 * glow} className="bulb-halo" />}
              <ellipse cx="4" cy="62" rx="40" ry="8" fill="rgba(0,0,0,.16)" />
              <rect x="-34" y="44" width="68" height="18" rx="6" fill="var(--socket)" stroke="var(--ink)" strokeWidth="3" />
              <rect x="-15" y="18" width="30" height="28" rx="4" fill="var(--bulb-base)" stroke="var(--ink)" strokeWidth="3" />
              <path d="M-15 26 h30 M-15 34 h30" stroke="var(--ink)" strokeWidth="2" />
              <circle cy="-8" r="30" fill={on ? `color-mix(in srgb, var(--sun) ${Math.round(40 + 60 * glow)}%, #fff)` : 'var(--glass)'} stroke="var(--ink)" strokeWidth="3" />
              <path d="M-7 18 L-7 2 Q-7 -8 -2 -8 Q0 -14 2 -8 Q7 -8 7 2 L7 18" fill="none" stroke={on ? 'var(--filament-on)' : 'var(--filament)'} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M-18 -22 A22 22 0 0 1 -4 -32" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="4" strokeLinecap="round" />
              {d.parts.filter((x) => x.kind === 'bulb').length > 1 && (
                <text x="0" y="-48" textAnchor="middle" className="board-label">{bulbName(parts, p.id).replace('Bulb ', 'B')}</text>
              )}
            </g>
          );
        }
        // switch
        return (
          <g key={p.id} transform={`translate(${p.x} ${p.y})`} className={`switch${p.closed ? ' closed' : ''}${hintSwitch === p.id ? ' hinted' : ''}`}
            onClick={(e) => { e.stopPropagation(); toggleSwitch(p.id)(); }} data-testid={`switch-${p.id}`} role="button" tabIndex={0}
            aria-label={`${switchName(parts, p.id)}, ${p.closed ? 'closed' : 'open'}`}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSwitch(p.id)(); } }}>
            <rect x="-62" y="-26" width="124" height="52" rx="14" fill="transparent" />
            <ellipse cx="4" cy="22" rx="62" ry="8" fill="rgba(0,0,0,.14)" />
            <rect x="-64" y="-14" width="128" height="30" rx="10" fill="var(--switch-base)" stroke="var(--ink)" strokeWidth="3" />
            <circle cx="-34" cy="0" r="7" fill="var(--brass)" stroke="var(--ink)" strokeWidth="2.5" />
            <rect x="26" y="-10" width="16" height="14" rx="3" fill="var(--brass)" stroke="var(--ink)" strokeWidth="2.5" />
            <g className="lever" style={{ transform: `rotate(${p.closed ? 0 : -32}deg)`, transformOrigin: '-34px 0px' }}>
              <rect x="-36" y="-5" width="78" height="10" rx="5" fill="var(--lever)" stroke="var(--ink)" strokeWidth="2.5" />
              <circle cx="42" cy="0" r="8" fill="var(--coral)" stroke="var(--ink)" strokeWidth="2.5" />
            </g>
            <text y="40" textAnchor="middle" className="board-label">{p.closed ? 'ON' : 'OFF'}</text>
            {d.parts.filter((x) => x.kind === 'switch').length > 1 && (
              <text y="-30" textAnchor="middle" className="board-label">{switchName(parts, p.id).replace('Switch ', 'S')}</text>
            )}
          </g>
        );
      })}

      {/* wires */}
      {allWires.map((w, i) => {
        const a = wirePos(w[0]), b = wirePos(w[1]);
        const path = wirePath(a, b);
        const fixed = i < d.wires.length;
        const amps = res.wireAmps[i] ?? 0;
        const live = Math.abs(amps) > 0.05 && !goal.short;
        const userIdx = i - d.wires.length;
        return (
          <g key={`${w[0]}-${w[1]}-${i}`} className={`wire${fixed ? ' fixed' : ''}`} pointerEvents="none">
            <path d={path} fill="none" stroke="var(--ink)" strokeWidth="9" strokeLinecap="round" />
            <path d={path} fill="none" stroke={fixed ? 'var(--wire-fixed)' : WIRE_COLORS[(fixed ? 0 : userIdx) % WIRE_COLORS.length]} strokeWidth="5.5" strokeLinecap="round" />
            {live && <path d={path} fill="none" stroke="var(--spark)" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 12"
              className={amps > 0 ? 'current fwd' : 'current rev'} style={{ animationDuration: `${Math.max(0.35, 1.4 - Math.abs(amps))}s` }} />}
          </g>
        );
      })}

      {hintWire && (() => {
        const a = wirePos(hintWire[0]), b = wirePos(hintWire[1]);
        return <path d={wirePath(a, b)} fill="none" stroke="var(--sun)" strokeWidth="6" strokeDasharray="10 8" strokeLinecap="round" className="hint-ghost" pointerEvents="none" />;
      })()}
      {preview && <path d={wirePath(preview.a, preview.b)} fill="none" stroke="var(--ink)" strokeWidth="5" strokeDasharray="2 8" strokeLinecap="round" opacity="0.7" pointerEvents="none" />}

      {/* terminals on top so they're always grabbable */}
      {terms.map((t) => {
        const isSel = selected === t.id || pending?.from === t.id;
        const isHot = hotTerm === t.id;
        const isBat = t.part.kind === 'battery';
        return (
          <g key={t.id} transform={`translate(${t.x} ${t.y})`} className={`terminal${isSel ? ' selected' : ''}${isHot ? ' hot' : ''}`}
            onPointerDown={onTermDown(t.id)} onClick={(e) => e.stopPropagation()} data-testid={`term-${t.id}`}>
            <circle r={HIT} fill="transparent" />
            {(isSel || isHot) && <circle r="17" fill="none" stroke="var(--sun)" strokeWidth="4" className="term-ring" />}
            <circle r="10" fill="var(--brass)" stroke="var(--ink)" strokeWidth="3" />
            <circle r="3.5" fill="var(--ink)" />
            {isBat && <text x="20" y={t.end === 'a' ? -8 : 18} className="term-sign">{t.end === 'a' ? '+' : '−'}</text>}
          </g>
        );
      })}

    </svg>
  );
}
