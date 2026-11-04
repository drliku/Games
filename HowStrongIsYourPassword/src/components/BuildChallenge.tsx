import { AnimatePresence, motion } from 'framer-motion'
import { Check, Dices, RotateCcw, WandSparkles, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { PERSONA } from '../data/persona'
import { useClearOnLeave } from '../hooks/useClearOnLeave'
import { analyze, SCORE_META, type Analysis, type PatternKind } from '../lib/analyze'
import { cn } from '../lib/cn'
import type { Engine } from '../lib/engine'
import { generatePassphrase, generatePassword, type Generated } from '../lib/random'
import { PasswordField } from './ui/PasswordField'
import { Section } from './ui/Section'
import { StrengthMeter } from './ui/StrengthMeter'

type CheckState = 'pass' | 'fail' | 'idle'

const MIN_LENGTH = 15
const MIN_GUESSES_LOG10 = 12 // ≈ 40 bits

/**
 * Extra check on top of zxcvbn: zxcvbn scores the whole password and may model
 * a short keyboard walk inside a longer passphrase as "random". For the
 * checklist we also flag any 4+ character run along a keyboard row, the
 * alphabet or digits (forwards or backwards), and 3+ repeated characters.
 */
const RUN_SOURCES = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz']
function hasPredictableRun(pw: string): boolean {
  const lower = pw.toLowerCase()
  if (/(.)\1\1/.test(lower)) return true
  for (const src of RUN_SOURCES) {
    for (const s of [src, [...src].reverse().join('')]) {
      for (let i = 0; i + 4 <= s.length; i++) if (lower.includes(s.slice(i, i + 4))) return true
    }
  }
  return false
}

function evaluate(value: string, a: Analysis | null) {
  const idle = !value || !a
  const kinds = new Set(a?.segments.map((s) => s.kind))
  const has = (list: PatternKind[]) => list.some((k) => kinds.has(k))
  const len = a?.length ?? 0
  const commonCovers = a?.segments.some((s) => s.kind === 'common' && [...s.token].length >= Math.max(5, len * 0.5)) ?? false
  const st = (ok: boolean): CheckState => (idle ? 'idle' : ok ? 'pass' : 'fail')

  return [
    { id: 'length', label: `At least ${MIN_LENGTH} characters`, state: st(len >= MIN_LENGTH) },
    { id: 'common', label: 'Not a common password', state: st(!commonCovers) },
    { id: 'sequence', label: 'No sequences or keyboard walks', state: st(!hasPredictableRun(value) && !has(['keyboard', 'sequence', 'repeat', 'phrase'])) },
    { id: 'personal', label: 'No personal details', state: st(!has(['personal', 'name', 'date', 'year'])) },
    { id: 'random', label: 'Plenty of unpredictability', state: st((a?.guessesLog10 ?? 0) >= MIN_GUESSES_LOG10) },
  ]
}

export function BuildChallenge({ engine }: { engine: Engine | null }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [value, setValue] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [generated, setGenerated] = useState<Generated | null>(null)

  const analysis = useMemo(() => (engine && value ? analyze(engine, value, PERSONA.userInputs) : null), [engine, value])
  const checks = evaluate(value, analysis)
  const passed = checks.filter((c) => c.state === 'pass').length
  const allPass = passed === checks.length

  const clear = useCallback(() => {
    setValue('')
    setRevealed(false)
    setGenerated(null)
  }, [])
  useClearOnLeave(sectionRef, clear, value.length > 0 || generated != null)

  const generate = (kind: 'password' | 'passphrase') => {
    if (kind === 'password') setGenerated(generatePassword(16))
    else if (engine && engine.dicewareWords.length > 100) setGenerated(generatePassphrase(engine.dicewareWords, 5))
  }

  return (
    <Section
      id="build"
      sectionRef={sectionRef}
      title="Build a strong password"
      intro={`Make a password for ${PERSONA.name}, a fictional person, that passes all five checks. The checker knows Alex's public details, just like a targeted attacker would.`}
    >
      <div className="card p-5 sm:p-8">
        <p className="text-sm text-muted">
          <span className="label mr-2 text-navy">{PERSONA.name}</span>
          {PERSONA.facts.map((f) => `${f.label} ${f.value}`).join(' · ')}
        </p>

        <div className="mt-4">
          <PasswordField
            id="build-input"
            label="Build a fictional password for Alex"
            value={value}
            onChange={setValue}
            revealed={revealed}
            onToggleReveal={() => setRevealed((r) => !r)}
            placeholder="Build Alex a password"
            size="lg"
          />
        </div>

        <div className="mt-4 flex items-center gap-4">
          <StrengthMeter score={analysis?.score ?? null} guessesLog10={analysis?.guessesLog10 ?? null} size="sm" className="flex-1" />
          <span className="w-28 shrink-0 text-right font-display text-lg uppercase" style={{ color: analysis ? SCORE_META[analysis.score].ink : 'var(--color-faint)' }}>
            {analysis ? SCORE_META[analysis.score].label : 'Empty'}
          </span>
        </div>

        <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2" aria-label="Password checklist">
          {checks.map((c) => (
            <li key={c.id} className="flex items-center gap-2.5">
              <CheckIcon state={c.state} />
              <span className={cn(c.state === 'idle' ? 'text-muted' : 'text-navy')}>
                {c.label}
                <span className="sr-only">: {c.state === 'pass' ? 'passed' : c.state === 'fail' ? 'not yet' : 'waiting for input'}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5" aria-live="polite">
          <p className={cn('font-semibold', allPass ? 'text-s4-ink' : 'text-muted')}>
            {allPass ? 'All five checks passed. Nice work.' : value ? `${passed} of ${checks.length} checks passed` : 'Start typing to run the checks.'}
          </p>
          <button type="button" onClick={clear} className="btn btn-ghost">
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h3 className="text-2xl text-navy">Let randomness do it</h3>
          <p className="mt-2 text-[0.9375rem] text-muted">People are bad at being random. Generators aren’t. These are made in your browser.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => generate('password')} className="btn btn-ghost">
              <Dices className="size-4" aria-hidden="true" />
              Random password
            </button>
            <button type="button" onClick={() => generate('passphrase')} className="btn btn-ghost" disabled={!engine}>
              <WandSparkles className="size-4" aria-hidden="true" />
              Random passphrase
            </button>
          </div>
          <div className="mt-4 min-h-[5.5rem] rounded-xl bg-mist p-4" aria-live="polite">
            <AnimatePresence mode="wait">
              {generated ? (
                <motion.div key={generated.value} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <p className="mono-secret text-lg text-navy">{generated.value}</p>
                  <p className="mt-1 text-sm text-muted">
                    {generated.description} About {Math.round(generated.bits)} bits of randomness.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setValue(generated.value)
                        setRevealed(true)
                      }}
                      className="font-semibold text-navy underline underline-offset-4"
                    >
                      Check it
                    </button>
                  </p>
                </motion.div>
              ) : (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-faint">
                  Your sample appears here.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-3 text-sm text-muted">For real accounts, let a password manager generate and store these.</p>
        </div>

        <div className="card p-5 sm:p-6">
          <h3 className="text-2xl text-navy">One password per account</h3>
          <p className="mt-2 text-[0.9375rem] text-muted">
            When a website is breached, attackers try the leaked email and password on every other popular site. This is called
            credential stuffing.
          </p>
          <p className="mt-3 text-[0.9375rem] text-muted">
            If every account has its own password, a leak stays at one site. Change that one password and you’re done.
          </p>
          <p className="mt-3 text-sm text-muted">Please don’t share or post your challenge entries.</p>
        </div>
      </div>
    </Section>
  )
}

function CheckIcon({ state }: { state: CheckState }) {
  return (
    <span className="grid size-6 shrink-0 place-items-center" aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        {state === 'pass' ? (
          <motion.span key="pass" initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0.4, opacity: 0 }} className="grid size-6 place-items-center rounded-full bg-s4 text-white">
            <Check className="size-3.5" strokeWidth={3} />
          </motion.span>
        ) : state === 'fail' ? (
          <motion.span key="fail" initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0.4, opacity: 0 }} className="grid size-6 place-items-center rounded-full bg-s0/10 text-s0-ink">
            <X className="size-3.5" strokeWidth={3} />
          </motion.span>
        ) : (
          <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="size-6 rounded-full border-2 border-line" />
        )}
      </AnimatePresence>
    </span>
  )
}
