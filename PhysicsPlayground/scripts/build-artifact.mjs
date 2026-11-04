// Bundles the Vite build into one self-contained HTML page for publishing as a Claude Artifact.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist/assets';
const files = readdirSync(dist);
const css = readFileSync(join(dist, files.find((f) => f.endsWith('.css'))), 'utf8');
const js = readFileSync(join(dist, files.find((f) => f.endsWith('.js'))), 'utf8').replace(/<\/script/gi, '<\/script');

const html = `<title>Physics Playground</title>
<meta name="theme-color" content="#FCF8F7">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oxanium:wght@500;600;700&family=Saira:wght@400;500;600;700&display=swap">
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`;
mkdirSync('artifact', { recursive: true });
writeFileSync('artifact/physics-playground.html', html);
console.log(`artifact/physics-playground.html — ${(html.length / 1024).toFixed(0)} KB`);
