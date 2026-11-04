// Optimises the ranch models (15 horses + cowboy) into public/assets/ranch.
// Usage: node tools/optimize-ranch.mjs <folder containing Horse1.glb … Horse15.glb and Cowboy.glb>

import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const src = process.argv[2];
if (!src) {
  console.error('Usage: node tools/optimize-ranch.mjs <source folder>');
  process.exit(1);
}
const outDir = 'public/assets/ranch';
fs.mkdirSync(outDir, { recursive: true });

const jobs = [];
for (let i = 1; i <= 15; i++) {
  jobs.push([`Horse${i}.glb`, `horse${i}.glb`, ['--tris', '12000', '--color', '1024', '--normal', '512', '--roughness', '0.85']]);
}
jobs.push(['Cowboy.glb', 'cowboy.glb', ['--tris', '24000', '--color', '1024', '--normal', '512', '--roughness', '0.8']]);

for (const [inName, outName, opts] of jobs) {
  const input = path.join(src, inName);
  if (!fs.existsSync(input)) {
    console.warn(`[ranch] missing ${input}, skipped`);
    continue;
  }
  execFileSync(process.execPath, ['tools/optimize-model.mjs', input, path.join(outDir, outName), ...opts], { stdio: 'inherit' });
}
