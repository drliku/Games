import type { HistoricalFigure } from "../types/game";

function year(y: number, withEra: boolean): string {
  if (y < 0) return withEra ? `${-y} BCE` : `${-y}`;
  return withEra ? `${y} CE` : `${y}`;
}

/**
 * Formats a lifespan with BCE/CE conventions:
 *   356–323 BCE · 63 BCE – 14 CE · 121–180 CE · 1564–1616 · c. 1303–1213 BCE · d. 415 CE
 */
export function formatLifespan(f: Pick<HistoricalFigure, "birthYear" | "deathYear" | "approximateDates">): string {
  const c = f.approximateDates ? "c. " : "";
  const { birthYear: b, deathYear: d } = f;

  if (b === null && d === null) return "Dates unknown";
  if (b === null) return `d. ${c}${year(d!, d! < 1000)}`;
  if (d === null) return `b. ${c}${year(b, b < 1000)}`;

  if (b < 0 && d < 0) return `${c}${year(b, false)}–${year(d, true)}`;
  if (b < 0 && d > 0) return `${c}${year(b, true)} – ${year(d, true)}`;
  if (d < 1000) return `${c}${year(b, false)}–${year(d, true)}`;
  return `${c}${b}–${d}`;
}
