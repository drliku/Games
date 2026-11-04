import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Relative asset paths so the build works from any folder or sandboxed host.
  base: "./",
  plugins: [react(), tailwindcss()],
});
