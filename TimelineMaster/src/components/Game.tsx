import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";
import type { HistoricalEvent } from "../data/events";
import { Deck } from "../lib/deck";
import { prefetchImage } from "../lib/images";
import { bestScore, recordScore } from "../lib/scores";
import BrandMark from "./BrandMark";
import CardBackground from "./CardBackground";
import EventContent, { type Guess } from "./EventContent";

interface Round {
  known: HistoricalEvent;
  mystery: HistoricalEvent;
  guess: Guess | null;
}

function newRound(deck: Deck): Round {
  const known = deck.draw();
  const mystery = deck.draw(known);
  return { known, mystery, guess: null };
}

function useIsMobile() {
  const query = "(max-width: 767px)";
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

const slide = { type: "tween", ease: [0.65, 0, 0.35, 1], duration: 0.55 } as const;

export default function Game({ onHome }: { onHome: () => void }) {
  const deckRef = useRef<Deck | null>(null);
  if (!deckRef.current) deckRef.current = new Deck();
  const deck = deckRef.current;

  const [round, setRound] = useState<Round>(() => newRound(deck));
  const isMobile = useIsMobile();

  // Score works like Higher or Lower: +1 per correct answer, a wrong answer ends the streak.
  // The game itself never ends — after a miss the score resets and play continues.
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => bestScore());
  const unrecorded = useRef(0);
  // Best score at the start of the current streak, to tell a real new record from a tie.
  const runStartBest = useRef(best);

  const { known, mystery, guess } = round;
  const revealed = guess !== null;
  const actual: Guess = mystery.year < known.year ? "before" : "after";
  const correct = guess === actual;

  // Save an in-progress streak if the player leaves the game screen.
  useEffect(
    () => () => {
      if (unrecorded.current > 0) recordScore(unrecorded.current);
      unrecorded.current = 0;
    },
    [],
  );

  // Prefetch the image of whatever will come up next so the slide-in is seamless.
  useEffect(() => {
    prefetchImage(mystery);
    const next = deck.peek(mystery);
    if (next) prefetchImage(next);
  }, [deck, mystery]);

  const makeGuess = useCallback(
    (g: Guess) => {
      if (round.guess) return;
      setRound({ ...round, guess: g });
      const isRight = g === (round.mystery.year < round.known.year ? "before" : "after");
      if (isRight) {
        const s = score + 1;
        setScore(s);
        unrecorded.current = s;
        setBest((b) => Math.max(b, s));
      } else {
        recordScore(score);
        unrecorded.current = 0;
      }
    },
    [round, score],
  );

  const next = useCallback(() => {
    if (!round.guess) return;
    if (!correct) {
      setScore(0);
      runStartBest.current = best;
    }
    setRound({ known: round.mystery, mystery: deck.draw(round.mystery, [round.known.id]), guess: null });
  }, [deck, round, correct, best]);

  const restart = () => {
    if (unrecorded.current > 0) recordScore(unrecorded.current);
    unrecorded.current = 0;
    setScore(0);
    runStartBest.current = best;
    deckRef.current = new Deck();
    setRound(newRound(deckRef.current));
  };

  // Keyboard: ↑ before, ↓ after, → continue (Enter works on the focused Continue button)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!revealed) {
        if (e.key === "ArrowUp") makeGuess("before");
        if (e.key === "ArrowDown") makeGuess("after");
      } else if (e.key === "ArrowRight") {
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, makeGuess, next]);

  const offscreen = isMobile ? { y: "100%" } : { x: "100%" };
  const exitTo = isMobile ? { y: "-100%" } : { x: "-100%" };
  const isNewBest = score > runStartBest.current;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-ink md:flex-row">
      <AnimatePresence initial={false} mode="popLayout">
        {[known, mystery].map((event) => {
          const isMystery = event.id === mystery.id;
          return (
            <motion.section
              key={event.id}
              layout="position"
              className="relative min-h-0 flex-1 basis-0 overflow-hidden"
              initial={offscreen}
              animate={{ x: 0, y: 0 }}
              exit={{ ...exitTo, opacity: 0.4 }}
              transition={slide}
              aria-label={isMystery ? "Mystery event" : "Known event"}
            >
              <CardBackground event={event} />

              {/* Green / red feedback wash */}
              <AnimatePresence>
                {isMystery && revealed && (
                  <motion.div
                    key="wash"
                    className={`pointer-events-none absolute inset-0 ${correct ? "bg-right" : "bg-wrong"}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.42, 0.16] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, times: [0, 0.25, 1] }}
                  />
                )}
              </AnimatePresence>
              {isMystery && revealed && (
                <motion.div
                  className={`pointer-events-none absolute inset-0 z-20 ring-4 ring-inset ${correct ? "ring-right/70" : "ring-wrong/70"}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.5] }}
                  transition={{ duration: 0.9 }}
                />
              )}

              <EventContent
                event={event}
                role={isMystery ? "mystery" : "known"}
                known={known}
                revealed={isMystery && revealed}
                correct={correct}
                endedScore={!correct ? score : undefined}
                onGuess={makeGuess}
                onContinue={next}
              />
            </motion.section>
          );
        })}
      </AnimatePresence>

      <VsBadge state={revealed ? (correct ? "right" : "wrong") : "vs"} />

      {/* Top bar: brand · score · restart */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 p-3 md:p-5">
        <button
          type="button"
          onClick={onHome}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink/40 py-1 pr-3 pl-1 backdrop-blur-md transition-colors hover:bg-ink/70"
          aria-label="Back to menu"
        >
          <BrandMark className="size-8" />
          <span className="hidden font-display text-lg leading-none text-coral sm:inline">Timeline Master</span>
        </button>

        <ScoreBoard score={score} best={best} newBest={isNewBest} />

        <motion.button
          type="button"
          onClick={restart}
          whileHover={{ rotate: -90 }}
          whileTap={{ scale: 0.9 }}
          className="pointer-events-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-lg bg-ink/40 backdrop-blur-md transition-colors hover:bg-ink/70"
          aria-label="Restart"
          title="Restart"
        >
          <RotateCcw className="size-4" />
        </motion.button>
      </div>
    </div>
  );
}

function ScoreBoard({ score, best, newBest }: { score: number; best: number; newBest: boolean }) {
  return (
    <div className="pointer-events-auto flex items-stretch overflow-hidden rounded-lg bg-ink/50 font-display backdrop-blur-md">
      <div className="flex items-baseline gap-2 bg-coral px-3 py-1.5 text-navy">
        <span className="text-xs md:text-sm">Score</span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={score}
            className="inline-block text-2xl leading-none tabular-nums md:text-3xl"
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            {score}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="flex items-baseline gap-2 px-3 py-1.5 text-white">
        <span className="text-xs text-white/70 md:text-sm">{newBest ? "New best" : "Best"}</span>
        <span className={`text-2xl leading-none tabular-nums md:text-3xl ${newBest ? "text-coral" : ""}`}>{best}</span>
      </div>
    </div>
  );
}

function VsBadge({ state }: { state: "vs" | "right" | "wrong" }) {
  const bg = state === "right" ? "bg-right" : state === "wrong" ? "bg-wrong" : "bg-coral";
  return (
    <div className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
      <motion.div
        className={`flex size-14 items-center justify-center rounded-xl shadow-xl shadow-black/40 transition-colors duration-300 md:size-20 ${bg}`}
        animate={state === "vs" ? { scale: 1, rotate: 0 } : { scale: [1, 1.25, 1] }}
        transition={{ duration: 0.4 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={{ opacity: 0, rotate: -45, scale: 0.5 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 45, scale: 0.5 }}
            transition={{ duration: 0.18 }}
            className="flex"
          >
            {state === "vs" ? (
              <span className="font-display text-2xl text-navy md:text-4xl">VS</span>
            ) : state === "right" ? (
              <Check className="size-7 text-white md:size-9" strokeWidth={3} />
            ) : (
              <X className="size-7 text-white md:size-9" strokeWidth={3} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
