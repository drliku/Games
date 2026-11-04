"use client";

import { useMemo } from "react";
import type { InfoStep } from "@/types/lesson";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { LessonStage, PanelBody, PanelHeader } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import { EMPTY_BOARD, demonstrationTargets, toHighlightMap } from "../board-helpers";
import type { StepViewProps } from "./types";

export function InfoStepView({ step, boardId, fallbackBoard, onContinue, continueLabel }: StepViewProps<InfoStep>) {
  const board = step.board ?? fallbackBoard ?? EMPTY_BOARD;
  const highlights = useMemo(() => toHighlightMap(board.highlights), [board]);
  const targets = useMemo(() => demonstrationTargets(board), [board]);

  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={board.fen}
          orientation={board.orientation}
          forceCoordinates={board.forceCoordinates}
          highlights={highlights}
          legalTargets={targets}
          arrows={board.arrows}
          interactive={false}
          label={`Diagram: ${step.title}`}
        />
      }
      panel={
        <>
          <PanelHeader type="info" title={step.title} />
          <PanelBody body={step.body} examples={step.examples} />
        </>
      }
      footer={<StepFooter primaryLabel={continueLabel} onPrimary={onContinue} />}
    />
  );
}
