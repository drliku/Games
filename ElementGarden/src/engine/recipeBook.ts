import type { Recipe } from './types';
import { RECIPES } from '../data/recipes';

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}+${b}` : `${b}+${a}`;
}

/** Fast lookup structure over the recipe list. Order of ingredients never matters. */
export class RecipeBook {
  readonly recipes: Recipe[];
  private byPair = new Map<string, string>();
  private byResult = new Map<string, Recipe[]>();
  private byIngredient = new Map<string, Recipe[]>();
  /** Pairs that were defined more than once with different results. */
  readonly conflicts: { pair: string; results: string[] }[] = [];

  constructor(recipes: Recipe[]) {
    this.recipes = recipes;
    for (const r of recipes) {
      const key = pairKey(r.a, r.b);
      const existing = this.byPair.get(key);
      if (existing !== undefined && existing !== r.result) {
        this.conflicts.push({ pair: key, results: [existing, r.result] });
        continue;
      }
      if (existing === r.result) continue;
      this.byPair.set(key, r.result);
      push(this.byResult, r.result, r);
      push(this.byIngredient, r.a, r);
      if (r.b !== r.a) push(this.byIngredient, r.b, r);
    }
  }

  combine(a: string, b: string): string | null {
    return this.byPair.get(pairKey(a, b)) ?? null;
  }

  recipesFor(result: string): Recipe[] {
    return this.byResult.get(result) ?? [];
  }

  recipesUsing(ingredient: string): Recipe[] {
    return this.byIngredient.get(ingredient) ?? [];
  }

  /** All unique recipes (duplicates removed). */
  uniqueRecipes(): Recipe[] {
    return [...this.byResult.values()].flat();
  }
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

export const recipeBook = new RecipeBook(RECIPES);
