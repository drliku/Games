// Writes a base64 .b64.txt copy next to every .glb in a folder (recursively),
// for hosts that only serve text/web file types.
// Usage: node tools/encode-b64.mjs <folder>
import fs from 'fs';
import path from 'path';

const dir = process.argv[2];
if (!dir) {
  console.error('Usage: node tools/encode-b64.mjs <folder>');
  process.exit(1);
}
let total = 0;
const walk = (d) => {
  for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (p.endsWith('.glb')) {
      const out = p.replace(/\.glb$/, '.b64.txt');
      fs.writeFileSync(out, fs.readFileSync(p).toString('base64'));
      total += fs.statSync(out).size;
    }
  }
};
walk(dir);
console.log(`[b64] encoded models in ${dir} (${(total / 1048576).toFixed(1)} MB of text)`);
