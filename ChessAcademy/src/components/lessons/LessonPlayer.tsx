"use client";

import { useCallback, useMemo, useState } from "react";
import type { BoardSetup, Lesson } from "@/types/lesson";
import { isInteractiveStep } from "@/types/lesson";
import type { CompletionResult } from "@/types/progress";
import { useProgressStore } from "@/store/progress-store";
import { LessonHeader } from "./LessonHeader";
import { StepRenderer } from "./StepRenderer";
import { CompletionModal } from "./CompletionModal";

/**
 * Runs any data-driven lesson. Steps are rendered by type; the learner can only
 * advance past an interactive step after solving it.
 */
export function LessonPlayer({ lesson, lessonNumber }: { lesson: Lesson; lessonNumber: number }) {
  const completeLesson = useProgressStore((s) => s.completeLesson);
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [mistakes, setMistakes] = useState(0);
  const [completion, setCompletion] = useState<CompletionResult | null>(null);

  const step = lesson.steps[index];
  const isLast = index === lesson.steps.length - 1;

  const fallbackBoard = useMemo<BoardSetup | undefined>(() => {
    for (let i = index - 1; i >= 0; i--) {
      const s = lesson.steps[i];
      if ("board" in s && s.board) return s.board;
    }
    return undefined;
  }, [index, lesson.steps]);

  const onSolved = useCallback(() => setSolved((s) => ({ ...s, [step.id]: true })), [step.id]);
  const onMistake = useCallback(() => setMistakes((m) => m + 1), []);

  const onContinue = useCallback(() => {
    if (isInteractiveStep(step) && !solved[step.id]) return;
    if (isLast) {
      setCompletion(completeLesson(lesson.id, mistakes));
      return;
    }
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  }, [step, solved, isLast, completeLesson, lesson.id, mistakes]);

  const continueLabel = isLast ? "Finish lesson" : "Continue";

  return (
    <div className="min-h-dvh">
      <LessonHeader
        lessonNumber={lessonNumber}
        title={lesson.title}
        stepIndex={index}
        stepCount={lesson.steps.length}
        onPrevious={index > 0 && !completion ? () => setIndex((i) => i - 1) : undefined}
      />
      <StepRenderer
        key={`${step.id}-${index}`}
        step={step}
        boardId={`lesson-${lesson.id}`}
        fallbackBoard={fallbackBoard}
        solved={!!solved[step.id]}
        onSolved={onSolved}
        onMistake={onMistake}
        onContinue={onContinue}
        continueLabel={continueLabel}
      />
      {completion && <CompletionModal result={completion} lessonTitle={lesson.title} onClose={() => setCompletion(null)} />}
    </div>
  );
}
