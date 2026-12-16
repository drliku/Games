import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORIES } from "@/data/categories";
import { CATEGORY_1_LESSONS, CATEGORY_1_SLOTS } from "./category-1";
import { CATEGORY_2_LESSONS, CATEGORY_2_SLOTS } from "./category-2";
import { CATEGORY_3_LESSONS, CATEGORY_3_SLOTS } from "./category-3";
import { CATEGORY_4_LESSONS, CATEGORY_4_SLOTS } from "./category-4";
import { CATEGORY_5_LESSONS, CATEGORY_5_SLOTS } from "./category-5";
import { CATEGORY_6_LESSONS, CATEGORY_6_SLOTS } from "./category-6";
import { CATEGORY_7_LESSONS, CATEGORY_7_SLOTS } from "./category-7";
import { CATEGORY_8_LESSONS, CATEGORY_8_SLOTS } from "./category-8";
import { CATEGORY_9_LESSONS, CATEGORY_9_SLOTS } from "./category-9";
import { CATEGORY_10_LESSONS, CATEGORY_10_SLOTS } from "./category-10";

/**
 * Registry of authored lesson content and roadmap slots.
 * To add lessons: write their content in the category file, flip the slot's
 * status to "playable", and add the lesson to that category's lesson array.
 */
const LESSONS: Lesson[] = [...CATEGORY_1_LESSONS, ...CATEGORY_2_LESSONS, ...CATEGORY_3_LESSONS, ...CATEGORY_4_LESSONS, ...CATEGORY_5_LESSONS, ...CATEGORY_6_LESSONS, ...CATEGORY_7_LESSONS, ...CATEGORY_8_LESSONS, ...CATEGORY_9_LESSONS, ...CATEGORY_10_LESSONS];

const SLOTS_BY_CATEGORY: Record<string, LessonSlot[]> = {
  "first-steps": CATEGORY_1_SLOTS,
  "first-victories": CATEGORY_2_SLOTS,
  "tactical-foundations": CATEGORY_3_SLOTS,
  openings: CATEGORY_4_SLOTS,
  middlegame: CATEGORY_5_SLOTS,
  endgames: CATEGORY_6_SLOTS,
  "advanced-tactics": CATEGORY_7_SLOTS,
  "positional-mastery": CATEGORY_8_SLOTS,
  tournament: CATEGORY_9_SLOTS,
  "master-challenge": CATEGORY_10_SLOTS,
};

const LESSON_MAP = new Map(LESSONS.map((l) => [l.id, l]));

export function getLesson(id: string): Lesson | undefined {
  return LESSON_MAP.get(id);
}

export function getAllLessons(): Lesson[] {
  return LESSONS;
}

/** Roadmap slots for a category. Categories without detailed slots return []. */
export function getCategorySlots(categoryId: string): LessonSlot[] {
  return SLOTS_BY_CATEGORY[categoryId] ?? [];
}

/** Every slot across the curriculum, in learning order. */
export function getAllSlots(): LessonSlot[] {
  return CATEGORIES.flatMap((c) => getCategorySlots(c.id));
}

/** Playable lessons in the order they must be completed. */
export function getLearningPath(): Lesson[] {
  return getAllSlots()
    .filter((s) => s.status === "playable")
    .map((s) => {
      const lesson = getLesson(s.id);
      if (!lesson) throw new Error(`Slot ${s.id} is marked playable but has no lesson content`);
      return lesson;
    });
}

export function getSlot(id: string): LessonSlot | undefined {
  return getAllSlots().find((s) => s.id === id);
}
