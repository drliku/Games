import { motion } from 'framer-motion';
import { BookOpen, Play, Settings } from 'lucide-react';
import { useState } from 'react';
import { Logo, ThemeToggle } from '../components/Chrome';
import { decorativePattern, PixelPreview } from '../components/PixelPreview';
import { SettingsDialog } from '../components/SettingsDialog';
import { getPuzzle, puzzleNumber, puzzlesFor } from '../data/puzzles';
import { useSave } from '../hooks/useLocalStorage';
import { navigate } from '../hooks/useRoute';
import { DIFFICULTIES } from '../types/puzzle';
import { decodeBoard } from '../utils/storage';
import { isComplete } from '../utils/checkCompletion';

const PATTERNS = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, decorativePattern(d.size)]));

export function Home() {
  const [save] = useSave();
  const [settings, setSettings] = useState(false);

  const last = save.lastPuzzle ? getPuzzle(save.lastPuzzle) : undefined;
  const lastBoard = last ? decodeBoard(save.progress[last.id], last.size * last.size) : null;
  const canContinue = !!last && !!lastBoard && !isComplete(lastBoard, last.solution);

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-10 sm:px-6">
      <div className="flex justify-end pt-3 sm:pt-5">
        <ThemeToggle />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-4 flex flex-col items-center text-center sm:mt-8"
      >
        <Logo size={44} />
        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">Pixel Logic</h1>
        <p className="mt-3 bg-gradient-to-r from-blue-400 via-accent to-accent-2 bg-clip-text text-lg font-semibold text-transparent sm:text-xl">
          Reveal the picture. Solve the logic.
        </p>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-faint">
          Use the numbers to uncover hidden pixel-art pictures, one square at a time.
        </p>
      </motion.section>

      <section className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Choose a grid size">
        {DIFFICULTIES.map((d, i) => {
          const list = puzzlesFor(d.id);
          const done = list.filter((p) => save.completed[p.id]).length;
          return (
            <motion.button
              key={d.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06, duration: 0.35 }}
              onClick={() => navigate({ page: 'select', difficulty: d.id })}
              className="group flex flex-col items-center rounded-2xl border border-line bg-panel p-4 transition-all hover:-translate-y-1 hover:border-accent/60 hover:shadow-[var(--shadow)] sm:p-6"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-panel-2 sm:h-28 sm:w-28">
                <PixelPreview colors={PATTERNS[d.id]} px={72} className="transition-transform duration-300 group-hover:scale-105 sm:h-20 sm:w-20" rounded={false} />
              </div>
              <div className="mt-4 font-display text-2xl font-semibold text-ink">
                {d.size}×{d.size}
              </div>
              <div className="text-sm font-medium text-muted">{d.label}</div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-panel-2">
                <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2" style={{ width: `${(done / list.length) * 100}%` }} />
              </div>
              <div className="mt-1.5 text-[11px] text-faint">
                {done} / {list.length} solved
              </div>
            </motion.button>
          );
        })}
      </section>

      <section className="mx-auto mt-8 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        <HomeAction icon={<BookOpen className="h-5 w-5" />} label="How to Play" onClick={() => navigate({ page: 'how' })} />
        <HomeAction
          icon={<Play className="h-5 w-5" />}
          label="Continue Last Puzzle"
          sub={canContinue && last ? `${last.size}×${last.size} · #${puzzleNumber(last)}` : 'No puzzle in progress'}
          primary={canContinue}
          disabled={!canContinue}
          onClick={() => last && navigate({ page: 'play', id: last.id })}
        />
        <HomeAction icon={<Settings className="h-5 w-5" />} label="Settings" onClick={() => setSettings(true)} />
      </section>

      <SettingsDialog open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

function HomeAction(p: { icon: React.ReactNode; label: string; sub?: string; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={p.onClick}
      disabled={p.disabled}
      className={`flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all disabled:opacity-50 ${
        p.primary
          ? 'border-transparent bg-gradient-to-br from-accent to-accent-2 text-white shadow-lg shadow-accent/25 hover:brightness-110'
          : 'border-line bg-panel text-ink hover:border-accent/50 disabled:hover:border-line'
      }`}
    >
      {p.icon}
      <span className="flex flex-col items-start leading-tight">
        {p.label}
        {p.sub && <span className={`text-[11px] font-medium ${p.primary ? 'text-white/75' : 'text-faint'}`}>{p.sub}</span>}
      </span>
    </button>
  );
}
