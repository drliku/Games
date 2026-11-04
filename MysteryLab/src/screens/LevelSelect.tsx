import { Icon, LabIcon } from '../components/Bits';
import { LABS } from '../levels';
import { Progress, isUnlocked, totals } from '../core/storage';

interface Props { progress: Progress; onPick: (id: string) => void; onBack: () => void }

export default function LevelSelect({ progress, onPick, onBack }: Props) {
  const t = totals(progress);
  return (
    <div className="screen levels">
      <header className="topbar">
        <button className="btn btn-icon" onClick={onBack} aria-label="Back to menu"><Icon name="back" /></button>
        <h2>Choose an experiment</h2>
        <span className="pill"><svg width="16" height="16" viewBox="0 0 24 24" className="star on"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" /></svg><span className="num">{t.stars}/{t.maxStars}</span></span>
      </header>
      <div className="lab-grid">
        {LABS.map((lab) => {
          const earned = lab.levels.reduce((s, l) => s + (progress.stars[l.id] ?? 0), 0);
          const done = lab.levels.filter((l) => (progress.stars[l.id] ?? 0) > 0).length;
          const next = lab.levels.find((l) => !(progress.stars[l.id] > 0) && isUnlocked(l, progress));
          return (
            <section key={lab.id} className={`lab-card lab-${lab.id}`}>
              <div className="lab-card-head">
                <div className="lab-icon"><LabIcon lab={lab.id} /></div>
                <div>
                  <span className="code">{lab.code}</span>
                  <h3>{lab.name}</h3>
                  <p>{lab.blurb}</p>
                </div>
                <span className="lab-stars num">{earned}/{lab.levels.length * 3}★</span>
              </div>
              <div className="lab-progress">
                <div className="bar"><div className="bar-fill" style={{ width: `${(done / lab.levels.length) * 100}%` }} /></div>
                <span className="num">{done}/{lab.levels.length}</span>
              </div>
              {next && (
                <button className="btn btn-primary next-up" onClick={() => onPick(next.id)} data-testid={`next-${lab.id}`}>
                  <Icon name="play" size={16} /> <span>Level {next.index}: {next.title}</span>
                </button>
              )}
              <div className="level-grid">
                {lab.levels.map((lv) => {
                  const open = isUnlocked(lv, progress);
                  const s = progress.stars[lv.id] ?? 0;
                  return (
                    <button key={lv.id} className={`level-tile${s ? ' done' : ''}${next?.id === lv.id ? ' current' : ''}`} disabled={!open} onClick={() => onPick(lv.id)}
                      data-testid={`level-${lv.id}`} title={open ? `${lv.index}. ${lv.title}` : 'Locked'}
                      aria-label={`${lab.name} level ${lv.index}: ${lv.title}${open ? `, ${s} stars` : ' (locked)'}`}>
                      <span className="level-num num">{open ? lv.index : <Icon name="lock" size={14} />}</span>
                      <span className="pips" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} className={k < s ? 'on' : ''} />)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
