import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from './store/useStore';
import { PlaygroundCanvas } from './canvas/PlaygroundCanvas';
import { TopBar } from './components/TopBar';
import { LibraryPanel } from './components/LibraryPanel';
import { PropertiesPanel } from './components/PropertiesPanel';
import { CanvasOverlay } from './components/CanvasOverlay';
import { SavesModal } from './components/SavesModal';
import { useKeyboard } from './hooks/useKeyboard';
import { loadWorkspace, saveWorkspace } from './storage/saves';
import { cx } from './components/ui';
import { fitView } from './components/fileActions';
import { Dialogs } from './components/Dialogs';

function Toast() {
  const toast = useStore((s) => s.toast);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  if (!toast || !visible) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4">
      <div key={toast.id} className="pp-pop rounded-2xl bg-slate-900/90 px-4 py-2.5 text-[13px] font-medium text-white shadow-float backdrop-blur">
        {toast.text}
      </div>
    </div>
  );
}

/** Bottom sheet (mobile) / side drawer (tablet). */
function Sheet({ open, onClose, title, side, children }: { open: boolean; onClose: () => void; title: string; side: 'left' | 'right'; children: React.ReactNode }) {
  return (
    <>
      <div
        className={cx('fixed inset-0 z-40 bg-slate-900/20 transition-opacity', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onClose}
      />
      <aside
        className={cx(
          'fixed z-50 flex flex-col bg-white shadow-float transition-transform duration-300 ease-out',
          // phones: bottom sheet
          'inset-x-0 bottom-0 max-h-[78vh] rounded-t-3xl',
          open ? 'translate-y-0' : 'translate-y-full',
          // tablets: side drawer
          'md:inset-x-auto md:bottom-0 md:top-14 md:max-h-none md:w-[320px] md:rounded-none md:translate-y-0',
          side === 'right' ? 'md:right-0' : 'md:left-0',
          !open && (side === 'right' ? 'md:translate-x-full' : 'md:-translate-x-full'),
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
          <div className="mx-auto h-1 w-10 rounded-full bg-slate-200 md:hidden" />
        </div>
        <div className="flex items-center justify-between px-4 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</span>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="pp-scroll flex-1 overflow-y-auto">{children}</div>
      </aside>
    </>
  );
}

export default function App() {
  useKeyboard();
  const libraryOpen = useStore((s) => s.libraryOpen);
  const propsOpen = useStore((s) => s.propsOpen);
  const setUi = useStore((s) => s.setUi);
  const hasSelection = useStore((s) => s.selection.objects.length + s.selection.joints.length > 0);
  const [isLg, setIsLg] = useState(() => window.matchMedia('(min-width: 1024px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setIsLg(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Restore the last workspace and autosave changes.
  useEffect(() => {
    const ws = loadWorkspace();
    const st = useStore.getState();
    st.setCamera({ x: 0, y: 150, zoom: window.innerWidth < 700 ? 0.55 : 1 });
    if (ws) {
      st.loadScene(ws.scene, ws.name, ws.saveId);
      if (ws.scene.objects.length > 1) fitView(ws.scene);
    }
    let timer = 0;
    const unsub = useStore.subscribe((s, prev) => {
      if (s.scene === prev.scene && s.name === prev.name && s.saveId === prev.saveId) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const cur = useStore.getState();
        saveWorkspace({ scene: cur.scene, name: cur.name, saveId: cur.saveId });
      }, 500);
    });
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  // Close the properties drawer when nothing is selected.
  useEffect(() => {
    if (!hasSelection && propsOpen) setUi({ propsOpen: false });
  }, [hasSelection, propsOpen, setUi]);

  return (
    <div className="flex h-full flex-col bg-[#FCF8F7] text-slate-800">
      <TopBar />
      <div className="relative flex min-h-0 flex-1">
        <aside className="pp-scroll hidden w-[244px] shrink-0 overflow-y-auto border-r border-slate-200/70 bg-white md:block">
          <LibraryPanel />
        </aside>
        <main className="relative min-w-0 flex-1 overflow-hidden">
          <PlaygroundCanvas />
          <CanvasOverlay />
        </main>
        <aside className="pp-scroll hidden w-[300px] shrink-0 overflow-y-auto border-l border-slate-200/70 bg-white lg:block">
          <PropertiesPanel />
        </aside>
      </div>

      <div className="md:hidden">
        <Sheet open={libraryOpen} onClose={() => setUi({ libraryOpen: false })} title="Add & connect" side="left">
          <LibraryPanel onPicked={() => setUi({ libraryOpen: false })} />
        </Sheet>
      </div>
      {!isLg && (
        <Sheet open={propsOpen} onClose={() => setUi({ propsOpen: false })} title="Properties" side="right">
          <PropertiesPanel />
        </Sheet>
      )}

      <SavesModal />
      <Dialogs />
      <Toast />
    </div>
  );
}
