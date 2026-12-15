/**
 * Solway's opening between two faces on a phone (siteorigin/studio-themes#307): the faces are drawn small enough that
 * Willow Counselling's sentence, the counsellor, her fees and the way to ask for a first call all fit a short phone's
 * first screen, in that order, below both profiles. Longer copy and a cleared portrait still keep the words clear of the
 * faces and inside the page. From 768 px the faces stay at the page's edges, as before.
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
    if (!String(err).includes("Executable doesn't exist")) throw err;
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
  text: string;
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
      text: s.querySelector('.between__words').textContent.replace(/\\s+/g, ' '),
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
      // In reading order: the sentence, who she is with her fees, then the way to ask.
      expect(heading!.bottom, where).toBeLessThanOrEqual(Math.min(portrait!.top, title!.top));
      expect(Math.max(portrait!.bottom, lead!.bottom), where).toBeLessThanOrEqual(button!.top);
      expect(button!.bottom, `${where}: the first call is below the first screen`).toBeLessThanOrEqual(height);
      expect(o.href, `${where}: the call request goes to Contact`).toBe('/contact/');
      for (const fact of ['Eleanor Marsh', '50 minutes', '£60', '£65', 'Request a free first call']) expect(o.text, where).toContain(fact);
    }
  });

  it('keeps longer copy and a cleared portrait clear of the faces', async (ctx) => {
    if (!page) return ctx.skip();
    const project = componentProject(root, solway.pack, 'solway', 'hero.between');
    const names = ['therapist-opening', 'therapist-opening-no-portrait', 'therapist-opening-long-heading', 'therapist-opening-edited', 'long-portrait', 'long', 'rtl'];
    for (const { name, width, opening: o } of await openings(project, [[360, 640], [390, 844], [767, 900]], names, false)) {
      const where = `fixture ${name} at ${width}`;
      expectFacesClear(where, o, width);
      if (o.button) {
        expect(o.button.left, where).toBeGreaterThanOrEqual(0);
        expect(o.button.right, where).toBeLessThanOrEqual(width);
      }
    }
  });

  it('keeps the faces at the page’s edges from 768 px', async (ctx) => {
    if (!page) return ctx.skip();
    const project = componentProject(root, solway.pack, 'solway', 'hero.between');
    for (const { width, opening: o } of await openings(project, [[768, 900], [1280, 800]], ['therapist-opening'], false)) {
      const [left, right] = o.faces;
      expect(left.left, `at ${width}`).toBeLessThanOrEqual(o.section.left + 1);
      expect(right.right, `at ${width}`).toBeGreaterThanOrEqual(o.section.right - 1);
    }
  });
});
