/**
 * Foundation's header on a page served as plain HTML (siteorigin/studio-themes#343): no script of the header's runs
 * there, only Studio's HEADER_MENU_SCRIPT, so the row's submenus open by themselves. A tap on a submenu's link has to
 * follow it on the first tap and leave the submenu closed, under a finger in WebKit, Chromium and Firefox as under a
 * mouse. The showcase site's layout is rendered on the server, as SvelteKit prerenders a page that needs no client, and
 * served with its styles and Studio's script alone. An engine that is not installed is skipped, unless
 * `PLAIN_SUBMENU_REQUIRE_BROWSERS` names it (`chromium` in pull request CI, which installs it).
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { compile, compileModule } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser, BrowserType, Page } from 'playwright';
import type { PageDoc } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { STYLES_DIR, generateProject, pageFile } from '@generator/index';
import { HEADER_MENU_SCRIPT } from '@generator/static-pages';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { firstFixture, showcaseState } from '../scripts/showcase-state';

const root = process.cwd();
const ORIGIN = 'http://plain-submenu.local';
const previous = listThemes();
const GEN = '\0gen:';
const APP_DIR = 'src/routes/__plain';

// The page as the server renders it: SvelteKit's state at its start, and navigation that is never heard.
const STATE = `export const page = { route: { id: '/about' }, url: new URL('${ORIGIN}/about/'), params: {}, data: { soStaticHtml: true, soStaticHeader: true }, status: 200, error: null, form: null, state: {} };
export const navigating = { from: null, to: null, type: null };
export const updated = { current: false, check: async () => false };`;
const NAVIGATION = `export const beforeNavigate = () => {}; export const afterNavigate = () => {}; export const onNavigate = () => {};
export const goto = async () => {}; export const invalidate = async () => {}; export const invalidateAll = async () => {};
export const snapshot = () => {}; export const preloadData = async () => {}; export const preloadCode = async () => {}; export const replaceState = () => {}; export const pushState = () => {};`;
const ENV = 'export const browser = false; export const dev = false; export const building = true; export const version = "test";';
const APP: Record<string, string> = {
  '$app/paths': "export const resolve = (p) => p; export const asset = (p) => '/' + p; export const base = '';",
  '$app/environment': ENV,
  '$app/env': ENV
};

// Services holds a submenu: another page, and a section of the page the visitor is on.
const LINKS = [
  { id: 'n1', label: 'Services', link: { type: 'url', target: `${ORIGIN}/services/` } },
  { id: 'n2', label: 'Fees', link: { type: 'url', target: `${ORIGIN}/fees/` }, sub: true },
  { id: 'n3', label: 'Pricing', link: { type: 'anchor', target: 'pricing' }, sub: true },
  { id: 'n4', label: 'About', link: { type: 'url', target: `${ORIGIN}/about/` } },
  { id: 'n5', label: 'Contact', link: { type: 'url', target: `${ORIGIN}/contact/` } }
];

const ENGINES = ['webkit', 'chromium', 'firefox'] as const;
type Engine = (typeof ENGINES)[number];
// Engines that must run rather than skip when they are not installed: `chromium` in pull request CI, which installs it.
const REQUIRED = new Set((process.env.PLAIN_SUBMENU_REQUIRE_BROWSERS ?? '').split(',').filter(Boolean));
const browsers = new Map<Engine, Browser>();
const TIMEOUT = 5000;

let html = '';

/** Starts each engine once: one that is not installed is skipped, unless it is required. */
async function launch(name: Engine) {
  const engine = (await import('playwright'))[name] as BrowserType;
  try {
    browsers.set(name, await engine.launch());
  } catch (err) {
    if (!String(err).includes("Executable doesn't exist") || REQUIRED.has(name)) throw err;
  }
}

beforeAll(async () => {
  for (const name of ENGINES) await launch(name);
  if (!browsers.size) return;
  const foundation = packOf(THEMES.find((t) => t.id === 'foundation')!, root).pack;
  let files: Map<string, string>;
  let home: PageDoc;
  registerPacks([foundation]);
  try {
    const state = showcaseState({ site: 'foundation', packs: [foundation], fixture: (p, id) => firstFixture(root, p, id) });
    for (const node of Object.values(state.site.shell.header.nodes))
      if (node.kind === 'instance' && node.definitionId.endsWith('shell.header')) {
        node.props.links = LINKS;
        node.props.notice = '';
        node.props.ctaLabel = '';
        node.props.showSearch = false;
        node.props.sticky = true;
      }
    files = new Map(generateProject(state));
    home = Object.values(state.pages).find((p) => p.route === '/')!;
  } finally {
    registerPacks(previous);
  }
  const rel = (to: string) => JSON.stringify(posix.relative(APP_DIR, to));
  // The header alone over a page tall enough to scroll, with the section the submenu leads to far down it.
  files.set(
    `${APP_DIR}/App.svelte`,
    `<script>\n\timport Layout from ${rel('src/routes/+layout.svelte')};\n\tvoid ${rel(pageFile(home))};\n</script>\n\n<Layout><main><h1 id="top" style="margin:0;padding:24px;font-size:64px;line-height:1.1">About us and what we do</h1><div style="height:2000px"></div><h2 id="pricing" style="height:400px">Pricing</h2><div style="height:2000px"></div></main></Layout>\n`
  );
  const out = (await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'generated-site',
        enforce: 'pre',
        resolveId(id, importer) {
          if (id === '\0entry' || id.startsWith(GEN)) return id;
          if (id === '$app/state' || id === '$app/navigation' || id in APP) return `\0${id}`;
          if (importer?.startsWith(GEN) && id.startsWith('.')) {
            const path = posix.join(posix.dirname(importer.slice(GEN.length)), id);
            if (path.endsWith('.css')) return '\0no-styles';
            const found = [path, `${path}.ts`, `${path}/index.ts`, `${path}.js`, `${path}/index.js`].find((f) => files.has(f));
            if (found) return GEN + found;
          }
          return null;
        },
        load(id) {
          if (id === '\0entry') return `export { default } from ${JSON.stringify(GEN + `${APP_DIR}/App.svelte`)}; export { render } from 'svelte/server';`;
          if (id === '\0no-styles') return 'export {};';
          if (id === '\0$app/state') return STATE;
          if (id === '\0$app/navigation') return NAVIGATION;
          if (id.startsWith('\0$app/')) return APP[id.slice(1)];
          if (!id.startsWith(GEN)) return null;
          const path = id.slice(GEN.length);
          const source = files.get(path)!;
          if (path.endsWith('.ts') && !/\.svelte\.ts$/.test(path)) return { code: source, moduleType: 'ts' };
          const code = path.endsWith('.svelte')
            ? compile(source, { filename: path, generate: 'server', runes: true, css: 'injected' }).js.code
            : /\.svelte\.(js|ts)$/.test(path)
              ? compileModule(source, { filename: path, generate: 'server' }).js.code
              : source;
          return { code, moduleType: 'js' };
        }
      }
    ],
    ssr: { noExternal: true },
    build: { ssr: true, write: false, minify: false, rolldownOptions: { input: '\0entry', output: { format: 'esm', codeSplitting: false } } }
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  const chunk = (Array.isArray(out) ? out[0] : out).output.find((o) => o.type === 'chunk');
  if (!chunk || chunk.type !== 'chunk') throw new Error('The page did not bundle.');
  const dir = mkdtempSync(join(tmpdir(), 'so-plain-submenu-'));
  let mod: { default: unknown; render: (component: unknown, options: { props: object }) => { head: string; body: string } };
  try {
    const file = join(dir, 'page.mjs');
    writeFileSync(file, chunk.code);
    mod = await import(/* @vite-ignore */ pathToFileURL(file).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const rendered = mod.render(mod.default, { props: {} });
  const css = ['tokens.css', 'theme.css', 'components.css', 'site.css', 'global.css'].map((f) => files.get(`${STYLES_DIR}/${f}`) ?? '').join('\n');
  html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>${rendered.head}</head><body>${rendered.body}</body></html>`;
  // As Studio serves it: its header's script alone, and no mark that the page's scripts run.
  if (html.split(HEADER_MENU_SCRIPT).length !== 2 || html.includes('classList.add("so-js")')) throw new Error('The page is not served as plain HTML.');
});

afterAll(async () => {
  await Promise.allSettled([...browsers.values()].map((b) => b.close()));
});

/**
 * About, served as plain HTML, under a finger or a mouse, with motion reduced so no transition keeps a closing panel
 * under the finger. The page notes each element that takes focus, since Studio's script lets go of a same-page link.
 */
async function about(b: Browser, width: number, touch: boolean): Promise<Page> {
  const context = await b.newContext({ viewport: { width, height: 940 }, hasTouch: touch, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== ORIGIN) return route.abort();
      if (url.pathname !== '/about/' && !url.pathname.endsWith('/')) return route.abort();
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: url.pathname === '/about/' ? html : `<!doctype html><title>${url.pathname}</title><h1>${url.pathname}</h1>` });
    });
    await page.addInitScript(() => {
      const w = window as { __focused?: string[] };
      w.__focused = [];
      addEventListener('focusin', (e) => w.__focused!.push((e.target as Element).textContent?.trim() ?? ''), true);
    });
    await page.goto(`${ORIGIN}/about/`);
    expect(await page.locator('header.so-header').getAttribute('class')).toContain('so-header--plain');
    // A finger in these contexts is a device that cannot hover, as a tablet is.
    expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(!touch);
    await page.evaluate(() => ((window as { __same?: boolean }).__same = true));
    return page;
  } catch (err) {
    await context.close();
    throw err;
  }
}

const panel = (page: Page) => page.locator('.so-header__group .so-header__sub');
const chevron = (page: Page) => page.locator('.so-header__group .so-header__sub-toggle');
const subLink = (page: Page, label: string) => page.locator('.so-header__sub a', { hasText: label });
const focused = (page: Page) => page.evaluate(() => (window as { __focused?: string[] }).__focused ?? []);

/** Whether the middle of the link is what a press there reaches: the panel shows, unclipped, over the page. */
const reachable = (page: Page, label: string) =>
  subLink(page, label).evaluate((a) => {
    const box = a.getBoundingClientRect();
    return box.width > 0 && a.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  });

/** Opens Services' submenu from its button, with one press of the finger or the mouse, which focuses the button. */
async function open(page: Page, touch: boolean) {
  if (touch) await chevron(page).tap({ timeout: TIMEOUT });
  else await chevron(page).click({ timeout: TIMEOUT });
  await expect.poll(() => panel(page).isVisible(), { timeout: TIMEOUT }).toBe(true);
  await expect.poll(() => reachable(page, 'Fees'), { timeout: TIMEOUT }).toBe(true);
  expect(await page.evaluate(() => document.activeElement?.classList.contains('so-header__sub-toggle'))).toBe(true);
}

const press = (page: Page, label: string, touch: boolean) => (touch ? subLink(page, label).tap({ timeout: TIMEOUT }) : subLink(page, label).click({ timeout: TIMEOUT }));

/** Runs a case on a fresh page of the engine's, or skips it where the engine is not installed. */
function onAbout(name: Engine, width: number, touch: boolean, run: (page: Page) => Promise<void>) {
  return async (ctx: { skip: () => void }) => {
    const b = browsers.get(name);
    if (!b) return ctx.skip();
    const page = await about(b, width, touch);
    try {
      await run(page);
    } finally {
      await page.context().close();
    }
  };
}

describe('Foundation’s header on a page served as plain HTML', () => {
  for (const name of ENGINES)
    for (const width of [768, 1024, 1280])
      for (const touch of [true, false])
        describe(`${name} at ${width}, ${touch ? 'touch' : 'mouse'}`, () => {
          it(
            'follows a submenu’s link to another page on the first press',
            onAbout(name, width, touch, async (page) => {
              await open(page, touch);
              await press(page, 'Fees', touch);
              await page.waitForURL(`${ORIGIN}/fees/`, { timeout: TIMEOUT });
            })
          );

          it(
            touch ? 'follows a submenu’s link to a section of the same page on the first tap, and closes the submenu' : 'follows a submenu’s link to a section of the same page',
            onAbout(name, width, touch, async (page) => {
              await open(page, touch);
              await press(page, 'Pricing', touch);
              await expect.poll(() => page.evaluate(() => location.hash), { timeout: TIMEOUT }).toBe('#pricing');
              expect(await page.evaluate(() => (window as { __same?: boolean }).__same)).toBe(true);
              // The press focused the link, which held the submenu open until the browser followed it.
              expect(await focused(page)).toContain('Pricing');
              // A mouse left over the link still hovers it, which keeps the submenu open, as on any page.
              if (touch) await expect.poll(() => panel(page).isVisible(), { timeout: TIMEOUT }).toBe(false);
            })
          );
        });

  for (const name of ENGINES) {
    it(
      `opens a submenu under the mouse, and keeps it open over its links, in ${name}`,
      onAbout(name, 1024, false, async (page) => {
        expect(await panel(page).isVisible()).toBe(false);
        await page.locator('.so-header__group > .so-header__link').hover({ timeout: TIMEOUT });
        await expect.poll(() => panel(page).isVisible(), { timeout: TIMEOUT }).toBe(true);
        await expect.poll(() => reachable(page, 'Fees'), { timeout: TIMEOUT }).toBe(true);
        await subLink(page, 'Fees').hover({ timeout: TIMEOUT });
        expect(await panel(page).isVisible()).toBe(true);
        await page.mouse.move(5, 600);
        await expect.poll(() => panel(page).isVisible(), { timeout: TIMEOUT }).toBe(false);
      })
    );

    it(
      `opens a submenu from the keyboard, and keeps it open through its links, in ${name}`,
      onAbout(name, 1024, false, async (page) => {
        await chevron(page).focus({ timeout: TIMEOUT });
        await expect.poll(() => panel(page).isVisible(), { timeout: TIMEOUT }).toBe(true);
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Fees');
        expect(await panel(page).isVisible()).toBe(true);
        await page.keyboard.press('Shift+Tab');
        expect(await page.evaluate(() => document.activeElement?.classList.contains('so-header__sub-toggle'))).toBe(true);
        expect(await panel(page).isVisible()).toBe(true);
      })
    );
  }
});
