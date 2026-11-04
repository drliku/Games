import type { ActivityEntry, LessonRecord, ProgressData, PuzzleRecord } from "@/types/progress";
import { getLesson } from "@/data/lessons";
import { getPuzzle } from "@/data/puzzles";
import { getAchievement } from "@/data/achievements";
import { emptyProgress } from "@/lib/progression/progression";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isIso = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));
const nonNegInt = (v: unknown, fallback = 0) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback;

/**
 * Turns anything read from storage into valid ProgressData. Unknown lessons,
 * malformed records and impossible XP values are dropped instead of crashing.
 * XP is re-derived from the authored lesson/puzzle rewards.
 */
export function sanitizeProgress(raw: unknown): ProgressData {
  const base = emptyProgress();
  if (!isObj(raw)) return base;

  if (isObj(raw.lessons)) {
    for (const [id, rec] of Object.entries(raw.lessons)) {
      const lesson = getLesson(id);
      if (!lesson || !isObj(rec) || !isIso(rec.firstCompletedAt)) continue;
      const record: LessonRecord = {
        firstCompletedAt: rec.firstCompletedAt,
        lastCompletedAt: isIso(rec.lastCompletedAt) ? rec.lastCompletedAt : rec.firstCompletedAt,
        xpEarned: lesson.xpReward,
        timesCompleted: Math.max(1, nonNegInt(rec.timesCompleted, 1)),
        bestMistakes: nonNegInt(rec.bestMistakes, 0),
      };
      base.lessons[id] = record;
    }
  }

  if (isObj(raw.puzzles)) {
    for (const [id, rec] of Object.entries(raw.puzzles)) {
      const puzzle = getPuzzle(id);
      if (!puzzle || !isObj(rec) || !isIso(rec.solvedAt)) continue;
      const record: PuzzleRecord = { solvedAt: rec.solvedAt, xpEarned: puzzle.xpReward, attempts: Math.max(1, nonNegInt(rec.attempts, 1)) };
      base.puzzles[id] = record;
    }
  }

  if (isObj(raw.achievements)) {
    for (const [id, at] of Object.entries(raw.achievements)) {
      if (getAchievement(id) && isIso(at)) base.achievements[id] = at;
    }
  }

  if (isObj(raw.stats)) {
    base.stats = {
      correctAnswers: nonNegInt(raw.stats.correctAnswers),
      incorrectAttempts: nonNegInt(raw.stats.incorrectAttempts),
      challengesCompleted: nonNegInt(raw.stats.challengesCompleted),
    };
  }

  if (Array.isArray(raw.activity)) {
    const kinds = new Set(["lesson-completed", "lesson-replayed", "puzzle-solved", "achievement"]);
    base.activity = raw.activity
      .filter(
        (e): e is ActivityEntry =>
          isObj(e) && typeof e.kind === "string" && kinds.has(e.kind) && typeof e.refId === "string" && isIso(e.at),
      )
      .map((e) => ({ kind: e.kind, refId: e.refId, at: e.at, xp: nonNegInt(e.xp) }))
      .slice(0, 30);
  }

  if (Array.isArray(raw.activeDays)) {
    base.activeDays = [...new Set(raw.activeDays.filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))];
  }

  // Achievements must be backed by real progress; drop any that are not.
  for (const id of Object.keys(base.achievements)) {
    if (!getAchievement(id)!.isEarned(base)) delete base.achievements[id];
  }

  return base;
}
