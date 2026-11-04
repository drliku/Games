import { LEVEL_COUNT } from '../engine/levels';
import { IconBook, IconCheck, IconFlame, IconGear, IconTrophy } from './Icons';

interface Props {
  continueLevel: number;
  started: boolean;
  dailyDone: boolean;
  streak: number;
  onContinue: () => void;
  onJourney: () => void;
  onZen: () => void;
  onDaily: () => void;
  onAchievements: () => void;
  onLearn: () => void;
  onSettings: () => void;
}

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 120 80" aria-hidden="true">
      <path className="logo-track" d="M20 20 H80 A20 20 0 0 1 100 40 V60 H40 A20 20 0 0 1 20 40 Z" />
      <path className="logo-flow" d="M20 20 H80 A20 20 0 0 1 100 40 V60 H40 A20 20 0 0 1 20 40 Z" />
      <rect className="logo-bat" x="11" y="26" width="18" height="18" rx="5" />
      <circle className="logo-bulb-halo" cx="100" cy="46" r="18" />
      <circle className="logo-bulb" cx="100" cy="46" r="8" />
    </svg>
  );
}

export function Menu(p: Props) {
  return (
    <div className="menu">
      <Logo />
      <h1 className="brand">Circuit Flow</h1>
      <p className="tagline">Close the loop. Light the way.</p>

      <div className="menu-buttons">
        <button className="btn primary big" onClick={p.onContinue} autoFocus>
          {p.started ? (p.continueLevel > LEVEL_COUNT ? 'Journey complete' : `Continue · Level ${p.continueLevel}`) : 'Play'}
        </button>
        <div className="mode-row">
          <button className="mode-card" onClick={p.onJourney}>
            <span className="mode-name">Journey</span>
            <span className="mode-desc">{LEVEL_COUNT} levels</span>
          </button>
          <button className="mode-card" onClick={p.onZen}>
            <span className="mode-name">Zen</span>
            <span className="mode-desc">Endless, no pressure</span>
          </button>
          <button className="mode-card" onClick={p.onDaily}>
            <span className="mode-name">
              Daily {p.dailyDone && <span className="done-badge"><IconCheck /></span>}
            </span>
            <span className="mode-desc">
              {p.streak > 0 ? (
                <>
                  <IconFlame /> {p.streak}-day streak
                </>
              ) : (
                'One puzzle a day'
              )}
            </span>
          </button>
        </div>
      </div>

      <div className="menu-icons">
        <button className="icon-btn labeled" onClick={p.onAchievements}>
          <IconTrophy />
          <span>Awards</span>
        </button>
        <button className="icon-btn labeled" onClick={p.onLearn}>
          <IconBook />
          <span>Learn</span>
        </button>
        <button className="icon-btn labeled" onClick={p.onSettings}>
          <IconGear />
          <span>Settings</span>
        </button>
      </div>
      <p className="credit">
        A <b>Brain Maze</b> game
      </p>
    </div>
  );
}
