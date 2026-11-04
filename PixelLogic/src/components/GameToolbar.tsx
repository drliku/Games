import { Hand, Lightbulb, Redo2, RotateCcw, Square, Undo2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Tool } from './PuzzleGrid';

interface Props {
  tool: Tool;
  onTool: (t: Tool) => void;
  canUndo: boolean;
  canRedo: boolean;
  disabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onReset: () => void;
  zoom?: { level: number; max: number; onIn: () => void; onOut: () => void };
}

export function GameToolbar(p: Props) {
  const zoomed = (p.zoom?.level ?? 1) > 1;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
      <div className="flex rounded-2xl border border-line bg-panel p-1" role="radiogroup" aria-label="Tool">
        <ToolButton active={p.tool === 'fill'} onClick={() => p.onTool('fill')} label="Fill" icon={<Square className="h-[18px] w-[18px] fill-current" />} />
        <ToolButton active={p.tool === 'cross'} onClick={() => p.onTool('cross')} label="X" icon={<X className="h-5 w-5" strokeWidth={2.6} />} />
        {zoomed && <ToolButton active={p.tool === 'pan'} onClick={() => p.onTool('pan')} label="Move" icon={<Hand className="h-[18px] w-[18px]" />} />}
      </div>
      <div className="flex items-center gap-1 rounded-2xl border border-line bg-panel p-1">
        <IconButton label="Undo (Z)" onClick={p.onUndo} disabled={!p.canUndo || p.disabled}>
          <Undo2 className="h-5 w-5" />
        </IconButton>
        <IconButton label="Redo (Y)" onClick={p.onRedo} disabled={!p.canRedo || p.disabled}>
          <Redo2 className="h-5 w-5" />
        </IconButton>
        <IconButton label="Hint (H)" onClick={p.onHint} disabled={p.disabled}>
          <Lightbulb className="h-5 w-5" />
        </IconButton>
        <IconButton label="Reset (R)" onClick={p.onReset} disabled={p.disabled}>
          <RotateCcw className="h-5 w-5" />
        </IconButton>
        {p.zoom && (
          <>
            <span className="mx-0.5 h-6 w-px bg-line" />
            <IconButton label="Zoom out" onClick={p.zoom.onOut} disabled={p.zoom.level <= 1}>
              <ZoomOut className="h-5 w-5" />
            </IconButton>
            <IconButton label="Zoom in" onClick={p.zoom.onIn} disabled={p.zoom.level >= p.zoom.max}>
              <ZoomIn className="h-5 w-5" />
            </IconButton>
          </>
        )}
      </div>
    </div>
  );
}

function ToolButton({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: ReactNode }) {
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex h-11 min-w-[64px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-all ${
        active ? 'bg-gradient-to-br from-accent to-accent-2 text-white shadow-md shadow-accent/25' : 'text-muted hover:bg-panel-2 hover:text-ink'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-panel-2 hover:text-ink disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted"
    >
      {children}
    </button>
  );
}
