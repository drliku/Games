const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MONTH = 30.44 * DAY
const YEAR = 365.25 * DAY

function plural(n: number, unit: string) {
  return `${n.toLocaleString('en-US')} ${unit}${n === 1 ? '' : 's'}`
}

/**
 * Human-readable duration for crack-time estimates.
 * Deliberately never says "never" or "impossible": every password can be
 * guessed eventually, the question is only how long it takes.
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 1) return 'Less than a second'
  if (seconds < MINUTE) return plural(Math.round(seconds), 'second')
  if (seconds < HOUR) return plural(Math.round(seconds / MINUTE), 'minute')
  if (seconds < DAY) return plural(Math.round(seconds / HOUR), 'hour')
  if (seconds < MONTH) return plural(Math.round(seconds / DAY), 'day')
  if (seconds < YEAR) return plural(Math.round(seconds / MONTH), 'month')
  const years = seconds / YEAR
  if (years < 100) return plural(Math.round(years), 'year')
  if (years < 10_000) return 'Centuries'
  return 'More than 10,000 years'
}

const NAMED_POWERS: [number, string][] = [
  [15, 'quadrillion'],
  [12, 'trillion'],
  [9, 'billion'],
  [6, 'million'],
]

/** "about 3.2 million", or a power of ten for very large numbers. */
export function formatBigNumber(log10: number): string {
  if (!Number.isFinite(log10) || log10 < 0) return '1'
  if (log10 < 6) return Math.round(10 ** log10).toLocaleString('en-US')
  for (const [power, name] of NAMED_POWERS) {
    if (log10 >= power && log10 < power + 3) {
      const mantissa = 10 ** (log10 - power)
      const shown = mantissa >= 100 ? Math.round(mantissa) : Math.round(mantissa * 10) / 10
      return `${shown.toLocaleString('en-US')} ${name}`
    }
  }
  return `10^${Math.round(log10)}`
}

export function formatInt(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}
