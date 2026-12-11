/**
 * Tests for the Playwright theme audit runner (scripts/audit-runner.ts): static site serving (trailing slashes,
 * flat HTML routes, MIME types, custom/default 404s, malformed URLs, symlink containment), DOM/a11y/link diagnostics,
 * phone touch targets, screenshot capture, and interactive click verification on both passing and failing fixtures.
 */
import { existsSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { auditBuiltSite, serveStaticDir } from '../scripts/audit-runner';

let dir: string;
let bareDir: string;
let failDir: string;
let outsideFile: string;
let shotsDir: string;
let browser: Browser | undefined;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'so-audit-clean-'));
  bareDir = mkdtempSync(join(tmpdir(), 'so-audit-bare-'));
  failDir = mkdtempSync(join(tmpdir(), 'so-audit-fail-'));
  shotsDir = mkdtempSync(join(tmpdir(), 'so-audit-shots-'));
  outsideFile = join(bareDir, 'secret.txt');
  writeFileSync(outsideFile, 'secret');

  mkdirSync(join(dir, 'about'), { recursive: true });
  writeFileSync(join(dir, 'app.js'), 'export const ok = true;\n');
  writeFileSync(join(dir, 'flat.html'), '<!doctype html><html><body><h1>Flat</h1></body></html>');
  symlinkSync(outsideFile, join(dir, 'escape.txt'));
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Home</title><style>
      body { margin: 0; font-family: sans-serif; }
      header { padding: 12px; }
      header nav a, button, summary { display: inline-block; min-width: 48px; min-height: 48px; padding: 12px; }
      [hidden] { display: none; }
      header details:not([open]) + nav { display: none; }
      @media (min-width: 600px) { header details { display: none; } header details:not([open]) + nav { display: block; } }
      .tiny-btn { min-width: 0; min-height: 0; padding: 2px; width: 24px; height: 24px; }
    </style></head><body>
      <header>
        <details id="mob-menu"><summary>Menu</summary></details>
        <nav><a href="/">Home</a><a href="/about/">About</a></nav>
      </header>
      <main>
        <h1>Home</h1>
        <details><summary>FAQ item</summary><p>Answer</p></details>
        <div role="tablist">
          <button role="tab" aria-selected="true" aria-controls="p1">One</button>
          <button role="tab" aria-selected="false" aria-controls="p2">Two</button>
        </div>
        <div id="p1" role="tabpanel">Panel 1</div>
        <div id="p2" role="tabpanel" hidden>Panel 2</div>
        <button type="button" aria-pressed="false" id="tgl">Annual</button>
        <button type="button" class="tiny-btn" aria-label="Tiny">x</button>
      </main>
      <script>
        const mob = document.getElementById('mob-menu');
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') mob.open = false; });
        const tabs = [...document.querySelectorAll('[role="tab"]')];
        tabs.forEach((t, i) => t.addEventListener('click', () => {
          tabs.forEach((x, j) => {
            x.setAttribute('aria-selected', String(i === j));
            document.getElementById(x.getAttribute('aria-controls')).hidden = i !== j;
          });
        }));
        const tgl = document.getElementById('tgl');
        tgl.addEventListener('click', () => tgl.setAttribute('aria-pressed', tgl.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
      </script>
    </body></html>`
  );
  writeFileSync(
    join(dir, 'about', 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>About</title><style>
      body { margin: 0; }
      header nav a { display: inline-block; min-width: 48px; min-height: 48px; padding: 12px; }
    </style></head><body>
      <header><nav><a href="/">Home</a><a href="/about/">About</a></nav></header>
      <main><h1>About</h1><p>Studio info.</p></main>
    </body></html>`
  );
  writeFileSync(join(dir, '404.html'), '<!doctype html><html><body>Custom 404</body></html>');

  // Bare directory with no 404.html to test default 404 body.
  writeFileSync(join(bareDir, 'index.html'), '<!doctype html><html><body>Bare</body></html>');

  // Failing fixture with deliberate broken route, missing anchor, overflow, missing alt, broken image, and broken toggle.
  writeFileSync(
    join(failDir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Broken</title><style>
      body { margin: 0; }
      .wide { width: 2000px; height: 20px; }
    </style></head><body>
      <main>
        <h1>Broken page</h1>
        <div class="wide">Overflow</div>
        <a href="/missing-route/">Dead route</a>
        <a href="#missing-anchor">Dead anchor</a>
        <img src="/missing-image.png">
        <button type="button" aria-pressed="false">No-op toggle</button>
      </main>
    </body></html>`
  );

  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // CI/Check runs without `npx playwright install chromium`; skip only the browser tests when Chromium is absent.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
  for (const d of [dir, bareDir, failDir, shotsDir]) if (d) rmSync(d, { recursive: true, force: true });
});

describe('audit-runner', () => {
  it('serves static pages, flat HTML, JS MIME, custom/default 404s, rejects bad URLs and symlinks outside root', async () => {
    const srv = await serveStaticDir(dir);
    try {
      const okHome = await fetch(`${srv.baseUrl}/`);
      expect(okHome.status).toBe(200);
      expect(await okHome.text()).toContain('<h1>Home</h1>');

      const okAbout = await fetch(`${srv.baseUrl}/about/`);
      expect(okAbout.status).toBe(200);
      expect(await okAbout.text()).toContain('<h1>About</h1>');

      const okFlat = await fetch(`${srv.baseUrl}/flat`);
      expect(okFlat.status).toBe(200);
      expect(await okFlat.text()).toContain('<h1>Flat</h1>');

      const okJs = await fetch(`${srv.baseUrl}/app.js`);
      expect(okJs.status).toBe(200);
      expect(okJs.headers.get('content-type')).toContain('text/javascript');

      const customMissing = await fetch(`${srv.baseUrl}/does-not-exist/`);
      expect(customMissing.status).toBe(404);
      expect(await customMissing.text()).toContain('Custom 404');

      const badUrl = await fetch(`${srv.baseUrl}/%E0%A4%A`);
      expect(badUrl.status).toBe(400);

      const escaped = await fetch(`${srv.baseUrl}/escape.txt`);
      expect(escaped.status).toBe(404);
    } finally {
      await srv.close();
    }

    const bareSrv = await serveStaticDir(bareDir);
    try {
      const defaultMissing = await fetch(`${bareSrv.baseUrl}/nope/`);
      expect(defaultMissing.status).toBe(404);
      expect(await defaultMissing.text()).toBe('Not Found');
    } finally {
      await bareSrv.close();
    }
  });

  it('clicks through desktop navigation, phone drawer, accordions, tabs, toggles, and captures screenshots', async (ctx) => {
    if (!browser) {
      ctx.skip();
      return;
    }
    const report = await auditBuiltSite({
      buildDir: dir,
      pages: [
        { title: 'Home', route: '/' },
        { title: 'About', route: '/about/' }
      ],
      theme: 'fixture',
      target: 'demo',
      variation: null,
      widths: [360, 1280],
      screenshotsDir: shotsDir,
      browser
    });

    const failures = report.pages.flatMap((p) => [
      ...p.consoleErrors,
      ...p.pageErrors,
      ...p.failedRequests,
      ...p.brokenImages,
      ...p.brokenLinks,
      ...p.a11yIssues.map((a) => `${a.rule}: ${a.detail}`),
      ...p.interactions.filter((i) => !i.ok).map((i) => `${i.kind}:${i.label}:${i.detail}`)
    ]);
    expect(failures).toEqual([]);
    expect(report.summary.errors).toBe(0);
    expect(report.summary.interactionsFailed).toBe(0);
    expect(report.summary.warnings).toBeGreaterThanOrEqual(1); // .tiny-btn on 360px phone

    expect(report.pages.map((p) => `${p.route}@${p.width}`)).toEqual(['/@360', '/about/@360', '/@1280', '/about/@1280']);

    const aboutDesktop = report.pages.find((p) => p.route === '/about/' && p.width === 1280)!;
    expect(aboutDesktop.interactions.some((i) => i.kind === 'nav' && i.ok)).toBe(true);

    const homePhone = report.pages.find((p) => p.route === '/' && p.width === 360)!;
    const phoneKinds = new Set(homePhone.interactions.map((i) => i.kind));
    expect(phoneKinds.has('mobile-menu')).toBe(true);
    expect(phoneKinds.has('accordion')).toBe(true);
    expect(phoneKinds.has('tabs')).toBe(true);
    expect(phoneKinds.has('toggle')).toBe(true);
    expect(phoneKinds.has('keyboard')).toBe(true);
    expect(homePhone.smallTouchTargets.some((t) => t.text === 'x' && !t.prose)).toBe(true);
    expect(homePhone.screenshots.length).toBeGreaterThanOrEqual(2);
    for (const file of homePhone.screenshots) expect(existsSync(file)).toBe(true);
  }, 15_000);

  it('reports broken links, missing anchors, overflow, missing alt, broken images, and failed toggles', async (ctx) => {
    if (!browser) {
      ctx.skip();
      return;
    }
    const report = await auditBuiltSite({
      buildDir: failDir,
      pages: [{ title: 'Broken', route: '/' }],
      theme: 'fixture',
      target: 'broken',
      variation: null,
      widths: [1280],
      browser
    });

    const page = report.pages[0]!;
    expect(page.overflowPx).toBeGreaterThan(0);
    expect(page.brokenLinks.some((l) => l.includes('/missing-route/'))).toBe(true);
    expect(page.brokenLinks.some((l) => l.includes('#missing-anchor'))).toBe(true);
    expect(page.brokenImages.some((i) => i.includes('missing-image.png'))).toBe(true);
    expect(page.a11yIssues.some((a) => a.rule === 'img-alt')).toBe(true);
    expect(page.interactions.some((i) => i.kind === 'toggle' && !i.ok)).toBe(true);
    expect(report.summary.interactionsFailed).toBeGreaterThanOrEqual(1);
    expect(report.summary.errors).toBeGreaterThanOrEqual(6);
  });
});
