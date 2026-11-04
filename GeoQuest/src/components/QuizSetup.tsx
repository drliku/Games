"use client";

import { ArrowLeft, Layers, ListChecks, MousePointerClick, Play, Trophy } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { availableCount, DIFFICULTIES, QUESTION_COUNTS } from "@/lib/quiz-engine";
import { getBest, type BestScore } from "@/lib/storage";
import type { TopicMeta } from "@/lib/topics";
import type { CountryMode, Difficulty, QuizSettings } from "@/lib/types";
import { TopicIcon } from "./TopicIcon";

const DIFFICULTY_INFO: Record<Difficulty, { label: string; hint: string; color: string }> = {
  easy: { label: "Easy", hint: "Well-known places", color: "from-emerald-400 to-teal-500" },
  medium: { label: "Medium", hint: "A real challenge", color: "from-sky-400 to-indigo-500" },
  hard: { label: "Hard", hint: "For true experts", color: "from-fuchsia-500 to-purple-600" },
};

const MODES: { id: CountryMode; label: string; hint: string; icon: typeof ListChecks }[] = [
  { id: "choice", label: "Name it", hint: "Pick from four names", icon: ListChecks },
  { id: "click", label: "Find it", hint: "Click it on the map", icon: MousePointerClick },
  { id: "both", label: "Both", hint: "A mix of each", icon: Layers },
];

export function QuizSetup({
  topic,
  initial,
  onStart,
}: {
  topic: TopicMeta;
  initial: QuizSettings;
  onStart: (settings: QuizSettings) => void;
}) {
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.difficulty);
  const [count, setCount] = useState<number>(initial.count);
  const [mode, setMode] = useState<CountryMode>(initial.mode ?? "both");
  const [best, setBest] = useState<BestScore | undefined>();

  useEffect(() => setBest(getBest(topic.id)), [topic.id]);

  const available = useMemo(() => {
    const out = {} as Record<Difficulty, number>;
    for (const d of DIFFICULTIES) out[d] = availableCount(topic.id, d, mode);
    return out;
  }, [topic.id, mode]);

  const max = available[difficulty];
  const effective = Math.min(count, max);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> All quizzes
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-black/10"
      >
        <div className={`relative bg-gradient-to-br ${topic.gradient} px-6 py-7 text-white sm:px-8`}>
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
              <TopicIcon icon={topic.icon} className="h-7 w-7" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold sm:text-3xl">{topic.title}</h1>
              <p className="mt-1 text-sm text-white/85">{topic.description}</p>
            </div>
          </div>
          {best && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20">
              <Trophy className="h-3.5 w-3.5 text-amber-300" /> Personal best {best.score.toLocaleString()} pts · {best.correct}/{best.total} on{" "}
              {best.difficulty}
            </div>
          )}
        </div>

        <div className="space-y-7 p-6 sm:p-8">
          {topic.id === "countries" && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">Mode</legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {MODES.map((m) => (
                  <OptionTile key={m.id} active={mode === m.id} onClick={() => setMode(m.id)}>
                    <m.icon className="mx-auto mb-1.5 h-5 w-5" />
                    <span className="block font-semibold">{m.label}</span>
                    <span className="block text-xs text-muted">{m.hint}</span>
                  </OptionTile>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">Difficulty</legend>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {DIFFICULTIES.map((d) => (
                <OptionTile key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>
                  <span className={`mx-auto mb-2 block h-1.5 w-10 rounded-full bg-gradient-to-r ${DIFFICULTY_INFO[d].color}`} />
                  <span className="block font-semibold">{DIFFICULTY_INFO[d].label}</span>
                  <span className="block text-xs text-muted">{DIFFICULTY_INFO[d].hint}</span>
                </OptionTile>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">Number of questions</legend>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {QUESTION_COUNTS.map((n) => (
                <OptionTile key={n} active={count === n} onClick={() => setCount(n)}>
                  <span className="block font-display text-2xl font-bold">{n}</span>
                  <span className="block text-xs text-muted">{n > max ? `max ${max}` : "questions"}</span>
                </OptionTile>
              ))}
            </div>
            {count > max && (
              <p className="mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-500 ring-1 ring-amber-500/25">
                There are {max} unique {DIFFICULTY_INFO[difficulty].label.toLowerCase()} questions in this quiz, so you&apos;ll play all {max} —
                no repeats.
              </p>
            )}
          </fieldset>

          <button
            type="button"
            onClick={() => onStart({ topic: topic.id, difficulty, count: effective, mode: topic.id === "countries" ? mode : undefined })}
            disabled={effective === 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent via-accent-3 to-accent-2 px-6 py-4 font-display text-lg font-bold text-white shadow-xl shadow-accent-3/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
          >
            <Play className="h-5 w-5 fill-current" /> Start Quiz
            <span className="font-sans text-sm font-medium text-white/80">· {effective} questions</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function OptionTile({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-2xl border px-2 py-3.5 text-center text-sm transition sm:px-3 ${
        active
          ? "border-accent bg-accent/10 text-fg shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_25%,transparent)]"
          : "border-line bg-surface-2/50 text-fg hover:border-accent/40 hover:bg-surface-2"
      }`}
    >
      {children}
    </button>
  );
}
