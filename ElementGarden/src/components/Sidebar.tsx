import { memo, useMemo, useState } from 'react';
import { ELEMENT_MAP } from '../data/elements';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import type { CategoryId } from '../engine/types';
import { Icon } from './Icon';

type Filter = 'all' | 'favorites' | CategoryId;
type Sort = 'recent' | 'az' | 'category';

interface Props {
  inventory: string[];
  favorites: string[];
  title: string;
  totalLabel: string;
  open: boolean;
  onToggleOpen(): void;
  onItemPointerDown(e: React.PointerEvent, id: string): void;
  onItemActivate(id: string): void;
  onToggleFavorite(id: string): void;
  onInfo(id: string): void;
}

export const Sidebar = memo(function Sidebar(props: Props) {
  const { inventory, favorites } = props;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('recent');

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const order = useMemo(() => new Map(inventory.map((id, i) => [id, i])), [inventory]);
  const recent = useMemo(() => inventory.slice(4).slice(-8).reverse(), [inventory]);

  const countsByCat = useMemo(() => {
    const m: Partial<Record<CategoryId, number>> = {};
    for (const id of inventory) {
      const c = ELEMENT_MAP[id]?.category;
      if (c) m[c] = (m[c] ?? 0) + 1;
    }
    return m;
  }, [inventory]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = inventory.filter((id) => ELEMENT_MAP[id]);
    if (filter === 'favorites') list = list.filter((id) => favSet.has(id));
    else if (filter !== 'all') list = list.filter((id) => ELEMENT_MAP[id].category === filter);
    if (q) list = list.filter((id) => ELEMENT_MAP[id].name.toLowerCase().includes(q));
    const byName = (a: string, b: string) => ELEMENT_MAP[a].name.localeCompare(ELEMENT_MAP[b].name);
    if (sort === 'az') list = [...list].sort(byName);
    else if (sort === 'recent') list = [...list].sort((a, b) => order.get(b)! - order.get(a)!);
    else {
      const ci = (id: string) => CATEGORIES.findIndex((c) => c.id === ELEMENT_MAP[id].category);
      list = [...list].sort((a, b) => ci(a) - ci(b) || byName(a, b));
    }
    return list;
  }, [inventory, filter, query, sort, favSet, order]);

  return (
    <aside className={`sidebar ${props.open ? 'open' : ''}`} data-dropzone="remove">
      <button className="sheet-handle" onClick={props.onToggleOpen} aria-label={props.open ? 'Collapse elements' : 'Expand elements'}>
        <span />
      </button>
      <div className="sidebar-head">
        <div className="sidebar-title">
          <h2>{props.title}</h2>
          <span className="count-pill">{props.totalLabel}</span>
        </div>
        <label className="search">
          <Icon name="search" size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${inventory.length} elements…`}
            aria-label="Search elements"
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <Icon name="x" size={14} />
            </button>
          )}
        </label>
        <div className="chips" role="tablist" aria-label="Filter elements">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')} label="All" />
          <Chip
            active={filter === 'favorites'}
            onClick={() => setFilter('favorites')}
            label={<><Icon name="star" size={12} filled /> {favorites.length || ''}</>}
            title="Favourites"
          />
          {CATEGORIES.filter((c) => countsByCat[c.id]).map((c) => (
            <Chip
              key={c.id}
              active={filter === c.id}
              onClick={() => setFilter(filter === c.id ? 'all' : c.id)}
              label={c.emoji}
              title={`${c.name} (${countsByCat[c.id]})`}
              color={c.color}
            />
          ))}
        </div>
        <div className="sort-row">
          <span className="muted small">
            {filter === 'all' ? 'All elements' : filter === 'favorites' ? 'Favourites' : CATEGORY_MAP[filter].name} · {items.length}
          </span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort elements">
            <option value="recent">Newest</option>
            <option value="az">A–Z</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      {recent.length > 0 && !query && filter === 'all' && (
        <div className="recent">
          <span className="muted small">Recently discovered</span>
          <div className="recent-row">
            {recent.map((id) => (
              <button
                key={id}
                className="recent-chip"
                style={{ ['--accent' as string]: CATEGORY_MAP[ELEMENT_MAP[id].category].color }}
                onPointerDown={(e) => props.onItemPointerDown(e, id)}
                onKeyDown={(e) => e.key === 'Enter' && props.onItemActivate(id)}
                title={ELEMENT_MAP[id].name}
              >
                {ELEMENT_MAP[id].emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="element-list">
        {items.map((id) => (
          <SidebarItem
            key={id}
            id={id}
            fav={favSet.has(id)}
            onPointerDown={props.onItemPointerDown}
            onActivate={props.onItemActivate}
            onToggleFavorite={props.onToggleFavorite}
            onInfo={props.onInfo}
          />
        ))}
        {items.length === 0 && (
          <div className="empty-list">
            {filter === 'favorites' ? 'Tap ☆ on an element to keep it here.' : 'Nothing matches yet — keep experimenting!'}
          </div>
        )}
      </div>
    </aside>
  );
});

function Chip({ active, onClick, label, title, color }: { active: boolean; onClick(): void; label: React.ReactNode; title?: string; color?: string }) {
  return (
    <button
      className={`chip ${active ? 'active' : ''}`}
      onClick={onClick}
      title={title}
      aria-label={title}
      role="tab"
      aria-selected={active}
      style={color ? { ['--accent' as string]: color } : undefined}
    >
      {label}
    </button>
  );
}

interface ItemProps {
  id: string;
  fav: boolean;
  onPointerDown(e: React.PointerEvent, id: string): void;
  onActivate(id: string): void;
  onToggleFavorite(id: string): void;
  onInfo(id: string): void;
}

const SidebarItem = memo(function SidebarItem({ id, fav, onPointerDown, onActivate, onToggleFavorite, onInfo }: ItemProps) {
  const el = ELEMENT_MAP[id];
  const color = CATEGORY_MAP[el.category].color;
  const stop = (e: React.PointerEvent) => e.stopPropagation();
  return (
    <div
      className="element-item"
      role="button"
      tabIndex={0}
      style={{ ['--accent' as string]: color }}
      onPointerDown={(e) => onPointerDown(e, id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivate(id);
        }
      }}
      aria-label={`${el.name}. Drag onto the canvas or press Enter to add.`}
    >
      <span className="item-emoji">{el.emoji}</span>
      <span className="item-name">{el.name}</span>
      <button
        className={`item-btn fav ${fav ? 'on' : ''}`}
        onPointerDown={stop}
        onClick={() => onToggleFavorite(id)}
        aria-label={fav ? `Unfavourite ${el.name}` : `Favourite ${el.name}`}
        aria-pressed={fav}
      >
        <Icon name="star" size={14} filled={fav} />
      </button>
      <button className="item-btn" onPointerDown={stop} onClick={() => onInfo(id)} aria-label={`About ${el.name}`}>
        <Icon name="info" size={14} />
      </button>
    </div>
  );
});
