import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";

const CATEGORY_ID = "positional-mastery";

export const CATEGORY_8_SLOTS: LessonSlot[] = ([] as [string, string, string][]).map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

export const CATEGORY_8_LESSONS: Lesson[] = [];
