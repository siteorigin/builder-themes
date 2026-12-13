/**
 * A text button's underline marks its words, never the gap or the arrow after them, and the arrow stays just after the
 * last word, on its line, however the label wraps (#117). Drawn in Chromium with each theme's base stylesheet: the
 * strip after the last word is photographed with the underline on and again with it taken off, and the two must match;
 * the room just after the last word is photographed with the arrow shown and again hidden, and the two must differ,
 * while the words themselves must not change.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { THEMES } from '@themes/index';

const LABEL = 'Read the full annual report today';
// The underline: on one line, two and three. The arrow: every 20px between, where a balanced label once dropped it.
const UNDERLINED = [130, 190, 300];
const SWEPT = Array.from({ length: 11 }, (_, i) => 100 + i * 20);
const DIRS = ['ltr', 'rtl'] as const;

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

/** A link and a pressed toggle (which every theme underlines) for each direction and width, IDs `a-ltr-130`, `b-ltr-130`. */
function html(baseCss: string): string {
  const widths = [...new Set([...UNDERLINED, ...SWEPT])];
  const boxes = DIRS.flatMap((dir) =>
    widths.map(
      (w) =>
        `<div dir="${dir}" style="inline-size:${w}px;margin:24px"><a id="a-${dir}-${w}" class="so-btn so-btn--text" href="#">${LABEL}</a></div>` +
        `<div dir="${dir}" style="inline-size:${w}px;margin:24px"><button id="b-${dir}-${w}" type="button" aria-pressed="true" class="so-btn so-btn--text">${LABEL}</button></div>`
    )
  ).join('');
  // A phone number takes its own direction, which right to left can run against the arrow's.
  const phone = `<div dir="rtl" style="inline-size:300px;margin:24px"><a id="a-rtl-tel" class="so-btn so-btn--text" href="tel:+15550134">+1 555 0134</a></div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${baseCss}
body { margin: 0; background: #fff; color: #000; }
.no-line .so-btn--text { text-decoration: none !important; }
.ghost .so-btn--text::after { color: transparent !important; }
.gone .so-btn--text::after { visibility: hidden !important; }
.so-btn--text, .so-btn--text::after { transition: none !important; }
</style></head><body>${boxes}${phone}</body></html>`;
}

/**
 * After the last word, measured once: the underline's strip (from the middle of the last line to just below it, clear
 * of the line above's underline, out past the box's end) and the arrow's (the whole last line, up to 1.6em on).
 */
async function strips(page: Page, id: string) {
  const g = await page.evaluate((id) => {
    const el = document.getElementById(id)!;
    const range = document.createRange();
    range.selectNodeContents(el.firstChild!);
    const rects = [...range.getClientRects()];
    const last = rects[rects.length - 1];
    const box = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const em = parseFloat(getComputedStyle(el).fontSize);
    return { rtl, em, start: rtl ? last.left - 2 : last.right + 2, boxEnd: rtl ? box.left - 16 : box.right + 16, top: last.top, bottom: last.bottom, left: last.left, right: last.right };
  }, id);
  const span = (from: number, to: number) => ({ x: Math.min(from, to), width: Math.abs(to - from) });
  const mid = (g.top + g.bottom) / 2;
  return {
    underline: { ...span(g.start, g.boxEnd), y: mid, height: g.bottom - mid + 10 },
    arrow: { ...span(g.start, g.rtl ? g.start - 1.6 * g.em : g.start + 1.6 * g.em), y: g.top, height: g.bottom - g.top },
    words: { x: g.left, width: g.right - g.left, y: g.top, height: g.bottom - g.top }
  };
}

type Clip = { x: number; y: number; width: number; height: number };
async function shot(page: Page, clip: Clip, classes: string) {
  await page.evaluate((c) => (document.body.className = c), classes);
  return page.screenshot({ clip });
}

describe('a text button’s arrow', () => {
  it.for(THEMES.map((t) => [t.id, t] as const))('%s keeps the underline off the arrow, and the arrow on the last word’s line', { timeout: 120_000 }, async ([, theme], ctx) => {
    if (!browser) return ctx.skip();
    expect(theme.baseCss).toContain('.so-btn--text::after');
    const page = await browser.newPage({ viewport: { width: 400, height: 8000 } });
    try {
      await page.setContent(html(theme.baseCss));
      expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(true);
      const problems: string[] = [];
      for (const dir of DIRS) {
        for (const w of UNDERLINED) {
          const name = `${dir} at ${w}px`;
          // Pressed: the shared rule underlines a pressed toggle in every theme.
          const pressed = `b-${dir}-${w}`;
          await page.evaluate(() => (document.body.className = ''));
          expect(await page.$eval(`#${pressed}`, (el) => getComputedStyle(el).textDecorationLine)).toContain('underline');
          const p = (await strips(page, pressed)).underline;
          if (!(await shot(page, p, 'ghost')).equals(await shot(page, p, 'ghost no-line'))) problems.push(`${name}, pressed: the underline runs past the words`);
          // Hovered: in the themes that underline a text button on hover, or at rest.
          const link = `a-${dir}-${w}`;
          await page.hover(`#${link}`);
          expect(await page.$eval(`#${link}`, (el) => el.matches(':hover'))).toBe(true);
          const h = (await strips(page, link)).underline;
          if (!(await shot(page, h, 'ghost')).equals(await shot(page, h, 'ghost no-line'))) problems.push(`${name}, hovered: the underline runs past the words`);
          // Still there under the pointer, just after the last word and off it.
          const { arrow, words } = await strips(page, link);
          if ((await shot(page, arrow, 'no-line')).equals(await shot(page, arrow, 'no-line gone'))) problems.push(`${name}, hovered: the arrow is not just after the last word`);
          if (!(await shot(page, words, 'no-line')).equals(await shot(page, words, 'no-line gone'))) problems.push(`${name}, hovered: the arrow draws over the words`);
          await page.mouse.move(399, 7999);
        }
        for (const w of SWEPT) {
          const { arrow, words } = await strips(page, `a-${dir}-${w}`);
          if ((await shot(page, arrow, 'no-line')).equals(await shot(page, arrow, 'no-line gone'))) problems.push(`${dir} at ${w}px: the arrow is not just after the last word, on its line`);
          if (!(await shot(page, words, 'no-line')).equals(await shot(page, words, 'no-line gone'))) problems.push(`${dir} at ${w}px: the arrow draws over the words`);
        }
      }
      const { words } = await strips(page, 'a-rtl-tel');
      if (!(await shot(page, words, 'no-line')).equals(await shot(page, words, 'no-line gone'))) problems.push('a phone number right to left: the arrow draws over it');
      expect(problems).toEqual([]);
    } finally {
      await page.close();
    }
  });
});
