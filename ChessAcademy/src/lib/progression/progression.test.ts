import { describe, expect, it } from "vitest";
import {
  applyLessonCompletion,
  applyPuzzleSolved,
  currentStreak,
  emptyProgress,
  isLessonUnlocked,
  lessonState,
  nextLessonId,
  overallProgress,
  totalXp,
} from "./progression";
import { sanitizeProgress } from "@/lib/storage/sanitize";
import { getAllSlots, getLearningPath } from "@/data/lessons";

const ids = getLearningPath().map((l) => l.id);
// Every planned lesson is written now, so fall back to an id with no slot or content.
// Both must be reported as "upcoming" and never unlock.
const upcoming = getAllSlots().find((s) => s.status === "upcoming")?.id ?? "not-yet-written";

describe("unlocking", () => {
  it("only lesson 1 is open at the start", () => {
    const p = emptyProgress();
    expect(nextLessonId(p)).toBe(ids[0]);
    expect(lessonState(ids[0], p)).toBe("current");
    for (const id of ids.slice(1)) expect(lessonState(id, p)).toBe("locked");
    expect(lessonState(upcoming, p)).toBe("upcoming");
  });

  it("completing a lesson unlocks the next one", () => {
    const { progress, result } = applyLessonCompletion(emptyProgress(), ids[0], 0);
    expect(result.firstTime).toBe(true);
    expect(result.xpAwarded).toBe(10);
    expect(result.nextLessonId).toBe(ids[1]);
    expect(lessonState(ids[0], progress)).toBe("completed");
    expect(lessonState(ids[1], progress)).toBe("current");
    expect(lessonState(ids[2], progress)).toBe("locked");
  });

  it("refuses to complete a locked lesson", () => {
    expect(() => applyLessonCompletion(emptyProgress(), ids[3], 0)).toThrow(/locked/);
    expect(isLessonUnlocked(upcoming, emptyProgress())).toBe(false);
  });
});

describe("XP", () => {
  it("is awarded once per lesson; replays do not add XP", () => {
    let p = applyLessonCompletion(emptyProgress(), ids[0], 2).progress;
    const replay = applyLessonCompletion(p, ids[0], 0);
    p = replay.progress;
    expect(replay.result.firstTime).toBe(false);
    expect(replay.result.xpAwarded).toBe(0);
    expect(totalXp(p)).toBe(10);
    expect(p.lessons[ids[0]].timesCompleted).toBe(2);
    expect(p.lessons[ids[0]].bestMistakes).toBe(0);
  });

  it("puzzles award XP once", () => {
    let p = applyPuzzleSolved(emptyProgress(), "p-back-rank-mate", 1).progress;
    const again = applyPuzzleSolved(p, "p-back-rank-mate", 1);
    p = again.progress;
    expect(again.xpAwarded).toBe(0);
    expect(totalXp(p)).toBe(5);
  });

  it("completing every playable lesson yields 10 XP each and grants achievements", () => {
    let p = emptyProgress();
    const granted: string[] = [];
    for (const id of ids) {
      const r = applyLessonCompletion(p, id, 1);
      p = r.progress;
      granted.push(...r.result.newAchievements);
    }
    expect(totalXp(p)).toBe(ids.length * 10);
    expect(granted).toEqual(expect.arrayContaining(["first-move", "getting-started", "chess-explorer"]));
    expect(granted).not.toContain("flawless");
    expect(nextLessonId(p)).toBeNull();
    expect(overallProgress(p).completed).toBe(ids.length);
  });
});

describe("storage sanitising", () => {
  it("falls back to empty progress for garbage", () => {
    for (const raw of [null, 42, "x", [], { lessons: "nope" }]) {
      expect(sanitizeProgress(raw)).toEqual(emptyProgress());
    }
  });

  it("drops unknown lessons, recomputes XP and removes unearned achievements", () => {
    const p = sanitizeProgress({
      lessons: {
        "c1-01-chessboard": { firstCompletedAt: "2026-01-01T00:00:00.000Z", xpEarned: 9999, timesCompleted: 3, bestMistakes: 1 },
        "fake-lesson": { firstCompletedAt: "2026-01-01T00:00:00.000Z", xpEarned: 50 },
      },
      achievements: { "first-move": "2026-01-01T00:00:00.000Z", "chess-explorer": "2026-01-01T00:00:00.000Z", bogus: "x" },
      stats: { correctAnswers: -5, incorrectAttempts: 2 },
    });
    expect(Object.keys(p.lessons)).toEqual(["c1-01-chessboard"]);
    expect(totalXp(p)).toBe(10);
    expect(Object.keys(p.achievements)).toEqual(["first-move"]);
    expect(p.stats.correctAnswers).toBe(0);
    expect(p.stats.incorrectAttempts).toBe(2);
  });

  it("round-trips real progress", () => {
    const p = applyLessonCompletion(emptyProgress(), ids[0], 0).progress;
    expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
});

describe("streaks", () => {
  it("counts consecutive days ending today or yesterday", () => {
    const today = new Date(2026, 9, 16, 12);
    expect(currentStreak([], today)).toBe(0);
    expect(currentStreak(["2026-10-14", "2026-10-15", "2026-10-16"], today)).toBe(3);
    expect(currentStreak(["2026-10-14", "2026-10-15"], today)).toBe(2);
    expect(currentStreak(["2026-10-13"], today)).toBe(0);
  });
});
