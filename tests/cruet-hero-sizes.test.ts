/**
 * Cruet's split hero tells the browser how wide its picture is drawn (siteorigin/studio-themes#235). The forkful's
 * cut-out runs well past a phone's screen, so a hint of the screen's width picks a copy less than half as wide as
 * needed. The fixtures are server-rendered and opened in Chromium: the hint is read as the browser reads it, against
 * the width the picture takes.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { posix } from 'node:path';
import type { Browser } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { sampleFiles } from '../shared/media';
import { VARIANT_WIDTHS } from '@builder/main/project/image-variants';
import { packOf } from '../shared/release';
import { componentProject, renderCases, type Rendered } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://cruet-hero.local';
const previous = listThemes();
const theme = THEMES.find((t) => t.id === 'cruet')!;
const cruet = packOf(theme, root);
const images = sampleFiles(cruet.pack.id, theme.media);
/** The fixtures: the cut-out either way round, the same layout with ordinary pictures, and another layout. */
const CUTOUT = ['fork-across', 'fork-rtl'];
const ORDINARY = ['fork-replacement', 'fork-photo', 'menu-page'];

let browser: Browser | undefined;
let rendered: Rendered | undefined;
const cases: string[] = [];

beforeAll(async () => {
  registerPacks([cruet.pack]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  const project = componentProject(root, cruet.pack, 'cruet', 'hero.split', { only: [...CUTOUT, ...ORDINARY] });
  cases.push(...project.cases.map((c) => c.name));
  // The smaller copies Studio makes of each picture on import, which a fixture's sample record lacks.
  for (const asset of Object.values(project.state.assets.assets))
    if (asset.width) asset.variants = VARIANT_WIDTHS.filter((w) => w < asset.width! * 0.9).map((width) => ({ width, file: asset.file.replace(/\.webp$/, `-${width}w.webp`) }));
  rendered = await renderCases(project);
});

afterAll(async () => {
  await browser?.close();
  rendered?.dispose();
  registerPacks(previous);
});

/** A case opened afresh, so no larger copy already fetched is reused: its picture's hint, width and chosen copy. */
async function measure(name: string, width: number, deviceScaleFactor: number) {
  const context = await browser!.newContext({ viewport: { width, height: 844 }, deviceScaleFactor });
  try {
    const page = await context.newPage();
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== ORIGIN) return route.abort();
      if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: rendered!.html(cases.indexOf(name)) });
      // Every copy is answered with the whole picture: only which one is asked for matters here.
      const image = images.get(posix.basename(url.pathname).replace(/-\d+w(?=\.webp$)/, ''));
      return image ? route.fulfill({ path: image }) : route.abort();
    });
    await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
    const img = page.locator('.hero__figure img').first();
    await img.evaluate((el: HTMLImageElement) => el.decode());
    return await img.evaluate((el: HTMLImageElement) => {
      // The <source> the browser takes, or the <img> itself.
      const source = [...(el.parentElement?.querySelectorAll('source') ?? [])][0] ?? el;
      let declared = NaN;
      for (const entry of source.sizes.split(/,(?![^(]*\))/).map((s) => s.trim())) {
        if (entry === 'auto') continue;
        const [, condition, length] = entry.match(/^(\(.*\))?\s*(.+)$/)!;
        if (condition && !matchMedia(condition).matches) continue;
        // Only `vw` is worked out here: any other length leaves NaN, which no assertion accepts.
        declared = length.endsWith('vw') ? (parseFloat(length) / 100) * innerWidth : NaN;
        break;
      }
      const copies = source.srcset.split(',').map((c) => c.trim().split(/\s+/));
      const chosen = copies.find(([path]) => new URL(path, location.href).href === el.currentSrc);
      return {
        declared,
        drawn: el.getBoundingClientRect().width,
        chosen: parseInt(chosen?.[1] ?? '', 10),
        largest: Math.max(...copies.map(([, w]) => parseInt(w, 10)))
      };
    });
  } finally {
    await context.close();
  }
}

describe('the width Cruet’s split hero asks a picture for', () => {
  it.for([360, 390, 767, 768, 1280])('is the width the forkful’s cut-out is drawn at, on a %ipx screen', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of CUTOUT) {
      const { declared, drawn } = await measure(name, width, 2);
      expect(Math.abs(declared - drawn), `${name}: asks for ${declared}px, drawn ${drawn}px`).toBeLessThan(1);
    }
  });

  it('fetches the largest copy of the cut-out for a phone at twice the density', async (ctx) => {
    if (!browser) return ctx.skip();
    const { drawn, chosen, largest } = await measure('fork-across', 390, 2);
    expect(drawn).toBeCloseTo(877.5, 0);
    expect(largest).toBe(2124);
    expect(chosen).toBe(largest);
  });

  it.for([390, 1280])('asks no more than the screen’s width for an ordinary picture, on a %ipx screen', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const name of ORDINARY) {
      const { declared } = await measure(name, width, 2);
      expect(declared, name).toBe(width);
    }
  });
});
