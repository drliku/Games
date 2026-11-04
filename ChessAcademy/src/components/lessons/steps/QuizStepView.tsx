"use client";

import { useMemo, useRef, useState } from "react";
import { clsx } from "clsx";
import { Check, X } from "lucide-react";
import type { QuizStep } from "@/types/lesson";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { evaluateQuiz } from "@/lib/validation/step-evaluation";
import { useProgressStore } from "@/store/progress-store";
import { LessonStage, PanelBody, PanelHeader } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import { FeedbackBanner, HintList, useHints, type FeedbackState } from "../Feedback";
import { EMPTY_BOARD, toHighlightMap } from "../board-helpers";
import type { StepViewProps } from "./types";

export function QuizStepView({ step, boardId, fallbackBoard, solved, onSolved, onMistake, onContinue, continueLabel }: StepViewProps<QuizStep>) {
  const board = step.board ?? fallbackBoard ?? EMPTY_BOARD;
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const [choice, setChoice] = useState<string | null>(null);
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const counter = useRef(0);
  const hints = useHints(step.hints);
  const highlights = useMemo(() => toHighlightMap(board.highlights), [board]);

  const check = () => {
    if (!choice) return;
    const result = evaluateQuiz(step, choice);
    const correct = result.result === "correct";
    setFeedback({ tone: correct ? "success" : "error", message: result.message, key: ++counter.current });
    recordAnswer(correct);
    if (correct) onSolved();
    else {
      setWrong((w) => new Set(w).add(choice));
      onMistake();
      setChoice(null);
    }
  };

  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={board.fen}
          orientation={board.orientation}
          forceCoordinates={board.forceCoordinates}
          highlights={highlights}
          arrows={board.arrows}
          interactive={false}
          label="Diagram for the question"
        />
      }
      panel={
        <>
          <PanelHeader type="quiz" title={step.title} />
          <PanelBody body={step.body} examples={step.examples} />
          <p className="mt-5 text-[16px] font-bold text-ink">{step.question}</p>
          <div className="mt-3 grid gap-2" role="radiogroup" aria-label={step.question}>
            {step.options.map((o) => {
              const isCorrect = solved && o.id === step.correctOptionId;
              const isWrong = wrong.has(o.id);
              const selected = choice === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={solved || isWrong}
                  onClick={() => setChoice(o.id)}
                  className={clsx(
                    "press flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-[15px] font-semibold",
                    isCorrect && "border-success bg-success-soft text-ink",
                    isWrong && "border-danger/30 bg-danger-soft/50 text-ink-faint line-through decoration-1",
                    !isCorrect && !isWrong && selected && "border-purple bg-purple-soft text-ink",
                    !isCorrect && !isWrong && !selected && "border-line bg-surface text-ink hover:border-line-strong",
                    solved && !isCorrect && "opacity-60",
                  )}
                >
                  <span
                    className={clsx(
                      "grid size-6 shrink-0 place-items-center rounded-full border-2",
                      isCorrect ? "border-success bg-success text-white" : isWrong ? "border-danger/40 text-danger" : selected ? "border-purple bg-purple text-white" : "border-line-strong",
                    )}
                  >
                    {isCorrect && <Check className="size-3.5" strokeWidth={3} />}
                    {isWrong && <X className="size-3.5" strokeWidth={3} />}
                  </span>
                  {o.label}
                </button>
              );
            })}
          </div>
          <FeedbackBanner feedback={feedback} />
          {!solved && <HintList hints={hints.visible} />}
        </>
      }
      footer={
        <StepFooter
          primaryLabel={solved ? continueLabel : "Check answer"}
          onPrimary={solved ? onContinue : check}
          primaryDisabled={!solved && !choice}
          primaryTone={solved ? "success" : "primary"}
          onHint={hints.reveal}
          hintDisabled={solved || !hints.canReveal}
        />
      }
    />
  );
}
