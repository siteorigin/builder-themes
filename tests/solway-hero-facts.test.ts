/**
 * Solway's hand hero centres its practical facts in the band along its foot (siteorigin/studio-themes#277): from
 * 768 px, the room above them inside the band is the room below them, to the section's foot, with the section's own
 * padding.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import sharp from 'sharp';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases, type Rendered } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const solway = packOf(THEMES.find((t) => t.id === 'solway')!, root);
/** Three facts in one row at desktop width, and four that wrap to more. */
const CASES = ['whole', 'maximum'];

let browser: Browser | undefined;
let rendered: Rendered | undefined;

beforeAll(async () => {
  registerPacks([solway.pack]);
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  rendered = await renderCases(componentProject(root, solway.pack, 'solway', 'hero.hand', { only: CASES }));
});

afterAll(async () => {
  await browser?.close();
  rendered?.dispose();
  registerPacks(previous);
});

/** Where the band along the foot starts in a picture of the section: the ground painted up its left edge. */
async function bandTop(picture: Buffer): Promise<number> {
  const { data, info } = await sharp(picture).raw().toBuffer({ resolveWithObject: true });
  const pixel = (y: number) => data.subarray(y * info.width * info.channels, y * info.width * info.channels + 3).join();
  const foot = pixel(info.height - 1);
  let y = info.height - 1;
  while (y > 0 && pixel(y - 1) === foot) y--;
  return y;
}

describe('the facts along the foot of Solway’s hand hero', () => {
  it.for([768, 1280, 1920])('stand centred in their band on a %ipx screen', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const [index, name] of CASES.entries()) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.setContent(rendered!.html(index), { waitUntil: 'load' });
        const section = page.locator('.hand');
        const { first, last, height } = await section.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const facts = [...el.querySelectorAll('.hand__fact')].map((fact) => fact.getBoundingClientRect());
          return {
            first: Math.min(...facts.map((fact) => fact.top)) - box.top,
            last: Math.max(...facts.map((fact) => fact.bottom)) - box.top,
            height: box.height
          };
        });
        const above = first - (await bandTop(await section.screenshot()));
        const below = height - last;
        // A screenshot is in whole pixels, so the band's top is known to within one.
        expect(Math.abs(above - below), `${name}: ${above}px above, ${below}px below`).toBeLessThan(1);
      } finally {
        await page.close();
      }
    }
  });
});
