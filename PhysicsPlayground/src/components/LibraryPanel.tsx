import { useStore } from '../store/useStore';
import { LIBRARY, type LibraryCategory } from '../physics/catalog';
import { BASIC_TOOLS, CONNECTORS, sameTool } from './tools';
import { ItemIcon, JointIcon } from './ItemIcon';
import { Segmented, cx } from './ui';
import { canvasHandle } from '../canvas/PlaygroundCanvas';
import type { Tool } from '../types';

const CATEGORIES: { id: LibraryCategory; label: string }[] = [
  { id: 'Shapes', label: 'Shapes' },
  { id: 'Build', label: 'Surfaces' },
  { id: 'Mechanics', label: 'Mechanics' },
  { id: 'Forces', label: 'Forces & effects' },
];

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 px-1 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-600">{children}</h3>;
}

/** Object library, building tools and connectors. Used in the sidebar and the mobile sheet. */
export function LibraryPanel({ onPicked }: { onPicked?: () => void }) {
  const tool = useStore((s) => s.tool);
  const setTool = useStore((s) => s.setTool);
  const drawStatic = useStore((s) => s.drawStatic);
  const drawThickness = useStore((s) => s.drawThickness);
  const setDrawOptions = useStore((s) => s.setDrawOptions);

  const pick = (t: Tool) => {
    setTool(sameTool(tool, t) && t.type !== 'select' ? { type: 'select' } : t);
    onPicked?.();
  };

  const placeAtCenter = (id: string) => {
    const st = useStore.getState();
    const item = LIBRARY.find((i) => i.id === id);
    if (!item) return;
    st.addPrefab(item.create({ x: st.camera.x, y: st.camera.y - 60 }));
    st.setTool({ type: 'select' });
    onPicked?.();
    canvasHandle.canvas?.focus();
  };

  return (
    <div className="space-y-5 p-3">
      <div>
        <Heading>Tools</Heading>
        <div className="grid grid-cols-4 gap-1.5">
          {BASIC_TOOLS.map((t) => {
            const Icon = t.icon;
            const active = sameTool(tool, t.tool);
            return (
              <button
                key={t.label}
                type="button"
                title={`${t.label} (${t.key})`}
                onClick={() => pick(t.tool)}
                className={cx(
                  'flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium transition-all active:scale-95',
                  active ? 'bg-indigo-500 text-white shadow-soft' : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {t.label.split(' ')[0]}
              </button>
            );
          })}
        </div>
        {tool.type === 'draw' && (
          <div className="mt-2.5 space-y-2.5 rounded-xl bg-amber-50/60 p-2.5 ring-1 ring-amber-100">
            <Segmented
              size="sm"
              value={drawStatic ? 'static' : 'dynamic'}
              onChange={(v) => setDrawOptions({ drawStatic: v === 'static' })}
              options={[
                { value: 'static', label: 'Fixed', title: 'Drawn shapes stay in place (ramps, tracks)' },
                { value: 'dynamic', label: 'Dynamic', title: 'Drawn shapes fall and move' },
              ]}
            />
            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span>Line thickness</span>
                <span className="tabular-nums">{drawThickness}px</span>
              </div>
              <input
                type="range"
                className="pp-range w-full"
                min={4}
                max={40}
                step={1}
                value={drawThickness}
                onChange={(e) => setDrawOptions({ drawThickness: Number(e.target.value) })}
              />
            </div>
            <p className="text-[11.5px] leading-snug text-slate-500">
              {drawStatic
                ? 'Fixed drawings never move — great for ramps, loops and tracks.'
                : 'Dynamic drawings are real objects that fall, roll and tumble.'}
            </p>
          </div>
        )}
      </div>

      <div>
        <Heading>Connect</Heading>
        <div className="grid grid-cols-4 gap-1.5">
          {CONNECTORS.map((c) => {
            const t: Tool = { type: 'joint', kind: c.kind, motor: c.motor };
            const active = sameTool(tool, t);
            return (
              <button
                key={c.label}
                type="button"
                title={c.hint}
                onClick={() => pick(t)}
                className={cx(
                  'flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium transition-all active:scale-95',
                  active ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-400' : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
                )}
              >
                <JointIcon kind={c.kind} motor={c.motor} />
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {CATEGORIES.map((cat) => (
        <div key={cat.id}>
          <Heading>{cat.label}</Heading>
          <div className="grid grid-cols-3 gap-1.5">
            {LIBRARY.filter((i) => i.category === cat.id).map((item) => {
              const active = tool.type === 'place' && tool.item === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/x-pp-item', item.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => pick({ type: 'place', item: item.id })}
                  onDoubleClick={() => placeAtCenter(item.id)}
                  title={`${item.hint} — click, then click the canvas (or drag it in)`}
                  className={cx(
                    'group flex h-[68px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-all active:scale-95',
                    active
                      ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-400'
                      : 'bg-slate-50 text-slate-600 hover:bg-white hover:shadow-soft hover:ring-1 hover:ring-slate-200',
                  )}
                >
                  <span className="transition-transform group-hover:scale-110">
                    <ItemIcon id={item.id} />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
