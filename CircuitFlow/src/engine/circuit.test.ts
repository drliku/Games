import { describe, expect, it } from 'vitest';
import { evaluate, type Layout, type TileDef } from './circuit';

// Masks: N=1, E=2, S=4, W=8.
const W_ = (base: number): TileDef => ({ kind: 'wire', base, locked: false });
const B_ = (base: number): TileDef => ({ kind: 'bulb', base, locked: false });
const S_ = (base: number): TileDef => ({ kind: 'switch', base, locked: true });
const BAT = (base: number, plus: number): TileDef => ({ kind: 'battery', base, locked: true, plus });
const E_: TileDef = { kind: 'empty', base: 0, locked: true };

const zeros = (l: Layout) => new Array(l.tiles.length).fill(0);
const off = (l: Layout) => new Array(l.tiles.length).fill(false);
const run = (l: Layout, rot = zeros(l), closed = off(l)) => evaluate(l, rot, closed);

// 2×2 loop: battery (+ east) → bulb → wire → wire → battery (−).
const tiny = (): Layout => ({ w: 2, h: 2, tiles: [BAT(6, 1), B_(12), W_(3), W_(9)] });

// 3×3: two routes between the top-left and bottom-left of the battery.
//   (0,0) corner  (1,0) T       (2,0) corner
//   (0,1) battery (1,1) middle  (2,1) outer
//   (0,2) corner  (1,2) T       (2,2) corner
const ladder = (middle: TileDef, outer: TileDef, topLeft: TileDef = W_(6)): Layout => ({
  w: 3,
  h: 3,
  tiles: [topLeft, W_(14), W_(12), BAT(5, 0), middle, outer, W_(3), W_(11), W_(9)],
});

describe('electrical solver', () => {
  it('lights a bulb in a closed loop', () => {
    const r = run(tiny());
    expect(r.ok).toBe(true);
    expect(r.status).toBe('solved');
    expect(r.lit[1]).toBe(true);
    expect(r.brightness[1]).toBeCloseTo(1);
  });

  it('does not light a bulb connected on one side only', () => {
    const l = tiny();
    const rot = zeros(l);
    rot[3] = 1; // corner now faces N+E: touches the bulb but not the return wire
    const r = run(l, rot);
    expect(r.ok).toBe(false);
    expect(r.lit[1]).toBe(false);
    expect(r.status).toBe('open');
  });

  it('requires both facing sides to be open to connect', () => {
    const l = tiny();
    const rot = zeros(l);
    rot[2] = 2; // wire faces away from both neighbours
    const r = run(l, rot);
    expect(r.litCount).toBe(0);
  });

  it('works with any rotation that yields the same shape', () => {
    const l: Layout = { w: 2, h: 2, tiles: [BAT(6, 1), B_(6), W_(3), W_(9)] };
    const rot = zeros(l);
    rot[1] = 1; // bulb E|S rotated → S|W, which is what the loop needs
    expect(run(l, rot).ok).toBe(true);
  });

  it('respects switches', () => {
    const l: Layout = { w: 2, h: 2, tiles: [BAT(6, 1), B_(12), W_(3), S_(9)] };
    expect(run(l).ok).toBe(false);
    const closed = off(l);
    closed[3] = true;
    expect(run(l, zeros(l), closed).ok).toBe(true);
  });

  it('detects a direct short across the battery and lights nothing', () => {
    const l = ladder(W_(5), B_(5));
    const r = run(l);
    expect(r.short).toBe(true);
    expect(r.status).toBe('short');
    expect(r.litCount).toBe(0);
    expect(r.ok).toBe(false);
  });

  it('powers parallel bulbs independently at full voltage', () => {
    const l = ladder(B_(5), B_(5));
    const r = run(l);
    expect(r.ok).toBe(true);
    expect(r.brightness[4]).toBeCloseTo(1);
    expect(r.brightness[5]).toBeCloseTo(1);
    // Removing one branch leaves the other lit.
    const rot = zeros(l);
    rot[4] = 1;
    const r2 = run(l, rot);
    expect(r2.lit[5]).toBe(true);
    expect(r2.lit[4]).toBe(false);
  });

  it('splits voltage between series bulbs', () => {
    const l = ladder(E_, B_(5), B_(6));
    const r = run(l);
    expect(r.ok).toBe(true);
    expect(r.brightness[0]).toBeCloseTo(0.5);
    expect(r.brightness[5]).toBeCloseTo(0.5);
  });

  it('leaves a bypassed bulb dark without calling it a full short', () => {
    const l = ladder(W_(5), B_(5), B_(6));
    const r = run(l);
    expect(r.short).toBe(false);
    expect(r.lit[0]).toBe(true);
    expect(r.lit[5]).toBe(false);
    expect(r.bypassedBulbs).toBe(1);
    expect(r.ok).toBe(false);
  });

  it('marks only current-carrying wire sides as live', () => {
    const l = ladder(E_, B_(5));
    const r = run(l);
    expect(r.ok).toBe(true);
    // The T at (1,0) has a dangling south arm into an empty cell.
    expect(r.live[1]).toBe(2 | 8);
    expect(r.live[4]).toBe(0);
  });

  it('shows no live wires for an open circuit', () => {
    const l = tiny();
    const rot = zeros(l);
    rot[3] = 1;
    const r = run(l, rot);
    expect(r.live.every((m) => m === 0)).toBe(true);
    // ...but the wires touching the battery are still marked as charged.
    expect(r.charged[0]).not.toBe(0);
  });

  it('reports partial progress', () => {
    const l = ladder(B_(5), B_(5), B_(6));
    const rot = zeros(l);
    rot[5] = 1;
    const r = run(l, rot);
    expect(r.status).toBe('partial');
    expect(r.litCount).toBe(2);
    expect(r.bulbCount).toBe(3);
  });
});
