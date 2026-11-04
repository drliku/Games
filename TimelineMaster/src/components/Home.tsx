import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Play, Trophy } from "lucide-react";
import { EVENTS, type HistoricalEvent } from "../data/events";
import { prefetchImage, useEventImage } from "../lib/images";
import { loadTopScores, type ScoreEntry } from "../lib/scores";
import BrandMark from "./BrandMark";
import { display } from "./EventContent";

const SHOWCASE = ["great-pyramid", "colosseum", "mona-lisa", "eiffel", "moon-landing", "parthenon", "taj-mahal"]
  .map((id) => EVENTS.find((e) => e.id === id)!)
  .filter(Boolean);

function Slide({ event }: { event: HistoricalEvent }) {
  const src = useEventImage(event);
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
    >
      {src && (
        <motion.img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          initial={{ scale: 1.15 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 7, ease: "linear" }}
        />
      )}
    </motion.div>
  );
}

/** Wordmark laid out like The Brain Maze logo: two stacked lines, a rule before the second, mark on the right. */
function Wordmark() {
  return (
    <div className="flex items-stretch gap-[0.18em] font-display text-[clamp(2.6rem,11vw,7rem)] leading-[0.86] text-coral">
      <div className="flex flex-col">
        <span>Timeline</span>
        <span className="flex items-center gap-[0.18em]">
          <motion.span
            className="block h-[0.1em] min-w-[1.3em] flex-1 bg-coral"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            style={{ originX: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <span>Master</span>
        </span>
      </div>
      <BrandMark className="aspect-square h-auto w-[1.72em]" />
    </div>
  );
}

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
};

function TopScores({ scores }: { scores: ScoreEntry[] }) {
  return (
    <section className="rounded-xl border border-white/10 bg-ink/60 p-4 text-left backdrop-blur-md">
      <h2 className="mb-3 flex items-center gap-2 font-display text-2xl leading-none text-coral">
        <Trophy className="size-5" /> Top scores
      </h2>
      {scores.length === 0 ? (
        <p className="text-sm text-white/70">No scores yet. Your best streaks will show up here.</p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {scores.map((s, i) => (
            <li key={s.date + i} className="flex items-center gap-3">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-md font-display text-lg leading-none ${
                  i === 0 ? "bg-coral text-navy" : "bg-white/10 text-white/80"
                }`}
              >
                {i + 1}
              </span>
              <span className="font-display text-2xl leading-none tabular-nums">{s.score}</span>
              <span className="ml-auto text-xs text-white/60">{formatDate(s.date)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function HowToPlay() {
  return (
    <section className="rounded-xl border border-white/10 bg-ink/60 p-4 text-left backdrop-blur-md">
      <h2 className="mb-3 font-display text-2xl leading-none text-coral">How to play</h2>
      <ul className="flex flex-col gap-2.5 text-sm text-white/85">
        <li className="flex items-start gap-3">
          <span className="w-12 shrink-0 font-display text-lg leading-none text-coral">1945</span>
          <span>One event shows its year.</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex w-12 shrink-0 text-coral">
            <ArrowUp className="size-5" strokeWidth={3} />
            <ArrowDown className="size-5" strokeWidth={3} />
          </span>
          <span>Guess if the other happened before or after it.</span>
        </li>
        <li className="flex items-start gap-3">
          <span className="w-12 shrink-0 font-display text-lg leading-none text-coral">+1</span>
          <span>Each right answer adds a point. A miss ends your streak, but the game keeps going.</span>
        </li>
      </ul>
    </section>
  );
}

export default function Home({ onPlay }: { onPlay: () => void }) {
  const [i, setI] = useState(0);
  const [scores] = useState(loadTopScores);

  useEffect(() => {
    SHOWCASE.forEach((e) => prefetchImage(e));
    const t = setInterval(() => setI((n) => (n + 1) % SHOWCASE.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") onPlay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPlay]);

  const current = SHOWCASE[i];

  return (
    <main className="relative h-full w-full overflow-hidden bg-ink">
      <AnimatePresence>
        <Slide key={current.id} event={current} />
      </AnimatePresence>
      <div className="absolute inset-0 bg-ink/80" />

      <div className="relative z-10 flex h-full flex-col items-center overflow-y-auto px-4 py-10">
        <div className="my-auto flex w-full max-w-2xl flex-col items-center text-center">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Wordmark />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-6 text-lg text-white/90 sm:text-xl"
          >
            Did it happen before or after?
          </motion.p>

          <motion.button
            type="button"
            onClick={onPlay}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 20 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="mt-7 inline-flex cursor-pointer items-center gap-3 rounded-xl bg-coral px-12 py-4 font-display text-4xl leading-none text-navy shadow-2xl shadow-black/50 outline-none hover:bg-coral-deep focus-visible:ring-4 focus-visible:ring-white/50"
          >
            <Play className="size-7 fill-navy" />
            Play
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="mt-9 grid w-full gap-3 sm:grid-cols-2"
          >
            <HowToPlay />
            <TopScores scores={scores} />
          </motion.div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={current.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none absolute right-0 bottom-3 left-0 z-10 hidden text-center text-xs text-white sm:block"
        >
          {display(current.title)}
        </motion.p>
      </AnimatePresence>
    </main>
  );
}
