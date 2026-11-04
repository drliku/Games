"use client";

import { CheckCircle2 } from "lucide-react";
import type { CompleteStep } from "@/types/lesson";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { EMPTY_FEN } from "@/lib/chess/rules";
import { LessonStage, PanelBody, PanelHeader } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import type { StepViewProps } from "./types";

export function CompleteStepView({ step, boardId, fallbackBoard, onContinue, continueLabel }: StepViewProps<CompleteStep>) {
  const board = step.board ?? fallbackBoard ?? { fen: EMPTY_FEN, mode: "display" as const };
  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={board.fen}
          orientation={board.orientation}
          forceCoordinates={board.forceCoordinates}
          interactive={false}
          label="Lesson recap board"
        />
      }
      panel={
        <>
          <PanelHeader type="complete" title={step.title} />
          <PanelBody body={step.body} />
          <ul className="mt-5 space-y-2.5">
            {step.recap.map((r) => (
              <li key={r} className="flex gap-3 rounded-2xl bg-muted px-4 py-3 animate-slide-up">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" strokeWidth={2.4} />
                <span className="text-[15px] font-semibold leading-snug text-ink">{r}</span>
              </li>
            ))}
          </ul>
        </>
      }
      footer={<StepFooter primaryLabel={continueLabel} onPrimary={onContinue} primaryTone="success" />}
    />
  );
}
