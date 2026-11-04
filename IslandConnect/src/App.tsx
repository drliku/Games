import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameScreen } from './components/screens/GameScreen';
import { HowToPlay } from './components/screens/HowToPlay';
import { LevelSelect } from './components/screens/LevelSelect';
import { MainMenu } from './components/screens/MainMenu';
import { SettingsModal } from './components/screens/SettingsModal';
import { Ocean } from './components/ui/Ocean';
import { audio } from './game/audio';
import { DEFAULT_SAVE, loadSave, writeSave, type SaveData, type Settings } from './game/storage';
import { dailyPuzzle, dailyStreak, formatDate, todayKey } from './logic/daily';
import { DIFFICULTY_INFO, LEVELS } from './logic/levels';
import type { Bridges } from './logic/types';

type Screen = { kind: 'menu' } | { kind: 'levels' } | { kind: 'level'; index: number } | { kind: 'daily'; date: string };

const CHEERS = ['Beautifully connected!', 'All islands linked!', 'Smooth sailing!', 'A perfect archipelago!', 'Bridges complete!'];

export default function App() {
  const [save, setSave] = useState<SaveData>(loadSave);
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' });
  const [modal, setModal] = useState<'settings' | 'help' | null>(null);

  useEffect(() => writeSave(save), [save]);

  // Theme
  useEffect(() => {
    const root = document.documentElement;
    if (save.settings.theme === 'auto') delete root.dataset.theme;
    else root.dataset.theme = save.settings.theme;
  }, [save.settings.theme]);

  // Audio settings, and unlocking audio on the first gesture (browser requirement).
  useEffect(() => {
    audio.setSfx(save.settings.sfx);
    audio.setMusic(save.settings.music);
  }, [save.settings.sfx, save.settings.music]);
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const completed = useMemo(() => new Set(save.completed), [save.completed]);
  const isUnlocked = useCallback(
    (i: number) => i === 0 || completed.has(LEVELS[i].id) || completed.has(LEVELS[i - 1].id),
    [completed],
  );
  const nextIndex = useMemo(() => {
    const i = LEVELS.findIndex((l, idx) => !completed.has(l.id) && isUnlocked(idx));
    return i < 0 ? 0 : i;
  }, [completed, isUnlocked]);

  const today = todayKey();
  const streak = dailyStreak(save.daily);

  const updateSettings = (settings: Settings) => setSave((s) => ({ ...s, settings }));

  const saveProgress = useCallback((id: string, bridges: Bridges) => {
    setSave((s) => {
      const inProgress = { ...s.inProgress };
      if (bridges.every((c) => c === 0)) delete inProgress[id];
      else inProgress[id] = bridges.slice();
      return { ...s, inProgress };
    });
  }, []);

  const go = (s: Screen) => {
    audio.click();
    setScreen(s);
  };

  let content;
  if (screen.kind === 'menu') {
    content = (
      <MainMenu
        nextLevel={nextIndex + 1}
        totalLevels={LEVELS.length}
        completedCount={LEVELS.filter((l) => completed.has(l.id)).length}
        dailyDone={save.daily.includes(today)}
        streak={streak}
        onPlay={() => go({ kind: 'level', index: nextIndex })}
        onLevels={() => go({ kind: 'levels' })}
        onDaily={() => go({ kind: 'daily', date: today })}
        onSettings={() => setModal('settings')}
        onHelp={() => setModal('help')}
      />
    );
  } else if (screen.kind === 'levels') {
    content = (
      <LevelSelect
        levels={LEVELS}
        completed={completed}
        isUnlocked={isUnlocked}
        onPick={(index) => go({ kind: 'level', index })}
        onBack={() => go({ kind: 'menu' })}
      />
    );
  } else if (screen.kind === 'level') {
    const level = LEVELS[screen.index];
    const index = screen.index;
    const last = index === LEVELS.length - 1;
    const diff = DIFFICULTY_INFO[level.difficulty as 'easy' | 'medium' | 'hard'];
    content = (
      <GameScreen
        key={level.id}
        puzzle={level.puzzle}
        heading={`Level ${level.number}`}
        subheading={`${level.title} · ${diff.region}`}
        badge={{ label: diff.label, tone: level.difficulty }}
        tip={level.tip}
        saved={save.inProgress[level.id]}
        showFacts={save.settings.facts}
        completeTitle={CHEERS[index % CHEERS.length]}
        completeDetail={
          last
            ? 'You linked every island in the archipelago. Come back each day for a fresh daily puzzle.'
            : index === 9
              ? 'Calm Shores complete! The Coral Lagoon awaits, with bigger puzzles and more choices.'
              : index === 19
                ? 'Coral Lagoon complete! Ahead lies the Open Sea, where planning matters.'
                : undefined
        }
        next={
          last
            ? { label: 'Daily puzzle', onClick: () => go({ kind: 'daily', date: today }) }
            : { label: 'Next level', onClick: () => go({ kind: 'level', index: index + 1 }) }
        }
        onProgress={(b) => saveProgress(level.id, b)}
        onComplete={() =>
          setSave((s) => {
            const inProgress = { ...s.inProgress };
            delete inProgress[level.id];
            return { ...s, inProgress, completed: s.completed.includes(level.id) ? s.completed : [...s.completed, level.id] };
          })
        }
        onBack={() => go({ kind: 'menu' })}
        onHelp={() => setModal('help')}
      />
    );
  } else {
    const puzzle = dailyPuzzle(screen.date);
    const date = screen.date;
    content = (
      <GameScreen
        key={puzzle.id}
        puzzle={puzzle}
        heading="Daily puzzle"
        subheading={`${formatDate(date)} · ${puzzle.islands.length} islands`}
        badge={{ label: 'Daily', tone: 'daily' }}
        saved={save.inProgress[puzzle.id]}
        showFacts={save.settings.facts}
        completeTitle="Daily puzzle solved!"
        completeDetail={
          save.daily.includes(date)
            ? `Streak: ${dailyStreak(save.daily)} day${dailyStreak(save.daily) === 1 ? '' : 's'}. A new archipelago appears tomorrow.`
            : undefined
        }
        onProgress={(b) => saveProgress(puzzle.id, b)}
        onComplete={() =>
          setSave((s) => {
            const inProgress = { ...s.inProgress };
            delete inProgress[puzzle.id];
            return { ...s, inProgress, daily: s.daily.includes(date) ? s.daily : [...s.daily, date] };
          })
        }
        onBack={() => go({ kind: 'menu' })}
        onHelp={() => setModal('help')}
      />
    );
  }

  return (
    <>
      <Ocean />
      <div className="app" key={screen.kind === 'level' ? `level-${screen.index}` : screen.kind}>
        {content}
      </div>
      {modal === 'settings' && (
        <SettingsModal
          settings={save.settings}
          onChange={updateSettings}
          onResetProgress={() => setSave((s) => ({ ...structuredClone(DEFAULT_SAVE), settings: s.settings }))}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'help' && <HowToPlay onClose={() => setModal(null)} />}
    </>
  );
}
