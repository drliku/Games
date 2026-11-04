"use client";

import { useMemo } from "react";
import type { MoveStep } from "@/types/lesson";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useMoveLine } from "@/components/chess/use-move-line";
import { useProgressStore } from "@/store/progress-store";
import { LessonStage, PanelBody, PanelHeader, TaskPrompt } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import { FeedbackBanner, HintList, useHints } from "../Feedback";
import { toHighlightMap } from "../board-helpers";
import type { StepViewProps } from "./types";

/** A chess-move challenge, optionally several moves long (see useMoveLine). */
export function MoveStepView({ step, boardId, solved, onSolved, onMistake, onContinue, continueLabel }: StepViewProps<MoveStep>) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const hints = useHints(step.hints);
  const line = useMoveLine(step, { solved, onSolved, onMistake, onAnswer: recordAnswer });
  const { interaction } = line;
  const movable = step.movableSquares;

  const showDots = step.showLegalMoves || hints.shown > 0;
  const highlights = useMemo(() => {
    const map = solved || line.stage > 0 ? {} : toHighlightMap(step.board.highlights);
    // Gently mark the piece(s) the learner should move until one is picked up.
    if (!solved && !interaction.selected && movable && line.atStart) for (const sq of movable) map[sq] ??= "focus";
    return map;
  }, [step.board.highlights, solved, line.stage, interaction.selected, movable, line.atStart]);

  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={line.fen}
          orientation={step.board.orientation}
          forceCoordinates={step.board.forceCoordinates}
          highlights={highlights}
          selected={interaction.selected}
          legalTargets={showDots ? interaction.targets : []}
          lastMove={line.lastMove}
          feedback={line.mark}
          arrows={line.atStart ? step.board.arrows : undefined}
          interactive={!solved && !line.busy}
          canDragPiece={interaction.canDrag}
          onSquareClick={interaction.handleSquareClick}
          onPieceDrop={interaction.handleDrop}
          promotion={interaction.promotion}
          label={`Exercise board: ${line.prompt}`}
        />
      }
      panel={
        <>
          <PanelHeader type="move" title={step.title} />
          <PanelBody body={step.body} examples={step.examples} />
          <TaskPrompt>{line.prompt}</TaskPrompt>
          {line.stages > 1 && (
            <p className="mt-3 text-sm font-bold text-ink-faint">
              Move {Math.min(line.stage + 1, line.stages)} of {line.stages}
            </p>
          )}
          <FeedbackBanner feedback={line.feedback} />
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
          onReset={line.restart}
          resetDisabled={solved || line.busy || (line.atStart && !line.mark)}
          status={solved ? undefined : "Click a piece, then a square, or drag it"}
        />
      }
    />
  );
}
