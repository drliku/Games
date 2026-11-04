import type { Invention } from '../types/invention';
import { describeGap, yearsBetween } from './dateFormatting';
import { isUncertain } from './historyValidation';
import { hashString } from './shuffle';

export interface Explanation {
  earlier: Invention;
  later: Invention;
  /** e.g. "Telephone came first — 3 years earlier." */
  headline: string;
  /** The two milestone sentences. */
  body: string;
  /** One interesting fact for this round. */
  fact: string;
  approximate: boolean;
}

export function buildExplanation(a: Invention, b: Invention): Explanation {
  const [earlier, later] = a.comparisonYear < b.comparisonYear ? [a, b] : [b, a];
  const approximate = isUncertain(earlier) || isUncertain(later);
  const gap = yearsBetween(earlier.comparisonYear, later.comparisonYear);
  const headline = `${earlier.name} came first — ${describeGap(gap, approximate)} earlier.`;
  // Alternate deterministically between the two facts so a given pair always teaches the same thing.
  const fact = hashString(earlier.id + later.id) % 2 === 0 ? earlier.interestingFact : later.interestingFact;
  return { earlier, later, headline, body: `${earlier.description} ${later.description}`, fact, approximate };
}
