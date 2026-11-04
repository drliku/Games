import { LEVEL_COUNT } from './engine/levels';
import type { Progress } from './progress';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  earned: (p: Progress) => boolean;
}

const beat = (p: Progress, n: number) => !!p.levels[n];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-light', title: 'First Light', description: 'Complete your first circuit.', earned: (p) => p.stats.solved >= 1 },
  { id: 'beginner', title: 'Closed Loop', description: 'Finish the Beginner levels.', earned: (p) => beat(p, 5) },
  { id: 'intermediate', title: 'Branching Out', description: 'Finish the Intermediate levels.', earned: (p) => beat(p, 12) },
  { id: 'advanced', title: 'Switched On', description: 'Finish the Advanced levels.', earned: (p) => beat(p, 20) },
  { id: 'expert', title: 'Master Electrician', description: `Finish all ${LEVEL_COUNT} Journey levels.`, earned: (p) => beat(p, LEVEL_COUNT) },
  { id: 'efficient', title: 'Efficient', description: 'Solve a level in par moves or fewer.', earned: (p) => p.stats.parSolves >= 1 },
  { id: 'unassisted', title: 'Self-Taught', description: 'Solve five Advanced or Expert levels without hints.', earned: (p) => p.stats.noHintAdvanced >= 5 },
  { id: 'spark', title: 'Spark!', description: 'Discover a short circuit (and why it fails).', earned: () => false },
  { id: 'zen-10', title: 'Inner Current', description: 'Solve 10 Zen puzzles.', earned: (p) => p.zen.solved >= 10 },
  { id: 'daily-1', title: 'Daily Spark', description: 'Complete a Daily Challenge.', earned: (p) => p.daily.completed.length >= 1 },
  { id: 'streak-3', title: 'Steady Current', description: 'Reach a 3-day Daily streak.', earned: (p) => p.daily.best >= 3 },
  { id: 'streak-7', title: 'Power Grid', description: 'Reach a 7-day Daily streak.', earned: (p) => p.daily.best >= 7 },
  {
    id: 'perfectionist',
    title: 'Perfectionist',
    description: 'Earn three stars on every Journey level.',
    earned: (p) => Array.from({ length: LEVEL_COUNT }, (_, i) => p.levels[i + 1]?.stars === 3).every(Boolean),
  },
];

/** Returns progress with newly earned achievements recorded, plus their ids. */
export function grantAchievements(p: Progress, extra: string[] = []): { progress: Progress; earned: string[] } {
  const earned = ACHIEVEMENTS.filter((a) => !p.achievements[a.id] && (a.earned(p) || extra.includes(a.id))).map((a) => a.id);
  if (!earned.length) return { progress: p, earned };
  const achievements = { ...p.achievements };
  for (const id of earned) achievements[id] = Date.now();
  return { progress: { ...p, achievements }, earned };
}

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
