import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";

const CATEGORY_ID = "master-challenge";

export const CATEGORY_10_SLOTS: LessonSlot[] = ([] as [string, string, string][]).map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

export const CATEGORY_10_LESSONS: Lesson[] = [];
