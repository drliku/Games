import { recipeBook } from './recipeBook';
import { buildPlan, DEPTH } from './graph';
import type { Recipe } from './types';

export const MAX_HINT_CHARGES = 3;
export const HINT_RECHARGE_MS = 90_000;

export type Hint =
  | { kind: 'pair'; a: string; b: string; result: string }
  | { kind: 'missing'; known: string; result: string; hidden: string };

/** Recipes whose ingredients are both owned and whose result is still unknown. */
export function availableRecipes(inventory: ReadonlySet<string>): Recipe[] {
  return recipeBook
    .uniqueRecipes()
    .filter((r) => inventory.has(r.a) && inventory.has(r.b) && !inventory.has(r.result));
}

export interface HintOptions {
  rand?: () => number;
  /** Steer the hint toward this element (active quest / daily target). */
  target?: string | null;
  kind?: Hint['kind'];
}

/**
 * Picks a hint that is always actionable: both ingredients are already owned.
 * Returns null when nothing new can be made from the current inventory.
 */
export function getHint(inventory: ReadonlySet<string>, opts: HintOptions = {}): Hint | null {
  const rand = opts.rand ?? Math.random;
  let recipe: Recipe | null = null;

  if (opts.target && !inventory.has(opts.target)) {
    const plan = buildPlan(opts.target, inventory);
    if (plan && plan.length) recipe = plan[0];
  }

  if (!recipe) {
    const options = availableRecipes(inventory);
    if (!options.length) return null;
    // Favour simpler discoveries so hints lead naturally through the tree.
    const sorted = [...options].sort((x, y) => (DEPTH.get(x.result) ?? 99) - (DEPTH.get(y.result) ?? 99));
    const pool = sorted.slice(0, Math.max(3, Math.ceil(sorted.length * 0.3)));
    recipe = pool[Math.floor(rand() * pool.length)];
  }

  const kind = opts.kind ?? (rand() < 0.5 ? 'pair' : 'missing');
  if (kind === 'pair') return { kind, a: recipe.a, b: recipe.b, result: recipe.result };
  const flip = rand() < 0.5;
  return {
    kind: 'missing',
    known: flip ? recipe.b : recipe.a,
    hidden: flip ? recipe.a : recipe.b,
    result: recipe.result,
  };
}

/** Recharges hint tokens based on elapsed time. */
export function rechargeHints(charges: number, updatedAt: number, now: number) {
  if (charges >= MAX_HINT_CHARGES) return { charges: MAX_HINT_CHARGES, updatedAt: now };
  const gained = Math.floor((now - updatedAt) / HINT_RECHARGE_MS);
  if (gained <= 0) return { charges, updatedAt };
  const next = Math.min(MAX_HINT_CHARGES, charges + gained);
  return { charges: next, updatedAt: next >= MAX_HINT_CHARGES ? now : updatedAt + gained * HINT_RECHARGE_MS };
}
