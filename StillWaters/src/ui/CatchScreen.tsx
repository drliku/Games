import { useGame } from '../game/store';
import { SPECIES_BY_ID } from '../game/data/species';
import { openPanel, release } from '../game/actions';
import { FishPreview } from './FishPreview';
import { glass } from './HUD';

export function formatWeight(kg: number) {
  return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(2)} kg`;
}

export function CatchScreen() {
  const caught = useGame((s) => s.caught);
  if (!caught) return null;
  const sp = SPECIES_BY_ID[caught.speciesId];
  const first = caught.isNew;
  const personalBest = !first && caught.lengthCm > caught.prevBestCm;

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-navy-950/30 p-3 animate-fade-in">
      <div className={`w-full max-w-3xl overflow-hidden rounded-lg text-white ${glass} bg-navy-900/85 animate-rise`}>
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative bg-gradient-to-b from-coral-900/40 to-navy-900/30">
            <FishPreview species={sp} wiggle={0.55} className="h-56 md:h-full md:min-h-[22rem] w-full cursor-grab active:cursor-grabbing" />
            <div className="pointer-events-none absolute left-4 top-4 flex gap-2">
              {first && <span className="rounded-md bg-coral-500 px-2.5 py-0.5 text-[11px] font-medium text-navy-800">New species unlocked!</span>}
              {personalBest && <span className="rounded-md bg-coral-400/25 px-2.5 py-0.5 text-[11px] font-medium text-coral-100 border border-coral-200/30">Your biggest yet</span>}
            </div>
            <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-[11px] text-white/50">Drag to rotate</div>
          </div>
          <div className="flex flex-col gap-3 p-5 sm:p-6">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/50">You caught</div>
              <h2 className="font-display uppercase text-3xl leading-tight">{sp.name}</h2>
              <div className="text-sm italic text-white/60">{sp.scientific}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md bg-white/5 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wider text-white/50">Length</div>
                <div className="text-xl font-semibold">≈ {caught.lengthCm.toFixed(0)} cm</div>
              </div>
              <div className="rounded-md bg-white/5 px-3 py-2">
                <div className="text-[11px] uppercase tracking-wider text-white/50">Weight</div>
                <div className="text-xl font-semibold">≈ {formatWeight(caught.weightKg)}</div>
              </div>
            </div>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-white/50">Habitat</dt>
                <dd className="font-body text-white/85">{sp.habitat}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-white/50">Diet</dt>
                <dd className="font-body text-white/85">{sp.diet}</dd>
              </div>
              <div className="rounded-md border border-coral-200/15 bg-coral-300/10 px-3 py-2">
                <dt className="text-[11px] uppercase tracking-wider text-coral-100/70">Did you know?</dt>
                <dd className="font-body text-white/90">{sp.fact}</dd>
              </div>
            </dl>
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              <button
                autoFocus
                onClick={release}
                className="flex-1 rounded-md bg-coral-500 px-4 py-2.5 font-semibold text-navy-900 transition hover:bg-coral-400"
              >
                Release fish
              </button>
              <button
                onClick={() => {
                  useGame.setState({ encyclopediaSelection: sp.id });
                  openPanel('encyclopedia');
                }}
                className="rounded-md border border-white/15 px-4 py-2.5 text-sm text-white/85 transition hover:bg-white/10"
              >
                Learn more
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
