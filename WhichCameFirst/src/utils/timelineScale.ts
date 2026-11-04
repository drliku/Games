import { formatAxisYear } from './dateFormatting';

/**
 * Linear timeline scale over historical years.
 *
 * Historical years skip 0 (1 BCE → 1 CE), so positions are computed on the
 * astronomical axis (1 BCE = 0, 2 BCE = −1, …), which is continuous. Tick marks are
 * placed at round *historical* years and converted, so labels sit exactly where
 * those years fall.
 */
export const toAstronomical = (year: number) => (year < 0 ? year + 1 : year);

export interface TimelineScale {
  pos: (year: number) => number; // 0–100 (%)
  ticks: { year: number; pct: number; label: string }[];
  note?: string;
}

function niceStep(span: number, target = 4): number {
  const raw = span / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  return Math.max(1, nice * mag);
}

export function buildTimelineScale(intervals: [number, number][]): TimelineScale {
  const lo = Math.min(...intervals.map(([s]) => toAstronomical(s)));
  const hi = Math.max(...intervals.map(([, e]) => toAstronomical(e)));
  const span = Math.max(hi - lo, 1);
  const pad = Math.max(span * 0.14, 1);
  const d0 = lo - pad;
  const d1 = hi + pad;
  const pos = (year: number) => ((toAstronomical(year) - d0) / (d1 - d0)) * 100;

  const step = niceStep(d1 - d0);
  const ticks: TimelineScale['ticks'] = [];
  // Candidate historical years: multiples of `step`, skipping the non-existent year 0.
  const first = Math.ceil((d0 - 1) / step) * step;
  for (let y = first; y <= d1 + step; y += step) {
    if (y === 0) continue;
    const pct = pos(y);
    if (pct < 0 || pct > 100) continue;
    ticks.push({ year: y, pct, label: formatAxisYear(y) });
  }
  return { pos, ticks, note: `Drawn to scale · grid every ${step.toLocaleString('en-US')} year${step === 1 ? '' : 's'}` };
}
