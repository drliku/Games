"use client";

import Link from "next/link";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import { ProgressBar } from "@/components/ui/Progress";

export function LessonHeader({
  lessonNumber,
  title,
  stepIndex,
  stepCount,
  onPrevious,
}: {
  lessonNumber: number;
  title: string;
  stepIndex: number;
  stepCount: number;
  onPrevious?: () => void;
}) {
  const percent = (stepIndex / Math.max(1, stepCount - 1)) * 100;
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link
          href="/learn"
          className="press grid size-10 shrink-0 place-items-center rounded-xl text-ink-soft hover:bg-muted hover:text-ink"
          aria-label="Back to the learning map"
        >
          <ArrowLeft className="size-5" strokeWidth={2.4} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <p className="truncate text-sm font-extrabold text-ink">
              <span className="text-ink-faint">Lesson {lessonNumber} · </span>
              {title}
            </p>
            <p className="shrink-0 text-xs font-bold text-ink-faint" aria-live="polite">
              Step {stepIndex + 1} of {stepCount}
            </p>
          </div>
          <ProgressBar value={percent} label="Lesson progress" />
        </div>
        <button
          type="button"
          onClick={onPrevious}
          disabled={!onPrevious}
          className="press hidden h-10 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-bold text-ink-soft hover:bg-muted disabled:invisible sm:inline-flex"
        >
          <ChevronLeft className="size-4" />
          Previous
        </button>
      </div>
    </header>
  );
}
