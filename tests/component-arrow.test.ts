/**
 * A link's underline marks its words, never an arrow a component draws before or after them (#117). The base
 * stylesheets' text button is held by tests/text-button-arrow.test.ts; this holds the arrows components draw for
 * themselves. Each theme's showcase (every component, filled from its first fixture, with the site's pages, posts and
 * products to list) is drawn in Chromium at a desktop and a phone width, left to right and right to left. Every link,
 * button or cue that holds an arrow is photographed at rest, hovered and pressed, whenever anything around it is
 * underlined: once as drawn and once with every underline taken off, with the glyphs' ink hidden both times. Anything
 * that changes outside the words' own boxes is an underline running under the gap or the arrow.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import sharp from 'sharp';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { caseNames, renderCases } from '../scripts/capture-project';
import { firstFixture, openingFixture, showcaseState } from '../scripts/showcase-state';

/** The glyphs drawn as arrows, in markup or in a pseudo-element's content. */
const ARROWS = '→←↗↖↘↙↓↑';
const INTERACTIVE = 'a[href], button, summary, [role="button"], [role="tab"]';
const WIDTHS = [1280, 390];
const DIRS = ['ltr', 'rtl'] as const;
const STATES = ['rest', 'hover', 'press'] as const;
const root = process.cwd();
const previous = listThemes();
const packs: ThemePack[] = [];
let browser: Browser | undefined;

beforeAll(async () => {
  packs.push(...THEMES.map((t) => packOf(t, root).pack));
  registerPacks(packs);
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

// Motion stopped and scroll-in reveals shown, then the photographs' two switches: the arrows' ink hidden (an underline
// drawn for the words keeps the words' colour; hiding the words' own ink would hide their underline in Chromium), and
// every underline taken off the box, its contents and its ancestors.
const STYLE = `html { scroll-behavior: auto !important; }
*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }
[data-appear] { opacity: 1 !important; transform: none !important; translate: none !important; }
.aa-ghost [data-aa-arrow], .aa-ghost [data-aa]::before, .aa-ghost [data-aa]::after, .aa-ghost [data-aa] *::before, .aa-ghost [data-aa] *::after { -webkit-text-fill-color: transparent !important; }
.aa-noline [data-aa-up], .aa-noline [data-aa], .aa-noline [data-aa] *, .aa-noline [data-aa]::before, .aa-noline [data-aa]::after, .aa-noline [data-aa] *::before, .aa-noline [data-aa] *::after { text-decoration-line: none !important; }`;

type Rect = { l: number; r: number; t: number; b: number; em: number };
type Geometry = { clip: { x: number; y: number; width: number; height: number } | null; pt: { x: number; y: number } | null };

/** In the page: marks each box holding an arrow (the link or button around it, else the cue drawing it) `data-aa-id`. */
function markBoxes([arrows, interactive]: [string, string]): Array<{ id: number; text: string }> {
  const has = (s: string) => [...s].some((c) => arrows.includes(c));
  const only = (s: string) => {
    const t = s.replace(/\s/g, '');
    return t.length > 0 && [...t].every((c) => arrows.includes(c));
  };
  const drawn = (el: Element, p: string) => {
    const c = getComputedStyle(el, p).content;
    return !!c && c !== 'none' && c !== 'normal' && has(c);
  };
  const boxes = new Set<Element>();
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && has(n.textContent ?? ''));
    if (!own && !drawn(el, '::before') && !drawn(el, '::after')) continue;
    boxes.add(el.closest(interactive) ?? (own && only(el.textContent ?? '') && el.parentElement ? el.parentElement : el));
  }
  return [...boxes].map((el, id) => (el.setAttribute('data-aa-id', String(id)), { id, text: (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 50) }));
}

/** In the page: marks a box and scrolls it to the middle of the screen; its clip and a point that hovers it. */
function measure([id, arrows, interactive]: [number, string, string]): Geometry {
  const el = document.querySelector(`[data-aa-id="${id}"]`)!;
  for (const a of ['data-aa', 'data-aa-up', 'data-aa-arrow']) document.querySelectorAll(`[${a}]`).forEach((e) => e.removeAttribute(a));
  el.setAttribute('data-aa', '');
  for (let up = el.parentElement; up; up = up.parentElement) up.setAttribute('data-aa-up', '');
  el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const only = (s: string) => {
    const t = s.replace(/\s/g, '');
    return t.length > 0 && [...t].every((c) => arrows.includes(c));
  };
  for (const e of el.querySelectorAll('*')) if (only(e.textContent ?? '')) e.setAttribute('data-aa-arrow', '');
  const box = el.getBoundingClientRect();
  const x = Math.max(0, box.left - 6), y = Math.max(0, box.top - 6);
  const width = Math.min(innerWidth, box.right + 6) - x, height = Math.min(innerHeight, box.bottom + 6) - y;
  // Hovered through the box itself, or else through the link of the card it sits in.
  const target = el.matches(interactive) ? el : el.closest('article, li, figure')?.querySelector(interactive);
  let pt: Geometry['pt'] = null;
  if (target) {
    const r = target.getBoundingClientRect();
    for (const fx of [0.5, 0.25, 0.75, 0.1, 0.9])
      for (const fy of [0.5, 0.3, 0.7]) {
        const hit = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
        if (!pt && hit && (hit === target || target.contains(hit))) pt = { x: r.left + r.width * fx, y: r.top + r.height * fy };
      }
  }
  return { clip: width > 1 && height > 1 ? { x, y, width, height } : null, pt };
}

/** In the page: the boxes of the marked box's words (not its arrows), read in the state being photographed. */
function wordsOf(arrows: string): Rect[] {
  const el = document.querySelector('[data-aa]')!;
  const only = (s: string) => {
    const t = s.replace(/\s/g, '');
    return t.length > 0 && [...t].every((c) => arrows.includes(c));
  };
  const words: Rect[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const p = n.parentElement!;
    const t = n.textContent ?? '';
    if (!t.trim() || only(t) || p.closest('.so-visually-hidden, [hidden], [aria-hidden="true"]') || getComputedStyle(p).visibility === 'hidden') continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const em = parseFloat(getComputedStyle(p).fontSize);
    for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) words.push({ l: r.left, r: r.right, t: r.top, b: r.bottom, em });
  }
  return words;
}

/**
 * In the page: whether the marked box, anything in it or anything around it draws a line through or under its text,
 * read with the photographs' switches off.
 */
function underlined(): boolean {
  document.documentElement.classList.remove('aa-ghost', 'aa-noline');
  const el = document.querySelector('[data-aa]')!;
  return [el, ...el.querySelectorAll('*'), ...document.querySelectorAll('[data-aa-up]')].some((e) => getComputedStyle(e).textDecorationLine !== 'none');
}

async function photo(page: Page, clip: NonNullable<Geometry['clip']>, modes: string[]) {
  await page.evaluate((m) => {
    document.documentElement.classList.remove('aa-ghost', 'aa-noline');
    document.documentElement.classList.add(...m);
  }, modes);
  const { data, info } = await sharp(await page.screenshot({ clip })).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels };
}

/**
 * How many pixels the underline changes outside the words' boxes and the strip just under them. A line may overhang the
 * words' ends a little (a tenth of their size: tight tracking at a display size), never as far as an arrow's gap.
 */
function stray(a: Awaited<ReturnType<typeof photo>>, b: Awaited<ReturnType<typeof photo>>, clip: NonNullable<Geometry['clip']>, words: Rect[]): number {
  let n = 0;
  for (let y = 0; y < a.h; y++)
    for (let x = 0; x < a.w; x++) {
      const i = (y * a.w + x) * a.ch;
      if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) < 24) continue;
      const px = clip.x + x + 0.5, py = clip.y + y + 0.5;
      if (!words.some((r) => px >= r.l - Math.max(1.5, 0.1 * r.em) && px <= r.r + Math.max(1.5, 0.1 * r.em) && py >= r.t - 2 && py <= r.b + 0.5 * r.em)) n++;
    }
  return n;
}

describe('an arrow a component draws', () => {
  it.for(THEMES.filter((t) => t.id !== 'foundation-alt').map((t) => [t.id] as const))('%s keeps every underline off its showcase’s arrows', { timeout: 600_000 }, async ([themeId], ctx) => {
    if (!browser) return ctx.skip();
    const state = showcaseState({ site: themeId, packs, fixture: (pack, id) => firstFixture(root, pack, id), opening: (pack, page) => openingFixture(root, pack, page) });
    const cases = caseNames(state.site.pageOrder.map((pageId) => ({ pageId, route: state.pages[pageId].route })));
    const rendered = await renderCases({ state, cases });
    const problems = new Set<string>();
    try {
      for (const w of WIDTHS) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        try {
          for (const [i, c] of cases.entries()) {
            for (const dir of DIRS) {
              await page.setContent(rendered.html(i), { waitUntil: 'load' });
              await page.addStyleTag({ content: STYLE });
              await page.evaluate((d) => {
                document.documentElement.dir = d;
                for (const t of ['click', 'submit']) window.addEventListener(t, (e) => (e.preventDefault(), e.stopImmediatePropagation()), true);
              }, dir);
              for (const box of await page.evaluate(markBoxes, [ARROWS, INTERACTIVE] as [string, string])) {
                const g = await page.evaluate(measure, [box.id, ARROWS, INTERACTIVE] as [number, string, string]);
                if (!g.clip) continue;
                for (const s of STATES) {
                  if (s !== 'rest' && !g.pt) continue;
                  await page.mouse.move(s === 'rest' ? 1 : g.pt!.x, s === 'rest' ? 1 : g.pt!.y);
                  if (s === 'press') await page.mouse.down();
                  // The words are read in each state: a hover may move them (Rondo's titles step along).
                  const words = await page.evaluate(wordsOf, ARROWS);
                  if (words.length && (await page.evaluate(underlined))) {
                    const n = stray(await photo(page, g.clip, ['aa-ghost']), await photo(page, g.clip, ['aa-ghost', 'aa-noline']), g.clip, words);
                    if (n > 4) problems.add(`${c.name} at ${w}px, ${dir}, ${s}: the underline runs past “${box.text}”`);
                  }
                  // Released where it was pressed, so no drag starts (the click itself is cancelled).
                  if (s === 'press') await page.mouse.up();
                }
              }
            }
          }
        } finally {
          await page.close();
        }
      }
    } finally {
      rendered.dispose();
    }
    expect([...problems]).toEqual([]);
  });
});
