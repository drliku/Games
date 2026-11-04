import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Artifacts read the page title from the first 8KB, so keep <title> and meta tags ahead of the inlined CSS. */
function titleFirst(): Plugin {
  return {
    name: "title-first",
    enforce: "post",
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".html")) continue;
        let html = String(file.source);
        const head = html.match(/<title>[\s\S]*?<\/title>\s*<meta name="claude:[^>]*>/)?.[0];
        if (!head) continue;
        html = head + "\n" + html.replace(head, "");
        file.source = html;
      }
    },
  };
}

/**
 * Builds the whole app into one self-contained HTML file for publishing as a
 * Claude artifact: `npm run build:artifact` → artifact/dist/index.html
 */
export default defineConfig({
  root: here("."),
  plugins: [react(), tailwindcss(), viteSingleFile(), titleFirst()],
  resolve: {
    alias: [
      { find: /^next\/link$/, replacement: here("./shims/next-link.tsx") },
      { find: /^next\/navigation$/, replacement: here("./shims/next-navigation.ts") },
      { find: /^@\/lib\/brand-assets$/, replacement: here("./shims/brand-assets.ts") },
      { find: /^@\//, replacement: here("../src/") },
    ],
  },
  build: {
    outDir: here("./dist"),
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 5000,
  },
});
