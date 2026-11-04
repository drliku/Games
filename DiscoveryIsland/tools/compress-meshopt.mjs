// Compresses the geometry of every .glb in a folder with EXT_meshopt_compression
// (quantised + meshopt-encoded; three.js decodes it with MeshoptDecoder).
// Usage: node tools/compress-meshopt.mjs <folder>
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import fs from 'fs';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import path from 'path';

const dir = process.argv[2];
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

let before = 0;
let after = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.glb'))) {
  const file = path.join(dir, f);
  before += fs.statSync(file).size;
  const doc = await io.read(file);
  if (!doc.getRoot().listExtensionsUsed().some((e) => e.extensionName === 'EXT_meshopt_compression')) {
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    await io.write(file, doc);
  }
  after += fs.statSync(file).size;
}
console.log(`[meshopt] ${dir}: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB`);
