import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Delete, Grid3x3, RotateCcw, Settings } from 'lucide-react';
import type { Nav } from '../App';
import CrosswordGrid from '../components/CrosswordGrid';
import LetterWheel from '../components/LetterWheel';
import GameToolbar from '../components/GameToolbar';
import WordDisplay, { type Feedback } from '../components/WordDisplay';
import DefinitionCard, { type DefinitionEntry } from '../components/DefinitionCard';
import CompletionModal from '../components/CompletionModal';
import Modal from '../components/Modal';
import { getPuzzle, nextPuzzleId } from '../data/puzzles';
import { getDefinition } from '../data/definitions';
import { markOpened, resetPuzzle, usePuzzleProgress, useSettings } from '../hooks/usePuzzleProgress';
import { useWordSelection } from '../hooks/useWordSelection';
import type { Puzzle } from '../types/puzzle';
import { applyResult, classifyWord } from '../utils/validateWord';
import { applyHint, isPuzzleComplete, nextHintCell, slotsAtCell } from '../utils/gameLogic';
import { cellKey } from '../utils/letters';
import { shuffleOrder } from '../utils/shuffleLetters';
import { sounds } from '../utils/sound';

export default function Game({ nav, puzzleId }: { nav: Nav; puzzleId: string }) {
  const puzzle = getPuzzle(puzzleId);
  useEffect(() => {
    if (!puzzle) nav.go({ name: 'select' });
  }, [puzzle, nav]);
  if (!puzzle) return null;
  return <GameView key={puzzle.id} nav={nav} puzzle={puzzle} />;
}

function GameView({ nav, puzzle }: { nav: Nav; puzzle: Puzzle }) {
  const [progress, save] = usePuzzleProgress(puzzle);
  const [settings] = useSettings();
  const selection = useWordSelection(puzzle.letters);
  const [order, setOrder] = useState(() => puzzle.letters.map((_, i) => i));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [lastFoundSlot, setLastFoundSlot] = useState<number | null>(null);
  const [flashCell, setFlashCell] = useState<string | null>(null);
  const [definition, setDefinition] = useState<{ entries: DefinitionEntry[]; id: number } | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [bonusOpen, setBonusOpen] = useState(false);

  const complete = isPuzzleComplete(puzzle, progress);
  const nextId = nextPuzzleId(puzzle.id);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const timers = useRef<number[]>([]);
  const counter = useRef(0);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => {
    markOpened(puzzle.id);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, [puzzle.id]);

  const play = useCallback(
    (fn: () => void) => {
      if (settings.sound) fn();
    },
    [settings.sound],
  );

  const showFeedback = (kind: Feedback['kind'], word: string) => {
    const id = ++counter.current;
    setFeedback({ kind, word, id });
    later(() => setFeedback((f) => (f?.id === id ? null : f)), kind === 'bonus' ? 1300 : 900);
  };

  const showDefinitions = (words: string[], auto: boolean) => {
    const id = ++counter.current;
    setDefinition({ id, entries: words.map((w) => ({ word: w, text: getDefinition(w) })) });
    if (auto) later(() => setDefinition((d) => (d?.id === id ? null : d)), 5500);
  };

  const submit = () => {
    const word = selection.get().map((t) => puzzle.letters[t]).join('');
    selection.clear();
    if (!word || complete) return;
    const current = progressRef.current;
    const result = classifyWord(puzzle, current, word);
    const next = applyResult(current, result);

    switch (result.kind) {
      case 'correct': {
        save(next);
        progressRef.current = next;
        setLastFoundSlot(result.slot);
        showFeedback('correct', word);
        if (isPuzzleComplete(puzzle, next)) {
          play(sounds.complete);
          setDefinition(null);
          later(() => setCelebrate(true), 650);
          later(() => setShowComplete(true), 1500);
        } else {
          play(sounds.correct);
          if (settings.definitions) showDefinitions([word], true);
        }
        break;
      }
      case 'bonus':
        save(next);
        progressRef.current = next;
        play(sounds.bonus);
        showFeedback('bonus', word);
        break;
      case 'repeat':
        play(sounds.invalid);
        showFeedback('repeat', word);
        break;
      default:
        play(sounds.invalid);
        showFeedback('invalid', word);
    }
  };

  const hint = () => {
    const { cell, progress: next } = applyHint(puzzle, progressRef.current);
    if (!cell) return;
    save(next);
    progressRef.current = next;
    const key = cellKey(cell.row, cell.col);
    setFlashCell(key);
    later(() => setFlashCell((k) => (k === key ? null : k)), 1200);
  };

  const shuffle = () => {
    selection.clear();
    setOrder((o) => shuffleOrder(o));
  };

  const onCellSelect = (row: number, col: number) => {
    const found = new Set(progressRef.current.foundSlots);
    const words = slotsAtCell(puzzle, row, col)
      .filter((i) => found.has(i))
      .map((i) => puzzle.placements[i].word);
    if (words.length) showDefinitions([...new Set(words)], false);
  };

  const replay = () => {
    resetPuzzle(puzzle.id);
    progressRef.current = { foundSlots: [], revealed: [], bonus: [] };
    setCelebrate(false);
    setShowComplete(false);
    setLastFoundSlot(null);
    setDefinition(null);
  };

  // Keyboard play: type letters, Backspace, Enter, Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (complete || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        if (selection.addLetter(e.key, order)) play(() => sounds.select(selection.get().length - 1));
        e.preventDefault();
      } else if (e.key === 'Backspace') {
        selection.popLast();
        e.preventDefault();
      } else if (e.key === 'Enter') {
        // Let Enter activate a focused button (e.g. a wheel letter) instead.
        if (document.activeElement instanceof HTMLButtonElement) return;
        if (selection.get().length) {
          submit();
          e.preventDefault();
        }
      } else if (e.key === 'Escape') {
        selection.clear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const hintAvailable = useMemo(() => nextHintCell(puzzle, progress) !== null, [puzzle, progress]);
  const tone = feedback?.kind === 'correct' ? 'good' : 'accent';
  const iconBtn = 'grid size-11 place-items-center rounded-full bg-white/5 text-slate-200 transition hover:bg-white/10';

  return (
    <div className="mx-auto flex h-full max-w-xl flex-col px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-[max(10px,env(safe-area-inset-top))]">
      <header className="flex items-center gap-2">
        <button onClick={() => nav.go({ name: 'select' })} aria-label="Back to puzzle selection" className={iconBtn}>
          <ArrowLeft size={22} />
        </button>
        <div className="flex-1 text-center">
          <h1 className="text-lg font-bold leading-tight">Puzzle {puzzle.number}</h1>
          <p className="text-xs text-slate-400">
            {progress.foundSlots.length} / {puzzle.placements.length} words · {puzzle.letters.length} letters
          </p>
        </div>
        <button onClick={nav.openSettings} aria-label="Settings" className={iconBtn}>
          <Settings size={20} />
        </button>
      </header>

      <section className="relative min-h-0 flex-1 py-3" aria-label="Crossword">
        <CrosswordGrid
          puzzle={puzzle}
          progress={progress}
          lastFoundSlot={lastFoundSlot}
          flashCell={flashCell}
          celebrate={celebrate}
          onCellSelect={onCellSelect}
        />
        <DefinitionCard entries={definition?.entries ?? null} id={definition?.id ?? 0} onClose={() => setDefinition(null)} />
      </section>

      {complete ? (
        <motion.div
          className="flex flex-col items-center gap-3 pb-4 pt-2 text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-2xl font-extrabold">
            <span className="accent-text">Puzzle Complete!</span>
          </p>
          <p className="text-slate-400">You discovered all the words! Tap a word to see its meaning.</p>
          <div className="mt-2 flex w-full max-w-sm flex-col gap-2.5">
            {nextId && (
              <button
                onClick={() => nav.go({ name: 'game', id: nextId })}
                className="accent-grad flex items-center justify-center gap-2 rounded-2xl py-3.5 text-lg font-bold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
              >
                Next Puzzle <ArrowRight size={20} aria-hidden="true" />
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button onClick={replay} className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-3 font-semibold transition hover:bg-white/10">
                <RotateCcw size={18} aria-hidden="true" /> Play again
              </button>
              <button onClick={() => nav.go({ name: 'select' })} className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-3 font-semibold transition hover:bg-white/10">
                <Grid3x3 size={18} aria-hidden="true" /> Puzzles
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <>
          <GameToolbar
            bonusCount={progress.bonus.length}
            onBonus={() => setBonusOpen(true)}
            onHint={hint}
            hintDisabled={!hintAvailable}
          >
            <WordDisplay current={selection.word} feedback={feedback} />
          </GameToolbar>

          <div className="relative mx-auto mt-2 w-[min(100%,340px,40dvh)] shrink-0">
            <LetterWheel
              letters={puzzle.letters}
              order={order}
              selection={selection}
              tone={tone}
              onSelectSound={(i) => play(() => sounds.select(i))}
              onSubmit={submit}
              onShuffle={shuffle}
            />
            <button
              onClick={selection.popLast}
              disabled={selection.selected.length === 0}
              aria-label="Delete last letter"
              className="absolute bottom-0 left-0 grid size-11 place-items-center rounded-full bg-white/5 text-slate-300 transition hover:bg-white/10 active:scale-90 disabled:opacity-30"
            >
              <Delete size={20} />
            </button>
            <button
              onClick={submit}
              disabled={selection.selected.length === 0}
              aria-label="Submit word"
              className="accent-grad absolute bottom-0 right-0 grid size-11 place-items-center rounded-full text-white shadow-lg transition active:scale-90 disabled:opacity-30 disabled:grayscale"
            >
              <Check size={22} strokeWidth={3} />
            </button>
          </div>
        </>
      )}

      <CompletionModal
        open={showComplete}
        wordCount={puzzle.words.length}
        bonusCount={progress.bonus.length}
        hasNext={!!nextId}
        onNext={() => nextId && nav.go({ name: 'game', id: nextId })}
        onView={() => setShowComplete(false)}
        onSelect={() => nav.go({ name: 'select' })}
      />

      <Modal open={bonusOpen} onClose={() => setBonusOpen(false)} title="Bonus Words">
        {progress.bonus.length === 0 ? (
          <p className="text-slate-400">
            Real words that aren't in the crossword are collected here. This puzzle has {puzzle.bonus.length} to find.
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-400">
              {progress.bonus.length} of {puzzle.bonus.length} found
            </p>
            <ul className="flex flex-wrap gap-2">
              {[...progress.bonus].sort().map((w) => (
                <li key={w} className="rounded-lg bg-amber-400/15 px-2.5 py-1 font-bold tracking-wider text-amber-200">
                  {w}
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>
    </div>
  );
}
