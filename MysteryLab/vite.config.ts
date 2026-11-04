import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset paths relative, so the built `dist` folder works
// from any sub-path on The Brain Maze website (e.g. /games/mystery-lab/).
export default defineConfig({
  plugins: [react()],
  base: './',
});
