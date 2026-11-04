import { Component, useCallback, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Header } from "./components/Header";
import { HomeScreen } from "./components/HomeScreen";
import { GameScreen } from "./components/GameScreen";
import { DailyChallenge } from "./components/DailyChallenge";
import { useGame } from "./hooks/useGame";
import { readStorage, useLocalStorage } from "./hooks/useLocalStorage";
import { utcDateKey } from "./generators/puzzleGenerator";

type View = "home" | "play" | "daily";

/** Keeps a rendering problem from blanking the page; offers a fresh start instead. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  reset = () => {
    try {
      localStorage.removeItem("wn:game");
      localStorage.removeItem("wn:daily");
    } catch {
      // ignore
    }
    this.setState({ failed: false });
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="card mx-auto max-w-sm p-6 text-center">
        <p className="font-display text-lg font-semibold">Something went wrong.</p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Let&rsquo;s start with a fresh pattern.</p>
        <button type="button" onClick={this.reset} className="btn-primary mt-5">
          New Pattern
        </button>
      </div>
    );
  }
}

function FreePlay() {
  const game = useGame();
  return <GameScreen {...game} roundKey={game.round.puzzle.id} />;
}

export default function App() {
  const [view, setView] = useLocalStorage<View>("wn:view", "home");
  const [played, setPlayed] = useLocalStorage<boolean>("wn:played", false);

  const go = useCallback(
    (v: View) => {
      setView(v);
      if (v === "play") setPlayed(true);
      window.scrollTo({ top: 0 });
    },
    [setView, setPlayed],
  );

  const [dailyDone, setDailyDone] = useState(() => {
    const daily = readStorage<{ date?: string; attempts?: number[] } | null>("wn:daily", null);
    return !!daily && daily.date === utcDateKey() && (daily.attempts?.length ?? 0) >= 5;
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <Header
          onHome={() => go("home")}
          onDaily={() => go(view === "daily" ? "play" : "daily")}
          dailyActive={view === "daily"}
          dailyDone={dailyDone}
        />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pb-16 pt-4 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="w-full"
            >
              <ErrorBoundary>
                {view === "home" && (
                  <HomeScreen onStart={() => go("play")} onDaily={() => go("daily")} hasProgress={played} />
                )}
                {view === "play" && <FreePlay />}
                {view === "daily" && (
                  <DailyChallenge onPlayUnlimited={() => go("play")} onComplete={() => setDailyDone(true)} />
                )}
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="pb-6 text-center text-xs text-zinc-400 dark:text-zinc-600">
          A game by <span className="font-display font-semibold uppercase tracking-wider">The Brain Maze</span> · No
          timers · No pressure
        </footer>
      </div>
    </MotionConfig>
  );
}
