import { useState } from 'react';
import { Check } from 'lucide-react';
import Modal from './Modal';
import { resetAllProgress, useSettings } from '../hooks/usePuzzleProgress';
import type { ThemeId } from '../utils/storage';

const THEMES: { id: ThemeId; name: string; from: string; to: string }[] = [
  { id: 'brain', name: 'Brain Maze', from: '#f37064', to: '#f68b74' },
  { id: 'indigo', name: 'Indigo', from: '#60a5fa', to: '#a78bfa' },
  { id: 'ocean', name: 'Ocean', from: '#38bdf8', to: '#2dd4bf' },
  { id: 'aurora', name: 'Aurora', from: '#c084fc', to: '#f472b6' },
];

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white/[0.04] px-4 py-3">
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-slate-400">{hint}</span>
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden="true"
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-[var(--a1)] ${checked ? 'accent-grad' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </span>
    </label>
  );
}

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [settings, update] = useSettings();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal open={open} onClose={() => { setConfirmReset(false); onClose(); }} title="Settings">
      <div className="space-y-3">
        <Toggle
          label="Sound effects"
          hint="Soft tones for letters and words"
          checked={settings.sound}
          onChange={(sound) => update({ sound })}
        />
        <Toggle
          label="Word definitions"
          hint="Show the meaning of each word you find"
          checked={settings.definitions}
          onChange={(definitions) => update({ definitions })}
        />
        <fieldset className="rounded-2xl bg-white/[0.04] px-4 py-3">
          <legend className="sr-only">Theme</legend>
          <span className="mb-3 block font-semibold" aria-hidden="true">Theme</span>
          <div className="grid grid-cols-4 gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => update({ theme: t.id, themeChosen: true })}
                aria-pressed={settings.theme === t.id}
                aria-label={`${t.name} theme`}
                className={`flex flex-col items-center gap-2 rounded-xl border p-2 text-center text-xs leading-tight transition ${settings.theme === t.id ? 'border-white/40 bg-white/10' : 'border-white/5 hover:bg-white/5'}`}
              >
                <span
                  className="grid size-9 place-items-center rounded-full"
                  style={{ backgroundImage: `linear-gradient(135deg, ${t.from}, ${t.to})` }}
                >
                  {settings.theme === t.id && <Check size={18} className={t.id === 'brain' ? 'text-brand-navy' : 'text-white'} />}
                </span>
                {t.name}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="pt-2">
          {confirmReset ? (
            <div className="flex items-center gap-2 rounded-2xl bg-rose-500/10 p-3 text-sm">
              <span className="flex-1 text-rose-200">Erase all saved progress?</span>
              <button className="rounded-xl px-3 py-2 text-slate-300 hover:bg-white/10" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                className="rounded-xl bg-rose-500 px-3 py-2 font-semibold text-white hover:bg-rose-400"
                onClick={() => { resetAllProgress(); setConfirmReset(false); }}
              >
                Erase
              </button>
            </div>
          ) : (
            <button
              className="w-full rounded-2xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
              onClick={() => setConfirmReset(true)}
            >
              Reset all progress
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
