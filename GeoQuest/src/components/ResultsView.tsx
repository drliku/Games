"use client";

import { Check, Flame, LayoutGrid, Percent, RotateCcw, Star, Trophy, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ratingFor } from "@/lib/quiz-engine";
import { readLastResult, type StoredLastResult } from "@/lib/storage";
import { TOPIC_BY_ID } from "@/lib/topics";
import { Confetti } from "./Confetti";
import { TopicIcon } from "./TopicIcon";

export function ResultsView() {
  const router = useRouter();
  const [data, setData] = useState<StoredLastResult | null | undefined>(undefined);

  useEffect(() => {
    setData(readLastResult());
  }, []);

  if (data === undefined) return <div className="min-h-[60vh]" />;

  if (!data) {
    return (
      <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold">No results yet</h1>
          <p className="mt-2 text-muted">Finish a quiz and your score will appear here.</p>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-accent-3 px-5 py-3 font-semibold text-white">
            <LayoutGrid className="h-5 w-5" /> Choose a test
          </Link>
        </div>
      </div>
    );
  }

  const { result, isNewBest, previousBest, settings } = data;
  const topic = TOPIC_BY_ID.get(result.topic);
  const incorrect = result.total - result.correct;
  const accuracy = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const rating = ratingFor(accuracy);
  const celebrate = accuracy >= 80;

  const playAgain = () => {
    const params = new URLSearchParams({ d: settings.difficulty, n: String(settings.count), start: "1" });
    if (settings.mode) params.set("m", settings.mode);
    router.push(`/quiz/${settings.topic}?${params.toString()}`);
  };

  return (
    <div className="relative mx-auto max-w-2xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
      {celebrate && <Confetti />}

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-black/15"
      >
        <div className={`relative bg-gradient-to-br ${topic?.gradient ?? "from-accent-3 to-accent-2"} px-6 pt-8 pb-10 text-center text-white`}>
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
            {topic && <TopicIcon icon={topic.icon} className="h-3.5 w-3.5" />}
            {topic?.title} · <span className="capitalize">{result.difficulty}</span>
          </div>

          <ScoreRing accuracy={accuracy} />

          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-4 font-display text-3xl font-extrabold sm:text-4xl"
            data-testid="rating"
          >
            {rating.label}
          </motion.h1>
          <p className="mt-1 text-white/85">{rating.blurb}</p>

          {isNewBest && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 260, damping: 16 }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-bold text-amber-950 shadow-lg"
            >
              <Trophy className="h-4 w-4" /> New personal best!
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4 sm:p-6">
          <StatTile icon={<Star className="h-5 w-5 text-amber-400" />} label="Final score" value={result.score.toLocaleString()} testId="final-score" />
          <StatTile icon={<Check className="h-5 w-5 text-good" />} label="Correct" value={String(result.correct)} testId="final-correct" />
          <StatTile icon={<X className="h-5 w-5 text-bad" />} label="Incorrect" value={String(incorrect)} testId="final-incorrect" />
          <StatTile icon={<Percent className="h-5 w-5 text-accent" />} label="Accuracy" value={`${accuracy}%`} testId="final-accuracy" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-6 pb-2 text-sm text-muted">
          <span className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-orange-400" /> Best streak: <strong className="text-fg">{result.bestStreak}</strong>
          </span>
          {previousBest && !isNewBest && (
            <span className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-amber-400" /> Personal best: <strong className="text-fg">{previousBest.score.toLocaleString()}</strong>
            </span>
          )}
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
          <button
            type="button"
            onClick={playAgain}
            data-testid="play-again"
            className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent via-accent-3 to-accent-2 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99]"
          >
            <RotateCcw className="h-5 w-5" /> Play again
          </button>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface-2 px-6 py-3.5 font-semibold transition hover:border-accent/40"
          >
            <LayoutGrid className="h-5 w-5" /> Choose another test
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function StatTile({ icon, label, value, testId }: { icon: ReactNode; label: string; value: string; testId: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2/60 p-4 text-center">
      <div className="mx-auto mb-1.5 grid h-9 w-9 place-items-center rounded-xl bg-surface">{icon}</div>
      <div className="font-display text-2xl font-bold tabular-nums" data-testid={testId}>
        {value}
      </div>
      <div className="text-xs font-medium tracking-wide text-muted uppercase">{label}</div>
    </div>
  );
}

function ScoreRing({ accuracy }: { accuracy: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto h-36 w-36">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="10" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="white"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - accuracy / 100) }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="font-display text-4xl font-extrabold">{accuracy}%</span>
      </div>
    </div>
  );
}
