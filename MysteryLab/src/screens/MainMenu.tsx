import LabBackground from '../components/LabBackground';
import { BrandMark, Icon } from '../components/Bits';
import { Progress, totals } from '../core/storage';

interface Props {
  progress: Progress;
  onPlay: () => void;
  onLevels: () => void;
  onSettings: () => void;
  playLabel: string;
}

export default function MainMenu({ progress, onPlay, onLevels, onSettings, playLabel }: Props) {
  const t = totals(progress);
  const pct = Math.round((t.stars / t.maxStars) * 100);
  return (
    <div className="screen menu">
      <LabBackground />
      <div className="menu-card">
        <BrandMark size={30} />
        <h1 className="title" aria-label="Mystery Lab">
          <span className="word">{'MYSTERY'.split('').map((c, i) => <span key={i} style={{ animationDelay: `${i * 0.06}s` }}>{c}</span>)}</span>
          <br />
          <span className="word">{'LAB'.split('').map((c, i) => <span key={i} className="title-lab" style={{ animationDelay: `${0.45 + i * 0.08}s` }}>{c}</span>)}</span>
        </h1>
        <p className="tagline">Bend light. Steer steel. Route water. Wire circuits.</p>
        <div className="menu-actions">
          <button className="btn btn-primary btn-big" onClick={onPlay} data-testid="play">
            <Icon name="play" size={22} /> {playLabel}
          </button>
          <div className="menu-row">
            <button className="btn" onClick={onLevels} data-testid="levels"><Icon name="grid" /> Levels</button>
            <button className="btn" onClick={onSettings} data-testid="settings"><Icon name="gear" /> Settings</button>
          </div>
        </div>
        <div className="progress-block" aria-label="Your progress">
          <div className="progress-row">
            <span><b className="num">{t.done}</b>/{t.levels} experiments</span>
            <span className="star-count"><svg width="16" height="16" viewBox="0 0 24 24" className="star on"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" /></svg><b className="num">{t.stars}</b>/{t.maxStars}</span>
          </div>
          <div className="bar"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
    </div>
  );
}
