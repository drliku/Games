import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The password dictionaries are large on purpose (they are what makes the
    // estimate realistic). They load in their own chunk after first paint.
    chunkSizeWarningLimit: 2500,
  },
})
