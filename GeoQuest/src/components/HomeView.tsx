"use client";

import { Flag as FlagIcon, Globe, Map as MapIcon, Shuffle, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllBest, type BestScore } from "@/lib/storage";
import { TOPICS } from "@/lib/topics";
import type { TopicId } from "@/lib/types";
import { useRandomQuiz } from "./Header";
import { TopicCard } from "./TopicCard";

export function HomeView() {
  const [best, setBest] = useState<Partial<Record<TopicId, BestScore>>>({});
  const randomQuiz = useRandomQuiz();

  useEffect(() => {
    setBest(getAllBest());
  }, []);

  const played = Object.keys(best).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <section className="relative pt-10 pb-10 text-center sm:pt-16 sm:pb-14">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-muted backdrop-blur"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" /> 10 quizzes · 1,000+ questions · no sign-up
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="font-display text-[2.6rem] leading-[0.95] text-balance sm:text-7xl"
        >
          <span className="block">How well do you know</span>
          <span className="mt-1 flex items-center justify-center gap-[0.3em] text-accent">
            <span className="brand-rule" aria-hidden /> the world?
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mx-auto mt-4 max-w-xl text-base text-pretty text-muted sm:text-lg"
        >
          Pick a geography test and start playing instantly. Flags, capitals, mountains, maps and more.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={randomQuiz}
            className="flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 font-semibold text-white shadow-lg shadow-accent/30 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Shuffle className="h-5 w-5" /> Random quiz
          </button>
          <Link
            href="/quiz/flags"
            className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-5 py-3 font-semibold transition hover:bg-surface-2"
          >
            <FlagIcon className="h-5 w-5 text-accent" /> Guess the Flag
          </Link>
          <Link
            href="/map"
            className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-5 py-3 font-semibold transition hover:bg-surface-2"
          >
            <MapIcon className="h-5 w-5 text-accent" /> Explore the map
          </Link>
        </motion.div>
      </section>

      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="flex items-center gap-2.5 font-display text-2xl sm:text-3xl">
          <Globe className="h-6 w-6 text-accent" /> Geography tests
        </h2>
        {played > 0 && (
          <span className="text-sm text-muted">
            {played}/{TOPICS.length} played
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t, i) => (
          <TopicCard key={t.id} topic={t} best={best[t.id]} index={i} wide={t.id === "mixed"} />
        ))}
      </div>
    </div>
  );
}
