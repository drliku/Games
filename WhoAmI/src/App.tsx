import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { GameCard } from "./components/GameCard";
import { BRAND_LOGO, Header } from "./components/Header";
import { HomeScreen } from "./components/HomeScreen";
import { HowToPlay } from "./components/HowToPlay";
import { SplashScreen } from "./components/SplashScreen";
import { useGame } from "./hooks/useGame";
import { useLocalStorage } from "./hooks/useLocalStorage";
import type { Screen } from "./types/game";

type Theme = "light" | "dark";

/** Default theme: the host page's explicit choice (data-theme) if any, else the OS setting. */
const systemTheme = (): Theme => {
  const host = document.documentElement.getAttribute("data-theme");
  if (host === "dark" || host === "light") return host;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const SPLASH_KEY = "whoami:splash-seen";

function readSplashSeen() {
  try {
    return sessionStorage.getItem(SPLASH_KEY) === "1";
  } catch {
    return false;
  }
}

function GameSkeleton() {
  return (
    <div className="rounded-3xl border border-line bg-surface p-8 shadow-card" aria-busy="true" aria-label="Loading">
      <div className="shimmer h-6 w-40 rounded-full" />
      <div className="shimmer mt-6 h-20 rounded-2xl" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="shimmer h-16 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useLocalStorage<Theme>("whoami:theme", systemTheme);
  const [screen, setScreen] = useLocalStorage<Screen>("whoami:screen", "home");
  const [helpOpen, setHelpOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(() => !readSplashSeen());
  const game = useGame();

  // A new visit opens with the splash, then the home screen. Reloads within the
  // same browser session skip the splash and keep the player where they were.
  useEffect(() => {
    if (showSplash) setScreen("home");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- first render only

  const finishSplash = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // Storage unavailable: the splash just shows again next time.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#141a30" : "#fbf7f5");
  }, [theme]);

  const goHome = useCallback(() => setScreen("home"), [setScreen]);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  const start = useCallback(() => {
    setScreen("game");
    window.scrollTo({ top: 0 });
  }, [setScreen]);

  const next = useCallback(() => {
    game.nextRound();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [game]);

  const roundInProgress = !!game.round && (game.round.cluesRevealed > 1 || game.round.wrongIds.length > 0 || game.round.number > 1);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onOpenHelp={() => setHelpOpen(true)}
          onLogoClick={goHome}
        />

        <main id="main" className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {screen === "home" ? (
              <motion.div
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <HomeScreen onStart={start} hasRoundInProgress={roundInProgress} />
              </motion.div>
            ) : (
              <motion.div
                key="game"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {game.round && game.figure ? (
                    <motion.div
                      key={game.round.number}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.28, ease: "easeOut" }}
                    >
                      <GameCard
                        round={game.round}
                        figure={game.figure}
                        options={game.options}
                        onRevealClue={game.revealClue}
                        onGuess={game.guess}
                        onSkip={game.skip}
                        onNext={next}
                      />
                    </motion.div>
                  ) : (
                    <GameSkeleton key="loading" />
                  )}
                </AnimatePresence>
                <p className="mt-6 hidden text-center text-xs text-faint sm:block">
                  Tip: press <kbd className="font-semibold">1</kbd>–<kbd className="font-semibold">4</kbd> to answer,{" "}
                  <kbd className="font-semibold">H</kbd> for a new clue, <kbd className="font-semibold">Enter</kbd> to continue.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="flex flex-col items-center gap-3 border-t border-line/70 px-4 py-8 text-center text-xs text-faint">
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em]">A game by</span>
          <img src={BRAND_LOGO} alt="The Brain Maze" className="h-10 w-auto" />
          <span>Portraits courtesy of Wikimedia Commons.</span>
        </footer>
      </div>

      <HowToPlay open={helpOpen} onClose={closeHelp} />
      <AnimatePresence>{showSplash && <SplashScreen key="splash" onDone={finishSplash} />}</AnimatePresence>
    </MotionConfig>
  );
}
