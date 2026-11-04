import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ACHIEVEMENTS } from '../achievements';
import { LEVELS } from '../engine/levels';
import type { Progress, Settings } from '../progress';
import { IconClose, IconLock, IconTrophy } from './Icons';

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <IconClose />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle-row">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle" aria-hidden="true" />
    </label>
  );
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
  onReplayTutorial,
  onResetProgress,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
  onReplayTutorial: () => void;
  onResetProgress: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  return (
    <Modal title="Settings" onClose={onClose}>
      <Toggle label="Sound effects" checked={settings.sound} onChange={(v) => set({ sound: v })} />
      <Toggle label="Ambient music" hint="Soft generated pads" checked={settings.music} onChange={(v) => set({ music: v })} />
      <Toggle
        label="Light theme"
        checked={settings.theme === 'light'}
        onChange={(v) => set({ theme: v ? 'light' : 'dark' })}
      />
      <Toggle
        label="Reduce motion"
        hint="Calmer animations, no flowing current"
        checked={settings.reducedMotion}
        onChange={(v) => set({ reducedMotion: v })}
      />
      <div className="keys">
        <h3>Keyboard</h3>
        <dl>
          <dt>Arrows</dt>
          <dd>Move between tiles</dd>
          <dt>Enter / Space</dt>
          <dd>Rotate clockwise or flip a switch</dd>
          <dt>Q · Shift+Enter</dt>
          <dd>Rotate counter-clockwise (or right-click)</dd>
          <dt>Z · R · H</dt>
          <dd>Undo · Reset · Hint</dd>
          <dt>N · Esc</dt>
          <dd>Next puzzle · Back</dd>
        </dl>
      </div>
      <div className="modal-actions">
        <button className="btn ghost" onClick={onReplayTutorial}>
          Replay tutorial
        </button>
        <button
          className={`btn ${confirm ? 'danger' : 'ghost'}`}
          onClick={() => (confirm ? onResetProgress() : setConfirm(true))}
        >
          {confirm ? 'Tap again to erase' : 'Reset progress'}
        </button>
      </div>
    </Modal>
  );
}

export function AchievementsModal({ progress, onClose }: { progress: Progress; onClose: () => void }) {
  const count = ACHIEVEMENTS.filter((a) => progress.achievements[a.id]).length;
  return (
    <Modal title={`Awards · ${count}/${ACHIEVEMENTS.length}`} onClose={onClose}>
      <ul className="awards">
        {ACHIEVEMENTS.map((a) => {
          const got = !!progress.achievements[a.id];
          return (
            <li key={a.id} className={got ? 'got' : ''}>
              <span className="award-icon">{got ? <IconTrophy /> : <IconLock />}</span>
              <span>
                <b>{a.title}</b>
                <small>{a.description}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

const CONCEPTS = [
  { title: 'Closed circuit', text: 'A complete loop from the battery’s + terminal, through the bulbs, back to −. Only then does current flow.' },
  { title: 'Open circuit', text: 'Any gap breaks the loop. Wires connected on one side only lead nowhere.' },
  { title: 'Series', text: 'Bulbs one after another on a single path share the battery’s voltage, so each glows dimmer.' },
  { title: 'Parallel', text: 'Bulbs on separate branches each get the full voltage and work independently.' },
  { title: 'Switches', text: 'A switch is a gap you can close. Open switches stop current on their path.' },
  { title: 'Short circuit', text: 'A wire straight from + to − (or across a bulb) gives current an easy path that skips the bulbs.' },
];

export function LearnModal({ progress, onClose }: { progress: Progress; onClose: () => void }) {
  const facts = LEVELS.filter((l) => l.fact && progress.levels[l.number]);
  return (
    <Modal title="Learn" onClose={onClose}>
      <div className="concepts">
        {CONCEPTS.map((c) => (
          <div key={c.title} className="concept">
            <b>{c.title}</b>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
      <h3>How the game simplifies electricity</h3>
      <p className="small">
        Every bulb is an identical resistor, wires and closed switches have no resistance, and the battery is ideal. A
        bulb’s brightness shows the voltage across it. When a short circuit happens, an imaginary protective cut-out
        trips and nothing lights. In real life a short makes wires hot and can damage a battery — never connect a real
        battery’s terminals directly.
      </p>
      <h3>Your notes ({facts.length})</h3>
      {facts.length ? (
        <ul className="notes">
          {facts.map((l) => (
            <li key={l.number}>
              <span>{l.number}</span>
              {l.fact}
            </li>
          ))}
        </ul>
      ) : (
        <p className="small">Complete Journey levels to collect notes here.</p>
      )}
    </Modal>
  );
}
