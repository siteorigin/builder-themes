/**
 * The opening of Broadsheet's Institute kit (issue #334): on desktop its title, its introduction and the rent map share
 * one grid cell, the map drawn last. The title's words, the introduction's words and the Read the reports button must
 * still take the pointer where they are drawn, so a visitor's click opens Reports and the editor's double-click picks
 * the title, and each rent on the map must still take it too, so its numbers stay editable. Checked at the five widths
 * the issue names, on the Home page as the exported site renders it.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { renderCases, starterProject } from '../scripts/capture-project';

const ORIGIN = 'http://institute-rings.local';
const previous = listThemes();

let browser: Browser | undefined;

beforeAll(async () => {
  registerPacks([packOf(THEMES.find((t) => t.id === 'broadsheet')!, process.cwd()).pack]);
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
    points.flatMap(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return hit && el.contains(hit) ? [] : [`(${Math.round(x)}, ${Math.round(y)}) hits ${name(hit)}`];
    });
  sheet.scrollIntoView({ block: 'start', behavior: 'instant' });
  const title = sheet.querySelector('h1')!;
  const intro = sheet.querySelector('h1 + div')!;
  const button = intro.querySelector('a')!;
  const rents = [...sheet.querySelectorAll('ol > li > span:first-child')];
  return {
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
      for (const width of [1440, 1280, 1024, 768, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await page.route('**/*', (route) => (new URL(route.request().url()).pathname === '/' ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: rendered.html(0) }) : route.abort()));
        await page.goto(`${ORIGIN}/`, { waitUntil: 'load' });
        const got = await page.evaluate(misses);
        expect(got, `at ${width}px`).toEqual({ href: '/reports/', rents: 4, title: [], introduction: [], button: [], numbers: [] });
        await page.close();
      }
    } finally {
      rendered.dispose();
    }
  }, 120_000);
});
