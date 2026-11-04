"use client";

import { useMemo, useState } from "react";
import type { IdentifyPieceStep, SelectSquareStep } from "@/types/lesson";
import type { Square } from "@/types/chess";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { evaluatePieceIdentification, evaluateSquareSelection } from "@/lib/validation/step-evaluation";
import { useProgressStore } from "@/store/progress-store";
import { LessonStage, PanelBody, PanelHeader, TaskPrompt } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import { FeedbackBanner, HintList, useHints, type FeedbackState } from "../Feedback";
import { toHighlightMap } from "../board-helpers";
import type { StepViewProps } from "./types";

/** Handles both "click a square" and "click a piece" tasks. */
export function SquareStepView({
  step,
  boardId,
  solved,
  onSolved,
  onMistake,
  onContinue,
  continueLabel,
}: StepViewProps<SelectSquareStep | IdentifyPieceStep>) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [mark, setMark] = useState<{ square: Square; tone: "correct" | "wrong" } | null>(null);
  const hints = useHints(step.hints);
  const highlights = useMemo(() => toHighlightMap(step.board.highlights), [step.board.highlights]);

  const handleClick = (square: Square) => {
    if (solved) return;
    const result = step.type === "select-square" ? evaluateSquareSelection(step, square) : evaluatePieceIdentification(step, square);
    const correct = result.result === "correct";
    setMark({ square, tone: correct ? "correct" : "wrong" });
    setFeedback({ tone: correct ? "success" : "error", message: result.message, key: Date.now() });
    recordAnswer(correct);
    if (correct) onSolved();
    else onMistake();
  };

  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={step.board.fen}
          orientation={step.board.orientation}
          forceCoordinates={step.board.forceCoordinates}
          highlights={highlights}
          feedback={mark}
          interactive={!solved}
          allowDragging={false}
          onSquareClick={handleClick}
          label={`Exercise board: ${step.prompt}`}
        />
      }
      panel={
        <>
          <PanelHeader type={step.type} title={step.title} />
          <PanelBody body={step.body} examples={step.examples} />
          <TaskPrompt>{step.prompt}</TaskPrompt>
          <FeedbackBanner feedback={feedback} />
          {!solved && <HintList hints={hints.visible} />}
        </>
      }
      footer={
        <StepFooter
          primaryLabel={continueLabel}
          onPrimary={onContinue}
          primaryDisabled={!solved}
          primaryTone={solved ? "success" : "primary"}
          onHint={hints.reveal}
          hintDisabled={solved || !hints.canReveal}
          status={solved ? undefined : "Click a square on the board"}
        />
      }
    />
  );
}
