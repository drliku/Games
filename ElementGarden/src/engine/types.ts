export type CategoryId =
  | 'nature'
  | 'chemistry'
  | 'physics'
  | 'life'
  | 'body'
  | 'tech'
  | 'space'
  | 'earth'
  | 'civilization'
  | 'concepts';

export interface CategoryDef {
  id: CategoryId;
  name: string;
  emoji: string;
  color: string;
  /** Name of the achievement for completing the category. */
  masterTitle: string;
}

export interface ElementDef {
  id: string;
  name: string;
  emoji: string;
  category: CategoryId;
  description: string;
  fact: string;
}

/** Compact authoring format: [id, name, emoji, description, fact]. */
export type ElementSeed = [string, string, string, string, string];

export interface Recipe {
  a: string;
  b: string;
  result: string;
}
