import { CONTINENT_QUESTIONS } from "@/data/questions/continents";
import { DESERT_WONDER_QUESTIONS } from "@/data/questions/deserts-wonders";
import { LANDMARK_QUESTIONS } from "@/data/questions/landmarks";
import { MOUNTAIN_QUESTIONS } from "@/data/questions/mountains";
import { OCEAN_SEA_QUESTIONS } from "@/data/questions/oceans-seas";
import { RIVER_LAKE_QUESTIONS } from "@/data/questions/rivers-lakes";
import {
  generateCapitalQuestions,
  generateContinentQuestions,
  generateFlagQuestions,
  generateMapQuestions,
} from "@/data/generators";
import { shuffle } from "./random";
import type { CountryMode, Difficulty, Question, QuizSettings, TopicId } from "./types";

type SingleTopic = Exclude<TopicId, "mixed">;

/** Every question for a topic (all difficulties). Generated topics get fresh distractors on each call. */
export function allQuestionsFor(topic: SingleTopic, mode: CountryMode = "both"): Question[] {
  switch (topic) {
    case "flags":
      return generateFlagQuestions();
    case "capitals":
      return generateCapitalQuestions();
    case "countries":
      return generateMapQuestions(mode);
    case "continents":
      return [...CONTINENT_QUESTIONS, ...generateContinentQuestions()];
    case "mountains":
      return MOUNTAIN_QUESTIONS;
    case "rivers-lakes":
      return RIVER_LAKE_QUESTIONS;
    case "oceans-seas":
      return OCEAN_SEA_QUESTIONS;
    case "landmarks":
      return LANDMARK_QUESTIONS;
    case "deserts-wonders":
      return DESERT_WONDER_QUESTIONS;
  }
}

export const SINGLE_TOPICS: SingleTopic[] = [
  "flags",
  "capitals",
  "mountains",
  "countries",
  "rivers-lakes",
  "oceans-seas",
  "landmarks",
  "continents",
  "deserts-wonders",
];

/** True when a question needs a country that is missing from the loaded map. */
function needsMissingMap(q: Question, mapIds?: Set<string>): boolean {
  if (!mapIds || !q.map) return false;
  if (q.map.target && !mapIds.has(q.map.target)) return true;
  if (q.map.highlight && q.map.highlight.some((id) => !mapIds.has(id))) return true;
  return false;
}

function dedupeByGroup(questions: Question[]): Question[] {
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of questions) {
    const key = q.group ?? q.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

/** Shuffled, de-duplicated pool of questions for the chosen settings. */
export function getPool(
  topic: TopicId,
  difficulty: Difficulty,
  mode: CountryMode = "both",
  mapIds?: Set<string>,
): Question[] {
  if (topic === "mixed") {
    // Interleave topics round-robin so a mixed quiz really is mixed.
    const perTopic = SINGLE_TOPICS.map((t) => getPool(t, difficulty, "both", mapIds));
    const out: Question[] = [];
    const maxLen = Math.max(...perTopic.map((p) => p.length));
    for (let i = 0; i < maxLen; i++) {
      for (const pool of shuffle(perTopic)) if (pool[i]) out.push(pool[i]);
    }
    return dedupeByGroup(out);
  }
  const all = allQuestionsFor(topic, mode).filter((q) => q.difficulty === difficulty && !needsMissingMap(q, mapIds));
  return dedupeByGroup(shuffle(all));
}

export function availableCount(topic: TopicId, difficulty: Difficulty, mode: CountryMode = "both"): number {
  return getPool(topic, difficulty, mode).length;
}

/** Builds a quiz session: picks unique questions and shuffles answer positions. */
export function buildSession(settings: QuizSettings, mapIds?: Set<string>): Question[] {
  const pool = getPool(settings.topic, settings.difficulty, settings.mode ?? "both", mapIds);
  // Mixed pools are interleaved by topic, so the first N already span many
  // topics; shuffle them so the order isn't predictable.
  const picked = pool.slice(0, settings.count);
  const ordered = settings.topic === "mixed" ? shuffle(picked) : picked;
  return ordered.map((q) => (q.options ? { ...q, options: shuffle(q.options) } : q));
}

/** Does this topic/mode need the world map loaded before play? */
export function topicUsesMap(topic: TopicId): boolean {
  return topic === "countries" || topic === "mixed";
}

// ── Scoring ─────────────────────────────────────────────
const BASE_POINTS: Record<Difficulty, number> = { easy: 100, medium: 150, hard: 200 };

/** Points for a correct answer; `streak` is the streak including this answer. */
export function pointsFor(difficulty: Difficulty, streak: number): number {
  const bonus = Math.min(Math.max(streak - 1, 0) * 20, 100);
  return BASE_POINTS[difficulty] + bonus;
}

export interface Rating {
  label: string;
  blurb: string;
  tier: 0 | 1 | 2 | 3 | 4;
}

export function ratingFor(accuracy: number): Rating {
  if (accuracy >= 90) return { label: "Geography Legend", blurb: "You could navigate the world blindfolded.", tier: 4 };
  if (accuracy >= 75) return { label: "Globetrotter", blurb: "Seriously impressive world knowledge.", tier: 3 };
  if (accuracy >= 50) return { label: "Explorer", blurb: "Solid! A few more trips and you'll be a pro.", tier: 2 };
  if (accuracy >= 25) return { label: "Tourist", blurb: "You know your way around — keep exploring.", tier: 1 };
  return { label: "Map Rookie", blurb: "Every explorer starts somewhere. Try again!", tier: 0 };
}

export const QUESTION_COUNTS = [10, 20, 50] as const;
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
