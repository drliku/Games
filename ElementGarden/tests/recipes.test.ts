import { describe, expect, it } from 'vitest';
import { ELEMENTS, ELEMENT_MAP, STARTERS } from '../src/data/elements';
import { CATEGORIES } from '../src/data/categories';
import { RECIPES, RECIPE_PARSE_ERRORS } from '../src/data/recipes';
import { recipeBook } from '../src/engine/recipeBook';
import { buildPlan, validateGraph } from '../src/engine/graph';

describe('element database', () => {
  it('has at least 300 elements', () => {
    expect(ELEMENTS.length).toBeGreaterThanOrEqual(300);
  });

  it('has unique ids and names', () => {
    const ids = ELEMENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const names = ELEMENTS.map((e) => e.name.toLowerCase());
    const dupes = names.filter((n, i) => names.indexOf(n) !== i);
    expect(dupes).toEqual([]);
  });

  it('gives every element an icon, description and fact', () => {
    for (const e of ELEMENTS) {
      expect(e.emoji.length, e.id).toBeGreaterThan(0);
      expect(e.description.length, e.id).toBeGreaterThan(15);
      expect(e.fact.length, e.id).toBeGreaterThan(25);
    }
  });

  it('uses only valid categories, and every category is populated', () => {
    const cats = new Set(CATEGORIES.map((c) => c.id));
    for (const e of ELEMENTS) expect(cats.has(e.category), e.id).toBe(true);
    for (const c of CATEGORIES) {
      expect(ELEMENTS.filter((e) => e.category === c.id).length, c.id).toBeGreaterThanOrEqual(15);
    }
  });

  it('includes the four starter elements', () => {
    for (const s of STARTERS) expect(ELEMENT_MAP[s]).toBeDefined();
  });
});

describe('recipe graph', () => {
  it('parses every recipe line', () => {
    expect(RECIPE_PARSE_ERRORS).toEqual([]);
    expect(RECIPES.length).toBeGreaterThan(300);
  });

  const report = validateGraph();

  it('references only known elements', () => {
    expect(report.unknownIngredients).toEqual([]);
    expect(report.unknownResults).toEqual([]);
  });

  it('never maps the same pair to two different results', () => {
    expect(report.conflicts).toEqual([]);
  });

  it('gives every non-starter element at least one recipe', () => {
    expect(report.noRecipe).toEqual([]);
  });

  it('makes every element reachable from the four starters', () => {
    expect(report.unreachable).toEqual([]);
    expect(report.ok).toBe(true);
  });

  it('is order-independent', () => {
    for (const r of RECIPES) {
      expect(recipeBook.combine(r.a, r.b)).toBe(r.result);
      expect(recipeBook.combine(r.b, r.a)).toBe(r.result);
    }
  });

  it('includes the showcase recipes', () => {
    const expected: [string, string, string][] = [
      ['water', 'earth', 'mud'],
      ['fire', 'water', 'steam'],
      ['water', 'air', 'cloud'],
      ['earth', 'fire', 'lava'],
      ['cloud', 'water', 'rain'],
      ['rain', 'earth', 'plant'],
      ['plant', 'water', 'tree'],
      ['fire', 'tree', 'charcoal'],
      ['sand', 'fire', 'glass'],
      ['metal', 'electricity', 'wire'],
    ];
    for (const [a, b, r] of expected) expect(recipeBook.combine(a, b)).toBe(r);
  });

  it('can build a valid step-by-step plan for every element', () => {
    for (const e of ELEMENTS) {
      const plan = buildPlan(e.id);
      expect(plan, e.id).not.toBeNull();
      const have = new Set<string>(STARTERS);
      for (const step of plan!) {
        expect(have.has(step.a), `${e.id}: ${step.a}`).toBe(true);
        expect(have.has(step.b), `${e.id}: ${step.b}`).toBe(true);
        expect(recipeBook.combine(step.a, step.b)).toBe(step.result);
        have.add(step.result);
      }
      expect(have.has(e.id)).toBe(true);
    }
  });
});
