import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Play, RotateCcw, SkipForward } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PHASES, SCENARIOS, type PhaseId, type Scenario } from '../data/attack'
import { analyze } from '../lib/analyze'
import { cn } from '../lib/cn'
import type { Engine } from '../lib/engine'
import { formatDuration, formatInt } from '../lib/format'
import { Expandable } from './ui/Expandable'
import { Section } from './ui/Section'

type Step =
  | { type: 'phase' | 'attempt' | 'match' | 'info'; phase: PhaseId; text: string; count: number }
  | { type: 'end'; phase: PhaseId; found: boolean; text: string; count: number }

/** Deterministic PRNG so the brute-force lines look random but are identical on every run. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PRINTABLE = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&*+-=?@^_~'

/** Builds the scripted (illustrative) sequence of terminal lines for one scenario. No real guessing happens. */
function buildScript(s: Scenario): Step[] {
  const steps: Step[] = []
  let count = 0
  for (const phase of PHASES) {
    steps.push({ type: 'phase', phase: phase.id, text: `> ${phase.title.toUpperCase()}  (${phase.poolLabel})`, count })

    let attempts = phase.attempts
    if (phase.id === 'bruteforce') {
      const rand = mulberry32(s.id.length * 7919 + s.password.length)
      attempts = Array.from({ length: 10 }, (_, i) => {
        const len = 4 + Math.floor(i / 3)
        return Array.from({ length: len }, () => PRINTABLE[Math.floor(rand() * PRINTABLE.length)]).join('')
      })
    }

    const isMatchPhase = s.foundIn === phase.id
    const shown = isMatchPhase ? attempts.filter((a) => a !== s.password).slice(0, 7) : attempts.slice(0, 9)
    const end = isMatchPhase && s.foundAfter ? s.foundAfter : count + phase.pool
    shown.forEach((text, i) => {
      const c = Math.round(count + ((end - count) * (i + 1)) / (shown.length + 1))
      steps.push({ type: 'attempt', phase: phase.id, text, count: c })
    })

    if (isMatchPhase) {
      count = end
      steps.push({ type: 'match', phase: phase.id, text: s.password, count })
      steps.push({ type: 'end', phase: phase.id, found: true, text: 'Match found. Simulation complete.', count })
      return steps
    }
    count = end
  }
  const space = s.password.length * Math.log10(95)
  steps.push({ type: 'info', phase: 'bruteforce', text: `${s.password.length} characters ≈ 10^${Math.round(space)} combinations to search`, count })
  steps.push({ type: 'end', phase: 'bruteforce', found: false, text: 'Not found. Simulation stopped.', count })
  return steps
}

const DELAY: Record<Step['type'], number> = { phase: 600, info: 380, match: 500, end: 300, attempt: 110 }

const SHORT_TITLES: Record<PhaseId, string> = {
  common: 'Common',
  dictionary: 'Dictionary',
  substitution: 'Substitutions',
  bruteforce: 'Brute force',
}

export function AttackSimulation({ engine }: { engine: Engine | null }) {
  const reduce = useReducedMotion()
  const [scenarioId, setScenarioId] = useState(SCENARIOS[1].id)
  const [shownCount, setShownCount] = useState(0)
  const [running, setRunning] = useState(false)
  const logRef = useRef<HTMLDivElement>(null)

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]
  const script = useMemo(() => buildScript(scenario), [scenario])
  const visible = script.slice(0, shownCount)
  const last = visible[visible.length - 1]
  const finished = last?.type === 'end'
  const found = last?.type === 'end' && last.found
  const estimate = useMemo(() => (engine ? analyze(engine, scenario.password) : null), [engine, scenario])
  const slowHash = estimate?.crack.find((c) => c.key === 'offlineSlowHashingXPerSecond')

  useEffect(() => {
    if (!running) return
    if (shownCount >= script.length) {
      setRunning(false)
      return
    }
    const t = window.setTimeout(() => setShownCount((n) => n + 1), DELAY[script[shownCount].type])
    return () => window.clearTimeout(t)
  }, [running, shownCount, script])

  // Keep the newest line in view without scrolling the page.
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [shownCount])

  const run = () => {
    if (reduce) {
      setShownCount(script.length)
      return
    }
    setShownCount(1)
    setRunning(true)
  }
  const skip = () => {
    setRunning(false)
    setShownCount(script.length)
  }
  const choose = (id: string) => {
    setRunning(false)
    setShownCount(0)
    setScenarioId(id)
  }

  const currentIdx = last ? PHASES.findIndex((p) => p.id === last.phase) : -1

  return (
    <Section
      id="attack"
      title="Watch an attack"
      intro="Attackers don’t start with random guesses. They try the most likely passwords first. Pick a fictional password and see which stage catches it."
    >
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-2 p-4 sm:p-5" role="group" aria-label="Fictional target password">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === scenarioId}
              onClick={() => choose(s.id)}
              className={cn(
                'mono-secret min-h-10 rounded-lg border px-3 text-sm transition-colors',
                s.id === scenarioId ? 'border-navy bg-navy text-white' : 'border-line-strong text-navy hover:border-navy',
              )}
            >
              {s.password}
            </button>
          ))}
        </div>

        {/* Terminal */}
        <div className="bg-navy-deep text-white">
          <ol className="grid grid-cols-4 border-b border-white/10" aria-label="Attack stages">
            {PHASES.map((p, idx) => {
              const isMatch = found && last?.phase === p.id
              const state = isMatch ? 'match' : idx < currentIdx || (finished && idx <= currentIdx) ? 'done' : idx === currentIdx ? 'active' : 'pending'
              return (
                <li key={p.id} className="relative px-1 py-2.5 text-center">
                  <span
                    className={cn(
                      'font-display text-[0.8125rem] tracking-[0.04em] uppercase transition-colors sm:text-[0.9375rem]',
                      state === 'pending' && 'text-white/35',
                      state === 'active' && 'text-coral',
                      state === 'done' && 'text-white/70',
                      state === 'match' && 'text-s4',
                    )}
                  >
                    {SHORT_TITLES[p.id]}
                  </span>
                  <span className="sr-only">: {state === 'match' ? 'password found here' : state}</span>
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left"
                    initial={false}
                    animate={{
                      scaleX: state === 'pending' ? 0 : 1,
                      backgroundColor: state === 'match' ? 'var(--color-s4)' : 'var(--color-coral)',
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </li>
              )
            })}
          </ol>

          <div
            ref={logRef}
            role="log"
            aria-live="off"
            aria-label="Simulated attack log"
            tabIndex={0}
            className="h-72 overflow-y-auto px-4 py-3 font-mono text-[0.8125rem] leading-[1.75] sm:h-80 sm:px-5"
          >
            <p className="text-white/50">target: “{scenario.password}” (fictional)</p>
            {visible.length === 0 && <p className="text-white/70">Ready. Press Run simulation.</p>}
            {visible.map((step, i) => (
              <LogLine key={`${scenario.id}-${i}`} step={step} />
            ))}
            {running && <span className="inline-block h-4 w-2 animate-pulse bg-coral" aria-hidden="true" />}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 px-4 py-3 sm:px-5">
            <button type="button" onClick={run} disabled={running} className="btn btn-primary">
              {finished ? <RotateCcw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {finished ? 'Run again' : running ? 'Running' : 'Run simulation'}
            </button>
            {running && (
              <button type="button" onClick={skip} className="btn border border-white/25 text-white hover:border-white">
                <SkipForward className="size-4" aria-hidden="true" />
                Skip
              </button>
            )}
            <p className="ml-auto font-mono text-xs text-white/60 tabular-nums">
              guesses: <span className="text-white">{formatInt(last?.count ?? 0)}</span>
            </p>
          </div>
        </div>

        {/* Result */}
        <div className="p-5 sm:p-6" aria-live="polite">
          <AnimatePresence mode="wait">
            {finished ? (
              <motion.div key={`${scenario.id}-done`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className={cn('font-display text-2xl uppercase', found ? 'text-s0-ink' : 'text-s4-ink')}>{scenario.headline}</p>
                <p className="mt-2 max-w-2xl text-muted">{scenario.lesson}</p>
              </motion.div>
            ) : (
              <motion.p key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl text-muted">
                Stages run in the order real attackers use: leaked passwords, then words with common endings, then substitution rules,
                and brute force only as a last resort.
              </motion.p>
            )}
          </AnimatePresence>
          {slowHash && (
            <p className="mt-3 text-sm text-muted">
              Educational estimate for “{scenario.password}” if a site’s slow-hashed passwords leak:{' '}
              <span className="font-semibold text-navy">{formatDuration(slowHash.seconds).toLowerCase()}</span>.
            </p>
          )}
          <Expandable summary="What really decides cracking time?" className="mt-5">
            <ul className="grid gap-2 sm:grid-cols-2">
              <li><span className="font-semibold text-navy">Hardware.</span> A laptop and a rack of GPUs differ by thousands of times in speed.</li>
              <li><span className="font-semibold text-navy">Rate limits.</span> Login pages that slow down or lock out repeated attempts keep online guessing to a trickle.</li>
              <li><span className="font-semibold text-navy">Stolen hashes.</span> With a leaked database, attackers guess offline at full speed.</li>
              <li><span className="font-semibold text-navy">Hashing method.</span> Slow hashes such as bcrypt or Argon2 make each guess expensive. Fast ones like MD5 don’t.</li>
            </ul>
            <p className="mt-3">This is a scripted animation with short sample lists. No real password guessing happens on this page.</p>
          </Expandable>
        </div>
      </div>
    </Section>
  )
}

function LogLine({ step }: { step: Step }) {
  const anim = { initial: { opacity: 0, x: -4 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.12 } }
  switch (step.type) {
    case 'phase':
      return (
        <motion.p {...anim} className="mt-3 break-all text-coral">
          {step.text}
        </motion.p>
      )
    case 'info':
      return (
        <motion.p {...anim} className="break-all text-white/50">
          {step.text}
        </motion.p>
      )
    case 'attempt':
      return (
        <motion.p {...anim} className="flex gap-3 break-all">
          <span className="min-w-0 flex-1 text-white/85">{step.text}</span>
          <span className="shrink-0 text-white/40">failed</span>
        </motion.p>
      )
    case 'match':
      return (
        <motion.p initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="my-1 flex gap-3 rounded bg-s4/20 px-2 py-0.5 font-semibold break-all text-s4">
          <span className="min-w-0 flex-1">{step.text}</span>
          <span className="shrink-0">MATCH</span>
        </motion.p>
      )
    case 'end':
      return (
        <motion.p {...anim} className={cn('mt-2 break-all', step.found ? 'text-s4' : 'text-coral')}>
          {step.text}
        </motion.p>
      )
  }
}
