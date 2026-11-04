import type { ProgressData } from "@/types/progress";
import { getLearningPath } from "@/data/lessons";
import { PUZZLES } from "@/data/puzzles";

export type AchievementIcon = "footprints" | "rocket" | "compass" | "puzzle" | "target" | "flame";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: AchievementIcon;
  /** Real-progress condition. Evaluated whenever progress changes. */
  isEarned: (progress: ProgressData) => boolean;
  /** Progress toward the goal, for the locked state. */
  progress: (progress: ProgressData) => { current: number; target: number };
}

const completedCount = (p: ProgressData) => Object.keys(p.lessons).length;
const BEGINNER_PUZZLES = () => PUZZLES.filter((pz) => pz.level === "Beginner");
const ADVANCED_PUZZLES = () => PUZZLES.filter((pz) => pz.level === "Advanced");

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-move",
    title: "First Move",
    description: "Finish your first lesson.",
    icon: "footprints",
    isEarned: (p) => completedCount(p) >= 1,
    progress: (p) => ({ current: Math.min(completedCount(p), 1), target: 1 }),
  },
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Complete three lessons.",
    icon: "rocket",
    isEarned: (p) => completedCount(p) >= 3,
    progress: (p) => ({ current: Math.min(completedCount(p), 3), target: 3 }),
  },
  {
    id: "chess-explorer",
    title: "Chess Explorer",
    description: "Complete every lesson that's currently available.",
    icon: "compass",
    isEarned: (p) => getLearningPath().every((l) => p.lessons[l.id]),
    progress: (p) => {
      const path = getLearningPath();
      return { current: path.filter((l) => p.lessons[l.id]).length, target: path.length };
    },
  },
  {
    id: "flawless",
    title: "Flawless",
    description: "Complete a lesson without a single wrong attempt.",
    icon: "target",
    isEarned: (p) => Object.values(p.lessons).some((l) => l.bestMistakes === 0),
    progress: (p) => ({
      current: Object.values(p.lessons).some((l) => l.bestMistakes === 0) ? 1 : 0,
      target: 1,
    }),
  },
  {
    id: "puzzle-solver",
    title: "Puzzle Solver",
    description: "Solve every beginner puzzle.",
    icon: "puzzle",
    isEarned: (p) => BEGINNER_PUZZLES().every((pz) => p.puzzles[pz.id]),
    progress: (p) => ({ current: BEGINNER_PUZZLES().filter((pz) => p.puzzles[pz.id]).length, target: BEGINNER_PUZZLES().length }),
  },
  {
    id: "puzzle-master",
    title: "Puzzle Master",
    description: "Solve every advanced puzzle.",
    icon: "puzzle",
    isEarned: (p) => ADVANCED_PUZZLES().every((pz) => p.puzzles[pz.id]),
    progress: (p) => ({ current: ADVANCED_PUZZLES().filter((pz) => p.puzzles[pz.id]).length, target: ADVANCED_PUZZLES().length }),
  },
  {
    id: "three-day-streak",
    title: "On a Roll",
    description: "Learn on three days in a row.",
    icon: "flame",
    isEarned: (p) => longestStreak(p.activeDays) >= 3,
    progress: (p) => ({ current: Math.min(longestStreak(p.activeDays), 3), target: 3 }),
  },
];

/** Longest run of consecutive calendar days in a sorted or unsorted list of YYYY-MM-DD strings. */
export function longestStreak(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of sorted) {
    const t = Date.parse(`${d}T00:00:00Z`);
    if (Number.isNaN(t)) continue;
    run = prev !== null && t - prev === 86_400_000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
