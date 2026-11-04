import { useCallback, useEffect, useMemo, useState } from 'react';
import { achievementById, grantAchievements } from './achievements';
import { sound } from './audio';
import { AchievementsModal, LearnModal, SettingsModal } from './components/Modals';
import { GameScreen, type SolvedInfo } from './components/GameScreen';
import { IconShuffle, IconTrophy } from './components/Icons';
import { LevelSelect } from './components/LevelSelect';
import { Menu } from './components/Menu';
import { dailyPuzzle, dateKey, liveStreak, recordDaily } from './engine/daily';
import type { Snapshot } from './engine/game';
import { zenPuzzle } from './engine/generator';
import { getLevel, LEVEL_COUNT, LEVELS } from './engine/levels';
import { clearProgress, defaultProgress, loadProgress, saveProgress, type Progress } from './progress';

type Screen = { name: 'menu' } | { name: 'levels' } | { name: 'journey'; level: number } | { name: 'zen' } | { name: 'daily' };
type ModalName = 'settings' | 'awards' | 'learn' | null;

const ZEN_SIZES = [4, 5, 6, 7, 8];
const MAX_SAVED = 8;

// A rotating pool of facts for Zen and Daily puzzles.
const FACT_POOL = LEVELS.map((l) => l.fact!).filter(Boolean);

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [modal, setModal] = useState<ModalName>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [today] = useState(() => dateKey());

  const update = useCallback((fn: (p: Progress) => Progress, extraAwards: string[] = []) => {
    setProgress((p) => {
      const { progress: next, earned } = grantAchievements(fn(p), extraAwards);
      if (earned.length) {
        window.setTimeout(() => {
          for (const id of earned) {
            const tid = Date.now() + Math.random();
            setToasts((t) => [...t, { id: tid, text: achievementById(id)!.title }]);
            window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== tid)), 3200);
          }
        }, 1200);
      }
      return next;
    });
  }, []);

  useEffect(() => saveProgress(progress), [progress]);

  const { settings } = progress;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'light' ? '#fdf9f8' : '#19224a');
    sound.setSfx(settings.sound);
    sound.setMusic(settings.music);
  }, [settings]);

  // Audio is created only after the first user gesture.
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const puzzle = useMemo(() => {
    if (screen.name === 'journey') return getLevel(screen.level);
    if (screen.name === 'zen') return zenPuzzle(progress.zen.size, progress.zen.seed);
    if (screen.name === 'daily') return dailyPuzzle(today);
    return null;
  }, [screen, progress.zen.size, progress.zen.seed, today]);

  const saveSnap = useCallback(
    (snap: Snapshot | null, id: string) =>
      update((p) => {
        const inProgress = { ...p.inProgress };
        delete inProgress[id];
        if (snap) inProgress[id] = snap;
        const keys = Object.keys(inProgress);
        for (const k of keys.slice(0, Math.max(0, keys.length - MAX_SAVED))) delete inProgress[k];
        return { ...p, inProgress };
      }),
    [update],
  );

  const onSolved = (info: SolvedInfo) => {
    const s = screen;
    update((p) => {
      const stats = {
        solved: p.stats.solved + 1,
        parSolves: p.stats.parSolves + (info.moves <= info.par ? 1 : 0),
        noHintAdvanced: p.stats.noHintAdvanced + (s.name === 'journey' && s.level >= 13 && !info.hintsUsed ? 1 : 0),
      };
      if (s.name === 'journey') {
        const old = p.levels[s.level];
        return {
          ...p,
          stats,
          levels: {
            ...p.levels,
            [s.level]: { best: Math.min(old?.best ?? Infinity, info.moves), stars: Math.max(old?.stars ?? 0, info.stars) },
          },
          unlocked: Math.max(p.unlocked, Math.min(LEVEL_COUNT, s.level + 1)),
          lastLevel: Math.max(p.lastLevel, s.level + 1),
        };
      }
      if (s.name === 'zen') return { ...p, stats, zen: { ...p.zen, solved: p.zen.solved + 1 } };
      if (s.name === 'daily') return { ...p, stats, daily: recordDaily(p.daily, today) };
      return p;
    });
  };

  const startJourney = (n: number) => setScreen({ name: 'journey', level: Math.min(n, LEVEL_COUNT) });
  const newZen = (size = progress.zen.size) =>
    update((p) => ({ ...p, zen: { ...p.zen, size, seed: Math.floor(Math.random() * 1e9) } }));

  let content: JSX.Element;
  if (screen.name === 'menu') {
    content = (
      <Menu
        continueLevel={progress.lastLevel}
        started={progress.stats.solved > 0 || Object.keys(progress.inProgress).length > 0}
        dailyDone={progress.daily.completed.includes(today)}
        streak={liveStreak(progress.daily, today)}
        onContinue={() => (progress.lastLevel > LEVEL_COUNT ? setScreen({ name: 'levels' }) : startJourney(progress.lastLevel))}
        onJourney={() => setScreen({ name: 'levels' })}
        onZen={() => setScreen({ name: 'zen' })}
        onDaily={() => setScreen({ name: 'daily' })}
        onAchievements={() => setModal('awards')}
        onLearn={() => setModal('learn')}
        onSettings={() => setModal('settings')}
      />
    );
  } else if (screen.name === 'levels') {
    content = <LevelSelect progress={progress} onBack={() => setScreen({ name: 'menu' })} onPlay={startJourney} />;
  } else {
    const p = puzzle!;
    const common = {
      puzzle: p,
      saved: progress.inProgress[p.id],
      paused: modal !== null,
      reducedMotion: settings.reducedMotion,
      onSolved,
      onSnapshot: (snap: Snapshot | null) => saveSnap(snap, p.id),
      onShort: () => update((x) => x, ['spark']),
      onSettings: () => setModal('settings'),
      onTutorialDone: () => update((x) => ({ ...x, tutorialDone: true })),
    };
    const pooled = FACT_POOL[p.seed % FACT_POOL.length];
    if (screen.name === 'journey') {
      const info = LEVELS[screen.level - 1];
      const last = screen.level >= LEVEL_COUNT;
      content = (
        <GameScreen
          key={p.id}
          {...common}
          title={`Level ${screen.level}`}
          subtitle={`${info.tier} · ${p.w}×${p.h}`}
          intro={info.intro}
          fact={info.fact}
          tutorial={screen.level === 1 && !progress.tutorialDone}
          nextLabel={last ? 'All levels' : 'Next level'}
          secondary={last ? undefined : { label: 'Levels', onClick: () => setScreen({ name: 'levels' }) }}
          onBack={() => setScreen({ name: 'levels' })}
          onNext={() => (last ? setScreen({ name: 'levels' }) : startJourney(screen.level + 1))}
        />
      );
    } else if (screen.name === 'zen') {
      content = (
        <GameScreen
          key={p.id}
          {...common}
          title="Zen"
          subtitle={`${progress.zen.solved} solved · no timer, no pressure`}
          fact={p.seed % 3 === 0 ? pooled : undefined}
          tutorial={false}
          nextLabel="Next puzzle"
          headerExtra={
            <div className="size-picker" role="radiogroup" aria-label="Grid size">
              {ZEN_SIZES.map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={progress.zen.size === s}
                  className={progress.zen.size === s ? 'chip on' : 'chip'}
                  onClick={() => newZen(s)}
                >
                  {s}×{s}
                </button>
              ))}
              <button className="chip" onClick={() => newZen()} aria-label="New puzzle">
                <IconShuffle />
              </button>
            </div>
          }
          onBack={() => setScreen({ name: 'menu' })}
          onNext={() => newZen()}
        />
      );
    } else {
      const done = progress.daily.completed.includes(today);
      const streak = liveStreak(progress.daily, today);
      const nice = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
      content = (
        <GameScreen
          key={p.id}
          {...common}
          title="Daily Challenge"
          subtitle={`${nice}${done ? ' · solved' : ''}${streak ? ` · ${streak}-day streak` : ''}`}
          fact={pooled}
          tutorial={false}
          nextLabel="Back to menu"
          onBack={() => setScreen({ name: 'menu' })}
          onNext={() => setScreen({ name: 'menu' })}
        />
      );
    }
  }

  const screenKey = screen.name === 'journey' ? 'game' : screen.name;

  return (
    <div className="app">
      <main key={screenKey} className="screen">
        {content}
      </main>

      {modal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={(s) => update((p) => ({ ...p, settings: s }))}
          onClose={() => setModal(null)}
          onReplayTutorial={() => {
            update((p) => ({ ...p, tutorialDone: false, inProgress: {} }));
            setModal(null);
            setScreen({ name: 'journey', level: 1 });
          }}
          onResetProgress={() => {
            clearProgress();
            setProgress({ ...defaultProgress(), settings });
            setModal(null);
            setScreen({ name: 'menu' });
          }}
        />
      )}
      {modal === 'awards' && <AchievementsModal progress={progress} onClose={() => setModal(null)} />}
      {modal === 'learn' && <LearnModal progress={progress} onClose={() => setModal(null)} />}

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <IconTrophy />
            <span>
              <small>Award unlocked</small>
              {t.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
