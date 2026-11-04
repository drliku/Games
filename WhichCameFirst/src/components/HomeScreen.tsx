import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { inventions, inventionsById } from '../data/inventions';
import { InventionImage } from './InventionImage';

interface Props {
  onStart: () => void;
  resuming: boolean;
}

const steps = ['Compare two inventions.', 'Guess which came first.', 'Discover their history.'];

export function HomeScreen({ onStart, resuming }: Props) {
  const preview = [inventionsById['telephone'], inventionsById['incandescent-lamp']];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 pb-20 pt-10 text-center sm:px-6 sm:pt-16">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-6xl font-bold leading-[0.88] tracking-wide sm:text-8xl md:text-9xl"
      >
        WHICH CAME
        <br />
        <span className="text-accent dark:text-accent-dark">FIRST?</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 max-w-xl text-lg text-ink-soft sm:text-xl dark:text-ink-softdark"
      >
        Two inventions. One question. Which changed the world first?
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10 grid w-full max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5"
        aria-hidden
      >
        {preview.map((inv, i) => (
          <div
            key={inv.id}
            className={`overflow-hidden rounded-2xl border border-line bg-card shadow-soft dark:border-line-dark dark:bg-card-dark ${
              i === 0 ? '-rotate-2' : 'rotate-2'
            }`}
          >
            <InventionImage invention={inv} eager sizes="(min-width: 640px) 300px, 45vw" className="aspect-[4/3]" />
            <p className="px-3 py-3 font-display text-sm font-semibold sm:text-lg">{inv.name}</p>
          </div>
        ))}
        <span className="col-start-2 row-start-1 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper font-display text-sm font-bold text-accent-deep shadow-soft sm:h-14 sm:w-14 sm:text-base dark:!text-accent-dark dark:border-line-dark dark:bg-paper-dark dark:text-ink-softdark">
          VS
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.26 }}
        className="mt-10"
      >
        <button type="button" onClick={onStart} className="btn-primary px-10 py-4 text-lg">
          {resuming ? 'Continue Playing' : 'Start Playing'} <ArrowRight size={20} aria-hidden />
        </button>
      </motion.div>

      <motion.ol
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.36 }}
        className="mt-12 grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3 sm:gap-4"
      >
        {steps.map((s, i) => (
          <li
            key={s}
            className="flex items-center gap-3 rounded-2xl border border-line/80 bg-card/60 px-4 py-3.5 dark:border-line-dark dark:bg-card-dark/60"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-base font-bold text-ink dark:bg-accent/15 dark:text-accent-dark">
              {i + 1}
            </span>
            <span className="text-[15px] font-medium">{s}</span>
          </li>
        ))}
      </motion.ol>

      <p className="mt-10 text-xs text-ink-soft/80 dark:text-ink-softdark/80">
        {inventions.length} inventions · from the bow and arrow to CRISPR · images from Wikimedia Commons
      </p>
    </main>
  );
}
