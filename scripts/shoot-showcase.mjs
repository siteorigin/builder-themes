// Photograph every page of a built showcase (.tmp/showcase/build) at phone and desktop widths into the folder given,
// for comparing two builds of the theme (see compare-shots.mjs).
//   node scripts/shoot-showcase.mjs <out-dir> [port]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const out = process.argv[2];
const port = process.argv[3] ?? '4174';
mkdirSync(out, { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--port', port, '--strictPort'], { cwd: '.tmp/showcase', stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const routes = ['', 'heroes/', 'features/', 'content/', 'media/', 'proof/', 'pricing/', 'contact/', 'blog/', 'blocks/'];
const browser = await chromium.launch();
for (const w of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  for (const r of routes) {
    const res = await page.goto(`http://localhost:${port}/` + r, { waitUntil: 'networkidle' });
    await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? 0 : new Promise((ok) => (i.onload = i.onerror = ok)); })));
    await page.evaluate('document.fonts.ready.then(() => undefined)');
    const errors = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: `${out}/${r.replace('/', '') || 'home'}-${w}.png`, fullPage: true });
    console.log(`${r || '/'} ${w} ${res.status()}${errors > 0 ? ` overflow ${errors}px` : ''}`);
  }
  await page.close();
}
await browser.close();
server.kill();
