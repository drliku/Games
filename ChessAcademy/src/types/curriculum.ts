import type { Difficulty } from "./lesson";

export type CategoryIcon =
  | "board"
  | "trophy"
  | "swords"
  | "book"
  | "compass"
  | "flag"
  | "brain"
  | "landmark"
  | "medal"
  | "crown";

export interface CategoryTheme {
  /** Main accent used for banners and active nodes. */
  accent: string;
  /** Soft tinted background for the banner. */
  soft: string;
}

export interface Category {
  id: string;
  number: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  /** 1 (easiest) to 10 (hardest). */
  difficultyLevel: number;
  plannedLessons: number;
  topics: string[];
  icon: CategoryIcon;
  theme: CategoryTheme;
}

/**
 * A slot in a category's roadmap. Playable slots point at real lesson content;
 * upcoming slots are announced on the map but cannot be opened.
 */
export interface LessonSlot {
  id: string;
  categoryId: string;
  order: number;
  title: string;
  status: "playable" | "upcoming";
}
