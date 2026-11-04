import { useRef, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { exportJSON } from '../storage/saves';
import { parseScene } from '../scene';
import { cx } from './ui';

/** Embedded pages (e.g. a shared Claude Artifact) cannot start downloads, so only offer copying there. */
const canDownload = (() => {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
})();

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/35 backdrop-blur-[2px] sm:items-center sm:p-6"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      {children}
    </div>
  );
}

function ConfirmDialogView() {
  const dlg = useStore((s) => s.confirmDialog);
  if (!dlg) return null;
  const done = (ok: boolean) => {
    useStore.setState({ confirmDialog: null });
    dlg.resolve(ok);
  };
  return (
    <Backdrop onClose={() => done(false)}>
      <div className="pp-pop w-full max-w-sm rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl">
        <p className="text-[15px] leading-snug text-slate-700">{dlg.message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => done(false)}
            className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => done(true)}
            className={cx(
              'h-10 rounded-xl px-4 text-sm font-semibold text-white shadow-soft',
              dlg.danger ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-800 hover:bg-slate-900',
            )}
          >
            {dlg.confirmLabel}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

function ExportDialogView() {
  const dlg = useStore((s) => s.exportDialog);
  const [copied, setCopied] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  if (!dlg) return null;
  const close = () => {
    setCopied(false);
    useStore.setState({ exportDialog: null });
  };
  const copy = () => {
    const select = () => {
      area.current?.focus();
      area.current?.select();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(dlg.json).then(
        () => setCopied(true),
        () => select(),
      );
    } else select();
  };
  const download = () => {
    const scene = parseScene(JSON.parse(dlg.json).scene);
    if (scene) exportJSON(dlg.name, scene);
  };
  return (
    <Backdrop onClose={close}>
      <div className="pp-pop flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 shadow-float sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-slate-800">Export “{dlg.name}”</h2>
          <button type="button" onClick={close} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-3 text-[13px] leading-snug text-slate-500">
          Copy this JSON and keep it anywhere. To load it later, save it as a <b>.json</b> file and choose <b>Import JSON</b>.
        </p>
        <textarea
          id="pp-export-json"
          ref={area}
          readOnly
          value={dlg.json}
          className="min-h-[180px] flex-1 resize-none rounded-xl bg-slate-50 p-3 font-mono text-[11.5px] leading-relaxed text-slate-600 outline-none ring-1 ring-slate-200 focus:ring-indigo-300"
        />
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {canDownload && (
          <button
            type="button"
            onClick={download}
            className="flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Download file
          </button>
          )}
          <button
            type="button"
            onClick={copy}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white shadow-soft hover:bg-indigo-600"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

export function Dialogs() {
  return (
    <>
      <ConfirmDialogView />
      <ExportDialogView />
    </>
  );
}
