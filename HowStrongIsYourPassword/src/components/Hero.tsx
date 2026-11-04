import { motion, useReducedMotion } from 'framer-motion'
import { Lock, ShieldCheck } from 'lucide-react'
import logo from '../assets/brain-maze-logo.png'

/** Coral square with a navy shield, echoing the brain tile in the logo. */
function ShieldTile() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className="grid size-16 place-items-center rounded-2xl bg-coral sm:size-20"
      animate={reduce ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.span
        animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ShieldCheck className="size-9 text-navy sm:size-11" strokeWidth={2.2} />
      </motion.span>
    </motion.div>
  )
}

export function Hero() {
  return (
    <header className="pt-5 pb-4 sm:pt-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <img src={logo} alt="The Brain Maze" width={813} height={222} className="h-9 w-auto sm:h-11" />
        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Lock className="size-3.5 text-coral-ink" aria-hidden="true" />
          Runs entirely in your browser
        </p>
      </div>

      <div className="mt-14 flex flex-col items-center text-center sm:mt-20">
        <ShieldTile />
        <h1 className="mt-7 text-[3rem] leading-[0.92] text-coral sm:text-[5rem] lg:text-[6rem]">
          How strong is
          <br />
          your password?
        </h1>
        <p className="mt-5 max-w-lg text-lg text-muted sm:text-xl">
          Discover how hackers guess passwords, and learn how to create stronger ones.
        </p>
      </div>
    </header>
  )
}
