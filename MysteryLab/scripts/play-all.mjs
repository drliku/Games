// End-to-end: plays all 12 levels through the real UI and checks progress is saved.
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
const levels = JSON.parse(execSync('node_modules/.bin/tsx scripts/dump-levels.ts').toString());
const url = 'file://' + process.cwd() + '/dist/MysteryLab.html';
const shots = process.env.SHOTS || 'shots';
execSync(`mkdir -p ${shots}`);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console ' + m.text()); });
await page.goto(url);
await page.waitForTimeout(1200);
await page.screenshot({ path: `${shots}/00-menu.png` });

const toScreen = (x, y) => page.evaluate(([x, y]) => {
  const svg = document.querySelector('svg.board'); const m = svg.getScreenCTM();
  const p = new DOMPoint(x, y).matrixTransform(m); return { x: p.x, y: p.y };
}, [x, y]);
const centerOf = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const drag = async (from, to) => {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12);
  await page.mouse.up();
};

await page.click('[data-testid=play]');
const results = [];
for (const L of levels) {
  await page.waitForSelector('svg.board');
  await page.waitForTimeout(400);
  const title = await page.locator('.level-head h2').textContent();
  if (L.lab === 'light') {
    for (let i = 0; i < L.init.length; i++) {
      const n = ((L.sol[i] - L.init[i]) % 8 + 8) % 8;
      for (let k = 0; k < n; k++) { await page.click(`[data-testid=mirror-${i}] .hit-area`, { force: true }); await page.waitForTimeout(60); }
    }
  } else if (L.lab === 'magnet') {
    for (const dr of L.sol) {
      const from = await centerOf(`[data-testid=magnet-${dr.m}]`);
      const to = await toScreen(dr.x, dr.y);
      await drag(from, to);
      for (let t = 0; t < 40; t++) { await page.waitForTimeout(150); if (await page.locator('.done').count()) break;
        const s = await page.evaluate(() => document.querySelector('.ball')?.getAttribute('transform'));
        await page.waitForTimeout(150);
        const s2 = await page.evaluate(() => document.querySelector('.ball')?.getAttribute('transform'));
        if (s === s2 && t > 3) break; }
    }
  } else if (L.lab === 'water') {
    for (const c of L.clicks) { for (let k = 0; k < c.n; k++) { await page.click(`[data-testid=tile-${c.r}-${c.c}]`, { force: true }); await page.waitForTimeout(80); } }
  } else if (L.lab === 'circuit') {
    for (const [a, b] of L.sol) { await drag(await centerOf(`[data-testid="term-${a}"]`), await centerOf(`[data-testid="term-${b}"]`)); await page.waitForTimeout(100); }
    for (const s of L.switches) { await page.click(`[data-testid=switch-${s}]`, { force: true }); await page.waitForTimeout(100); }
  }
  await page.waitForTimeout(400);
  if (L.index % 7 === 0 || L.index <= 1) await page.screenshot({ path: `${shots}/${L.id}-solved.png` });
  const ok = await page.waitForSelector('.done', { timeout: 9000 }).then(() => true).catch(() => false);
  const moves = await page.locator('[data-testid=moves]').textContent();
  let stars = 0;
  if (ok) { await page.waitForTimeout(1300); stars = await page.locator('.done .star.on').count(); }
  results.push({ id: L.id, title, solved: ok, moves: Number(moves), par: L.par, stars });
  console.log(JSON.stringify(results[results.length - 1]));
  if (!ok) break;
  await page.click('[data-testid=next]');
}
const saved = await page.evaluate(() => localStorage.getItem('mystery-lab:v1'));
await page.reload(); await page.waitForTimeout(800);
await page.click('[data-testid=levels]'); await page.waitForTimeout(700);
await page.screenshot({ path: `${shots}/90-levels-after.png` });
const shownStars = await page.locator('.level-tile .pips i.on').count();
console.log('saved', saved);
console.log('stars shown after reload', shownStars);
console.log('errors', JSON.stringify(errors));
await browser.close();
