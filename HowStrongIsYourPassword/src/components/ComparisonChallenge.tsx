import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { COMPARISONS } from '../data/comparisons'
import { analyze, SCORE_META } from '../lib/analyze'
import { cn } from '../lib/cn'
import type { Engine } from '../lib/engine'
import { Expandable } from './ui/Expandable'
import { Section } from './ui/Section'
import { StrengthMeter } from './ui/StrengthMeter'

type Side = 'a' | 'b'

export function ComparisonChallenge({ engine }: { engine: Engine | null }) {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<(Side | null)[]>(() => COMPARISONS.map(() => null))
  const [finished, setFinished] = useState(false)

  const current = COMPARISONS[index]
  const pick = picks[index]
  const correctCount = picks.filter((p, i) => p === COMPARISONS[i].stronger).length

  const results = useMemo(() => (engine ? { a: analyze(engine, current.a), b: analyze(engine, current.b) } : null), [engine, current])

  const choose = (side: Side) => {
    if (!pick) setPicks((prev) => prev.map((p, i) => (i === index ? side : p)))
  }
  const next = () => (index === COMPARISONS.length - 1 ? setFinished(true) : setIndex((i) => i + 1))
  const restart = () => {
    setPicks(COMPARISONS.map(() => null))
    setIndex(0)
    setFinished(false)
  }

  return (
    <Section id="compare" title="Which password is stronger?" intro="Five fictional match-ups. Pick the one you think takes longer to guess.">
      <div className="card p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className="label" aria-live="polite">
            {finished ? 'Results' : `Round ${index + 1} of ${COMPARISONS.length}`}
          </p>
          <ol className="flex gap-1.5" aria-hidden="true">
            {COMPARISONS.map((c, i) => (
              <li
                key={i}
                className={cn(
                  'h-1.5 w-6 rounded-full transition-colors duration-300',
                  picks[i] == null ? (i === index && !finished ? 'bg-navy' : 'bg-line') : picks[i] === c.stronger ? 'bg-s4' : 'bg-s0',
                )}
              />
            ))}
          </ol>
        </div>

        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div key="summary" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
              <p className="font-display text-4xl text-coral uppercase">
                {correctCount} of {COMPARISONS.length} correct
              </p>
              <p className="mt-2 max-w-2xl text-muted">
                {correctCount === COMPARISONS.length
                  ? 'A perfect run. You read passwords the way attackers do: by their patterns, not their looks.'
                  : 'Passwords that look complicated fool most people. Here is what each round was about:'}
              </p>
              <ul className="mt-4 grid gap-2">
                {COMPARISONS.map((c, i) => (
                  <li key={c.lesson} className="flex items-center gap-2.5">
                    {picks[i] === c.stronger ? (
                      <Check className="size-4 shrink-0 text-s4-ink" aria-label="Correct" />
                    ) : (
                      <X className="size-4 shrink-0 text-s0-ink" aria-label="Incorrect" />
                    )}
                    {c.lesson}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={restart} className="btn btn-ghost mt-6">
                <RotateCcw className="size-4" aria-hidden="true" />
                Play again
              </button>
            </motion.div>
          ) : (
            <motion.div key={index} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22 }}>
              <div className="mt-5 grid gap-3 md:grid-cols-2" role="group" aria-label="Choose the stronger password">
                {(['a', 'b'] as const).map((side) => {
                  const r = results?.[side]
                  const revealed = pick != null
                  const isStronger = current.stronger === side
                  const isPicked = pick === side
                  return (
                    <motion.button
                      key={side}
                      type="button"
                      onClick={() => choose(side)}
                      aria-pressed={isPicked}
                      aria-disabled={revealed}
                      whileTap={revealed ? undefined : { scale: 0.985 }}
                      animate={revealed && isPicked && !isStronger ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }}
                      transition={{ duration: 0.4 }}
                      className={cn(
                        'flex min-w-0 flex-col rounded-xl border-2 p-4 text-left transition-colors sm:p-5',
                        !revealed && 'border-line hover:border-navy',
                        revealed && isStronger && 'border-s4 bg-s4/[0.05]',
                        revealed && !isStronger && (isPicked ? 'border-s0/60' : 'border-line'),
                        revealed && 'cursor-default',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="label">Password {side.toUpperCase()}</span>
                        {revealed && (isStronger || isPicked) && (
                          <span className={cn('font-display text-[0.9375rem] uppercase', isStronger ? 'text-s4-ink' : 'text-s0-ink')}>
                            {isStronger ? 'Stronger' : 'Your pick'}
                          </span>
                        )}
                      </span>
                      <span className="mono-secret mt-2 block text-xl text-navy sm:text-[1.375rem]">{current[side]}</span>
                      {revealed && r && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mt-4 block">
                          <StrengthMeter score={r.score} guessesLog10={r.guessesLog10} size="sm" />
                          <span className="mt-2 block text-sm font-semibold" style={{ color: SCORE_META[r.score].ink }}>
                            {SCORE_META[r.score].label}
                          </span>
                        </motion.span>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              {pick && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mt-6" aria-live="polite">
                  <p className="font-display text-2xl uppercase">
                    <span className={pick === current.stronger ? 'text-s4-ink' : 'text-s0-ink'}>
                      {pick === current.stronger ? 'Correct. ' : 'Not quite. '}
                    </span>
                    <span className="text-navy">{current.lesson}</span>
                  </p>
                  <p className="mt-2 max-w-3xl text-muted">{current.explanation}</p>
                  <Expandable summary="Why does this happen?" className="mt-4 max-w-3xl">
                    {current.deeper}
                  </Expandable>
                  <button type="button" onClick={next} className="btn btn-primary mt-5">
                    {index === COMPARISONS.length - 1 ? 'See results' : 'Next round'}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Section>
  )
}
