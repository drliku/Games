import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { BRAND_LOGO } from "./Header";

interface SplashScreenProps {
  onDone: () => void;
}

const DURATION_MS = 2600;

/** Short branded intro: The Brain Maze logo, then the game title. Any tap or key skips it. */
export function SplashScreen({ onDone }: SplashScreenProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(onDone, reduceMotion ? 900 : DURATION_MS);
    const skip = (e: KeyboardEvent) => {
      e.preventDefault();
      onDone();
    };
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", skip);
    };
  }, [onDone, reduceMotion]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="The Brain Maze presents WHO AM I?"
      onClick={onDone}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="paper-grain fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center gap-8 bg-bg px-6"
    >
      <motion.img
        src={BRAND_LOGO}
        alt="The Brain Maze"
        initial={{ opacity: 0, scale: 0.92, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-[min(80vw,26rem)]"
      />

      <div className="flex flex-col items-center gap-3">
        <motion.span
          aria-hidden
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.3, ease: "easeOut" }}
          className="h-[3px] w-24 origin-center rounded-full bg-accent"
        />
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="font-display text-xs font-semibold uppercase tracking-[0.3em] text-muted"
        >
          presents
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.65 }}
          className="font-display text-4xl font-extrabold uppercase tracking-wide text-heading sm:text-5xl"
        >
          Who am I<span className="text-accent">?</span>
        </motion.p>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 1.0 }}
        className="absolute bottom-[max(2rem,env(safe-area-inset-bottom,0px))] text-xs text-faint"
      >
        Tap or press any key to skip
      </motion.p>
    </motion.div>
  );
}
