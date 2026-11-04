// Downloads each event's Wikipedia lead image to <outDir>/<id>.jpg
// Usage: node scripts/download-images.mjs public/img
import { mkdir, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import { EVENTS } from "../src/data/events.ts";

const outDir = process.argv[2] ?? "public/img";
const SIZE = 960;
const UA = "TimelineMaster/1.0 (educational game; image prefetch)";
await mkdir(outDir, { recursive: true });

const titles = [...new Set(EVENTS.map((e) => e.image))];
const urlFor = new Map();
for (let i = 0; i < titles.length; i += 50) {
  const batch = titles.slice(i, i + 50);
  const p = new URLSearchParams({
    action: "query", format: "json", redirects: "1", prop: "pageimages",
    piprop: "thumbnail", pithumbsize: String(SIZE), titles: batch.join("|"),
  });
  const d = await (await fetch(`https://en.wikipedia.org/w/api.php?${p}`, { headers: { "User-Agent": UA } })).json();
  const q = d.query;
  const norm = new Map((q.normalized ?? []).map((n) => [n.from, n.to]));
  const red = new Map((q.redirects ?? []).map((n) => [n.from, n.to]));
  const pages = new Map(Object.values(q.pages).map((pg) => [pg.title, pg]));
  for (const t of batch) {
    let k = norm.get(t) ?? t;
    k = red.get(k) ?? k;
    const src = pages.get(k)?.thumbnail?.source;
    if (src) urlFor.set(t, src);
  }
}

let ok = 0;
const failed = [];
for (const e of EVENTS) {
  const file = join(outDir, `${e.id}.jpg`);
  try { await access(file); ok++; continue; } catch {}
  const src = urlFor.get(e.image);
  if (!src) { failed.push(e.id); continue; }
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(src, { headers: { "User-Agent": UA } });
    if (res.ok) {
      await writeFile(file, Buffer.from(await res.arrayBuffer()));
      ok++;
      break;
    }
    if (attempt === 2) failed.push(`${e.id} (${res.status})`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  await new Promise((r) => setTimeout(r, 120));
}
console.log(`downloaded ${ok}/${EVENTS.length}`, failed.length ? `failed: ${failed.join(", ")}` : "");
