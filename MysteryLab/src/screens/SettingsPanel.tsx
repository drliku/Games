import { useState } from 'react';
import { Icon, Modal, Toggle } from '../components/Bits';
import { Settings } from '../core/storage';
import { audio } from '../core/audio';

interface Props { settings: Settings; onChange: (s: Settings) => void; onResetProgress: () => void; onClose: () => void }

export default function SettingsPanel({ settings, onChange, onResetProgress, onClose }: Props) {
  const [confirming, setConfirming] = useState(false);
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  return (
    <Modal label="Settings" onClose={onClose}>
      <div className="settings">
        <div className="modal-head">
          <h2>Settings</h2>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close settings" data-testid="close-settings"><Icon name="close" /></button>
        </div>
        <Toggle id="set-music" label="Music" checked={settings.music} onChange={(v) => set({ music: v })} />
        <Toggle id="set-sfx" label="Sound effects" checked={settings.sfx} onChange={(v) => { set({ sfx: v }); if (v) window.setTimeout(() => audio.play('tap'), 30); }} />
        <label className="slider" htmlFor="set-volume">
          <span>Volume</span>
          <input id="set-volume" type="range" min="0" max="1" step="0.05" value={settings.volume}
            onChange={(e) => set({ volume: Number(e.target.value) })} onPointerUp={() => audio.play('tap')} />
        </label>
        <div className="danger-zone">
          {!confirming ? (
            <button className="btn btn-ghost" onClick={() => setConfirming(true)}>Reset all progress</button>
          ) : (
            <div className="confirm">
              <span>Erase every star and lock the levels again?</span>
              <div className="confirm-row">
                <button className="btn" onClick={() => setConfirming(false)}>Keep progress</button>
                <button className="btn btn-danger" onClick={() => { onResetProgress(); setConfirming(false); }}>Erase</button>
              </div>
            </div>
          )}
        </div>
        <p className="settings-foot">Progress saves automatically in this browser. Shortcuts: H for a hint, R to reset.</p>
      </div>
    </Modal>
  );
}
