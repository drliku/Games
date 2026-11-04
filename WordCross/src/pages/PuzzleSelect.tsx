import { ArrowLeft, Settings } from 'lucide-react';
import type { Nav } from '../App';
import PuzzleCard from '../components/PuzzleCard';
import { puzzles } from '../data/puzzles';
import { isInProgress, useSavedState } from '../hooks/usePuzzleProgress';

const GROUPS = [
  { size: 4, label: '4 letters', tag: 'Easy' },
  { size: 5, label: '5 letters', tag: 'Medium' },
  { size: 6, label: '6 letters', tag: 'Hard' },
  { size: 7, label: '7 letters', tag: 'Expert' },
];

export default function PuzzleSelect({ nav }: { nav: Nav }) {
  const saved = useSavedState();
  const completed = new Set(saved.completed);
  const solved = puzzles.filter((p) => completed.has(p.id)).length;

  return (
    <div className="flex h-full flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pb-3 pt-4">
        <button
          onClick={() => nav.go({ name: 'home' })}
          aria-label="Back to home"
          className="grid size-11 place-items-center rounded-full bg-white/5 transition hover:bg-white/10"
        >
          <ArrowLeft size={22} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">Puzzles</h1>
          <p className="text-sm text-slate-400">
            {solved} of {puzzles.length} completed
          </p>
        </div>
        <button
          onClick={nav.openSettings}
          aria-label="Settings"
          className="grid size-11 place-items-center rounded-full bg-white/5 transition hover:bg-white/10"
        >
          <Settings size={20} />
        </button>
      </header>
      <div className="mx-auto mb-2 h-1.5 w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-full bg-white/5">
        <div className="accent-grad h-full rounded-full transition-all" style={{ width: `${(solved / puzzles.length) * 100}%` }} />
      </div>

      <main className="flex-1 overflow-y-auto px-4 pb-10">
        <div className="mx-auto max-w-3xl">
          {GROUPS.map((g) => {
            const list = puzzles.filter((p) => p.letters.length === g.size);
            if (list.length === 0) return null;
            const done = list.filter((p) => completed.has(p.id)).length;
            return (
              <section key={g.size} className="mt-6" aria-label={`${g.label} puzzles`}>
                <div className="mb-3 flex items-baseline justify-between">
                  <h2 className="font-bold">
                    {g.label} <span className="ml-1 text-sm font-medium text-slate-400">· {g.tag}</span>
                  </h2>
                  <span className="text-sm text-slate-500">
                    {done}/{list.length}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-8">
                  {list.map((p) => (
                    <PuzzleCard
                      key={p.id}
                      puzzle={p}
                      completed={completed.has(p.id)}
                      inProgress={isInProgress(saved, p.id)}
                      onSelect={() => nav.go({ name: 'game', id: p.id })}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
