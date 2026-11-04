/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works from any host path (e.g. a shared artifact).
  base: "./",
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
