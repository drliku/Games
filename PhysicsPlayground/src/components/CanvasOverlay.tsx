import { useEffect, useState } from 'react';
import { Magnet, Maximize, Minus, Plus, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { zoomAt } from '../render/camera';
import { canvasHandle } from '../canvas/PlaygroundCanvas';
import { BASIC_TOOLS, sameTool, toolHint } from './tools';
import { fitView } from './fileActions';
import { SimControls } from './SimControls';
import { cx } from './ui';

function ZoomControls() {
  const zoom = useStore((s) => s.camera.zoom);
  const snap = useStore((s) => s.snap);
  const st = useStore.getState();
  const zoomBy = (f: number) => {
    const c = canvasHandle.canvas;
    if (!c) return;
    const w = c.clientWidth;
    const h = c.clientHeight;
    st.setCamera(zoomAt(st.camera, { x: w / 2, y: h / 2 }, st.camera.zoom * f, w, h));
  };
  const btn = 'flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95';
  return (
    <div className="pointer-events-auto flex items-center gap-0.5 rounded-2xl bg-white/95 p-1 shadow-soft ring-1 ring-slate-200/80 backdrop-blur">
      <button type="button" className={btn} title="Zoom out" onClick={() => zoomBy(1 / 1.25)}>
        <Minus className="h-4 w-4" />
      </button>
      <button type="button" className="h-9 w-12 rounded-xl text-xs font-semibold tabular-nums text-slate-500 hover:bg-slate-100" title="Reset zoom to 100%" onClick={() => zoomBy(1 / zoom)}>
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className={btn} title="Zoom in" onClick={() => zoomBy(1.25)}>
        <Plus className="h-4 w-4" />
      </button>
      <button type="button" className={btn} title="Fit everything in view" onClick={() => fitView()}>
        <Maximize className="h-4 w-4" />
      </button>
      <div className="mx-0.5 h-5 w-px bg-slate-200" />
      <button
        type="button"
        title={snap ? 'Grid snapping on' : 'Grid snapping off'}
        onClick={() => st.setSnap(!snap)}
        className={cx(btn, snap && 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100')}
      >
        <Magnet className="h-4 w-4" />
      </button>
    </div>
  );
}

function ToolHint() {
  const tool = useStore((s) => s.tool);
  const custom = useStore((s) => s.toolHint);
  const setTool = useStore((s) => s.setTool);
  const hint = custom ?? (tool.type === 'joint' && tool.kind === 'pulley' ? 'Tap the first object to tie the rope to' : toolHint(tool));
  if (!hint) return null;
  return (
    <div className="pp-pop pointer-events-auto flex max-w-[min(560px,calc(100vw-32px))] items-center gap-2 rounded-2xl bg-slate-800/95 py-2 pl-4 pr-2 text-[13px] font-medium text-white shadow-float backdrop-blur">
      <span className="leading-snug">{hint}</span>
      <button
        type="button"
        onClick={() => setTool({ type: 'select' })}
        title="Done (Esc)"
        className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-white/15 px-2 text-xs hover:bg-white/25"
      >
        <X className="h-3.5 w-3.5" /> Done
      </button>
    </div>
  );
}

function MobileTools() {
  const tool = useStore((s) => s.tool);
  const setTool = useStore((s) => s.setTool);
  const setUi = useStore((s) => s.setUi);
  return (
    <div className="pointer-events-auto flex flex-col gap-1 rounded-2xl bg-white/95 p-1 shadow-soft ring-1 ring-slate-200/80 backdrop-blur md:hidden">
      <button
        type="button"
        onClick={() => setUi({ libraryOpen: true })}
        title="Add objects"
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-soft active:scale-95"
      >
        <Plus className="h-5 w-5" />
      </button>
      {BASIC_TOOLS.map((t) => {
        const Icon = t.icon;
        const active = sameTool(tool, t.tool);
        return (
          <button
            key={t.label}
            type="button"
            title={t.label}
            onClick={() => setTool(t.tool)}
            className={cx('flex h-11 w-11 items-center justify-center rounded-xl active:scale-95', active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600')}
          >
            <Icon className="h-5 w-5" />
          </button>
        );
      })}
    </div>
  );
}

function EditChip() {
  const selection = useStore((s) => s.selection);
  const objects = useStore((s) => s.scene.objects);
  const setUi = useStore((s) => s.setUi);
  const n = selection.objects.length + selection.joints.length;
  if (!n) return null;
  const label =
    selection.objects.length === 1 ? objects.find((o) => o.id === selection.objects[0])?.name ?? 'object' : selection.objects.length > 1 ? `${selection.objects.length} objects` : 'connection';
  return (
    <button
      type="button"
      onClick={() => setUi({ propsOpen: true })}
      className="pp-pop pointer-events-auto flex h-10 items-center gap-2 rounded-2xl bg-white/95 px-3.5 text-[13px] font-semibold text-slate-700 shadow-float ring-1 ring-slate-200/80 lg:hidden"
    >
      <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
      Edit {label}
    </button>
  );
}

function EmptyState() {
  const count = useStore((s) => s.scene.objects.length);
  const mode = useStore((s) => s.mode);
  const tool = useStore((s) => s.tool);
  const setUi = useStore((s) => s.setUi);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    if (count > 1) setDismissed(false);
  }, [count]);
  if (count > 1 || mode !== 'build' || tool.type !== 'select' || dismissed) return null;
  return (
    <div className="pp-pop pointer-events-auto max-w-sm rounded-3xl bg-white/95 p-5 text-center shadow-float ring-1 ring-slate-200/80 backdrop-blur">
      <div className="mb-2 text-3xl">🧲 🎱 ⚙️</div>
      <div className="font-display text-lg font-semibold uppercase tracking-wide text-slate-800">An empty playground</div>
      <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
        Pick something from the library and tap the canvas, draw a ramp with the pencil — or start from a ready-made machine.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={() => setUi({ savesOpen: true })} className="h-9 rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-600">
          Try an example
        </button>
        <button type="button" onClick={() => setDismissed(true)} className="h-9 rounded-xl px-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">
          Start from scratch
        </button>
      </div>
    </div>
  );
}

export function CanvasOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute left-[76px] right-3 top-3 flex justify-start md:left-3 md:justify-center sm:right-[290px] md:right-[290px]">
        <ToolHint />
      </div>
      <div className="absolute left-3 top-3">
        <MobileTools />
      </div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <EmptyState />
      </div>
      <div className="absolute bottom-3 left-0 right-0 flex flex-col items-center gap-2 px-2 sm:bottom-4">
        <EditChip />
        <SimControls />
      </div>
      <div className="absolute right-3 top-3 hidden sm:block">
        <ZoomControls />
      </div>
    </div>
  );
}
