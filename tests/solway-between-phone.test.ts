/**
 * Solway's opening between two faces on a phone (siteorigin/studio-themes#307): the faces are drawn small enough that
 * Willow Counselling's sentence, the counsellor, her fees and the way to ask for a first call all fit a short phone's
 * first screen, in that order, below both profiles. Longer copy and a cleared portrait still keep the words clear of the
 * faces and inside the page. From 768 px the faces stay at the page's edges, as before.
 *
 * Without Chromium the tests are skipped, unless `BETWEEN_PHONE_REQUIRE_BROWSER=1` (pull request CI) makes that a failure.
 */
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import type { StarterId } from '@catalogue/starters';
import { THEMES } from '@themes/index';
import { sampleFiles } from '../shared/media';
import { packOf } from '../shared/release';
import { componentProject, renderCases, starterProject, type CaptureProject } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://solway-between.local';
const previous = listThemes();
const packs = new Map(THEMES.map((t) => [t.id, packOf(t, root)]));
const solway = packs.get('solway')!;
const theme = THEMES.find((t) => t.id === 'solway')!;
const fonts = new Map([...solway.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), readFileSync(abs)]));
const images = sampleFiles(solway.pack.id, theme.media);

let browser: Browser | undefined;
let page: Page | undefined;
let current = '';

beforeAll(async () => {
  registerPacks(THEMES.map((t) => packs.get(t.id)!.pack));
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    // PR CI installs the headless shell after `npm test` and runs this file with BETWEEN_PHONE_REQUIRE_BROWSER.
    if (!String(err).includes("Executable doesn't exist") || process.env.BETWEEN_PHONE_REQUIRE_BROWSER) throw err;
    return;
  }
  page = await browser.newPage({ deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
    const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
    if (font) return route.fulfill({ contentType: 'font/woff2', body: font });
    const image = images.get(posix.basename(url.pathname));
    if (image) return route.fulfill({ path: image });
    return route.abort();
  });
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}
interface Opening {
  section: Box;
  faces: Box[];
  words: Box;
  heading: Box | null;
  portrait: Box | null;
  title: Box | null;
  lead: Box | null;
  button: Box | null;
  href: string | null;
  texts: { heading: string; title: string; lead: string; button: string };
  /** Whether the portrait's picture loaded and is drawn. */
  pictureDrawn: boolean;
  dir: string;
  /** How many lines the heading takes. */
  headingLines: number;
  overflow: number;
}

/** The first opening on the page, each part's box in the viewport. */
const readOpening = () =>
  page!.evaluate(`(() => {
    const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
    const s = document.querySelector('.between');
    const q = (c) => box(s.querySelector(c));
    return {
      section: box(s),
      faces: [...s.querySelectorAll('.between__face')].map(box),
      words: q('.between__words'),
      heading: q('.between__heading'),
      portrait: q('.between__portrait'),
      title: q('.between__title'),
      lead: q('.between__lead'),
      button: q('.between__actions a'),
      href: s.querySelector('.between__actions a')?.getAttribute('href') ?? null,
      texts: Object.fromEntries(['heading', 'title', 'lead', 'button'].map((k) => [k, (s.querySelector(k === 'button' ? '.between__actions a' : '.between__' + k)?.textContent ?? '').replace(/\\s+/g, ' ').trim()])),
      pictureDrawn: (() => { const img = s.querySelector('.between__portrait img'); return !!img && img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().width > 0; })(),
      dir: getComputedStyle(s).direction,
      headingLines: (() => { const h = s.querySelector('.between__heading'); return h ? Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) : 0; })(),
      overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
    };
  })()`) as Promise<Opening>;

/** Draws each named case of the project at each viewport and reads its opening. */
async function openings(project: CaptureProject, viewports: [number, number][], names: string[], shell: boolean) {
  const picked = project.cases.filter((c) => names.includes(c.name));
  expect(picked.map((c) => c.name).sort()).toEqual([...names].sort());
  const rendered = await renderCases({ state: project.state, cases: picked }, { shell });
  const out: Array<{ name: string; width: number; height: number; opening: Opening }> = [];
  try {
    for (const [width, height] of viewports) {
      await page!.setViewportSize({ width, height });
      for (const [i, c] of picked.entries()) {
        current = rendered.html(i);
        await page!.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
        await page!.evaluate('document.fonts.ready.then(() => undefined)');
        await page!.evaluate(`Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => null); }))`);
        out.push({ name: c.name, width, height, opening: await readOpening() });
      }
    }
  } finally {
    rendered.dispose();
  }
  return out;
}

/** Both faces above the words, inside the page, and nothing wider than the page. */
function expectFacesClear(where: string, o: Opening, width: number) {
  expect(o.faces, `${where}: both profiles`).toHaveLength(2);
  const [left, right] = o.faces;
  for (const face of o.faces) {
    expect(face.bottom - face.top, `${where}: a face is drawn`).toBeGreaterThan(100);
    expect(face.bottom, `${where}: a face runs into the words`).toBeLessThanOrEqual(o.words.top + 2);
    expect(face.left, `${where}: a face starts past the page's edge`).toBeGreaterThanOrEqual(0);
    expect(face.right, `${where}: a face ends past the page's edge`).toBeLessThanOrEqual(width);
  }
  expect(right.left - left.right, `${where}: room between the faces`).toBeGreaterThan(width / 5);
  // Drawn small and centred: the same room outside each face, and a drawing well under the page's width in height.
  const outside = [left.left - o.section.left, o.section.right - right.right];
  expect(Math.min(...outside), `${where}: the faces are pushed to the page's edges`).toBeGreaterThan(width / 20);
  expect(Math.abs(outside[0] - outside[1]), `${where}: the faces are off centre`).toBeLessThanOrEqual(1);
  for (const face of o.faces) expect(face.bottom - face.top, `${where}: the faces are drawn at their full height`).toBeLessThan(width / 2);
  expect(o.overflow, `${where}: the page scrolls sideways`).toBe(0);
}

describe('Solway’s opening between two faces on a phone', () => {
  it('fits Willow Counselling’s sentence, counsellor, fees and first call on a short phone’s first screen', async (ctx) => {
    if (!page) return ctx.skip();
    const project = starterProject('solway', 'solway-therapist' as StarterId);
    for (const { width, height, opening: o } of await openings(project, [[360, 640], [390, 844]], ['home'], true)) {
      const where = `Willow Home at ${width}×${height}`;
      expectFacesClear(where, o, width);
      const [heading, portrait, title, lead, button] = [o.heading, o.portrait, o.title, o.lead, o.button];
      expect([heading, portrait, title, lead, button].every(Boolean), `${where}: every part is drawn`).toBe(true);
      expect(o.pictureDrawn, `${where}: her portrait is drawn`).toBe(true);
      // In reading order: the sentence, who she is with her fees, then the way to ask.
      expect(heading!.bottom, where).toBeLessThanOrEqual(Math.min(portrait!.top, title!.top, lead!.top));
      expect(title!.bottom, `${where}: her name before the fees`).toBeLessThanOrEqual(lead!.top);
      expect(Math.max(portrait!.bottom, title!.bottom, lead!.bottom), where).toBeLessThanOrEqual(button!.top);
      expect(button!.bottom, `${where}: the first call is below the first screen`).toBeLessThanOrEqual(height);
      expect(o.href, `${where}: the call request goes to Contact`).toBe('/contact/');
      expect(o.texts.heading, where).toBe('Say as much or as little as you like.');
      expect(o.texts.title, where).toContain('Eleanor Marsh');
      for (const fact of ['50 minutes', '£60', '£65']) expect(o.texts.lead, where).toContain(fact);
      expect(o.texts.button, where).toBe('Request a free first call');
    }
  });

  it('keeps longer copy and a cleared portrait clear of the faces', async (ctx) => {
    if (!page) return ctx.skip();
    const project = componentProject(root, solway.pack, 'solway', 'hero.between');
    // Each case and what it is there to show: whether it has a portrait, and how many lines its heading takes at 360.
    const cases: Record<string, { portrait: boolean; dir?: string; headingLines?: number }> = {
      'therapist-opening': { portrait: true, headingLines: 3 },
      'therapist-opening-no-portrait': { portrait: false },
      'therapist-opening-long-heading': { portrait: true, headingLines: 5 },
      'therapist-opening-edited': { portrait: true },
      'long-portrait': { portrait: true },
      long: { portrait: false },
      rtl: { portrait: true, dir: 'rtl' }
    };
    for (const { name, width, opening: o } of await openings(project, [[360, 640], [390, 844], [767, 900]], Object.keys(cases), false)) {
      const where = `fixture ${name} at ${width}`;
      const want = cases[name];
      expectFacesClear(where, o, width);
      expect(!!o.portrait, `${where}: a portrait`).toBe(want.portrait);
      expect(o.dir, where).toBe(want.dir ?? 'ltr');
      if (want.headingLines && width === 360) expect(o.headingLines, `${where}: heading lines`).toBe(want.headingLines);
      expect(o.button, `${where}: the way to ask`).not.toBeNull();
      expect(o.button!.left, where).toBeGreaterThanOrEqual(0);
      expect(o.button!.right, where).toBeLessThanOrEqual(width);
      expect(o.button!.top, `${where}: the way to ask comes after the words`).toBeGreaterThanOrEqual(Math.max(o.heading?.bottom ?? 0, o.lead?.bottom ?? 0, o.portrait?.bottom ?? 0));
    }
  });

  it('keeps the faces at the page’s edges from 768 px', async (ctx) => {
    if (!page) return ctx.skip();
    const project = componentProject(root, solway.pack, 'solway', 'hero.between');
    for (const { width, opening: o } of await openings(project, [[768, 900], [1280, 800]], ['therapist-opening'], false)) {
      expect(o.faces, `at ${width}: both profiles`).toHaveLength(2);
      const [left, right] = o.faces;
      expect(Math.abs(left.left - o.section.left), `at ${width}`).toBeLessThanOrEqual(1);
      expect(Math.abs(right.right - o.section.right), `at ${width}`).toBeLessThanOrEqual(1);
    }
  });
});
