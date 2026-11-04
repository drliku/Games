import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { useStore } from './store/useStore';
import { getWorld } from './physics/worldInstance';
import { EXAMPLES } from './examples';
import { openScene } from './components/fileActions';
import './index.css';

if (import.meta.env.DEV) {
  // Handy for poking at the simulation from the browser console.
  (window as unknown as Record<string, unknown>).__pp = { useStore, getWorld, EXAMPLES, openScene };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
