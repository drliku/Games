"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { CheckCircle2, Circle } from "lucide-react";
import { PUZZLES, type PuzzleLevel } from "@/data/puzzles";
import { useProgressSummary } from "@/hooks/use-progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { PuzzlePlayer, puzzleThemeLabel } from "./PuzzlePlayer";

const LEVELS: PuzzleLevel[] = ["Beginner", "Intermediate", "Advanced"];

export function PuzzleBrowser() {
  const { progress, hydrated } = useProgressSummary();
  const [level, setLevel] = useState<PuzzleLevel>("Beginner");
  const [selectedId, setSelectedId] = useState(PUZZLES[0].id);

  if (!hydrated) return <Skeleton className="h-[520px]" />;

  const list = PUZZLES.filter((p) => p.level === level);
  const puzzle = list.find((p) => p.id === selectedId) ?? list[0];
  const index = list.indexOf(puzzle);
  const next = list[index + 1];

  const chooseLevel = (l: PuzzleLevel) => {
    setLevel(l);
    const pool = PUZZLES.filter((p) => p.level === l);
    // Start at the first unsolved puzzle of that level.
    setSelectedId((pool.find((p) => !progress.puzzles[p.id]) ?? pool[0]).id);
  };

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Puzzle level" className="flex flex-wrap gap-2">
        {LEVELS.map((l) => {
          const pool = PUZZLES.filter((p) => p.level === l);
          const solved = pool.filter((p) => progress.puzzles[p.id]).length;
          return (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={l === level}
              onClick={() => chooseLevel(l)}
              className={clsx(
                "press flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-extrabold",
                l === level ? "border-brand bg-brand-soft text-ink" : "border-line bg-surface text-ink-soft hover:border-line-strong",
              )}
            >
              {l}
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-ink-soft">
                {solved}/{pool.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={`${level} puzzles`}>
        {list.map((p, i) => {
          const solved = !!progress.puzzles[p.id];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              aria-current={p.id === puzzle.id}
              className={clsx(
                "press flex w-[190px] shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left",
                p.id === puzzle.id ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-line-strong",
              )}
            >
              {solved ? <CheckCircle2 className="size-5 shrink-0 text-success" /> : <Circle className="size-5 shrink-0 text-ink-faint" />}
              <span className="min-w-0">
                <span className="block text-[11px] font-bold text-ink-faint">
                  {i + 1}. {puzzleThemeLabel(p)}
                </span>
                <span className="block truncate text-sm font-extrabold text-ink">{p.title}</span>
              </span>
            </button>
          );
        })}
      </div>

      <PuzzlePlayer key={puzzle.id} puzzle={puzzle} onNext={next ? () => setSelectedId(next.id) : undefined} />
    </div>
  );
}
