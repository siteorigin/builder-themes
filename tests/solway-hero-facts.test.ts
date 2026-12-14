/**
 * Solway's hand hero centres its practical facts in the band along its foot (siteorigin/studio-themes#277): from
 * 768 px, the room above them inside the band is the room below them, to the section's foot. Server-rendered, that
 * holds for the section's own padding; once the component is running, for an owner's Block Padding, Minimum Height and
 * Row Gap too.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import type { Browser, Page } from 'playwright';
import { compile } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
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

/** An owner's styles, each by the element it is set on: none, then those that move the room around the facts. */
const OWNER: [string, Record<string, string>][] = [
  ['.hand', {}],
  ['.hand', { 'padding-block': '0px' }],
  ['.hand', { 'padding-block': '16px' }],
  ['.hand', { 'padding-block': '96px' }],
  ['.hand', { 'min-height': '1100px' }],
  ['.hand', { 'min-height': '1100px', 'padding-block': '16px' }],
  ['.hand__inner', { 'row-gap': '48px' }]
];
/** Set before the case's own style, so that style is an edit under a Minimum Height already in force. */
const HELD: [string, Record<string, string>] = ['.hand', { 'min-height': '1100px' }];
const component = join(root, 'themes/solway/components/hero.hand');
const fixtures = JSON.parse(readFileSync(join(component, 'fixtures.json'), 'utf8')) as Record<string, { props: object }>;

let browser: Browser | undefined;
let client = '';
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
  client = await bundle();
});

/** The component as a browser runs it, with plain stand-ins for Studio's runtime helpers. */
async function bundle(): Promise<string> {
  const stubs: Record<string, string> = {
    '../runtime/util.js': "export const has = (value) => value != null && value !== '';",
    '../runtime/Icon.svelte': '<svg width="20" height="20"></svg>',
    '../runtime/Link.svelte': '<script>let { children, appearance } = $props();</script><a href="/" class="so-btn so-btn--{appearance}">{@render children()}</a>'
  };
  const entry = `import { mount } from 'svelte'; import Hero from ${JSON.stringify(join(component, 'HeroHand.svelte'))};
window.show = (props) => mount(Hero, { target: document.body, props });`;
  const out = (await build({
    configFile: false,
    logLevel: 'silent',
    resolve: { conditions: ['browser'] },
    plugins: [
      {
        name: 'hero-hand',
        enforce: 'pre',
        resolveId: (id) => (id === 'entry' || id in stubs ? `\0${id}` : null),
        load(id) {
          if (id === '\0entry') return entry;
          const stub = stubs[id.slice(1)];
          const source = stub ?? (id.endsWith('.svelte') ? readFileSync(id, 'utf8') : undefined);
          if (source === undefined || !/\.svelte$/.test(id)) return source ?? null;
          return { code: compile(source, { filename: id.replace('\0', ''), generate: 'client', runes: true, css: 'injected' }).js.code, moduleType: 'js' };
        }
      }
    ],
    build: { write: false, minify: false, rolldownOptions: { input: 'entry', output: { format: 'iife' } } }
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  return (Array.isArray(out) ? out[0] : out).output[0].code;
}

/** The room above and below the facts, as painted. */
async function room(page: Page): Promise<{ above: number; below: number }> {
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
  return { above: first - (await bandTop(await section.screenshot())), below: height - last };
}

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
  it.for([768, 1280, 1920])('stand centred in their band as served, on a %ipx screen', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const [index, name] of CASES.entries()) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.setContent(rendered!.html(index), { waitUntil: 'load' });
        const { above, below } = await room(page);
        // A screenshot is in whole pixels, so the band's top is known to within one.
        expect(Math.abs(above - below), `${name}: ${above}px above, ${below}px below`).toBeLessThan(1);
      } finally {
        await page.close();
      }
    }
  });

  it.for([768, 1280])('stay centred under an owner’s styles once running, on a %ipx screen', async (width, ctx) => {
    if (!browser) return ctx.skip();
    for (const [index, name] of CASES.entries()) {
      for (const [selector, styles, held] of [...OWNER.map((o) => [...o, false] as const), ['.hand__inner', { 'row-gap': '48px' }, true] as const]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        try {
          // The site's tokens and base styles, with the running component in place of the served markup.
          await page.setContent(rendered!.html(index), { waitUntil: 'load' });
          await page.evaluate(() => document.body.replaceChildren());
          await page.addScriptTag({ content: client });
          await page.evaluate((props) => (window as unknown as { show(props: object): void }).show(props), fixtures[name].props);
          const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));
          if (held) await page.locator(HELD[0]).evaluate((el: HTMLElement, styles) => el.style.setProperty('min-height', styles['min-height'], 'important'), HELD[1]);
          await settle();
          // As an owner's edit does, on a page already running.
          await page.locator(selector).evaluate((el: HTMLElement, styles) => {
            for (const [property, value] of Object.entries(styles)) el.style.setProperty(property, value, 'important');
          }, styles);
          // The component answers a change of size in the next frame.
          await settle();
          const { above, below } = await room(page);
          expect(Math.abs(above - below), `${name} ${JSON.stringify(styles)}: ${above}px above, ${below}px below`).toBeLessThan(1);
        } finally {
          await page.close();
        }
      }
    }
  });
});
