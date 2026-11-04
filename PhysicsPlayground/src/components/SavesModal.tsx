import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, FilePlus2, Pencil, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { deleteSave, duplicateSave, listSaves, renameSave, type SaveEntry } from '../storage/saves';
import { EXAMPLES } from '../examples';
import { renderThumbnail } from '../render/thumbnail';
import { askConfirm, confirmDiscard, newBlank, openExport, openScene, pickAndImport } from './fileActions';
import { cx } from './ui';

function timeAgo(t: number) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(t).toLocaleDateString();
}

function SaveCard({ entry, onChanged, onOpen }: { entry: SaveEntry; onChanged: () => void; onOpen: () => void }) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(entry.name);
  const currentId = useStore((s) => s.saveId);
  const thumb = entry.thumb || renderThumbnail(entry.scene);
  const commitRename = () => {
    setRenaming(false);
    if (name.trim() && name !== entry.name) {
      renameSave(entry.id, name.trim());
      if (currentId === entry.id) useStore.getState().markSaved(entry.id, name.trim());
      onChanged();
    }
  };
  return (
    <div className="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-shadow hover:shadow-float">
      <button type="button" onClick={onOpen} className="block w-full">
        <img src={thumb} alt="" className="aspect-[16/10] w-full bg-slate-50 object-cover" />
      </button>
      <div className="p-3">
        {renaming ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => e.key === 'Enter' && commitRename()}
            className="w-full rounded-md bg-slate-50 px-1.5 py-0.5 text-sm font-semibold text-slate-800 outline-none ring-1 ring-indigo-300"
          />
        ) : (
          <div className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-800">
            {entry.name}
            {currentId === entry.id && <span className="rounded-full bg-indigo-50 px-1.5 text-[10px] font-semibold text-indigo-600">open</span>}
          </div>
        )}
        <div className="mt-0.5 text-xs text-slate-400">
          {entry.scene.objects.length} objects · {timeAgo(entry.updatedAt)}
        </div>
        <div className="mt-2.5 flex items-center gap-1">
          <button type="button" onClick={onOpen} className="h-8 flex-1 rounded-lg bg-indigo-500 text-xs font-semibold text-white hover:bg-indigo-600">
            Open
          </button>
          {[
            { icon: Pencil, title: 'Rename', run: () => setRenaming(true) },
            {
              icon: Copy,
              title: 'Duplicate',
              run: () => {
                duplicateSave(entry.id);
                onChanged();
              },
            },
            { icon: Download, title: 'Export JSON', run: () => openExport(entry.name, entry.scene) },
            {
              icon: Trash2,
              title: 'Delete',
              run: async () => {
                if (await askConfirm(`Delete “${entry.name}”? This cannot be undone.`, 'Delete', true)) {
                  deleteSave(entry.id);
                  onChanged();
                }
              },
            },
          ].map((a) => (
            <button
              key={a.title}
              type="button"
              title={a.title}
              aria-label={a.title}
              onClick={a.run}
              className={cx(
                'flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100',
                a.title === 'Delete' && 'hover:bg-rose-50 hover:text-rose-600',
              )}
            >
              <a.icon className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SavesModal() {
  const open = useStore((s) => s.savesOpen);
  const setUi = useStore((s) => s.setUi);
  const [tab, setTab] = useState<'mine' | 'examples'>('mine');
  const [version, setVersion] = useState(0);
  const saves = useMemo(() => (open ? listSaves() : []), [open, version]);

  useEffect(() => {
    if (open && saves.length === 0) setTab('examples');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setUi({ savesOpen: false });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setUi]);

  const exampleScenes = useMemo(() => (open && tab === 'examples' ? EXAMPLES.map((e) => ({ ...e, scene: e.build() })) : []), [open, tab]);

  if (!open) return null;
  const close = () => setUi({ savesOpen: false });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 backdrop-blur-[2px] sm:items-center sm:p-6" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="pp-pop flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-float sm:rounded-3xl">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200/70 bg-white px-5 py-4">
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-slate-800">Creations</h2>
          <div className="flex rounded-xl bg-slate-100 p-0.5">
            {(['mine', 'examples'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cx(
                  'h-8 rounded-[10px] px-3 text-[13px] font-medium',
                  tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
                )}
              >
                {t === 'mine' ? `My creations${saves.length ? ` (${saves.length})` : ''}` : 'Examples'}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                close();
                newBlank();
              }}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <FilePlus2 className="h-4 w-4" /> <span className="hidden sm:inline">Blank canvas</span>
            </button>
            <button
              type="button"
              onClick={() => pickAndImport(close)}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <Upload className="h-4 w-4" /> <span className="hidden sm:inline">Import JSON</span>
            </button>
            <button type="button" onClick={close} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'mine' ? (
            saves.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-3 text-4xl">🧪</div>
                <div className="font-semibold text-slate-700">No saved creations yet</div>
                <p className="mt-1 max-w-sm text-sm text-slate-500">Build something and press Save — it is stored right here in your browser. Or start from an example.</p>
                <button type="button" onClick={() => setTab('examples')} className="mt-4 h-9 rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-600">
                  Browse examples
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {saves.map((e) => (
                  <SaveCard
                    key={e.id}
                    entry={e}
                    onChanged={() => setVersion((v) => v + 1)}
                    onOpen={async () => {
                      if (!(await confirmDiscard())) return;
                      openScene(e.scene, e.name, e.id);
                      close();
                    }}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {exampleScenes.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={async () => {
                    if (!(await confirmDiscard())) return;
                    openScene(ex.build(), ex.name, null);
                    close();
                  }}
                  className="overflow-hidden rounded-2xl bg-white text-left ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-float"
                >
                  <img src={renderThumbnail(ex.scene)} alt="" className="aspect-[16/10] w-full bg-slate-50 object-cover" />
                  <div className="p-3">
                    <div className="text-sm font-semibold text-slate-800">{ex.name}</div>
                    <div className="mt-0.5 text-xs leading-snug text-slate-500">{ex.description}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
