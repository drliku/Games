export type Category =
  | 'Everyday Life'
  | 'Transportation'
  | 'Communication'
  | 'Computing & Electronics'
  | 'Medicine'
  | 'Science'
  | 'Industry'
  | 'Ancient World';

/**
 * Which kind of historical milestone the comparison date refers to.
 * Every entry picks exactly one, so the player always knows what is being compared.
 */
export type MilestoneKind =
  | 'earliest-evidence' // First known invention / earliest archaeological or textual evidence
  | 'demonstration' // First documented demonstration
  | 'patent' // First patent
  | 'practical' // First practical / working version
  | 'commercial' // First commercial use or sale
  | 'adoption'; // First widespread adoption

export interface Invention {
  id: string;
  name: string;
  /** Headline year used for ordering. Negative = BCE (e.g. -3500 = 3500 BCE). There is no year 0. */
  comparisonYear: number;
  /** Human-friendly date, e.g. "1876", "c. 3500 BCE", "9th century". */
  displayDate: string;
  milestoneKind: MilestoneKind;
  /** Plain-language statement of exactly what the date marks. */
  milestone: string;
  category: Category;
  inventor?: string;
  /** One sentence that states the milestone and its date. */
  description: string;
  interestingFact: string;
  /** English Wikipedia article title; used for the source link and to pick the lead image. */
  wikiTitle: string;
  imageUrl?: string;
  imageSrcSet?: string;
  imageAttribution?: string;
  imagePageUrl?: string;
  /** Shown on the image when it is not an original artefact, e.g. "Replica", "Later illustration". */
  imageNote?: string;
  sources: string[];
  /** Earliest plausible year when the date is uncertain. */
  uncertaintyStartYear?: number;
  /** Latest plausible year when the date is uncertain. */
  uncertaintyEndYear?: number;
}

export type Side = 'left' | 'right';

export interface Pair {
  leftId: string;
  rightId: string;
}
