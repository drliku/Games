import type { Era, HistoricalFigure, Profession } from "../types/game";
import { shuffle } from "./shuffle";

/** Professions that make convincing stand-ins for each other. */
const RELATED_PROFESSIONS: Record<Profession, Profession[]> = {
  Ruler: ["Military Leader", "Political Leader"],
  "Military Leader": ["Ruler", "Political Leader"],
  "Political Leader": ["Ruler", "Activist", "Military Leader"],
  Activist: ["Political Leader", "Religious Leader"],
  Philosopher: ["Religious Leader", "Mathematician", "Writer", "Scientist"],
  "Religious Leader": ["Philosopher", "Activist"],
  Scientist: ["Mathematician", "Inventor", "Physician"],
  Inventor: ["Scientist", "Mathematician"],
  Mathematician: ["Scientist", "Philosopher", "Inventor"],
  Physician: ["Scientist"],
  Painter: ["Sculptor"],
  Sculptor: ["Painter"],
  Writer: ["Poet", "Philosopher"],
  Poet: ["Writer"],
  Composer: ["Performer"],
  Performer: ["Composer", "Writer"],
  Explorer: ["Aviator", "Astronaut"],
  Aviator: ["Explorer", "Astronaut"],
  Astronaut: ["Aviator", "Explorer"],
};

const ERA_ORDER: Era[] = ["Ancient", "Medieval", "Renaissance", "Early Modern", "Modern", "Contemporary"];

function midYear(f: HistoricalFigure): number | null {
  if (f.birthYear !== null && f.deathYear !== null) return (f.birthYear + f.deathYear) / 2;
  return f.birthYear ?? f.deathYear;
}

/** Higher score = more believable as a wrong answer for `target`. */
export function similarity(target: HistoricalFigure, candidate: HistoricalFigure): number {
  let score = 0;

  if (candidate.profession === target.profession) score += 6;
  else if (RELATED_PROFESSIONS[target.profession].includes(candidate.profession)) score += 3;

  const eraGap = Math.abs(ERA_ORDER.indexOf(candidate.era) - ERA_ORDER.indexOf(target.era));
  score += [3, 1.5, 0.5][eraGap] ?? 0;

  if (candidate.region === target.region) score += 1.5;

  const a = midYear(target);
  const b = midYear(candidate);
  if (a !== null && b !== null) score += Math.max(0, 2 - Math.abs(a - b) / 150);

  return score;
}

/**
 * Picks three believable wrong answers for `target`. The best-matching
 * candidates form a pool, and three are drawn from it at random so that the
 * same person doesn't always come with the same alternatives.
 */
export function pickDistractors(
  target: HistoricalFigure,
  all: readonly HistoricalFigure[],
  count = 3,
  random: () => number = Math.random,
): HistoricalFigure[] {
  const ranked = all
    .filter((f) => f.id !== target.id && f.name !== target.name)
    .map((f) => ({ f, score: similarity(target, f) + random() * 0.75 }))
    .sort((x, y) => y.score - x.score);

  const poolSize = Math.min(ranked.length, Math.max(count, 7));
  return shuffle(ranked.slice(0, poolSize), random)
    .slice(0, count)
    .map((r) => r.f);
}

/** Returns four option ids in shuffled order containing the correct id exactly once. */
export function generateOptionIds(
  target: HistoricalFigure,
  all: readonly HistoricalFigure[],
  random: () => number = Math.random,
): string[] {
  const distractors = pickDistractors(target, all, 3, random);
  return shuffle([target.id, ...distractors.map((d) => d.id)], random);
}

/** Builds a fresh shuffled cycle, making sure it doesn't start with `avoidFirst`. */
export function buildQueue(
  ids: readonly string[],
  avoidFirst?: string,
  random: () => number = Math.random,
): string[] {
  const queue = shuffle(ids, random);
  if (avoidFirst && queue.length > 1 && queue[0] === avoidFirst) {
    const swapWith = 1 + Math.floor(random() * (queue.length - 1));
    [queue[0], queue[swapWith]] = [queue[swapWith], queue[0]];
  }
  return queue;
}
