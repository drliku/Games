import { describe, expect, it } from 'vitest';
import { describeGap, formatAxisYear, formatYear, yearsBetween } from './dateFormatting';
import { buildTimelineScale, toAstronomical } from './timelineScale';

describe('formatYear', () => {
  it('formats CE years', () => {
    expect(formatYear(1876)).toBe('1876');
    expect(formatYear(2012)).toBe('2012');
    expect(formatYear(1024)).toBe('1024');
  });
  it('labels early CE years explicitly', () => {
    expect(formatYear(105)).toBe('105 CE');
    expect(formatYear(1)).toBe('1 CE');
  });
  it('formats BCE years from negative numbers', () => {
    expect(formatYear(-312)).toBe('312 BCE');
    expect(formatYear(-3500)).toBe('3500 BCE');
    expect(formatYear(-18000)).toBe('18,000 BCE');
  });
  it('rejects year 0 and non-integers', () => {
    expect(() => formatYear(0)).toThrow();
    expect(() => formatYear(1.5)).toThrow();
  });
});

describe('yearsBetween', () => {
  it('handles same-era differences', () => {
    expect(yearsBetween(1876, 1879)).toBe(3);
    expect(yearsBetween(1879, 1876)).toBe(3);
    expect(yearsBetween(-3500, -3000)).toBe(500);
  });
  it('skips the non-existent year 0 across the BCE/CE boundary', () => {
    expect(yearsBetween(-1, 1)).toBe(1);
    expect(yearsBetween(-312, 105)).toBe(416);
  });
});

describe('describeGap', () => {
  it('uses exact numbers for precise gaps', () => {
    expect(describeGap(3)).toBe('3 years');
    expect(describeGap(1)).toBe('1 year');
    expect(describeGap(150)).toBe('150 years');
  });
  it('rounds and qualifies approximate or very large gaps', () => {
    expect(describeGap(1717, true)).toBe('about 1,700 years');
    expect(describeGap(63_876)).toBe('about 64,000 years');
    expect(describeGap(44, true)).toBe('about 44 years');
  });
});

describe('timeline scale', () => {
  it('maps BCE years onto a continuous axis', () => {
    expect(toAstronomical(1)).toBe(1);
    expect(toAstronomical(-1)).toBe(0);
    expect(toAstronomical(-3500)).toBe(-3499);
  });
  it('places points proportionally (mathematically accurate spacing)', () => {
    const s = buildTimelineScale([[1876, 1876], [1879, 1879]]);
    const a = s.pos(1876);
    const b = s.pos(1879);
    const mid = s.pos(1877.5);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeLessThan(100);
    expect(b).toBeGreaterThan(a);
    expect(mid - a).toBeCloseTo(b - mid, 6);
  });
  it('produces in-range ticks that never use year 0, labelled correctly', () => {
    const s = buildTimelineScale([[-312, -312], [105, 105]]);
    expect(s.ticks.length).toBeGreaterThan(1);
    for (const t of s.ticks) {
      expect(t.year).not.toBe(0);
      expect(t.pct).toBeGreaterThanOrEqual(0);
      expect(t.pct).toBeLessThanOrEqual(100);
      expect(t.label).toBe(formatAxisYear(t.year));
      expect(s.pos(t.year)).toBeCloseTo(t.pct, 9);
    }
    // ticks are ordered left to right
    const pcts = s.ticks.map((t) => t.pct);
    expect([...pcts].sort((x, y) => x - y)).toEqual(pcts);
  });
});
