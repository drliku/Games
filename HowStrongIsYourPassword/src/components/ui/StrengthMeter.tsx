import { motion } from 'framer-motion'
import { SCORE_META, type Score } from '../../lib/analyze'
import { cn } from '../../lib/cn'

interface StrengthMeterProps {
  score: Score | null
  guessesLog10: number | null
  size?: 'lg' | 'sm'
  className?: string
}

/** Continuous bar driven by log10(guesses), coloured by the zxcvbn score band. */
export function StrengthMeter({ score, guessesLog10, size = 'lg', className }: StrengthMeterProps) {
  const fraction = guessesLog10 == null ? 0 : Math.min(1, Math.max(0.04, guessesLog10 / 16))
  const color = score == null ? 'var(--color-line-strong)' : SCORE_META[score].color
  const label = score == null ? 'No password entered' : `Strength: ${SCORE_META[score].label}`

  return (
    <div
      role="meter"
      aria-label="Password strength"
      aria-valuemin={0}
      aria-valuemax={4}
      aria-valuenow={score ?? 0}
      aria-valuetext={label}
      className={cn('relative w-full overflow-hidden rounded-full bg-mist', size === 'lg' ? 'h-3' : 'h-2', className)}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        initial={false}
        animate={{ width: `${fraction * 100}%`, backgroundColor: color }}
        transition={{ type: 'spring', stiffness: 140, damping: 22 }}
      />
      {/* Score band boundaries (10^3, 10^6, 10^8, 10^10 guesses) */}
      {[3, 6, 8, 10].map((t) => (
        <span
          key={t}
          aria-hidden="true"
          className="absolute inset-y-0 w-0.5 bg-paper"
          style={{ left: `${(t / 16) * 100}%` }}
        />
      ))}
    </div>
  )
}
