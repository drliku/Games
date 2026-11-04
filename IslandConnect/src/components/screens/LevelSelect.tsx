import { DIFFICULTY_INFO, type LevelDef } from '../../logic/levels';
import { IconBack, IconCheck, IconLock } from '../ui/Icons';

interface LevelSelectProps {
  levels: LevelDef[];
  completed: Set<string>;
  isUnlocked: (index: number) => boolean;
  onPick: (index: number) => void;
  onBack: () => void;
}

const GROUPS = ['easy', 'medium', 'hard'] as const;

export function LevelSelect({ levels, completed, isUnlocked, onPick, onBack }: LevelSelectProps) {
  return (
    <main className="screen levels">
      <header className="topbar">
        <button className="icon-btn" onClick={onBack} aria-label="Back to menu">
          <IconBack />
        </button>
        <h2>Choose an island</h2>
        <span className="topbar-spacer" />
      </header>
      <div className="levels-scroll">
        {GROUPS.map((g) => {
          const group = levels.filter((l) => l.difficulty === g);
          const done = group.filter((l) => completed.has(l.id)).length;
          return (
            <section key={g} className={`level-group ${g}`}>
              <div className="group-head">
                <h3>
                  {DIFFICULTY_INFO[g].region}
                  <span className={`chip ${g}`}>{DIFFICULTY_INFO[g].label}</span>
                </h3>
                <span className="group-progress">
                  {done} / {group.length}
                </span>
              </div>
              <div className="level-grid">
                {group.map((l) => {
                  const index = l.number - 1;
                  const unlocked = isUnlocked(index);
                  const isDone = completed.has(l.id);
                  return (
                    <button
                      key={l.id}
                      className={`level-tile ${isDone ? 'done' : ''} ${unlocked ? '' : 'locked'}`}
                      disabled={!unlocked}
                      onClick={() => onPick(index)}
                      title={unlocked ? `${l.title} · ${l.puzzle.islands.length} islands` : 'Solve the previous level to unlock'}
                    >
                      <span className="tile-num">{unlocked ? l.number : <IconLock />}</span>
                      {unlocked && <span className="tile-name">{l.title}</span>}
                      {isDone && (
                        <span className="tile-check">
                          <IconCheck size={13} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
