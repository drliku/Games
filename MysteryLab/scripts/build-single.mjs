// Builds dist/MysteryLab.html: one self-contained file (JS + CSS inlined) that runs by double-click.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const minify = !process.argv.includes('--dev');
const r = await build({
  entryPoints: ['src/main.tsx'], bundle: true, write: false, outdir: 'dist/tmp', minify,
  format: 'iife', jsx: 'automatic', target: ['es2020'], loader: { '.css': 'css' },
  define: { 'process.env.NODE_ENV': minify ? '"production"' : '"development"' }, logLevel: 'warning',
});
const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text;
const css = r.outputFiles.find((f) => f.path.endsWith('.css')).text;
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=JetBrains+Mono:wght@500;700&family=Nunito:wght@600;700;800&display=swap">';
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const body = `<div id="root"></div>\n<script>${safe(js)}</script>`;
mkdirSync('dist', { recursive: true });
// full document for local play
writeFileSync('dist/MysteryLab.html', `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Mystery Lab</title><meta name="description" content="A science puzzle game by The Brain Maze">${fonts}<style>${css}</style></head><body>${body}</body></html>\n`);
// fragment for the hosted artifact (the host adds the document skeleton)
writeFileSync('dist/artifact.html', `<title>Mystery Lab</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts}\n<style>${css}</style>\n${body}\n`);
console.log('js', (js.length / 1024).toFixed(0) + 'KB', 'css', (css.length / 1024).toFixed(0) + 'KB');
