// Downloads every invention image (≈500px versions) into public/images/ so the site can
// self-host them instead of hotlinking Wikimedia. Writes src/data/localImages.json.
// Used by builds run with VITE_LOCAL_IMAGES=1.
//
//   node scripts/downloadImages.mjs

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const images = JSON.parse(readFileSync(join(root, 'src/data/images.json'), 'utf8'));
const outDir = join(root, 'public/images');
mkdirSync(outDir, { recursive: true });

const UA = 'WhichCameFirstGame/1.0 (educational game; one-time image download)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const extOf = (url) => {
  const m = new URL(url).pathname.match(/\.([a-z0-9]+)$/i);
  const ext = (m?.[1] ?? 'jpg').toLowerCase();
  return ext === 'jpeg' ? 'jpg' : ext;
};

const manifest = {};
let failed = 0;
for (const [id, img] of Object.entries(images)) {
  const url = img.srcSet ? img.srcSet.split(',')[0].trim().split(' ')[0] : img.url;
  const file = `${id}.${extOf(url)}`;
  const dest = join(outDir, file);
  if (existsSync(dest)) { manifest[id] = `images/${file}`; continue; }
  let ok = false;
  for (let attempt = 0; attempt < 6 && !ok; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      const type = res.headers.get('content-type') ?? '';
      if (res.ok && type.startsWith('image/')) {
        writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
        ok = true;
        break;
      }
    } catch {}
    await sleep(15000 * (attempt + 1));
  }
  if (ok) manifest[id] = `images/${file}`;
  else { failed++; console.log(`FAILED ${id} ${url}`); }
  await sleep(1200);
}
writeFileSync(join(root, 'src/data/localImages.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`downloaded ${Object.keys(manifest).length}, failed ${failed}`);
