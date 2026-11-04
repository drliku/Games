import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Eye, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useReducer, useState } from 'react';
import { fromArt } from '../data/puzzles';
import { REVEAL_PAPER } from '../data/palette';
import { navigate } from '../hooks/useRoute';
import { CROSSED, FILLED, UNKNOWN } from '../types/puzzle';
import { isComplete } from '../utils/checkCompletion';
import { gameReducer, initialGame } from '../utils/gameState';
import { generateClues } from '../utils/generateClues';
import { PixelPreview } from './PixelPreview';
import { PuzzleBoard } from './PuzzleBoard';
import type { Tool } from './PuzzleGrid';

/* ---------- small static illustrations ---------- */

function DemoCell({ s, highlight }: { s: number; highlight?: boolean }) {
  return (
    <div
      className={`relative h-7 w-7 border border-line bg-cell first:rounded-l-md last:rounded-r-md sm:h-8 sm:w-8 ${highlight ? 'ring-2 ring-amber-400 ring-inset' : ''}`}
      style={{ '--cs': '32px' } as React.CSSProperties}
    >
      {s === FILLED && <div className="pl-fill" />}
      {s === CROSSED && (
        <svg className="pl-cross" viewBox="0 0 10 10">
          <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

function LineDemo({ clue, cells }: { clue: number[]; cells: number[] }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex min-w-10 justify-end gap-1.5 font-display text-base font-semibold text-ink">
        {clue.map((n, i) => (
          <span key={i}>{n}</span>
        ))}
      </div>
      <div className="flex">
        {cells.map((s, i) => (
          <DemoCell key={i} s={s} />
        ))}
      </div>
    </div>
  );
}

function CrossDemo() {
  const sol = [
    [0, 1, 0],
    [1, 1, 1],
    [0, 1, 0],
  ];
  const clues = generateClues(sol);
  return (
    <div className="inline-grid grid-cols-[auto_auto] gap-1">
      <div />
      <div className="flex">
        {clues.cols.map((c, i) => (
          <span key={i} className="w-7 text-center font-display text-sm font-semibold text-ink sm:w-8">
            {c.join(' ')}
          </span>
        ))}
      </div>
      <div className="flex flex-col">
        {clues.rows.map((c, i) => (
          <span key={i} className="flex h-7 items-center justify-end pr-1.5 font-display text-sm font-semibold text-ink sm:h-8">
            {c.join(' ')}
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-md">
        {sol.map((row, r) => (
          <div key={r} className="flex">
            {row.map((v, c) => (
              <DemoCell key={c} s={v ? FILLED : CROSSED} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const SPROUT = fromArt(['G...G', 'GG.GG', '.GGG.', '..G..', 'NNNNN']);
const SPROUT_MONO = SPROUT.solution.map((row) => row.map((v) => (v ? '#6366f1' : null)));

function RevealDemo() {
  const [colored, setColored] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setColored((c) => !c), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg bg-panel-2 p-1.5">
        <PixelPreview colors={colored ? SPROUT.colors! : SPROUT_MONO} paper={colored ? REVEAL_PAPER : undefined} px={64} />
      </div>
      <span className="text-xs text-faint">{colored ? 'Revealed!' : 'Solving…'}</span>
    </div>
  );
}

const RULES = [
  { title: 'Numbers describe groups of filled squares', text: '“3 1” means a run of three filled squares, then later a single one.', demo: <LineDemo clue={[3, 1]} cells={[1, 1, 1, 0, 1]} /> },
  { title: 'Groups need a gap between them', text: 'Separate groups always have at least one empty square in between.', demo: <LineDemo clue={[1, 1, 1]} cells={[1, 2, 1, 2, 1]} /> },
  { title: 'Rows and columns must both match', text: 'Every square has to agree with its row clue and its column clue.', demo: <CrossDemo /> },
  { title: 'Mark known empty squares with an X', text: 'A clue of 0 means the whole line is empty. Xs are notes — they keep you on track.', demo: <LineDemo clue={[0]} cells={[2, 2, 2, 2, 2]} /> },
  { title: 'Use logic to reveal the picture', text: 'No guessing needed. When every clue is satisfied, the hidden artwork appears.', demo: <RevealDemo /> },
];

/* ---------- guided practice ---------- */

const PRACTICE = fromArt(['..R..', '.RRR.', 'RRRRR', '.N.N.', '.NNN.']);
const N = 5;
const idx = (r: number, c: number) => r * N + c;

interface Step {
  text: string;
  rows?: number[];
  cols?: number[];
  targets: { i: number; s: number }[];
}

const STEPS: Step[] = [
  {
    text: 'Row 3 says 5 — on a 5-wide grid, every square is filled. Fill the whole row (tap each square, or drag across it).',
    rows: [2],
    targets: [0, 1, 2, 3, 4].map((c) => ({ i: idx(2, c), s: FILLED })),
  },
  {
    text: 'The middle column says 3 1. That needs 3 + 1 + one gap = 5 squares, exactly the column. Fill the four squares and mark the gap (row 4) with an X: right-click it, or pick the X tool.',
    cols: [2],
    targets: [
      { i: idx(0, 2), s: FILLED },
      { i: idx(1, 2), s: FILLED },
      { i: idx(3, 2), s: CROSSED },
      { i: idx(4, 2), s: FILLED },
    ],
  },
  {
    text: 'Row 1 says 1, and its one square is already filled. So the other four must be empty — mark them with X.',
    rows: [0],
    targets: [0, 1, 3, 4].map((c) => ({ i: idx(0, c), s: CROSSED })),
  },
  {
    text: 'Columns 2 and 4 say 4. Their top squares are X, so the 4 must be the bottom four squares. Fill them.',
    cols: [1, 3],
    targets: [1, 2, 3, 4].flatMap((r) => [
      { i: idx(r, 1), s: FILLED },
      { i: idx(r, 3), s: FILLED },
    ]),
  },
  {
    text: 'Now look at rows 2, 4 and 5 — which squares are left? Finish the picture on your own.',
    targets: [],
  },
];

function stepDone(step: Step, board: number[]) {
  return step.targets.every((t) => board[t.i] === t.s);
}

export function PracticePuzzle() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => initialGame(N * N));
  const [tool, setTool] = useState<Tool>('fill');
  const clues = useMemo(() => generateClues(PRACTICE.solution), []);
  const complete = isComplete(state.board, PRACTICE.solution);

  // The current step is the first one not yet satisfied.
  let stepIndex = STEPS.findIndex((s, i) => i < STEPS.length - 1 && !stepDone(s, state.board));
  if (stepIndex === -1) stepIndex = STEPS.length - 1;
  const step = STEPS[stepIndex];

  const showMe = () => {
    if (step.targets.length) dispatch({ type: 'apply', changes: step.targets.map((t) => ({ i: t.i, to: t.s })) });
    else
      dispatch({
        type: 'apply',
        changes: PRACTICE.solution.flat().map((v, i) => ({ i, to: v ? FILLED : state.board[i] === FILLED ? CROSSED : state.board[i] })),
      });
  };

  return (
    <div className="rounded-3xl border border-line bg-panel p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-ink">Practice puzzle</h2>
        <div className="flex gap-1.5" aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}>
          {STEPS.map((_, i) => (
            <span key={i} className={`h-1.5 w-6 rounded-full transition-colors ${i < stepIndex || complete ? 'bg-success' : i === stepIndex ? 'bg-accent' : 'bg-panel-2'}`} />
          ))}
        </div>
      </div>

      <div className="mt-4 grid items-center gap-5 md:grid-cols-[1fr_1.1fr]">
        <div className="mx-auto h-[300px] w-full max-w-[340px] [--board-bg:var(--panel)] sm:h-[340px]">
          <PuzzleBoard
            size={N}
            clues={clues}
            board={state.board}
            tool={tool}
            maxCell={56}
            disabled={complete}
            reveal={complete ? PRACTICE.colors : undefined}
            revealPaper={REVEAL_PAPER}
            emphasizeRows={complete ? undefined : step.rows}
            emphasizeCols={complete ? undefined : step.cols}
            onStrokeStart={() => dispatch({ type: 'beginStroke' })}
            onPaint={(i, to) => dispatch({ type: 'paint', index: i, to })}
            onStrokeEnd={() => dispatch({ type: 'endStroke' })}
          />
        </div>

        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={complete ? 'done' : stepIndex}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-[120px]"
            >
              {complete ? (
                <>
                  <div className="flex items-center gap-2 font-display text-lg font-semibold text-success">
                    <CheckCircle2 className="h-5 w-5" /> You revealed a house!
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">That’s all there is to it. Every puzzle can be solved this way — no guessing required.</p>
                </>
              ) : (
                <>
                  <div className="text-xs font-semibold uppercase tracking-wider text-accent">Step {stepIndex + 1}</div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{step.text}</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {!complete && (
            <div className="mt-4 flex flex-wrap gap-2">
              <div className="flex rounded-xl border border-line p-0.5">
                {(['fill', 'cross'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTool(t)}
                    className={`h-10 rounded-lg px-4 text-sm font-semibold ${tool === t ? 'bg-gradient-to-br from-accent to-accent-2 text-white' : 'text-muted hover:text-ink'}`}
                  >
                    {t === 'fill' ? 'Fill' : 'X'}
                  </button>
                ))}
              </div>
              <button onClick={showMe} className="flex h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-medium text-muted hover:text-ink">
                <Eye className="h-4 w-4" /> Show me
              </button>
            </div>
          )}
          {complete && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => navigate({ page: 'select', difficulty: 'beginner' })}
                className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-br from-accent to-accent-2 px-4 text-sm font-semibold text-white shadow-md shadow-accent/25"
              >
                <Play className="h-4 w-4" /> Play beginner puzzles
              </button>
              <button onClick={() => dispatch({ type: 'reset' })} className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium text-muted hover:text-ink">
                <RotateCcw className="h-4 w-4" /> Try again
              </button>
            </div>
          )}
        </div>
      </div>
      {state.board.some((v) => v !== UNKNOWN) && !complete && (
        <p className="mt-3 text-center text-xs text-faint md:text-left">Clues turn faint once their line matches.</p>
      )}
    </div>
  );
}

export function Tutorial() {
  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2">
        {RULES.map((rule, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 ${i === RULES.length - 1 ? 'sm:col-span-2' : ''}`}
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-accent">Rule {i + 1}</div>
              <h3 className="mt-1 font-display text-base font-semibold text-ink">{rule.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-faint">{rule.text}</p>
            </div>
            <div className="mt-auto">{rule.demo}</div>
          </motion.div>
        ))}
      </div>
      <PracticePuzzle />
    </div>
  );
}
