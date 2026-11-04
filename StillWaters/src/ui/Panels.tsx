import { useState } from 'react';
import type { ReactNode } from 'react';
import { useGame } from '../game/store';
import { BAITS, LINES, RODS, TECHNIQUES } from '../game/data/equipment';
import { ENVIRONMENTS, ENVIRONMENT_ORDER } from '../game/data/environments';
import { SPECIES_BY_ID, speciesFor } from '../game/data/species';
import { closePanel, setMuted, setQuality, setVolume, switchEnvironment } from '../game/actions';
import { sim } from '../game/sim';
import type { BaitId, LineId, Quality, RodId, TechniqueId, TimeOfDay, Weather } from '../game/types';
import { glass } from './HUD';

function Drawer({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex justify-end bg-navy-950/20 animate-fade-in" onClick={closePanel}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`m-2 flex w-full max-w-md flex-col overflow-hidden rounded-lg text-white sm:m-3 ${glass} bg-navy-900/85 animate-slide-in`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div>
            <h2 className="font-display uppercase text-xl">{title}</h2>
            {subtitle && <p className="text-xs text-white/55">{subtitle}</p>}
          </div>
          <button onClick={closePanel} className="h-9 w-9 rounded-md hover:bg-white/10" aria-label="Close">✕</button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

function Section({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">{title}</h3>
        {note && <span className="text-[11px] text-white/45">{note}</span>}
      </div>
      {children}
    </section>
  );
}

function Option({ active, onClick, title, desc, icon, badge }: { active: boolean; onClick: () => void; title: string; desc?: string; icon?: string; badge?: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-md border px-3 py-2 text-left transition ${
        active ? 'border-coral-300/50 bg-coral-400/15' : 'border-white/8 bg-white/[0.04] hover:bg-white/[0.08]'
      }`}
    >
      {icon && <span className="mt-0.5 text-lg">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-medium">
          {title}
          {badge && <span className="rounded-md bg-coral-400/20 px-1.5 py-px text-[10px] font-normal text-coral-100">{badge}</span>}
        </span>
        {desc && <span className="block font-body text-xs leading-snug text-white/60">{desc}</span>}
      </span>
      <span className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-md border ${active ? 'border-coral-200 bg-coral-300' : 'border-white/30'}`} />
    </button>
  );
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-md bg-white/5 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`flex-1 rounded-lg px-2 py-1.5 text-xs transition ${value === o.id ? 'bg-white/20 font-medium text-white shadow' : 'text-white/65 hover:text-white'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function EquipmentPanel() {
  const g = useGame();
  const env = ENVIRONMENTS[g.environment];
  const locals = speciesFor(env.id).map((s) => SPECIES_BY_ID[s.id]);
  const short = (n: string) => n.replace(/^(European|Common|Northern|Largemouth|Leopard|Mangrove) /, '');
  const likes = (b: BaitId) => {
    // only name species the player has discovered; the rest stay a mystery
    const all = locals.filter((s) => s.baits[b] >= 0.7).sort((x, y) => y.baits[b] - x.baits[b]);
    const known = all.filter((s) => g.discovered[s.id]).map((s) => short(s.name));
    const shown = known.length > 4 ? [...known.slice(0, 4), `${known.length - 4} more`] : known;
    const hidden = all.length - known.length;
    return hidden > 0 ? [...shown, `${hidden} undiscovered`] : shown;
  };
  const busy = g.phase !== 'IDLE';

  const baitMismatch = BAITS[g.bait].kind === 'lure' && g.technique !== 'lure' && g.bait !== 'softplastic';

  return (
    <Drawer title="Equipment" subtitle="Everything is available — experiment freely">
      {busy && <p className="rounded-md bg-coral-300/10 px-3 py-2 text-xs text-coral-100/90">Changes apply to your next cast.</p>}
      <Section title="Technique">
        <div className="space-y-1.5">
          {(Object.keys(TECHNIQUES) as TechniqueId[]).map((t) => (
            <Option key={t} active={g.technique === t} onClick={() => useGame.setState({ technique: t })} title={TECHNIQUES[t].name} desc={TECHNIQUES[t].desc} icon={TECHNIQUES[t].icon} />
          ))}
        </div>
        {g.technique === 'float' && (
          <div className="mt-3 rounded-md bg-white/5 px-3 py-2.5">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-white/70">Float depth (bait hangs below the float)</span>
              <span className="font-medium">{g.floatDepth.toFixed(1)} m</span>
            </div>
            <input type="range" min={0.4} max={6} step={0.1} value={g.floatDepth} onChange={(e) => useGame.setState({ floatDepth: +e.target.value })} className="w-full accent-coral-300" />
            <p className="text-[11px] text-white/45">Shallow for trout and perch near the surface, deeper for char and bottom feeders.</p>
          </div>
        )}
      </Section>

      <Section title="Bait" note={`${locals.length} species live here`}>
        <div className="space-y-1.5">
          {(Object.keys(BAITS) as BaitId[]).map((b) => {
            const fans = likes(b);
            return (
              <Option
                key={b}
                active={g.bait === b}
                onClick={() => useGame.setState({ bait: b })}
                title={BAITS[b].name}
                icon={BAITS[b].icon}
                desc={`${BAITS[b].desc}${fans.length ? ` Liked here by: ${fans.join(', ')}.` : ' Few local fish care for it.'}`}
                badge={BAITS[b].suits.includes(g.technique) ? `suits ${TECHNIQUES[g.technique].name.split(' ')[0].toLowerCase()}` : undefined}
              />
            );
          })}
        </div>
        {baitMismatch && <p className="mt-2 text-xs text-coral-100/80">Tip: lures only attract fish when they move — switch to Lure fishing and retrieve them.</p>}
      </Section>

      <Section title="Rod">
        <div className="space-y-1.5">
          {(Object.keys(RODS) as RodId[]).map((r) => (
            <Option key={r} active={g.rod === r} onClick={() => useGame.setState({ rod: r })} title={`${RODS[r].name} · ${RODS[r].castRange} m cast`} desc={RODS[r].desc} />
          ))}
        </div>
      </Section>

      <Section title="Line">
        <div className="space-y-1.5">
          {(Object.keys(LINES) as LineId[]).map((l) => (
            <Option key={l} active={g.line === l} onClick={() => useGame.setState({ line: l })} title={LINES[l].name} desc={LINES[l].desc} />
          ))}
        </div>
      </Section>
    </Drawer>
  );
}

export function SettingsPanel() {
  const g = useGame();
  const times: { id: TimeOfDay; label: string }[] = [
    { id: 'morning', label: '🌅 Morning' },
    { id: 'afternoon', label: '☀️ Afternoon' },
    { id: 'sunset', label: '🌇 Sunset' },
    { id: 'night', label: '🌙 Night' },
  ];
  const weathers: { id: Weather; label: string }[] = [
    { id: 'clear', label: 'Clear' },
    { id: 'cloudy', label: 'Cloudy' },
    { id: 'rain', label: 'Light rain' },
  ];
  const qualities: { id: Quality; label: string }[] = [
    { id: 'low', label: 'Low' },
    { id: 'medium', label: 'Medium' },
    { id: 'high', label: 'High' },
  ];
  return (
    <Drawer title="Paused" subtitle="Environment, audio and graphics">
      <Section title="Time of day" note="affects light and fish activity">
        <div className="grid grid-cols-2 gap-1.5">
          {times.map((t) => (
            <button
              key={t.id}
              onClick={() => useGame.setState({ time: t.id })}
              className={`rounded-md border px-3 py-2 text-sm transition ${g.time === t.id ? 'border-coral-300/50 bg-coral-400/15' : 'border-white/8 bg-white/[0.04] hover:bg-white/[0.08]'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Weather">
        <Segmented value={g.weather} options={weathers} onChange={(w) => useGame.setState({ weather: w })} />
      </Section>
      <Section title="Wind" note={g.wind < 0.15 ? 'Calm' : g.wind < 0.45 ? 'Breezy' : g.wind < 0.75 ? 'Windy' : 'Strong'}>
        <input type="range" min={0} max={1} step={0.01} value={g.wind} onChange={(e) => useGame.setState({ wind: +e.target.value })} className="w-full accent-coral-300" />
        <p className="text-[11px] text-white/45">Wind ruffles the surface, drifts your casts and makes predators bolder.</p>
      </Section>
      <Section title="Audio">
        <div className="flex items-center gap-3">
          <button onClick={() => setMuted(!g.muted)} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15">
            {g.muted ? '🔇 Unmute' : '🔊 Mute'}
          </button>
          <input type="range" min={0} max={1} step={0.01} value={g.volume} onChange={(e) => setVolume(+e.target.value)} className="flex-1 accent-coral-300" aria-label="Volume" />
        </div>
      </Section>
      <Section title="Graphics quality" note="rebuilds the scene">
        <Segmented value={g.quality} options={qualities} onChange={setQuality} />
      </Section>
      <Section title="Controls">
        <div className="mb-2 flex justify-between text-xs text-white/70">
          <span>Look sensitivity</span>
          <span>{g.sensitivity.toFixed(1)}×</span>
        </div>
        <input type="range" min={0.3} max={2.5} step={0.1} value={g.sensitivity} onChange={(e) => useGame.setState({ sensitivity: +e.target.value })} className="w-full accent-coral-300" />
        <label className="mt-2 flex items-center gap-2 text-sm text-white/80">
          <input type="checkbox" checked={g.showHints} onChange={(e) => useGame.setState({ showHints: e.target.checked })} className="accent-coral-300" />
          Show control hints
        </label>
      </Section>
      <Section title="Encyclopedia" note={`${Object.keys(g.discovered).length} species discovered`}>
        <ResetProgress onReset={g.resetDiscoveries} />
      </Section>
      <div className="flex gap-2 pt-1">
        <button onClick={closePanel} className="flex-1 rounded-md bg-coral-500 px-4 py-2.5 font-semibold text-navy-900 hover:bg-coral-400">
          Resume fishing
        </button>
        <button onClick={() => useGame.setState({ panel: 'environments' })} className="rounded-md border border-white/15 px-4 py-2.5 text-sm hover:bg-white/10">
          Change location
        </button>
      </div>
    </Drawer>
  );
}

const ENV_GRADIENT: Record<string, string> = {
  mountain: 'from-navy-600 via-navy-700 to-navy-800',
  river: 'from-navy-700 via-navy-800 to-navy-900',
  warm: 'from-coral-600 via-coral-700 to-coral-800',
  reef: 'from-coral-500 via-coral-600 to-coral-700',
};
const ENV_ICON: Record<string, string> = { mountain: '🏔️', river: '🌲', warm: '🌾', reef: '🐠' };

export function EnvironmentCards({ onPick, current, currentLabel = 'You are here' }: { onPick: (id: (typeof ENVIRONMENT_ORDER)[number]) => void; current?: string; currentLabel?: string }) {
  const discovered = useGame((s) => s.discovered);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {ENVIRONMENT_ORDER.map((id) => {
        const e = ENVIRONMENTS[id];
        return (
          <button
            key={id}
            onClick={() => onPick(id)}
            className={`group relative overflow-hidden rounded-md border p-4 text-left transition hover:-translate-y-0.5 ${current === id ? 'border-white ring-2 ring-white/70' : 'border-white/10'}`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${ENV_GRADIENT[id]} opacity-80 transition group-hover:opacity-100`} />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{ENV_ICON[id]}</span>
                {current === id && <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px]">{currentLabel}</span>}
              </div>
              <div className="mt-2 font-display uppercase text-lg leading-tight text-white">{e.name}</div>
              <div className="text-xs text-white/80">{e.tagline}</div>
              <div className="mt-2 text-[11px] text-white/70">
                {speciesFor(id).length} species · {speciesFor(id).filter((s) => discovered[s.id]).length} discovered
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function EnvironmentPanel() {
  const current = useGame((s) => s.environment);
  return (
    <Drawer title="Locations" subtitle="Each place has its own water, habitat and fish">
      <EnvironmentCards
        current={current}
        onPick={(id) => {
          if (id === current) closePanel();
          else switchEnvironment(id);
        }}
      />
      <p className="font-body text-xs text-white/60">{ENVIRONMENTS[current].description}</p>
      <p className="text-[11px] text-white/40">Fish in the lake right now: {sim.fish.length}</p>
    </Drawer>
  );
}

/** two-step reset (no browser dialogs, which embedded viewers block) */
function ResetProgress({ onReset }: { onReset: () => void }) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <button onClick={() => setArmed(true)} className="rounded-md border border-coral-500/60 px-3 py-1.5 text-sm text-coral-200 hover:bg-coral-500/15">
        Reset encyclopedia progress
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-body text-white/75">Lock all discovered species again?</span>
      <button
        onClick={() => {
          onReset();
          setArmed(false);
        }}
        className="rounded-md bg-coral-500 px-3 py-1.5 text-navy-800 hover:bg-coral-400"
      >
        Yes, reset
      </button>
      <button onClick={() => setArmed(false)} className="rounded-md border border-white/20 px-3 py-1.5 text-white/80 hover:bg-white/10">
        Cancel
      </button>
    </div>
  );
}
