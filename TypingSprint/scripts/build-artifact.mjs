// Bundles the production build into one self-contained HTML page for a Claude artifact.
// Usage: npm run build && node scripts/build-artifact.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');

const cssHref = html.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"/)?.[1];
const jsSrc = html.match(/<script type="module"[^>]*src="([^"]+\.js)"/)?.[1];
if (!cssHref || !jsSrc) throw new Error('Could not find the built CSS or JS in dist/index.html');

const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(file).toString('base64')}`;
const fontUri = dataUri('public/fonts/Brain.ttf', 'font/ttf');
const markUri = dataUri('public/brain-mark.png', 'image/png');

const inlineAssets = (s) => s.replaceAll('/fonts/Brain.ttf', fontUri).replaceAll('/brain-mark.png', markUri);

const css = inlineAssets(readFileSync(join(dist, cssHref.replace(/^\//, '')), 'utf8'));
const js = inlineAssets(readFileSync(join(dist, jsSrc.replace(/^\//, '')), 'utf8')).replaceAll('</script', '<\\/script');

const page = `<title>Typing Sprint</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Typing Sprint — type faster, learn something new.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<script>
  try {
    var s = JSON.parse(localStorage.getItem('typing-sprint:settings') || '{}');
    if (s.theme === 'light' || s.theme === 'dark') document.documentElement.dataset.theme = s.theme;
  } catch (e) {}
</script>
<style>${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`;

const out = join(dist, 'typing-sprint.html');
writeFileSync(out, page);
console.log(`Wrote ${out} (${(page.length / 1024).toFixed(1)} KB)`);
