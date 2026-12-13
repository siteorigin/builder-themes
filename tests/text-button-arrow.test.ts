/**
 * A text button's underline marks its words, never the gap or the arrow after them, and the arrow stays on the last
 * word's line however the label wraps (#117). Drawn in Chromium with each theme's base stylesheet: the strip after the
 * last word is photographed with the underline on and again with it taken off, and the two must match; with the
 * arrow shown and again hidden, and the two must differ.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { THEMES } from '@themes/index';

const LABEL = 'Read the full annual report today';
// One line, two and three, including a box exactly as wide as the words, where a balanced label once dropped its arrow.
const WIDTHS = [130, 190, 300];
const CASES = ['ltr', 'rtl'].flatMap((dir) => WIDTHS.map((width) => ({ dir, width })));

let browser: Browser | undefined;

beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips these, as tests/audit.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
});

afterAll(async () => {
  await browser?.close();
});

/** The page: each case twice, as a link (hovered by the test) and as a pressed toggle, which every theme underlines. */
function html(baseCss: string): string {
  const boxes = CASES.map(
    ({ dir, width }, i) =>
      `<div dir="${dir}" style="inline-size:${width}px;margin:24px"><a id="a${i}" class="so-btn so-btn--text" href="#">${LABEL}</a></div>` +
      `<div dir="${dir}" style="inline-size:${width}px;margin:24px"><button id="b${i}" type="button" aria-pressed="true" class="so-btn so-btn--text">${LABEL}</button></div>`
  ).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${baseCss}
body { margin: 0; background: #fff; color: #000; }
.no-line .so-btn--text { text-decoration: none !important; }
.ghost .so-btn--text::after { color: transparent !important; }
.gone .so-btn--text::after { visibility: hidden !important; }
.so-btn--text, .so-btn--text::after { transition: none !important; }
</style></head><body>${boxes}</body></html>`;
}

/**
 * The strip from just past the last word to beyond the box's end: over the whole last line (where the arrow is drawn),
 * or from its middle to just below it (where its underline is drawn, clear of the line above's).
 */
async function afterWords(page: Page, id: string, band: 'line' | 'underline') {
  const g = await page.evaluate((id) => {
    const el = document.getElementById(id)!;
    const range = document.createRange();
    range.selectNodeContents(el.firstChild!);
    const rects = [...range.getClientRects()];
    const last = rects[rects.length - 1];
    const box = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    return { x0: rtl ? box.left - 16 : last.right + 2, x1: rtl ? last.left - 2 : box.right + 16, top: last.top, bottom: last.bottom };
  }, id);
  const top = band === 'line' ? g.top : (g.top + g.bottom) / 2;
  return { x: g.x0, y: top, width: g.x1 - g.x0, height: g.bottom - top + (band === 'line' ? 0 : 10) };
}

async function shot(page: Page, id: string, classes: string, band: 'line' | 'underline' = 'underline') {
  await page.evaluate((c) => (document.body.className = c), classes);
  return page.screenshot({ clip: await afterWords(page, id, band) });
}

const withArrow = THEMES.filter((t) => t.baseCss.includes('.so-btn--text::after'));

describe('a text button’s arrow', () => {
  it.each(withArrow.map((t) => [t.id, t] as const))('%s keeps the underline off the arrow, and the arrow on the last word’s line', async (_id, theme, ctx) => {
    if (!browser) return ctx.skip();
    const page = await browser.newPage({ viewport: { width: 400, height: 2400 } });
    try {
      await page.setContent(html(theme.baseCss));
      const problems: string[] = [];
      for (const [i, c] of CASES.entries()) {
        const name = `${c.dir} at ${c.width}px`;
        // Pressed: the shared rule underlines a pressed toggle in every theme.
        if (!(await shot(page, `b${i}`, 'ghost')).equals(await shot(page, `b${i}`, 'ghost no-line'))) problems.push(`${name}, pressed: the underline runs past the words`);
        // Hovered: in the themes that underline a text button on hover, or at rest.
        await page.hover(`#a${i}`);
        if (!(await shot(page, `a${i}`, 'ghost')).equals(await shot(page, `a${i}`, 'ghost no-line'))) problems.push(`${name}, hovered: the underline runs past the words`);
        if ((await shot(page, `a${i}`, 'no-line', 'line')).equals(await shot(page, `a${i}`, 'no-line gone', 'line'))) problems.push(`${name}: the arrow is not after the last word, on its line`);
        await page.mouse.move(399, 2399);
      }
      expect(problems).toEqual([]);
    } finally {
      await page.close();
    }
  });
});
