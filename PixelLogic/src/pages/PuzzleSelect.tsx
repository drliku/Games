import { useEffect } from 'react';
import { TopBar } from '../components/Chrome';
import { PuzzleCard, type PuzzleStatus } from '../components/PuzzleCard';
import { puzzlesFor } from '../data/puzzles';
import { useSave } from '../hooks/useLocalStorage';
import { navigate } from '../hooks/useRoute';
import { DIFFICULTIES, type Difficulty } from '../types/puzzle';

export function PuzzleSelect({ difficulty }: { difficulty: Difficulty }) {
  const [save, update] = useSave();
  const info = DIFFICULTIES.find((d) => d.id === difficulty)!;
  const list = puzzlesFor(difficulty);
  const solved = list.filter((p) => save.completed[p.id]).length;

  useEffect(() => {
    update((s) => (s.lastDifficulty === difficulty ? s : { ...s, lastDifficulty: difficulty }));
  }, [difficulty, update]);

  const status = (id: string): PuzzleStatus =>
    save.completed[id] ? 'solved' : save.progress[id] ? 'progress' : 'new';

  return (
    <div className="min-h-dvh pb-12">
      <TopBar
        onBack={() => navigate({ page: 'home' })}
        backLabel="Home"
        center={<span className="font-display text-base font-semibold text-ink">Pixel Logic</span>}
      />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{info.label}</div>
            <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
              {info.size}×{info.size} Puzzles
            </h1>
          </div>
          <div className="text-sm text-faint">
            {solved} of {list.length} solved
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 lg:grid-cols-6">
          {list.map((p, i) => (
            <PuzzleCard key={p.id} puzzle={p} number={i + 1} index={i} status={status(p.id)} onOpen={() => navigate({ page: 'play', id: p.id })} />
          ))}
        </div>
      </div>
    </div>
  );
}
