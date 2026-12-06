// Photograph every page of a built showcase (.tmp/showcase/build) at phone and desktop widths into the folder given,
// for comparing two builds of the theme (see compare-shots.mjs). The pages are the ones the showcase built, read from
// the list it writes beside the site after a successful build (.tmp/showcase/pages.json), so a page added there is
// shot here too.
//   node scripts/shoot-showcase.mjs <out-dir> [port]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const site = '.tmp/showcase';
const out = process.argv[2];
const port = process.argv[3] ?? '4174';
if (!out) throw new Error('Usage: node scripts/shoot-showcase.mjs <out-dir> [port]');
const list = join(site, 'pages.json');
if (!existsSync(list)) throw new Error(`${list} is missing: build the showcase first (npm run showcase -- --no-serve).`);
/** @type {Array<{ title: string; route: string }>} */
const pages = JSON.parse(readFileSync(list, 'utf8'));
if (!Array.isArray(pages) || !pages.length || pages.some((p) => typeof p?.route !== 'string' || !p.route.startsWith('/'))) throw new Error(`${list} lists no pages: build the showcase again.`);
const nameOf = (route) => route.replace(/^\/|\/$/g, '').replace(/\//g, '--') || 'home';
const names = pages.map((p) => nameOf(p.route));
if (new Set(names).size !== names.length) throw new Error(`Two pages in ${list} would be shot to one file.`);
mkdirSync(out, { recursive: true });

// The site's own preview server, ready when it says so: if it cannot start (the port is taken), nothing else is
// photographed in its place.
const server = spawn(join('node_modules', '.bin', 'vite'), ['preview', '--port', port, '--strictPort'], { cwd: site, stdio: ['ignore', 'pipe', 'pipe'] });
const exited = new Promise((resolve) => server.once('close', resolve));
const failed = [];
let browser;
try {
  // The address Vite says it serves on, used as is: `localhost` could reach another server on the other loopback address.
  const base = await new Promise((resolve, reject) => {
    let said = '';
    const timer = setTimeout(() => reject(new Error(`The preview server did not start on port ${port}.`)), 30_000);
    const done = (err, url) => { clearTimeout(timer); err ? reject(err) : resolve(url); };
    // Vite prints its address in colour; the codes are dropped before reading it.
    const listen = (chunk) => {
      said += String(chunk);
      const url = said.replace(/\x1b\[[0-9;]*m/g, '').match(/Local:\s+(http:\/\/\S+?)\/?\s/)?.[1];
      if (url) done(undefined, url);
    };
    server.stdout.on('data', listen);
    server.stderr.on('data', (chunk) => { said += chunk; });
    server.once('error', done);
    server.once('exit', () => done(new Error(`The preview server stopped before serving (is port ${port} taken?):\n${said.trim()}`)));
  });
  server.stdout.resume();
  server.stderr.resume();
  browser = await chromium.launch();
  // The widths DESIGN.md reviews at: a small phone and a desktop.
  for (const w of [360, 1280]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    for (const [i, { route }] of pages.entries()) {
      const res = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      if (!res?.ok()) {
        failed.push(`${route} ${w} ${res?.status()}`);
        continue;
      }
      await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? 0 : new Promise((ok) => (i.onload = i.onerror = ok)); })));
      await page.evaluate('document.fonts.ready.then(() => undefined)');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await page.screenshot({ path: `${out}/${names[i]}-${w}.png`, fullPage: true });
      console.log(`${route} ${w} ${res.status()}${overflow > 0 ? ` overflow ${overflow}px` : ''}`);
    }
    await page.close();
  }
} finally {
  await browser?.close().catch(() => {});
  if (server.pid && server.exitCode === null && server.signalCode === null) {
    server.kill();
    await exited;
  }
}
if (failed.length) {
  console.error(`Pages that did not load: ${failed.join(', ')}`);
  process.exitCode = 1;
}
