import { describe, expect, it } from 'vitest';
import { ELEMENTS, STARTERS } from '../src/data/elements';
import { createSave } from '../src/engine/save';
import { combineElements, requestHint, toggleFavorite } from '../src/engine/game';
import { availableRecipes, getHint, rechargeHints, MAX_HINT_CHARGES, HINT_RECHARGE_MS } from '../src/engine/hints';
import { QUESTS, questPath, questProgress } from '../src/engine/quests';
import { ACHIEVEMENTS } from '../src/engine/achievements';
import { recipeBook } from '../src/engine/recipeBook';
import { mulberry32 } from '../src/engine/rng';

describe('combining', () => {
  it('discovers a new element and records the recipe', () => {
    const out = combineElements(createSave(0), 'fire', 'water', 'classic', 1);
    expect(out.result).toBe('steam');
    expect(out.isNew).toBe(true);
    expect(out.save.discovered).toContain('steam');
    expect(out.save.foundRecipes.steam).toEqual(['fire+water']);
    expect(out.achievements).toContain('first');
  });

  it('does not celebrate an element that is already discovered', () => {
    const first = combineElements(createSave(0), 'water', 'fire', 'classic');
    const again = combineElements(first.save, 'fire', 'water', 'classic');
    expect(again.result).toBe('steam');
    expect(again.isNew).toBe(false);
    expect(again.save.discovered.filter((d) => d === 'steam')).toHaveLength(1);
  });

  it('handles failed combinations gently', () => {
    const out = combineElements(createSave(0), 'fire', 'earth', 'classic');
    expect(out.result).toBe('lava');
    const fail = combineElements(createSave(0), 'water', 'fire', 'classic');
    const nope = combineElements(fail.save, 'steam', 'steam', 'classic');
    expect(nope.result).toBeNull();
    expect(nope.save.stats.failed).toBe(1);
  });

  it('refuses ingredients the player does not own', () => {
    const out = combineElements(createSave(0), 'metal', 'electricity', 'classic');
    expect(out.result).toBeNull();
    expect(out.save.discovered).toHaveLength(4);
  });

  it('unlocks count achievements at the right milestones', () => {
    let save = createSave(0);
    const unlocked: string[] = [];
    // Play through the recipe book in dependency order until 25 discoveries.
    while (save.discovered.length - 4 < 25) {
      const r = availableRecipes(new Set(save.discovered))[0];
      const out = combineElements(save, r.a, r.b, 'classic');
      unlocked.push(...out.achievements);
      save = out.save;
    }
    expect(unlocked).toContain('first');
    expect(unlocked).toContain('d10');
    expect(unlocked).toContain('d25');
    expect(unlocked).not.toContain('d50');
  });

  it('awards the favourites achievement', () => {
    let save = createSave(0);
    for (const id of STARTERS) save = toggleFavorite(save, id).save;
    expect(save.favorites).toHaveLength(4);
    const out = toggleFavorite(combineElements(save, 'fire', 'water', 'classic').save, 'steam');
    expect(out.achievements).toContain('fav5');
  });
});

describe('full playthrough', () => {
  it('reaches every element and every achievement except play-style ones by following hints', () => {
    let save = createSave(0);
    const rand = mulberry32(42);
    let guard = 0;
    for (;;) {
      const hint = getHint(new Set(save.discovered), { rand, kind: 'pair' });
      if (!hint || hint.kind !== 'pair') break;
      // A hint must always be actionable.
      expect(save.discovered).toContain(hint.a);
      expect(save.discovered).toContain(hint.b);
      expect(save.discovered).not.toContain(hint.result);
      const out = combineElements(save, hint.a, hint.b, 'classic');
      expect(out.result).toBe(hint.result);
      expect(out.isNew).toBe(true);
      save = out.save;
      if (++guard > 2000) throw new Error('playthrough did not terminate');
    }
    expect(save.discovered.length).toBe(ELEMENTS.length);
    expect(save.completedQuests.length).toBe(QUESTS.length);
    const earned = new Set(Object.keys(save.achievements));
    for (const a of ACHIEVEMENTS.filter((x) => x.group !== 'play' || x.id.startsWith('q'))) {
      expect(earned.has(a.id), a.id).toBe(true);
    }
  });
});

describe('hints', () => {
  it('never suggests a recipe with missing ingredients', () => {
    const rand = mulberry32(7);
    const inventory = new Set<string>(STARTERS);
    for (let i = 0; i < 200; i++) {
      const h = getHint(inventory, { rand })!;
      expect(h).not.toBeNull();
      if (h.kind === 'pair') {
        expect(inventory.has(h.a) && inventory.has(h.b)).toBe(true);
        expect(recipeBook.combine(h.a, h.b)).toBe(h.result);
      } else {
        expect(inventory.has(h.known) && inventory.has(h.hidden)).toBe(true);
        expect(recipeBook.combine(h.known, h.hidden)).toBe(h.result);
      }
      expect(inventory.has(h.result)).toBe(false);
      if (i % 5 === 4) inventory.add(h.result);
    }
  });

  it('steers toward a target when given one', () => {
    const h = getHint(new Set(STARTERS), { target: 'rainbow', kind: 'pair', rand: () => 0 });
    expect(h).not.toBeNull();
    expect(questPathContains('q_rainbow', h!.kind === 'pair' ? h!.result : '')).toBe(true);
  });

  it('returns null when nothing new is possible', () => {
    expect(getHint(new Set(ELEMENTS.map((e) => e.id)))).toBeNull();
  });

  it('uses limited charges that recharge over time', () => {
    let save = createSave(0);
    for (let i = 0; i < MAX_HINT_CHARGES; i++) {
      const out = requestHint(save, 'classic', 1000);
      expect(out.hint).not.toBeNull();
      save = out.save;
    }
    expect(save.hints.charges).toBe(0);
    expect(requestHint(save, 'classic', 1000).hint).toBeNull();
    const later = requestHint(save, 'classic', 1000 + HINT_RECHARGE_MS + 1);
    expect(later.hint).not.toBeNull();
    expect(rechargeHints(0, 0, HINT_RECHARGE_MS * 10)).toEqual({ charges: MAX_HINT_CHARGES, updatedAt: HINT_RECHARGE_MS * 10 });
  });
});

function questPathContains(questId: string, id: string) {
  return questPath(questId).some((s) => s.result === id);
}

describe('quests', () => {
  it('has the requested quests', () => {
    const targets = QUESTS.map((q) => q.target);
    for (const t of ['electricity', 'dinosaur', 'telescope', 'dna', 'solar_system']) expect(targets).toContain(t);
  });

  it('every quest has a valid guided path from the starters', () => {
    for (const q of QUESTS) {
      const path = questPath(q.id);
      expect(path.length, q.id).toBeGreaterThan(0);
      expect(path[path.length - 1].result).toBe(q.target);
      const have = new Set<string>(STARTERS);
      for (const s of path) {
        expect(have.has(s.a) && have.has(s.b), `${q.id}: ${s.a}+${s.b}`).toBe(true);
        expect(recipeBook.combine(s.a, s.b)).toBe(s.result);
        have.add(s.result);
      }
    }
  });

  it('completes when the target is created', () => {
    let save = createSave(0);
    for (const s of questPath('q_electricity')) save = combineElements(save, s.a, s.b, 'classic').save;
    expect(save.completedQuests).toContain('q_electricity');
    expect(questProgress('q_electricity', new Set(save.discovered)).complete).toBe(true);
  });
});
