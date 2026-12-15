/**
 * Barrow's cart, as a shopper checks an order before paying (#249). Drawn in Chromium with the markup and rules the
 * pinned Studio's runtime gives the cart, Barrow's base stylesheet, its tokens and its own fonts: on the /cart/ page the
 * summary stands beside the lines from 1200px, quantities and prices line up from line to line, and in the drawer and
 * on a phone each line's price sits at the end of its quantity's row, clear of the controls. Long names, a long
 * localised price and a three-figure quantity still fit, in either direction.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { SHOPIFY_CART_CSS } from '@generator/shopify-cart';
import { generateTokensCss } from '@generator/tokens';
import { THEMES } from '@themes/index';
import { sampleFiles } from '../shared/media';
import { packOf } from '../shared/release';

const ORIGIN = 'http://barrow-cart.local';
const barrow = THEMES.find((t) => t.id === 'barrow')!;
const built = packOf(barrow, process.cwd());
const fonts = new Map([...built.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), readFileSync(abs)]));
const picture = readFileSync([...sampleFiles(built.pack.id, barrow.media).values()][0]);
const previous = listThemes();

interface Line {
  title: string;
  variant?: string;
  price: string;
  quantity: number;
  image?: boolean;
}

const THREE: Line[] = [
  { title: 'Field overshirt', variant: '4', price: '$256.00', quantity: 2, image: true },
  { title: 'Merino crew', variant: '8', price: '$148.00', quantity: 1 },
  { title: 'Ribbed beanie', variant: 'Charcoal / One size', price: '$152.00', quantity: 4 }
];
const LONG: Line[] = [
  { title: 'Field overshirt in heavyweight brushed organic cotton twill', variant: 'Oatmeal marl / Extra extra large / Organic brushed cotton', price: '1.234.567,89 ₫', quantity: 100, image: true },
  { title: 'Gift card', price: '25,00 €', quantity: 3 },
  { title: 'Merino crew', variant: '8', price: '148,00 €', quantity: 1 }
];

const REMOVE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7h16" stroke="currentColor"/></svg>';
const picturePart = (l: Line) =>
  l.image ? '<img class="so-cart__image" src="/picture.webp" alt="" width="64" height="64" />' : '<span class="so-cart__image" aria-hidden="true"></span>';

/** The cart's contents as the runtime's CartContents draws them (studio/src/generator/shopify-cart.ts). */
function contents(lines: Line[], page: boolean, unavailable: Line[] = []): string {
  const items = lines
    .map(
      (l) =>
        `<li class="so-cart__line">${picturePart(l)}<div class="so-cart__details"><p class="so-cart__title">${l.title}</p>` +
        (l.variant ? `<p class="so-cart__variant">${l.variant}</p>` : '') +
        `<p class="so-cart__price">${l.price}</p><div class="so-cart__actions"><div class="so-cart__quantity" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease">−</button><span class="so-cart__count">${l.quantity}</span><button type="button" aria-label="Increase">+</button></div>` +
        `<button type="button" class="so-cart__remove" aria-label="Remove">${REMOVE}</button></div></div></li>`
    )
    .join('');
  const gone = unavailable.length
    ? `<div class="so-cart__unavailable"><p id="so-cart-unavailable" class="so-cart__note">These can't be bought right now.</p><ul class="so-cart__lines" role="list" aria-labelledby="so-cart-unavailable">` +
      unavailable
        .map(
          (l) =>
            `<li class="so-cart__line so-cart__line--unavailable">${picturePart(l)}<div class="so-cart__details"><p class="so-cart__title">${l.title}</p>` +
            (l.variant ? `<p class="so-cart__variant">${l.variant}</p>` : '') +
            `<p class="so-cart__status">Sold out</p><div class="so-cart__actions"><button type="button" class="so-cart__remove" aria-label="Remove">${REMOVE}</button></div></div></li>`
        )
        .join('') +
      '</ul></div>'
    : '';
  return (
    `<div class="so-cart" aria-busy="false">${lines.length ? `<ul class="so-cart__lines">${items}</ul>` : ''}${gone}` +
    `<form class="so-cart__discount"><label for="code">Discount code</label><input id="code" /><button type="submit" class="so-btn so-btn--secondary">Apply</button></form>` +
    `<dl class="so-cart__totals"><div><dt>Subtotal</dt><dd>$556.00</dd></div><div class="so-cart__total"><dt>Total</dt><dd>$556.00</dd></div></dl>` +
    `<p class="so-cart__note">Taxes and shipping are calculated at checkout.</p><button type="button" class="so-btn so-btn--primary so-cart__checkout">Check out</button>` +
    (page ? '' : '<a class="so-cart__page" href="#">View cart</a>') +
    '</div>'
  );
}

const cartPage = (lines: Line[], unavailable: Line[] = []) => `<section class="so-cart-page"><h1>Cart</h1>${contents(lines, true, unavailable)}</section>`;
const emptyPage = '<section class="so-cart-page"><h1>Cart</h1><div class="so-cart" aria-busy="false"><p class="so-cart__empty">Your cart is empty.</p></div></section>';
const drawer = (lines: Line[]) =>
  `<main style="block-size:200vh"></main><dialog id="so-cart" class="so-cart-drawer" aria-labelledby="so-cart-title"><div class="so-cart-drawer__panel"><div class="so-cart-drawer__head"><h2 id="so-cart-title" class="so-cart-drawer__title">Cart</h2><button type="button" class="so-cart-drawer__close" aria-label="Close">${REMOVE}</button></div>${contents(lines, false)}</div></dialog>`;

let browser: Browser | undefined;
let css = '';

beforeAll(async () => {
  registerPacks([built.pack]);
  css = `${generateTokensCss(createStarterState('blank', 'Studio', false, 'barrow'))}\n${barrow.baseCss}\n${SHOPIFY_CART_CSS}`;
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips these, as tests/text-button-arrow.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
});

/** The page at a width, with the theme's fonts and the sample picture served, its fonts loaded and the drawer opened as the runtime opens it. */
async function draw(width: number, body: string, dir: 'ltr' | 'rtl' = 'ltr'): Promise<Page> {
  const page = await browser!.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const html = `<!doctype html><html lang="en" dir="${dir}"><head><meta charset="utf-8"><link rel="stylesheet" href="/styles/site.css"></head><body style="margin:0">${body}</body></html>`;
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    if (url.pathname === '/styles/site.css') return route.fulfill({ contentType: 'text/css', body: css });
    if (url.pathname === '/picture.webp') return route.fulfill({ contentType: 'image/webp', body: picture });
    const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
    if (font) return route.fulfill({ contentType: 'font/woff2', body: font });
    return route.abort();
  });
  await page.goto(`${ORIGIN}/page.html`);
  await page.evaluate(async () => {
    document.querySelector<HTMLDialogElement>('dialog.so-cart-drawer')?.showModal();
    await document.fonts.ready;
  });
  // The theme's own face drew the text, not a fallback.
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.status === 'loaded'))).toBe(true);
  return page;
}

type Box = { left: number; right: number; top: number; bottom: number; width: number };
interface Measured {
  details: Box;
  title: Box;
  variant?: Box;
  price?: Box;
  quantity?: Box;
  remove: Box;
}

/** Each line of a list: its parts' boxes, and for text the box of the words themselves rather than their paragraph. */
const measure = (page: Page, root: string): Promise<Measured[]> =>
  page.$$eval(`${root} .so-cart__line`, (lines) => {
    const box = (r: DOMRect) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width });
    const words = (el: Element | null) => {
      if (!el) return undefined;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      const r = new DOMRect(
        Math.min(...rects.map((x) => x.left)),
        Math.min(...rects.map((x) => x.top)),
        Math.max(...rects.map((x) => x.right)) - Math.min(...rects.map((x) => x.left)),
        Math.max(...rects.map((x) => x.bottom)) - Math.min(...rects.map((x) => x.top))
      );
      return box(r);
    };
    const part = (el: Element | null) => (el ? box(el.getBoundingClientRect()) : undefined);
    return lines.map((li) => ({
      details: part(li.querySelector('.so-cart__details'))!,
      title: words(li.querySelector('.so-cart__title'))!,
      variant: words(li.querySelector('.so-cart__variant')),
      price: words(li.querySelector('.so-cart__price')),
      quantity: part(li.querySelector('.so-cart__quantity')),
      remove: part(li.querySelector('.so-cart__remove'))!
    }));
  });

const boxes = (page: Page, selector: string): Promise<Box[]> =>
  page.$$eval(selector, (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
    })
  );
const one = async (page: Page, selector: string) => (await boxes(page, selector))[0];
/** Whether two boxes share any area. */
const overlap = (a: Box, b: Box) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

/**
 * Each buying line: its price on its quantity's row at the line's inline end, the quantity at the row's start (or, in
 * a cart too narrow for both, the price on its own row under the quantity, still at the end), and no two of the name,
 * option, quantity, remove button and price on top of each other or outside the line.
 */
function expectLinesReadAcross(lines: Measured[], dir: 'ltr' | 'rtl', stacked = false) {
  expect(lines.length).toBeGreaterThan(0);
  for (const l of lines) {
    const price = l.price!;
    const quantity = l.quantity!;
    const middle = (price.top + price.bottom) / 2;
    if (stacked) expect(price.top).toBeGreaterThanOrEqual(quantity.bottom);
    else {
      expect(middle).toBeGreaterThan(quantity.top);
      expect(middle).toBeLessThan(quantity.bottom);
    }
    if (dir === 'ltr') {
      expect(Math.abs(price.right - l.details.right)).toBeLessThanOrEqual(1);
      if (!stacked) expect(quantity.right).toBeLessThanOrEqual(price.left);
    } else {
      expect(Math.abs(price.left - l.details.left)).toBeLessThanOrEqual(1);
      if (!stacked) expect(quantity.left).toBeGreaterThanOrEqual(price.right);
    }
    const parts = [l.title, l.variant, price, quantity, l.remove].filter((b): b is Box => !!b);
    for (const [i, a] of parts.entries()) {
      expect(a.left).toBeGreaterThanOrEqual(l.details.left - 1);
      expect(a.right).toBeLessThanOrEqual(l.details.right + 1);
      for (const b of parts.slice(i + 1)) expect(overlap(a, b)).toBe(false);
    }
  }
}

/** The page's table: quantities, remove buttons and prices each in one column, the name before them. */
function expectTable(lines: Measured[]) {
  expect(spread(lines.map((l) => l.price!.right))).toBeLessThanOrEqual(1);
  expect(spread(lines.map((l) => l.quantity!.left))).toBeLessThanOrEqual(1);
  expect(spread(lines.map((l) => l.remove.left))).toBeLessThanOrEqual(1);
  for (const l of lines) {
    expect(l.title.right).toBeLessThanOrEqual(l.quantity!.left);
    // The product's name keeps a readable measure beside the quantity and price.
    expect(l.quantity!.left - l.details.left).toBeGreaterThan(160);
  }
}

const SUMMARY = ['.so-cart__discount', '.so-cart__totals', '.so-cart__note', '.so-cart__checkout'];

describe('Barrow’s cart page', () => {
  it.for([1200, 1280, 1920] as const)('stands the summary beside the lines at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, cartPage(THREE));
    try {
      const lines = await one(page, '.so-cart-page .so-cart__lines');
      for (const part of SUMMARY) {
        const b = await one(page, `.so-cart-page ${part}`);
        expect(b.left).toBeGreaterThanOrEqual(lines.right);
        expect(b.top).toBeLessThan(lines.bottom);
      }
      // The lines use the page, where a 40rem column once left most of it empty.
      expect(lines.width).toBeGreaterThan(width / 2);
      const measured = await measure(page, '.so-cart-page');
      expectTable(measured);
      expectLinesReadAcross(measured, 'ltr');
    } finally {
      await page.close();
    }
  });

  it.for([768, 1199] as const)('sets the summary under the table, at the price column’s end, at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, cartPage(LONG));
    try {
      const lines = await one(page, '.so-cart-page .so-cart__lines');
      for (const part of SUMMARY) {
        const b = await one(page, `.so-cart-page ${part}`);
        expect(b.top).toBeGreaterThanOrEqual(lines.bottom);
        expect(Math.abs(b.right - lines.right)).toBeLessThanOrEqual(1);
      }
      const measured = await measure(page, '.so-cart-page');
      expectTable(measured);
      expectLinesReadAcross(measured, 'ltr');
    } finally {
      await page.close();
    }
  });

  it.for([1200, 1440] as const)('keeps a long line in its columns beside the summary at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, cartPage(LONG));
    try {
      const measured = await measure(page, '.so-cart-page');
      expectTable(measured);
      expectLinesReadAcross(measured, 'ltr');
      const lines = await one(page, '.so-cart-page .so-cart__lines');
      expect((await one(page, '.so-cart-page .so-cart__checkout')).left).toBeGreaterThanOrEqual(lines.right);
    } finally {
      await page.close();
    }
  });

  it('keeps lines that can’t be bought before the checkout, stacked, at 1280px', async (ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(1280, cartPage(THREE, [{ title: 'Lambswool scarf', variant: 'Rust', price: '', quantity: 0 }]));
    try {
      const gone = await one(page, '.so-cart-page .so-cart__unavailable');
      expect((await one(page, '.so-cart-page .so-cart__checkout')).top).toBeGreaterThanOrEqual(gone.bottom);
      expect((await one(page, '.so-cart-page .so-cart__totals')).top).toBeGreaterThanOrEqual(gone.bottom);
    } finally {
      await page.close();
    }
  });

  it.for(['ltr', 'rtl'] as const)('puts each price at the end of its quantity’s row on a 390px phone (%s)', async (dir, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(390, cartPage(LONG), dir);
    try {
      expectLinesReadAcross(await measure(page, '.so-cart-page'), dir);
    } finally {
      await page.close();
    }
  });

  it('sets the title on the campaign ground, out to the screen’s edges, only while the cart has lines', async (ctx) => {
    if (!browser) return ctx.skip();
    const band = async (body: string) => {
      const page = await draw(1280, body);
      try {
        return await page.evaluate(() => {
          const h = document.querySelector<HTMLElement>('.so-cart-page > h1')!;
          const probe = document.body.appendChild(document.createElement('i'));
          probe.style.background = 'var(--so-color-campaign)';
          const campaign = getComputedStyle(probe).backgroundColor;
          const style = getComputedStyle(h);
          return { campaign, background: style.backgroundColor, shadow: style.boxShadow, clip: style.clipPath };
        });
      } finally {
        await page.close();
      }
    };
    const full = await band(cartPage(THREE));
    expect(full.background).toBe(full.campaign);
    expect(full.shadow).toContain(full.campaign);
    // The band reaches above the title into the page's top padding, and out past the screen's edges.
    expect(full.clip).toMatch(/^inset\(-\d/);
    const empty = await band(emptyPage);
    expect(empty.background).toBe('rgba(0, 0, 0, 0)');
    expect(empty.shadow).toBe('none');
  });
});

describe('Barrow’s cart drawer', () => {
  it.for([
    [320, ''],
    [390, 'html { font-size: 200%; }']
  ] as const)('sets each price under its quantity when the drawer is too narrow for both, at %ipx %s', async ([width, text], ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, `<style>${text}</style>${drawer([...LONG, { title: 'Merino crew', variant: '8', price: '123.456.789 ₫', quantity: 100 }])}`);
    try {
      expectLinesReadAcross(await measure(page, '.so-cart-drawer'), 'ltr', true);
    } finally {
      await page.close();
    }
  });

  it.for([
    [360, 'ltr'],
    [390, 'rtl'],
    [1280, 'ltr']
  ] as const)('stays one compact column, each price at the end of its quantity’s row, at %ipx (%s)', async ([width, dir], ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, drawer([...LONG, { title: 'Merino crew', variant: '8', price: '123.456.789 ₫', quantity: 100 }]), dir);
    try {
      expect(await page.$eval('dialog.so-cart-drawer', (d) => d.matches(':modal'))).toBe(true);
      expectLinesReadAcross(await measure(page, '.so-cart-drawer'), dir);
      // The page's table and summary column stay out of the drawer.
      const lines = await one(page, '.so-cart-drawer .so-cart__lines');
      expect((await one(page, '.so-cart-drawer .so-cart__totals')).top).toBeGreaterThanOrEqual(lines.bottom);
    } finally {
      await page.close();
    }
  });
});
