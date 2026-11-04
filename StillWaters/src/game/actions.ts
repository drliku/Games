import { useGame, type Panel } from './store';
import { loadEnvironment, sim } from './sim';
import { resetFishing, releaseCaughtFish } from './systems/fishing';
import { audio } from './audio';
import type { EnvironmentId, Quality } from './types';

export const pointer = { intentionalUnlock: false, lockFailed: false, unlockedAt: 0 };

export function exitLock() {
  if (document.pointerLockElement) {
    pointer.intentionalUnlock = true;
    document.exitPointerLock();
  }
}

export function openPanel(p: Panel) {
  const g = useGame.getState();
  if (g.panel === p) {
    closePanel();
    return;
  }
  if (p) exitLock();
  // stop charging a cast when a menu opens
  sim.input.down = false;
  useGame.setState({ panel: p });
}

export function closePanel() {
  useGame.setState({ panel: null });
}

export function toggleUnderwater() {
  const g = useGame.getState();
  useGame.setState({ underwater: !g.underwater });
}

export function switchEnvironment(id: EnvironmentId) {
  const g = useGame.getState();
  resetFishing();
  loadEnvironment(id, g.quality, 0);
  useGame.setState({ environment: id, spotIndex: 0, phase: 'IDLE', underwater: false, caught: null, panel: null });
  g.toast(`Welcome to the ${id === 'reef' ? 'Tropical Reef' : id === 'river' ? 'Forest River' : id === 'warm' ? 'Warm Freshwater Lake' : 'Mountain Lake'}.`);
}

export function setQuality(q: Quality) {
  const g = useGame.getState();
  if (g.quality === q) return;
  resetFishing();
  loadEnvironment(g.environment, q, g.spotIndex);
  useGame.setState({ quality: q, phase: 'IDLE', caught: null });
}

export function startGame(env: EnvironmentId) {
  const g = useGame.getState();
  audio.init();
  audio.setVolume(g.volume, g.muted);
  if (env !== sim.envId || !sim.terrain) loadEnvironment(env, g.quality, 0);
  useGame.setState({ started: true, environment: env, spotIndex: 0, panel: null });
}

export function setMuted(m: boolean) {
  const g = useGame.getState();
  useGame.setState({ muted: m });
  audio.setVolume(g.volume, m);
}

export function setVolume(v: number) {
  const g = useGame.getState();
  useGame.setState({ volume: v });
  audio.setVolume(v, g.muted);
}

export function release() {
  releaseCaughtFish();
}
