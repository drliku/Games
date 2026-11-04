import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck, Circle, Hash, Palette, Shapes, Type, Eye } from "lucide-react";
import type { PuzzleType } from "../types/puzzle";
import { PUZZLE_TYPES } from "../generators/puzzleGenerator";
import { useDailyChallenge } from "../hooks/useGame";
import { GameScreen } from "./GameScreen";

const TYPE_LABEL: Record<PuzzleType, string> = {
  number: "Numbers",
  letter: "Letters",
  shape: "Shapes",
  color: "Colors",
  visual: "Visual logic",
};

const TYPE_ICON: Record<PuzzleType, typeof Hash> = {
  number: Hash,
  letter: Type,
  shape: Shapes,
  color: Palette,
  visual: Eye,
};

function formatDate(key: string) {
  const d = new Date(`${key}T00:00:00Z`);
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

interface Props {
  onPlayUnlimited: () => void;
  onComplete: () => void;
}

export function DailyChallenge({ onPlayUnlimited, onComplete }: Props) {
  const daily = useDailyChallenge();

  useEffect(() => {
    if (daily.complete) onComplete();
  }, [daily.complete, onComplete]);

  if (daily.complete) {
    return <DailySummary date={daily.date} attempts={daily.attempts} onPlayUnlimited={onPlayUnlimited} />;
  }

  const isLast = daily.index === daily.total - 1;
  return (
    <GameScreen
      {...daily}
      roundKey={`daily-${daily.date}-${daily.index}`}
      nextLabel={isLast ? "See Results" : "Next Puzzle"}
      top={
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
            Daily Challenge · {formatDate(daily.date)}
          </p>
          <div className="flex items-center gap-1.5" aria-label={`Puzzle ${daily.index + 1} of ${daily.total}`}>
            {Array.from({ length: daily.total }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i < daily.attempts.length
                    ? "w-5 bg-emerald-500"
                    : i === daily.index
                      ? "w-8 bg-accent dark:bg-accent-dark"
                      : "w-5 bg-zinc-200 dark:bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>
      }
    />
  );
}

function DailySummary({
  date,
  attempts,
  onPlayUnlimited,
}: {
  date: string;
  attempts: number[];
  onPlayUnlimited: () => void;
}) {
  const totalTries = attempts.reduce((sum, a) => sum + a + 1, 0);
  const firstTry = attempts.filter((a) => a === 0).length;
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="card mx-auto w-full max-w-md p-6 text-center sm:p-8"
    >
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
        <CalendarCheck size={24} />
      </span>
      <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">Daily Challenge Complete!</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{formatDate(date)}</p>

      <p className="mt-5 text-zinc-600 dark:text-zinc-300">
        You solved all 5 puzzles in <strong className="text-ink dark:text-white">{totalTries} attempts</strong>
        {firstTry === 5 ? " — every one on the first try." : `, ${firstTry} on the first try.`}
      </p>

      <ul className="mt-6 space-y-2 text-left">
        {PUZZLE_TYPES.map((type, i) => {
          const Icon = TYPE_ICON[type];
          const tries = (attempts[i] ?? 0) + 1;
          return (
            <li
              key={type}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm dark:border-zinc-700"
            >
              <Icon size={16} className="text-zinc-400" />
              <span className="font-medium">{TYPE_LABEL[type]}</span>
              <span className="ml-auto flex items-center gap-1" aria-label={`${tries} attempt${tries === 1 ? "" : "s"}`}>
                {Array.from({ length: Math.min(tries, 6) }, (_, k) => (
                  <Circle
                    key={k}
                    size={10}
                    className={k === tries - 1 ? "fill-emerald-500 text-emerald-500" : "fill-rose-400 text-rose-400"}
                  />
                ))}
                <span className="ml-1.5 w-16 text-right text-zinc-500 dark:text-zinc-400">
                  {tries === 1 ? "1st try" : `${tries} tries`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">New puzzles arrive at midnight UTC.</p>
      <button type="button" onClick={onPlayUnlimited} className="btn-primary mt-5 w-full">
        Play unlimited puzzles <ArrowRight size={18} />
      </button>
    </motion.section>
  );
}
