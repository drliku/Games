export interface LessonRecord {
  firstCompletedAt: string;
  lastCompletedAt: string;
  /** XP awarded on the first completion only. */
  xpEarned: number;
  timesCompleted: number;
  /** Fewest wrong attempts across all completions. */
  bestMistakes: number;
}

export interface PuzzleRecord {
  solvedAt: string;
  xpEarned: number;
  attempts: number;
}

export type ActivityKind = "lesson-completed" | "lesson-replayed" | "puzzle-solved" | "achievement";

export interface ActivityEntry {
  kind: ActivityKind;
  /** Lesson, puzzle or achievement id. */
  refId: string;
  at: string;
  xp: number;
}

export interface ProgressStats {
  correctAnswers: number;
  incorrectAttempts: number;
  challengesCompleted: number;
}

export interface ProgressData {
  lessons: Record<string, LessonRecord>;
  puzzles: Record<string, PuzzleRecord>;
  achievements: Record<string, string>; // id -> unlockedAt
  stats: ProgressStats;
  activity: ActivityEntry[];
  /** Local calendar days (YYYY-MM-DD) on which the learner finished something. */
  activeDays: string[];
}

export interface CompletionResult {
  lessonId: string;
  firstTime: boolean;
  xpAwarded: number;
  totalXp: number;
  mistakes: number;
  newAchievements: string[];
  nextLessonId: string | null;
}
