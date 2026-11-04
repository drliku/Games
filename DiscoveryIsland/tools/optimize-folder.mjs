// Optimises every .glb in a folder into public/assets/<out>/<prefix><n>.glb
// (numbered by the digits in the source name, so "DIno12.glb" → "dino12.glb").
// Usage: node tools/optimize-folder.mjs <source folder> <out subfolder> <prefix> [optimize-model options…]
//   e.g. node tools/optimize-folder.mjs ".../Dinos" museum dino --tris 18000 --color 1024 --normal 512

import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const [src, outSub, prefix, ...opts] = process.argv.slice(2);
if (!src || !outSub || !prefix) {
  console.error('Usage: node tools/optimize-folder.mjs <source folder> <out subfolder> <prefix> [options]');
  process.exit(1);
}
const outDir = path.join('public/assets', outSub);
fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(src).filter((f) => f.toLowerCase().endsWith('.glb'));
for (const f of files) {
  const n = f.replace(/\D/g, '');
  const out = path.join(outDir, `${prefix}${n}.glb`);
  execFileSync(process.execPath, ['tools/optimize-model.mjs', path.join(src, f), out, ...opts], { stdio: 'inherit' });
}
