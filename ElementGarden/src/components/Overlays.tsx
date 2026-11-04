import { useEffect } from 'react';
import { ELEMENT_MAP } from '../data/elements';
import { CATEGORY_MAP } from '../data/categories';
import type { Hint } from '../engine/hints';
import type { DailyState } from '../engine/save';
import { QUEST_MAP, questPath, questProgress } from '../engine/quests';
import { ElementChip } from './ElementChip';
import { Icon } from './Icon';

// ── New discovery celebration ──

export function DiscoveryToast({ id, count, total, onOpen, onDone }: { id: string; count: number; total: number; onOpen(): void; onDone(): void }) {
  const el = ELEMENT_MAP[id];
  const cat = CATEGORY_MAP[el.category];
  useEffect(() => {
    const t = window.setTimeout(onDone, 3600);
    return () => window.clearTimeout(t);
  }, [id, onDone]);
  return (
    <div className="discovery" style={{ ['--accent' as string]: cat.color }} role="status" aria-live="polite">
      <div className="discovery-card" onClick={onOpen}>
        <div className="rays" aria-hidden />
        <span className="discovery-label">
          <Icon name="sparkle" size={14} /> New Discovery!
        </span>
        <span className="discovery-emoji">{el.emoji}</span>
        <strong className="discovery-name">{el.name}</strong>
        <span className="cat-tag">
          {cat.emoji} {cat.name}
        </span>
        <p className="discovery-desc">{el.description}</p>
        <span className="discovery-foot">
          #{count} of {total} · tap to learn more
        </span>
      </div>
    </div>
  );
}

// ── Small toasts (achievements, quests) ──

export interface Toast {
  uid: string;
  emoji: string;
  title: string;
  text: string;
  kind: 'achievement' | 'quest' | 'info';
}

export function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss(uid: string): void }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.uid} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss(uid: string): void }) {
  useEffect(() => {
    const t = window.setTimeout(() => onDismiss(toast.uid), 4200);
    return () => window.clearTimeout(t);
  }, [toast.uid, onDismiss]);
  return (
    <button className={`toast ${toast.kind}`} onClick={() => onDismiss(toast.uid)}>
      <span className="toast-emoji">{toast.emoji}</span>
      <span className="toast-text">
        <small>{toast.kind === 'achievement' ? 'Achievement unlocked' : toast.kind === 'quest' ? 'Quest complete' : 'Note'}</small>
        <strong>{toast.title}</strong>
        <span>{toast.text}</span>
      </span>
    </button>
  );
}

// ── Hint panel ──

export function HintPanel({
  hint,
  emptyReason,
  onAdd,
  onClose,
}: {
  hint: Hint | null;
  emptyReason: string | null;
  onAdd(ids: string[]): void;
  onClose(): void;
}) {
  return (
    <div className="hint-panel" data-ui role="status">
      <span className="hint-icon">
        <Icon name="bulb" />
      </span>
      <div className="hint-content">
        {hint?.kind === 'pair' && (
          <>
            <small>Try combining</small>
            <div className="hint-row">
              <ElementChip id={hint.a} onClick={(id) => onAdd([id])} size="md" />
              <span className="op">+</span>
              <ElementChip id={hint.b} onClick={(id) => onAdd([id])} size="md" />
            </div>
          </>
        )}
        {hint?.kind === 'missing' && (
          <>
            <small>
              You can make <strong>{ELEMENT_MAP[hint.result].name}</strong> with
            </small>
            <div className="hint-row">
              <ElementChip id={hint.known} onClick={(id) => onAdd([id])} size="md" />
              <span className="op">+</span>
              <span className="el-chip md unknown">
                <span className="ec-emoji">❔</span>
                <span className="ec-name">one you already have</span>
              </span>
            </div>
          </>
        )}
        {!hint && <p>{emptyReason}</p>}
      </div>
      <div className="hint-actions">
        {hint?.kind === 'pair' && (
          <button className="btn small" onClick={() => onAdd([hint.a, hint.b])}>
            Add both
          </button>
        )}
        <button className="icon-btn" onClick={onClose} aria-label="Close hint">
          <Icon name="x" size={16} />
        </button>
      </div>
    </div>
  );
}

// ── Daily challenge banner ──

export function DailyBanner({ daily, onRestart, onExit }: { daily: DailyState; onRestart(): void; onExit(): void }) {
  const el = ELEMENT_MAP[daily.target];
  const left = Math.max(0, daily.limit - daily.combos);
  const pct = (daily.combos / daily.limit) * 100;
  return (
    <div className={`daily-banner ${daily.status}`} data-ui style={{ ['--accent' as string]: CATEGORY_MAP[el.category].color }}>
      <div className="daily-target">
        <span className="daily-emoji">{el.emoji}</span>
        <div>
          <small>Today's target · {daily.date}</small>
          <strong>Create {el.name}</strong>
        </div>
      </div>
      <div className="daily-meter">
        <div className="progress-bar sm">
          <span style={{ width: `${pct}%` }} />
        </div>
        <small>
          {daily.status === 'won' ? `Solved in ${daily.combos} · par ${daily.par}` : `${left} combinations left · par ${daily.par}`}
        </small>
      </div>
      <div className="daily-actions">
        <button className="icon-btn" onClick={onRestart} title="Restart today's challenge" aria-label="Restart">
          <Icon name="refresh" size={16} />
        </button>
        <button className="icon-btn" onClick={onExit} title="Back to garden" aria-label="Back to garden">
          <Icon name="x" size={16} />
        </button>
      </div>
    </div>
  );
}

export function DailyResult({ daily, onRestart, onExit, onClose }: { daily: DailyState; onRestart(): void; onExit(): void; onClose(): void }) {
  const el = ELEMENT_MAP[daily.target];
  const won = daily.status === 'won';
  const stars = won ? (daily.combos <= daily.par ? 3 : daily.combos <= daily.par + 2 ? 2 : 1) : 0;
  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal result ${won ? 'won' : 'lost'}`} role="dialog" aria-modal="true" style={{ ['--accent' as string]: CATEGORY_MAP[el.category].color }}>
        <span className="result-emoji">{won ? el.emoji : '🥀'}</span>
        <h2>{won ? 'Challenge complete!' : 'Out of combinations'}</h2>
        {won ? (
          <>
            <div className="stars" aria-label={`${stars} of 3 stars`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < stars ? 'on' : ''}>
                  ★
                </span>
              ))}
            </div>
            <p>
              You created <strong>{el.name}</strong> in {daily.combos} combinations (par {daily.par}).
            </p>
            <p className="muted small">A new target grows tomorrow.</p>
          </>
        ) : (
          <p>
            <strong>{el.name}</strong> is still out there. Give it another go — every attempt teaches you a new path.
          </p>
        )}
        <div className="btn-row center">
          {!won && (
            <button className="btn primary" onClick={onRestart}>
              <Icon name="refresh" size={16} /> Try again
            </button>
          )}
          <button className={`btn ${won ? 'primary' : ''}`} onClick={onExit}>
            Back to garden
          </button>
          <button className="btn" onClick={onClose}>
            Stay
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Active quest tracker ──

export function QuestTracker({ questId, discovered, onOpen, onAdd }: { questId: string; discovered: Set<string>; onOpen(): void; onAdd(id: string): void }) {
  const q = QUEST_MAP[questId];
  if (!q) return null;
  const prog = questProgress(questId, discovered);
  const step = prog.nextStep >= 0 ? questPath(questId)[prog.nextStep] : null;
  return (
    <div className="quest-tracker" data-ui>
      <button className="qt-head" onClick={onOpen}>
        <Icon name="flag" size={14} /> <strong>{q.title}</strong>
        <span className="muted small">
          {prog.done}/{prog.total}
        </span>
      </button>
      <div className="progress-bar sm">
        <span style={{ width: `${(prog.done / Math.max(1, prog.total)) * 100}%` }} />
      </div>
      {step && (
        <div className="qt-step">
          <small>Next:</small>
          <ElementChip id={step.a} onClick={onAdd} />
          <span className="op">+</span>
          <ElementChip id={step.b} onClick={onAdd} />
        </div>
      )}
    </div>
  );
}
