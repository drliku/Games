export type Era =
  | "Ancient"
  | "Medieval"
  | "Renaissance"
  | "Early Modern"
  | "Modern"
  | "Contemporary";

export type Region = "Europe" | "Africa" | "Middle East" | "Asia" | "Americas" | "Oceania";

export type Profession =
  | "Ruler"
  | "Military Leader"
  | "Political Leader"
  | "Activist"
  | "Philosopher"
  | "Religious Leader"
  | "Scientist"
  | "Inventor"
  | "Mathematician"
  | "Physician"
  | "Painter"
  | "Sculptor"
  | "Writer"
  | "Poet"
  | "Composer"
  | "Performer"
  | "Explorer"
  | "Aviator"
  | "Astronaut";

export interface HistoricalFigure {
  id: string;
  name: string;
  /** Negative numbers are BCE years. `null` when unknown. */
  birthYear: number | null;
  deathYear: number | null;
  /** True when the dates are only approximately known (rendered with "c."). */
  approximateDates?: boolean;
  era: Era;
  profession: Profession;
  region: Region;
  /** One-line summary shown as "Known for" on the reveal screen. */
  knownFor: string;
  imageUrl: string;
  /** Exactly five clues, ordered from hardest to easiest. */
  clues: [string, string, string, string, string];
  biography: string;
  interestingFact: string;
}

/** Shape used when authoring data. Portrait URLs are filled in from `portraits.ts`. */
export type FigureSource = Omit<HistoricalFigure, "imageUrl"> & {
  imageUrl?: string;
  /** Wikipedia article title, when it differs from `name` (used by the portrait script). */
  wikiTitle?: string;
};

export type RoundStatus = "playing" | "solved" | "skipped";

export interface RoundState {
  figureId: string;
  /** Four figure ids in display order; exactly one equals `figureId`. */
  optionIds: string[];
  cluesRevealed: number;
  wrongIds: string[];
  status: RoundStatus;
  number: number;
}

export interface PersistedGame {
  version: 1;
  /** Figures still to appear in the current cycle, in order. */
  queue: string[];
  round: RoundState | null;
  roundsPlayed: number;
}

export type Screen = "home" | "game";
