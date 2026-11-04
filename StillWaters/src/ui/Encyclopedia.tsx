import { useMemo, useState } from 'react';
import { useGame, type Discovery } from '../game/store';
import { SPECIES, SPECIES_BY_ID } from '../game/data/species';
import { ENVIRONMENTS, ENVIRONMENT_ORDER } from '../game/data/environments';
import { BAITS } from '../game/data/equipment';
import { closePanel } from '../game/actions';
import type { EnvironmentId, Species } from '../game/types';
import { FishPreview } from './FishPreview';
import { formatWeight } from './CatchScreen';
import { glass } from './HUD';

function swatch(c: string) {
  return <span className="inline-block h-3 w-3 rounded-md border border-white/20" style={{ background: c }} />;
}

function LockIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="1.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function Encyclopedia() {
  const selected = useGame((s) => s.encyclopediaSelection);
  const currentEnv = useGame((s) => s.environment);
  const discovered = useGame((s) => s.discovered);
  const [filter, setFilter] = useState<EnvironmentId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'habitat' | 'name' | 'size'>('habitat');
  const isKnown = (s: Species) => !!discovered[s.id];
  const sp =
    SPECIES_BY_ID[selected ?? ''] ??
    SPECIES.find((s) => isKnown(s) && s.environments.includes(currentEnv)) ??
    SPECIES.find(isKnown) ??
    SPECIES[0];
  const known = isKnown(sp);
  const total = SPECIES.length;
  const found = SPECIES.filter(isKnown).length;

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    // only discovered species can be found by name; locked entries stay anonymous
    const items = SPECIES.filter(
      (s) => (filter === 'all' || s.environments.includes(filter)) && (!q || (discovered[s.id] && (s.name + s.scientific).toLowerCase().includes(q))),
    );
    const lockedLast = (a: Species, b: Species) => Number(!discovered[a.id]) - Number(!discovered[b.id]);
    if (sort === 'name') return [{ title: '', items: [...items].sort((a, b) => lockedLast(a, b) || (discovered[a.id] ? a.name.localeCompare(b.name) : 0)) }];
    if (sort === 'size') return [{ title: '', items: [...items].sort((a, b) => lockedLast(a, b) || (discovered[a.id] ? b.lengthCm[1] - a.lengthCm[1] : 0)) }];
    return ENVIRONMENT_ORDER.map((e) => ({
      title: ENVIRONMENTS[e].name,
      items: items.filter((s) => (filter === 'all' ? s.environments[0] === e : e === filter)),
    })).filter((g) => g.items.length);
  }, [filter, query, sort, discovered]);
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  const topBaits = (Object.keys(sp.baits) as (keyof typeof sp.baits)[]).sort((a, b) => sp.baits[b] - sp.baits[a]).slice(0, 3);
  const bestTime = (Object.keys(sp.activity) as (keyof typeof sp.activity)[]).sort((a, b) => sp.activity[b] - sp.activity[a])[0];

  return (
    <div className="absolute inset-0 z-[60] grid place-items-center bg-navy-950/70 p-2 sm:p-4 animate-fade-in" onClick={closePanel}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex h-[min(92vh,46rem)] w-full max-w-5xl flex-col overflow-hidden rounded-lg text-white ${glass} bg-navy-900/90 animate-rise`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <div>
            <h2 className="font-display uppercase text-xl">Fish Encyclopedia</h2>
            <p className="text-xs text-white/55">
              {found} / {total} discovered · catch a fish to unlock its entry
            </p>
            <div className="mt-1.5 h-1.5 w-48 bg-white/10">
              <div className="h-full bg-coral-500" style={{ width: `${(found / total) * 100}%` }} />
            </div>
          </div>
          <button onClick={closePanel} className="h-9 w-9 rounded-md hover:bg-white/10" aria-label="Close">✕</button>
        </header>
        <div className="grid min-h-0 flex-1 md:grid-cols-[17rem_1fr]">
          <aside className="flex min-h-0 flex-col border-b border-white/10 md:border-b-0 md:border-r">
            <div className="space-y-2 p-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search species…"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm placeholder:text-white/40 focus:border-coral-300/50 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1">
                {(['all', ...ENVIRONMENT_ORDER] as const).map((e) => (
                  <button
                    key={e}
                    onClick={() => setFilter(e)}
                    className={`rounded-md px-2.5 py-0.5 text-[11px] transition ${filter === e ? 'bg-coral-400/30 text-white' : 'bg-white/5 text-white/65 hover:bg-white/10'}`}
                  >
                    {e === 'all' ? 'All' : ENVIRONMENTS[e].name.replace('Warm Freshwater', 'Warm')}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between px-4 pb-1 text-[11px] text-white/50">
              <span>{count} shown</span>
              <label className="flex items-center gap-1">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="rounded-md border border-white/10 bg-navy-800 px-1.5 py-0.5 text-[11px] text-white focus:outline-none"
                >
                  <option value="habitat">By location</option>
                  <option value="name">A–Z</option>
                  <option value="size">Largest first</option>
                </select>
              </label>
            </div>
            <ul className="max-h-48 min-h-0 flex-1 overflow-y-auto px-2 pb-2 md:max-h-none">
              {groups.flatMap((g) => [
                g.title ? (
                  <li key={`h-${g.title}`} className="sticky top-0 z-10 bg-navy-900/95 px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-coral-100/60">
                    {g.title} · {g.items.length}
                  </li>
                ) : null,
                ...g.items.map((s) => {
                const d: Discovery | undefined = discovered[s.id];
                return (
                  <li key={`${g.title}-${s.id}`}>
                    <button
                      onClick={() => useGame.setState({ encyclopediaSelection: s.id })}
                      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition ${s.id === sp.id ? 'bg-coral-400/15' : 'hover:bg-white/5'}`}
                    >
                      {d ? (
                        <>
                          <span className="flex gap-0.5">{swatch(s.look.back)}{swatch(s.look.accent)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm">{s.name}</span>
                            <span className="block truncate text-[11px] italic text-white/45">{s.scientific}</span>
                          </span>
                          <span className="rounded-md bg-coral-400/20 px-1.5 text-[10px] text-coral-100">✓ {d.count}</span>
                        </>
                      ) : (
                        <>
                          <span className="grid h-6 w-6 place-items-center rounded-md bg-navy-950/70 text-white/35">
                            <LockIcon className="h-3.5 w-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-white/40">Locked</span>
                            <span className="block truncate text-[11px] text-white/25">Undiscovered species</span>
                          </span>
                        </>
                      )}
                    </button>
                  </li>
                );
                }),
              ])}
              {count === 0 && <li className="px-3 py-4 text-sm text-white/50">No species match.</li>}
            </ul>
          </aside>
          <section className="min-h-0 overflow-y-auto">
            {!known ? (
              <LockedEntry species={sp} />
            ) : (
            <>
            <div className="relative bg-gradient-to-b from-coral-900/40 via-navy-900/20 to-transparent">
              <FishPreview key={sp.id} species={sp} className="h-48 sm:h-60 w-full cursor-grab active:cursor-grabbing" />
              <div className="pointer-events-none absolute bottom-2 right-4 text-[11px] text-white/45">Drag to rotate</div>
            </div>
            <div className="space-y-4 px-5 pb-6 sm:px-7">
              <div>
                <h3 className="font-display uppercase text-2xl sm:text-3xl">{sp.name}</h3>
                <div className="italic text-white/60">{sp.scientific}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sp.environments.map((e) => (
                    <span key={e} className="rounded-md bg-white/8 border border-white/10 px-2.5 py-0.5 text-[11px] text-white/75">{ENVIRONMENTS[e].name}</span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label="Typical size" value={`${sp.lengthCm[0]}–${sp.lengthCm[1]} cm`} />
                <Stat label="Depth" value={`${sp.depth[0]}–${sp.depth[1]} m`} />
                <Stat label="Most active" value={bestTime[0].toUpperCase() + bestTime.slice(1)} />
                <Stat label="Favourite baits" value={topBaits.map((b) => BAITS[b].icon).join(' ')} title={topBaits.map((b) => BAITS[b].name).join(', ')} />
              </div>
              <Field label="Appearance" text={sp.appearance} />
              <Field label="Distribution" text={sp.distribution} />
              <Field label="Habitat" text={sp.habitat} />
              <Field label="Diet" text={sp.diet} />
              <Field label="Adaptations" text={sp.adaptations} />
              <div className="rounded-md border border-coral-200/15 bg-coral-300/10 px-4 py-3">
                <div className="text-[11px] uppercase tracking-wider text-coral-100/70">Did you know?</div>
                <p className="font-body text-sm text-white/90">{sp.fact}</p>
              </div>
              <Field label="Conservation status" text={sp.conservation} />
              <p className="text-[11px] text-white/40">Conservation summaries are simplified; check the IUCN Red List for the latest assessments.</p>
              <div className="rounded-md bg-white/5 px-4 py-3 text-sm text-white/75">
                Caught {discovered[sp.id].count}× · your biggest ≈ {discovered[sp.id].bestCm.toFixed(0)} cm, {formatWeight(discovered[sp.id].bestKg)}
              </div>
            </div>
            </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="rounded-md bg-white/5 px-3 py-2" title={title}>
      <div className="text-[10px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}

function Field({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-white/50">{label}</div>
      <p className="font-body text-sm leading-relaxed text-white/85">{text}</p>
    </div>
  );
}

/** placeholder for a species the player has not caught yet: no name, model or facts */
function LockedEntry({ species }: { species: Species }) {
  return (
    <div className="grid h-full min-h-[22rem] place-items-center px-6 py-10 text-center">
      <div className="flex max-w-sm flex-col items-center gap-4">
        <div className="grid h-28 w-28 place-items-center rounded-md border-2 border-coral-500/60 bg-navy-950/60 text-coral-400">
          <LockIcon className="h-12 w-12" />
        </div>
        <div>
          <h3 className="font-display text-2xl uppercase text-white/80">Locked</h3>
          <p className="mt-1 font-body text-sm text-white/55">Catch this fish to unlock its encyclopedia entry.</p>
        </div>
        <div className="rounded-md bg-white/5 px-4 py-2 text-xs text-white/60">
          Found in: {species.environments.map((e) => ENVIRONMENTS[e].name).join(' · ')}
        </div>
      </div>
    </div>
  );
}
