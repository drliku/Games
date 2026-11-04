import './ui/ui.css';
import { Game } from './core/Game';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const game = new Game(canvas);

game.init().catch((err: unknown) => {
  console.error(err);
  const ui = document.querySelector('.loading-text');
  if (ui) ui.textContent = 'Something went wrong while loading.';
  const panel = document.querySelector('.screen .panel');
  if (panel) {
    const p = document.createElement('div');
    p.className = 'error-text';
    p.textContent = err instanceof Error ? err.message : String(err);
    panel.appendChild(p);
  }
});

// Dev-only handle for debugging in the browser console (stripped from production builds).
if (import.meta.env.DEV) {
  (window as unknown as { __game: Game }).__game = game;
  // Lets asset previews be scripted from the console during development.
  void import('./character/CharacterLoader').then((m) => ((window as unknown as { __loadModel: unknown }).__loadModel = m.loadCharacter));
}

// Clean up GPU resources when Vite hot-reloads this module during development.
if (import.meta.hot) {
  import.meta.hot.dispose(() => game.dispose());
}
