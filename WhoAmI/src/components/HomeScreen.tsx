import { motion } from "framer-motion";
import { ArrowRight, BookOpenText, Lightbulb, Search } from "lucide-react";
import { figureById } from "../data/historicalFigures";
import { Portrait } from "./Portrait";

interface HomeScreenProps {
  onStart: () => void;
  hasRoundInProgress: boolean;
}

// Portrait collage: three faces either side of the mystery card.
const COLLAGE_LEFT = ["cleopatra", "leonardo-da-vinci", "marie-curie"];
const COLLAGE_RIGHT = ["albert-einstein", "frida-kahlo", "napoleon-bonaparte"];

const STEPS = [
  { icon: Search, title: "Read the clues", text: "Start with one tricky hint. Unlock easier ones whenever you like." },
  { icon: Lightbulb, title: "Guess the figure", text: "Pick from four possible people. Wrong guesses cost nothing." },
  { icon: BookOpenText, title: "Discover their story", text: "Meet the person behind the clues, with a portrait and a story." },
];

function CollageCard({ id, offset, side }: { id: string; offset: number; side: -1 | 1 }) {
  const figure = figureById.get(id);
  if (!figure) return null;
  const rotate = side * (4 + offset * 4);
  const hideOnMobile = offset === 2;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: offset * 10 }}
      transition={{ duration: 0.35, delay: 0.05 * (offset + 1) }}
      className={`${hideOnMobile ? "hidden sm:block" : ""} -mx-2 shrink-0 sm:-mx-3`}
      style={{ zIndex: 10 - offset }}
      aria-hidden
    >
      <div
        className="rounded-t-full rounded-b-2xl border-4 border-surface bg-surface shadow-card"
        style={{ transform: `rotate(${rotate}deg)` }}
      >
        <Portrait
          src={figure.imageUrl}
          name={figure.name}
          eager
          className="h-24 w-16 rounded-t-full rounded-b-xl sm:h-36 sm:w-28 [&_img]:[filter:sepia(0.35)_saturate(0.85)]"
        />
      </div>
    </motion.div>
  );
}

export function HomeScreen({ onStart, hasRoundInProgress }: HomeScreenProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pb-16 pt-10 text-center sm:px-6 sm:pt-16">
      <div className="flex max-w-full items-end justify-center overflow-x-clip px-2 pb-3" role="img" aria-label="A collage of famous historical figures around a mystery card">
        {[...COLLAGE_LEFT].reverse().map((id, i) => (
          <CollageCard key={id} id={id} offset={COLLAGE_LEFT.length - 1 - i} side={-1} />
        ))}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative z-20 -mx-1 grid h-32 w-24 shrink-0 place-items-center rounded-t-full rounded-b-2xl border-4 border-surface bg-accent shadow-card sm:h-44 sm:w-32"
          aria-hidden
        >
          <span className="font-display text-6xl font-extrabold text-on-accent sm:text-7xl">?</span>
        </motion.div>
        {COLLAGE_RIGHT.map((id, i) => (
          <CollageCard key={id} id={id} offset={i} side={1} />
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="mt-12 flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.2em] text-accent-ink"
      >
        <span aria-hidden className="h-[3px] w-10 rounded-full bg-accent sm:w-16" />
        The Brain Maze presents
        <span aria-hidden className="h-[3px] w-10 rounded-full bg-accent sm:w-16" />
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="mt-3 font-display text-5xl font-extrabold uppercase tracking-wide text-heading sm:text-7xl"
      >
        WHO AM I<span className="text-accent">?</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="mt-4 max-w-md text-lg text-muted sm:text-xl"
      >
        Discover history, one person at a time.
      </motion.p>

      <motion.button
        type="button"
        onClick={onStart}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
        whileHover={{ y: -2 }}
        whileTap={{ y: 0, scale: 0.98 }}
        className="group mt-9 inline-flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-lg font-semibold text-bg shadow-card transition-colors hover:bg-accent hover:text-on-accent"
      >
        {hasRoundInProgress ? "Continue Guessing" : "Start Guessing"}
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
      </motion.button>

      <ol className="mt-14 grid w-full gap-3 text-left sm:grid-cols-3 sm:gap-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.25 + i * 0.06 }}
            className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card sm:flex-col sm:gap-3"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Step {i + 1}</p>
              <p className="mt-0.5 font-display text-lg font-semibold text-heading">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
