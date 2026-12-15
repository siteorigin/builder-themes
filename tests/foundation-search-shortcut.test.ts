/**
 * Foundation's search shortcut in a browser (siteorigin/studio-themes#219): Cmd+K or Ctrl+K on another page of the
 * site leads to the search page with its search box ready to type in, after one press. The showcase site, with the
 * header's search on, is built for the browser from Studio's generator and runs in Chromium under a small router that
 * does what SvelteKit 3.5.0's does around a visit: `beforeNavigate` (which may cancel it, and which a visit started
 * while another is under way skips), the focused element let go, the new page, the focus back at the start of the page
 * (or on an `autofocus` element) when nothing holds it, then `afterNavigate`; the start of the app is heard once, after
 * it has mounted. A link inside `data-sveltekit-reload` loads a whole new page, as on a site with password protected
 * pages.
 *
 * The same site covers Down Arrow on a submenu's button (siteorigin/studio-themes#344): one press opens the submenu at
 * its first link.
 */
import { posix } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { compile, compileModule } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser, BrowserContext, Page } from 'playwright';
import type { PageDoc } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { STYLES_DIR, generateProject, pageFile, routeId } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { firstFixture, showcaseState } from '../scripts/showcase-state';

const root = process.cwd();
const ORIGIN = 'http://search-shortcut.local';
const previous = listThemes();
const GEN = '\0gen:';
const APP_DIR = 'src/routes/__shortcut';

// $app/state: the page, as state the header's derived values follow.
const STATE = `export const page = $state({ route: { id: globalThis.__soRoute(location.pathname) }, url: new URL(location.href), params: {}, data: {}, status: 200, error: null, form: null, state: {} });
export const navigating = { from: null, to: null, type: null };
export const updated = { current: false, check: async () => false };`;

// $app/navigation: SvelteKit's order around a visit, by a link press heard on the document as its router hears it.
// `html[data-settled]` names the path a visit (or the start) has settled on, once its afterNavigate callbacks have run.
const NAVIGATION = `import { onMount, tick } from 'svelte';
import { page } from '$app/state';
const before = new Set();
const after = new Set();
const routeOf = (url) => globalThis.__soRoute(url.pathname);
const target = (url) => ({ url, route: { id: routeOf(url) }, params: {} });
const settled = (value) => (document.documentElement.dataset.settled = value);
export function beforeNavigate(fn) { onMount(() => { before.add(fn); return () => before.delete(fn); }); }
export function afterNavigate(fn) { onMount(() => { after.add(fn); return () => after.delete(fn); }); }
export const onNavigate = () => {};
export const snapshot = () => {};
export const goto = async () => {};
export const invalidate = async () => {};
export const invalidateAll = async () => {};
export const preloadData = async () => {};
export const preloadCode = async () => {};
export const replaceState = () => {};
export const pushState = () => {};
// Once the app has started, the callbacks mounted by then hear the visit's start.
globalThis.__soEnter = () => {
	for (const fn of after) fn({ type: 'enter', from: null, to: target(new URL(location.href)), willUnload: false });
	settled(location.pathname);
};
// The visit under way. beforeNavigate is not run for a visit that starts while another is (SvelteKit's is_navigating),
// and a visit overtaken by a later one never arrives. __soHoldNext keeps the next visit loading, never arriving.
let underWay = null;
async function visit(url, event) {
	const nav = { type: 'link', from: target(new URL(location.href)), to: target(url), event, willUnload: false };
	let cancelled = globalThis.__soCancelNext === true;
	globalThis.__soCancelNext = false;
	if (!underWay) for (const fn of before) fn({ ...nav, cancel: () => (cancelled = true) });
	if (cancelled) return settled('cancelled');
	const token = {};
	underWay = token;
	if (globalThis.__soHoldNext) {
		globalThis.__soHoldNext = false;
		return settled('held');
	}
	// The focused element lets go as the page changes, as SvelteKit's reset does.
	if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
	history.pushState({}, '', url);
	page.route = { id: routeOf(url) };
	page.url = url;
	await tick();
	if (underWay !== token) return;
	underWay = null;
	if (document.activeElement === document.body) {
		const auto = document.querySelector('[autofocus]');
		if (auto) auto.focus();
		else {
			document.body.tabIndex = -1;
			document.body.focus();
			document.body.removeAttribute('tabindex');
		}
	}
	for (const fn of after) fn(nav);
	settled(location.pathname);
}
document.addEventListener('click', (event) => {
	if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
	const a = event.composedPath()[0]?.closest?.('a[href]');
	if (!a || a.origin !== location.origin) return;
	if (a.closest('[data-sveltekit-reload]')) {
		for (const fn of before) fn({ type: 'link', from: target(new URL(location.href)), to: target(new URL(a.href)), event, willUnload: true, cancel: () => event.preventDefault() });
		return;
	}
	event.preventDefault();
	void visit(new URL(a.href), event);
});`;

const ENV = 'export const browser = true; export const dev = false; export const building = false; export const version = "test";';
const APP: Record<string, string> = {
  '$app/paths': "export const resolve = (p) => p; export const asset = (p) => '/' + p; export const base = '';",
  '$app/environment': ENV,
  '$app/env': ENV
};

let browser: Browser | undefined;
let context: BrowserContext | undefined;
let page: Page | undefined;
let html = '';
let script = '';
let routes: Record<string, string> = {};

beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there, and nothing is built.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  const foundation = packOf(THEMES.find((t) => t.id === 'foundation')!, root).pack;
  let files: Map<string, string>;
  let home: PageDoc;
  let search: PageDoc;
  registerPacks([foundation]);
  try {
    const state = showcaseState({ site: 'foundation', packs: [foundation], fixture: (p, id) => firstFixture(root, p, id) });
    for (const node of Object.values(state.site.shell.header.nodes)) {
      if (node.kind !== 'instance' || !node.definitionId.endsWith('shell.header')) continue;
      node.props.showSearch = true;
      // The first link holds the next two in a submenu.
      node.props.links = (node.props.links as object[]).map((link, i) => (i === 1 || i === 2 ? { ...link, sub: true } : link));
    }
    files = new Map(generateProject(state));
    home = Object.values(state.pages).find((p) => p.route === '/')!;
    search = Object.values(state.pages).find((p) => p.route === '/more/')!;
  } finally {
    registerPacks(previous);
  }
  const rel = (to: string) => JSON.stringify(posix.relative(APP_DIR, to));
  files.set(
    `${APP_DIR}/App.svelte`,
    `<script>\n\timport Layout from ${rel('src/routes/+layout.svelte')};\n\timport Home from ${rel(pageFile(home))};\n\timport Search from ${rel(pageFile(search))};\n\timport { page } from '$app/state';\n</script>\n\n<Layout>{#if page.route.id === ${JSON.stringify(routeId(search.route))}}<Search />{:else}<Home />{/if}</Layout>\n`
  );
  routes = { [home.route]: routeId(home.route), [search.route]: routeId(search.route) };
  const entry = `globalThis.__soRoute = (path) => (${JSON.stringify(routes)})[path.endsWith('/') ? path : path + '/'] ?? null;
const { mount, flushSync } = await import('svelte');
const { default: App } = await import(${JSON.stringify(GEN + `${APP_DIR}/App.svelte`)});
mount(App, { target: document.body });
flushSync();
await Promise.resolve();
globalThis.__soEnter();`;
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
          if (id === '\0entry') return entry;
          if (id === '\0no-styles') return 'export {};';
          if (id === '\0$app/state') return compileModule(STATE, { filename: 'state.svelte.js', generate: 'client' }).js.code;
          if (id === '\0$app/navigation') return NAVIGATION;
          if (id.startsWith('\0$app/')) return APP[id.slice(1)];
          if (!id.startsWith(GEN)) return null;
          const path = id.slice(GEN.length);
          const source = files.get(path)!;
          if (path.endsWith('.ts') && !/\.svelte\.ts$/.test(path)) return { code: source, moduleType: 'ts' };
          const code = path.endsWith('.svelte')
            ? compile(source, { filename: path, generate: 'client', runes: true, css: 'injected' }).js.code
            : /\.svelte\.(js|ts)$/.test(path)
              ? compileModule(source, { filename: path, generate: 'client' }).js.code
              : source;
          return { code, moduleType: 'js' };
        }
      }
    ],
    build: { write: false, minify: false, rolldownOptions: { input: '\0entry', output: { format: 'esm', codeSplitting: false } } }
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  const chunk = (Array.isArray(out) ? out[0] : out).output.find((o) => o.type === 'chunk');
  if (!chunk || chunk.type !== 'chunk') throw new Error('The site did not bundle.');
  script = chunk.code;
  const css = ['tokens.css', 'theme.css', 'components.css', 'site.css', 'global.css'].map((f) => files.get(`${STYLES_DIR}/${f}`) ?? '').join('\n');
  html = `<!doctype html><html lang="en" class="so-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><script type="module" src="/app.js"></script></head><body></body></html>`;
});

// Each case in a tab of its own, so no note or state carries from one to the next.
beforeEach(async () => {
  if (!browser) return;
  context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  page = await context.newPage();
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/app.js') return route.fulfill({ contentType: 'text/javascript', body: script });
    if (url.pathname in routes) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    return route.abort();
  });
});

afterEach(async () => {
  await context?.close();
  context = page = undefined;
});

afterAll(async () => {
  await browser?.close();
});

/** Waits until the page has settled: started, or arrived from a visit, at `state` ("cancelled" or "held" for those). */
const settled = (state: string) => page!.waitForSelector(`html[data-settled="${state}"] header.so-header:not(.so-header--plain)`);

/** Opens a page of the site once its script has started and heard the visit's start. */
async function open(path: string) {
  await page!.goto(`${ORIGIN}${path}`);
  await settled(path);
}

/** Marks the document, so a case can tell a visit within it from one that loaded a whole new page. */
const mark = () => page!.evaluate(() => ((window as { __soSame?: boolean }).__soSame = true));
const sameDocument = () => page!.evaluate(() => (window as { __soSame?: boolean }).__soSame === true);
const note = () => page!.evaluate(() => sessionStorage.getItem('so-search-key'));

/** Where the focus is: the Site search's query, the page's body, or something else. */
const focus = () =>
  page!.evaluate(() => {
    const el = document.activeElement;
    return el === document.body ? 'body' : el instanceof HTMLInputElement && el.type === 'search' && el.name === 'q' ? 'query' : (el?.outerHTML.slice(0, 80) ?? 'none');
  });

describe('Foundation’s search shortcut', () => {
  it('leads from another page to the search page ready to type, in one press', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await mark();
    await page.keyboard.press('ControlOrMeta+k');
    await settled('/more/');
    expect(await sameDocument()).toBe(true);
    expect(await focus()).toBe('query');
    expect(await note()).toBeNull();
    await page.keyboard.type('Homes');
    expect(await page.inputValue('input[type="search"][name="q"]')).toBe('Homes');
  });

  it('does the same when the visit loads a whole new page', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await mark();
    await page.evaluate(() => document.body.setAttribute('data-sveltekit-reload', ''));
    await page.keyboard.press('ControlOrMeta+k');
    await page.waitForURL(`${ORIGIN}/more/`);
    await settled('/more/');
    expect(await sameDocument()).toBe(false);
    expect(await focus()).toBe('query');
    expect(await note()).toBeNull();
  });

  it('focuses the search box on the search page itself, without a visit', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/more/');
    await mark();
    const visits = await page.evaluate(() => history.length);
    expect(await focus()).toBe('body');
    await page.keyboard.press('ControlOrMeta+k');
    expect(await focus()).toBe('query');
    expect(await page.evaluate(() => history.length)).toBe(visits);
    expect(await sameDocument()).toBe(true);
    expect(await note()).toBeNull();
  });

  it('leaves the focus to the page on a visit by the link itself', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.click('a.so-header__search');
    await settled('/more/');
    expect(await focus()).not.toBe('query');
  });

  it('forgets a shortcut whose visit was cancelled, so a later press on the link is an ordinary visit', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.evaluate(() => ((globalThis as { __soCancelNext?: boolean }).__soCancelNext = true));
    await page.keyboard.press('ControlOrMeta+k');
    await settled('cancelled');
    expect(page.url()).toBe(`${ORIGIN}/`);
    await page.click('a.so-header__search');
    await settled('/more/');
    expect(await focus()).not.toBe('query');
    expect(await note()).toBeNull();
  });

  it('leaves the focus to the page when the visitor’s own visit overtakes a shortcut still loading', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.evaluate(() => ((globalThis as { __soHoldNext?: boolean }).__soHoldNext = true));
    await page.keyboard.press('ControlOrMeta+k');
    await settled('held');
    expect(await note()).not.toBeNull();
    await page.click('a.so-header__search');
    await settled('/more/');
    expect(await focus()).not.toBe('query');
    expect(await note()).toBeNull();
  });

  it('ignores a note for another page, or one left too long ago, and uses it up', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    for (const left of [{ path: '/', at: 0 }, { path: '/more', at: -61_000 }, { path: '/more', at: 60_000 }]) {
      await page.evaluate((n) => sessionStorage.setItem('so-search-key', JSON.stringify({ path: n.path, at: Date.now() + n.at })), left);
      await open('/more/');
      expect(await focus(), JSON.stringify(left)).toBe('body');
      expect(await note()).toBeNull();
    }
  });
});

describe('Foundation’s submenu button', () => {
  /** Which of the open submenu's links holds the focus, or -1. */
  const focused = () => page!.evaluate(() => [...document.querySelectorAll('.so-header__sub a')].indexOf(document.activeElement!));

  // The key has to be a real one: only then does the browser run the focus move between the button's listener and the window's.
  for (const [layout, width] of [['row', 1280], ['folded', 375]] as const) {
    it(`opens on Down Arrow with the focus on the first link, and moves on at the next press (${layout} header)`, async (ctx) => {
      if (!page) return ctx.skip();
      await page.setViewportSize({ width, height: 900 });
      await open('/');
      if (layout === 'folded') await page.click('.so-header__toggle');
      await page.focus('.so-header__sub-toggle');
      expect(await page.getAttribute('.so-header__sub-toggle', 'aria-expanded')).toBe('false');
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(() => !!document.activeElement?.closest('.so-header__sub'));
      expect(await focused()).toBe(0);
      expect(await page.getAttribute('.so-header__sub-toggle', 'aria-expanded')).toBe('true');
      await page.keyboard.press('ArrowDown');
      expect(await focused()).toBe(1);
      await page.keyboard.press('Escape');
      expect(await page.getAttribute('.so-header__sub-toggle', 'aria-expanded')).toBe('false');
      expect(await page.evaluate(() => document.activeElement?.className)).toContain('so-header__sub-toggle');
      // Opened again, Enter follows the first link.
      const first = await page.getAttribute('.so-header__sub a', 'href');
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(() => !!document.activeElement?.closest('.so-header__sub'));
      await page.keyboard.press('Enter');
      await page.waitForFunction((path) => location.pathname === path, first);
    });
  }
});
