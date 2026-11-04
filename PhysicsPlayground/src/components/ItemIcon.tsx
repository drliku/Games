import type { JointKind } from '../types';

const S = 'stroke-slate-600';

/** Small colourful pictograms for library items and connection tools. */
export function ItemIcon({ id, className = 'h-7 w-7' }: { id: string; className?: string }) {
  const svg = (children: React.ReactNode) => (
    <svg viewBox="0 0 28 28" className={className} fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
  switch (id) {
    case 'ball':
      return svg(
        <>
          <circle cx="14" cy="14" r="9" fill="#475569" />
          <circle cx="11" cy="11" r="3" fill="#fff" opacity=".3" />
        </>,
      );
    case 'box':
      return svg(<rect x="6" y="6" width="16" height="16" rx="2" fill="#d4a373" className="stroke-amber-800/40" />);
    case 'triangle':
      return svg(<path d="M14 5 L23 21 H5 Z" fill="#60a5fa" className="stroke-blue-700/40" />);
    case 'hexagon':
      return svg(<path d="M14 4 L22.7 9 V19 L14 24 L5.3 19 V9 Z" fill="#a78bfa" className="stroke-violet-700/40" />);
    case 'domino':
      return svg(
        <>
          <rect x="10" y="3" width="8" height="22" rx="1.5" fill="#f8fafc" className={S} />
          <circle cx="14" cy="9" r="1.4" fill="#334155" />
          <circle cx="14" cy="19" r="1.4" fill="#334155" />
        </>,
      );
    case 'plank':
      return svg(<rect x="2" y="11" width="24" height="6" rx="1.5" fill="#d4a373" className="stroke-amber-800/40" />);
    case 'weight':
      return svg(
        <>
          <rect x="6" y="8" width="16" height="15" rx="2" fill="#475569" />
          <path d="M11 8 V5 H17 V8" className={S} />
        </>,
      );
    case 'ramp':
      return svg(<path d="M3 22 L25 8 V22 Z" fill="#64748b" />);
    case 'platform':
      return svg(<rect x="2" y="12" width="24" height="5" rx="1" fill="#64748b" />);
    case 'wall':
      return svg(<rect x="11.5" y="3" width="5" height="22" rx="1" fill="#64748b" />);
    case 'ice':
      return svg(
        <>
          <rect x="2" y="12" width="24" height="5" rx="1" fill="#bae6fd" className="stroke-sky-400" />
          <path d="M6 14.5 H10 M14 14.5 H16" className="stroke-white" />
        </>,
      );
    case 'trampoline':
      return svg(
        <>
          <rect x="3" y="12" width="22" height="7" rx="1.5" fill="#22c55e" />
          <path d="M5 18 L8 13.5 L11 18 L14 13.5 L17 18 L20 13.5 L23 18" className="stroke-green-800/60" strokeWidth="1.2" />
          <path d="M8 9 Q14 3 20 9" className="stroke-slate-400" strokeDasharray="2 2" />
        </>,
      );
    case 'wheel':
      return svg(
        <>
          <circle cx="14" cy="14" r="10" fill="#1e293b" />
          <circle cx="14" cy="14" r="6.5" fill="#94a3b8" />
          <path d="M14 8 V20 M8 14 H20" className="stroke-slate-600" />
          <circle cx="14" cy="14" r="1.6" fill="#334155" />
        </>,
      );
    case 'gear':
      return svg(
        <>
          <path
            d="M12.3 3h3.4l.6 2.6 2.3 1 2.3-1.4 2.4 2.4-1.4 2.3 1 2.3 2.6.6v3.4l-2.6.6-1 2.3 1.4 2.3-2.4 2.4-2.3-1.4-2.3 1-.6 2.6h-3.4l-.6-2.6-2.3-1-2.3 1.4-2.4-2.4 1.4-2.3-1-2.3L3 15.7v-3.4l2.6-.6 1-2.3-1.4-2.3 2.4-2.4 2.3 1.4 2.3-1z"
            fill="#f59e0b"
            className="stroke-amber-700/50"
          />
          <circle cx="14" cy="14" r="3" fill="#92400e" />
        </>,
      );
    case 'motor':
      return svg(
        <>
          <rect x="3" y="12" width="22" height="4" rx="1.5" fill="#8b5cf6" />
          <circle cx="14" cy="14" r="4" fill="#fbbf24" className="stroke-amber-800" />
          <path d="M20 6 A9 9 0 0 1 23 12" className="stroke-violet-500" />
          <path d="M8 22 A9 9 0 0 1 5 16" className="stroke-violet-500" />
        </>,
      );
    case 'seesaw':
      return svg(
        <>
          <path d="M14 15 L19 24 H9 Z" fill="#64748b" />
          <rect x="2" y="11" width="24" height="3.5" rx="1" fill="#d4a373" transform="rotate(-12 14 13)" />
        </>,
      );
    case 'pendulum':
      return svg(
        <>
          <path d="M6 4 H16" className={S} />
          <path d="M11 4 L19 18" className="stroke-slate-500" />
          <circle cx="11" cy="4" r="1.5" fill="#334155" />
          <circle cx="19.5" cy="19" r="5" fill="#ef4444" />
        </>,
      );
    case 'car':
      return svg(
        <>
          <rect x="3" y="10" width="22" height="7" rx="2" fill="#ef4444" />
          <circle cx="8.5" cy="19" r="4" fill="#1e293b" />
          <circle cx="19.5" cy="19" r="4" fill="#1e293b" />
          <circle cx="8.5" cy="19" r="1.5" fill="#fbbf24" />
          <circle cx="19.5" cy="19" r="1.5" fill="#fbbf24" />
        </>,
      );
    case 'fan':
      return svg(
        <>
          <rect x="3" y="7" width="8" height="14" rx="1.5" fill="#0ea5e9" />
          <path d="M14 10 H22 M14 14 H25 M14 18 H21" className="stroke-sky-400" strokeDasharray="3 2" />
        </>,
      );
    case 'magnet':
      return svg(
        <>
          <circle cx="14" cy="14" r="11" className="stroke-violet-300" strokeDasharray="2 2.5" />
          <circle cx="14" cy="14" r="6" fill="#8b5cf6" />
          <path d="M11.5 14 H16.5 M14 11.5 V16.5" className="stroke-white" />
        </>,
      );
    case 'tnt':
      return svg(
        <>
          <rect x="5" y="8" width="18" height="16" rx="2" fill="#dc2626" />
          <path d="M14 8 Q16 5 15 3" className="stroke-amber-900" />
          <circle cx="15" cy="3" r="1.5" fill="#fbbf24" />
          <text x="14" y="19" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff">
            TNT
          </text>
        </>,
      );
    default:
      return svg(<circle cx="14" cy="14" r="8" fill="#cbd5e1" />);
  }
}

export function JointIcon({ kind, motor, className = 'h-6 w-6' }: { kind: JointKind; motor?: boolean; className?: string }) {
  const svg = (children: React.ReactNode) => (
    <svg viewBox="0 0 28 28" className={className} fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
  if (motor)
    return svg(
      <>
        <circle cx="14" cy="14" r="7" fill="#fbbf24" className="stroke-amber-800" />
        <path d="M10.5 14 A3.5 3.5 0 1 1 14 17.5" className="stroke-amber-900" />
        <path d="M14 15.8 L14 19.2 L16.6 17.4 Z" fill="#78350f" />
      </>,
    );
  switch (kind) {
    case 'hinge':
      return svg(
        <>
          <rect x="3" y="11" width="13" height="6" rx="2" fill="#a5b4fc" />
          <rect x="12" y="8" width="6" height="15" rx="2" fill="#c7d2fe" transform="rotate(35 15 15)" />
          <circle cx="14" cy="14" r="3.2" fill="#fff" className="stroke-slate-700" />
        </>,
      );
    case 'weld':
      return svg(
        <>
          <rect x="3" y="10" width="12" height="9" rx="1.5" fill="#a5b4fc" />
          <rect x="13" y="7" width="12" height="9" rx="1.5" fill="#c7d2fe" />
          <rect x="11" y="10" width="6" height="6" rx="1" fill="#334155" />
        </>,
      );
    case 'spring':
      return svg(<path d="M3 14 H6 L8 9 L11 19 L14 9 L17 19 L20 9 L22 14 H25" className="stroke-sky-500" />);
    case 'rod':
      return svg(
        <>
          <path d="M6 22 L22 6" className="stroke-slate-600" strokeWidth="3" />
          <circle cx="6" cy="22" r="2.5" fill="#fff" className="stroke-slate-700" />
          <circle cx="22" cy="6" r="2.5" fill="#fff" className="stroke-slate-700" />
        </>,
      );
    case 'rope':
      return svg(<path d="M4 6 Q8 24 14 18 T24 8" className="stroke-amber-700" strokeWidth="2.5" />);
    case 'chain':
      return svg(
        <>
          <rect x="3" y="11" width="9" height="6" rx="3" className="stroke-slate-500" />
          <rect x="9.5" y="11" width="9" height="6" rx="3" className="stroke-slate-600" />
          <rect x="16" y="11" width="9" height="6" rx="3" className="stroke-slate-500" />
        </>,
      );
    case 'pulley':
      return svg(
        <>
          <path d="M14 2 V7" className="stroke-slate-400" />
          <circle cx="14" cy="10" r="4.5" fill="#e2e8f0" className="stroke-slate-600" />
          <path d="M9.5 10 V22 M18.5 10 V18" className="stroke-amber-700" />
          <rect x="6.5" y="21" width="6" height="5" rx="1" fill="#6366f1" />
          <rect x="15.5" y="17" width="6" height="5" rx="1" fill="#f59e0b" />
        </>,
      );
  }
}
