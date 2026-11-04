import { memo } from 'react';
import { motion } from 'framer-motion';

export type CellState = 'empty' | 'hint' | 'filled';

interface Props {
  letter: string;
  state: CellState;
  row: number;
  col: number;
  size: number;
  gap: number;
  /** Stagger delay (s) when this cell was just filled. */
  delay: number;
  /** Briefly emphasise (newly revealed hint). */
  flash: boolean;
  celebrate: boolean;
  onSelect?: () => void;
}

function CrosswordCell({ letter, state, row, col, size, gap, delay, flash, celebrate, onSelect }: Props) {
  const filled = state === 'filled';
  const style = {
    width: size,
    height: size,
    left: col * (size + gap),
    top: row * (size + gap),
    borderRadius: Math.max(3, size * 0.12),
    fontSize: size * 0.56,
  };
  const className = `font-display absolute grid place-items-center font-bold leading-none ${
    filled ? 'cell-filled text-white' : 'cell-empty border border-white/[0.06]'
  } ${flash ? 'ring-2 ring-[var(--a1)]' : ''}`;

  const content =
    state === 'empty' ? null : (
      <motion.span
        key={state}
        className={state === 'hint' ? 'accent-text' : ''}
        initial={{ scale: 0.2, opacity: 0, y: -size * 0.3 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay, type: 'spring', stiffness: 520, damping: 24 }}
      >
        {letter}
      </motion.span>
    );

  const animate = celebrate
    ? { scale: [1, 1.12, 1], y: [0, -size * 0.18, 0] }
    : filled
      ? { scale: [0.85, 1.08, 1], y: 0 }
      : { scale: 1, y: 0 };
  const transition = celebrate
    ? { delay: (row + col) * 0.045, duration: 0.5, ease: 'easeOut' as const }
    : { delay, duration: 0.32 };

  if (filled && onSelect) {
    return (
      <motion.button
        type="button"
        className={`${className} cursor-pointer`}
        style={style}
        initial={false}
        animate={animate}
        transition={transition}
        onClick={onSelect}
        aria-label={`${letter}, row ${row + 1}, column ${col + 1}. Show definition`}
      >
        {content}
      </motion.button>
    );
  }
  return (
    <motion.div
      className={className}
      style={style}
      initial={false}
      animate={animate}
      transition={transition}
      aria-label={state === 'empty' ? `Empty cell, row ${row + 1}, column ${col + 1}` : `Hint letter ${letter}`}
    >
      {content}
    </motion.div>
  );
}

export default memo(CrosswordCell);
