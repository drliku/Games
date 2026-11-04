import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Lightbulb, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { INITIAL_EXAMPLE, TESTER_EXAMPLES } from '../data/examples'
import { useClearOnLeave } from '../hooks/useClearOnLeave'
import { analyze, SCORE_META } from '../lib/analyze'
import { cn } from '../lib/cn'
import type { Engine } from '../lib/engine'
import { formatDuration } from '../lib/format'
import { CrackTimes, toneForSeconds } from './CrackTimes'
import { PatternBreakdown } from './PatternBreakdown'
import { Expandable } from './ui/Expandable'
import { PasswordField } from './ui/PasswordField'
import { Section } from './ui/Section'
import { StrengthMeter } from './ui/StrengthMeter'
import { Tooltip } from './ui/Tooltip'

interface Props {
  engine: Engine | null
  engineError: boolean
  onRetry: () => void
}

export function StrengthTester({ engine, engineError, onRetry }: Props) {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [value, setValue] = useState(INITIAL_EXAMPLE.value)
  const [revealed, setRevealed] = useState(true)
  const [exampleNote, setExampleNote] = useState<string | null>(INITIAL_EXAMPLE.note)
  const [userTyped, setUserTyped] = useState(false)
  const exampleIndex = useRef(0)
  const typingTimer = useRef<number | null>(null)

  const stopTyping = () => {
    if (typingTimer.current != null) window.clearInterval(typingTimer.current)
    typingTimer.current = null
  }
  useEffect(() => stopTyping, [])

  const analysis = useMemo(() => (engine && value ? analyze(engine, value) : null), [engine, value])
  const meta = analysis ? SCORE_META[analysis.score] : null

  const handleChange = (next: string) => {
    stopTyping()
    setValue(next)
    setExampleNote(null)
    setUserTyped(next.length > 0)
  }

  const tryExample = () => {
    stopTyping()
    exampleIndex.current = (exampleIndex.current + 1) % TESTER_EXAMPLES.length
    const ex = TESTER_EXAMPLES[exampleIndex.current]
    setRevealed(true)
    setUserTyped(false)
    setExampleNote(ex.note)
    if (reduce) {
      setValue(ex.value)
      return
    }
    let i = 0
    setValue('')
    typingTimer.current = window.setInterval(() => {
      i += 1
      setValue(ex.value.slice(0, i))
      if (i >= ex.value.length) stopTyping()
    }, 42)
  }

  const reset = () => {
    stopTyping()
    setValue('')
    setExampleNote(null)
    setUserTyped(false)
    setRevealed(false)
    inputRef.current?.focus()
  }

  // Wipe anything the visitor typed once they scroll away or leave the page.
  const clearOnLeave = useCallback(() => {
    stopTyping()
    setValue('')
    setExampleNote(null)
    setUserTyped(false)
    setRevealed(false)
  }, [])
  useClearOnLeave(sectionRef, clearOnLeave, userTyped)

  const slowHash = analysis?.crack.find((c) => c.key === 'offlineSlowHashingXPerSecond')
  const variety = analysis?.classes.filter((c) => c.present) ?? []

  return (
    <Section
      id="tester"
      sectionRef={sectionRef}
      title="Test a password"
      intro="This tester looks for the patterns attackers actually use, such as common passwords, words, names, dates and keyboard walks."
    >
      <div className="card p-5 sm:p-8">
        <p id="tester-warning" className="flex items-start gap-2 text-[0.9375rem] text-muted">
          <ShieldAlert className="mt-1 size-4 shrink-0 text-coral-ink" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-navy">Use made-up examples only.</strong> Never type a real password. Nothing leaves
            this page, and what you type is cleared when you scroll away.
          </span>
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="min-w-0 flex-1">
            <PasswordField
              ref={inputRef}
              id="tester-input"
              label="Fictional password to test"
              value={value}
              onChange={handleChange}
              revealed={revealed}
              onToggleReveal={() => setRevealed((r) => !r)}
              placeholder="Type a fictional password"
              describedBy="tester-warning tester-status"
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={tryExample} className="btn btn-primary min-h-16 flex-1 sm:flex-none">
              <Sparkles className="size-4" aria-hidden="true" />
              Try an example
            </button>
            <button type="button" onClick={reset} className="btn btn-ghost min-h-16 gap-1.5">
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
        <p className="mt-2 min-h-6 text-sm text-muted" aria-live="polite">
          {exampleNote && <>Fictional example: {exampleNote}</>}
        </p>

        {/* Verdict */}
        <div className="mt-4" id="tester-status" aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={meta?.label ?? 'none'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="font-display text-[2.5rem] leading-none uppercase sm:text-5xl"
              style={{ color: meta?.ink ?? 'var(--color-faint)' }}
            >
              {meta ? meta.label : engine || engineError ? 'Waiting' : 'Loading'}
            </motion.p>
          </AnimatePresence>
        </div>
        <StrengthMeter className="mt-4" score={analysis?.score ?? null} guessesLog10={analysis?.guessesLog10 ?? null} />
        <p className="mt-3 max-w-2xl text-muted">
          {engineError ? (
            <>
              The estimator couldn’t load.{' '}
              <button type="button" onClick={onRetry} className="font-semibold text-navy underline underline-offset-4">
                Try again
              </button>
            </>
          ) : meta ? (
            meta.summary
          ) : (
            'Start typing, or press “Try an example”.'
          )}
        </p>

        {/* Key numbers */}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
          <Stat label="Length" value={analysis ? String(analysis.length) : '0'} unit="characters" />
          <Stat
            label="Variety"
            value={analysis ? `${variety.length} of 6` : '0 of 6'}
            unit={variety.length ? variety.map((c) => c.label.toLowerCase()).join(', ') : 'character types'}
            tip="Which kinds of characters appear: lowercase, uppercase, digits, symbols, spaces, others. Variety only helps when the characters are unpredictable."
          />
          <Stat
            label="Entropy"
            value={analysis ? `${Math.round(analysis.bits)}` : '0'}
            unit="bits, estimated"
            tip="Based on zxcvbn’s estimated number of guesses. Each extra bit doubles the attacker’s work."
          />
          <Stat
            label="Time to crack"
            value={slowHash ? formatDuration(slowHash.seconds) : '–'}
            unit="if the site leaks (estimate)"
            valueClass={slowHash ? toneForSeconds(slowHash.seconds) : undefined}
            tip="Assumes an attacker stole the site’s password database and the site used a slow hash such as bcrypt: about 10,000 guesses per second."
          />
        </dl>

        {/* Patterns */}
        <div className="mt-7">
          <p className="label">How an attacker reads it</p>
          <div className="mt-2.5 min-h-12">
            {analysis ? (
              <PatternBreakdown segments={analysis.segments} revealed={revealed} />
            ) : (
              <p className="text-faint">Appears as you type.</p>
            )}
          </div>
          {analysis && (analysis.warning || analysis.suggestions[0]) && (
            <p className="mt-3 flex items-start gap-2 text-[0.9375rem] text-muted">
              <Lightbulb className="mt-1 size-4 shrink-0 text-coral-ink" aria-hidden="true" />
              <span>
                {analysis.warning && <span className="font-semibold text-navy">{analysis.warning} </span>}
                {analysis.suggestions[0]}
              </span>
            </p>
          )}
        </div>

        {analysis && (
          <Expandable summary="Time to guess in four attack scenarios" className="mt-6">
            <CrackTimes crack={analysis.crack} />
          </Expandable>
        )}
      </div>
    </Section>
  )
}

function Stat({ label, value, unit, tip, valueClass }: { label: string; value: string; unit?: string; tip?: string; valueClass?: string }) {
  return (
    <div className="min-w-0">
      <dt className="label flex min-h-7 items-center gap-0.5">
        {label}
        {tip && <Tooltip label={label.toLowerCase()}>{tip}</Tooltip>}
      </dt>
      <dd className="mt-1">
        <span className={cn('block font-display text-[1.75rem] leading-none text-navy uppercase tabular-nums', valueClass)}>{value}</span>
        {unit && <span className="mt-1 block text-sm leading-snug text-muted">{unit}</span>}
      </dd>
    </div>
  )
}
