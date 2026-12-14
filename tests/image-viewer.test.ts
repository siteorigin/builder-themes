/**
 * The full-size image viewer keeps the photo, its caption and its controls together, and gives the photo the room, on a
 * phone held upright and turned sideways (#246), and on a tablet and a desktop. Drawn in Chromium with each theme's
 * base stylesheet and its own tokens, in the markup Studio's runtime writes for it: photos with a caption and the
 * arrows, floor plans alone and among others, a portrait photo with a long caption and a panorama. Upright, the caption
 * sits just under the photo; on a screen wider than a 3:2 photo, Close and the arrows leave the photo the whole height,
 * and a plan opens larger than the page showed it (386 px wide).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { STYLES_DIR, generateProject } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';

type Shot = { width: number; height: number; caption: string; count: string };

const GARDEN: Shot = { width: 1800, height: 1200, caption: 'The walled garden in June.', count: '3 of 12' };
const PLAN: Shot = { width: 2400, height: 2146, caption: '', count: '' };
const KITCHEN: Shot = {
  width: 1200,
  height: 1800,
  caption:
    'The kitchen faces the walled garden, with a long oak table under the skylight, the pantry behind the sliding door and the back stair down to the boot room, which opens onto the terrace and the herb beds along the south wall.',
  count: '2 of 5'
};

const PHOTO: Shot = { width: 1800, height: 1200, caption: '', count: '' };
const PLANS: Shot = { width: 2400, height: 2146, caption: '', count: '2 of 3' };
const PANORAMA: Shot = { width: 4000, height: 1000, caption: 'The estuary at low tide.', count: '1 of 4' };

const UPRIGHT = { width: 390, height: 780 };
const SIDEWAYS = { width: 780, height: 390 };
const SMALL_SIDEWAYS = { width: 568, height: 320 };
const DESKTOP = { width: 1280, height: 800 };
const TABLET = { width: 1024, height: 768 };
const SHORT_WINDOW = { width: 499, height: 333 };

/**
 * Each case, its screen, and the smallest photo it must show (before #246, sideways: 306 × 204, the plan 302 wide; on a
 * desktop, the garden 920 × 613; on a 4:3 tablet, a photo alone 976 × 651).
 */
const CASES = [
  { name: 'the garden upright', shot: GARDEN, screen: UPRIGHT, min: { width: 360, height: 240 } },
  { name: 'the garden sideways', shot: GARDEN, screen: SIDEWAYS, min: { width: 430, height: 285 } },
  { name: 'the plan upright', shot: PLAN, screen: UPRIGHT, min: { width: 360, height: 320 } },
  { name: 'the plan sideways', shot: PLAN, screen: SIDEWAYS, min: { width: 400, height: 355 } },
  { name: 'the kitchen upright', shot: KITCHEN, screen: UPRIGHT, min: { width: 250, height: 380 } },
  { name: 'the kitchen sideways', shot: KITCHEN, screen: SIDEWAYS, min: { width: 130, height: 200 } },
  { name: 'the panorama upright', shot: PANORAMA, screen: UPRIGHT, min: { width: 360, height: 90 } },
  { name: 'the panorama sideways', shot: PANORAMA, screen: SIDEWAYS, min: { width: 600, height: 150 } },
  { name: 'the garden on a small phone sideways', shot: GARDEN, screen: SMALL_SIDEWAYS, min: { width: 340, height: 225 } },
  { name: 'a plan among others upright', shot: PLANS, screen: UPRIGHT, min: { width: 360, height: 320 } },
  { name: 'the garden on a desktop', shot: GARDEN, screen: DESKTOP, min: { width: 1000, height: 666 } },
  { name: 'a photo alone on a tablet', shot: PHOTO, screen: TABLET, min: { width: 960, height: 640 } },
  { name: 'the garden in a short window', shot: GARDEN, screen: SHORT_WINDOW, min: { width: 350, height: 233 } },
  { name: 'a photo alone in a short window', shot: PHOTO, screen: SHORT_WINDOW, min: { width: 380, height: 253 } },
  { name: 'the garden on a tablet', shot: GARDEN, screen: TABLET, min: { width: 860, height: 573 } }
];

/** Whether Close and the arrows sit beside the photo: a gallery from 7:5, a photo alone from 3:2. */
const beside = (c: (typeof CASES)[number]) => c.screen.width / c.screen.height >= (c.shot.count ? 1.4 : 1.5);

const previous = listThemes();
const tokens = new Map<string, string>();
let browser: Browser | undefined;

beforeAll(async () => {
  const packs = new Map<string, ThemePack>(THEMES.map((t) => [t.id, packOf(t, process.cwd()).pack]));
  registerPacks([...packs.values()]);
  for (const t of THEMES) tokens.set(t.id, generateProject(createStarterState('blank', 'Studio', false, t.id)).get(`${STYLES_DIR}/tokens.css`) ?? '');
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // A machine without `npx playwright install chromium` skips these, as tests/audit.test.ts does.
    if (!String(err).includes("Executable doesn't exist")) throw err;
  }
}, 120_000);

afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
});

const picture = (s: Shot) =>
  'data:image/svg+xml,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}"><rect width="100%" height="100%" fill="#6a8"/></svg>`);

const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/** The page and the viewer as Studio's runtime writes it (studio/src/generator/runtime-files.ts), opened with showModal. */
function html(css: string, s: Shot, dir: string): string {
  const caption = s.caption ? `<figcaption class="so-viewer__caption">${s.caption}</figcaption>` : '';
  const nav = s.count
    ? `<div class="so-viewer__nav"><button type="button" class="so-viewer__step" id="previous">${icon('m15 18-6-6 6-6')}<span class="so-visually-hidden">Previous</span></button><p class="so-viewer__count">${s.count}</p><button type="button" class="so-viewer__step" id="next">${icon('m9 18 6-6-6-6')}<span class="so-visually-hidden">Next</span></button></div>`
    : '';
  return `<!doctype html><html lang="en" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${css}</style></head><body>
<dialog class="so-viewer" aria-label="Photo"><button type="button" class="so-viewer__close">${icon('M18 6 6 18M6 6l12 12')}<span class="so-visually-hidden">Close</span></button>
<figure class="so-viewer__figure"><img class="so-viewer__img" src="${picture(s)}" alt="" width="${s.width}" height="${s.height}">${caption}</figure>${nav}</dialog></body></html>`;
}

type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
type Measured = { fit: string; picture: Box; figure: Box; caption?: Box; count?: Box; close: Box; previous?: Box; next?: Box };

/** What the viewer draws: the photo inside its contained image box, and each of the other parts' boxes. */
async function measure(page: Page): Promise<Measured> {
  return page.evaluate(`(() => {
    const box = (el) => { if (!el) return undefined; const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height }; };
    const img = document.querySelector('.so-viewer__img');
    const b = img.getBoundingClientRect();
    const scale = Math.min(b.width / img.naturalWidth, b.height / img.naturalHeight);
    const width = img.naturalWidth * scale, height = img.naturalHeight * scale;
    const left = b.left + (b.width - width) / 2, top = b.top + (b.height - height) / 2;
    return {
      fit: getComputedStyle(img).objectFit + ' ' + getComputedStyle(img).objectPosition,
      picture: { left, top, right: left + width, bottom: top + height, width, height }, figure: box(document.querySelector('.so-viewer__figure')),
      caption: box(document.querySelector('.so-viewer__caption')),
      count: box(document.querySelector('.so-viewer__count')), close: box(document.querySelector('.so-viewer__close')),
      previous: box(document.getElementById('previous')), next: box(document.getElementById('next'))
    };
  })()`);
}

const middle = (top: number, bottom: number) => (top + bottom) / 2;
const overlaps = (a: Box, b: Box) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;

describe('the full-size image viewer', () => {
  it.for(THEMES.map((t) => [t.id, t] as const))('%s keeps the photo large, with its caption and controls, upright and sideways', { timeout: 120_000 }, async ([id, theme], ctx) => {
    if (!browser) return ctx.skip();
    expect(tokens.get(id)).toContain('--so-color-');
    const css = `${tokens.get(id)}\n${theme.baseCss}`;
    const problems: string[] = [];
    for (const c of CASES) {
      for (const dir of ['ltr', 'rtl']) {
        const name = `${c.name}, ${dir}`;
        const page = await browser.newPage({ viewport: c.screen });
        try {
          await page.setContent(html(css, c.shot, dir));
          await page.evaluate(`(async () => { await document.querySelector('.so-viewer__img').decode(); await document.fonts.ready; document.querySelector('dialog').showModal(); })()`);
          const m = await measure(page);
          const { picture: p } = m;
          // The photo is measured inside its image box, which holds it whole and centred.
          if (m.fit !== 'contain 50% 50%') problems.push(`${name}: the photo is drawn with object-fit and position ${m.fit}`);
          if (p.width < c.min.width - 0.5 || p.height < c.min.height - 0.5) problems.push(`${name}: the photo is ${Math.round(p.width)} × ${Math.round(p.height)}, under ${c.min.width} × ${c.min.height}`);
          if (m.caption && (m.caption.top < p.bottom - 0.5 || m.caption.top - p.bottom > 16)) problems.push(`${name}: the caption is ${Math.round(m.caption.top - p.bottom)}px from the photo`);
          const parts = Object.entries({ photo: p, caption: m.caption, count: m.count, Close: m.close, Previous: m.previous, Next: m.next }).filter((e): e is [string, Box] => !!e[1]);
          for (const [part, b] of parts) {
            if (b.left < -0.5 || b.top < -0.5 || b.right > c.screen.width + 0.5 || b.bottom > c.screen.height + 0.5) problems.push(`${name}: ${part} runs off the screen`);
          }
          for (const [i, [a, ab]] of parts.entries()) {
            for (const [b, bb] of parts.slice(i + 1)) if (overlaps(ab, bb)) problems.push(`${name}: ${a} overlaps ${b}`);
          }
          for (const [part, b] of parts.filter(([part]) => ['Close', 'Previous', 'Next'].includes(part))) {
            if (b.width < 43.5 || b.height < 43.5) problems.push(`${name}: ${part} is ${Math.round(b.width)} × ${Math.round(b.height)}, under 44 × 44`);
          }
          // Previous at the start and Next at the end, level: on a wide screen, either side of the photo.
          if (m.previous && m.next) {
            const [start, end] = dir === 'ltr' ? [m.previous, m.next] : [m.next, m.previous];
            if (start.left >= end.left) problems.push(`${name}: Previous is not at the start`);
            if (Math.abs(m.previous.top - m.next.top) > 0.5) problems.push(`${name}: the arrows are not level`);
            if (beside(c) && !(start.right <= p.left && end.left >= p.right)) problems.push(`${name}: the arrows are not either side of the photo`);
          }
          if (c.shot.count && !(m.count && m.count.height > 0)) problems.push(`${name}: the count is not shown`);
          // Close at the end, and on a wide screen beside the photo rather than in a row of its own above it.
          if (dir === 'ltr' ? m.close.left < c.screen.width / 2 : m.close.right > c.screen.width / 2) problems.push(`${name}: Close is not at the end`);
          const wide = beside(c);
          if (wide && !(m.close.right <= p.left || m.close.left >= p.right)) problems.push(`${name}: Close is not beside the photo`);
          // Otherwise Close has its own row above the photo, and the arrows theirs below it.
          if (!wide && m.close.bottom > p.top + 0.5) problems.push(`${name}: Close is not above the photo`);
          if (!wide && m.previous && m.previous.top < (m.caption?.bottom ?? p.bottom) - 0.5) problems.push(`${name}: the arrows are not below the photo`);
          // The photo and its caption read as one with the arrows: with the arrows below, they rest on them; with the
          // arrows at the sides, they sit centred between them. A photo alone, with neither, is centred in its room.
          const group = { top: p.top, bottom: m.caption?.bottom ?? p.bottom };
          if (m.previous && !wide && m.previous.top - group.bottom > 24) problems.push(`${name}: the photo is ${Math.round(m.previous.top - group.bottom)}px above the arrows`);
          if (m.previous && wide && Math.abs(middle(group.top, group.bottom) - middle(m.previous.top, m.previous.bottom)) > 24) problems.push(`${name}: the photo is not centred between the arrows`);
          if (!m.previous && !m.caption && Math.abs(middle(p.top, p.bottom) - middle(m.figure.top, m.figure.bottom)) > 1) problems.push(`${name}: the photo alone is not centred`);
        } finally {
          await page.close();
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
