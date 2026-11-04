// Turns a self-hosted-images build (dist-artifact/) into a shareable Claude page:
// writes dist-artifact/page.html containing only the head extras + body content
// (the Artifact publisher adds the <!doctype>/<html>/<head>/<body> skeleton itself).
//
//   VITE_LOCAL_IMAGES=1 npx vite build --outDir dist-artifact && node scripts/buildArtifact.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist-artifact');
const html = readFileSync(join(dir, 'index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];

const keep = head
  .split('\n')
  .map((l) => l.trim())
  .join('\n')
  // The publisher supplies charset + viewport; the tab icon is set at publish time.
  .replace(/<meta charset[^>]*>\s*/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/i, '')
  .replace(/<link rel="icon"[^>]*>\s*/i, '')
  .replace(/(src|href)="\.\//g, '$1="');

// Title first so it falls inside the first 8KB the publisher scans.
const title = keep.match(/<title>[\s\S]*?<\/title>/)[0];
const page = `${title}\n${keep.replace(title, '').trim()}\n${body.trim()}\n`;
writeFileSync(join(dir, 'page.html'), page);
console.log(page.slice(0, 1500));
