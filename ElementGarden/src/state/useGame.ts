import { useCallback, useEffect, useRef, useState } from 'react';
import { clearSave, createSave, loadSave, writeSave, type SaveData, type Settings } from '../engine/save';
import * as G from '../engine/game';
import { dateKey } from '../engine/daily';
import { sound } from '../audio/sound';

/**
 * Owns the persistent save. Every engine transition is applied to a ref first,
 * so callers get the outcome synchronously (needed for animations), then committed to React state.
 */
export function useGame() {
  const [save, setSaveState] = useState<SaveData>(() => loadSave());
  const ref = useRef(save);

  const commit = useCallback((next: SaveData) => {
    ref.current = next;
    setSaveState(next);
  }, []);

  // Persist (debounced) on every change, and flush when the tab is hidden/closed.
  useEffect(() => {
    const t = window.setTimeout(() => writeSave(save), 250);
    return () => window.clearTimeout(t);
  }, [save]);
  useEffect(() => {
    const flush = () => writeSave(ref.current);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);

  // Keep the sound engine in sync with settings.
  useEffect(() => {
    sound.enabled = save.settings.sound;
    sound.setVolume(save.settings.volume);
  }, [save.settings.sound, save.settings.volume]);

  // Recharge hints over time.
  useEffect(() => {
    const t = window.setInterval(() => {
      const next = G.refreshHints(ref.current);
      if (next !== ref.current) commit(next);
    }, 1000);
    return () => window.clearInterval(t);
  }, [commit]);

  const combine = useCallback(
    (a: string, b: string, mode: G.Mode) => {
      const out = G.combineElements(ref.current, a, b, mode);
      commit(out.save);
      return out;
    },
    [commit],
  );

  const hint = useCallback(
    (mode: G.Mode) => {
      const out = G.requestHint(ref.current, mode);
      commit(out.save);
      return out;
    },
    [commit],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const out = G.toggleFavorite(ref.current, id);
      commit(out.save);
      return out.achievements;
    },
    [commit],
  );

  const markRead = useCallback(
    (id: string) => {
      const out = G.markRead(ref.current, id);
      if (out.save !== ref.current) commit(out.save);
      return out.achievements;
    },
    [commit],
  );

  const setActiveQuest = useCallback((q: string | null) => commit(G.setActiveQuest(ref.current, q)), [commit]);
  const updateSettings = useCallback((p: Partial<Settings>) => commit(G.updateSettings(ref.current, p)), [commit]);
  const startDaily = useCallback(() => commit(G.startDaily(ref.current, dateKey())), [commit]);
  const restartDaily = useCallback(() => commit(G.restartDaily(ref.current)), [commit]);
  const replaceSave = useCallback((s: SaveData) => commit(s), [commit]);
  const resetProgress = useCallback(() => {
    clearSave();
    const fresh = createSave();
    fresh.settings = ref.current.settings;
    commit(fresh);
  }, [commit]);

  return {
    save,
    saveRef: ref,
    combine,
    hint,
    toggleFavorite,
    markRead,
    setActiveQuest,
    updateSettings,
    startDaily,
    restartDaily,
    replaceSave,
    resetProgress,
  };
}

export type GameApi = ReturnType<typeof useGame>;
