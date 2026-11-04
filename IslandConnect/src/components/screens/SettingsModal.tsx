import { useState } from 'react';
import type { Settings, ThemeChoice } from '../../game/storage';
import { Modal } from '../ui/Modal';

interface SettingsModalProps {
  settings: Settings;
  onChange: (s: Settings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

function Toggle({ label, hint, value, onChange }: { label: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="setting-row">
      <span>
        <span className="setting-label">{label}</span>
        <span className="setting-hint">{hint}</span>
      </span>
      <button type="button" role="switch" aria-checked={value} className={`switch ${value ? 'on' : ''}`} onClick={() => onChange(!value)}>
        <span className="knob" />
      </button>
    </label>
  );
}

export function SettingsModal({ settings, onChange, onResetProgress, onClose }: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  const themes: { v: ThemeChoice; label: string }[] = [
    { v: 'auto', label: 'Auto' },
    { v: 'light', label: 'Day' },
    { v: 'dark', label: 'Night' },
  ];

  return (
    <Modal title="Settings" onClose={onClose}>
      <Toggle label="Sound effects" hint="Soft taps, planks and chimes" value={settings.sfx} onChange={(v) => set('sfx', v)} />
      <Toggle label="Music" hint="Calm ambient waves and bells" value={settings.music} onChange={(v) => set('music', v)} />
      <Toggle label="Fun facts" hint="Occasional facts after a puzzle" value={settings.facts} onChange={(v) => set('facts', v)} />
      <div className="setting-row">
        <span>
          <span className="setting-label">Theme</span>
          <span className="setting-hint">Day, night or follow your device</span>
        </span>
        <div className="segmented" role="radiogroup" aria-label="Theme">
          {themes.map((t) => (
            <button key={t.v} role="radio" aria-checked={settings.theme === t.v} className={settings.theme === t.v ? 'active' : ''} onClick={() => set('theme', t.v)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="setting-danger">
        {confirmReset ? (
          <>
            <span>Erase all progress? This can't be undone.</span>
            <div className="row-btns">
              <button className="btn ghost small" onClick={() => setConfirmReset(false)}>
                Keep
              </button>
              <button
                className="btn danger small"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Erase
              </button>
            </div>
          </>
        ) : (
          <button className="btn ghost small" onClick={() => setConfirmReset(true)}>
            Reset progress
          </button>
        )}
      </div>
    </Modal>
  );
}
