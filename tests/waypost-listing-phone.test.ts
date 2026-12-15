/**
 * A Waypost listing can be set closer on a phone (#310): with `phonePicture: 'beside'` each entry's picture stands
 * beside its name, and its facts and price run under both, so a Home page's rooms or homes can be compared without
 * losing the ones above. A plan is still drawn across the entry, and a picture's label stands under its picture on a
 * phone and on its corner from a tablet up, as without the setting. The fixtures are server-rendered and laid out in
 * Chromium. Without Chromium the layout tests are skipped, unless `WAYPOST_LISTING_REQUIRE_BROWSER=1` (pull request
 * CI, which installs it in a later step) makes that a failure.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { WAYPOST_PACK } from '@themes/waypost/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, type Rendered } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://waypost-listing.local';
const previous = listThemes();
const waypost = packOf(THEMES.find((t) => t.id === 'waypost')!, root).pack;
const FIXTURES = ['phone-beside', 'phone-beside-rows', 'phone-beside-labelled', 'phone-beside-plans', 'phone-beside-edge', 'rooms-three'];

let browser: Browser | undefined;
let rendered: Rendered | undefined;
const cases: string[] = [];

beforeAll(async () => {
  registerPacks([waypost]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist") || process.env.WAYPOST_LISTING_REQUIRE_BROWSER) throw err;
    return;
  }
  const project = componentProject(root, waypost, 'waypost', 'listing.cards', { only: FIXTURES });
  cases.push(...project.cases.map((c) => c.name));
  rendered = await renderCases(project);
});

afterAll(async () => {
  await browser?.close();
  rendered?.dispose();
  registerPacks(previous);
});

type Box = { top: number; bottom: number; left: number; right: number; width: number };
type Entry = { beside: boolean; plan: boolean; picture: Box | null; card: Box; media: Box; body: Box; facts: Box; foot: Box; label: Box | null };

/** Each entry's boxes, laid out at this width. */
async function entries(name: string, width: number): Promise<Entry[]> {
  const page: Page = await browser!.newPage({ viewport: { width, height: 900 } });
  try {
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      return url.origin === ORIGIN && url.pathname === '/page.html'
        ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: rendered!.html(cases.indexOf(name)) })
        : route.abort();
    });
    await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
    return await page.$$eval('.listing__item', (items) =>
      items.map((item) => {
        const box = (selector: string) => {
          const el = item.querySelector(selector);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width };
        };
        return {
          beside: item.classList.contains('listing__item--beside'),
          plan: !!item.querySelector('.listing__plan'),
          picture: box('.listing__image'),
          card: box('.listing__card')!,
          media: box('.listing__media')!,
          body: box('.listing__body')!,
          facts: box('.listing__facts')!,
          foot: box('.listing__foot')!,
          label: box('.listing__image-label')
        };
      })
    );
  } finally {
    await page.close();
  }
}

describe('a Waypost listing set closer on a phone', () => {
  it.for([
    ['phone-beside', false],
    ['phone-beside-rows', true],
    ['phone-beside-labelled', true],
    ['phone-beside-edge', false]
  ] as const)('%s: at 360 px each picture stands beside its words, with the facts and price under both', async ([name, labelled], ctx) => {
    if (!rendered) return ctx.skip();
    const list = await entries(name, 360);
    expect(list.length).toBeGreaterThan(1);
    // The edge cases: a long name, and an entry with no picture, drawn in the same small frame.
    if (name === 'phone-beside-edge') expect(list.some((e) => !e.picture)).toBe(true);
    for (const e of list) {
      expect(e.beside).toBe(true);
      expect(e.media.right).toBeLessThanOrEqual(e.body.left);
      expect(e.media.width).toBeLessThan(e.card.width / 2);
      expect(Math.abs(e.media.top - e.body.top)).toBeLessThan(2);
      expect(e.facts.top).toBeGreaterThanOrEqual(Math.max(e.media.bottom, e.body.bottom) - 1);
      expect(e.facts.width).toBeCloseTo(e.card.width, 0);
      expect(e.foot.top).toBeGreaterThanOrEqual(e.facts.bottom - 1);
      // The picture is the square frame, and a label stands under it, never over it.
      if (e.picture) {
        expect(e.picture.width).toBeCloseTo(e.media.width, 0);
        expect(e.picture.bottom - e.picture.top).toBeCloseTo(e.picture.width, 0);
      }
      if (labelled) {
        expect(e.label).not.toBeNull();
        expect(e.label!.top).toBeGreaterThanOrEqual(e.picture!.bottom - 1);
        expect(e.label!.bottom).toBeLessThanOrEqual(e.media.bottom + 1);
      } else expect(e.label).toBeNull();
    }
  });

  it('a plan is still drawn across the entry, and a picture beside it in the same list is set closer', async (ctx) => {
    if (!rendered) return ctx.skip();
    const list = await entries('phone-beside-plans', 360);
    const plans = list.filter((e) => e.plan);
    expect(plans.length).toBeGreaterThan(0);
    expect(plans.length).toBeLessThan(list.length);
    for (const e of list.filter((e) => !e.plan)) {
      expect(e.beside).toBe(true);
      expect(e.media.right).toBeLessThanOrEqual(e.body.left);
    }
    for (const e of plans) {
      expect(e.beside).toBe(false);
      expect(e.media.width).toBeCloseTo(e.card.width, 0);
      expect(e.body.top).toBeGreaterThanOrEqual(e.media.bottom - 1);
    }
  });

  it('from a tablet up a labelled card is drawn as without the setting, its label on the picture’s corner', async (ctx) => {
    if (!rendered) return ctx.skip();
    for (const width of [768, 1280]) {
      const [closer, plain] = [await entries('phone-beside-labelled', width), await entries('rooms-three', width)];
      expect(closer.length).toBe(plain.length);
      closer.forEach((e, i) => {
        expect(e.media.width).toBeCloseTo(plain[i].media.width, 0);
        expect(e.media.bottom - e.media.top).toBeCloseTo(plain[i].media.bottom - plain[i].media.top, 0);
        expect(e.body.top - e.card.top).toBeCloseTo(plain[i].body.top - plain[i].card.top, 0);
        expect(e.body.left - e.card.left).toBeCloseTo(plain[i].body.left - plain[i].card.left, 0);
        expect(e.label!.bottom).toBeCloseTo(e.picture!.bottom, 0);
        expect(e.label!.top).toBeGreaterThan(e.picture!.top);
        expect(e.label!.right).toBeCloseTo(plain[i].picture!.right, 0);
      });
    }
  });
});

describe('the Home pages set closer on a phone', () => {
  /** A kit's Home listing: its placement's props. */
  const homeListing = (kit: string) =>
    Object.values((WAYPOST_PACK.siteKits?.find((k) => k.id === kit)?.pages.find((p) => p.key === 'home')?.tree as { nodes?: Record<string, { componentId?: string; props?: Record<string, unknown>; variants?: Record<string, string> }> })?.nodes ?? {}).find(
      (n) => n.componentId === 'listing.cards'
    );

  it.each([
    ['alder-house', { factLabel1: 'Sleeps', factLabel2: 'Bed', factLabel3: 'Size' }],
    ['stonewater', { factLabel1: 'Bedrooms', factLabel2: 'Size', factLabel3: 'Outside', imageLabel: 'Illustrative rendering' }]
  ])('%s: the Home list puts each picture beside its name and keeps its facts and disclosures', (kit, kept) => {
    const node = homeListing(kit);
    const props = node?.props;
    expect(props).toMatchObject({ phonePicture: 'beside', ...kept });
    // The colour column keeps its own arrangement on a phone, so the setting needs a grid or rows.
    expect(node?.variants?.layout ?? 'grid').not.toBe('column');
    expect(props?.showSummary ?? true).toBe(true);
  });
});
