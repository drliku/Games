import type { Invention } from '../types/invention';
import { formatYear } from './dateFormatting';

/** The span of years an invention's milestone could plausibly fall in. */
export function dateInterval(inv: Invention): [number, number] {
  return [inv.uncertaintyStartYear ?? inv.comparisonYear, inv.uncertaintyEndYear ?? inv.comparisonYear];
}

export function isUncertain(inv: Invention): boolean {
  const [start, end] = dateInterval(inv);
  return start !== end;
}

/**
 * Minimum clear gap (in years) required between two milestones before we trust their order.
 * Exact, well-documented dates only need to differ. If either date is uncertain, the
 * uncertainty ranges must not touch, and pre-modern uncertain dates need extra breathing room.
 */
export function requiredGap(a: Invention, b: Invention): number {
  if (!isUncertain(a) && !isUncertain(b)) return 1;
  const earliest = Math.min(a.comparisonYear, b.comparisonYear);
  return earliest < 1500 ? 10 : 2;
}

/** True when the order of the two milestones can be established confidently. */
export function canCompare(a: Invention, b: Invention): boolean {
  if (a.id === b.id) return false;
  const [aStart, aEnd] = dateInterval(a);
  const [bStart, bEnd] = dateInterval(b);
  const gap = aEnd < bStart ? bStart - aEnd : bEnd < aStart ? aStart - bEnd : -1;
  return gap >= requiredGap(a, b);
}

/** Returns the invention whose milestone came first. Throws if the pair is not comparable. */
export function earlierOf(a: Invention, b: Invention): Invention {
  if (!canCompare(a, b)) throw new Error(`Cannot confidently order ${a.id} and ${b.id}`);
  return a.comparisonYear < b.comparisonYear ? a : b;
}

/** Checks the database for structural and historical-consistency problems. Returns a list of errors. */
export function validateDatabase(list: readonly Invention[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const inv of list) {
    const tag = `[${inv.id}]`;
    if (ids.has(inv.id)) errors.push(`${tag} duplicate id`);
    ids.add(inv.id);
    if (!/^[a-z0-9-]+$/.test(inv.id)) errors.push(`${tag} id must be kebab-case`);
    if (!Number.isInteger(inv.comparisonYear) || inv.comparisonYear === 0)
      errors.push(`${tag} comparisonYear must be a non-zero integer (no year 0)`);
    if (inv.comparisonYear > new Date().getFullYear()) errors.push(`${tag} comparisonYear is in the future`);
    for (const field of ['name', 'displayDate', 'milestone', 'description', 'interestingFact', 'wikiTitle'] as const) {
      if (!inv[field] || !inv[field].trim()) errors.push(`${tag} missing ${field}`);
    }
    if (inv.sources.length === 0) errors.push(`${tag} needs at least one source`);
    for (const s of inv.sources) if (!/^https:\/\//.test(s)) errors.push(`${tag} source must be an https URL`);

    const hasStart = inv.uncertaintyStartYear !== undefined;
    const hasEnd = inv.uncertaintyEndYear !== undefined;
    if (hasStart !== hasEnd) errors.push(`${tag} uncertainty range needs both start and end`);
    if (hasStart && hasEnd) {
      const [s, e] = [inv.uncertaintyStartYear!, inv.uncertaintyEndYear!];
      if (s > e) errors.push(`${tag} uncertainty start is after end`);
      if (s === 0 || e === 0) errors.push(`${tag} uncertainty range uses year 0`);
      if (inv.comparisonYear < s || inv.comparisonYear > e)
        errors.push(`${tag} comparisonYear ${inv.comparisonYear} outside range ${s}..${e}`);
    }

    if (!isUncertain(inv)) {
      // Exact dates: the displayed date must be exactly the comparison year, and the
      // explanation must mention it, so what players read matches what we compare.
      const expected = formatYear(inv.comparisonYear);
      if (inv.displayDate !== expected) errors.push(`${tag} displayDate "${inv.displayDate}" should be "${expected}"`);
      if (!inv.description.includes(String(Math.abs(inv.comparisonYear))))
        errors.push(`${tag} description should mention ${Math.abs(inv.comparisonYear)}`);
    } else {
      // Uncertain dates must be visibly qualified.
      if (!/c\.|century|–|years ago|BCE/.test(inv.displayDate))
        errors.push(`${tag} uncertain date "${inv.displayDate}" should be qualified (c., range, century…)`);
    }
    if (inv.comparisonYear < 0 && !/BCE|years ago/.test(inv.displayDate))
      errors.push(`${tag} BCE year must be displayed as BCE`);
  }
  return errors;
}
