/**
 * Year conventions: positive = CE, negative = BCE. There is no year 0
 * (1 BCE is followed directly by 1 CE), so differences that cross the era
 * boundary must subtract one.
 */

const fmt = (n: number) => (n >= 10000 ? n.toLocaleString('en-US') : String(n));

/** Format an internal year as text, e.g. 1876 → "1876", -3500 → "3500 BCE", 105 → "105 CE". */
export function formatYear(year: number): string {
  if (!Number.isInteger(year) || year === 0) throw new RangeError(`Invalid year: ${year}`);
  if (year < 0) return `${fmt(-year)} BCE`;
  if (year < 1000) return `${year} CE`;
  return fmt(year);
}

/** Number of calendar years between two years, accounting for the missing year 0. */
export function yearsBetween(a: number, b: number): number {
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  const diff = hi - lo;
  return lo < 0 && hi > 0 ? diff - 1 : diff;
}

/** Human description of a gap, e.g. "3 years", "about 1,700 years". */
export function describeGap(years: number, approximate = false): string {
  if (years === 1) return approximate ? 'about a year' : '1 year';
  let n = years;
  if (approximate || years >= 1000) {
    const step = years >= 10000 ? 1000 : years >= 1000 ? 100 : years >= 100 ? 10 : 1;
    n = Math.max(step, Math.round(years / step) * step);
  }
  const text = `${n.toLocaleString('en-US')} years`;
  return approximate || n !== years ? `about ${text}` : text;
}

/** Short tick label for a timeline axis, e.g. -3000 → "3000 BCE", 1850 → "1850". */
export function formatAxisYear(year: number): string {
  if (year === 0) return '1 CE';
  if (year < 0) return `${fmt(-year)} BCE`;
  return fmt(year);
}
