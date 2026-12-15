/**
 * A short text link beside free space stays on one line (siteorigin/studio-themes#301). Stator's `content.media` wraps
 * its link in a flex slot, and a start margin on the link itself narrowed that slot by a pixel: the button's
 * `max-width: 100%` followed it, and the label wrapped. Drawn in Chromium through Studio's generator.
 *
 * Without Chromium the tests are skipped, unless `TEXT_LINK_REQUIRE_BROWSER=1` (pull request CI) makes that a failure.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { type CaptureProject, componentProject, renderCases, starterProject } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const pack = packOf(THEMES.find((t) => t.id === 'stator')!, root).pack;
let browser: Browser | undefined;

beforeAll(async () => {
  registerPacks([pack]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // `npm test` in PR CI runs without `npx playwright install chromium`: these skip there, and a later step installs it
    // and runs this file with TEXT_LINK_REQUIRE_BROWSER.
    if (!String(err).includes("Executable doesn't exist") || process.env.TEXT_LINK_REQUIRE_BROWSER) throw err;
  }
});

afterAll(async () => {
  registerPacks(previous);
  await browser?.close();
});

/**
 * In the page: each `content.media` text link's label, the lines it takes, how far it starts from the
 * actions' start edge and its height. `narrow` holds the copy to that many pixels first.
 */
function links(narrow: number) {
  return [...document.querySelectorAll<HTMLElement>('.media__link')].map((link) => {
    const content = link.closest<HTMLElement>('.media__content')!;
    if (narrow) content.style.maxWidth = `${narrow}px`;
    const range = document.createRange();
    range.selectNodeContents(link);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    const actions = link.closest('.media__actions')!;
    const box = actions.getBoundingClientRect();
    const own = link.getBoundingClientRect();
    const rtl = getComputedStyle(link).direction === 'rtl';
    const first = actions.firstElementChild!.getBoundingClientRect();
    return {
      label: link.textContent!.trim(),
      lines: new Set(rects.map((r) => Math.round(r.top))).size,
      // Only a link that starts its row: beside a primary action it follows the button.
      indent: actions.childElementCount === 1 || own.top >= first.bottom ? (rtl ? box.right - own.right : own.left - box.left) : null,
      height: own.height,
      alone: actions.childElementCount === 1
    };
  });
}

/** Each case of a project at each width: what `links` reads there. */
async function measure(project: CaptureProject, widths: number[], opts: { shell?: boolean; narrow?: number; touch?: boolean } = {}) {
  const rendered = await renderCases(project, { shell: opts.shell });
  const found: Array<ReturnType<typeof links>[number] & { at: string }> = [];
  try {
    for (const width of widths) {
      const context = await browser!.newContext({ viewport: { width, height: 900 }, hasTouch: opts.touch, isMobile: opts.touch });
      const page = await context.newPage();
      for (const [i, c] of project.cases.entries()) {
        await page.setContent(rendered.html(i), { waitUntil: 'load' });
        for (const l of await page.evaluate(links, opts.narrow ?? 0)) found.push({ ...l, at: `${c.name} at ${width}px: ${l.label}` });
      }
      await context.close();
    }
  } finally {
    rendered.dispose();
  }
  return found;
}

const fixtures = () => componentProject(root, pack, 'stator', 'content.media', { only: ['actions-only-link', 'with-actions', 'rtl'] });

describe('Stator’s text link beside a picture', () => {
  it.for([
    ['saas-product', 'See the features'],
    ['mobile-app', 'See the screenshots']
  ] as const)('%s Home keeps “%s” on one line at the start edge', { timeout: 120_000 }, async ([kit, label], ctx) => {
    if (!browser) return ctx.skip();
    const project = starterProject('stator', kit);
    project.cases = project.cases.filter((c) => c.name === 'home');
    const found = (await measure(project, [360, 390, 1280], { shell: true })).filter((l) => l.label === label);
    expect(found).toHaveLength(3);
    // The link's transparent edge is a pixel outside the row, so its words start on the copy's edge.
    expect(found.map((l) => ({ at: l.at, alone: l.alone, lines: l.lines, indent: Math.round(l.indent!) }))).toEqual(found.map((l) => ({ at: l.at, alone: true, lines: 1, indent: -1 })));
  });

  it('stays on one line alone or after a primary action, and is a fingertip tall on touch', { timeout: 120_000 }, async (ctx) => {
    if (!browser) return ctx.skip();
    for (const touch of [false, true]) {
      const found = await measure(fixtures(), [360, 390, 1280], { touch });
      expect(found).toHaveLength(9);
      // The paired and right-to-left cases keep their primary action beside the link.
      expect(found.filter((l) => !l.alone)).toHaveLength(6);
      expect(found.filter((l) => l.lines !== 1 || (l.indent !== null && Math.round(l.indent) !== -1) || (touch && l.height < 44)), `touch ${touch}`).toEqual([]);
    }
  });

  it('still wraps where the column is too narrow for it', { timeout: 120_000 }, async (ctx) => {
    if (!browser) return ctx.skip();
    const found = await measure(fixtures(), [360], { narrow: 80 });
    expect(found).toHaveLength(3);
    expect(found.filter((l) => l.lines < 2)).toEqual([]);
  });
});
