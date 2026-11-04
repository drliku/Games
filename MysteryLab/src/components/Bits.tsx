import { ReactNode, useEffect } from 'react';
import { LabId } from '../core/types';

/** The Brain Maze mark: a brain whose folds are a maze. Swap this for the official logo file when deploying. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <span className="brand">
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="brand-icon">
        <path d="M24 7c-3-3-9-3-11 1-4 0-7 4-6 8-3 2-4 7-1 10-1 4 2 8 6 8 1 4 6 6 9 4 1 1 2 2 3 2V7z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M24 7c3-3 9-3 11 1 4 0 7 4 6 8 3 2 4 7 1 10 1 4-2 8-6 8-1 4-6 6-9 4-1 1-2 2-3 2V7z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M24 12v28M17 14h-4v6h6v6h-7M31 14h4v6h-6v6h7v6h-5M17 32h-3" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="brand-text">The Brain Maze</span>
    </span>
  );
}

export function Stars({ n, size = 22, animate = false }: { n: number; size?: number; animate?: boolean }) {
  return (
    <span className={`stars${animate ? ' animate' : ''}`} aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" className={i < n ? 'star on' : 'star'} style={{ animationDelay: `${0.35 + i * 0.28}s` }}>
          <path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

/** Small illustration for each experiment. */
export function LabIcon({ lab, size = 56 }: { lab: LabId; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 64 64', 'aria-hidden': true } as const;
  if (lab === 'light') return (
    <svg {...common}>
      <rect x="4" y="26" width="16" height="12" rx="4" fill="var(--ink)" />
      <path d="M20 32 H34 L50 14" fill="none" stroke="var(--beam)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="27" y="30" width="18" height="6" rx="3" transform="rotate(-22 36 33)" fill="#dcecff" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M50 6 L57 13 L50 22 L43 13 Z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
  if (lab === 'magnet') return (
    <svg {...common}>
      <path d="M10 40 V24 A14 14 0 0 1 38 24 V40 H30 V24 A6 6 0 0 0 18 24 V40 Z" fill="var(--magnet-red)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="10" y="36" width="8" height="8" rx="2" fill="#e7edf4" stroke="var(--ink)" strokeWidth="2.5" />
      <rect x="30" y="36" width="8" height="8" rx="2" fill="#e7edf4" stroke="var(--ink)" strokeWidth="2.5" />
      <circle cx="50" cy="44" r="8" fill="#c9d3de" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M42 20 q6 -4 10 2 M44 12 q8 -4 14 4" fill="none" stroke="var(--coral)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
  if (lab === 'water') return (
    <svg {...common}>
      <path d="M8 18 H30 V46 H52" fill="none" stroke="var(--ink)" strokeWidth="13" strokeLinejoin="round" />
      <path d="M8 18 H30 V46 H52" fill="none" stroke="#c4d3df" strokeWidth="8" strokeLinejoin="round" />
      <path d="M8 18 H30 V46 H52" fill="none" stroke="var(--water)" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="30" cy="30" r="7" fill="var(--leaf)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M52 52 q-4 -6 0 -10 q4 4 0 10z" fill="var(--water)" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
  return (
    <svg {...common}>
      <circle cx="40" cy="22" r="13" fill="var(--sun)" stroke="var(--ink)" strokeWidth="2.5" />
      <rect x="34" y="34" width="12" height="9" rx="2" fill="#c9d3de" stroke="var(--ink)" strokeWidth="2.5" />
      <rect x="6" y="28" width="16" height="28" rx="5" fill="var(--bat-body)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M14 28 V18 H28 M14 56 V60 H40 V43" fill="none" stroke="var(--wire-1)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 4 v4 M54 22 h4 M51 10 l3 -3" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Modal({ children, onClose, label, wide = false }: { children: ReactNode; onClose?: () => void; label: string; wide?: boolean }) {
  useEffect(() => {
    if (!onClose) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose} role="presentation">
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle" htmlFor={id}>
      <span>{label}</span>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden="true"><span className="toggle-knob" /></span>
    </label>
  );
}

type IconName = 'back' | 'hint' | 'reset' | 'gear' | 'play' | 'grid' | 'lock' | 'next' | 'close' | 'music' | 'sound';
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  switch (name) {
    case 'back': return <svg {...p}><path d="M15 5l-7 7 7 7" /></svg>;
    case 'next': return <svg {...p}><path d="M9 5l7 7-7 7" /></svg>;
    case 'hint': return <svg {...p}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>;
    case 'reset': return <svg {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" /></svg>;
    case 'gear': return <svg {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></svg>;
    case 'play': return <svg {...p} fill="currentColor" stroke="none"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z" /></svg>;
    case 'grid': return <svg {...p}><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>;
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
    case 'close': return <svg {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>;
    case 'music': return <svg {...p}><path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></svg>;
    case 'sound': return <svg {...p}><path d="M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>;
  }
}
