import { motion } from 'framer-motion';
import { CircleHelp, Grid3x3, Play, RotateCcw, Settings } from 'lucide-react';
import type { Nav } from '../App';
import { puzzles } from '../data/puzzles';
import { isInProgress, useSavedState } from '../hooks/usePuzzleProgress';

// The logo is a real crossword: CROSS down, WORD across, sharing the O.
const LOGO: { ch: string; r: number; c: number }[] = [
  { ch: 'C', r: 0, c: 1 },
  { ch: 'R', r: 1, c: 1 },
  { ch: 'W', r: 2, c: 0 },
  { ch: 'O', r: 2, c: 1 },
  { ch: 'R', r: 2, c: 2 },
  { ch: 'D', r: 2, c: 3 },
  { ch: 'S', r: 3, c: 1 },
  { ch: 'S', r: 4, c: 1 },
];

function Logo() {
  const size = 'clamp(34px, 9vw, 52px)';
  return (
    <div
      aria-hidden="true"
      className="relative"
      style={{ width: `calc(${size} * 4 + 18px)`, height: `calc(${size} * 5 + 24px)` }}
    >
      {LOGO.map((t, i) => (
        <motion.div
          key={i}
          className="cell-filled font-display absolute grid place-items-center rounded-[5px] font-bold"
          style={{
            width: size,
            height: size,
            left: `calc(${t.c} * (${size} + 6px))`,
            top: `calc(${t.r} * (${size} + 6px))`,
            fontSize: `calc(${size} * 0.52)`,
          }}
          initial={{ scale: 0, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ delay: 0.08 + i * 0.05, type: 'spring', stiffness: 420, damping: 22 }}
        >
          {t.ch}
        </motion.div>
      ))}
    </div>
  );
}

export default function Home({ nav }: { nav: Nav }) {
  const saved = useSavedState();
  const firstUnsolved = puzzles.find((p) => !saved.completed.includes(p.id)) ?? puzzles[0];
  const continueId =
    saved.lastPuzzle && isInProgress(saved, saved.lastPuzzle)
      ? saved.lastPuzzle
      : puzzles.find((p) => isInProgress(saved, p.id))?.id ?? null;
  const solved = saved.completed.length;

  const secondary =
    'flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 font-semibold text-slate-200 transition hover:bg-white/[0.08] active:scale-[0.98]';

  return (
    <main className="flex h-full flex-col items-center justify-center overflow-y-auto px-6 py-10">
      <Logo />
      {/* Wordmark laid out like The Brain Maze logo: a title line, then a rule leading into the second word. */}
      <motion.h1
        className="mt-8 flex flex-col font-bold uppercase leading-[0.95] tracking-[0.04em] text-[var(--a1)]"
        style={{ fontSize: 'clamp(44px, 13vw, 68px)' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        aria-label="Word Cross"
      >
        <span>Word</span>
        <span className="flex items-center gap-[0.22em]">
          <motion.span
            aria-hidden="true"
            className="block h-[0.09em] w-[1.6em] origin-left rounded-full bg-[var(--a1)]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.4, ease: 'easeOut' }}
          />
          Cross
        </span>
      </motion.h1>
      <motion.p
        className="mt-4 text-center text-lg text-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        Connect letters. Discover words.
      </motion.p>

      <motion.div
        className="mt-10 flex w-full max-w-xs flex-col gap-3"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {continueId && (
          <button
            onClick={() => nav.go({ name: 'game', id: continueId })}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--a1)]/40 bg-[var(--a1-soft)] px-4 py-3.5 font-semibold text-white transition hover:brightness-125 active:scale-[0.98]"
          >
            <RotateCcw size={20} aria-hidden="true" />
            Continue · Puzzle {puzzles.find((p) => p.id === continueId)?.number}
          </button>
        )}
        <button
          onClick={() => nav.go({ name: 'game', id: firstUnsolved.id })}
          className="accent-grad font-display flex items-center justify-center gap-3 rounded-2xl px-6 py-4 text-xl font-bold uppercase tracking-[0.12em] shadow-[0_10px_30px_-8px_var(--glow)] transition hover:brightness-110 active:scale-[0.98]"
        >
          <Play size={24} fill="currentColor" aria-hidden="true" />
          Play
        </button>
        <button onClick={() => nav.go({ name: 'select' })} className={secondary}>
          <Grid3x3 size={20} aria-hidden="true" />
          Puzzles
          <span className="ml-1 text-sm font-medium text-slate-400">
            {solved}/{puzzles.length}
          </span>
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={nav.openHelp} className={secondary}>
            <CircleHelp size={20} aria-hidden="true" />
            How to Play
          </button>
          <button onClick={nav.openSettings} className={secondary}>
            <Settings size={20} aria-hidden="true" />
            Settings
          </button>
        </div>
      </motion.div>
    </main>
  );
}
