import { Icon } from './Icon';
import type { Mode } from '../engine/game';
import { MAX_HINT_CHARGES, HINT_RECHARGE_MS } from '../engine/hints';

interface Props {
  discovered: number;
  total: number;
  achievements: number;
  achievementsTotal: number;
  mode: Mode;
  hintCharges: number;
  hintUpdatedAt: number;
  activeQuestTitle: string | null;
  onMode(mode: Mode): void;
  onHint(): void;
  onOpen(panel: 'encyclopedia' | 'achievements' | 'settings' | 'quests'): void;
  now: number;
}

export function TopBar(p: Props) {
  const pct = Math.round((p.discovered / p.total) * 100);
  const nextIn = p.hintCharges >= MAX_HINT_CHARGES ? 0 : Math.max(0, HINT_RECHARGE_MS - (p.now - p.hintUpdatedAt));
  const secs = Math.ceil(nextIn / 1000);
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden>
          🌱
        </span>
        <div className="brand-text">
          <h1>Element Garden</h1>
          <div className="progress" title={`${p.discovered} of ${p.total} discovered (${pct}%)`}>
            <div className="progress-bar">
              <span style={{ width: `${Math.max(2, pct)}%` }} />
            </div>
            <span className="progress-label">
              <strong>{p.discovered}</strong>/{p.total}
            </span>
          </div>
        </div>
      </div>

      <nav className="modes" aria-label="Game mode">
        <button className={`mode ${p.mode === 'classic' ? 'active' : ''}`} onClick={() => p.onMode('classic')}>
          <Icon name="leaf" size={16} /> <span>Garden</span>
        </button>
        <button className={`mode ${p.mode === 'daily' ? 'active' : ''}`} onClick={() => p.onMode('daily')}>
          <Icon name="calendar" size={16} /> <span>Daily</span>
        </button>
        <button className={`mode ${p.activeQuestTitle ? 'has-quest' : ''}`} onClick={() => p.onOpen('quests')}>
          <Icon name="flag" size={16} /> <span>Quests</span>
        </button>
      </nav>

      <div className="actions">
        <button
          className={`action hint-btn ${p.hintCharges ? '' : 'empty'}`}
          onClick={p.onHint}
          title={p.hintCharges ? `Get a hint (${p.hintCharges} left)` : `Next hint in ${secs}s`}
          aria-label="Hint"
        >
          <Icon name="bulb" />
          <span className="hint-dots" aria-hidden>
            {Array.from({ length: MAX_HINT_CHARGES }, (_, i) => (
              <i key={i} className={i < p.hintCharges ? 'on' : ''} />
            ))}
          </span>
          {p.hintCharges < MAX_HINT_CHARGES && <span className="hint-timer">{secs}s</span>}
        </button>
        <button className="action" onClick={() => p.onOpen('encyclopedia')} title="Encyclopedia" aria-label="Encyclopedia">
          <Icon name="book" />
        </button>
        <button className="action" onClick={() => p.onOpen('achievements')} title="Achievements" aria-label="Achievements">
          <Icon name="trophy" />
          <span className="badge">
            {p.achievements}/{p.achievementsTotal}
          </span>
        </button>
        <button className="action" onClick={() => p.onOpen('settings')} title="Settings" aria-label="Settings">
          <Icon name="gear" />
        </button>
      </div>
    </header>
  );
}
