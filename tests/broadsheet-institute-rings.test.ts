/**
 * The opening of Broadsheet's Institute kit (issue #334): on desktop its title, its introduction and the rent map share
 * one grid cell, the map drawn last. The title's words, the introduction's words and the Read the reports button must
 * still take the pointer where they are drawn, so a visitor's click opens Reports and the editor's double-click picks
 * the title, and each rent on the map must still take it too, so its numbers stay editable. Checked at the five widths
 * the issue names, on the Home page as the exported site renders it in the theme's own fonts, and again at 1024px with
 * a reader's enlarged text, which widens the introduction toward the rents.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { renderCases, starterProject } from '../scripts/capture-project';

const ORIGIN = 'http://institute-rings.local';
const previous = listThemes();

const released = packOf(THEMES.find((t) => t.id === 'broadsheet')!, process.cwd());
const fonts = new Map([...released.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [`/${rel}`, readFileSync(abs)]));

let browser: Browser | undefined;

beforeAll(async () => {
  registerPacks([released.pack]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

/**
 * What lies under the pointer across the opening: for each thing it must reach, the points that missed it and what they
 * hit instead. Words are tried at the middle of each line they make; the button at its middle and just inside each edge.
 */
const misses = () => {
  const sheet = document.querySelector('h1')!.parentElement!;
  const name = (el: Element | null) => (el ? `<${el.tagName.toLowerCase()}> “${(el.textContent ?? '').trim().slice(0, 40)}”` : 'nothing');
  const lines = (el: Element) => {
    const points: [number, number][] = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 0) points.push([r.left + r.width / 2, r.top + r.height / 2]);
    }
    return points;
  };
  const edges = (el: Element) => {
    const r = el.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    return [[x, y], [x, r.top + 2], [x, r.bottom - 2], [r.left + 2, y], [r.right - 2, y]] as [number, number][];
  };
  const missed = (el: Element, points: [number, number][]) =>
    !points.length ? ['no words drawn'] : points.flatMap(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return hit && el.contains(hit) ? [] : [`(${Math.round(x)}, ${Math.round(y)}) hits ${name(hit)}`];
    });
  sheet.scrollIntoView({ block: 'start', behavior: 'instant' });
  const title = sheet.querySelector('h1')!;
  const intro = sheet.querySelector('h1 + div')!;
  const button = intro.querySelector('a')!;
  const rents = [...sheet.querySelectorAll('ol > li > span:first-child')];
  const cell = (el: Element) => { const s = getComputedStyle(el); return `${s.gridRowStart}/${s.gridColumnStart}`; };
  return {
    // On desktop the three share one cell: a fix that loses the placement would uncover the words by moving them.
    cells: getComputedStyle(sheet).display === 'grid' ? [title, intro, title.nextElementSibling!.nextElementSibling!].map(cell) : [],
    href: button.getAttribute('href'),
    rents: rents.length,
    title: missed(title, lines(title)),
    introduction: missed(intro, lines(intro.querySelector('p')!)),
    button: missed(button, edges(button)),
    numbers: rents.flatMap((rent) => missed(rent, lines(rent)).map((m) => `${rent.textContent}: ${m}`))
  };
};

describe('the Institute’s opening map', () => {
  it('leaves the title, the introduction, the button and every rent to the pointer at every width', async (ctx) => {
    if (!browser) return ctx.skip();
    const project = starterProject('broadsheet', 'institute');
    const home = project.cases.find((c) => c.route === '/')!;
    const rendered = await renderCases({ state: project.state, cases: [home] });
    try {
      for (const [width, text] of [[1440, 16], [1280, 16], [1024, 16], [1024, 32], [768, 16], [390, 16]] as const) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.route('**/*', (route) => {
          const path = new URL(route.request().url()).pathname;
          if (path === '/') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: rendered.html(0) });
          if (fonts.has(path)) return route.fulfill({ contentType: 'font/woff2', body: fonts.get(path)! });
          if (path === '/reports/') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Reports</title>' });
          return route.abort();
        });
        await page.goto(`${ORIGIN}/`, { waitUntil: 'load' });
        await page.addStyleTag({ content: `html { font-size: ${text}px; }` });
        // The words are measured in the theme's own faces: every face the page asked for loaded, and none failed.
        const faces = await page.evaluate(async () => {
          await document.fonts.ready;
          return [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style}: ${f.status}`).filter((f) => !f.endsWith(': unloaded'));
        });
        const where = `at ${width}px, ${text}px text`;
        const got = await page.evaluate(misses);
        const cells = width >= 1024 ? ['1/1', '1/1', '1/1'] : [];
        expect(got, where).toEqual({ cells, href: '/reports/', rents: 4, title: [], introduction: [], button: [], numbers: [] });
        expect(fonts.size, 'the release carries no fonts').toBeGreaterThan(0);
        expect(faces.length, `${where}: no face loaded`).toBeGreaterThan(0);
        expect(faces.filter((f) => !f.endsWith(': loaded')), `${where}: faces that failed`).toEqual([]);
        // A visitor's click on the middle of the button opens Reports.
        const box = (await page.getByRole('link', { name: 'Read the reports' }).first().boundingBox())!;
        await Promise.all([page.waitForURL(`${ORIGIN}/reports/`, { timeout: 5000 }), page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)]);
        await page.close();
      }
    } finally {
      rendered.dispose();
    }
  }, 120_000);
});
