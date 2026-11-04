export type Difficulty = "easy" | "medium" | "hard";

export type TopicId =
  | "flags"
  | "capitals"
  | "mountains"
  | "countries"
  | "rivers-lakes"
  | "oceans-seas"
  | "landmarks"
  | "continents"
  | "deserts-wonders"
  | "mixed";

export type Continent =
  | "Africa"
  | "Asia"
  | "Europe"
  | "North America"
  | "South America"
  | "Oceania"
  | "Antarctica";

/** Optional photo shown with a question. */
export interface QuestionImage {
  /** English Wikipedia article title — the lead photo is loaded at runtime. */
  wiki: string;
  /** Neutral alt text that must not give the answer away. */
  alt: string;
  /** Name revealed after answering (and shown instead if the photo fails to load). */
  reveal?: string;
  /** Question text to use instead if the photo can't be loaded. */
  fallbackPrompt?: string;
}

/** Optional map data. Country ids are ISO 3166-1 numeric codes as used by world-atlas. */
export interface QuestionMap {
  /** Countries highlighted while the question is asked. */
  highlight?: string[];
  /** Countries highlighted only after the player answers (a "where is it" reveal). */
  reveal?: string[];
  /** For map-click questions: the country the player must click. */
  target?: string;
}

export type QuestionKind = "choice" | "map-click";

export interface Question {
  id: string;
  topic: Exclude<TopicId, "mixed">;
  difficulty: Difficulty;
  kind: QuestionKind;
  prompt: string;
  /** Exactly four options for choice questions; must include `answer`. */
  options?: string[];
  answer: string;
  explanation: string;
  image?: QuestionImage;
  /** ISO 3166-1 alpha-2 code of a flag to display. */
  flag?: string;
  map?: QuestionMap;
  /** Questions sharing a group are never asked twice in one session. */
  group?: string;
}

export interface QuizSettings {
  topic: TopicId;
  difficulty: Difficulty;
  count: number;
  /** Only used by "countries": choice, map-click or both. */
  mode?: CountryMode;
}

export type CountryMode = "choice" | "click" | "both";

export interface AnswerRecord {
  questionId: string;
  correct: boolean;
  chosen: string;
  answer: string;
}

export interface QuizResult {
  topic: TopicId;
  difficulty: Difficulty;
  mode?: CountryMode;
  total: number;
  correct: number;
  score: number;
  bestStreak: number;
  finishedAt: number;
  answers: AnswerRecord[];
}
