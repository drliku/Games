import { useEffect, useMemo, useState } from 'react';
import { ELEMENTS, ELEMENT_MAP, STARTERS } from '../data/elements';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { recipeBook, pairKey } from '../engine/recipeBook';
import type { CategoryId } from '../engine/types';
import type { SaveData } from '../engine/save';
import { Modal } from './Modal';
import { ElementChip } from './ElementChip';
import { Icon } from './Icon';

interface Props {
  save: SaveData;
  selected: string | null;
  onSelect(id: string | null): void;
  onClose(): void;
  onAddToCanvas(id: string): void;
  onRead(id: string): void;
}

export function Encyclopedia({ save, selected, onSelect, onClose, onAddToCanvas, onRead }: Props) {
  const discovered = useMemo(() => new Set(save.discovered), [save.discovered]);
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (selected && discovered.has(selected)) onRead(selected);
  }, [selected, discovered, onRead]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELEMENTS.filter((e) => (cat === 'all' || e.category === cat) && (!q || (discovered.has(e.id) && e.name.toLowerCase().includes(q))));
  }, [cat, query, discovered]);

  const catStats = useMemo(
    () =>
      CATEGORIES.map((c) => {
        const all = ELEMENTS.filter((e) => e.category === c.id);
        return { c, total: all.length, have: all.filter((e) => discovered.has(e.id)).length };
      }),
    [discovered],
  );

  const sel = selected && discovered.has(selected) ? ELEMENT_MAP[selected] : null;

  return (
    <Modal title={<><Icon name="book" /> Encyclopedia</>} onClose={onClose} wide className="encyclopedia">
      <div className={`ency ${sel ? 'has-detail' : ''}`}>
        <div className="ency-browse">
          <div className="ency-stats">
            <div className="big-stat">
              <strong>{save.discovered.length}</strong>
              <span>of {ELEMENTS.length} elements discovered</span>
            </div>
            <div className="cat-bars">
              {catStats.map(({ c, total, have }) => (
                <button
                  key={c.id}
                  className={`cat-bar ${cat === c.id ? 'active' : ''}`}
                  onClick={() => setCat(cat === c.id ? 'all' : c.id)}
                  style={{ ['--accent' as string]: c.color }}
                  title={c.name}
                >
                  <span className="cb-emoji">{c.emoji}</span>
                  <span className="cb-track">
                    <span style={{ width: `${(have / total) * 100}%` }} />
                  </span>
                  <span className="cb-num">
                    {have}/{total}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <label className="search">
            <Icon name="search" size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search discovered entries…" />
          </label>
          <div className="ency-grid">
            {list.map((e) => {
              const known = discovered.has(e.id);
              return (
                <button
                  key={e.id}
                  className={`ency-tile ${known ? '' : 'locked'} ${selected === e.id ? 'active' : ''}`}
                  style={{ ['--accent' as string]: CATEGORY_MAP[e.category].color }}
                  onClick={() => known && onSelect(e.id)}
                  disabled={!known}
                  title={known ? e.name : 'Undiscovered'}
                >
                  <span className="tile-emoji">{known ? e.emoji : '?'}</span>
                  <span className="tile-name">{known ? e.name : '???'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {sel ? (
          <EntryDetail
            key={sel.id}
            id={sel.id}
            save={save}
            discovered={discovered}
            onSelect={onSelect}
            onAddToCanvas={onAddToCanvas}
            onBack={() => onSelect(null)}
          />
        ) : (
          <div className="ency-detail placeholder">
            <span className="placeholder-emoji">📖</span>
            <p>Select a discovered element to read its entry.</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

function EntryDetail({
  id,
  save,
  discovered,
  onSelect,
  onAddToCanvas,
  onBack,
}: {
  id: string;
  save: SaveData;
  discovered: Set<string>;
  onSelect(id: string): void;
  onAddToCanvas(id: string): void;
  onBack(): void;
}) {
  const el = ELEMENT_MAP[id];
  const cat = CATEGORY_MAP[el.category];
  const isStarter = (STARTERS as readonly string[]).includes(id);
  const allRecipes = recipeBook.recipesFor(id);
  const foundKeys = new Set(save.foundRecipes[id] ?? []);
  const found = allRecipes.filter((r) => foundKeys.has(pairKey(r.a, r.b)));
  const hiddenCount = allRecipes.length - found.length;

  const products = recipeBook.recipesUsing(id);
  const knownProducts = [...new Set(products.filter((r) => discovered.has(r.result)).map((r) => r.result))];
  const unknownProducts = new Set(products.filter((r) => !discovered.has(r.result)).map((r) => r.result)).size;

  const related = [
    ...new Set([...found.flatMap((r) => [r.a, r.b]), ...knownProducts].filter((x) => x !== id && discovered.has(x))),
  ];

  const when = save.discoveredAt[id];

  return (
    <article className="ency-detail" style={{ ['--accent' as string]: cat.color }}>
      <button className="back-link" onClick={onBack}>
        ← All entries
      </button>
      <div className="entry-hero">
        <span className="entry-emoji">{el.emoji}</span>
        <div>
          <h3>{el.name}</h3>
          <span className="cat-tag">
            {cat.emoji} {cat.name}
          </span>
        </div>
      </div>
      <p className="entry-desc">{el.description}</p>
      <div className="fact">
        <span className="fact-label">
          <Icon name="sparkle" size={14} /> Did you know?
        </span>
        <p>{el.fact}</p>
      </div>

      <section>
        <h4>Discovered through</h4>
        {isStarter ? (
          <p className="muted">One of the four starting elements.</p>
        ) : found.length ? (
          <ul className="recipe-list">
            {found.map((r) => (
              <li key={r.a + r.b}>
                <ElementChip id={r.a} onClick={onSelect} /> <span className="op">+</span> <ElementChip id={r.b} onClick={onSelect} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Recipe not recorded.</p>
        )}
        {!isStarter && hiddenCount > 0 && (
          <p className="muted small">
            {hiddenCount} other {hiddenCount === 1 ? 'recipe makes' : 'recipes make'} {el.name} — can you find {hiddenCount === 1 ? 'it' : 'them'}?
          </p>
        )}
      </section>

      <section>
        <h4>Related discoveries</h4>
        {related.length ? (
          <div className="chip-wrap">
            {related.map((r) => (
              <ElementChip key={r} id={r} onClick={onSelect} />
            ))}
          </div>
        ) : (
          <p className="muted">Nothing yet.</p>
        )}
        {unknownProducts > 0 && (
          <p className="muted small">
            {el.name} is an ingredient in {unknownProducts} undiscovered {unknownProducts === 1 ? 'element' : 'elements'}.
          </p>
        )}
      </section>

      <footer className="entry-foot">
        {when && !isStarter && <span className="muted small">Discovered {new Date(when).toLocaleDateString()}</span>}
        <button className="btn primary" onClick={() => onAddToCanvas(id)}>
          <Icon name="plusCircle" size={16} /> Add to canvas
        </button>
      </footer>
    </article>
  );
}
