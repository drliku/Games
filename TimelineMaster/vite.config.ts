import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Inline the brand font so the page works where external font files are blocked.
  build: { assetsInlineLimit: (file) => (file.endsWith(".ttf") ? true : undefined) },
});
