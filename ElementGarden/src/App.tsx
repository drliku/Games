import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from './state/useGame';
import { Canvas, type Burst, type CanvasCard, type CanvasHandle } from './components/Canvas';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Encyclopedia } from './components/Encyclopedia';
import { AchievementsPanel, QuestsPanel, SettingsPanel } from './components/Panels';
import { DailyBanner, DailyResult, DiscoveryToast, HintPanel, QuestTracker, ToastStack, type Toast } from './components/Overlays';
import { ELEMENTS, ELEMENT_MAP, STARTERS } from './data/elements';
import { CATEGORY_MAP } from './data/categories';
import { ACHIEVEMENTS, ACHIEVEMENT_MAP } from './engine/achievements';
import { QUEST_MAP } from './engine/quests';
import { MAX_HINT_CHARGES, HINT_RECHARGE_MS, type Hint } from './engine/hints';
import { inventoryOf, type Mode } from './engine/game';
import { dateKey } from './engine/daily';
import { sound, haptic } from './audio/sound';

type Panel = 'encyclopedia' | 'achievements' | 'settings' | 'quests' | null;

const CANVAS_KEY = 'element-garden/canvas/v1';
let uidCounter = 0;
const newUid = () => `c${Date.now().toString(36)}${(uidCounter++).toString(36)}`;

function starterLayout(): CanvasCard[] {
  const pos: [number, number][] = [
    [-110, -50],
    [110, -50],
    [-110, 60],
    [110, 60],
  ];
  return STARTERS.map((id, i) => ({ uid: newUid(), id, x: pos[i][0], y: pos[i][1], anim: 'spawn' as const }));
}

function loadCanvas(): Record<Mode, CanvasCard[]> {
  try {
    const raw = JSON.parse(localStorage.getItem(CANVAS_KEY) ?? 'null');
    const clean = (list: unknown): CanvasCard[] =>
      Array.isArray(list)
        ? list
            .filter((c) => c && typeof c.id === 'string' && ELEMENT_MAP[c.id] && Number.isFinite(c.x) && Number.isFinite(c.y))
            .map((c) => ({ uid: newUid(), id: c.id, x: c.x, y: c.y }))
        : [];
    if (raw) return { classic: clean(raw.classic), daily: clean(raw.daily) };
  } catch {
    /* ignore */
  }
  return { classic: starterLayout(), daily: [] };
}

export default function App() {
  const game = useGame();
  const { save } = game;
  const settings = save.settings;

  const [mode, setModeState] = useState<Mode>('classic');
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const [cardsByMode, setCardsByMode] = useState<Record<Mode, CanvasCard[]>>(loadCanvas);
  const cards = cardsByMode[mode];
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const setCards = useCallback((fn: (c: CanvasCard[]) => CanvasCard[]) => {
    setCardsByMode((m) => ({ ...m, [modeRef.current]: fn(m[modeRef.current]) }));
  }, []);

  const [bursts, setBursts] = useState<Burst[]>([]);
  const [discoveries, setDiscoveries] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [encySelected, setEncySelected] = useState<string | null>(null);
  const [hint, setHint] = useState<{ hint: Hint | null; reason: string | null } | null>(null);
  const [dailyResultOpen, setDailyResultOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [now, setNow] = useState(Date.now());

  const canvasRef = useRef<CanvasHandle>(null);
  const motion = !settings.reducedMotion;

  // Persist canvas layout.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const strip = (l: CanvasCard[]) => l.map(({ id, x, y }) => ({ id, x: Math.round(x), y: Math.round(y) }));
        localStorage.setItem(CANVAS_KEY, JSON.stringify({ classic: strip(cardsByMode.classic), daily: strip(cardsByMode.daily) }));
      } catch {
        /* storage full or unavailable */
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [cardsByMode]);

  // Tick the clock while hints recharge.
  useEffect(() => {
    if (save.hints.charges >= MAX_HINT_CHARGES) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [save.hints.charges]);

  // ── Feedback helpers ──

  const pushToast = useCallback((t: Omit<Toast, 'uid'>) => {
    setToasts((list) => [...list.slice(-3), { ...t, uid: newUid() }]);
  }, []);
  const dismissToast = useCallback((uid: string) => setToasts((l) => l.filter((t) => t.uid !== uid)), []);

  const announceAchievements = useCallback(
    (ids: string[], delay = 0) => {
      if (!ids.length) return;
      window.setTimeout(() => sound.play('achievement'), delay);
      for (const id of ids) {
        const a = ACHIEVEMENT_MAP[id];
        if (a) pushToast({ kind: 'achievement', emoji: a.emoji, title: a.name, text: a.description });
      }
    },
    [pushToast],
  );

  const addBurst = useCallback(
    (x: number, y: number, color: string, big: boolean) => {
      const b: Burst = { uid: newUid(), x, y, color, big: big && motion };
      setBursts((list) => [...list, b]);
      window.setTimeout(() => setBursts((list) => list.filter((i) => i.uid !== b.uid)), 1100);
    },
    [motion],
  );

  // ── Canvas operations ──

  const addCard = useCallback(
    (id: string, x: number, y: number) => {
      setCards((cs) => [...cs, { uid: newUid(), id, x, y, anim: 'spawn' }]);
    },
    [setCards],
  );

  const addNearCenter = useCallback(
    (ids: string[]) => {
      const c = canvasRef.current?.centerWorld() ?? { x: 0, y: 0 };
      ids.forEach((id, i) => {
        const spread = ids.length > 1 ? (i - (ids.length - 1) / 2) * 150 : 0;
        addCard(id, c.x + spread + (Math.random() - 0.5) * 70, c.y + (Math.random() - 0.5) * 60);
      });
      sound.play('drop');
      if (window.matchMedia('(max-width: 760px)').matches) setSheetOpen(false);
    },
    [addCard],
  );

  const combine = useCallback(
    (elementId: string, targetUid: string, sourceUid?: string, dropAt?: { x: number; y: number }) => {
      const target = cardsRef.current.find((c) => c.uid === targetUid);
      if (!target) return;
      const out = game.combine(elementId, target.id, modeRef.current);

      if (!out.result) {
        sound.play('fail');
        haptic(settings.haptics, [8, 40, 8]);
        setCards((cs) => {
          let next = cs.map((c) => (c.uid === targetUid ? { ...c, anim: 'shake' as const, animKey: (c.animKey ?? 0) + 1 } : c));
          if (sourceUid) {
            next = next.map((c) => {
              if (c.uid !== sourceUid) return c;
              const dx = c.x - target.x || 1;
              const dy = c.y - target.y || 1;
              const len = Math.hypot(dx, dy);
              return { ...c, x: target.x + (dx / len) * 120, y: target.y + (dy / len) * 70, anim: 'shake' as const, animKey: (c.animKey ?? 0) + 1 };
            });
          } else {
            const p = dropAt ?? { x: target.x + 130, y: target.y };
            const dx = p.x - target.x || 1;
            const dy = p.y - target.y || 1;
            const len = Math.hypot(dx, dy);
            next = [...next, { uid: newUid(), id: elementId, x: target.x + (dx / len) * 130, y: target.y + (dy / len) * 70, anim: 'shake' }];
          }
          return next;
        });
        if (out.achievements.length) announceAchievements(out.achievements);
        return;
      }

      const result = out.result;
      const el = ELEMENT_MAP[result];
      const color = CATEGORY_MAP[el.category].color;
      sound.play(out.isNew ? 'discover' : 'combine');
      haptic(settings.haptics, out.isNew ? [15, 30, 25] : 15);
      setCards((cs) => [
        ...cs.filter((c) => c.uid !== targetUid && c.uid !== sourceUid),
        { uid: newUid(), id: result, x: target.x, y: target.y, anim: 'pop' },
      ]);
      addBurst(target.x, target.y, color, out.isNew);
      if (out.isNew) setDiscoveries((d) => [...d, result]);

      announceAchievements(out.achievements, out.isNew ? 600 : 0);
      for (const q of out.quests) {
        const quest = QUEST_MAP[q];
        pushToast({ kind: 'quest', emoji: ELEMENT_MAP[quest.target].emoji, title: quest.title, text: `You created ${ELEMENT_MAP[quest.target].name}!` });
      }
      if (out.daily) {
        window.setTimeout(() => {
          sound.play(out.daily === 'won' ? 'achievement' : 'fail');
          setDailyResultOpen(true);
        }, 700);
      }
    },
    [game, setCards, addBurst, announceAchievements, pushToast, settings.haptics],
  );

  const onCombineCards = useCallback(
    (dragUid: string, targetUid: string) => {
      const src = cardsRef.current.find((c) => c.uid === dragUid);
      if (src) combine(src.id, targetUid, dragUid);
    },
    [combine],
  );
  const onMoveCard = useCallback((uid: string, x: number, y: number) => setCards((cs) => cs.map((c) => (c.uid === uid ? { ...c, x, y, anim: undefined } : c))), [setCards]);
  const onRemoveCard = useCallback(
    (uid: string) => {
      sound.play('drop');
      setCards((cs) => cs.filter((c) => c.uid !== uid));
    },
    [setCards],
  );
  const onDuplicateCard = useCallback(
    (uid: string) => {
      const c = cardsRef.current.find((k) => k.uid === uid);
      if (!c) return;
      sound.play('pickup');
      addCard(c.id, c.x + 36, c.y + 30);
    },
    [addCard],
  );
  const onClear = useCallback(() => {
    sound.play('drop');
    setCards(() => []);
  }, [setCards]);

  // ── Dragging from the sidebar (Pointer Events: mouse, pen and touch) ──

  const sbDrag = useRef<{
    id: string;
    pointerId: number;
    touch: boolean;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
    timer?: number;
  } | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const [ghostId, setGhostId] = useState<string | null>(null);
  const [extHover, setExtHover] = useState<string | null>(null);

  const placeGhost = (x: number, y: number) => {
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  };

  const activateSidebarDrag = useCallback(() => {
    const d = sbDrag.current;
    if (!d || d.active) return;
    d.active = true;
    setGhostId(d.id);
    requestAnimationFrame(() => placeGhost(d.x, d.y));
    sound.play('pickup');
    haptic(settings.haptics, 10);
  }, [settings.haptics]);

  const onItemPointerDown = useCallback(
    (e: React.PointerEvent, id: string) => {
      if (e.button !== 0) return;
      const touch = e.pointerType === 'touch';
      sbDrag.current = { id, pointerId: e.pointerId, touch, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, active: false };
      if (touch) sbDrag.current.timer = window.setTimeout(activateSidebarDrag, 220);
    },
    [activateSidebarDrag],
  );

  const dropRef = useRef<(id: string, x: number, y: number, moved: boolean) => void>(() => {});
  dropRef.current = (id, x, y, moved) => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (!cv.isOverCanvas(x, y)) {
      if (!moved) addNearCenter([id]);
      return;
    }
    const world = cv.screenToWorld(x, y);
    const target = cv.cardAt(x, y);
    if (target) combine(id, target, undefined, world);
    else {
      sound.play('drop');
      addCard(id, world.x, world.y);
    }
  };

  useEffect(() => {
    const end = () => {
      const d = sbDrag.current;
      if (d?.timer) window.clearTimeout(d.timer);
      sbDrag.current = null;
      setGhostId(null);
      setExtHover(null);
    };
    const onMove = (e: PointerEvent) => {
      const d = sbDrag.current;
      if (!d || d.pointerId !== e.pointerId) return;
      d.x = e.clientX;
      d.y = e.clientY;
      const dist = Math.hypot(d.x - d.startX, d.y - d.startY);
      if (!d.active) {
        if (d.touch) {
          if (dist > 10) end(); // the user is scrolling the list
        } else if (dist > 5) activateSidebarDrag();
        return;
      }
      placeGhost(d.x, d.y);
      const over = canvasRef.current?.cardAt(d.x, d.y) ?? null;
      setExtHover((h) => (h === over ? h : over));
    };
    const onUp = (e: PointerEvent) => {
      const d = sbDrag.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const moved = Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 10;
      if (d.active) dropRef.current(d.id, e.clientX, e.clientY, moved);
      else addNearCenter([d.id]);
      end();
    };
    const onCancel = (e: PointerEvent) => {
      if (sbDrag.current?.pointerId === e.pointerId) end();
    };
    // While dragging on touch, stop the page/list from scrolling.
    const onTouchMove = (e: TouchEvent) => {
      if (sbDrag.current?.active) e.preventDefault();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, [activateSidebarDrag, addNearCenter]);

  // ── Sidebar callbacks ──

  const onItemActivate = useCallback((id: string) => addNearCenter([id]), [addNearCenter]);
  const onToggleFavorite = useCallback(
    (id: string) => {
      sound.play('click');
      announceAchievements(game.toggleFavorite(id));
    },
    [game, announceAchievements],
  );
  const openEntry = useCallback((id: string) => {
    sound.play('click');
    setEncySelected(id);
    setPanel('encyclopedia');
  }, []);
  const onRead = useCallback((id: string) => announceAchievements(game.markRead(id)), [game, announceAchievements]);

  // ── Modes ──

  const switchMode = useCallback(
    (m: Mode) => {
      sound.play('click');
      setHint(null);
      if (m === 'daily') {
        const today = dateKey();
        if (!game.saveRef.current.daily || game.saveRef.current.daily.date !== today) {
          game.startDaily();
          setCardsByMode((cm) => ({ ...cm, daily: starterLayout() }));
        }
      }
      setModeState(m);
    },
    [game],
  );

  const restartDaily = useCallback(() => {
    game.restartDaily();
    setCardsByMode((cm) => ({ ...cm, daily: starterLayout() }));
    setDailyResultOpen(false);
  }, [game]);

  // ── Hints ──

  const onHint = useCallback(() => {
    const s = game.saveRef.current;
    if (modeRef.current === 'daily' && s.daily?.status !== 'playing') {
      setHint({ hint: null, reason: "Today's challenge is finished — come back tomorrow!" });
      return;
    }
    if (s.hints.charges <= 0) {
      const secs = Math.ceil((HINT_RECHARGE_MS - (Date.now() - s.hints.updatedAt)) / 1000);
      setHint({ hint: null, reason: `Your hint lantern is recharging — next hint in ${Math.max(1, secs)}s. Keep experimenting!` });
      sound.play('fail');
      return;
    }
    const out = game.hint(modeRef.current);
    if (out.hint) sound.play('hint');
    setHint({ hint: out.hint, reason: out.hint ? null : 'Nothing new can be made from these elements right now. Amazing work!' });
    announceAchievements(out.achievements);
  }, [game, announceAchievements]);

  // ── Derived ──

  const inventory = useMemo(() => inventoryOf(save, mode), [save, mode]);
  const discoveredSet = useMemo(() => new Set(save.discovered), [save.discovered]);
  const earnedCount = Object.keys(save.achievements).filter((k) => ACHIEVEMENT_MAP[k]).length;
  const daily = mode === 'daily' ? save.daily : null;
  const activeQuest = save.activeQuest ? QUEST_MAP[save.activeQuest] : null;
  const currentDiscovery = discoveries[0];
  const nextDiscovery = useCallback(() => setDiscoveries((d) => d.slice(1)), []);
  const ghostEl = ghostId ? ELEMENT_MAP[ghostId] : null;

  return (
    <div className={`app ${motion ? '' : 'reduce-motion'} ${mode === 'daily' ? 'mode-daily' : ''}`}>
      <TopBar
        discovered={save.discovered.length}
        total={ELEMENTS.length}
        achievements={earnedCount}
        achievementsTotal={ACHIEVEMENTS.length}
        mode={mode}
        hintCharges={save.hints.charges}
        hintUpdatedAt={save.hints.updatedAt}
        activeQuestTitle={activeQuest?.title ?? null}
        onMode={switchMode}
        onHint={onHint}
        onOpen={(p) => {
          sound.play('click');
          if (p === 'encyclopedia') setEncySelected(null);
          setPanel(p);
        }}
        now={now}
      />

      <main className="main">
        <Sidebar
          inventory={inventory}
          favorites={save.favorites}
          title={mode === 'daily' ? "Today's elements" : 'Collection'}
          totalLabel={mode === 'daily' ? `${inventory.length}` : `${save.discovered.length} / ${ELEMENTS.length}`}
          open={sheetOpen}
          onToggleOpen={() => setSheetOpen((o) => !o)}
          onItemPointerDown={onItemPointerDown}
          onItemActivate={onItemActivate}
          onToggleFavorite={onToggleFavorite}
          onInfo={openEntry}
        />

        <section className="stage">
          <Canvas
            ref={canvasRef}
            cards={cards}
            bursts={bursts}
            externalHover={extHover}
            onMoveCard={onMoveCard}
            onCombineCards={onCombineCards}
            onRemoveCard={onRemoveCard}
            onDuplicateCard={onDuplicateCard}
            onCardInfo={openEntry}
            onClear={onClear}
            onPickup={() => {
              sound.play('pickup');
              haptic(settings.haptics, 8);
            }}
            onDrop={() => sound.play('drop')}
          >
            {cards.length === 0 && (
              <div className="empty-canvas">
                <span className="empty-emoji">🌱</span>
                <p>
                  <strong>Your garden is empty.</strong>
                  <br />
                  Drag elements here — or tap them — then drop one onto another to combine.
                </p>
              </div>
            )}
            {save.discovered.length <= 5 && cards.length > 0 && mode === 'classic' && (
              <div className="onboarding" data-ui>
                Drag one element onto another to combine them. Try <strong>💧 Water</strong> onto <strong>🔥 Fire</strong>!
              </div>
            )}
            {daily && <DailyBanner daily={daily} onRestart={restartDaily} onExit={() => switchMode('classic')} />}
            {!daily && activeQuest && (
              <QuestTracker questId={activeQuest.id} discovered={discoveredSet} onOpen={() => setPanel('quests')} onAdd={(id) => addNearCenter([id])} />
            )}
            {hint && <HintPanel hint={hint.hint} emptyReason={hint.reason} onAdd={addNearCenter} onClose={() => setHint(null)} />}
          </Canvas>
        </section>
      </main>

      {ghostEl && (
        <div
          ref={ghostRef}
          className="card ghost"
          style={{
            ['--accent' as string]: CATEGORY_MAP[ghostEl.category].color,
            transform: `translate(${sbDrag.current?.x ?? -999}px, ${sbDrag.current?.y ?? -999}px) translate(-50%, -50%)`,
          }}
        >
          <span className="card-emoji">{ghostEl.emoji}</span>
          <span className="card-name">{ghostEl.name}</span>
        </div>
      )}

      {currentDiscovery && (
        <DiscoveryToast
          key={currentDiscovery}
          id={currentDiscovery}
          count={save.discovered.indexOf(currentDiscovery) + 1}
          total={ELEMENTS.length}
          onOpen={() => {
            openEntry(currentDiscovery);
            nextDiscovery();
          }}
          onDone={nextDiscovery}
        />
      )}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {panel === 'encyclopedia' && (
        <Encyclopedia
          save={save}
          selected={encySelected}
          onSelect={setEncySelected}
          onClose={() => setPanel(null)}
          onRead={onRead}
          onAddToCanvas={(id) => {
            if (inventory.includes(id)) {
              addNearCenter([id]);
              setPanel(null);
            } else pushToast({ kind: 'info', emoji: '🔒', title: 'Not in today’s run', text: 'Discover it in this challenge first.' });
          }}
        />
      )}
      {panel === 'achievements' && <AchievementsPanel save={save} onClose={() => setPanel(null)} />}
      {panel === 'quests' && (
        <QuestsPanel
          save={save}
          onClose={() => setPanel(null)}
          onSetActive={(id) => {
            game.setActiveQuest(id);
            if (id) {
              if (modeRef.current !== 'classic') setModeState('classic');
              setPanel(null);
            }
          }}
          onAddToCanvas={(id) => {
            if (modeRef.current !== 'classic') setModeState('classic');
            addNearCenter([id]);
            setPanel(null);
          }}
        />
      )}
      {panel === 'settings' && (
        <SettingsPanel
          save={save}
          onClose={() => setPanel(null)}
          onUpdate={game.updateSettings}
          onImport={(s) => {
            game.replaceSave(s);
            setModeState('classic');
          }}
          onReset={() => {
            game.resetProgress();
            setModeState('classic');
            setCardsByMode({ classic: starterLayout(), daily: [] });
          }}
        />
      )}
      {dailyResultOpen && save.daily && save.daily.status !== 'playing' && (
        <DailyResult
          daily={save.daily}
          onRestart={restartDaily}
          onExit={() => {
            setDailyResultOpen(false);
            switchMode('classic');
          }}
          onClose={() => setDailyResultOpen(false)}
        />
      )}
    </div>
  );
}
