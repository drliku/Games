import { Moon, Sun, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useSave } from '../hooks/useLocalStorage';
import { useTheme } from '../hooks/useTheme';
import { emptySave } from '../utils/storage';
import { ConfirmDialog, Dialog } from './Dialog';

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [theme, setTheme] = useTheme();
  const [save, update] = useSave();
  const [confirm, setConfirm] = useState(false);
  const solved = Object.keys(save.completed).length;

  return (
    <>
      <Dialog open={open && !confirm} onClose={onClose} label="Settings">
        <h2 className="font-display text-lg font-semibold text-ink">Settings</h2>

        <div className="mt-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">Theme</div>
          <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Theme">
            {(['dark', 'light'] as const).map((t) => (
              <button
                key={t}
                role="radio"
                aria-checked={theme === t}
                onClick={() => setTheme(t)}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold capitalize transition-colors ${
                  theme === t ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:bg-panel-2'
                }`}
              >
                {t === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-faint">Progress</div>
          <p className="mt-2 text-sm text-muted">
            {solved} puzzle{solved === 1 ? '' : 's'} solved. Progress is saved in this browser only.
          </p>
          <button
            onClick={() => setConfirm(true)}
            className="mt-3 flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium text-rose-500 hover:bg-rose-500/10"
          >
            <Trash2 className="h-4 w-4" /> Reset all progress
          </button>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="rounded-xl bg-panel-2 px-5 py-2.5 text-sm font-semibold text-ink hover:brightness-110">
            Done
          </button>
        </div>
      </Dialog>
      <ConfirmDialog
        open={confirm}
        title="Reset all progress?"
        message="This clears every solved puzzle and all unfinished grids. Your theme choice is kept."
        confirmLabel="Reset everything"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          update((s) => ({ ...emptySave(), theme: s.theme }));
          setConfirm(false);
        }}
      />
    </>
  );
}
