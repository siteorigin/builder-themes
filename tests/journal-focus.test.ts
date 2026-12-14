/**
 * The paper slips of Foundation's Journal kit (siteorigin/studio-themes#225): each lies partly under the next, and
 * focus cannot raise one, so its ring is drawn inside the paper, clear of the next slip and of the words. Checked by
 * keyboard, both ways through the drawer, with the theme's stylesheet after the page's own rules, the order a
 * published page can load them in.
 */
import { posix } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { generateProject } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { renderCases, starterProject } from '../scripts/capture-project';

const ORIGIN = 'http://journal-focus.local';
const previous = listThemes();

let browser: Browser | undefined;

beforeAll(async () => {
  registerPacks([packOf(THEMES.find((t) => t.id === 'foundation')!, process.cwd()).pack]);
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

/** The focused slip: its ring, and how much of the ring's top and sides it paints itself (nothing lies over it). */
const readFocus = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    el.scrollIntoView({ block: 'center' });
    const style = getComputedStyle(el);
    const offset = parseFloat(style.outlineOffset);
    const width = parseFloat(style.outlineWidth);
    const box = el.getBoundingClientRect();
    const angle = ((parseFloat(style.rotate) || 0) * Math.PI) / 180;
    const x = el.offsetWidth / 2 + offset + width / 2;
    const y = el.offsetHeight / 2 + offset + width / 2;
    const painted = (from: [number, number], to: [number, number]) => {
      let own = 0;
      for (let i = 0; i <= 50; i++) {
        const t = 0.02 + (0.96 * i) / 50;
        const px = from[0] + (to[0] - from[0]) * t;
        const py = from[1] + (to[1] - from[1]) * t;
        const hit = document.elementFromPoint(box.left + box.width / 2 + px * Math.cos(angle) - py * Math.sin(angle), box.top + box.height / 2 + px * Math.sin(angle) + py * Math.cos(angle));
        if (hit && el.contains(hit)) own++;
      }
      return own / 51;
    };
    const paddings = [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat);
    return {
      href: el.getAttribute('href'),
      ring: style.outlineStyle,
      offset,
      clearOfWords: Math.min(...paddings) + offset,
      top: painted([-x, -y], [x, -y]),
      left: painted([-x, -y], [-x, y]),
      right: painted([x, -y], [x, y])
    };
  });

describe('the Journal’s drawer of first thoughts, by keyboard', () => {
  it('shows each focused slip’s ring both ways through, side by side and stacked', async (ctx) => {
    if (!browser) return ctx.skip();
    const project = starterProject('foundation', 'journal');
    const about = project.cases.find((c) => c.route === '/about/')!;
    const themeCss = [...generateProject(project.state)].find(([file]) => posix.basename(file) === 'theme.css')![1] as string;
    const rendered = await renderCases({ state: project.state, cases: [about] });
    try {
      for (const [width, reducedMotion] of [[1280, 'no-preference'], [768, 'no-preference'], [360, 'reduce']] as const) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
        await page.route('**/*', (route) =>
          new URL(route.request().url()).pathname === '/about/' ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: rendered.html(0) }) : route.abort()
        );
        await page.goto(`${ORIGIN}/about/`, { waitUntil: 'load' });
        await page.addStyleTag({ content: themeCss });
        const slips = page.locator('h2:has-text("went in a drawer") + div a');
        const hrefs = await slips.evaluateAll((all) => all.map((a) => a.getAttribute('href')));
        expect(hrefs.length).toBe(4);
        await slips.first().evaluate((first) => {
          const all = [...document.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select, summary')];
          all[all.indexOf(first as HTMLElement) - 1].focus();
        });
        const forward = hrefs.map((href) => ['Tab', href] as const);
        const back = hrefs.slice(0, -1).reverse().map((href) => ['Shift+Tab', href] as const);
        for (const [key, href] of [...forward, ...back]) {
          await page.keyboard.press(key);
          // The lift takes a moment to arrive.
          await page.waitForTimeout(500);
          const focus = await readFocus(page);
          const where = `${key} to ${href} at ${width}`;
          expect(focus, where).toMatchObject({ href, ring: 'solid', offset: -12 });
          expect(focus.clearOfWords, `${where}: the ring runs into the words`).toBeGreaterThanOrEqual(0);
          expect(focus.top, `${where}: top of the ring`).toBe(1);
          expect(focus.left, `${where}: left of the ring`).toBeGreaterThan(0.8);
          expect(focus.right, `${where}: right of the ring`).toBeGreaterThan(0.8);
        }
        await page.close();
      }
    } finally {
      rendered.dispose();
    }
  });
});
