// Keyboard input with "held" state and per-frame "pressed" edges.

export type Action = 'up' | 'down' | 'left' | 'right' | 'run' | 'jump' | 'interact' | 'pause' | 'mute' | 'map' | 'ride';

const BINDINGS: Record<string, Action> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  KeyE: 'interact',
  Enter: 'interact',
  Space: 'jump',
  Escape: 'pause',
  KeyP: 'pause',
  KeyM: 'mute',
  Tab: 'map',
  KeyR: 'ride',
};

export class Input {
  private held = new Set<Action>();
  private pressed = new Set<Action>();

  constructor(private target: Window = window) {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.onBlur);
  }

  isDown(action: Action): boolean {
    return this.held.has(action);
  }

  /** True only on the frame the key went down. */
  wasPressed(action: Action): boolean {
    return this.pressed.has(action);
  }

  /** Call once at the end of every frame. */
  endFrame(): void {
    this.pressed.clear();
  }

  /** Release everything (used when pausing / losing focus). */
  reset(): void {
    this.held.clear();
    this.pressed.clear();
  }

  dispose(): void {
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.onBlur);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const action = BINDINGS[e.code];
    if (!action) return;
    // Don't hijack keys while the user is using a form control (e.g. volume slider).
    const el = e.target as HTMLElement | null;
    if (el && el.tagName === 'INPUT' && action !== 'pause') return;
    if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Tab') e.preventDefault();
    if (!e.repeat) this.pressed.add(action);
    this.held.add(action);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    const action = BINDINGS[e.code];
    if (!action) return;
    this.held.delete(action);
  };

  private onBlur = (): void => this.reset();
}
