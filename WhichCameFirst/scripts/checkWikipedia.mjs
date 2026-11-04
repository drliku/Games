// Verifies every invention's Wikipedia title and fetches its lead image + licence metadata
// from Wikimedia Commons. Writes src/data/images.json (consumed by src/data/inventions.ts).
//
//   npm run check:wiki
//
// Image choices can be overridden per invention id in OVERRIDES (value: a Commons file title).

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataFile = join(root, 'src/data/inventions.ts');
const outFile = join(root, 'src/data/images.json');
const overridesFile = join(root, 'scripts/imageOverrides.json');

const UA = 'WhichCameFirstGame/1.0 (educational game; build-time image lookup)';
const WIDTH = 960;

const src = readFileSync(dataFile, 'utf8');
const entries = [...src.matchAll(/id: "([^"]+)"[\s\S]*?wiki: "([^"]+)"/g)].map((m) => ({ id: m[1], wiki: m[2] }));
// Overrides: { id: "File:…" } or { id: { "file": "File:…", "note": "Replica" } }
let overrides = {};
const notes = {};
try {
  const raw = JSON.parse(readFileSync(overridesFile, 'utf8'));
  for (const [id, v] of Object.entries(raw)) {
    if (id.startsWith('_')) continue;
    overrides[id] = typeof v === 'string' ? v : v.file;
    if (typeof v === 'object' && v.note) notes[id] = v.note;
  }
} catch {}

async function api(host, params) {
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.ok) return await res.json();
    } catch {
      /* network hiccup or non-JSON rate-limit page — retry */
    }
    await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
  }
  throw new Error(`Request failed: ${url}`);
}

const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
const stripHtml = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

// 1. Resolve article titles → lead image file names.
const pageInfo = new Map(); // wiki title → { exists, file }
for (const group of chunk([...new Set(entries.map((e) => e.wiki))], 40)) {
  const data = await api('en.wikipedia.org', {
    action: 'query', prop: 'pageimages', piprop: 'name', redirects: '1', titles: group.join('|'),
  });
  const q = data.query ?? {};
  const alias = new Map();
  for (const n of q.normalized ?? []) alias.set(n.to, n.from);
  for (const r of q.redirects ?? []) alias.set(r.to, alias.get(r.from) ?? r.from);
  for (const p of q.pages ?? []) {
    const original = alias.get(p.title) ?? p.title;
    pageInfo.set(original, { exists: !p.missing, file: p.pageimage ? `File:${p.pageimage}` : undefined, resolved: p.title });
  }
}

// 2. Look up image URLs + licence metadata.
const files = new Set();
for (const e of entries) {
  const f = overrides[e.id] ?? pageInfo.get(e.wiki)?.file;
  if (f) files.add(f);
}
const fileInfo = new Map();
for (const group of chunk([...files], 40)) {
  const data = await api('commons.wikimedia.org', {
    action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: String(WIDTH), titles: group.join('|'),
  });
  const q = data.query ?? {};
  const alias = new Map();
  for (const n of q.normalized ?? []) alias.set(n.to, n.from);
  for (const p of q.pages ?? []) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    const meta = ii.extmetadata ?? {};
    fileInfo.set(alias.get(p.title) ?? p.title, {
      url: ii.thumburl ?? ii.url,
      pageUrl: ii.descriptionurl,
      artist: stripHtml(meta.Artist?.value),
      license: stripHtml(meta.LicenseShortName?.value),
    });
  }
}

// 3. Write output + report.
const out = {};
const problems = [];
for (const e of entries) {
  const info = pageInfo.get(e.wiki);
  if (!info?.exists) { problems.push(`MISSING ARTICLE  ${e.id}: "${e.wiki}"`); continue; }
  const file = overrides[e.id] ?? info.file;
  const fi = file && fileInfo.get(file);
  if (!fi) { problems.push(`NO IMAGE         ${e.id}: "${e.wiki}"`); continue; }
  const small = fi.url.includes(`/${WIDTH}px-`) ? fi.url.replace(`/${WIDTH}px-`, '/500px-') : undefined;
  const artist = fi.artist && fi.artist.length < 80 ? fi.artist : fi.artist ? 'See file page' : 'Unknown';
  out[e.id] = {
    url: fi.url,
    srcSet: small ? `${small} 500w, ${fi.url} ${WIDTH}w` : undefined,
    attribution: `${artist}${fi.license ? ` · ${fi.license}` : ''} · Wikimedia Commons`,
    pageUrl: fi.pageUrl,
    note: notes[e.id],
    file,
  };
}
writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
console.log(`Entries: ${entries.length} · images: ${Object.keys(out).length}`);
for (const e of entries) if (out[e.id]) console.log(`  ${e.id.padEnd(22)} ${out[e.id].file}`);
if (problems.length) {
  console.log('\nProblems:');
  for (const p of problems) console.log('  ' + p);
  process.exitCode = 1;
}
