import { LEVELS, type Tier } from '../engine/levels';
import type { Progress } from '../progress';
import { IconBack, IconLock, IconStar } from './Icons';

interface Props {
  progress: Progress;
  onBack: () => void;
  onPlay: (n: number) => void;
}

const TIERS: { tier: Tier; blurb: string }[] = [
  { tier: 'Beginner', blurb: 'Closed loops' },
  { tier: 'Intermediate', blurb: 'Series & parallel' },
  { tier: 'Advanced', blurb: 'Switches & shorts' },
  { tier: 'Expert', blurb: 'Big boards' },
];

export function LevelSelect({ progress, onBack, onPlay }: Props) {
  const total = Object.values(progress.levels).reduce((a, l) => a + l.stars, 0);
  return (
    <div className="levels">
      <header className="topbar">
        <button className="icon-btn" onClick={onBack} aria-label="Back to menu">
          <IconBack />
        </button>
        <div className="title-block">
          <div className="title">Journey</div>
          <div className="subtitle">
            {total} / {LEVELS.length * 3} stars
          </div>
        </div>
        <span className="icon-btn-spacer" />
      </header>
      <div className="tiers">
        {TIERS.map(({ tier, blurb }) => (
          <section key={tier} className="tier">
            <h2>
              {tier} <span>{blurb}</span>
            </h2>
            <div className="level-grid">
              {LEVELS.filter((l) => l.tier === tier).map((l) => {
                const locked = l.number > progress.unlocked;
                const rec = progress.levels[l.number];
                return (
                  <button
                    key={l.number}
                    className={`level-btn ${locked ? 'locked' : ''} ${rec ? 'done' : ''} ${l.number === progress.unlocked && !rec ? 'current' : ''}`}
                    disabled={locked}
                    onClick={() => onPlay(l.number)}
                    aria-label={`Level ${l.number}${locked ? ', locked' : rec ? `, ${rec.stars} stars` : ''}`}
                  >
                    {locked ? <IconLock /> : <span className="level-num">{l.number}</span>}
                    {rec && (
                      <span className="level-stars">
                        {[1, 2, 3].map((i) => (
                          <IconStar key={i} filled={i <= rec.stars} size={10} />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
