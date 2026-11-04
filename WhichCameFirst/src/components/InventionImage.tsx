import {
  Atom,
  Car,
  Cpu,
  Factory,
  Landmark,
  Lightbulb,
  Radio,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Category, Invention } from '../types/invention';

type Status = 'loading' | 'loaded' | 'error';

export const categoryIcons: Record<Category, LucideIcon> = {
  'Everyday Life': Lightbulb,
  Transportation: Car,
  Communication: Radio,
  'Computing & Electronics': Cpu,
  Medicine: Stethoscope,
  Science: Atom,
  Industry: Factory,
  'Ancient World': Landmark,
};

interface Props {
  invention: Invention;
  sizes?: string;
  eager?: boolean;
  className?: string;
}

/** Image with a skeleton while loading and an illustrated fallback if it is missing or broken. */
export function InventionImage({ invention, sizes = '(min-width: 768px) 40vw, 92vw', eager, className = '' }: Props) {
  // Status is tied to the URL it describes, so switching inventions never shows a stale state.
  const [state, setState] = useState<{ url?: string; status: Status }>({ url: invention.imageUrl, status: 'loading' });
  const status: Status = !invention.imageUrl ? 'error' : state.url === invention.imageUrl ? state.status : 'loading';
  const set = (s: Status) => setState({ url: invention.imageUrl, status: s });

  // Images served from cache may finish before React attaches onLoad.
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setState({ url: invention.imageUrl, status: img.naturalWidth > 0 ? 'loaded' : 'error' });
  }, [invention.imageUrl]);

  const Icon = categoryIcons[invention.category];
  return (
    <div className={`relative overflow-hidden bg-line dark:bg-line-dark ${className}`}>
      {status !== 'error' && (
        <img
          key={invention.imageUrl}
          ref={imgRef}
          src={invention.imageUrl}
          srcSet={invention.imageSrcSet}
          sizes={invention.imageSrcSet ? sizes : undefined}
          alt={`${invention.name} — historical image`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => set('loaded')}
          onError={() => set('error')}
          className={`h-full w-full object-cover transition-opacity duration-500 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      {status === 'loaded' && invention.imageNote && (
        <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
          {invention.imageNote}
        </span>
      )}
      {status === 'loading' &&<div className="absolute inset-0 animate-pulse bg-black/[0.04] dark:bg-white/[0.04]" aria-hidden />}
      {status === 'error' && (
        <div
          role="img"
          aria-label={`${invention.name} — illustration`}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-accent-soft to-[#FBD3CC] text-ink/60 dark:from-[#232B52] dark:to-card-dark dark:text-accent-dark/70"
        >
          <Icon size={56} strokeWidth={1.25} aria-hidden />
          <span className="px-6 text-center font-display text-sm font-medium opacity-80">{invention.name}</span>
        </div>
      )}
    </div>
  );
}
