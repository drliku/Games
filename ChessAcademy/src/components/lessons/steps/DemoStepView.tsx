"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import type { DemoStep } from "@/types/lesson";
import type { Square } from "@/types/chess";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { Button } from "@/components/ui/Button";
import { createGame } from "@/lib/chess/rules";
import { LessonStage, PanelBody, PanelHeader } from "../LessonStage";
import { StepFooter } from "../StepFooter";
import { toHighlightMap } from "../board-helpers";
import type { StepViewProps } from "./types";

const MOVE_DELAY = 900;

/** Plays a short, legal move sequence on the board. Movement by the learner is disabled. */
export function DemoStepView({ step, boardId, onContinue, continueLabel }: StepViewProps<DemoStep>) {
  const positions = useMemo(() => {
    const game = createGame(step.board.fen);
    const list: { fen: string; lastMove: { from: Square; to: Square } | null }[] = [{ fen: game.fen(), lastMove: null }];
    for (const m of step.moves) {
      const played = game.move(m);
      list.push({ fen: game.fen(), lastMove: { from: played.from as Square, to: played.to as Square } });
    }
    return list;
  }, [step]);

  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const play = useCallback(() => {
    clear();
    setFrame(0);
    setPlaying(true);
    positions.slice(1).forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setFrame(i + 1);
          if (i === positions.length - 2) setPlaying(false);
        }, MOVE_DELAY * (i + 1)),
      );
    });
  }, [positions]);

  useEffect(() => {
    const t = window.setTimeout(play, 400);
    return () => {
      window.clearTimeout(t);
      clear();
    };
  }, [play]);

  const finished = frame === positions.length - 1;
  const highlights = useMemo(() => (frame === 0 ? toHighlightMap(step.board.highlights) : {}), [frame, step.board.highlights]);

  return (
    <LessonStage
      board={
        <ChessBoard
          id={boardId}
          fen={positions[frame].fen}
          orientation={step.board.orientation}
          forceCoordinates={step.board.forceCoordinates}
          highlights={highlights}
          lastMove={positions[frame].lastMove}
          arrows={frame === 0 ? step.moves.map((m) => ({ from: m.from, to: m.to, tone: "gold" as const })).slice(0, 1) : undefined}
          interactive={false}
          label={`Demonstration: ${step.title}`}
        />
      }
      panel={
        <>
          <PanelHeader type="demo" title={step.title} />
          <PanelBody body={step.body} />
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
            <span className="flex-1 text-sm font-bold text-ink">{step.caption ?? "Demonstration"}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={play}
              disabled={playing}
              icon={finished ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
            >
              {playing ? "Playing…" : finished ? "Replay" : "Play"}
            </Button>
          </div>
        </>
      }
      footer={<StepFooter primaryLabel={continueLabel} onPrimary={onContinue} />}
    />
  );
}
