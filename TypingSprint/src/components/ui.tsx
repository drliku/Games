import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: { label: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-xl text-sub transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent active:translate-y-0 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface SegmentedProps<T extends string | number> {
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
  layoutId: string;
  size?: 'sm' | 'md';
}

/** A pill-style segmented control with a sliding highlight. */
export function Segmented<T extends string | number>({ value, options, onChange, layoutId, size = 'md' }: SegmentedProps<T>) {
  return (
    <div className="flex items-center gap-0.5" role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={`relative rounded-lg font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 font-brand text-base'
            } ${active ? 'text-accent' : 'text-sub hover:text-ink'}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-accent-soft"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  { variant?: 'primary' | 'ghost'; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
>(function Button({ variant = 'ghost', children, className = '', ...rest }, ref) {
  const styles =
    variant === 'primary'
      ? 'bg-accent text-on-accent shadow-lg shadow-accent/25 hover:bg-accent-2 hover:shadow-accent/40'
      : 'bg-surface-2 text-ink hover:bg-accent-soft hover:text-accent';
  return (
    <button
      ref={ref}
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-brand text-lg leading-none transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0 ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        checked ? 'bg-accent' : 'bg-surface-2 ring-1 ring-line'
      }`}
    >
      <motion.span
        className="absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 35 }}
      />
    </button>
  );
}
