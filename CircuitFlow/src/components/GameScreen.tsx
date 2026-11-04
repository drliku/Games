import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  applyHint,
  findHint,
  moveCount,
  reset,
  restore,
  snapshot,
  stars as starsFor,
  tap,
  undo,
  type GameState,
  type Snapshot,
} from '../engine/game';
import type { Puzzle } from '../engine/generator';
import { sound } from '../audio';
import { Board } from './Board';
import { IconArrow, IconBack, IconGear, IconHint, IconReset, IconStar, IconUndo } from './Icons';

export interface SolvedInfo {
  moves: number;
  hintsUsed: number;
  par: number;
  stars: 1 | 2 | 3;
}

interface Props {
  puzzle: Puzzle;
  title: string;
  subtitle: string;
  intro?: string;
  fact?: string;
  saved?: Snapshot;
  tutorial: boolean;
  paused: boolean;
  reducedMotion: boolean;
  nextLabel: string;
  headerExtra?: ReactNode;
  secondary?: { label: string; onClick: () => void };
  onBack: () => void;
  onNext: () => void;
  onSolved: (info: SolvedInfo) => void;
  onSnapshot: (snap: Snapshot | null) => void;
  onShort: () => void;
  onSettings: () => void;
  onTutorialDone: () => void;
}

function statusText(s: GameState): string {
  const r = s.result;
  if (r.ok) return 'Circuit complete — every bulb is glowing.';
  if (r.short) return 'Short circuit! + and − are joined by wire alone, so current skips the bulbs.';
  if (r.bypassedBulbs > 0) return 'A bulb is bypassed: a wire joins both of its sides, so no current flows through it.';
  if (r.status === 'partial') return `${r.litCount} of ${r.bulbCount} bulbs lit — keep going.`;
  return 'Open circuit — current needs a complete loop from + back to −.';
}

export function GameScreen(props: Props) {
  const { puzzle, paused } = props;
  const [state, setState] = useState<GameState>(() => restore(puzzle, props.saved));
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [result, setResult] = useState<SolvedInfo | null>(null);
  const [introOpen, setIntroOpen] = useState(!!props.intro && !props.tutorial);
  const [tutorialStep, setTutorialStep] = useState(props.tutorial ? 0 : -1);
  const prev = useRef(state);
  const hintTimer = useRef<number>();

  // Feedback for changes in the circuit.
  useEffect(() => {
    const before = prev.current.result;
    const now = state.result;
    if (now.ok && !prev.current.solved) {
      sound.chime();
      const moves = moveCount(state);
      const info: SolvedInfo = {
        moves,
        hintsUsed: state.hintsUsed,
        par: puzzle.par,
        stars: starsFor(moves, puzzle.par, state.hintsUsed),
      };
      setResult(info);
      props.onSolved(info);
      props.onSnapshot(null);
      if (tutorialStep >= 0) {
        setTutorialStep(-1);
        props.onTutorialDone();
      }
      const t = window.setTimeout(() => setShowCard(true), props.reducedMotion ? 150 : 900);
      prev.current = state;
      return () => window.clearTimeout(t);
    }
    if (now.litCount > before.litCount && !now.ok) sound.activate();
    if (now.short && !before.short) {
      sound.short();
      props.onShort();
    }
    if (state !== prev.current && !state.solved) props.onSnapshot(state.history.length ? snapshot(state) : null);
    prev.current = state;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const onTap = useCallback(
    (cell: number, dir: 1 | -1) => {
      setState((s) => {
        const next = tap(s, cell, dir);
        if (next !== s) {
          if (s.layout.tiles[cell].kind === 'switch') sound.toggle();
          else sound.click();
        }
        return next;
      });
      setHintCell(null);
      setTutorialStep((t) => (t === 0 ? 1 : t));
    },
    [],
  );

  const doUndo = () => setState((s) => undo(s));
  const doReset = () => {
    setState((s) => reset(s));
    setHintCell(null);
  };
  const doHint = () => {
    const h = applyHint(state);
    if (!h) return;
    sound.hint();
    setState(h.state);
    setHintCell(h.cell);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHintCell(null), 1600);
  };

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.altKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') props.onBack();
      else if (k === 'z' || (e.ctrlKey && k === 'z')) doUndo();
      else if (e.ctrlKey) return;
      else if (k === 'r') doReset();
      else if (k === 'h') doHint();
      else if (state.solved && (k === 'n' || (k === 'enter' && showCard))) props.onNext();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const moves = moveCount(state);
  const coachCell = tutorialStep === 0 ? findHint(state)?.cell ?? null : null;
  const tutorialText =
    tutorialStep === 0
      ? 'Tap the glowing tile to rotate it.'
      : tutorialStep === 1
        ? 'Electricity needs a full loop: out of +, through the bulb, back into −.'
        : null;

  return (
    <div className="game">
      <header className="topbar">
        <button className="icon-btn" onClick={props.onBack} aria-label="Back to menu">
          <IconBack />
        </button>
        <div className="title-block">
          <div className="title">{props.title}</div>
          <div className="subtitle">{props.subtitle}</div>
        </div>
        <button className="icon-btn" onClick={props.onSettings} aria-label="Settings">
          <IconGear />
        </button>
      </header>

      {props.headerExtra}

      <div className="stats" aria-live="off">
        <span>
          Moves <b>{moves}</b>
        </span>
        <span className="dot" />
        <span>
          Par <b>{puzzle.par}</b>
        </span>
        <span className="dot" />
        <span className={state.result.ok ? 'stat-good' : ''}>
          Bulbs <b>{state.result.litCount}</b>/{state.result.bulbCount}
        </span>
      </div>

      <div className="banner-slot">
        {tutorialText ? (
          <div className="banner coach" role="status">
            {tutorialText}
          </div>
        ) : introOpen && props.intro && !state.solved ? (
          <button className="banner intro" onClick={() => setIntroOpen(false)}>
            <span className="tag">New</span>
            {props.intro}
          </button>
        ) : null}
      </div>

      <div className="board-wrap" key={puzzle.id}>
        <Board state={state} onTap={onTap} hintCell={hintCell ?? coachCell} celebrate={state.solved} />
      </div>

      <p className={`status status-${state.result.status}`} role="status" aria-live="polite">
        {statusText(state)}
      </p>

      <nav className="controls" aria-label="Puzzle controls">
        <button className="ctrl" onClick={doUndo} disabled={!moves || state.solved}>
          <IconUndo />
          <span>Undo</span>
        </button>
        <button className="ctrl" onClick={doReset} disabled={!moves || state.solved}>
          <IconReset />
          <span>Reset</span>
        </button>
        <button className="ctrl" onClick={doHint} disabled={state.solved}>
          <IconHint />
          <span>Hint</span>
        </button>
      </nav>

      {showCard && result && (
        <div className="complete-scrim">
          <div className="complete-card" role="dialog" aria-modal="false" aria-labelledby="complete-title">
            <div className="spark" aria-hidden="true" />
            <h2 id="complete-title">Circuit complete</h2>
            <div className="stars" aria-label={`${result.stars} of 3 stars`}>
              {[1, 2, 3].map((i) => (
                <span key={i} className={i <= result.stars ? 'star on' : 'star'} style={{ animationDelay: `${i * 120}ms` }}>
                  <IconStar filled={i <= result.stars} size={26} />
                </span>
              ))}
            </div>
            <p className="complete-meta">
              {result.moves} move{result.moves === 1 ? '' : 's'} · par {result.par}
              {result.hintsUsed ? ` · ${result.hintsUsed} hint${result.hintsUsed > 1 ? 's' : ''}` : ''}
            </p>
            {props.fact && (
              <div className="fact">
                <span className="fact-label">Did you know?</span>
                {props.fact}
              </div>
            )}
            <div className="complete-actions">
              {props.secondary && (
                <button className="btn ghost" onClick={props.secondary.onClick}>
                  {props.secondary.label}
                </button>
              )}
              <button className="btn primary" onClick={props.onNext} autoFocus>
                {props.nextLabel} <IconArrow />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
