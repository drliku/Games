import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true },
  // relative paths + inlined small assets (the Brain font) so the build runs from any folder or host
  base: './',
  build: { chunkSizeWarningLimit: 1500, assetsInlineLimit: 32000 },
});
