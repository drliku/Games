import { describe, expect, it } from 'vitest';
import { applyHint, isTileCorrect, moveCount, newGame, reset, restore, snapshot, stars, tap, undo } from './game';
import { getLevel } from './levels';

const firstRotatable = (s: ReturnType<typeof newGame>) =>
  s.puzzle.tiles.findIndex((t) => t.kind !== 'empty' && !t.locked);

describe('game state', () => {
  it('rotates tiles and counts moves', () => {
    const s0 = newGame(getLevel(6));
    const c = firstRotatable(s0);
    const s1 = tap(s0, c);
    expect(s1.rot[c]).toBe(s0.rot[c] + 1);
    expect(moveCount(s1)).toBe(1);
    const s2 = tap(s1, c, -1);
    expect(s2.rot[c]).toBe(s0.rot[c]);
    expect(moveCount(s2)).toBe(2);
  });

  it('ignores taps on locked tiles', () => {
    const s0 = newGame(getLevel(6));
    const battery = s0.puzzle.tiles.findIndex((t) => t.kind === 'battery');
    expect(tap(s0, battery)).toBe(s0);
  });

  it('toggles switches', () => {
    const s0 = newGame(getLevel(13));
    const sw = s0.puzzle.tiles.findIndex((t) => t.kind === 'switch');
    const s1 = tap(s0, sw);
    expect(s1.closed[sw]).toBe(!s0.closed[sw]);
    expect(undo(s1).closed[sw]).toBe(s0.closed[sw]);
  });

  it('undoes moves in order', () => {
    const s0 = newGame(getLevel(9));
    const c = firstRotatable(s0);
    let s = tap(tap(tap(s0, c), c), c);
    expect(moveCount(s)).toBe(3);
    s = undo(s);
    expect(s.rot[c]).toBe(s0.rot[c] + 2);
    s = undo(undo(s));
    expect(s.rot[c]).toBe(s0.rot[c]);
    expect(moveCount(s)).toBe(0);
    expect(undo(s)).toBe(s);
  });

  it('resets to the starting layout', () => {
    const s0 = newGame(getLevel(14));
    let s = s0;
    s0.puzzle.tiles.forEach((t, c) => {
      if (t.kind !== 'empty') s = tap(s, c);
    });
    s = reset(s);
    expect(moveCount(s)).toBe(0);
    s.rot.forEach((r, c) => expect(((r % 4) + 4) % 4).toBe(s0.puzzle.initialRot[c]));
    expect(s.closed).toEqual(s0.puzzle.initialClosed);
    expect(s.result.ok).toBe(false);
  });

  it('hints fix exactly one tile at a time and eventually solve every level', () => {
    for (let n = 1; n <= 30; n++) {
      let s = newGame(getLevel(n));
      let hints = 0;
      while (!s.solved) {
        const h = applyHint(s);
        expect(h).not.toBeNull();
        const before = s;
        s = h!.state;
        hints++;
        expect(isTileCorrect(s, h!.cell)).toBe(true);
        expect(moveCount(s)).toBe(moveCount(before) + 1);
        expect(hints).toBeLessThan(200);
      }
      expect(s.hintsUsed).toBe(hints);
    }
  });

  it('a hint can be undone', () => {
    const s0 = newGame(getLevel(8));
    const h = applyHint(s0)!;
    const back = undo(h.state);
    expect(back.rot).toEqual(s0.rot);
    expect(back.closed).toEqual(s0.closed);
  });

  it('completes when the reference solution is entered and then locks input', () => {
    const p = getLevel(16);
    let s = newGame(p);
    p.tiles.forEach((t, c) => {
      if (p.solutionMask[c] < 0 || t.locked) return;
      while (!isTileCorrect(s, c)) s = tap(s, c);
    });
    p.tiles.forEach((t, c) => {
      if (t.kind === 'switch' && s.closed[c] !== p.solutionClosed[c] && !s.solved) s = tap(s, c);
    });
    expect(s.solved).toBe(true);
    expect(s.result.litCount).toBe(s.result.bulbCount);
    const c = firstRotatable(s);
    expect(tap(s, c)).toBe(s);
    expect(applyHint(s)).toBeNull();
  });

  it('saves and restores progress', () => {
    const p = getLevel(10);
    const s = tap(tap(newGame(p), firstRotatable(newGame(p))), firstRotatable(newGame(p)));
    const r = restore(p, JSON.parse(JSON.stringify(snapshot(s))));
    expect(r.rot).toEqual(s.rot);
    expect(moveCount(r)).toBe(2);
    expect(restore(getLevel(11), snapshot(s)).rot).toEqual(getLevel(11).initialRot);
  });

  it('awards stars', () => {
    expect(stars(5, 5, 0)).toBe(3);
    expect(stars(5, 5, 1)).toBe(2);
    expect(stars(9, 5, 0)).toBe(2);
    expect(stars(30, 5, 0)).toBe(1);
  });
});
