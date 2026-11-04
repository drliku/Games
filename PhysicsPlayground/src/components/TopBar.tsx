import {
  Activity,
  Download,
  FilePlus2,
  FolderOpen,
  Grid3x3,
  Keyboard,
  Magnet,
  Redo2,
  Save,
  Settings2,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import type { ViewOptions } from '../types';
import { IconButton, Kbd, Toggle, cx } from './ui';
import { Popover } from './Popover';
import { exportCurrent, newBlank, pickAndImport, saveCurrent } from './fileActions';
import logoUrl from '../assets/brain-maze-logo.png';

const VIS: { key: keyof ViewOptions; label: string; color: string; tip: string }[] = [
  { key: 'velocity', label: 'Velocity arrows', color: '#16a34a', tip: 'Which way and how fast each object moves.' },
  { key: 'forces', label: 'Force arrows', color: '#f97316', tip: 'Orange: the net force (what changes motion). Cyan: pushes from fans and attractors.' },
  { key: 'gravity', label: 'Gravity', color: '#8b5cf6', tip: 'The gravity field, plus each object’s weight (m × g).' },
  { key: 'trails', label: 'Motion trails', color: '#ec4899', tip: 'The path each object traced recently.' },
  { key: 'centerOfMass', label: 'Centre of mass', color: '#0f172a', tip: 'The balance point. Gravity acts here.' },
  { key: 'speed', label: 'Speed labels', color: '#334155', tip: 'Speed in metres per second (50 px = 1 m).' },
];

const SHORTCUTS: [string, string][] = [
  ['Space', 'Play / pause'],
  ['R', 'Reset simulation'],
  ['Ctrl Z / Ctrl Y', 'Undo / redo'],
  ['Ctrl D', 'Duplicate'],
  ['Ctrl C / V', 'Copy / paste'],
  ['Del', 'Delete selection'],
  ['V H D E', 'Select, pan, draw, erase'],
  ['Shift', 'Multi-select, snap rotation'],
  ['Ctrl S', 'Save'],
  ['Esc', 'Back to select tool'],
];

export function TopBar() {
  const name = useStore((s) => s.name);
  const dirty = useStore((s) => s.dirty);
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const view = useStore((s) => s.view);
  const snap = useStore((s) => s.snap);
  const st = useStore.getState();
  const anyVis = VIS.some((v) => view[v.key]);

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 border-b-2 border-indigo-500 bg-white px-2 sm:px-3">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <img src={logoUrl} alt="The Brain Maze" className="h-7 w-auto shrink-0 sm:h-8" />
        <div className="hidden whitespace-nowrap font-display text-[13px] font-semibold uppercase leading-none tracking-[0.14em] text-slate-800 lg:block">
          Physics
          <br />
          <span className="text-indigo-500">Playground</span>
        </div>
        <div className="hidden h-5 w-px bg-slate-200 md:block" />
        <div className="relative min-w-0 max-w-[260px] flex-1">
          <input
            value={name}
            onChange={(e) => st.setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            aria-label="Experiment name"
            className="h-8 w-full truncate rounded-lg bg-transparent px-2 text-sm font-medium text-slate-600 outline-none transition-colors hover:bg-slate-100 focus:bg-slate-100 focus:text-slate-900"
          />
          {dirty && <span title="Unsaved changes" className="absolute -right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-amber-400" />}
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        <IconButton title="Undo (Ctrl+Z)" disabled={!canUndo} onClick={st.undo}>
          <Undo2 className="h-[18px] w-[18px]" />
        </IconButton>
        <IconButton title="Redo (Ctrl+Y)" disabled={!canRedo} onClick={st.redo}>
          <Redo2 className="h-[18px] w-[18px]" />
        </IconButton>
        <div className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
        <IconButton title="New blank canvas" className="hidden sm:inline-flex" onClick={newBlank}>
          <FilePlus2 className="h-[18px] w-[18px]" />
        </IconButton>
        <IconButton title="My creations & examples" onClick={() => st.setUi({ savesOpen: true })}>
          <FolderOpen className="h-[18px] w-[18px]" />
          <span className="hidden xl:inline">Open</span>
        </IconButton>

        <Popover
          align="right"
          className="w-72 p-3"
          trigger={(open, toggle) => (
            <IconButton title="Physics visualisation" active={open || anyVis} onClick={toggle}>
              <Activity className="h-[18px] w-[18px]" />
              <span className="hidden xl:inline">Visualise</span>
            </IconButton>
          )}
        >
          <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">See the physics</div>
          {VIS.map((v) => (
            <Toggle
              key={v.key}
              label={v.label}
              icon={<span className="h-2.5 w-2.5 rounded-full" style={{ background: v.color }} />}
              checked={view[v.key]}
              tip={v.tip}
              onChange={(c) => st.setView({ [v.key]: c })}
            />
          ))}
          <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-[11.5px] leading-snug text-slate-500">
            Arrows and labels appear while the simulation is running.
          </p>
        </Popover>

        <Popover
          align="right"
          className="w-72 p-3"
          trigger={(open, toggle) => (
            <IconButton title="Settings" active={open} onClick={toggle}>
              <Settings2 className="h-[18px] w-[18px]" />
            </IconButton>
          )}
        >
          {(close) => (
            <>
              <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Canvas</div>
              <Toggle label="Snap to grid" icon={<Magnet className="h-3.5 w-3.5" />} checked={snap} tip="Positions snap to the grid and rotations to 15° steps." onChange={st.setSnap} />
              <Toggle label="Show grid" icon={<Grid3x3 className="h-3.5 w-3.5" />} checked={view.grid} onChange={(grid) => st.setView({ grid })} />
              <div className="my-3 h-px bg-slate-100" />
              <div className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">File</div>
              {[
                { icon: FilePlus2, label: 'New blank canvas', run: newBlank },
                { icon: Download, label: 'Export as JSON', run: exportCurrent },
                { icon: Upload, label: 'Import JSON…', run: () => pickAndImport() },
              ].map((a) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => {
                    close();
                    a.run();
                  }}
                  className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50"
                >
                  <a.icon className="h-4 w-4 text-slate-400" />
                  {a.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  close();
                  st.clearCanvas();
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear canvas
              </button>
              <div className="my-3 h-px bg-slate-100" />
              <div className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Keyboard className="h-3.5 w-3.5" /> Shortcuts
              </div>
              <div className="space-y-1.5 px-1">
                {SHORTCUTS.map(([k, d]) => (
                  <div key={k} className="flex items-center justify-between text-[12px] text-slate-500">
                    <span>{d}</span>
                    <Kbd>{k}</Kbd>
                  </div>
                ))}
              </div>
            </>
          )}
        </Popover>

        <button
          type="button"
          onClick={() => saveCurrent()}
          title="Save to My creations (Ctrl+S)"
          className={cx(
            'ml-1 inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold shadow-soft transition-all active:scale-95',
            dirty ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
          )}
        >
          <Save className="h-4 w-4" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>
    </header>
  );
}
