"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { buildSession, DIFFICULTIES, topicUsesMap } from "@/lib/quiz-engine";
import { getBest, recordResult, saveLastResult } from "@/lib/storage";
import { TOPIC_BY_ID } from "@/lib/topics";
import type { CountryMode, Difficulty, Question, QuizResult, QuizSettings, TopicId } from "@/lib/types";
import { clearStartParam, currentSearchParams } from "@/lib/url";
import { loadWorldIds } from "@/lib/world";
import { QuizPlayer } from "./QuizPlayer";
import { QuizSetup } from "./QuizSetup";

type Phase = { name: "setup" } | { name: "loading" } | { name: "playing"; settings: QuizSettings; questions: Question[]; run: number };

function readQuery(topic: TopicId): { settings: QuizSettings; autostart: boolean } {
  const params = currentSearchParams();
  const d = params.get("d") as Difficulty | null;
  const n = Number(params.get("n"));
  const m = params.get("m") as CountryMode | null;
  return {
    settings: {
      topic,
      difficulty: d && DIFFICULTIES.includes(d) ? d : "medium",
      count: [10, 20, 50].includes(n) || (n > 0 && n <= 50) ? n : 10,
      mode: m === "choice" || m === "click" || m === "both" ? m : "both",
    },
    autostart: params.get("start") === "1",
  };
}

export function QuizClient({ topic }: { topic: TopicId }) {
  const meta = TOPIC_BY_ID.get(topic)!;
  const router = useRouter();
  const [initial, setInitial] = useState<QuizSettings>({ topic, difficulty: "medium", count: 10, mode: "both" });
  const [phase, setPhase] = useState<Phase>({ name: "setup" });
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(
    async (settings: QuizSettings) => {
      setError(null);
      setInitial(settings);
      let mapIds: Set<string> | undefined;
      if (topicUsesMap(settings.topic)) {
        setPhase({ name: "loading" });
        try {
          mapIds = await loadWorldIds("50m");
        } catch (e) {
          if (settings.topic === "countries") {
            setError(e instanceof Error ? e.message : "Could not load the world map.");
            setPhase({ name: "setup" });
            return;
          }
          // Mixed quiz still works without the map — map questions are skipped.
          mapIds = new Set();
        }
      }
      const questions = buildSession(settings, mapIds);
      setPhase({ name: "playing", settings, questions, run: Date.now() });
      window.scrollTo({ top: 0 });
    },
    [],
  );

  // Read ?d=hard&n=20&start=1 so "Play again" and "Random quiz" can jump straight in.
  useEffect(() => {
    const { settings, autostart } = readQuery(topic);
    setInitial(settings);
    if (autostart) {
      void start(settings);
      clearStartParam();
    }
  }, [topic, start]);

  const finish = useCallback(
    (result: QuizResult) => {
      if (phase.name !== "playing") return;
      const previousBest = getBest(result.topic);
      const isNewBest = recordResult(result);
      saveLastResult({ result, isNewBest, previousBest, settings: phase.settings });
      router.push("/results");
    },
    [phase, router],
  );

  if (phase.name === "playing") {
    return (
      <QuizPlayer
        key={phase.run}
        topic={meta}
        settings={phase.settings}
        questions={phase.questions}
        onFinish={finish}
        onQuit={() => setPhase({ name: "setup" })}
      />
    );
  }

  if (phase.name === "loading") {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex items-center gap-3 text-muted">
          <span className="h-3 w-3 animate-ping rounded-full bg-accent" /> Preparing your quiz…
        </div>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="mx-auto mt-6 max-w-2xl rounded-xl bg-bad/10 px-4 py-3 text-sm text-bad ring-1 ring-bad/30">{error}</div>
      )}
      <QuizSetup key={`${initial.difficulty}-${initial.count}-${initial.mode}`} topic={meta} initial={initial} onStart={start} />
    </>
  );
}
