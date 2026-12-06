// Photograph every page of a built showcase (.tmp/showcase/build) at phone and desktop widths into the folder given,
// for comparing two builds of the theme (see compare-shots.mjs). The pages are the ones the showcase generated, read
// from the list it writes beside the site (.tmp/showcase/pages.json), so a page added there is shot here too.
//   node scripts/shoot-showcase.mjs <out-dir> [port]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
const out = process.argv[2];
const port = process.argv[3] ?? '4174';
if (!out) throw new Error('Usage: node scripts/shoot-showcase.mjs <out-dir> [port]');
/** @type {Array<{ title: string; route: string }>} */
const pages = JSON.parse(readFileSync('.tmp/showcase/pages.json', 'utf8'));
mkdirSync(out, { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--port', port, '--strictPort'], { cwd: '.tmp/showcase', stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch();
const failed = [];
// The widths DESIGN.md reviews at: a small phone and a desktop.
for (const w of [360, 1280]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  for (const { route } of pages) {
    const res = await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle' });
    if (!res?.ok()) failed.push(`${route} ${w} ${res?.status()}`);
    await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? 0 : new Promise((ok) => (i.onload = i.onerror = ok)); })));
    await page.evaluate('document.fonts.ready.then(() => undefined)');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const name = route.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
    console.log(`${route} ${w} ${res?.status()}${overflow > 0 ? ` overflow ${overflow}px` : ''}`);
  }
  await page.close();
}
await browser.close();
server.kill();
if (failed.length) {
  console.error(`Pages that did not load: ${failed.join(', ')}`);
  process.exitCode = 1;
}
