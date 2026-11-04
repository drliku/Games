import type { ElementDef, Recipe } from './types';
import { RecipeBook, recipeBook, pairKey } from './recipeBook';
import { ELEMENTS, STARTERS } from '../data/elements';

/** A single step of a build plan. */
export interface PlanStep {
  a: string;
  b: string;
  result: string;
}

/**
 * Fixpoint expansion: every element reachable from `start` using `book`.
 * Returns the reachable set plus the generation ("depth") at which each was first reached.
 */
export function computeReachable(start: Iterable<string>, book: RecipeBook = recipeBook) {
  const depth = new Map<string, number>();
  for (const s of start) depth.set(s, 0);
  const recipes = book.uniqueRecipes();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of recipes) {
      const da = depth.get(r.a);
      const db = depth.get(r.b);
      if (da === undefined || db === undefined) continue;
      const d = Math.max(da, db) + 1;
      const cur = depth.get(r.result);
      if (cur === undefined || d < cur) {
        depth.set(r.result, d);
        changed = true;
      }
    }
  }
  return depth;
}

/**
 * Minimal-ish tree cost of producing every element (number of combinations
 * when nothing is shared) and the recipe achieving it.
 */
export function computeCosts(start: Iterable<string>, book: RecipeBook = recipeBook) {
  const cost = new Map<string, number>();
  const best = new Map<string, Recipe>();
  for (const s of start) cost.set(s, 0);
  const recipes = book.uniqueRecipes();
  let changed = true;
  while (changed) {
    changed = false;
    for (const r of recipes) {
      const ca = cost.get(r.a);
      const cb = cost.get(r.b);
      if (ca === undefined || cb === undefined) continue;
      const c = ca + cb + 1;
      const cur = cost.get(r.result);
      if (cur === undefined || c < cur) {
        cost.set(r.result, c);
        best.set(r.result, r);
        changed = true;
      }
    }
  }
  return { cost, best };
}

/**
 * Builds an ordered list of combinations that creates `target` starting from
 * the `have` set. Every step only uses ingredients produced earlier (or already owned).
 * Returns null if the target cannot be reached.
 */
export function buildPlan(target: string, have: Iterable<string> = STARTERS, book: RecipeBook = recipeBook): PlanStep[] | null {
  const owned = new Set(have);
  if (owned.has(target)) return [];
  const { best } = computeCosts(owned, book);
  if (!best.has(target)) return null;
  const steps: PlanStep[] = [];
  const made = new Set(owned);
  const visit = (id: string, guard: Set<string>) => {
    if (made.has(id)) return;
    if (guard.has(id)) throw new Error(`Cycle while planning ${id}`);
    guard.add(id);
    const r = best.get(id)!;
    visit(r.a, guard);
    visit(r.b, guard);
    guard.delete(id);
    if (!made.has(id)) {
      steps.push({ a: r.a, b: r.b, result: id });
      made.add(id);
    }
  };
  visit(target, new Set());
  return steps;
}

export interface GraphReport {
  totalElements: number;
  totalRecipes: number;
  unknownIngredients: string[];
  unknownResults: string[];
  conflicts: { pair: string; results: string[] }[];
  unreachable: string[];
  noRecipe: string[];
  duplicateIds: string[];
  maxDepth: number;
  ok: boolean;
}

/** Validates the whole recipe graph against the element database. */
export function validateGraph(elements: ElementDef[] = ELEMENTS, book: RecipeBook = recipeBook): GraphReport {
  const ids = new Set<string>();
  const duplicateIds: string[] = [];
  for (const e of elements) {
    if (ids.has(e.id)) duplicateIds.push(e.id);
    ids.add(e.id);
  }
  const unknownIngredients = new Set<string>();
  const unknownResults = new Set<string>();
  for (const r of book.recipes) {
    if (!ids.has(r.a)) unknownIngredients.add(r.a);
    if (!ids.has(r.b)) unknownIngredients.add(r.b);
    if (!ids.has(r.result)) unknownResults.add(r.result);
  }
  const starters = new Set<string>(STARTERS);
  const depth = computeReachable(starters, book);
  const unreachable = elements.filter((e) => !depth.has(e.id)).map((e) => e.id);
  const noRecipe = elements.filter((e) => !starters.has(e.id) && book.recipesFor(e.id).length === 0).map((e) => e.id);
  const maxDepth = Math.max(...depth.values());
  const report: GraphReport = {
    totalElements: elements.length,
    totalRecipes: book.uniqueRecipes().length,
    unknownIngredients: [...unknownIngredients],
    unknownResults: [...unknownResults],
    conflicts: book.conflicts,
    unreachable,
    noRecipe,
    duplicateIds,
    maxDepth,
    ok: false,
  };
  report.ok =
    !report.unknownIngredients.length &&
    !report.unknownResults.length &&
    !report.conflicts.length &&
    !report.unreachable.length &&
    !report.noRecipe.length &&
    !report.duplicateIds.length;
  return report;
}

// Precomputed global depth & cost tables used by hints, quests and the daily challenge.
export const DEPTH = computeReachable(STARTERS);
export const COSTS = computeCosts(STARTERS).cost;

export { pairKey };
