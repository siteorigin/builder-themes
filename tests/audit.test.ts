/**
 * Tests for the Playwright theme audit runner (scripts/audit-runner.ts): static site serving (including trailing-slash
 * and 404 resolution), DOM/accessibility/link diagnostics, and interactive click verification.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { auditBuiltSite, serveStaticDir } from '../scripts/audit-runner';

let dir: string;
let browser: Browser | undefined;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'so-audit-test-'));
  mkdirSync(join(dir, 'about'), { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Home</title><style>
      body { margin: 0; font-family: sans-serif; }
      header { padding: 12px; }
      header nav a, button, summary { display: inline-block; min-width: 48px; min-height: 48px; padding: 12px; }
      [hidden] { display: none; }
    </style></head><body>
      <header>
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
      </main>
      <script>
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
  writeFileSync(join(dir, '404.html'), '<!doctype html><html><body>Not found</body></html>');

  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // CI/Check runs without `npx playwright install chromium`; skip only the browser test when Chromium is absent.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe('audit-runner', () => {
  it('serves static pages with trailing slashes and returns 404 for missing routes', async () => {
    const srv = await serveStaticDir(dir);
    try {
      const okHome = await fetch(`${srv.baseUrl}/`);
      expect(okHome.status).toBe(200);
      expect(await okHome.text()).toContain('<h1>Home</h1>');

      const okAbout = await fetch(`${srv.baseUrl}/about/`);
      expect(okAbout.status).toBe(200);
      expect(await okAbout.text()).toContain('<h1>About</h1>');

      const missing = await fetch(`${srv.baseUrl}/does-not-exist/`);
      expect(missing.status).toBe(404);
    } finally {
      await srv.close();
    }
  });

  it('clicks through navigation, accordions, tabs, and toggles cleanly with zero errors', async (ctx) => {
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
      widths: [1280],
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
    expect(report.summary.interactionsPassed).toBeGreaterThanOrEqual(5);

    const home = report.pages.find((p) => p.route === '/')!;
    const kinds = new Set(home.interactions.map((i) => i.kind));
    expect(kinds.has('accordion')).toBe(true);
    expect(kinds.has('tabs')).toBe(true);
    expect(kinds.has('toggle')).toBe(true);
    expect(kinds.has('keyboard')).toBe(true);
  });
});
