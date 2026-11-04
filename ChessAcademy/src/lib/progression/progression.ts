import type { ActivityEntry, CompletionResult, ProgressData } from "@/types/progress";
import { CATEGORIES, TOTAL_PLANNED_LESSONS, getCategory } from "@/data/categories";
import { getCategorySlots, getLearningPath, getLesson, getSlot } from "@/data/lessons";
import { ACHIEVEMENTS } from "@/data/achievements";
import { getPuzzle } from "@/data/puzzles";
import type { Category } from "@/types/curriculum";

export const XP_PER_LEVEL = 50;
const MAX_ACTIVITY = 30;

export function emptyProgress(): ProgressData {
  return {
    lessons: {},
    puzzles: {},
    achievements: {},
    stats: { correctAnswers: 0, incorrectAttempts: 0, challengesCompleted: 0 },
    activity: [],
    activeDays: [],
  };
}

/**
 * Total XP is always derived from first-time rewards, so replays and
 * tampered counters can never inflate it.
 */
export function totalXp(p: ProgressData): number {
  const lessonXp = Object.values(p.lessons).reduce((s, l) => s + l.xpEarned, 0);
  const puzzleXp = Object.values(p.puzzles).reduce((s, z) => s + z.xpEarned, 0);
  return lessonXp + puzzleXp;
}

export function levelInfo(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return { level, xpIntoLevel: into, xpForNext: XP_PER_LEVEL, percent: (into / XP_PER_LEVEL) * 100 };
}

export type LessonState = "completed" | "current" | "available" | "locked" | "upcoming";

/** The first playable lesson not yet completed, or null when everything playable is done. */
export function nextLessonId(p: ProgressData): string | null {
  return getLearningPath().find((l) => !p.lessons[l.id])?.id ?? null;
}

/**
 * A playable lesson unlocks once every earlier lesson in the learning path has
 * been completed. Upcoming slots are never unlocked.
 */
export function isLessonUnlocked(lessonId: string, p: ProgressData): boolean {
  const path = getLearningPath();
  const index = path.findIndex((l) => l.id === lessonId);
  if (index === -1) return false;
  return path.slice(0, index).every((l) => p.lessons[l.id]);
}

export function lessonState(lessonId: string, p: ProgressData): LessonState {
  const slot = getSlot(lessonId);
  if (!slot || slot.status === "upcoming" || !getLesson(lessonId)) return "upcoming";
  if (p.lessons[lessonId]) return "completed";
  if (!isLessonUnlocked(lessonId, p)) return "locked";
  return nextLessonId(p) === lessonId ? "current" : "available";
}

export interface CategoryProgress {
  category: Category;
  completed: number;
  playable: number;
  planned: number;
  /** Completion relative to the full planned lesson count. */
  percent: number;
  status: "in-progress" | "not-started" | "coming-soon" | "complete";
}

export function categoryProgress(category: Category, p: ProgressData): CategoryProgress {
  const slots = getCategorySlots(category.id);
  const playable = slots.filter((s) => s.status === "playable").length;
  const completed = slots.filter((s) => p.lessons[s.id]).length;
  const percent = category.plannedLessons ? (completed / category.plannedLessons) * 100 : 0;
  let status: CategoryProgress["status"];
  if (playable === 0) status = "coming-soon";
  else if (completed === category.plannedLessons) status = "complete";
  else if (completed > 0) status = "in-progress";
  else status = "not-started";
  return { category, completed, playable, planned: category.plannedLessons, percent, status };
}

export function overallProgress(p: ProgressData) {
  const completed = getLearningPath().filter((l) => p.lessons[l.id]).length;
  return {
    completed,
    planned: TOTAL_PLANNED_LESSONS,
    playable: getLearningPath().length,
    percent: (completed / TOTAL_PLANNED_LESSONS) * 100,
  };
}

/** The category of the next lesson to study; the last category with content if everything is done. */
export function currentCategory(p: ProgressData): Category {
  const next = nextLessonId(p);
  if (next) return getCategory(getLesson(next)!.categoryId)!;
  const path = getLearningPath();
  const last = path[path.length - 1];
  return (last && getCategory(last.categoryId)) || CATEGORIES[0];
}

/* ---------------------------- Dates & streaks ---------------------------- */

export function localDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayNumber(day: string): number {
  return Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

/** Consecutive active days ending today (or yesterday, so the streak survives until the day ends). */
export function currentStreak(activeDays: string[], today: Date = new Date()): number {
  const set = new Set(activeDays);
  const todayN = dayNumber(localDay(today));
  let cursor = set.has(localDay(today)) ? todayN : todayN - 1;
  let streak = 0;
  const byNumber = new Set([...set].map(dayNumber));
  while (byNumber.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

/* ------------------------------- Mutations ------------------------------- */

function withActivity(p: ProgressData, entry: ActivityEntry, now: Date): ProgressData {
  const day = localDay(now);
  return {
    ...p,
    activity: [entry, ...p.activity].slice(0, MAX_ACTIVITY),
    activeDays: p.activeDays.includes(day) ? p.activeDays : [...p.activeDays, day],
  };
}

/** Grants any achievements whose condition is now met. Returns ids granted by this call. */
export function grantAchievements(p: ProgressData, now: Date): { progress: ProgressData; granted: string[] } {
  const granted = ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && a.isEarned(p)).map((a) => a.id);
  if (granted.length === 0) return { progress: p, granted };
  const at = now.toISOString();
  let next: ProgressData = { ...p, achievements: { ...p.achievements } };
  for (const id of granted) {
    next.achievements[id] = at;
    next = { ...next, activity: [{ kind: "achievement" as const, refId: id, at, xp: 0 }, ...next.activity].slice(0, MAX_ACTIVITY) };
  }
  return { progress: next, granted };
}

export function applyLessonCompletion(
  p: ProgressData,
  lessonId: string,
  mistakes: number,
  now: Date = new Date(),
): { progress: ProgressData; result: CompletionResult } {
  const lesson = getLesson(lessonId);
  if (!lesson) throw new Error(`Unknown lesson ${lessonId}`);
  if (!isLessonUnlocked(lessonId, p)) throw new Error(`Lesson ${lessonId} is locked`);

  const at = now.toISOString();
  const existing = p.lessons[lessonId];
  const firstTime = !existing;
  const xpAwarded = firstTime ? lesson.xpReward : 0;

  let next: ProgressData = {
    ...p,
    lessons: {
      ...p.lessons,
      [lessonId]: existing
        ? {
            ...existing,
            lastCompletedAt: at,
            timesCompleted: existing.timesCompleted + 1,
            bestMistakes: Math.min(existing.bestMistakes, mistakes),
          }
        : { firstCompletedAt: at, lastCompletedAt: at, xpEarned: xpAwarded, timesCompleted: 1, bestMistakes: mistakes },
    },
  };
  next = withActivity(next, { kind: firstTime ? "lesson-completed" : "lesson-replayed", refId: lessonId, at, xp: xpAwarded }, now);
  const { progress, granted } = grantAchievements(next, now);

  return {
    progress,
    result: {
      lessonId,
      firstTime,
      xpAwarded,
      totalXp: totalXp(progress),
      mistakes,
      newAchievements: granted,
      nextLessonId: nextLessonId(progress),
    },
  };
}

export function applyPuzzleSolved(
  p: ProgressData,
  puzzleId: string,
  attempts: number,
  now: Date = new Date(),
): { progress: ProgressData; xpAwarded: number; granted: string[] } {
  const puzzle = getPuzzle(puzzleId);
  if (!puzzle) throw new Error(`Unknown puzzle ${puzzleId}`);
  if (p.puzzles[puzzleId]) return { progress: p, xpAwarded: 0, granted: [] };
  const at = now.toISOString();
  let next: ProgressData = {
    ...p,
    puzzles: { ...p.puzzles, [puzzleId]: { solvedAt: at, xpEarned: puzzle.xpReward, attempts } },
  };
  next = withActivity(next, { kind: "puzzle-solved", refId: puzzleId, at, xp: puzzle.xpReward }, now);
  const { progress, granted } = grantAchievements(next, now);
  return { progress, xpAwarded: puzzle.xpReward, granted };
}
