"use client";

import { useMemo } from "react";
import { useProgressStore } from "@/store/progress-store";
import { useHydrationStore } from "@/store/hydration-store";
import {
  currentCategory,
  currentStreak,
  levelInfo,
  nextLessonId,
  overallProgress,
  totalXp,
} from "@/lib/progression/progression";

export function useHydrated(): boolean {
  return useHydrationStore((s) => s.hydrated);
}

/** All learner-facing numbers, derived from saved progress. */
export function useProgressSummary() {
  const progress = useProgressStore((s) => s.progress);
  const hydrated = useHydrated();
  return useMemo(() => {
    const xp = totalXp(progress);
    return {
      hydrated,
      progress,
      xp,
      level: levelInfo(xp),
      streak: currentStreak(progress.activeDays),
      overall: overallProgress(progress),
      category: currentCategory(progress),
      nextLessonId: nextLessonId(progress),
    };
  }, [progress, hydrated]);
}
