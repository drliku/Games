import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CircleCheck, Eye, SkipForward } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CLUE_COUNT, type GuessResult } from "../hooks/useGame";
import type { HistoricalFigure, RoundState } from "../types/game";
import { AnswerOptions } from "./AnswerOptions";
import { ClueCard } from "./ClueCard";
import { PersonReveal } from "./PersonReveal";

interface GameCardProps {
  round: RoundState;
  figure: HistoricalFigure;
  options: HistoricalFigure[];
  onRevealClue: () => void;
  onGuess: (id: string) => GuessResult;
  onSkip: () => void;
  onNext: () => void;
}

const WRONG_FLASH_MS = 650;
const CORRECT_PAUSE_MS = 800;

type Feedback = { kind: "wrong" | "correct"; text: string; key: number } | null;

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

export function GameCard({ round, figure, options, onRevealClue, onGuess, onSkip, onNext }: GameCardProps) {
  const reduceMotion = useReducedMotion();
  const [showReveal, setShowReveal] = useState(round.status !== "playing");
  const [correctId, setCorrectId] = useState<string | null>(round.status === "solved" ? round.figureId : null);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const busy = useRef(false); // blocks input while the correct answer animates
  const advancing = useRef(false); // prevents double "Next" submissions
  const timers = useRef<number[]>([]);
  const cardRef = useRef<HTMLElement>(null);
  const latestClueRef = useRef<HTMLLIElement>(null);
  const prevClues = useRef(round.cluesRevealed);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Warm the cache so the portrait appears instantly on reveal.
  useEffect(() => {
    if (figure.imageUrl) new Image().src = figure.imageUrl;
  }, [figure.imageUrl]);

  const scrollBehavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

  // Bring a newly revealed clue into view if it landed below the fold.
  useEffect(() => {
    if (round.cluesRevealed > prevClues.current) {
      latestClueRef.current?.scrollIntoView({ behavior: scrollBehavior, block: "nearest" });
    }
    prevClues.current = round.cluesRevealed;
  }, [round.cluesRevealed, scrollBehavior]);

  // On the reveal screen, scroll back to the top of the card.
  useEffect(() => {
    if (!showReveal) return;
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.4) {
      cardRef.current?.scrollIntoView({ behavior: scrollBehavior, block: "start" });
    }
  }, [showReveal, scrollBehavior]);

  // Focus "Next Person" as soon as it mounts so Enter / Space continue.
  const focusNextOnMount = useCallback((el: HTMLButtonElement | null) => {
    el?.focus({ preventScroll: true });
  }, []);

  const playing = round.status === "playing" && !showReveal;
  const canRevealMore = playing && round.cluesRevealed < CLUE_COUNT && !busy.current;

  const handleSelect = useCallback(
    (id: string) => {
      if (busy.current || round.status !== "playing") return;
      const result = onGuess(id);
      if (result === "wrong") {
        setFlashId(id);
        setFeedback({ kind: "wrong", text: "Not quite. Try again!", key: Date.now() });
        later(() => setFlashId((cur) => (cur === id ? null : cur)), WRONG_FLASH_MS);
      } else if (result === "correct") {
        busy.current = true;
        setFlashId(null);
        setCorrectId(id);
        setFeedback({ kind: "correct", text: `Correct! It's ${figure.name}.`, key: Date.now() });
        later(() => setShowReveal(true), CORRECT_PAUSE_MS);
      }
    },
    [round.status, onGuess, figure.name],
  );

  const handleReveal = useCallback(() => {
    if (busy.current || round.status !== "playing" || round.cluesRevealed >= CLUE_COUNT) return;
    setFeedback(null);
    onRevealClue();
  }, [round.status, round.cluesRevealed, onRevealClue]);

  const handleSkip = useCallback(() => {
    if (busy.current || round.status !== "playing") return;
    busy.current = true;
    onSkip();
    setShowReveal(true);
  }, [round.status, onSkip]);

  const handleNext = useCallback(() => {
    if (advancing.current) return;
    advancing.current = true;
    onNext();
  }, [onNext]);

  // Keyboard shortcuts: 1–4 answer, H reveals a clue, Enter continues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target) || document.querySelector('[aria-modal="true"]')) return;

      if (showReveal) {
        // Let a focused button handle Enter natively so it never fires twice.
        if (e.key === "Enter" && !(document.activeElement instanceof HTMLButtonElement)) {
          e.preventDefault();
          handleNext();
        }
        return;
      }
      if (/^[1-4]$/.test(e.key)) {
        const option = options[Number(e.key) - 1];
        if (option && !round.wrongIds.includes(option.id)) {
          e.preventDefault();
          handleSelect(option.id);
        }
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        handleReveal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showReveal, options, round.wrongIds, handleSelect, handleReveal, handleNext]);

  const clues = figure.clues.slice(0, round.cluesRevealed);

  return (
    <article
      ref={cardRef}
      aria-label={`Mystery person number ${round.number}`}
      className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-8"
    >
      <AnimatePresence mode="wait" initial={false}>
        {showReveal ? (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <PersonReveal
              ref={focusNextOnMount}
              figure={figure}
              variant={round.status === "skipped" ? "skipped" : "solved"}
              cluesUsed={round.cluesRevealed}
              onNext={handleNext}
            />
          </motion.div>
        ) : (
          <motion.div
            key="question"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-faint">Mystery Person</p>
                <h2 className="font-display text-2xl font-semibold text-heading sm:text-3xl">#{round.number}</h2>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink" aria-live="polite">
                  Clue {round.cluesRevealed} of {CLUE_COUNT}
                </p>
                <div className="flex gap-1" aria-hidden>
                  {Array.from({ length: CLUE_COUNT }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-6 rounded-full transition-colors duration-300 sm:w-8 ${
                        i < round.cluesRevealed ? "bg-accent" : "bg-line"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <ol className="mt-6 space-y-3" aria-label="Clues">
              {clues.map((clue, i) => (
                <ClueCard
                  key={i}
                  ref={i === clues.length - 1 ? latestClueRef : undefined}
                  index={i}
                  text={clue}
                  isLatest={i === clues.length - 1}
                />
              ))}
            </ol>

            <div className="mt-6 flex min-h-7 items-center justify-center" aria-live="polite" aria-atomic="true">
              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.p
                    key={feedback.key}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold sm:text-base ${
                      feedback.kind === "correct" ? "text-success" : "text-danger"
                    }`}
                  >
                    {feedback.kind === "correct" && <CircleCheck className="h-4 w-4" aria-hidden />}
                    {feedback.text}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-3">
              <AnswerOptions
                options={options}
                wrongIds={round.wrongIds}
                flashId={flashId}
                correctId={correctId}
                disabled={!playing || correctId !== null}
                onSelect={handleSelect}
              />
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleSkip}
                disabled={!playing || correctId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-ink disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" aria-hidden />
                Skip Person
              </button>
              <button
                type="button"
                onClick={handleReveal}
                disabled={!canRevealMore || correctId !== null}
                aria-keyshortcuts="H"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-accent/50 bg-accent-soft/60 px-5 py-3 text-sm font-semibold text-accent-ink transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft active:translate-y-0 disabled:translate-y-0 disabled:border-line disabled:bg-surface-2 disabled:text-faint sm:text-base"
              >
                <Eye className="h-4 w-4" aria-hidden />
                {round.cluesRevealed >= CLUE_COUNT ? "All clues revealed" : "Reveal Next Clue"}
                {round.cluesRevealed < CLUE_COUNT && (
                  <kbd className="ml-1 hidden rounded-md border border-accent/30 px-1.5 text-[11px] font-semibold sm:inline">
                    H
                  </kbd>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
