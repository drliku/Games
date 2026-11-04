import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { audio } from '../../game/audio';
import { factFor, type Fact } from '../../game/facts';
import { gameReducer, initGame } from '../../game/gameReducer';
import { buildGraph } from '../../logic/graph';
import { findHint, type Hint } from '../../logic/hint';
import { validate } from '../../logic/rules';
import { solve } from '../../logic/solver';
import type { Bridges, Puzzle } from '../../logic/types';
import { Board } from '../board/Board';
import { IconArrowRight, IconBack, IconClose, IconHelp, IconHint, IconRestart, IconSpark, IconUndo } from '../ui/Icons';

export interface GameScreenProps {
  puzzle: Puzzle;
  heading: string;
  subheading: string;
  badge: { label: string; tone: string };
  tip?: string;
  saved?: number[];
  showFacts: boolean;
  completeTitle: string;
  completeDetail?: string;
  next?: { label: string; onClick: () => void };
  onProgress: (bridges: Bridges) => void;
  onComplete: () => void;
  onBack: () => void;
  onHelp: () => void;
}

type Toast = { text: string; tone: 'info' | 'warn' | 'hint'; key: number };

export function GameScreen(props: GameScreenProps) {
  const { puzzle, onProgress, onComplete } = props;
  const graph = useMemo(() => buildGraph(puzzle), [puzzle]);
  const solution = useMemo(() => solve(puzzle, graph, 1).solution ?? graph.edges.map(() => 0), [puzzle, graph]);
  const [state, dispatch] = useReducer(gameReducer, props.saved, (saved) => initGame(graph.edges.length, saved));
  const v = useMemo(() => validate(puzzle, graph, state.bridges), [puzzle, graph, state.bridges]);

  const [hint, setHint] = useState<Hint | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [tipOpen, setTipOpen] = useState(!!props.tip);
  const [celebrate, setCelebrate] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [fact, setFact] = useState<Fact | null>(null);
  const moves = useRef(0);
  const hintsUsed = useRef(0);
  const completedRef = useRef(false);
  const prevSatisfied = useRef<boolean[]>(v.satisfied);

  const showToast = useCallback((text: string, tone: Toast['tone'] = 'info') => setToast({ text, tone, key: Date.now() }), []);

  useEffect(() => {
    if (!toast || toast.tone === 'hint') return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist progress and react to newly satisfied islands / completion.
  useEffect(() => {
    if (completedRef.current) return;
    if (v.complete) {
      completedRef.current = true;
      setHint(null);
      setToast(null);
      setCelebrate(true);
      audio.complete();
      onComplete();
      setFact(props.showFacts ? factFor(puzzle.id) : null);
      return;
    }
    onProgress(state.bridges);
    const newly = v.satisfied.findIndex((s, i) => s && !prevSatisfied.current[i]);
    if (newly >= 0) audio.satisfied(puzzle.islands[newly].n);
    prevSatisfied.current = v.satisfied;
  }, [v]);

  useEffect(() => {
    if (!celebrate) return;
    const t = window.setTimeout(() => setShowCard(true), 1500);
    return () => window.clearTimeout(t);
  }, [celebrate]);

  // Gentle nudge when everything is satisfied but the network is split.
  useEffect(() => {
    if (v.allSatisfied && !v.connected && !completedRef.current) {
      showToast('Every number is happy, but the islands form separate groups. They all need to join one network.', 'warn');
    }
  }, [v.allSatisfied, v.connected, showToast]);

  const setEdge = useCallback(
    (edge: number, count: number) => {
      const prev = state.bridges[edge];
      dispatch({ type: 'set', edge, count });
      moves.current++;
      if (count > prev) audio.place(count);
      else audio.remove();
      setHint(null);
      setToast((t) => (t?.tone === 'hint' ? null : t));
    },
    [state.bridges],
  );

  const undo = useCallback(() => {
    if (completedRef.current || !state.history.length) return;
    dispatch({ type: 'undo' });
    audio.undo();
    setHint(null);
  }, [state.history.length]);

  const restart = useCallback(() => {
    if (completedRef.current) return;
    dispatch({ type: 'restart' });
    audio.remove();
    setHint(null);
    showToast('Fresh start. Undo brings your bridges back.');
  }, [showToast]);

  const askHint = useCallback(() => {
    if (completedRef.current) return;
    const h = findHint(puzzle, graph, solution, state.bridges);
    if (!h) return;
    hintsUsed.current++;
    setHint(h);
    audio.hint();
    showToast(h.message, 'hint');
  }, [puzzle, graph, solution, state.bridges, showToast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.metaKey) {
        askHint();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, askHint]);

  const doneCount = v.satisfied.filter(Boolean).length;

  return (
    <main className="screen game">
      <header className="topbar">
        <button className="icon-btn" onClick={props.onBack} aria-label="Back">
          <IconBack />
        </button>
        <div className="topbar-title">
          <h2>
            {props.heading}
            <span className={`chip ${props.badge.tone}`}>{props.badge.label}</span>
          </h2>
          <p>{props.subheading}</p>
        </div>
        <button className="icon-btn" onClick={props.onHelp} aria-label="How to play">
          <IconHelp />
        </button>
      </header>

      {tipOpen && props.tip && (
        <div className="tip panel">
          <IconSpark />
          <p>{props.tip}</p>
          <button className="icon-btn tiny" onClick={() => setTipOpen(false)} aria-label="Dismiss tip">
            <IconClose />
          </button>
        </div>
      )}

      <div className="board-wrap">
        <Board
          puzzle={puzzle}
          graph={graph}
          bridges={state.bridges}
          satisfied={v.satisfied}
          over={v.over}
          locked={celebrate}
          celebrate={celebrate}
          hint={hint}
          onSetEdge={setEdge}
          onInvalid={(m) => {
            audio.invalid();
            showToast(m, 'warn');
          }}
          onSelect={() => audio.select()}
        />
      </div>

      <div className="toast-slot" role="status" aria-live="polite">
        {toast && (
          <div key={toast.key} className={`toast ${toast.tone}`}>
            {toast.tone === 'hint' && <IconHint />}
            <span>{toast.text}</span>
          </div>
        )}
      </div>

      <footer className="toolbar">
        <div className="progress-pill" aria-label="Islands complete">
          <span className="progress-bar" style={{ width: `${(doneCount / puzzle.islands.length) * 100}%` }} />
          <span className="progress-text">
            {doneCount} / {puzzle.islands.length} islands
          </span>
        </div>
        <div className="tool-buttons">
          <button className="tool" onClick={undo} disabled={!state.history.length || celebrate}>
            <IconUndo />
            <span>Undo</span>
          </button>
          <button className="tool" onClick={restart} disabled={celebrate || state.bridges.every((c) => c === 0)}>
            <IconRestart />
            <span>Restart</span>
          </button>
          <button className="tool hint-tool" onClick={askHint} disabled={celebrate}>
            <IconHint />
            <span>Hint</span>
          </button>
        </div>
      </footer>

      {showCard && (
        <div className="complete-layer">
          <div className="complete-card panel">
            <h2>{props.completeTitle}</h2>
            <p className="complete-stats">
              {puzzle.islands.length} islands linked · {moves.current} move{moves.current === 1 ? '' : 's'}
              {hintsUsed.current ? ` · ${hintsUsed.current} hint${hintsUsed.current > 1 ? 's' : ''}` : ' · no hints'}
            </p>
            {props.completeDetail && <p className="complete-detail">{props.completeDetail}</p>}
            {fact && (
              <aside className="fact">
                <span className="fact-topic">Did you know? · {fact.topic}</span>
                <p>{fact.text}</p>
              </aside>
            )}
            <div className="row-btns">
              <button className="btn ghost" onClick={props.onBack}>
                Menu
              </button>
              {props.next && (
                <button className="btn primary" onClick={props.next.onClick} autoFocus>
                  {props.next.label} <IconArrowRight />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
