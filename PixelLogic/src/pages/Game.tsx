import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/Chrome';
import { CompletionModal, revealPhrase } from '../components/CompletionModal';
import { ConfirmDialog } from '../components/Dialog';
import { GameToolbar } from '../components/GameToolbar';
import { PuzzleBoard, type BoardMetrics } from '../components/PuzzleBoard';
import type { Tool } from '../components/PuzzleGrid';
import { REVEAL_PAPER } from '../data/palette';
import { nextPuzzle, puzzleNumber } from '../data/puzzles';
import { usePuzzle } from '../hooks/usePuzzle';
import { navigate } from '../hooks/useRoute';
import { CROSSED, DIFFICULTIES, FILLED, UNKNOWN, type Puzzle } from '../types/puzzle';

/** Minimum cell size (px) for each zoom level; 0 = fit to screen. */
const ZOOM_CELLS = [0, 26, 34];

export function Game({ puzzle }: { puzzle: Puzzle }) {
  const game = usePuzzle(puzzle);
  const [tool, setTool] = useState<Tool>('fill');
  const [zoomIdx, setZoomIdx] = useState(0);
  const [metrics, setMetrics] = useState<BoardMetrics | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const wasComplete = useRef(game.complete);

  const number = puzzleNumber(puzzle);
  const info = DIFFICULTIES.find((d) => d.id === puzzle.difficulty)!;
  const next = nextPuzzle(puzzle);
  const back = useCallback(() => navigate({ page: 'select', difficulty: puzzle.difficulty }), [puzzle.difficulty]);

  // Celebrate only when the player finishes the puzzle in this session.
  useEffect(() => {
    if (game.complete && !wasComplete.current) {
      setCursor(null);
      const t = setTimeout(() => setShowModal(true), 1150);
      wasComplete.current = true;
      return () => clearTimeout(t);
    }
    if (!game.complete) wasComplete.current = false;
  }, [game.complete]);

  const requestReset = useCallback(() => {
    if (game.hasProgress) setConfirmReset(true);
  }, [game.hasProgress]);

  const canZoom = !!metrics && metrics.fit < ZOOM_CELLS[1] + 4 && puzzle.size >= 10;
  // On small screens start zoomed in so cells stay comfortably tappable.
  const zoomInit = useRef(false);
  useEffect(() => {
    if (!metrics || zoomInit.current) return;
    zoomInit.current = true;
    if (metrics.fit < 20 && puzzle.size >= 10) setZoomIdx(1);
  }, [metrics, puzzle.size]);
  useEffect(() => {
    if (metrics && !canZoom && zoomIdx) setZoomIdx(0);
  }, [metrics, canZoom, zoomIdx]);
  useEffect(() => {
    if (zoomIdx === 0 && tool === 'pan') setTool('fill');
  }, [zoomIdx, tool]);

  // Keyboard shortcuts.
  const keyState = useRef({ game, cursor, requestReset, tool });
  keyState.current = { game, cursor, requestReset, tool };
  const dialogOpen = confirmReset || showModal;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialogOpen || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const { game: g, cursor: cur, requestReset: rr } = keyState.current;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (mod) {
        if (k === 'z' && !e.shiftKey) g.undo();
        else if (k === 'y' || (k === 'z' && e.shiftKey)) g.redo();
        else return;
        e.preventDefault();
        return;
      }
      if (g.complete) return;
      const n = puzzle.size;
      const arrows: Record<string, [number, number]> = { arrowup: [-1, 0], arrowdown: [1, 0], arrowleft: [0, -1], arrowright: [0, 1] };
      if (arrows[k]) {
        e.preventDefault();
        const base = cur ?? 0;
        const r = Math.max(0, Math.min(n - 1, Math.floor(base / n) + (cur === null ? 0 : arrows[k][0])));
        const c = Math.max(0, Math.min(n - 1, (base % n) + (cur === null ? 0 : arrows[k][1])));
        setCursor(r * n + c);
        return;
      }
      const onButton = t?.tagName === 'BUTTON';
      if (k === 'z') g.undo();
      else if (k === 'y') g.redo();
      else if (k === 'h') g.hint();
      else if (k === 'r') rr();
      else if ((k === ' ' || k === 'enter') && cur !== null && !onButton) g.set(cur, g.board[cur] === FILLED ? UNKNOWN : FILLED);
      else if (k === 'x' && cur !== null) g.set(cur, g.board[cur] === CROSSED ? UNKNOWN : CROSSED);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogOpen, puzzle.size]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TopBar
        onBack={back}
        backLabel="Puzzles"
        center={
          <div className="leading-tight">
            <div className="font-display text-base font-semibold text-ink">Pixel Logic</div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5 text-xs text-faint">
              <span className="font-semibold text-muted">Puzzle #{number}</span>
              <span>·</span>
              <span className="rounded-md bg-accent/12 px-1.5 py-0.5 font-semibold text-accent">{info.label}</span>
              <span className="hidden sm:inline">· {puzzle.size}×{puzzle.size}</span>
            </div>
          </div>
        }
      />

      <main className="relative flex min-h-0 flex-1 flex-col items-center px-2 pt-2 sm:px-6 sm:pt-4">
        <motion.div
          className="min-h-0 w-full max-w-4xl flex-1"
          animate={game.complete ? { scale: [1, 1.025, 1] } : { scale: 1 }}
          transition={{ duration: 0.7, delay: 0.55, ease: 'easeOut' }}
        >
          <PuzzleBoard
            size={puzzle.size}
            clues={game.clues}
            board={game.board}
            tool={tool}
            minCell={ZOOM_CELLS[zoomIdx]}
            maxCell={puzzle.size <= 5 ? 64 : 46}
            disabled={game.complete}
            reveal={game.complete ? puzzle.colors : undefined}
            revealPaper={REVEAL_PAPER}
            hinted={game.hinted?.i ?? null}
            cursor={game.complete ? null : cursor}
            onMetrics={setMetrics}
            onStrokeStart={game.beginStroke}
            onPaint={game.paint}
            onStrokeEnd={game.endStroke}
            onHoverCell={(i) => i !== null && setCursor(null)}
          />
        </motion.div>

        <div className="w-full shrink-0 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          {game.complete ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="flex flex-col items-center gap-3">
              <div className="text-center">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-success">Solved</div>
                <div className="font-display text-lg font-semibold text-ink">You revealed {revealPhrase(puzzle.name)}!</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setConfirmReset(true)} className="flex h-11 items-center gap-2 rounded-xl border border-line bg-panel px-4 text-sm font-semibold text-muted hover:text-ink">
                  <RotateCcw className="h-4 w-4" /> Play again
                </button>
                <button
                  onClick={() => (next ? navigate({ page: 'play', id: next.id }) : back())}
                  className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-accent to-accent-2 px-4 text-sm font-semibold text-white shadow-md shadow-accent/25"
                >
                  {next ? 'Next Puzzle' : 'Back to Puzzles'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              <GameToolbar
                tool={tool}
                onTool={setTool}
                canUndo={game.canUndo}
                canRedo={game.canRedo}
                disabled={false}
                onUndo={game.undo}
                onRedo={game.redo}
                onHint={game.hint}
                onReset={requestReset}
                zoom={
                  canZoom
                    ? {
                        level: zoomIdx + 1,
                        max: ZOOM_CELLS.length,
                        onIn: () => setZoomIdx((z) => Math.min(ZOOM_CELLS.length - 1, z + 1)),
                        onOut: () => setZoomIdx((z) => Math.max(0, z - 1)),
                      }
                    : undefined
                }
              />
              <p className="mt-2.5 hidden text-center text-xs text-faint md:block">
                Left-click to fill · Right-click to mark X · Drag to paint · Z undo · Y redo · H hint · Arrows + Space to play by keyboard
              </p>
              <p className="mt-2 text-center text-xs text-faint md:hidden">
                {zoomIdx > 0 ? 'Use Move to pan, or drag the clue numbers to scroll.' : 'Tap to mark · drag to paint a line'}
              </p>
            </>
          )}
        </div>
      </main>

      <ConfirmDialog
        open={confirmReset}
        title={game.complete ? 'Play this puzzle again?' : 'Reset this puzzle?'}
        message={game.complete ? 'The grid will be cleared. It stays marked as solved.' : 'All squares you have filled or crossed will be cleared.'}
        confirmLabel={game.complete ? 'Clear grid' : 'Reset puzzle'}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          game.reset();
          setConfirmReset(false);
        }}
      />
      <CompletionModal
        open={showModal}
        puzzle={puzzle}
        hasNext={!!next}
        onClose={() => setShowModal(false)}
        onNext={() => next && navigate({ page: 'play', id: next.id })}
        onBack={back}
      />
    </div>
  );
}
