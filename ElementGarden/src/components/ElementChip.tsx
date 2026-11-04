import { ELEMENT_MAP } from '../data/elements';
import { CATEGORY_MAP } from '../data/categories';

interface Props {
  id: string;
  known?: boolean;
  onClick?(id: string): void;
  size?: 'sm' | 'md';
}

/** Small inline element badge. Unknown elements render as a mystery. */
export function ElementChip({ id, known = true, onClick, size = 'sm' }: Props) {
  const el = ELEMENT_MAP[id];
  if (!el) return null;
  const color = CATEGORY_MAP[el.category].color;
  const content = known ? (
    <>
      <span className="ec-emoji">{el.emoji}</span>
      <span className="ec-name">{el.name}</span>
    </>
  ) : (
    <>
      <span className="ec-emoji">❔</span>
      <span className="ec-name">???</span>
    </>
  );
  const cls = `el-chip ${size} ${known ? '' : 'unknown'} ${onClick && known ? 'clickable' : ''}`;
  const style = { ['--accent' as string]: known ? color : '#6b7393' };
  if (onClick && known) {
    return (
      <button className={cls} style={style} onClick={() => onClick(id)}>
        {content}
      </button>
    );
  }
  return (
    <span className={cls} style={style}>
      {content}
    </span>
  );
}
