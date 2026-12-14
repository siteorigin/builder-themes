/**
 * Barrow's cart, as a shopper checks an order before paying (#249). Drawn in Chromium with the markup and rules the
 * pinned Studio's runtime gives the cart, Barrow's base stylesheet and its tokens: on the /cart/ page the summary stands
 * beside the lines on a wide screen, quantities and prices line up from line to line, and in the drawer and on a phone
 * each line's price sits at the end of its quantity's row. Long names, a long localised price and a three-figure
 * quantity still fit.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { SHOPIFY_CART_CSS } from '@generator/shopify-cart';
import { generateTokensCss } from '@generator/tokens';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';

interface Line {
  title: string;
  variant?: string;
  price: string;
  quantity: number;
}

const THREE: Line[] = [
  { title: 'Field overshirt', variant: '4', price: '$256.00', quantity: 2 },
  { title: 'Merino crew', variant: '8', price: '$148.00', quantity: 1 },
  { title: 'Ribbed beanie', variant: 'Charcoal / One size', price: '$152.00', quantity: 4 }
];
const LONG: Line[] = [
  { title: 'Field overshirt in heavyweight brushed organic cotton twill', variant: 'Oatmeal marl / Extra extra large / Organic brushed cotton', price: '1.234.567,89 ₫', quantity: 100 },
  { title: 'Gift card', price: '25,00 €', quantity: 3 },
  { title: 'Merino crew', variant: '8', price: '148,00 €', quantity: 1 }
];

/** The cart's contents as the runtime's CartContents draws them (studio/src/generator/shopify-cart.ts). */
function contents(lines: Line[], page: boolean): string {
  const items = lines
    .map(
      (l) =>
        `<li class="so-cart__line"><span class="so-cart__image" aria-hidden="true"></span><div class="so-cart__details"><p class="so-cart__title">${l.title}</p>` +
        (l.variant ? `<p class="so-cart__variant">${l.variant}</p>` : '') +
        `<p class="so-cart__price">${l.price}</p><div class="so-cart__actions"><div class="so-cart__quantity" role="group"><button type="button">−</button><span class="so-cart__count">${l.quantity}</span><button type="button">+</button></div>` +
        `<button type="button" class="so-cart__remove" aria-label="Remove">×</button></div></div></li>`
    )
    .join('');
  return (
    `<div class="so-cart"><ul class="so-cart__lines">${items}</ul>` +
    `<form class="so-cart__discount"><label for="code">Discount code</label><input id="code" /><button type="submit" class="so-btn so-btn--secondary">Apply</button></form>` +
    `<dl class="so-cart__totals"><div><dt>Subtotal</dt><dd>$556.00</dd></div><div class="so-cart__total"><dt>Total</dt><dd>$556.00</dd></div></dl>` +
    `<p class="so-cart__note">Taxes and shipping are calculated at checkout.</p><button type="button" class="so-btn so-btn--primary so-cart__checkout">Check out</button>` +
    (page ? '' : '<a class="so-cart__page" href="#">View cart</a>') +
    '</div>'
  );
}

const cartPage = (lines: Line[]) => `<section class="so-cart-page"><h1>Cart</h1>${contents(lines, true)}</section>`;
const emptyPage = '<section class="so-cart-page"><h1>Cart</h1><div class="so-cart"><p class="so-cart__empty">Your cart is empty.</p></div></section>';
const drawer = (lines: Line[]) =>
  `<dialog class="so-cart-drawer" open><div class="so-cart-drawer__panel"><div class="so-cart-drawer__head"><h2 class="so-cart-drawer__title">Cart</h2><button type="button" class="so-cart-drawer__close">×</button></div>${contents(lines, false)}</div></dialog>`;

let browser: Browser | undefined;
let css = '';
const previous = listThemes();

beforeAll(async () => {
  const barrow = THEMES.find((t) => t.id === 'barrow')!;
  const pack: ThemePack = packOf(barrow, process.cwd()).pack;
  registerPacks([pack]);
  css = `${generateTokensCss(createStarterState('blank', 'Studio', false, 'barrow'))}\n${barrow.baseCss}\n${SHOPIFY_CART_CSS}`;
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips these, as tests/audit.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
});

async function draw(width: number, body: string, dir: 'ltr' | 'rtl' = 'ltr'): Promise<Page> {
  const page = await browser!.newPage({ viewport: { width, height: 900 } });
  await page.setContent(`<!doctype html><html lang="en" dir="${dir}"><head><meta charset="utf-8"><style>${css}\nbody { margin: 0; } * { animation: none !important; }</style></head><body>${body}</body></html>`);
  return page;
}

type Box = { left: number; right: number; top: number; bottom: number; width: number };
const boxes = (page: Page, selector: string): Promise<Box[]> =>
  page.$$eval(selector, (els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
    })
  );
/** How far each value is from the first. */
const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

/** Each line's price is on its quantity's row, at the end of the line, and nothing runs past the cart. */
async function expectPriceBesideQuantity(page: Page, root: string) {
  const prices = await boxes(page, `${root} .so-cart__lines .so-cart__price`);
  const quantities = await boxes(page, `${root} .so-cart__lines .so-cart__quantity`);
  const details = await boxes(page, `${root} .so-cart__lines .so-cart__details`);
  expect(prices).toHaveLength(quantities.length);
  prices.forEach((p, i) => {
    const middle = (p.top + p.bottom) / 2;
    expect(middle).toBeGreaterThan(quantities[i].top);
    expect(middle).toBeLessThan(quantities[i].bottom);
    expect(Math.abs(p.right - details[i].right)).toBeLessThanOrEqual(1);
  });
  const cart = (await boxes(page, `${root} .so-cart`))[0];
  for (const el of await boxes(page, `${root} .so-cart__line *`)) expect(el.right).toBeLessThanOrEqual(cart.right + 1);
}

describe('Barrow’s cart page', () => {
  it('stands the summary beside the lines at 1280px, with prices and quantities in columns', async (ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(1280, cartPage(THREE));
    try {
      const lines = (await boxes(page, '.so-cart-page .so-cart__lines'))[0];
      const totals = (await boxes(page, '.so-cart-page .so-cart__totals'))[0];
      const checkout = (await boxes(page, '.so-cart-page .so-cart__checkout'))[0];
      expect(totals.left).toBeGreaterThan(lines.right);
      expect(totals.top).toBeLessThan(lines.bottom);
      expect(checkout.bottom).toBeLessThan(lines.bottom);
      // The lines use the page: more than half of it, where a 40rem column once left most of it empty.
      expect(lines.width).toBeGreaterThan(640);
      expect(spread((await boxes(page, '.so-cart__price')).map((b) => b.right))).toBeLessThanOrEqual(1);
      expect(spread((await boxes(page, '.so-cart__quantity')).map((b) => b.left))).toBeLessThanOrEqual(1);
      expect(spread((await boxes(page, '.so-cart__remove')).map((b) => b.left))).toBeLessThanOrEqual(1);
    } finally {
      await page.close();
    }
  });

  it.for([768, 1024, 1200, 1440] as const)('keeps a long line in its columns at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, cartPage(LONG));
    try {
      expect(spread((await boxes(page, '.so-cart__price')).map((b) => b.right))).toBeLessThanOrEqual(1);
      expect(spread((await boxes(page, '.so-cart__quantity')).map((b) => b.left))).toBeLessThanOrEqual(1);
      // The product's name keeps a readable measure beside the quantity and price.
      for (const title of await boxes(page, '.so-cart__title')) expect(title.width).toBeGreaterThan(160);
      const page_ = (await boxes(page, '.so-cart-page'))[0];
      for (const el of await boxes(page, '.so-cart *')) expect(el.right).toBeLessThanOrEqual(page_.right + 1);
    } finally {
      await page.close();
    }
  });

  it.for(['ltr', 'rtl'] as const)('puts each price at the end of its quantity’s row on a 390px phone (%s)', async (dir, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(390, cartPage(LONG), dir);
    try {
      if (dir === 'ltr') await expectPriceBesideQuantity(page, '.so-cart-page');
      else {
        const prices = await boxes(page, '.so-cart__price');
        const details = await boxes(page, '.so-cart__details');
        prices.forEach((p, i) => expect(Math.abs(p.left - details[i].left)).toBeLessThanOrEqual(1));
      }
    } finally {
      await page.close();
    }
  });

  it('sets the title on the campaign ground only while the cart has lines', async (ctx) => {
    if (!browser) return ctx.skip();
    const ground = async (body: string) => {
      const page = await draw(1280, body);
      try {
        return await page.$eval('.so-cart-page > h1', (h) => getComputedStyle(h).backgroundColor);
      } finally {
        await page.close();
      }
    };
    expect(await ground(cartPage(THREE))).not.toBe('rgba(0, 0, 0, 0)');
    expect(await ground(emptyPage)).toBe('rgba(0, 0, 0, 0)');
  });
});

describe('Barrow’s cart drawer', () => {
  it.for([390, 1280] as const)('stays one compact column, each price at the end of its quantity’s row, at %ipx', async (width, ctx) => {
    if (!browser) return ctx.skip();
    const page = await draw(width, drawer(LONG));
    try {
      await expectPriceBesideQuantity(page, '.so-cart-drawer');
      // The page's table and summary column stay out of the drawer.
      const lines = (await boxes(page, '.so-cart-drawer .so-cart__lines'))[0];
      const totals = (await boxes(page, '.so-cart-drawer .so-cart__totals'))[0];
      expect(totals.top).toBeGreaterThanOrEqual(lines.bottom);
    } finally {
      await page.close();
    }
  });
});
