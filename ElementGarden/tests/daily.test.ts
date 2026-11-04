import { describe, expect, it } from 'vitest';
import { dailyCandidates, dateKey, getDailyChallenge, DAILY_MAX_STEPS, DAILY_MIN_STEPS } from '../src/engine/daily';
import { buildPlan } from '../src/engine/graph';
import { createSave } from '../src/engine/save';
import { combineElements, restartDaily, startDaily } from '../src/engine/game';
import { STARTERS } from '../src/data/elements';

function* days(n: number) {
  const d = new Date(2026, 0, 1);
  for (let i = 0; i < n; i++) {
    yield dateKey(d);
    d.setDate(d.getDate() + 1);
  }
}

describe('daily challenge', () => {
  it('formats date keys', () => {
    expect(dateKey(new Date(2026, 2, 7))).toBe('2026-03-07');
  });

  it('has a healthy pool of candidate targets', () => {
    expect(dailyCandidates().length).toBeGreaterThan(50);
  });

  it('is deterministic for a given date', () => {
    expect(getDailyChallenge('2026-05-05')).toEqual(getDailyChallenge('2026-05-05'));
  });

  it('varies across days', () => {
    const targets = new Set([...days(60)].map((k) => getDailyChallenge(k).target));
    expect(targets.size).toBeGreaterThan(20);
  });

  it('is always reachable from the starters within the combination limit (two years)', () => {
    for (const key of days(730)) {
      const c = getDailyChallenge(key);
      const plan = buildPlan(c.target, STARTERS);
      expect(plan, key).not.toBeNull();
      expect(plan!.length).toBe(c.par);
      expect(c.par).toBeGreaterThanOrEqual(DAILY_MIN_STEPS);
      expect(c.par).toBeLessThanOrEqual(DAILY_MAX_STEPS);
      expect(c.limit).toBeGreaterThan(c.par);
    }
  });

  it('can be won by following the plan inside a daily run', () => {
    for (const key of ['2026-02-14', '2026-07-04', '2026-12-25']) {
      let save = startDaily(createSave(0), key);
      const plan = buildPlan(save.daily!.target, STARTERS)!;
      for (const s of plan) save = combineElements(save, s.a, s.b, 'daily').save;
      expect(save.daily!.status).toBe('won');
      expect(save.daily!.combos).toBe(plan.length);
      expect(save.dailyHistory[key].won).toBe(true);
      // Daily discoveries also join the main collection.
      expect(save.discovered).toContain(save.daily!.target);
    }
  });

  it('uses a separate inventory from the main collection', () => {
    let save = createSave(0);
    save = combineElements(save, 'fire', 'water', 'classic').save; // steam in collection
    save = startDaily(save, '2026-03-01');
    expect(save.daily!.discovered).toEqual([...STARTERS]);
    expect(combineElements(save, 'steam', 'metal', 'daily').result).toBeNull();
  });

  it('is lost after running out of combinations, and can be restarted', () => {
    let save = startDaily(createSave(0), '2026-03-02');
    const limit = save.daily!.limit;
    for (let i = 0; i < limit && save.daily!.status === 'playing'; i++) {
      save = combineElements(save, 'fire', 'water', 'daily').save; // repeat a non-target recipe
    }
    expect(save.daily!.status).toBe('lost');
    expect(combineElements(save, 'fire', 'air', 'daily').result).toBeNull();
    save = restartDaily(save);
    expect(save.daily!.status).toBe('playing');
    expect(save.daily!.combos).toBe(0);
  });

  it('keeps the same run when resumed on the same day', () => {
    let save = startDaily(createSave(0), '2026-04-01');
    save = combineElements(save, 'fire', 'water', 'daily').save;
    expect(startDaily(save, '2026-04-01').daily!.combos).toBe(1);
    expect(startDaily(save, '2026-04-02').daily!.combos).toBe(0);
  });
});
