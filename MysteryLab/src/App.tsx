import { useCallback, useEffect, useState } from 'react';
import MainMenu from './screens/MainMenu';
import LevelSelect from './screens/LevelSelect';
import GameScreen from './screens/GameScreen';
import SettingsPanel from './screens/SettingsPanel';
import { ALL_LEVELS, levelById } from './levels';
import { DEFAULT_PROGRESS, Progress, Settings, isUnlocked, loadProgress, saveProgress } from './core/storage';
import { audio } from './core/audio';

type Screen = { name: 'menu' } | { name: 'levels' } | { name: 'game'; id: string };

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fade, setFade] = useState(0);

  useEffect(() => { saveProgress(progress); }, [progress]);
  useEffect(() => { audio.configure(progress.settings); }, [progress.settings]);

  // browsers only allow sound after the first tap or key press
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);

  const go = (s: Screen) => { setFade((f) => f + 1); setScreen(s); };

  const onComplete = useCallback((id: string, stars: number, moves: number) => {
    setProgress((p) => ({
      ...p,
      stars: { ...p.stars, [id]: Math.max(stars, p.stars[id] ?? 0) },
      bestMoves: { ...p.bestMoves, [id]: Math.min(moves, p.bestMoves[id] ?? Infinity) },
    }));
  }, []);

  const setSettings = (s: Settings) => setProgress((p) => ({ ...p, settings: s }));

  const nextUnplayed = ALL_LEVELS.find((l) => !(progress.stars[l.id] > 0) && isUnlocked(l, progress));
  const anyDone = ALL_LEVELS.some((l) => progress.stars[l.id] > 0);
  const playLabel = !anyDone ? 'Play' : nextUnplayed ? 'Continue' : 'Play again';

  const level = screen.name === 'game' ? levelById(screen.id) : undefined;

  return (
    <div className="app" key={fade}>
      {screen.name === 'menu' && (
        <MainMenu progress={progress} playLabel={playLabel}
          onPlay={() => { audio.play('click'); go(nextUnplayed ? { name: 'game', id: nextUnplayed.id } : { name: 'levels' }); }}
          onLevels={() => { audio.play('click'); go({ name: 'levels' }); }}
          onSettings={() => { audio.play('click'); setSettingsOpen(true); }} />
      )}
      {screen.name === 'levels' && (
        <LevelSelect progress={progress} onBack={() => go({ name: 'menu' })}
          onPick={(id) => { audio.play('click'); go({ name: 'game', id }); }} />
      )}
      {screen.name === 'game' && level && (
        <GameScreen level={level} bestStars={progress.stars[level.id] ?? 0} onComplete={onComplete}
          onExit={() => go({ name: 'levels' })} onGo={(id) => setScreen({ name: 'game', id })}
          onSettings={() => setSettingsOpen(true)}
          canPlay={(id) => { const l = levelById(id); return !!l && isUnlocked(l, progress); }} />
      )}
      {settingsOpen && (
        <SettingsPanel settings={progress.settings} onChange={setSettings} onClose={() => setSettingsOpen(false)}
          onResetProgress={() => setProgress((p) => ({ ...DEFAULT_PROGRESS, settings: p.settings }))} />
      )}
    </div>
  );
}
