import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon, LabIcon, Modal, Stars } from '../components/Bits';
import Confetti from '../components/Confetti';
import { AnyLevel, labOf, nextLevel } from '../levels';
import { starsFor } from '../core/storage';
import { audio } from '../core/audio';
import LightPuzzle from '../puzzles/light/LightPuzzle';
import MagnetPuzzle from '../puzzles/magnet/MagnetPuzzle';
import WaterPuzzle from '../puzzles/water/WaterPuzzle';
import CircuitPuzzle from '../puzzles/circuit/CircuitPuzzle';
import { BoardStatus, PuzzleProps } from '../core/types';

interface Props {
  level: AnyLevel;
  bestStars: number;
  onComplete: (id: string, stars: number, moves: number) => void;
  onExit: () => void;
  onGo: (id: string) => void;
  onSettings: () => void;
  canPlay: (id: string) => boolean;
}

function Board({ level, ...rest }: Omit<PuzzleProps<AnyLevel>, 'level'> & { level: AnyLevel }) {
  switch (level.lab) {
    case 'light': return <LightPuzzle level={level} {...rest} />;
    case 'magnet': return <MagnetPuzzle level={level} {...rest} />;
    case 'water': return <WaterPuzzle level={level} {...rest} />;
    case 'circuit': return <CircuitPuzzle level={level} {...rest} />;
  }
}

export default function GameScreen({ level, bestStars, onComplete, onExit, onGo, onSettings, canPlay }: Props) {
  const [moves, setMoves] = useState(0);
  const lastKey = useRef<string | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [hintToken, setHintToken] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [status, setStatus] = useState<BoardStatus | null>(null);
  const onStatus = useCallback((st: BoardStatus | null) => setStatus(st), []);
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null);
  const movesRef = useRef(0);
  const lab = labOf(level.lab);
  const next = nextLevel(level.id);
  const earned = starsFor(moves, level.par);

  // fresh state whenever the level changes
  useEffect(() => {
    setMoves(0); movesRef.current = 0; lastKey.current = undefined; setHintToken(0); setHintText(null);
    setSolved(false); setShowDone(false); setStatus(null); setAttempt((a) => a + 1);
  }, [level.id]);

  const onMove = useCallback((key?: string) => {
    if (key !== undefined && key === lastKey.current) return; // same object again: still one move
    lastKey.current = key;
    movesRef.current += 1;
    setMoves(movesRef.current);
  }, []);

  const onNotice = useCallback((msg: string) => setToast({ msg, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const levelRef = useRef(level); levelRef.current = level;
  const onSolved = useCallback(() => {
    setSolved(true);
    audio.play('success');
    const lv = levelRef.current;
    const stars = starsFor(movesRef.current, lv.par);
    onComplete(lv.id, stars, movesRef.current);
    window.setTimeout(() => {
      setShowDone(true);
      for (let i = 0; i < stars; i++) window.setTimeout(() => audio.play('star'), 450 + i * 280);
    }, 650);
  }, [onComplete]);

  const reset = () => {
    audio.play('click');
    setMoves(0); movesRef.current = 0; lastKey.current = undefined;
    setHintToken(0); setHintText(null); setSolved(false); setShowDone(false); setStatus(null);
    setAttempt((a) => a + 1);
  };
  const hint = () => {
    if (solved) return;
    audio.play('hint');
    setHintToken((h) => h + 1);
    setHintText(level.hint);
  };

  // keyboard shortcuts: R = reset, H = hint
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'r' || e.key === 'R') reset();
      if (e.key === 'h' || e.key === 'H') hint();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  return (
    <div className={`screen game lab-${level.lab}`}>
      <header className="topbar game-bar">
        <button className="btn btn-icon" onClick={onExit} aria-label="Back to level select" data-testid="exit"><Icon name="back" /></button>
        <div className="level-head">
          <span className="code">{lab.code} · {lab.name} · {level.index}/{lab.levels.length}</span>
          <h2>{level.title}</h2>
        </div>
        <div className="move-box" aria-live="polite">
          <span className="move-label">Moves</span>
          <span className="move-num num" data-testid="moves">{moves}</span>
          <span className="par">3★ in {level.par}</span>
        </div>
        <div className="bar-actions">
          <button className="btn" onClick={hint} disabled={solved} data-testid="hint"><Icon name="hint" /> <span className="lbl">Hint</span></button>
          <button className="btn" onClick={reset} data-testid="reset"><Icon name="reset" /> <span className="lbl">Reset</span></button>
          <button className="btn btn-icon" onClick={onSettings} aria-label="Settings"><Icon name="gear" /></button>
        </div>
      </header>

      <p className="objective"><LabIcon lab={level.lab} size={30} /> <span>{level.objective}</span></p>

      <div className={`board-wrap${solved ? ' solved' : ''}`}>
        <Board key={`${level.id}-${attempt}`} level={level} onMove={onMove} onSolved={onSolved} onNotice={onNotice} onStatus={onStatus} hintToken={hintToken} locked={solved} />
        {hintText && !solved && (
          <div className="hint-bubble" role="status"><Icon name="hint" size={18} /> {hintText}
            <button className="hint-close" onClick={() => setHintText(null)} aria-label="Hide hint"><Icon name="close" size={16} /></button>
          </div>
        )}
        {toast && <div className="toast" key={toast.id} role="status">{toast.msg}</div>}
        {solved && <div className="solved-flash" aria-hidden="true" />}
      </div>
      <p className={`board-status${status ? ` ${status.tone}` : ''}`} role="status" data-testid="status">{status?.text ?? '\u00a0'}</p>

      {showDone && (
        <Modal label="Experiment complete">
          <Confetti />
          <div className="done">
            <span className="code">{lab.code} · Experiment complete</span>
            <h2 className="done-title">{['Nice work!', 'Brilliant!', 'Eureka!'][earned - 1]}</h2>
            <Stars n={earned} size={48} animate />
            <p className="done-moves"><b className="num">{moves}</b> moves · three stars at <b className="num">{level.par}</b> or fewer{bestStars > earned ? <> · best <Stars n={bestStars} size={14} /></> : null}</p>
            <div className="fact">
              <span className="fact-label">Lab note</span>
              <p>{level.fact}</p>
            </div>
            <div className="done-actions">
              <button className="btn" onClick={reset} data-testid="replay"><Icon name="reset" /> Replay</button>
              <button className="btn" onClick={onExit}><Icon name="grid" /> Levels</button>
              {next && canPlay(next.id) ? (
                <button className="btn btn-primary" onClick={() => { audio.play('click'); onGo(next.id); }} data-testid="next" autoFocus>
                  Next level <Icon name="next" />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={onExit} data-testid="next" autoFocus>All experiments <Icon name="next" /></button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
