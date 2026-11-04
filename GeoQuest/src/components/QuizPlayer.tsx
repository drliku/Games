"use client";

import { ArrowRight, Check, Flame, Lightbulb, MousePointerClick, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { COUNTRIES, COUNTRY_BY_ID } from "@/data/countries";
import { pointsFor } from "@/lib/quiz-engine";
import type { TopicMeta } from "@/lib/topics";
import { TOPIC_BY_ID } from "@/lib/topics";
import type { AnswerRecord, Question, QuizResult, QuizSettings } from "@/lib/types";
import { Flag } from "./Flag";
import { useSettings } from "./SettingsProvider";
import { WikiImage } from "./WikiImage";
import { WorldMap } from "./WorldMap";

const LETTERS = ["A", "B", "C", "D"];
const NAME_TO_ID = new Map(COUNTRIES.map((c) => [c.name, c.id]));

interface Props {
  topic: TopicMeta;
  settings: QuizSettings;
  questions: Question[];
  onFinish: (result: QuizResult) => void;
  onQuit: () => void;
}

export function QuizPlayer({ topic, settings, questions, onFinish, onQuit }: Props) {
  const { play } = useSettings();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [chosenId, setChosenId] = useState<string | null>(null); // for map clicks
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [lastPoints, setLastPoints] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const q = questions[index];
  const answered = chosen !== null;
  const isCorrect = answered && chosen === q.answer;
  const isLast = index === questions.length - 1;
  const correctCount = answers.filter((a) => a.correct).length;

  useEffect(() => {
    setImageFailed(false);
  }, [index]);

  const submit = useCallback(
    (value: string, mapId: string | null = null) => {
      if (chosen !== null) return;
      const correct = value === q.answer;
      setChosen(value);
      setChosenId(mapId);
      const nextStreak = correct ? streak + 1 : 0;
      const pts = correct ? pointsFor(q.difficulty, nextStreak) : 0;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setScore((s) => s + pts);
      setLastPoints(pts);
      setAnswers((a) => [...a, { questionId: q.id, correct, chosen: value, answer: q.answer }]);
      play(correct ? "correct" : "wrong");
    },
    [chosen, q, streak, play],
  );

  const next = useCallback(() => {
    if (!answered) return;
    if (isLast) {
      play("finish");
      onFinish({
        topic: settings.topic,
        difficulty: settings.difficulty,
        mode: settings.mode,
        total: questions.length,
        correct: answers.filter((a) => a.correct).length,
        score,
        bestStreak,
        finishedAt: Date.now(),
        answers,
      });
      return;
    }
    setIndex((i) => i + 1);
    setChosen(null);
    setChosenId(null);
    setLastPoints(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [answered, isLast, play, onFinish, settings, questions.length, answers, score, bestStreak]);

  // Keyboard: 1–4 / A–D to answer, Enter / → for next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!answered && q.kind === "choice" && q.options) {
        const k = e.key.toUpperCase();
        const i = /^[1-4]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
        if (i >= 0 && i < q.options.length) submit(q.options[i]);
      } else if (answered && (e.key === "Enter" || e.key === "ArrowRight")) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, q, submit, next]);

  const handleMapClick = (id: string, name: string) => {
    if (answered || q.kind !== "map-click") return;
    const country = COUNTRY_BY_ID.get(id);
    submit(id === q.map?.target ? q.answer : country?.name ?? name ?? "Unknown", id);
  };

  const questionTopic = TOPIC_BY_ID.get(q.topic);
  const prompt = imageFailed && q.image?.fallbackPrompt ? q.image.fallbackPrompt : q.prompt;
  const progress = ((index + (answered ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-4 pb-16 sm:px-6 sm:pt-8">
      {/* HUD */}
      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Quit quiz"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:text-fg"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-muted sm:text-sm">
            <span className="truncate">
              {topic.title} · <span className="capitalize">{settings.difficulty}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              Question {index + 1} / {questions.length}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent via-accent-3 to-accent-2"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Stat icon={<Star className="h-4 w-4 text-amber-400" />} label="Score" value={score.toLocaleString()} testId="score" />
          <Stat icon={<Check className="h-4 w-4 text-good" />} label="Correct" value={`${correctCount}`} testId="correct" />
        </div>
        <AnimatePresence>
          {streak >= 2 && (
            <motion.div
              key={streak}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1.5 text-sm font-bold text-orange-400 ring-1 ring-orange-500/30"
            >
              <Flame className="h-4 w-4" /> {streak} streak
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id + index}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-black/10">
            <QuestionMedia
              q={q}
              answered={answered}
              isCorrect={isCorrect}
              chosen={chosen}
              chosenId={chosenId}
              onMapClick={handleMapClick}
              onImageFailed={() => setImageFailed(true)}
              imageFailed={imageFailed}
            />
            <div className="p-5 sm:p-7">
              {settings.topic === "mixed" && questionTopic && (
                <span className="mb-2 inline-block rounded-full bg-accent-2/15 px-2.5 py-0.5 text-xs font-semibold text-accent-2">
                  {questionTopic.title}
                </span>
              )}
              <h2 className="text-xl leading-snug font-bold text-balance sm:text-2xl" data-testid="prompt">
                {prompt}
              </h2>
              {q.kind === "map-click" && !answered && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                  <MousePointerClick className="h-4 w-4" /> Tap a country on the map. Drag to pan, pinch or use the buttons to zoom.
                </p>
              )}
            </div>
          </div>

          {q.kind === "choice" && q.options && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {q.options.map((opt, i) => {
                const isAnswer = opt === q.answer;
                const isChosen = opt === chosen;
                const state = !answered ? "idle" : isAnswer ? "correct" : isChosen ? "wrong" : "dim";
                return (
                  <motion.button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => submit(opt)}
                    data-testid="option"
                    data-state={state}
                    animate={state === "wrong" ? { x: [0, -6, 6, -4, 4, 0] } : state === "correct" ? { scale: [1, 1.03, 1] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`group flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition ${
                      state === "idle"
                        ? "border-line bg-surface hover:-translate-y-0.5 hover:border-accent-3/60 hover:bg-surface-2 active:translate-y-0"
                        : state === "correct"
                          ? "border-good bg-good/15 text-fg"
                          : state === "wrong"
                            ? "border-bad bg-bad/15 text-fg"
                            : "border-line bg-surface opacity-55"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${
                        state === "correct"
                          ? "bg-good text-white"
                          : state === "wrong"
                            ? "bg-bad text-white"
                            : "bg-surface-2 text-muted group-hover:bg-accent-3 group-hover:text-white"
                      }`}
                    >
                      {state === "correct" ? <Check className="h-4 w-4" /> : state === "wrong" ? <X className="h-4 w-4" /> : LETTERS[i]}
                    </span>
                    <span className="min-w-0 flex-1">{opt}</span>
                  </motion.button>
                );
              })}
            </div>
          )}

          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`mt-4 rounded-3xl border p-5 sm:p-6 ${isCorrect ? "border-good/40 bg-good/10" : "border-bad/40 bg-bad/10"}`}
                data-testid="feedback"
                data-correct={isCorrect ? "true" : "false"}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={`flex items-center gap-1.5 font-display text-lg font-bold ${isCorrect ? "text-good" : "text-bad"}`}>
                    {isCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                    {isCorrect ? "Correct!" : "Not quite"}
                  </span>
                  {isCorrect && lastPoints > 0 && <span className="text-sm font-semibold text-amber-400">+{lastPoints} pts</span>}
                </div>
                {!isCorrect && (
                  <p className="mt-1.5 text-sm">
                    {q.kind === "map-click" && chosen ? <>You picked {chosen}. </> : null}
                    The answer is <strong>{q.answer}</strong>.
                  </p>
                )}
                {q.image?.reveal && (
                  <p className="mt-1.5 text-sm text-muted">
                    Pictured: <strong className="text-fg">{q.image.reveal}</strong>
                  </p>
                )}
                <p className="mt-3 flex gap-2 text-sm leading-relaxed text-fg/90">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{q.explanation}</span>
                </p>
                {q.map?.reveal && q.map.reveal.length > 0 && (
                  <WorldMap correct={q.map.reveal} focus={q.map.reveal} controls={false} className="mt-4 aspect-[2/1] w-full" ariaLabel="Map showing the answer" />
                )}
                <button
                  type="button"
                  onClick={next}
                  autoFocus
                  data-testid="next"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent-3 to-accent-2 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99] sm:w-auto"
                >
                  {isLast ? "See results" : "Next question"} <ArrowRight className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Stat({ icon, label, value, testId }: { icon: ReactNode; label: string; value: string; testId: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm">
      {icon}
      <span className="hidden text-muted sm:inline">{label}</span>
      <span className="font-bold tabular-nums" data-testid={testId}>
        {value}
      </span>
    </div>
  );
}

function QuestionMedia({
  q,
  answered,
  isCorrect,
  chosen,
  chosenId,
  onMapClick,
  onImageFailed,
  imageFailed,
}: {
  q: Question;
  answered: boolean;
  isCorrect: boolean;
  chosen: string | null;
  chosenId: string | null;
  onMapClick: (id: string, name: string) => void;
  onImageFailed: () => void;
  imageFailed: boolean;
}) {
  // Map for "which country is highlighted" and "find it on the map".
  const mapState = useMemo(() => {
    if (!q.map?.highlight && !q.map?.target) return null;
    const target = q.map.target ?? q.map.highlight?.[0] ?? "";
    if (!answered) {
      return { highlight: q.map.highlight, correct: undefined, wrong: undefined, focus: q.map.highlight ?? null };
    }
    const wrongId = isCorrect ? null : q.kind === "map-click" ? chosenId : chosen ? NAME_TO_ID.get(chosen) ?? null : null;
    const correctIds = q.map.highlight ?? [target];
    return {
      highlight: undefined,
      correct: correctIds,
      wrong: wrongId ? [wrongId] : undefined,
      focus: wrongId ? [...correctIds, wrongId] : correctIds,
    };
  }, [q, answered, isCorrect, chosen, chosenId]);

  if (mapState) {
    return (
      <WorldMap
        interactive={q.kind === "map-click" && !answered}
        highlight={mapState.highlight}
        correct={mapState.correct}
        wrong={mapState.wrong}
        focus={mapState.focus}
        onCountryClick={onMapClick}
        className="aspect-[4/3] w-full rounded-none border-0 border-b sm:aspect-[2/1]"
        ariaLabel={q.kind === "map-click" ? "Interactive world map — click a country" : "World map with a highlighted country"}
      />
    );
  }

  if (q.flag) {
    return (
      <div className="border-b border-line bg-gradient-to-br from-surface-2 to-bg-2 px-6 py-8 sm:py-10">
        <Flag code={q.flag} className="mx-auto aspect-[4/3] w-[min(78%,340px)] rounded-xl shadow-2xl ring-1 ring-black/10" />
      </div>
    );
  }

  if (q.image && !imageFailed) {
    return (
      <WikiImage
        title={q.image.wiki}
        alt={q.image.alt}
        width={1024}
        onUnavailable={onImageFailed}
        className="aspect-[16/9] w-full border-b border-line bg-surface-2"
      />
    );
  }

  return null;
}
