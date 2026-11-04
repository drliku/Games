import { AnimatePresence, motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { GameView } from '../hooks/useGame';
import type { Side } from '../types/invention';
import { ComparisonResult } from './ComparisonResult';
import { InventionCard, type CardOutcome } from './InventionCard';

interface Props {
  game: GameView;
  /** Disable shortcuts while a dialog is open. */
  shortcutsEnabled: boolean;
}

function outcomeFor(side: Side, answer: Side | null, correctSide: Side): CardOutcome {
  if (!answer) return 'idle';
  if (side === answer) return side === correctSide ? 'picked-correct' : 'picked-wrong';
  return side === correctSide ? 'was-correct' : 'neutral';
}

export function GameScreen({ game, shortcutsEnabled }: Props) {
  const { left, right, answer, correctSide, isCorrect, choose, next, upcoming } = game;
  const nextRef = useRef<HTMLButtonElement>(null);
  const roundKey = `${left.id}|${right.id}`;

  // Keyboard: ←/1 and →/2 pick, Enter continues.
  useEffect(() => {
    if (!shortcutsEnabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (!answer) {
        if (e.key === 'ArrowLeft' || e.key === '1') { e.preventDefault(); choose('left'); }
        else if (e.key === 'ArrowRight' || e.key === '2') { e.preventDefault(); choose('right'); }
      } else if (e.key === 'Enter') {
        // Focused buttons/links (Next, the timeline toggle…) handle Enter natively.
        if (target?.closest('button, a')) return;
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, choose, next, shortcutsEnabled]);

  // After answering, move focus to "Next" so keyboard and screen-reader users can continue.
  useEffect(() => {
    if (!answer) return;
    const t = window.setTimeout(() => nextRef.current?.focus({ preventScroll: true }), 350);
    return () => window.clearTimeout(t);
  }, [answer]);

  // Preload the next round's images while the player reads.
  useEffect(() => {
    upcoming?.forEach((inv) => {
      if (!inv.imageUrl) return;
      const img = new Image();
      if (inv.imageSrcSet) {
        img.sizes = '(min-width: 768px) 40vw, 92vw';
        img.srcset = inv.imageSrcSet;
      }
      img.src = inv.imageUrl;
    });
  }, [upcoming]);

  // Scroll the result into view on small screens.
  useEffect(() => {
    if (!answer) return;
    if (window.matchMedia('(max-width: 767px)').matches) {
      const t = window.setTimeout(
        () => document.getElementById('result-heading')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
        250,
      );
      return () => window.clearTimeout(t);
    }
  }, [answer]);

  // Scroll to top when a new round starts.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [roundKey]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
      <div className="mb-6 flex flex-col items-center gap-2 text-center sm:mb-8">
        <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-wide sm:text-5xl">
          Which came first<span className="text-accent dark:text-accent-dark">?</span>
        </h1>
        <p className="flex items-center gap-3 text-sm text-ink-soft dark:text-ink-softdark">
          <span>Round {game.round}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1" title="Correct answers in a row">
            <Flame size={14} className={game.streak > 0 ? 'text-accent dark:text-accent-dark' : ''} aria-hidden />
            Streak {game.streak}
          </span>
          {game.best > 0 && (
            <>
              <span aria-hidden>·</span>
              <span>Best {game.best}</span>
            </>
          )}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={roundKey}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-6" role="group" aria-label="Choose the invention that came first">
            <InventionCard invention={left} side="left" outcome={outcomeFor('left', answer, correctSide)} onSelect={choose} />
            <div className="flex justify-center" aria-hidden>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-paper font-display text-base font-bold tracking-wide text-accent-deep shadow-soft md:h-14 md:w-14 dark:border-line-dark dark:bg-paper-dark dark:text-accent-dark">
                VS
              </span>
            </div>
            <InventionCard invention={right} side="right" outcome={outcomeFor('right', answer, correctSide)} onSelect={choose} />
          </div>

          {!answer && (
            <p className="mt-6 hidden text-center text-xs text-ink-soft md:block dark:text-ink-softdark">
              Click a card, or press <kbd className="kbd">←</kbd> / <kbd className="kbd">1</kbd> for left and{' '}
              <kbd className="kbd">→</kbd> / <kbd className="kbd">2</kbd> for right
            </p>
          )}

          <AnimatePresence>
            {answer && isCorrect !== null && (
              <ComparisonResult ref={nextRef} left={left} right={right} isCorrect={isCorrect} onNext={next} />
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {answer && isCorrect !== null
          ? `${isCorrect ? 'Correct!' : 'Not quite!'} ${left.name}: ${left.displayDate}. ${right.name}: ${right.displayDate}.`
          : ''}
      </div>
    </main>
  );
}
