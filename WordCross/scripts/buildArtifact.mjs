/**
 * Turn the Vite build into one self-contained page for publishing as a
 * claude.ai Artifact: CSS and JS are inlined, and the document wrapper
 * (doctype/html/head/body, charset and viewport metas) is dropped because
 * the Artifact host supplies its own.
 *
 *   npm run artifact   ->  dist/word-cross.html
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, '..', 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');

const asset = (href) => readFileSync(join(dist, href.replace(/^\.?\//, '')), 'utf8');

const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];

let scripts = '';
let styles = '';
const keptHead = head
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, (_, src) => {
    // Keep a literal "</script" inside the bundle from closing the tag early.
    scripts += `<script type="module">${asset(src).replace(/<\/script/gi, '<\\/script')}</script>\n`;
    return '';
  })
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/g, (_, href) => {
    styles += `<style>${asset(href)}</style>\n`;
    return '';
  })
  .replace(/<meta charset[^>]*>\s*/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/i, '');

// Title first so the host finds it in the first 8KB.
const title = keptHead.match(/<title>[\s\S]*?<\/title>/)[0];
const rest = keptHead.replace(title, '').trim();

const page = `${title}\n${rest}\n${styles}${body.trim()}\n${scripts}`;
writeFileSync(join(dist, 'word-cross.html'), page);
console.log(`dist/word-cross.html (${(page.length / 1024).toFixed(0)} KB)`);
