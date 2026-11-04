import { motion } from 'framer-motion';

export interface Point {
  x: number;
  y: number;
}

interface Props {
  points: Point[];
  /** Live pointer position (wheel coordinates) while dragging. */
  pointer: Point | null;
  tone: 'accent' | 'good' | 'bad';
}

const STROKE = { accent: 'var(--a1)', good: 'var(--good)', bad: '#f87171' };

/** Lines joining selected letters, drawn in the wheel's 0–100 coordinate space. */
export default function ConnectionLines({ points, pointer, tone }: Props) {
  const all = pointer && points.length ? [...points, pointer] : points;
  const d = all.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
  const color = STROKE[tone];
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {all.length > 1 && (
        <>
          <polyline points={d} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {points.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          fill={color}
          initial={{ r: 0 }}
          animate={{ r: 2.4 }}
          transition={{ type: 'spring', stiffness: 600, damping: 25 }}
        />
      ))}
    </svg>
  );
}
