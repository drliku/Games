"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { puzzleStep, type Puzzle } from "@/data/puzzles";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useMoveLine } from "@/components/chess/use-move-line";
import { FeedbackBanner, HintList } from "@/components/lessons/Feedback";
import { StepFooter } from "@/components/lessons/StepFooter";
import { Badge } from "@/components/ui/Badge";
import { useProgressStore } from "@/store/progress-store";

export function puzzleThemeLabel(puzzle: Puzzle): string {
  if (puzzle.theme === "material") return "Win material";
  const n = "mateIn" in puzzle.proof ? puzzle.proof.mateIn : 1;
  return `Mate in ${n}`;
}

const LEVEL_TONE = { Beginner: "brand", Intermediate: "gold", Advanced: "purple" } as const;

export function PuzzlePlayer({ puzzle, onNext }: { puzzle: Puzzle; onNext?: () => void }) {
  const [attempt, setAttempt] = useState(0);
  return <PuzzleRun key={`${puzzle.id}-${attempt}`} puzzle={puzzle} onNext={onNext} onRestart={() => setAttempt((a) => a + 1)} />;
}

function PuzzleRun({ puzzle, onNext, onRestart }: { puzzle: Puzzle; onNext?: () => void; onRestart: () => void }) {
  const record = useProgressStore((s) => s.progress.puzzles[puzzle.id]);
  const solvePuzzle = useProgressStore((s) => s.solvePuzzle);
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const step = useMemo(() => puzzleStep(puzzle), [puzzle]);
  const [solved, setSolved] = useState(false);
  const [earned, setEarned] = useState(0);
  const [hint, setHint] = useState(false);
  const mistakes = useRef(0);

  const line = useMoveLine(step, {
    solved,
    onSolved: () => {
      setSolved(true);
      setEarned(solvePuzzle(puzzle.id, mistakes.current + 1).xpAwarded);
    },
    onMistake: () => {
      mistakes.current += 1;
    },
    onAnswer: recordAnswer,
  });
  const { interaction } = line;
  const sideToMove = puzzle.fen.split(" ")[1] === "b" ? "black" : "white";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="mx-auto w-full max-w-[600px]">
        <ChessBoard
          id={`puzzle-${puzzle.id}`}
          fen={line.fen}
          orientation={sideToMove}
          selected={interaction.selected}
          legalTargets={interaction.targets}
          lastMove={line.lastMove}
          feedback={line.mark}
          interactive={!solved && !line.busy}
          canDragPiece={interaction.canDrag}
          onSquareClick={interaction.handleSquareClick}
          onPieceDrop={interaction.handleDrop}
          promotion={interaction.promotion}
          label={`Puzzle: ${puzzle.title}`}
        />
      </div>
      <div className="flex flex-col">
        <div className="flex-1 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone={LEVEL_TONE[puzzle.level]}>{puzzle.level}</Badge>
            <Badge>{puzzleThemeLabel(puzzle)}</Badge>
            <Badge>{sideToMove === "white" ? "White to move" : "Black to move"}</Badge>
            {record && (
              <Badge tone="brand" icon={<CheckCircle2 className="size-3.5" />}>
                Solved
              </Badge>
            )}
          </div>
          <h2 className="font-display text-2xl text-ink">{puzzle.title}</h2>
          <p className="mt-2 text-[15.5px] font-semibold leading-relaxed text-ink">{line.stage === 0 ? puzzle.objective : line.prompt}</p>
          {line.stages > 1 && (
            <p className="mt-2 text-sm font-bold text-ink-faint">
              Move {Math.min(line.stage + 1, line.stages)} of {line.stages}
            </p>
          )}
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-faint">
            <Sparkles className="size-4 text-gold-strong" />
            {solved && earned ? `+${earned} XP earned!` : record ? `${record.xpEarned} XP earned` : `${puzzle.xpReward} XP for your first solve`}
          </p>
          <FeedbackBanner feedback={line.feedback} />
          {hint && !solved && <HintList hints={[puzzle.hint]} />}
        </div>
        <div className="mt-4">
          <StepFooter
            primaryLabel={solved ? (onNext ? "Next puzzle" : "Solved") : "Restart"}
            onPrimary={solved ? () => onNext?.() : onRestart}
            primaryDisabled={solved ? !onNext : line.atStart && !line.mark}
            primaryTone={solved ? "success" : "primary"}
            onHint={() => setHint(true)}
            hintDisabled={hint || solved}
            onReset={solved ? onRestart : undefined}
          />
        </div>
      </div>
    </div>
  );
}
