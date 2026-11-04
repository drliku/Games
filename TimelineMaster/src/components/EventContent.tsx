import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUp, Check, X } from "lucide-react";
import { formatYear, type HistoricalEvent } from "../data/events";
import YearReveal from "./YearReveal";

export type Guess = "before" | "after";

interface Props {
  event: HistoricalEvent;
  role: "known" | "mystery";
  /** The event on the left, used for the "than …" line and the year roll-up */
  known?: HistoricalEvent;
  revealed?: boolean;
  correct?: boolean;
  /** On a wrong answer: the streak that just ended */
  endedScore?: number;
  onGuess?: (g: Guess) => void;
  onContinue?: () => void;
}

/** The Brain display face has no accented letters, so fold them to plain capitals. */
export const display = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

const yearClass = "font-display text-6xl leading-none text-coral sm:text-7xl lg:text-8xl";

export default function EventContent({ event, role, known, revealed, correct, endedScore, onGuess, onContinue }: Props) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 pt-16 pb-8 text-center text-shadow sm:px-10 md:py-16">
      <h2 className="max-w-xl font-display text-3xl leading-[0.95] text-balance sm:text-4xl lg:text-5xl">
        {display(event.title)}
      </h2>

      {role === "known" ? (
        <>
          <p className="mt-2 text-sm text-white/70 md:mt-4 md:text-base">happened in</p>
          <p className={`${yearClass} mt-1`}>{formatYear(event)}</p>
        </>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          {!revealed ? (
            <motion.div
              key="guess"
              className="flex flex-col items-center"
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <p className="mt-2 text-sm text-white/70 md:mt-4 md:text-base">happened</p>
              <div className="mt-3 flex w-full max-w-xs flex-col gap-2.5 md:mt-5 md:gap-3">
                <GuessButton onClick={() => onGuess?.("before")} icon={<ArrowUp className="size-5" strokeWidth={3} />}>
                  Before
                </GuessButton>
                <GuessButton onClick={() => onGuess?.("after")} icon={<ArrowDown className="size-5" strokeWidth={3} />}>
                  After
                </GuessButton>
              </div>
              {known && <p className="mt-3 max-w-sm text-sm text-white/60 md:mt-4">{known.title}</p>}
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="mt-2 text-sm text-white/70 md:mt-4 md:text-base">happened in</p>
              <motion.p
                className={`${yearClass} mt-1`}
                initial={{ scale: 0.85 }}
                animate={{ scale: [0.85, 1.08, 1] }}
                transition={{ duration: 0.6, times: [0, 0.6, 1] }}
              >
                <YearReveal from={known?.year ?? event.year} event={event} />
              </motion.p>

              <motion.div
                className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-display text-lg leading-none md:mt-3 ${
                  correct ? "bg-right text-white" : "bg-wrong text-white"
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 400, damping: 22 }}
              >
                {correct ? <Check className="size-4" strokeWidth={3} /> : <X className="size-4" strokeWidth={3} />}
                {correct ? "Correct  +1" : endedScore ? `Streak over · ${endedScore}` : "Not quite"}
              </motion.div>

              <motion.p
                className="mt-2 line-clamp-3 max-w-md text-sm leading-relaxed text-white/85 md:mt-4 md:line-clamp-none md:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65, duration: 0.4 }}
              >
                {event.fact}
              </motion.p>

              <motion.button
                type="button"
                onClick={onContinue}
                autoFocus
                className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-coral px-6 py-2.5 font-display text-xl leading-none text-navy shadow-lg shadow-black/30 outline-none hover:bg-coral-deep focus-visible:ring-4 focus-visible:ring-white/50 md:mt-6 md:px-7 md:py-3"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                {correct ? "Continue" : "Play on"} <ArrowRight className="size-5" strokeWidth={3} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function GuessButton({ children, icon, onClick }: { children: React.ReactNode; icon: React.ReactNode; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-coral bg-navy/40 px-6 py-2.5 font-display text-2xl leading-none text-white backdrop-blur-sm outline-none transition-colors hover:bg-coral hover:text-navy focus-visible:bg-coral focus-visible:text-navy md:py-3"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
    >
      {children}
      <span className="transition-transform group-hover:translate-y-[-1px]">{icon}</span>
    </motion.button>
  );
}
