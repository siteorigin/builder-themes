/**
 * Juniper Table's menu as its owner revises it (siteorigin/studio-themes#289): a price changed, a dish renamed in full
 * and moved to another course, a description cleared, dietary words added and a note about last orders; and the
 * weekend lunch grown to one long course. The fixtures are server-rendered and opened in Chromium, and read as a
 * visitor's browser lays them out.
 *
 * A type scale sets a site's headings and text but not Cruet's menu styles, so those hold themselves under the
 * headings (themes/cruet/tokens.ts): under every scale the menu reads title, course name, dish name (its price the
 * dish's size), description. A size the owner gives a menu style replaces its limits. And a menu set in two columns
 * on screen prints in two on A4 and Letter paper, where the screen's breakpoints would leave it one.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { scaleMetrics, sizeAtWidth, TYPE_SCALE_IDS, type TypeScaleId } from '@shared/type-scale';
import { THEMES } from '@themes/index';
import { CRUET_TOKENS } from '../themes/cruet/tokens';
import { CRUET_VARIATIONS } from '../themes/cruet/variations/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, type Rendered } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://cruet-menu.local';
const previous = listThemes();
const theme = THEMES.find((t) => t.id === 'cruet')!;
const cruet = packOf(theme, root);
/** An unlike host: Mullion's light sans headings and larger body text, and no menu styles of its own. */
const mullion = packOf(THEMES.find((t) => t.id === 'mullion')!, root);
const DINNER = ['owner-revised-default', 'owner-revised-folio'];
const CASES = [...DINNER, 'owner-revised-lunch'];
type Site = 'cruet' | 'mullion';

let browser: Browser | undefined;
const rendered: Record<Site, Rendered | undefined> = { cruet: undefined, mullion: undefined };
const names: Record<Site, string[]> = { cruet: [], mullion: [] };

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
  for (const site of ['cruet', 'mullion'] as const) {
    const project = componentProject(root, cruet.pack, site, 'pricing.menu', { only: CASES });
    names[site] = project.cases.map((c) => c.name);
    rendered[site] = await renderCases(project);
  }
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

/** A case opened at a width on Cruet's site or Mullion's, in a type scale or with other site styles, on screen or printed. */
async function open<T>(
  name: string,
  width: number,
  opts: { site?: Site; scale?: TypeScaleId; css?: string; print?: boolean },
  read: (page: Page) => Promise<T>
): Promise<T> {
  const site = opts.site ?? 'cruet';
  const page = await browser!.newPage({ viewport: { width, height: 900 } });
  try {
    let html = rendered[site]!.html(names[site].indexOf(name));
    const css = (opts.scale ? scaleCss(opts.scale) : '') + (opts.css ?? '');
    if (css) html = html.replace('</head>', `<style>${css}</style></head>`);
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

/** The rendered sizes of the menu's title, its first course's name, and the first dish's name, price and description. */
const sizes = (page: Page) =>
  page.evaluate(() => {
    const dish = document.querySelector('.menu__item')!;
    const size = (el: Element | null) => parseFloat(getComputedStyle(el!).fontSize);
    return {
      title: size(document.querySelector('.menu__heading')),
      course: size(document.querySelector('.menu__category')),
      dish: size(dish.querySelector('.menu__name')),
      price: size(dish.querySelector('.menu__price')),
      description: size(dish.querySelector('.menu__description'))
    };
  });

/** Title over course over dish over description. */
function inOrder(s: Awaited<ReturnType<typeof sizes>>, label: string) {
  expect(s.course, `${label}: course name against the menu's title (${JSON.stringify(s)})`).toBeLessThan(s.title);
  expect(s.dish, `${label}: dish name against its course (${JSON.stringify(s)})`).toBeLessThan(s.course);
  expect(s.dish, `${label}: dish name against its description (${JSON.stringify(s)})`).toBeGreaterThan(s.description);
}

describe('Cruet’s menu sizes in its own looks', () => {
  /** A size's own clamp() inside its limits, at a width. */
  const own = (value: unknown, width: number) => {
    const size = String((value as { size: string }).size);
    return sizeAtWidth(/^min\((clamp\([^()]*\))/.exec(size)?.[1] ?? size, width)!;
  };
  const looks = [
    ['Cruet', {}],
    ...CRUET_VARIATIONS.map((v) => [v.id, v.tokens] as const)
  ] as const;

  it.for(looks.map(([id]) => id))('never reach their limits in %s', (id) => {
    const tokens: Record<string, unknown> = { ...Object.fromEntries(CRUET_TOKENS.map((t) => [t.id, t.value])), ...looks.find(([l]) => l === id)![1] };
    for (const [role, value] of Object.entries(tokens))
      if (role === 'text.menu-category' || role === 'text.menu-item') expect(String((value as { size: string }).size), `${id} ${role}`).toMatch(/^min\(clamp\(/);
    for (let width = 320; width <= 1920; width += 8) {
      const [course, dish, h2, h3] = ['text.menu-category', 'text.menu-item', 'text.h2', 'text.h3'].map((r) => own(tokens[r], width));
      expect(course, `${id} at ${width}px`).toBeLessThanOrEqual((h2 + h3) / 2);
      expect(dish, `${id} at ${width}px`).toBeLessThanOrEqual(Math.max(((h2 + h3) / 2) * 0.85, h3 * 0.95));
    }
  });
});

describe('Cruet’s menu after the owner changes the type scale', () => {
  it.for(TYPE_SCALE_IDS.flatMap((scale) => [360, 1280].map((width) => [scale, width] as const)))(
    'keeps title, course, dish and description in order, in the %s scale at %ipx',
    async ([scale, width], ctx) => {
      if (!browser) return ctx.skip();
      for (const name of DINNER) inOrder(await open(name, width, { scale }, sizes), name);
      // In the default layout the price is the dish's size, so the two read as one line.
      const s = await open('owner-revised-default', width, { scale }, sizes);
      expect(s.price).toBe(s.dish);
    }
  );

  it('holds the course halfway between the headings and the dish a step below, never under Heading 3’s', async (ctx) => {
    if (!browser) return ctx.skip();
    // Compact on a phone: Heading 2 21px and Heading 3 18px hold the course to 19.5px, and the dish to 0.95 × 18px.
    const phone = await open('owner-revised-default', 360, { scale: 'compact' }, sizes);
    expect(phone.course).toBeCloseTo(19.5, 1);
    expect(phone.dish).toBeCloseTo(17.1, 1);
    // On a desktop: 29px and 20px give a 24.5px course and a dish of 0.85 × that.
    const desktop = await open('owner-revised-default', 1280, { scale: 'compact' }, sizes);
    expect(desktop.course).toBeCloseTo(24.5, 1);
    expect(desktop.dish).toBeCloseTo(20.825, 1);
  });

  it('leaves the dish size alone when the owner changes the course size', async (ctx) => {
    if (!browser) return ctx.skip();
    const before = await open('owner-revised-default', 360, {}, sizes);
    const after = await open('owner-revised-default', 360, { css: ':root{--so-text-menu-category-size:1rem}' }, sizes);
    expect(after.course).toBe(16);
    expect(after.dish).toBe(before.dish);
  });

  it.for([360, 1280])('keeps the same order on Mullion’s site at %ipx, in its own sizes and in a scale', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of DINNER) {
      inOrder(await open(name, width, { site: 'mullion' }, sizes), `${name} on Mullion`);
      inOrder(await open(name, width, { site: 'mullion', scale: 'compact' }, sizes), `${name} on Mullion, compact`);
    }
  });

  it('draws the sizes an owner gives the menu styles, past the limits', async (ctx) => {
    if (!browser) return ctx.skip();
    const css = ':root{--so-text-menu-category-size:2.5rem;--so-text-menu-item-size:2rem}';
    for (const width of [360, 1280])
      for (const name of DINNER) {
        const s = await open(name, width, { css }, sizes);
        expect(s.course, `${name} at ${width}px`).toBe(40);
        expect(s.dish, `${name} at ${width}px`).toBe(32);
      }
    expect((await open('owner-revised-default', 1280, { css }, sizes)).price).toBe(32);
  });
});

describe('Juniper Table’s dinner as its owner revised it', () => {
  it('shows each edit', async (ctx) => {
    if (!browser) return ctx.skip();
    const note = await open('owner-revised-default', 1280, {}, (page) => page.evaluate(() => document.querySelector('.menu__note')?.textContent?.trim()));
    expect(note).toMatch(/^The kitchen takes last orders 30 minutes before we close\./);
    const menu = await open('owner-revised-default', 1280, {}, (page) =>
      page.evaluate(() =>
        [...document.querySelectorAll('.menu__group')].map((g) => ({
          course: g.querySelector('.menu__category')?.textContent?.trim(),
          dishes: [...g.querySelectorAll('.menu__item')].map((li) => ({
            name: li.querySelector('.menu__dish')?.textContent?.trim(),
            price: li.querySelector('.menu__price')?.textContent?.trim(),
            description: li.querySelector('.menu__description')?.textContent?.trim() ?? null,
            badges: [...li.querySelectorAll('.menu__badge')].map((b) => b.textContent!.trim())
          }))
        }))
      )
    );
    expect(menu.map((g) => g.course)).toEqual(['Small plates', 'Sides', 'Mains', 'To share', 'Sweets']);
    const dish = (name: string) => menu.flatMap((g) => g.dishes).find((d) => d.name === name)!;
    expect(dish('Pan-roasted hake').price).toBe('$31');
    expect(menu.find((g) => g.course === 'To share')!.dishes.map((d) => d.name)).toEqual(['Slow-roasted pork shoulder for two to share']);
    expect(dish('Olive oil cake')).toEqual({ name: 'Olive oil cake', price: '$9', description: null, badges: [] });
    expect(dish('Plum and almond tart').badges).toEqual(['Seasonal', 'Contains nuts']);
  });
});

describe('Cruet’s menu printed', () => {
  // The printable width of A4 and of US Letter portrait with 12 mm margins, in CSS pixels.
  it.for([703, 726])('prints a two-column menu in two columns, in reading order, on a %ipx sheet', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of DINNER) {
      const print = await open(name, width, { print: true }, (page) =>
        page.evaluate(() => {
          const columns = document.querySelector('.menu__columns')!;
          const style = getComputedStyle(columns);
          const courses = [...document.querySelectorAll('.menu__category')].map((el) => {
            const r = el.getBoundingClientRect();
            return { name: el.textContent!.trim(), left: Math.round(r.left), top: Math.round(r.top) };
          });
          const wrappers = [...document.querySelectorAll('.menu__page, .menu__column')].map((el) => getComputedStyle(el).display);
          return { count: style.columnCount, rule: `${style.columnRuleWidth} ${style.columnRuleStyle}`, wrappers, courses };
        })
      );
      expect(print.count, name).toBe('2');
      expect(print.wrappers.length, name).toBeGreaterThan(0);
      expect(new Set(print.wrappers), name).toEqual(new Set(['contents']));
      if (name === 'owner-revised-folio') expect(print.rule).toBe('1px solid');
      // Every course, down the first column and then down the second, in the order the menu lists them.
      expect(print.courses.map((c) => c.name)).toEqual(['Small plates', 'Sides', 'Mains', 'To share', 'Sweets']);
      expect(new Set(print.courses.map((c) => c.left)).size, `${name}: ${JSON.stringify(print.courses)}`).toBe(2);
      const order = [...print.courses].sort((a, b) => a.left - b.left || a.top - b.top).map((c) => c.name);
      expect(order, name).toEqual(print.courses.map((c) => c.name));
    }
  });

  it('keeps one column on paper too narrow for two', async (ctx) => {
    if (!browser) return ctx.skip();
    // A6 portrait with 12 mm margins.
    const lefts = await open('owner-revised-folio', 306, { print: true }, (page) =>
      page.evaluate(() => [...new Set([...document.querySelectorAll('.menu__category')].map((el) => Math.round(el.getBoundingClientRect().left)))])
    );
    expect(lefts).toHaveLength(1);
  });

  it.for(['owner-revised-default', 'owner-revised-lunch'])('leaves out the course links and sets a price in words under its dish’s name in %s', async (name, ctx) => {
    if (!browser) return ctx.skip();
    const print = await open(name, 703, { print: true }, (page) =>
      page.evaluate(() => {
        const worded = document.querySelector('.menu__line--worded')!;
        const dish = worded.querySelector('.menu__name')!;
        const nameBox = dish.getBoundingClientRect();
        const price = worded.querySelector('.menu__price')!.getBoundingClientRect();
        const nav = document.querySelector('.menu__nav');
        return {
          nav: nav ? getComputedStyle(nav).display : 'none',
          flow: getComputedStyle(document.querySelector('.menu__items')!).columnCount,
          leader: getComputedStyle(dish, '::after').content,
          nameBottom: nameBox.bottom,
          priceTop: price.top,
          sized: nameBox.height > 0 && price.height > 0
        };
      })
    );
    expect(print.nav).toBe('none');
    if (name === 'owner-revised-lunch') expect(print.flow).toBe('2');
    expect(print.sized).toBe(true);
    expect(print.leader).toBe('none');
    expect(print.priceTop).toBeGreaterThanOrEqual(print.nameBottom - 1);
  });
});
