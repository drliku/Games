import type { CrackScenario } from '../lib/analyze'
import { cn } from '../lib/cn'
import { formatDuration } from '../lib/format'

const YEAR = 365.25 * 24 * 3600

export function toneForSeconds(seconds: number) {
  if (seconds < 3600) return 'text-s0-ink'
  if (seconds < 30 * 24 * 3600) return 'text-s1-ink'
  if (seconds < 10 * YEAR) return 'text-s2-ink'
  return 'text-s4-ink'
}

/** Four attack scenarios with zxcvbn's time estimates. Always labelled as estimates. */
export function CrackTimes({ crack }: { crack: CrackScenario[] }) {
  return (
    <div>
      <ul className="divide-y divide-line">
        {crack.map((row) => (
          <li key={row.key} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-navy">{row.label}</p>
              <p className="text-sm leading-snug text-muted">
                {row.description} <span className="whitespace-nowrap text-faint">({row.rate})</span>
              </p>
            </div>
            <p className={cn('shrink-0 text-right font-semibold tabular-nums', toneForSeconds(row.seconds))}>
              {formatDuration(row.seconds)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">
        Educational estimates from zxcvbn. Real cracking time depends on the attacker’s hardware, the site’s rate limits, whether
        password hashes were stolen, and the hashing method used. No password is impossible to crack.
      </p>
    </div>
  )
}
