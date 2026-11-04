import { useEffect, useRef, useState } from 'react';
import { useGame } from '../game/store';
import { sim } from '../game/sim';
import { ENVIRONMENTS } from '../game/data/environments';
import { BAITS, RODS, TECHNIQUES, LINES } from '../game/data/equipment';
import { openPanel, pointer, setMuted, toggleUnderwater } from '../game/actions';
import { changeSpot } from '../game/systems/fishing';
import type { FishingState } from '../game/types';

/** run a callback every animation frame (for values read straight from the simulation) */
export function useFrameLoop(cb: () => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    let id = 0;
    const loop = () => {
      ref.current();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

/** flat brand surface: solid navy with a coral edge, like The Brain Maze logo */
export const glass = 'bg-navy-700/90 border-2 border-coral-500/70 shadow-[3px_3px_0_0_rgba(16,22,43,0.55)]';

function IconButton({ label, hotkey, onClick, active, children }: { label: string; hotkey?: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={hotkey ? `${label} (${hotkey})` : label}
      aria-label={label}
      className={`group relative h-10 w-10 sm:h-11 sm:w-11 rounded-md grid place-items-center text-lg transition ${glass} ${active ? 'bg-coral-400/30 border-coral-300/40' : 'hover:bg-white/15'}`}
    >
      {children}
      {hotkey && <span className="hidden sm:block absolute -bottom-1 -right-1 text-[9px] leading-none px-1 py-0.5 rounded bg-black/50 text-white/70">{hotkey}</span>}
    </button>
  );
}

const TIME_ICON = { morning: '🌅', afternoon: '☀️', sunset: '🌇', night: '🌙' };
const WEATHER_ICON = { clear: '', cloudy: '☁️', rain: '🌧️' };

function TopBar() {
  const panel = useGame((s) => s.panel);
  const envId = useGame((s) => s.environment);
  const time = useGame((s) => s.time);
  const weather = useGame((s) => s.weather);
  const muted = useGame((s) => s.muted);
  const underwater = useGame((s) => s.underwater);
  const env = ENVIRONMENTS[envId];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
      <button onClick={() => openPanel('environments')} className={`pointer-events-auto rounded-md px-3.5 py-2 text-left text-white transition hover:bg-white/10 ${glass}`}>
        <div className="font-display uppercase text-base sm:text-lg leading-tight text-coral-400">{env.name}</div>
        <div className="text-[11px] sm:text-xs text-white/70">
          {TIME_ICON[time]} {time[0].toUpperCase() + time.slice(1)} {WEATHER_ICON[weather]} · {env.waterTempC}
        </div>
      </button>
      <div className={`flex flex-wrap justify-end gap-1.5 sm:gap-2 max-w-[60vw] transition-opacity ${panel ? "pointer-events-none opacity-0" : "pointer-events-auto"}`}>
        <IconButton label="Equipment" hotkey="E" onClick={() => openPanel('equipment')}>🎒</IconButton>
        <IconButton label="Fish encyclopedia" hotkey="F" onClick={() => openPanel('encyclopedia')}>📖</IconButton>
        <IconButton label="Underwater view" hotkey="U" onClick={toggleUnderwater} active={underwater}>🤿</IconButton>
        <IconButton label="Locations" onClick={() => openPanel('environments')}>🗺️</IconButton>
        <IconButton label={muted ? 'Unmute' : 'Mute'} hotkey="M" onClick={() => setMuted(!muted)}>{muted ? '🔇' : '🔊'}</IconButton>
        <IconButton label="Settings" hotkey="Esc" onClick={() => openPanel('settings')}>⚙️</IconButton>
      </div>
    </div>
  );
}

function hintFor(phase: FishingState, technique: string, touch: boolean): string {
  const hold = touch ? 'Hold the button' : 'Hold click';
  switch (phase) {
    case 'IDLE':
      return `${hold} to charge your cast`;
    case 'CHARGING':
      return 'Release to cast';
    case 'CASTING':
      return '';
    case 'LINE_IN_WATER':
      if (technique === 'lure') return `${hold} to retrieve the lure — pause to let it sink`;
      if (technique === 'bottom') return 'Watch the rod tip for bites · R to reel in';
      return 'Watch the float for bites · R to reel in';
    case 'BITE':
      return touch ? 'Tap now to set the hook!' : 'Click or press R now to set the hook!';
    case 'HOOKED':
    case 'REELING':
      return `${hold}${touch ? '' : ', hold R or scroll'} to reel · ease off when tension runs high`;
    case 'LANDING':
      return 'Landing your catch…';
    case 'RETRIEVING':
      return 'Reeling in…';
    default:
      return '';
  }
}

function ContextHint() {
  const phase = useGame((s) => s.phase);
  const technique = useGame((s) => s.technique);
  const touch = useGame((s) => s.touch);
  const text = hintFor(phase, technique, touch);
  const urgent = phase === 'BITE';
  if (!text) return null;
  return (
    <div
      key={phase}
      className={`animate-fade-in rounded-md px-4 py-1.5 text-sm text-white ${glass} ${urgent ? 'bg-coral-400/30 border-coral-200/50 font-semibold animate-pulse-soft' : ''}`}
    >
      {text}
    </div>
  );
}

function EquipmentChip() {
  const rod = useGame((s) => s.rod);
  const line = useGame((s) => s.line);
  const bait = useGame((s) => s.bait);
  const technique = useGame((s) => s.technique);
  const floatDepth = useGame((s) => s.floatDepth);
  return (
    <button onClick={() => openPanel('equipment')} className={`rounded-md px-3 py-1 text-xs text-white/85 hover:bg-white/10 transition ${glass}`}>
      {RODS[rod].name} · {LINES[line].name.split(' ·')[0]} · {BAITS[bait].icon} {BAITS[bait].name} · {TECHNIQUES[technique].name}
      {technique === 'float' ? ` (${floatDepth.toFixed(1)} m)` : ''}
    </button>
  );
}

function CastMeter() {
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const rod = useGame((s) => s.rod);
  useFrameLoop(() => {
    const c = sim.fishing.charge;
    if (bar.current) bar.current.style.width = `${c * 100}%`;
    if (label.current) label.current.textContent = `${Math.round(4 + Math.pow(c, 1.1) * (RODS[rod].castRange - 4))} m`;
  });
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="h-1.5 w-40 overflow-hidden rounded-md bg-white/20">
        <div ref={bar} className="h-full rounded-md bg-gradient-to-r from-coral-300 via-coral-300 to-coral-300" />
      </div>
      <span ref={label} className="text-xs font-medium text-white/90 drop-shadow" />
    </div>
  );
}

function BiteIndicator() {
  return (
    <div className="relative grid place-items-center">
      <span className="absolute h-16 w-16 rounded-md border-2 border-coral-200/80 animate-ping-slow" />
      <span className="grid h-10 w-10 place-items-center rounded-md bg-coral-500 text-xl font-bold text-navy-800 shadow-lg">!</span>
    </div>
  );
}

function NibbleIndicator() {
  const ref = useRef<HTMLDivElement>(null);
  useFrameLoop(() => {
    if (ref.current) ref.current.style.opacity = String(Math.min(1, sim.fishing.nibble * 1.6));
  });
  return (
    <div ref={ref} className="text-xs text-white/80 drop-shadow transition-opacity" style={{ opacity: 0 }}>
      something is nibbling…
    </div>
  );
}

function TensionMeter() {
  const fill = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const stamina = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const warn = useRef<HTMLSpanElement>(null);
  useFrameLoop(() => {
    const fs = sim.fishing;
    const t = Math.min(1.1, fs.tension);
    if (fill.current) {
      fill.current.style.width = `${Math.min(100, t * 100)}%`;
      // slack = muted navy, comfortable = white, getting tight = light coral, danger = brand coral
      fill.current.style.background = t > 0.85 ? '#F37064' : t > 0.6 ? '#f8a097' : t < 0.08 ? '#8593bd' : '#ffffff';
    }
    if (marker.current) marker.current.style.left = `${Math.min(100, t * 100)}%`;
    if (stamina.current) stamina.current.style.width = `${fs.fight.stamina * 100}%`;
    if (out.current) out.current.textContent = `${fs.lineOut.toFixed(1)} m`;
    if (warn.current) {
      warn.current.textContent = t > 0.85 ? 'Too tight — ease off!' : t < 0.08 && fs.fight.slackT > 0.6 ? 'Slack line — keep it tight' : '';
    }
  });
  return (
    <div className={`w-[min(92vw,22rem)] rounded-md px-4 py-3 text-white ${glass}`}>
      <div className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-wider text-white/70">
        <span>Line tension</span>
        <span ref={warn} className="normal-case tracking-normal text-coral-200 font-medium" />
        <span>Line out <span ref={out} className="text-white" /></span>
      </div>
      <div className="relative h-2.5 rounded-md bg-white/15">
        <div className="absolute inset-y-0 left-[85%] right-0 rounded-r-full bg-red-400/25" />
        <div className="absolute inset-y-0 left-0 w-[8%] rounded-l-full bg-coral-300/20" />
        <div ref={fill} className="h-full rounded-md transition-[background] duration-200" />
        <div ref={marker} className="absolute -top-1 h-4.5 w-1 -translate-x-1/2 rounded bg-white shadow" style={{ height: 18 }} />
      </div>
      <div className="mt-2 flex items-center gap-2 text-[11px] text-white/70">
        <span className="w-16">Fish energy</span>
        <div className="h-1 flex-1 rounded-md bg-white/15">
          <div ref={stamina} className="h-full rounded-md bg-white/70" />
        </div>
      </div>
    </div>
  );
}

function SpotSelector() {
  const spot = useGame((s) => s.spotIndex);
  const phase = useGame((s) => s.phase);
  const envId = useGame((s) => s.environment);
  const n = ENVIRONMENTS[envId].spots.length;
  const disabled = phase !== 'IDLE';
  return (
    <div className={`flex items-center gap-1 rounded-md p-1 text-white ${glass} ${disabled ? 'opacity-50' : ''}`}>
      <button className="h-8 w-8 rounded-md hover:bg-white/15 disabled:cursor-not-allowed" disabled={disabled} onClick={() => changeSpot(-1)} title="Previous spot (A)">‹</button>
      <span className="px-1 text-xs text-white/85 whitespace-nowrap">Spot {spot + 1} / {n}</span>
      <button className="h-8 w-8 rounded-md hover:bg-white/15 disabled:cursor-not-allowed" disabled={disabled} onClick={() => changeSpot(1)} title="Next spot (D)">›</button>
    </div>
  );
}

function ControlsHelp() {
  const show = useGame((s) => s.showHints);
  const rows: [string, string][] = [
    ['Mouse', 'Look around'],
    ['Hold click', 'Charge cast / reel'],
    ['Click on bite', 'Set the hook'],
    ['Scroll', 'Reel in'],
    ['R', 'Strike · reel · bring line in'],
    ['A · D', 'Change spot'],
    ['U', 'Underwater view'],
    ['E · F', 'Equipment · Fish guide'],
    ['Esc', 'Settings / pause'],
  ];
  if (!show) {
    return (
      <button onClick={() => useGame.setState({ showHints: true })} className={`rounded-md px-3 py-1 text-xs text-white/70 hover:bg-white/10 ${glass}`}>
        Controls (H)
      </button>
    );
  }
  return (
    <div className={`rounded-md px-3 py-2.5 text-[11px] text-white/80 ${glass}`}>
      <div className="mb-1 flex items-center justify-between gap-4">
        <span className="font-semibold uppercase tracking-wider text-white/60">Controls</span>
        <button onClick={() => useGame.setState({ showHints: false })} className="text-white/50 hover:text-white" title="Hide (H)">✕</button>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <span className="font-medium text-white">{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-20 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-toast rounded-md px-4 py-1.5 text-sm text-white ${glass} ${t.tone === 'good' ? 'border-coral-300/40' : t.tone === 'bad' ? 'border-coral-300/40' : ''}`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

function LookPrompt() {
  const locked = useGame((s) => s.pointerLocked);
  const panel = useGame((s) => s.panel);
  const phase = useGame((s) => s.phase);
  const touch = useGame((s) => s.touch);
  const [failed, setFailed] = useState(pointer.lockFailed);
  useFrameLoop(() => {
    if (pointer.lockFailed !== failed) setFailed(pointer.lockFailed);
  });
  if (touch || locked || panel || phase === 'CAUGHT') return null;
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className={`mt-40 rounded-md px-4 py-1.5 text-xs text-white/85 ${glass}`}>
        {failed ? 'Right-drag or use arrow keys to look around' : 'Click to take control · mouse to look around'}
      </div>
    </div>
  );
}

export function HUD() {
  const phase = useGame((s) => s.phase);
  const underwater = useGame((s) => s.underwater);
  const touch = useGame((s) => s.touch);
  const fighting = phase === 'HOOKED' || phase === 'REELING';
  const showCross = (phase === 'IDLE' || phase === 'CHARGING') && !underwater;
  const panel = useGame((s) => s.panel);

  return (
    <div className={`pointer-events-none absolute inset-0 select-none transition-opacity duration-200 ${panel ? "opacity-0 [&_*]:!pointer-events-none" : ""}`}>
      {underwater && (
        <>
          <div className="absolute inset-0 shadow-[inset_0_0_180px_60px_rgba(0,30,50,0.55)]" />
          <div className="absolute left-1/2 top-24 -translate-x-1/2 text-xs uppercase tracking-[0.25em] text-coral-200">Underwater view · U to surface</div>
        </>
      )}
      <TopBar />
      <Toasts />
      <LookPrompt />

      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-3">
          {showCross && <div className="h-1.5 w-1.5 rounded-full bg-coral-400 shadow-[0_0_6px_rgba(0,0,0,0.6)]" />}
          {phase === 'CHARGING' && <CastMeter />}
          {phase === 'BITE' && <BiteIndicator />}
          {phase === 'LINE_IN_WATER' && <NibbleIndicator />}
        </div>
      </div>

      <div className={`absolute inset-x-0 flex flex-col items-center gap-2 px-3 ${touch ? 'bottom-36' : 'bottom-4'}`}>
        {fighting && <TensionMeter />}
        <ContextHint />
        <div className="pointer-events-auto">
          <EquipmentChip />
        </div>
      </div>

      {!touch && (
        <div className="pointer-events-auto absolute bottom-4 left-4 hidden md:block">
          <ControlsHelp />
        </div>
      )}
      <div className={`pointer-events-auto absolute right-3 sm:right-4 ${touch ? 'top-20' : 'bottom-4'}`}>
        <SpotSelector />
      </div>
    </div>
  );
}
