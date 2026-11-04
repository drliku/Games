import { useEffect, type RefObject } from 'react';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { addWheel, changeSpot } from '../game/systems/fishing';
import { closePanel, openPanel, pointer, setMuted, toggleUnderwater } from '../game/actions';
import { clamp } from '../game/math';

function look(dx: number, dy: number, scale = 0.0022) {
  const g = useGame.getState();
  const k = scale * g.sensitivity;
  if (g.underwater) {
    sim.orbitYaw -= dx * k * 1.2;
    sim.orbitPitch = clamp(sim.orbitPitch - dy * k, -0.5, 0.7);
  } else {
    const p = sim.player;
    p.yaw -= dx * k;
    p.pitch = clamp(p.pitch - dy * k, -1.15, 0.65);
  }
}

export function press() {
  sim.input.down = true;
  sim.input.pressed = true;
}

export function releasePress() {
  if (sim.input.down) sim.input.released = true;
  sim.input.down = false;
}

export function useInput(container: RefObject<HTMLDivElement>) {
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let rightDrag = false;
    let rHeld = false;
    const touches = new Map<number, { x: number; y: number }>();

    const canPlay = () => {
      const g = useGame.getState();
      return g.started && g.panel === null && g.phase !== 'CAUGHT';
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!canPlay()) return;
      if (e.pointerType === 'touch') {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        return;
      }
      if (e.button === 2) {
        rightDrag = true;
        return;
      }
      if (e.button !== 0) return;
      if (!document.pointerLockElement && !pointer.lockFailed) {
        try {
          const r = el.requestPointerLock() as unknown as Promise<void> | undefined;
          if (r && typeof r.catch === 'function') {
            r.catch(() => {
              pointer.lockFailed = true;
            });
          }
        } catch {
          pointer.lockFailed = true;
        }
        if (!pointer.lockFailed) return; // first click only captures the mouse
      }
      press();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        const t = touches.get(e.pointerId);
        if (!t || !canPlay()) return;
        look(e.clientX - t.x, e.clientY - t.y, 0.004);
        t.x = e.clientX;
        t.y = e.clientY;
        return;
      }
      if (document.pointerLockElement === el || rightDrag) {
        if (!canPlay()) return;
        look(e.movementX, e.movementY);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        touches.delete(e.pointerId);
        return;
      }
      if (e.button === 2) rightDrag = false;
      if (e.button === 0) releasePress();
    };

    const onWheel = (e: WheelEvent) => {
      if (!canPlay()) return;
      e.preventDefault();
      // scroll towards you (down) reels in
      if (e.deltaY > 0 || sim.fishing.state === 'HOOKED' || sim.fishing.state === 'REELING') addWheel(Math.abs(e.deltaY) * (e.deltaMode === 1 ? 30 : 1));
    };

    const onContext = (e: Event) => e.preventDefault();

    const onLockChange = () => {
      const locked = document.pointerLockElement === el;
      useGame.setState({ pointerLocked: locked });
      if (!locked) {
        pointer.unlockedAt = performance.now();
        releasePress();
        const g = useGame.getState();
        if (!pointer.intentionalUnlock && g.started && g.panel === null && g.phase !== 'CAUGHT') openPanel('settings');
        pointer.intentionalUnlock = false;
      }
    };
    const onLockError = () => {
      pointer.lockFailed = true;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const g = useGame.getState();
      if (!g.started) {
        if (e.key === 'Escape' && g.panel) closePanel();
        return;
      }
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        // the same Escape press that released pointer lock already opened the pause menu
        if (performance.now() - pointer.unlockedAt < 400) return;
        if (g.panel) closePanel();
        else if (g.phase !== 'CAUGHT') openPanel('settings');
        return;
      }
      if (k === 'e') return openPanel('equipment');
      if (k === 'f') return openPanel('encyclopedia');
      if (k === 'm' && !e.repeat) return setMuted(!g.muted);
      if (k === 'h') return useGame.setState({ showHints: !g.showHints });
      if (g.panel || g.phase === 'CAUGHT') return;
      if (k === ' ' || k === 'spacebar') {
        e.preventDefault();
        if (!e.repeat) press();
        return;
      }
      if (k === 'r') {
        const st = sim.fishing.state;
        // R is "reel": strike on a bite, hold to reel during a fight, otherwise bring the line in
        if (st === 'BITE' || st === 'HOOKED' || st === 'REELING') {
          if (!e.repeat) {
            rHeld = true;
            press();
          }
        } else if (!e.repeat) sim.input.retrieve = true;
      }
      else if (k === 'u') toggleUnderwater();
      else if (k === 'a' && !e.repeat) changeSpot(-1);
      else if (k === 'd' && !e.repeat) changeSpot(1);
      else if (k === 'arrowleft') look(-25, 0);
      else if (k === 'arrowright') look(25, 0);
      else if (k === 'arrowup') look(0, -18);
      else if (k === 'arrowdown') look(0, 18);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar') releasePress();
      if (e.key.toLowerCase() === 'r' && rHeld) {
        rHeld = false;
        releasePress();
      }
    };
    const onBlur = () => releasePress();

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('contextmenu', onContext);
    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('pointerlockerror', onLockError);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('contextmenu', onContext);
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('pointerlockerror', onLockError);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [container]);
}
