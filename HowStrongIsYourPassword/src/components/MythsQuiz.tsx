import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { MYTHS } from '../data/myths'
import { cn } from '../lib/cn'
import { Section } from './ui/Section'

export function MythsQuiz() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => MYTHS.map(() => null))
  const answered = answers.filter((a) => a !== null).length
  const correct = answers.filter((a, i) => a !== null && a === MYTHS[i].answer).length

  const answer = (i: number, value: boolean) => setAnswers((prev) => prev.map((a, j) => (j === i && a === null ? value : a)))

  return (
    <Section id="myths" title="True or false?" intro="Some popular password advice is out of date. Test yourself.">
      <ul className="grid gap-3 md:grid-cols-2">
        {MYTHS.map((m, i) => {
          const a = answers[i]
          const done = a !== null
          const right = done && a === m.answer
          return (
            <li key={m.statement} className="card flex flex-col p-5">
              <p className="text-lg leading-snug font-semibold text-navy">{m.statement}</p>
              <div className="mt-4 flex gap-2" role="group" aria-label={`Statement ${i + 1}: true or false?`}>
                {[true, false].map((v) => {
                  const chosen = a === v
                  const isAnswer = m.answer === v
                  return (
                    <button
                      key={String(v)}
                      type="button"
                      onClick={() => answer(i, v)}
                      aria-pressed={chosen}
                      aria-disabled={done}
                      className={cn(
                        'btn flex-1 border-2',
                        !done && 'border-line text-navy hover:border-navy',
                        done && isAnswer && 'border-s4 bg-s4/10 text-s4-ink',
                        done && !isAnswer && chosen && 'border-s0/50 bg-s0/[0.06] text-s0-ink',
                        done && !isAnswer && !chosen && 'border-line text-faint',
                        done && 'cursor-default',
                      )}
                    >
                      {v ? 'True' : 'False'}
                    </button>
                  )
                })}
              </div>
              <AnimatePresence initial={false}>
                {done && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                      <span className={cn('font-semibold', right ? 'text-s4-ink' : 'text-s0-ink')}>
                        {right ? 'Correct.' : 'Not quite.'} It’s {m.answer ? 'true' : 'false'}.
                      </span>{' '}
                      {m.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
      {answered > 0 && (
        <div className="mt-4 flex items-center justify-between gap-3" aria-live="polite">
          <p className="label">
            {correct} of {answered} correct
          </p>
          <button type="button" onClick={() => setAnswers(MYTHS.map(() => null))} className="btn btn-ghost">
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      )}
    </Section>
  )
}
