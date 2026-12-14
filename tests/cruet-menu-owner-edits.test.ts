/**
 * Juniper Table's dinner menu as its owner revises it (siteorigin/studio-themes#289): a price changed, a dish with a
 * long name moved to another course, a description removed and a note about last orders. The fixtures are
 * server-rendered and opened in Chromium, and read as a visitor's browser lays them out.
 *
 * A type scale sets a site's headings and text but not Cruet's menu styles, so the menu keeps its own order of sizes
 * under every scale: its title, then a course's name, then a dish's name (its price the dish's size), then the
 * description. And a menu set in
 * two columns on screen prints in two, on A4 and Letter paper, where the screen's breakpoints leave it one column.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { scaleMetrics, TYPE_SCALE_IDS, type TypeScaleId } from '@shared/type-scale';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, type Rendered } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://cruet-menu.local';
const previous = listThemes();
const theme = THEMES.find((t) => t.id === 'cruet')!;
const cruet = packOf(theme, root);
/** An unlike host: Mullion's light sans headings and larger body text. */
const mullion = packOf(THEMES.find((t) => t.id === 'mullion')!, root);
const CASES = ['owner-revised-default', 'owner-revised-folio'];

let browser: Browser | undefined;
const rendered: Record<'cruet' | 'mullion', Rendered | undefined> = { cruet: undefined, mullion: undefined };
const cases: string[] = [];

beforeAll(async () => {
  registerPacks([cruet.pack, mullion.pack]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  const project = componentProject(root, cruet.pack, 'cruet', 'pricing.menu', { only: CASES });
  cases.push(...project.cases.map((c) => c.name));
  rendered.cruet = await renderCases(project);
  rendered.mullion = await renderCases(componentProject(root, cruet.pack, 'mullion', 'pricing.menu', { only: CASES }));
});

afterAll(async () => {
  await browser?.close();
  rendered.cruet?.dispose();
  rendered.mullion?.dispose();
  registerPacks(previous);
});

/** The text styles a scale sets, written over the theme's as Studio writes a site's tokens. */
const scaleCss = (id: TypeScaleId) =>
  `:root{${Object.entries(scaleMetrics(id))
    .map(([role, m]) => {
      const v = `--so-${role.replace('.', '-')}`;
      return `${v}-size:${m.size};${v}-line-height:${m.lineHeight};${v}-tracking:${m.tracking};`;
    })
    .join('')}}`;

/** A case opened at a width on Cruet's site or Mullion's, in a type scale or the theme's own sizes, on screen or printed. */
async function open<T>(
  name: string,
  width: number,
  opts: { site?: 'cruet' | 'mullion'; scale?: TypeScaleId; print?: boolean },
  read: (page: Page) => Promise<T>
): Promise<T> {
  const page = await browser!.newPage({ viewport: { width, height: 900 } });
  try {
    let html = rendered[opts.site ?? 'cruet']!.html(cases.indexOf(name));
    if (opts.scale) html = html.replace('</head>', `<style>${scaleCss(opts.scale)}</style></head>`);
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === ORIGIN && url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
      return route.abort();
    });
    if (opts.print) await page.emulateMedia({ media: 'print' });
    await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
    return await read(page);
  } finally {
    await page.close();
  }
}

/** The rendered size of the menu's title, its first course's name, and its first dish's name, price and description. */
const sizes = (page: Page) =>
  page.evaluate(() => {
    const size = (selector: string) => parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize);
    return {
      title: size('.menu__heading'),
      course: size('.menu__category'),
      dish: size('.menu__name'),
      price: size('.menu__price'),
      description: size('.menu__description')
    };
  });

describe('Cruet’s menu after the owner changes the type scale', () => {
  it.for(TYPE_SCALE_IDS.flatMap((scale) => [360, 1280].map((width) => [scale, width] as const)))(
    'keeps the title over the course over the dish, in the %s scale at %ipx',
    async ([scale, width], ctx) => {
      if (!browser) return ctx.skip();
      for (const name of CASES) {
        const s = await open(name, width, { scale }, sizes);
        expect(s.course, `${name}: course name against the menu's title (${JSON.stringify(s)})`).toBeLessThan(s.title);
        expect(s.dish, `${name}: dish name against its course (${JSON.stringify(s)})`).toBeLessThan(s.course);
        expect(s.dish, `${name}: dish name against its description (${JSON.stringify(s)})`).toBeGreaterThan(s.description);
      }
      // In the default layout the price is the dish's size, so the two read as one line.
      const s = await open('owner-revised-default', width, { scale }, sizes);
      expect(s.price).toBe(s.dish);
    }
  );

  it.for([360, 1280])('keeps the same order on Mullion’s site at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of CASES) {
      const s = await open(name, width, { site: 'mullion' }, sizes);
      expect(s.course, `${name}: ${JSON.stringify(s)}`).toBeLessThan(s.title);
      expect(s.dish, `${name}: ${JSON.stringify(s)}`).toBeLessThan(s.course);
      expect(s.dish, `${name}: ${JSON.stringify(s)}`).toBeGreaterThan(s.description);
    }
  });

  it.for([360, 768, 1280])('draws the theme’s own menu styles unchanged at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const s = await open('owner-revised-default', width, {}, async (page) => ({
      ...(await sizes(page)),
      ...(await page.evaluate(() => {
        // The menu styles as the theme sets them, resolved to pixels on a probe.
        const probe = (v: string) => {
          const el = document.createElement('span');
          el.style.fontSize = `var(${v})`;
          document.body.append(el);
          const px = parseFloat(getComputedStyle(el).fontSize);
          el.remove();
          return px;
        };
        return { courseToken: probe('--so-text-menu-category-size'), dishToken: probe('--so-text-menu-item-size') };
      }))
    }));
    expect(s.course).toBeCloseTo(s.courseToken, 1);
    expect(s.dish).toBeCloseTo(s.dishToken, 1);
  });
});

describe('Cruet’s menu printed', () => {
  // The printable width of A4 and of US Letter portrait with 12 mm margins, in CSS pixels.
  it.for([703, 726])('prints a two-column menu in two columns, in reading order, on a %ipx sheet', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of CASES) {
      const print = await open(name, width, { print: true }, (page) =>
        page.evaluate(() => {
          const columns = document.querySelector('.menu__columns')!;
          const courses = [...document.querySelectorAll('.menu__category')].map((el) => {
            const r = el.getBoundingClientRect();
            return { name: el.textContent!.trim(), left: Math.round(r.left), top: Math.round(r.top) };
          });
          return { count: getComputedStyle(columns).columnCount, courses };
        })
      );
      expect(print.count, name).toBe('2');
      // Course by course in the order the menu lists them: down the first column, then down the second.
      const lefts = [...new Set(print.courses.map((c) => c.left))];
      expect(lefts, `${name}: ${JSON.stringify(print.courses)}`).toHaveLength(2);
      const order = [...print.courses].sort((a, b) => a.left - b.left || a.top - b.top).map((c) => c.name);
      expect(order, name).toEqual(print.courses.map((c) => c.name));
    }
  });

  it('leaves out the course links and sets a price in words under its dish’s name', async (ctx) => {
    if (!browser) return ctx.skip();
    const print = await open('owner-revised-default', 703, { print: true }, (page) =>
      page.evaluate(() => {
        const worded = document.querySelector('.menu__line--worded')!;
        const name = worded.querySelector('.menu__name')!.getBoundingClientRect();
        const price = worded.querySelector('.menu__price')!.getBoundingClientRect();
        return { nav: getComputedStyle(document.querySelector('.menu__nav')!).display, nameBottom: name.bottom, priceTop: price.top };
      })
    );
    expect(print.nav).toBe('none');
    expect(print.priceTop).toBeGreaterThanOrEqual(print.nameBottom - 1);
  });
});
