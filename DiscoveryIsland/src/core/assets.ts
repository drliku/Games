/**
 * URL for a .glb model. The shareable build (`npm run build:share`) is hosted
 * where .glb files can't be served, so there every model ships as base64 text
 * (see tools/encode-b64.mjs) and the loader decodes it.
 */
export function modelUrl(path: string): string {
  return import.meta.env.VITE_B64_MODELS ? path.replace(/\.glb$/, '.b64.txt') : path;
}
