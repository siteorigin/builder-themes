/**
 * The address of a page with a site search names the search on screen (siteorigin/studio-themes#240): a search the
 * visitor sends, from the form or a suggestion, replaces `?q=`, and clearing it takes `?q=` away, so a copied or reloaded
 * address never runs an earlier one. Every theme's own search component, and the scaffold's, is compiled and driven in
 * a browser, with Studio's runtime and SvelteKit's modules stood in for.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compile } from 'svelte/compiler';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';

const root = process.cwd();
const ORIGIN = 'http://site-search.local';
const sources = [
  ...readdirSync(join(root, 'themes')).map((theme) => [theme, join('themes', theme, 'components/site.search/SiteSearch.svelte')]),
  ['scaffold', 'scaffold/components/site.search/SiteSearch.svelte']
].filter(([, file]) => existsSync(join(root, file)));

/** What a generated site gives a component, as little of each as a search needs. */
const STUBS: Record<string, string> = {
  '$app/state': `export const page = { get url() { return new URL(location.href); }, state: {} }; export const navigating = { type: null };`,
  // SvelteKit refuses replaceState while the page is still starting.
  '$app/navigation': `export function replaceState(url, state) {
    if (!window.started) throw new Error('Cannot call replaceState(...) before router is initialized');
    window.replaced.push(String(url));
    history.replaceState(state, '', url);
  }`,
  '$app/paths': `export const resolve = (route) => route;`,
  '../runtime/util.js': `export const has = (value) => String(value ?? '').trim() !== '';`,
  '../runtime/site-search.js': `export const searchWords = (words) => String(words).match(/[\\p{L}\\p{N}]+/gu) ?? [];
    export async function searchSite(words) {
      window.searched.push(words);
      return { total: 1, results: [{ route: '/found/', title: [{ text: words }], excerpt: [], hash: '', lang: 'en', dir: 'ltr' }] };
    }`,
  '../runtime/search-history.js': `export function rememberSearch(control, search) { window.kept = search; return () => {}; }`,
  '../runtime/visitor-text.js': `const text = new Proxy({}, { get: (_, key) => String(key) });
    export const visitorLanguage = () => () => 'en';
    export const visitorText = () => () => text;
    export const visitorTextLang = () => () => undefined;
    export const fill = (words) => words;
    export const fillParts = (words) => [{ text: words }];`
};

const STUB_COMPONENTS: Record<string, string> = {
  '../runtime/Link.svelte': `<script>let { children, href = '#', ...rest } = $props();</script><a {href} {...rest}>{@render children?.()}</a>`,
  '../runtime/Icon.svelte': `<span></span>`
};

/** One script holding every search component, each mounted by the name of its theme. */
async function bundle(): Promise<string> {
  const entry = [
    `import { mount } from 'svelte';`,
    ...sources.map(([, file], i) => `import C${i} from ${JSON.stringify(resolve(root, file))};`),
    `const all = { ${sources.map(([theme], i) => `${JSON.stringify(theme)}: C${i}`).join(', ')} };`,
    `window.mountSearch = (theme, props) => { mount(all[theme], { target: document.getElementById('app'), props }); };`
  ].join('\n');
  const out = await build({
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { conditions: ['browser'] },
    plugins: [
      {
        name: 'site-search-harness',
        enforce: 'pre',
        resolveId(id) {
          if (id === 'virtual:searches') return '\0entry';
          if (id in STUBS) return `\0stub:${id}`;
          if (id in STUB_COMPONENTS) return `\0component:${id}`;
          return null;
        },
        load(id) {
          if (id === '\0entry') return entry;
          if (id.startsWith('\0stub:')) return STUBS[id.slice('\0stub:'.length)];
          if (id.startsWith('\0component:')) return compile(STUB_COMPONENTS[id.slice('\0component:'.length)], { generate: 'client', css: 'injected' }).js.code;
          return null;
        },
        transform(code, id) {
          if (!id.endsWith('.svelte') || id.startsWith('\0')) return null;
          return compile(code, { generate: 'client', css: 'injected', filename: id }).js.code;
        }
      }
    ],
    build: { write: false, minify: false, rollupOptions: { input: 'virtual:searches', output: { format: 'iife' } } }
  });
  const [{ output }] = Array.isArray(out) ? out : [out as Extract<typeof out, { output: unknown }>];
  return output[0].code;
}

let browser: Browser | undefined;
let script = '';

beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  script = await bundle();
});

afterAll(async () => {
  await browser?.close();
});

/** Suggestions in every shape a theme reads them. */
const suggestion = { id: 'bus', term: 'bus', query: 'bus', words: 'bus', terms: 'bus', label: 'bus' };

async function open(theme: string, address: string, props: Record<string, unknown> = {}): Promise<{ page: Page; errors: string[] }> {
  const page = await browser!.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><html class="so-js"><meta charset="utf-8"><div id="app"></div></html>' }));
  await page.goto(ORIGIN + address);
  await page.evaluate('window.replaced = []; window.searched = []; window.started = false;');
  await page.addScriptTag({ content: script });
  await page.evaluate(
    ([name, given]) => {
      (window as unknown as { mountSearch: (name: unknown, props: unknown) => void }).mountSearch(name, given);
    },
    [theme, { suggestions: [suggestion], shortcuts: [suggestion], topics: [suggestion], ...props }] as const
  );
  return { page, errors };
}

const started = (page: Page) => page.evaluate('window.started = true');
const replaced = (page: Page) => page.evaluate<number>('window.replaced.length');
const address = (page: Page) => {
  const url = new URL(page.url());
  return { q: url.searchParams.get('q'), from: url.searchParams.get('from'), hash: url.hash };
};
const onScreen = (words: string | null) => ({ q: words, from: 'news', hash: '#top' });

describe.each(sources)("%s's site search", (theme, file) => {
  const offersSuggestions = /onclick=\{\(\) => (suggest|choose|tryQuery)\(/.test(readFileSync(join(root, file), 'utf8'));

  it('keeps the address naming the search on screen', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?q=map&from=news#top');
    const box = page.locator('input[type="search"]');
    const clear = page.locator('button[class*="__clear"]');
    const submit = async (words: string) => {
      await box.fill(words);
      await box.press('Enter');
    };

    await page.waitForFunction('window.searched.length === 1');
    await started(page);
    const entries = await page.evaluate<number>('history.length');
    expect(await box.inputValue(), 'the search in the address runs').toBe('map');
    expect(await replaced(page), 'arriving leaves the address as it is').toBe(0);

    await submit('shelter');
    expect(address(page), 'a search sent').toEqual(onScreen('shelter'));

    await clear.click();
    expect(address(page), 'Clear').toEqual(onScreen(null));

    await submit('  bus shelter ');
    expect(address(page), 'the words as they are searched').toEqual(onScreen('bus shelter'));
    await box.press('Escape');
    expect(address(page), 'Escape').toEqual(onScreen(null));

    // The themes that offer suggestions: choosing one sends its words.
    if (offersSuggestions) {
      await page.getByRole('button', { name: 'bus', exact: true }).click();
      expect(address(page), 'a suggestion').toEqual(onScreen('bus'));
    }

    await submit('');
    expect(address(page), 'an empty search').toEqual(onScreen(null));

    expect(await page.evaluate<number>('history.length'), 'no new history entries').toBe(entries);
    expect(errors).toEqual([]);
    await page.close();
  });

  it('records no typing, and forgets a search whose box is emptied', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?from=news#top');
    const box = page.locator('input[type="search"]');
    const results = page.locator('li a[href="/found/"]');
    await started(page);

    await box.pressSequentially('map');
    expect(await replaced(page), 'typing alone').toBe(0);
    await box.press('Enter');
    await results.waitFor();
    const writes = await replaced(page);

    await box.pressSequentially('s of the town');
    expect(await replaced(page), 'typing after a search').toBe(writes);

    // Where emptying the box takes the results away, the address lets the search go; where they stay, it keeps it.
    await box.fill('');
    expect(address(page)).toEqual(onScreen((await results.count()) ? 'map' : null));
    expect(errors).toEqual([]);
    await page.close();
  });

  it('leaves the address to the page’s history when Back brings a search back', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?q=shelter&from=news#top');
    await page.waitForFunction('window.searched.length === 1');
    await page.evaluate(`window.kept.restore({ query: 'map', sent: 'map', status: 'searching', found: null })`);
    await page.waitForFunction('window.searched.length === 2');
    await started(page);
    expect(address(page)).toEqual(onScreen('shelter'));
    expect(errors).toEqual([]);
    await page.close();
  });
});

describe("Stator's search as you type", () => {
  it('names the words it searched once the visitor pauses, never each keystroke', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open('stator', '/search/?from=news#top', { searchAsYouType: true });
    await started(page);
    await page.locator('input[type="search"]').pressSequentially('shelter', { delay: 20 });
    await page.locator('li a[href="/found/"]').waitFor();
    expect(address(page)).toEqual(onScreen('shelter'));
    expect(await replaced(page)).toBe(1);
    expect(errors).toEqual([]);
    await page.close();
  });
});
