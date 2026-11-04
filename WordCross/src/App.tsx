import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Home from './pages/Home';
import Game from './pages/Game';
import PuzzleSelect from './pages/PuzzleSelect';
import SettingsModal from './components/SettingsModal';
import HowToPlayModal from './components/HowToPlayModal';
import { useSettings } from './hooks/usePuzzleProgress';

export type Screen = { name: 'home' } | { name: 'select' } | { name: 'game'; id: string };

export interface Nav {
  go: (screen: Screen) => void;
  openSettings: () => void;
  openHelp: () => void;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [modal, setModal] = useState<'settings' | 'help' | null>(null);
  const [settings] = useSettings();

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const nav: Nav = {
    go: setScreen,
    openSettings: () => setModal('settings'),
    openHelp: () => setModal('help'),
  };

  const key = screen.name === 'game' ? `game-${screen.id}` : screen.name;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-bg h-full overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={key}
            className="h-full"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {screen.name === 'home' && <Home nav={nav} />}
            {screen.name === 'select' && <PuzzleSelect nav={nav} />}
            {screen.name === 'game' && <Game nav={nav} puzzleId={screen.id} />}
          </motion.div>
        </AnimatePresence>
        <SettingsModal open={modal === 'settings'} onClose={() => setModal(null)} />
        <HowToPlayModal open={modal === 'help'} onClose={() => setModal(null)} />
      </div>
    </MotionConfig>
  );
}
