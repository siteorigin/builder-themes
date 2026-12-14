/**
 * Foundation's search shortcut in a browser (siteorigin/studio-themes#219): Cmd+K or Ctrl+K on another page of the
 * site leads to the search page with its search box ready to type in, after one press. The showcase site, with the
 * header's search on, is built for the browser from Studio's generator and runs in Chromium under a small router that
 * does what SvelteKit 3.5.0's does around a visit: `beforeNavigate` (which may cancel it), the new page, the focus back
 * at the start of the page when nothing holds it, then `afterNavigate`. A link inside `data-sveltekit-reload` loads a
 * whole new page, as on a site with password protected pages.
 */
import { posix } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { compile, compileModule } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { STYLES_DIR, generateProject, pageFile, routeId } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { firstFixture, showcaseState } from '../scripts/showcase-state';

const root = process.cwd();
const ORIGIN = 'http://search-shortcut.local';
const previous = listThemes();
const foundation = packOf(THEMES.find((t) => t.id === 'foundation')!, root).pack;
const GEN = '\0gen:';
const APP_DIR = 'src/routes/__shortcut';

// $app/state: the page, as state the header's derived values follow.
const STATE = `export const page = $state({ route: { id: globalThis.__soRoute(location.pathname) }, url: new URL(location.href), params: {}, data: {}, status: 200, error: null, form: null, state: {} });
export const navigating = { from: null, to: null, type: null };
export const updated = { current: false, check: async () => false };`;

// $app/navigation: SvelteKit's order around a visit, by a link press heard on the document as its router hears it.
const NAVIGATION = `import { onMount, tick } from 'svelte';
import { page } from '$app/state';
const before = new Set();
const after = new Set();
const routeOf = (url) => globalThis.__soRoute(url.pathname);
const target = (url) => ({ url, route: { id: routeOf(url) }, params: {} });
export function beforeNavigate(fn) { onMount(() => { before.add(fn); return () => before.delete(fn); }); }
export function afterNavigate(fn) {
	onMount(() => {
		after.add(fn);
		fn({ type: 'enter', from: null, to: target(new URL(location.href)), willUnload: false, complete: Promise.resolve() });
		return () => after.delete(fn);
	});
}
export const onNavigate = () => {};
export const snapshot = () => {};
export const goto = async () => {};
export const invalidate = async () => {};
export const invalidateAll = async () => {};
export const preloadData = async () => {};
export const preloadCode = async () => {};
export const replaceState = () => {};
export const pushState = () => {};
async function visit(url, event) {
	const from = target(new URL(location.href));
	let cancelled = globalThis.__soCancelNext === true;
	globalThis.__soCancelNext = false;
	const nav = { type: 'link', from, to: target(url), event, willUnload: false, cancel: () => (cancelled = true) };
	for (const fn of before) fn(nav);
	if (cancelled) return;
	history.pushState({}, '', url);
	page.route = { id: routeOf(url) };
	page.url = url;
	await tick();
	if (document.activeElement === document.body) {
		document.body.tabIndex = -1;
		document.body.focus();
		document.body.removeAttribute('tabindex');
	}
	for (const fn of after) fn({ ...nav, cancel: undefined });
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
let page: Page | undefined;
let html = '';
let script = '';

beforeAll(async () => {
  registerPacks([foundation]);
  const state = showcaseState({ site: 'foundation', packs: [foundation], fixture: (p, id) => firstFixture(root, p, id) });
  for (const node of Object.values(state.site.shell.header.nodes)) if (node.kind === 'instance' && node.definitionId.endsWith('shell.header')) node.props.showSearch = true;
  const files = new Map(generateProject(state));
  const home = Object.values(state.pages).find((p) => p.route === '/')!;
  const search = Object.values(state.pages).find((p) => p.route === '/more/')!;
  const rel = (to: string) => JSON.stringify(posix.relative(APP_DIR, to));
  files.set(
    `${APP_DIR}/App.svelte`,
    `<script>\n\timport Layout from ${rel('src/routes/+layout.svelte')};\n\timport Home from ${rel(pageFile(home))};\n\timport Search from ${rel(pageFile(search))};\n\timport { page } from '$app/state';\n</script>\n\n<Layout>{#if page.route.id === ${JSON.stringify(routeId(search.route))}}<Search />{:else}<Home />{/if}</Layout>\n`
  );
  const routes = { [home.route]: routeId(home.route), [search.route]: routeId(search.route) };
  const entry = `globalThis.__soRoute = (path) => (${JSON.stringify(routes)})[path.endsWith('/') ? path : path + '/'] ?? null;
const { mount } = await import('svelte');
const { default: App } = await import(${JSON.stringify(GEN + `${APP_DIR}/App.svelte`)});
mount(App, { target: document.body });
document.documentElement.dataset.ready = '';`;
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

  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/app.js') return route.fulfill({ contentType: 'text/javascript', body: script });
    if (url.pathname in routes) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    return route.abort();
  });
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

/** Opens a page of the site once its script has started (the header no longer plain). */
async function open(path: string) {
  await page!.goto(`${ORIGIN}${path}`);
  await page!.waitForSelector('html[data-ready] header.so-header:not(.so-header--plain)');
}

/** Where the focus is: the Site search's query, the page's body, or something else. */
const focus = () =>
  page!.evaluate(() => {
    const el = document.activeElement;
    return el === document.body ? 'body' : el instanceof HTMLInputElement && el.type === 'search' && el.name === 'q' ? 'query' : (el?.outerHTML.slice(0, 80) ?? 'none');
  });

async function arrive() {
  await page!.waitForURL(`${ORIGIN}/more/`);
  await page!.waitForSelector('html[data-ready] input[type="search"][name="q"]');
  await page!.waitForTimeout(100);
}

describe('Foundation’s search shortcut', () => {
  it('leads from another page to the search page ready to type, in one press', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.keyboard.press('ControlOrMeta+k');
    await arrive();
    expect(await focus()).toBe('query');
    await page.keyboard.type('Homes');
    expect(await page.inputValue('input[type="search"][name="q"]')).toBe('Homes');
  });

  it('does the same when the visit loads a whole new page', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.evaluate(() => document.body.setAttribute('data-sveltekit-reload', ''));
    await page.keyboard.press('ControlOrMeta+k');
    await arrive();
    expect(await focus()).toBe('query');
    expect(await page.evaluate(() => sessionStorage.getItem('so-search-key'))).toBeNull();
  });

  it('focuses the search box on the search page itself', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/more/');
    expect(await focus()).toBe('body');
    await page.keyboard.press('ControlOrMeta+k');
    expect(await focus()).toBe('query');
  });

  it('leaves the focus to the page on a visit by the link itself', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.click('a.so-header__search');
    await arrive();
    expect(await focus()).not.toBe('query');
  });

  it('forgets a shortcut whose visit was cancelled, so a later press on the link is an ordinary visit', async (ctx) => {
    if (!page) return ctx.skip();
    await open('/');
    await page.evaluate(() => ((globalThis as { __soCancelNext?: boolean }).__soCancelNext = true));
    await page.keyboard.press('ControlOrMeta+k');
    await page.waitForTimeout(100);
    expect(page.url()).toBe(`${ORIGIN}/`);
    await page.click('a.so-header__search');
    await arrive();
    expect(await focus()).not.toBe('query');
    expect(await page.evaluate(() => sessionStorage.getItem('so-search-key'))).toBeNull();
  });
});
