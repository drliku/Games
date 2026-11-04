import { useMemo } from 'react';

const COLORS = ['var(--sun)', 'var(--coral)', 'var(--sky)', 'var(--leaf)', 'var(--lilac)'];

/** A one-shot burst of paper bits; CSS does the motion. */
export default function Confetti({ count = 36 }: { count?: number }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const power = 120 + Math.random() * 160;
    return {
      dx: Math.cos(angle) * power, dy: Math.sin(angle) * power * 0.7 - 80,
      rot: Math.random() * 720 - 360, color: COLORS[i % COLORS.length],
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, delay: Math.random() * 0.12, round: i % 3 === 0,
    };
  }), [count]);
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <span key={i} style={{
          background: b.color, width: b.w, height: b.round ? b.w : b.h, borderRadius: b.round ? '50%' : 2,
          ['--dx' as string]: `${b.dx}px`, ['--dy' as string]: `${b.dy}px`, ['--rot' as string]: `${b.rot}deg`, animationDelay: `${b.delay}s`,
        }} />
      ))}
    </div>
  );
}
