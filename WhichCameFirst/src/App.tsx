import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlay } from './components/HowToPlay';
import { useGame } from './hooks/useGame';

export default function App() {
  const game = useGame();
  const [helpOpen, setHelpOpen] = useState(false);
  const closeHelp = useCallback(() => setHelpOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <Header onHome={game.goHome} onHowToPlay={() => setHelpOpen(true)} />
        <AnimatePresence mode="wait">
          <motion.div
            key={game.screen}
            className="flex-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {game.screen === 'home' ? (
              <HomeScreen onStart={game.start} resuming={game.round > 1 || game.answer !== null} />
            ) : (
              <GameScreen game={game} shortcutsEnabled={!helpOpen} />
            )}
          </motion.div>
        </AnimatePresence>
        <footer className="flex flex-col items-center gap-3 px-4 pb-8 pt-4 text-center text-xs text-ink-soft/70 dark:text-ink-softdark/70">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold uppercase tracking-wider text-ink-soft dark:text-ink-softdark">
              A game by
            </span>
            <img
              src={`${import.meta.env.BASE_URL}brain-maze-logo.png`}
              alt="The Brain Maze"
              className="h-9 w-auto"
              width={118}
              height={36}
            />
          </div>
          <p>Dates mark one clearly defined milestone per invention. Sources: Wikipedia · Images: Wikimedia Commons.</p>
        </footer>
        <HowToPlay open={helpOpen} onClose={closeHelp} />
      </div>
    </MotionConfig>
  );
}
