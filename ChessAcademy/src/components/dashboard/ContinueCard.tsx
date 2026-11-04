"use client";

import { ArrowRight, Clock, Puzzle, Sparkles } from "lucide-react";
import { getLesson, getSlot } from "@/data/lessons";
import { categoryTint, getCategory } from "@/data/categories";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import type { BoardSetup } from "@/types/lesson";

function previewBoard(lessonId: string): BoardSetup | undefined {
  const lesson = getLesson(lessonId);
  for (const s of lesson?.steps ?? []) if ("board" in s && s.board && s.board.fen.split("/").join("") !== "8".repeat(8)) return s.board;
  return lesson?.steps.find((s) => "board" in s && s.board)?.board as BoardSetup | undefined;
}

export function ContinueCard({ nextLessonId, completedCount }: { nextLessonId: string | null; completedCount: number }) {
  if (!nextLessonId) {
    return (
      <Card className="overflow-hidden p-6 sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">All caught up</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">You&apos;ve finished every available lesson</h2>
        <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-ink-soft">
          More lessons are being written. Until then, sharpen your skills with puzzles or explore the free practice board.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/puzzles" size="lg" icon={<Puzzle className="size-[18px]" />}>
            Solve puzzles
          </ButtonLink>
          <ButtonLink href="/learn" variant="secondary" size="lg">
            Review lessons
          </ButtonLink>
        </div>
      </Card>
    );
  }

  const lesson = getLesson(nextLessonId)!;
  const slot = getSlot(nextLessonId)!;
  const category = getCategory(lesson.categoryId)!;
  const board = previewBoard(nextLessonId);
  const starting = completedCount === 0;

  return (
    <Card className="@container overflow-hidden">
      <div className="grid gap-0 @2xl:grid-cols-[1fr_260px]">
        <div className="flex flex-col p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg" style={{ background: categoryTint(category), color: category.theme.accent }}>
              <CategoryIcon name={category.icon} className="size-3.5" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-ink-faint">
              {starting ? "Your first lesson" : "Up next"} · Lesson {slot.order}
            </span>
          </div>
          <h2 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[32px]">{lesson.title}</h2>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">{lesson.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-ink-faint" />
              About {lesson.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-4 text-gold-strong" />
              {lesson.xpReward} XP
            </span>
          </div>
          <div className="mt-auto pt-7">
            <ButtonLink href={`/lesson/${lesson.id}`} size="lg" iconRight={<ArrowRight className="size-[18px]" strokeWidth={2.6} />} className="w-full sm:w-auto">
              {starting ? "Start Learning" : "Continue Learning"}
            </ButtonLink>
          </div>
        </div>
        {board && (
          <div className="hidden items-center justify-center border-l border-line bg-muted p-6 @2xl:flex">
            <div className="w-full">
              <ChessBoard id="dashboard-preview" fen={board.fen} orientation={board.orientation} interactive={false} label="Preview of the next lesson" />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
