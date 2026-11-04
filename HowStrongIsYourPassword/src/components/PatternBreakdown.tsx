import { AnimatePresence, motion } from 'framer-motion'
import type { Segment, Tone } from '../lib/analyze'
import { cn } from '../lib/cn'

export const TONE_STYLES: Record<Tone, { text: string; border: string; bg: string; dot: string }> = {
  danger: { text: 'text-s0-ink', border: 'border-s0/40', bg: 'bg-s0/[0.07]', dot: 'bg-s0' },
  warn: { text: 'text-s1-ink', border: 'border-s1/50', bg: 'bg-s1/[0.09]', dot: 'bg-s1' },
  ok: { text: 'text-s4-ink', border: 'border-s4/40', bg: 'bg-s4/[0.07]', dot: 'bg-s4' },
  neutral: { text: 'text-muted', border: 'border-line-strong', bg: 'bg-mist', dot: 'bg-muted' },
}

interface PatternBreakdownProps {
  segments: Segment[]
  revealed: boolean
}

/** The password split into the chunks an attacker would model separately. */
export function PatternBreakdown({ segments, revealed }: PatternBreakdownProps) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="How an attacker breaks the password into parts">
      <AnimatePresence initial={false} mode="popLayout">
        {segments.map((s, i) => {
          const t = TONE_STYLES[s.tone]
          return (
            <motion.li
              layout
              key={`${i}-${s.kind}-${s.token.length}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className={cn('flex min-w-0 max-w-full flex-col rounded-lg border px-2.5 py-1.5', t.border, t.bg)}
            >
              <span className="mono-secret text-[0.9375rem] text-navy">
                {revealed ? s.token : '•'.repeat(Math.min([...s.token].length, 24))}
              </span>
              <span className={cn('font-display text-[0.8125rem] leading-tight tracking-[0.04em] uppercase', t.text)}>{s.label}</span>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ol>
  )
}
