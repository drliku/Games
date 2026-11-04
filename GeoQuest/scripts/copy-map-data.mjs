// Copies the real Natural Earth country boundaries (TopoJSON, from the
// `world-atlas` package) into /public/data so the browser can load them.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "data");
const files = ["countries-50m.json", "countries-110m.json"];

mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const src = join(root, "node_modules", "world-atlas", file);
  const dest = join(outDir, file);
  if (!existsSync(src)) {
    console.warn(`[geoquest] ${file} not found — run "npm install" first.`);
    continue;
  }
  copyFileSync(src, dest);
}
console.log("[geoquest] world map data ready in public/data");
