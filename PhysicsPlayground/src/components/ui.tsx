import { useRef, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { useStore } from '../store/useStore';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

export function IconButton({
  children,
  onClick,
  title,
  active,
  disabled,
  className,
  variant = 'ghost',
}: {
  children: ReactNode;
  onClick?: () => void;
  title: string;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: 'ghost' | 'solid' | 'primary' | 'danger';
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-medium transition-all duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-35',
        variant === 'ghost' && (active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'),
        variant === 'solid' && 'bg-white text-slate-700 shadow-soft ring-1 ring-slate-200/70 hover:bg-slate-50',
        variant === 'primary' && 'bg-indigo-500 text-white shadow-soft hover:bg-indigo-600',
        variant === 'danger' && 'text-rose-600 hover:bg-rose-50',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="border-b border-slate-100 px-4 py-3.5 last:border-b-0">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-600">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

/** A slider whose drag is recorded as a single undo step. */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  tip,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number, transient: boolean) => void;
  format?: (v: number) => string;
  tip?: string;
  disabled?: boolean;
}) {
  const active = useRef(false);
  const begin = () => {
    if (!active.current) {
      active.current = true;
      useStore.getState().beginGesture();
    }
  };
  const end = () => {
    if (active.current) {
      active.current = false;
      useStore.getState().endGesture();
    }
  };
  return (
    <div className={cx('group mb-3 last:mb-0', disabled && 'opacity-40')}>
      <div className="mb-1 flex items-center justify-between text-[13px]">
        <span className="flex items-center gap-1 font-medium text-slate-600">
          {label}
          {tip && <Info className="h-3 w-3 text-slate-300 transition-colors group-hover:text-indigo-400" />}
        </span>
        <span className="tabular-nums text-slate-500">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        className="pp-range w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onPointerDown={begin}
        onKeyDown={begin}
        onPointerUp={end}
        onKeyUp={end}
        onBlur={end}
        onChange={(e) => {
          begin();
          onChange(Number(e.target.value), true);
        }}
      />
      {tip && (
        <p className="pointer-events-none mt-1 max-h-0 overflow-hidden text-[11.5px] leading-snug text-slate-500 opacity-0 transition-all duration-200 group-focus-within:max-h-16 group-focus-within:opacity-100 group-hover:max-h-16 group-hover:opacity-100">
          {tip}
        </p>
      )}
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  tip,
  icon,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  tip?: string;
  icon?: ReactNode;
}) {
  return (
    <label className="group mb-2.5 block cursor-pointer last:mb-0">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[13px] font-medium text-slate-600">
          {icon}
          {label}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={cx(
            'relative h-5 w-9 shrink-0 rounded-full transition-colors',
            checked ? 'bg-indigo-500' : 'bg-slate-200',
          )}
        >
          <span
            className={cx(
              'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all',
              checked ? 'left-[18px]' : 'left-0.5',
            )}
          />
        </button>
      </div>
      {tip && (
        <p className="mt-1 max-h-0 overflow-hidden text-[11.5px] leading-snug text-slate-500 opacity-0 transition-all duration-200 group-hover:max-h-16 group-hover:opacity-100">
          {tip}
        </p>
      )}
    </label>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
}: {
  options: { value: T; label: ReactNode; title?: string }[];
  value: T;
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}) {
  return (
    <div className="flex rounded-xl bg-slate-100 p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          title={o.title}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-[10px] font-medium transition-all',
            size === 'sm' ? 'h-7 px-2 text-xs' : 'h-8 px-2.5 text-[13px]',
            o.value === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-500">
      {children}
    </kbd>
  );
}
