// Downsizes the textures inside already-optimised .glb files (geometry and rigs untouched).
// Usage: node tools/shrink-textures.mjs <folder> [--color 512] [--normal 256] [--quality 82]
import { NodeIO } from '@gltf-transform/core';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const dir = args[0];
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const COLOR = opt('color', 512);
const NORMAL = opt('normal', 256);
const QUALITY = opt('quality', 82);

const io = new NodeIO();
let before = 0;
let after = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.glb'))) {
  const file = path.join(dir, f);
  before += fs.statSync(file).size;
  const doc = await io.read(file);
  const root = doc.getRoot();
  const normals = new Set(root.listMaterials().map((m) => m.getNormalTexture()).filter(Boolean));
  for (const tex of root.listTextures()) {
    const src = tex.getImage();
    if (!src) continue;
    const size = normals.has(tex) ? NORMAL : COLOR;
    const meta = await sharp(src).metadata();
    if (Math.max(meta.width ?? 0, meta.height ?? 0) <= size && tex.getMimeType() === 'image/jpeg') continue;
    const img = sharp(src).resize(size, size, { fit: 'inside', withoutEnlargement: true });
    const png = tex.getMimeType() === 'image/png';
    const out = png ? await img.png({ compressionLevel: 9, palette: true }).toBuffer() : await img.jpeg({ quality: QUALITY }).toBuffer();
    tex.setImage(out);
  }
  await io.write(file, doc);
  after += fs.statSync(file).size;
}
console.log(`[shrink] ${dir}: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB`);
