// Model asset pipeline (character, horses, NPCs, props).
//
// Meshy/auto-rig exports are far too heavy for the web (some horses are ~2M
// triangles with 4K textures) and use up to 16 bone influences per vertex,
// while Three.js skinning only reads 4. This script:
//   1. Keeps the 4 strongest bone influences per vertex and renormalises them.
//   2. Optionally simplifies the mesh to a triangle budget (meshoptimizer).
//   3. Replaces the metal/roughness map with constants.
//   4. Resizes colour / normal maps (or drops the normal map) as JPEG.
//
// Usage: node tools/optimize-model.mjs <in.glb> <out.glb> [--tris 12000] [--color 1024] [--normal 512|0] [--roughness 0.8] [--error 0.05]

import { NodeIO } from '@gltf-transform/core';
import { compactPrimitive, dedup, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const args = process.argv.slice(2);
const [input, output] = args;
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const TRIS = opt('tris', 0);
const COLOR_SIZE = opt('color', 2048);
const NORMAL_SIZE = opt('normal', 1024);
const ROUGHNESS = opt('roughness', 0.75);
// Max geometric error the simplifier may introduce (relative). Raise for meshes made of many loose pieces.
const ERROR = opt('error', 0.05);

if (!input || !output) {
  console.error('Usage: node tools/optimize-model.mjs <in.glb> <out.glb> [--tris N] [--color px] [--normal px|0] [--roughness r]');
  process.exit(1);
}

const io = new NodeIO();
const doc = await io.read(input);
const root = doc.getRoot();
const countTris = () =>
  root.listMeshes().reduce((sum, m) => sum + m.listPrimitives().reduce((s, p) => s + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0), 0);
const trisBefore = countTris();

// 1. Skin weights: top-4 influences.
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const sets = [];
    for (let s = 0; ; s++) {
      const j = prim.getAttribute(`JOINTS_${s}`);
      const w = prim.getAttribute(`WEIGHTS_${s}`);
      if (!j || !w) break;
      sets.push([j, w]);
    }
    if (sets.length === 0) continue;
    const count = sets[0][0].getCount();
    const joints = new Uint16Array(count * 4);
    const weights = new Float32Array(count * 4);
    const jv = [0, 0, 0, 0];
    const wv = [0, 0, 0, 0];
    for (let i = 0; i < count; i++) {
      const infl = [];
      for (const [ja, wa] of sets) {
        ja.getElement(i, jv);
        wa.getElement(i, wv);
        for (let k = 0; k < 4; k++) if (wv[k] > 0) infl.push([jv[k], wv[k]]);
      }
      infl.sort((a, b) => b[1] - a[1]);
      const top = infl.slice(0, 4);
      const sum = top.reduce((acc, x) => acc + x[1], 0) || 1;
      for (let k = 0; k < 4; k++) {
        joints[i * 4 + k] = top[k] ? top[k][0] : 0;
        weights[i * 4 + k] = top[k] ? top[k][1] / sum : 0;
      }
    }
    const buffer = root.listBuffers()[0];
    prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(joints).setBuffer(buffer));
    prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(weights).setBuffer(buffer));
    for (let s = 1; s < sets.length; s++) {
      prim.setAttribute(`JOINTS_${s}`, null);
      prim.setAttribute(`WEIGHTS_${s}`, null);
    }
  }
}

// 2. Triangle budget.
if (TRIS > 0 && trisBefore > TRIS) {
  await MeshoptSimplifier.ready;
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: TRIS / trisBefore, error: ERROR }));
  // Meshes cut into many texture-seam islands can't be collapsed normally;
  // --sloppy then ignores topology (fine for small static props).
  if (args.includes('--sloppy') && countTris() > TRIS * 1.5) {
    for (const mesh of root.listMeshes()) {
      for (const prim of mesh.listPrimitives()) {
        const pos = prim.getAttribute('POSITION');
        const idx = prim.getIndices();
        if (!pos || !idx) continue;
        const positions = new Float32Array(pos.getArray());
        const src = idx.getArray();
        // Vertex clustering: snap vertices to a grid, keep one per cell, drop
        // collapsed triangles. Shrink the cells until the budget is met.
        const min = pos.getMin([0, 0, 0]);
        const max = pos.getMax([0, 0, 0]);
        const extent = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
        let best = null;
        for (let res = 120; res >= 16; res = Math.floor(res * 0.8)) {
          const cell = extent / res;
          const rep = new Map();
          const remap = new Uint32Array(pos.getCount());
          for (let v = 0; v < pos.getCount(); v++) {
            const key = `${Math.floor((positions[v * 3] - min[0]) / cell)},${Math.floor((positions[v * 3 + 1] - min[1]) / cell)},${Math.floor((positions[v * 3 + 2] - min[2]) / cell)}`;
            if (!rep.has(key)) rep.set(key, v);
            remap[v] = rep.get(key);
          }
          const seen = new Set();
          const out = [];
          for (let t = 0; t < src.length; t += 3) {
            const a = remap[src[t]], b = remap[src[t + 1]], c = remap[src[t + 2]];
            if (a === b || b === c || a === c) continue;
            const key = [a, b, c].sort((x, y) => x - y).join(',');
            if (seen.has(key)) continue;
            seen.add(key);
            out.push(a, b, c);
          }
          best = out;
          if (out.length / 3 <= TRIS * 1.2) break;
        }
        idx.setArray(new Uint32Array(best));
        compactPrimitive(prim);
      }
    }
  }
}

// 3. Materials: drop metal/roughness, remember which texture is which.
const roleSize = new Map();
for (const mat of root.listMaterials()) {
  if (mat.getBaseColorTexture()) roleSize.set(mat.getBaseColorTexture(), COLOR_SIZE);
  if (mat.getNormalTexture()) {
    if (NORMAL_SIZE > 0) roleSize.set(mat.getNormalTexture(), NORMAL_SIZE);
    else mat.setNormalTexture(null);
  }
  mat.setMetallicRoughnessTexture(null);
  mat.setOcclusionTexture(null);
  mat.setMetallicFactor(0);
  mat.setRoughnessFactor(ROUGHNESS);
}
await doc.transform(prune(), dedup());

// 4. Textures.
for (const tex of root.listTextures()) {
  const src = tex.getImage();
  if (!src) continue;
  const size = roleSize.get(tex) ?? 512;
  const meta = await sharp(src).metadata();
  const img = sharp(src).resize(size, size, { fit: 'inside', withoutEnlargement: true });
  const opaque = !meta.hasAlpha || (await sharp(src).stats()).isOpaque;
  const out = opaque
    ? await img.removeAlpha().jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toBuffer()
    : await img.png({ compressionLevel: 9 }).toBuffer();
  tex.setImage(out).setMimeType(opaque ? 'image/jpeg' : 'image/png');
  tex.setURI((tex.getURI() || 'tex').replace(/\.\w+$/, '') + (opaque ? '.jpg' : '.png'));
}

await io.write(output, doc);
const kb = (await import('fs')).statSync(output).size / 1024;
console.log(`[model] ${input.split(/[\\/]/).pop()} → ${output.split(/[\\/]/).pop()}: ${Math.round(trisBefore)} → ${Math.round(countTris())} tris, ${(kb / 1024).toFixed(2)} MB`);
