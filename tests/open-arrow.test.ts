/**
 * An open section's arrow points straight up and a closed one's straight down. The base stylesheet turns every icon in
 * an open `<summary>` by 45 degrees, so that a plus becomes a cross: an arrow has to opt out of it.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
let browser: Browser | undefined;

beforeAll(async () => {
  registerPacks(THEMES.map((t) => packOf(t, root).pack));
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

/** How far each section's icon is turned, in degrees, with whether its section is open. */
async function turns(component: string, fixture: string): Promise<Array<{ open: boolean; turn: number }>> {
  const pack = listThemes().find((t) => t.id === 'foundation')!;
  const page = await renderCases(componentProject(root, pack, pack.id, component, { only: [fixture] }));
  const tab = await browser!.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  try {
    await tab.setContent(page.html(0));
    await tab.addStyleTag({ content: '* { transition: none !important; }' });
    return await tab.evaluate(() => {
      document.querySelector('details')!.open = true;
      return [...document.querySelectorAll('details > summary .so-icon')].map((icon) => {
        const style = getComputedStyle(icon);
        const m = new DOMMatrix(style.transform === 'none' ? '' : style.transform);
        const turned = (Math.atan2(m.b, m.a) * 180) / Math.PI + (parseFloat(style.rotate) || 0);
        return { open: icon.closest('details')!.open, turn: Math.round(turned) };
      });
    });
  } finally {
    await tab.close();
    page.dispose();
  }
}

describe('the icon of an open section', () => {
  it('turns an arrow half way round', async (ctx) => {
    if (!browser) return ctx.skip();
    const icons = await turns('content.steps-media', 'photos');
    expect(icons.length).toBeGreaterThan(1);
    expect(icons.some((i) => i.open) && icons.some((i) => !i.open)).toBe(true);
    for (const { open, turn } of icons) expect(turn).toBe(open ? 180 : 0);
  }, 60_000);

  it('still turns a plus into a cross', async (ctx) => {
    if (!browser) return ctx.skip();
    const open = (await turns('media.audio', 'every-handle')).filter((i) => i.open);
    expect(open.length).toBeGreaterThan(0);
    for (const { turn } of open) expect(turn).toBe(45);
  }, 60_000);
});
