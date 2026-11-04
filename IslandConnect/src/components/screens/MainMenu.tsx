import { MiniScene } from '../board/MiniScene';
import { IconCalendar, IconCheck, IconGear, IconGrid, IconHelp, IconPlay } from '../ui/Icons';

interface MainMenuProps {
  nextLevel: number;
  totalLevels: number;
  completedCount: number;
  dailyDone: boolean;
  streak: number;
  onPlay: () => void;
  onLevels: () => void;
  onDaily: () => void;
  onSettings: () => void;
  onHelp: () => void;
}

export function MainMenu(p: MainMenuProps) {
  const allDone = p.completedCount >= p.totalLevels;
  return (
    <main className="screen menu">
      <div className="menu-hero">
        <MiniScene
          className="hero-scene"
          width={7}
          height={3}
          seed={2024}
          islands={[
            { x: 0, y: 0, n: 2, state: 'satisfied' },
            { x: 3, y: 0, n: 4, state: 'satisfied' },
            { x: 6, y: 0, n: 1, state: 'satisfied' },
            { x: 0, y: 2, n: 1, state: 'satisfied' },
            { x: 3, y: 2, n: 3, state: 'satisfied' },
            { x: 6, y: 2, n: 1 },
          ]}
          bridges={[
            { a: 0, b: 1, count: 1 },
            { a: 1, b: 2, count: 1 },
            { a: 0, b: 3, count: 1 },
            { a: 1, b: 4, count: 2 },
            { a: 4, b: 5, count: 1 },
          ]}
        />
      </div>
      <h1 className="logo">
        Island <span>Connect</span>
      </h1>
      <p className="tagline">Build bridges. Link the islands. Breathe.</p>

      <nav className="menu-buttons">
        <button className="btn primary big" onClick={p.onPlay}>
          <IconPlay />
          <span>
            {allDone ? 'Play again' : p.completedCount === 0 ? 'Play' : 'Continue'}
            <small>{allDone ? 'All 30 islands linked' : `Level ${p.nextLevel}`}</small>
          </span>
        </button>
        <button className="btn" onClick={p.onLevels}>
          <IconGrid />
          <span>
            Level select
            <small>
              {p.completedCount} / {p.totalLevels} solved
            </small>
          </span>
        </button>
        <button className="btn" onClick={p.onDaily}>
          <IconCalendar />
          <span>
            Daily puzzle
            <small>
              {p.dailyDone ? (
                <>
                  <IconCheck size={13} /> Solved today
                </>
              ) : (
                'A fresh archipelago every day'
              )}
              {p.streak > 1 ? ` · ${p.streak}-day streak` : ''}
            </small>
          </span>
        </button>
        <div className="menu-row">
          <button className="btn small" onClick={p.onSettings}>
            <IconGear /> Settings
          </button>
          <button className="btn small" onClick={p.onHelp}>
            <IconHelp /> How to play
          </button>
        </div>
      </nav>
    </main>
  );
}
