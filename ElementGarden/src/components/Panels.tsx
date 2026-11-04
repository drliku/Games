import { useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS, isAchieved, type AchievementDef } from '../engine/achievements';
import { QUESTS, questPath, questProgress } from '../engine/quests';
import { ELEMENT_MAP } from '../data/elements';
import { exportSave, importSave, ImportError, type SaveData, type Settings } from '../engine/save';
import { Modal } from './Modal';
import { ElementChip } from './ElementChip';
import { Icon } from './Icon';

// ── Achievements ──

const GROUP_NAMES: Record<AchievementDef['group'], string> = {
  progress: 'Collection',
  milestone: 'Milestones',
  category: 'Fields of Study',
  play: 'Play Style',
};

export function AchievementsPanel({ save, onClose }: { save: SaveData; onClose(): void }) {
  const earned = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
  const groups = (Object.keys(GROUP_NAMES) as AchievementDef['group'][]).map((g) => ({
    g,
    list: ACHIEVEMENTS.filter((a) => a.group === g),
  }));
  return (
    <Modal title={<><Icon name="trophy" /> Achievements</>} onClose={onClose} wide>
      <div className="ach-summary">
        <strong>{earned}</strong> / {ACHIEVEMENTS.length} unlocked
        <div className="progress-bar lg">
          <span style={{ width: `${(earned / ACHIEVEMENTS.length) * 100}%` }} />
        </div>
      </div>
      {groups.map(({ g, list }) => (
        <section key={g} className="ach-group">
          <h4>{GROUP_NAMES[g]}</h4>
          <div className="ach-grid">
            {list.map((a) => {
              const [cur, goal] = a.progress(save);
              const done = !!save.achievements[a.id] || isAchieved(a, save);
              return (
                <div key={a.id} className={`ach ${done ? 'done' : ''}`}>
                  <span className="ach-emoji">{done ? a.emoji : '🔒'}</span>
                  <div className="ach-text">
                    <strong>{a.name}</strong>
                    <span>{a.description}</span>
                    {!done && goal > 1 && (
                      <div className="ach-progress">
                        <div className="progress-bar sm">
                          <span style={{ width: `${(cur / goal) * 100}%` }} />
                        </div>
                        <small>
                          {cur}/{goal}
                        </small>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </Modal>
  );
}

// ── Quests ──

export function QuestsPanel({
  save,
  onClose,
  onSetActive,
  onAddToCanvas,
}: {
  save: SaveData;
  onClose(): void;
  onSetActive(id: string | null): void;
  onAddToCanvas(id: string): void;
}) {
  const discovered = useMemo(() => new Set(save.discovered), [save.discovered]);
  const [open, setOpen] = useState<string | null>(save.activeQuest ?? null);
  return (
    <Modal title={<><Icon name="flag" /> Discovery Quests</>} onClose={onClose} wide>
      <p className="muted">
        Optional goals with a guided path. Steps reveal themselves as you progress — but you're always free to experiment your own way.
      </p>
      <div className="quest-list">
        {QUESTS.map((q) => {
          const prog = questProgress(q.id, discovered);
          const active = save.activeQuest === q.id;
          const el = ELEMENT_MAP[q.target];
          const isOpen = open === q.id;
          return (
            <div key={q.id} className={`quest ${prog.complete ? 'complete' : ''} ${active ? 'active' : ''}`}>
              <button className="quest-head" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen}>
                <span className="quest-emoji">{prog.complete || discovered.has(q.target) ? el.emoji : '❔'}</span>
                <span className="quest-text">
                  <strong>{q.title}</strong>
                  <span>
                    {prog.complete ? `Created ${el.name}` : `Create ${el.name}`} · {q.blurb}
                  </span>
                </span>
                <span className="quest-prog">
                  {prog.complete ? (
                    <Icon name="check" />
                  ) : (
                    <>
                      {prog.done}/{prog.total}
                    </>
                  )}
                </span>
              </button>
              {isOpen && (
                <div className="quest-body">
                  <ol className="quest-steps">
                    {questPath(q.id).map((s, i) => {
                      const done = discovered.has(s.result);
                      const revealed = done || i <= prog.nextStep;
                      return (
                        <li key={i} className={done ? 'done' : i === prog.nextStep ? 'next' : ''}>
                          <ElementChip id={s.a} known={revealed && discovered.has(s.a)} onClick={onAddToCanvas} />
                          <span className="op">+</span>
                          <ElementChip id={s.b} known={revealed && discovered.has(s.b)} onClick={onAddToCanvas} />
                          <span className="op">→</span>
                          <ElementChip id={s.result} known={done} />
                        </li>
                      );
                    })}
                  </ol>
                  {!prog.complete && (
                    <div className="quest-actions">
                      {active ? (
                        <button className="btn" onClick={() => onSetActive(null)}>
                          Stop tracking
                        </button>
                      ) : (
                        <button className="btn primary" onClick={() => onSetActive(q.id)}>
                          <Icon name="flag" size={16} /> Track this quest
                        </button>
                      )}
                      <span className="muted small">Tracked quests steer your hints.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

// ── Settings ──

export function SettingsPanel({
  save,
  onClose,
  onUpdate,
  onImport,
  onReset,
}: {
  save: SaveData;
  onClose(): void;
  onUpdate(p: Partial<Settings>): void;
  onImport(s: SaveData): void;
  onReset(): void;
}) {
  const s = save.settings;
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = async () => {
    const text = exportSave(save);
    setCode(text);
    try {
      await navigator.clipboard.writeText(text);
      setMsg({ ok: true, text: 'Save code copied to clipboard.' });
    } catch {
      setMsg({ ok: true, text: 'Save code generated below — copy it somewhere safe.' });
    }
  };

  const doImport = (text: string) => {
    try {
      const imported = importSave(text);
      onImport(imported);
      setMsg({ ok: true, text: `Imported! ${imported.discovered.length} elements restored.` });
      setCode('');
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ImportError ? e.message : 'Import failed.' });
    }
  };

  return (
    <Modal title={<><Icon name="gear" /> Settings</>} onClose={onClose}>
      <section className="settings">
        <Toggle label="Sound effects" checked={s.sound} onChange={(v) => onUpdate({ sound: v })} />
        <label className="setting-row">
          <span>Volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={s.volume}
            disabled={!s.sound}
            onChange={(e) => onUpdate({ volume: Number(e.target.value) })}
          />
        </label>
        <Toggle label="Reduce motion" hint="Fewer particles and softer animations." checked={s.reducedMotion} onChange={(v) => onUpdate({ reducedMotion: v })} />
        <Toggle label="Vibration (mobile)" checked={s.haptics} onChange={(v) => onUpdate({ haptics: v })} />
      </section>

      <section className="settings">
        <h4>Backup</h4>
        <p className="muted small">Progress saves automatically in this browser. Export a code to move it to another device.</p>
        <div className="btn-row">
          <button className="btn" onClick={doExport}>
            <Icon name="upload" size={16} /> Copy save code
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} /> Import file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.json,text/plain,application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) doImport(await f.text());
              e.target.value = '';
            }}
          />
        </div>
        <textarea
          className="code-box"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste a save code here to import…"
          rows={3}
        />
        <button className="btn primary" disabled={!code.trim()} onClick={() => doImport(code)}>
          Import code
        </button>
        {msg && <p className={`msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</p>}
      </section>

      <section className="settings danger">
        <h4>Reset progress</h4>
        {confirmReset ? (
          <div className="btn-row">
            <span className="small">This erases every discovery, achievement and quest. Sure?</span>
            <button
              className="btn danger"
              onClick={() => {
                onReset();
                setConfirmReset(false);
                setMsg({ ok: true, text: 'Progress reset. A fresh garden awaits.' });
              }}
            >
              Yes, reset
            </button>
            <button className="btn" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="btn danger" onClick={() => setConfirmReset(true)}>
            <Icon name="refresh" size={16} /> Reset all progress
          </button>
        )}
      </section>
    </Modal>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange(v: boolean): void }) {
  return (
    <label className="setting-row">
      <span>
        {label}
        {hint && <small className="muted"> {hint}</small>}
      </span>
      <button role="switch" aria-checked={checked} className={`switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
        <span />
      </button>
    </label>
  );
}
