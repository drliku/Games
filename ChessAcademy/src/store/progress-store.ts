"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CompletionResult, ProgressData } from "@/types/progress";
import { applyLessonCompletion, applyPuzzleSolved, emptyProgress } from "@/lib/progression/progression";
import { sanitizeProgress } from "@/lib/storage/sanitize";
import { STORAGE_KEYS, safeJSONStorage } from "@/lib/storage/persist";

export const PROGRESS_SCHEMA_VERSION = 1;

interface ProgressStore {
  progress: ProgressData;
  completeLesson: (lessonId: string, mistakes: number) => CompletionResult;
  solvePuzzle: (puzzleId: string, attempts: number) => { xpAwarded: number; granted: string[] };
  /** Records one answer in a lesson or puzzle. */
  recordAnswer: (correct: boolean) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      progress: emptyProgress(),
      completeLesson: (lessonId, mistakes) => {
        const { progress, result } = applyLessonCompletion(get().progress, lessonId, mistakes);
        set({ progress });
        return result;
      },
      solvePuzzle: (puzzleId, attempts) => {
        const { progress, xpAwarded, granted } = applyPuzzleSolved(get().progress, puzzleId, attempts);
        set({ progress });
        return { xpAwarded, granted };
      },
      recordAnswer: (correct) =>
        set(({ progress }) => ({
          progress: {
            ...progress,
            stats: {
              ...progress.stats,
              correctAnswers: progress.stats.correctAnswers + (correct ? 1 : 0),
              incorrectAttempts: progress.stats.incorrectAttempts + (correct ? 0 : 1),
              challengesCompleted: progress.stats.challengesCompleted + (correct ? 1 : 0),
            },
          },
        })),
      resetProgress: () => set({ progress: emptyProgress() }),
    }),
    {
      name: STORAGE_KEYS.progress,
      version: PROGRESS_SCHEMA_VERSION,
      storage: safeJSONStorage,
      skipHydration: true,
      partialize: (s) => ({ progress: s.progress }),
      // Future schema changes add cases here. Unknown versions fall back to sanitising.
      migrate: (persisted) => ({ progress: sanitizeProgress((persisted as { progress?: unknown })?.progress) }),
      merge: (persisted, current) => ({
        ...current,
        progress: sanitizeProgress((persisted as { progress?: unknown } | undefined)?.progress),
      }),
    },
  ),
);
