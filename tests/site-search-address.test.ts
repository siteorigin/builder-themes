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
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';

const root = process.cwd();
const ORIGIN = 'http://site-search.local';
const sources = [
  ...readdirSync(join(root, 'themes')).map((theme) => [theme, join('themes', theme, 'components/site.search/SiteSearch.svelte')]),
  ['scaffold', 'scaffold/components/site.search/SiteSearch.svelte']
].filter(([, file]) => existsSync(join(root, file)));

/** What a generated site gives a component, as little of each as a search needs. */
const STUBS: Record<string, string> = {
  '$app/state': `export const page = { get url() { return window.pageUrl ?? new URL(location.href); }, state: {} };
    export const navigating = { get type() { return window.navigating ?? null; } };`,
  // As SvelteKit's: the address is written a tick after the call, and refused while the page is still starting.
  '$app/navigation': `export function beforeNavigate(leaving) { window.leaving.push(leaving); }
  export async function replaceState(url, state) {
    window.replaced.push(String(url));
    await new Promise((done) => setTimeout(done));
    if (!window.started) throw new Error('Cannot call replaceState(...) before router is initialized');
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
const pages: Page[] = [];

afterEach(async () => {
  await Promise.all(pages.splice(0).map((page) => page.close()));
});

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
  pages.push(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><html class="so-js"><meta charset="utf-8"><div id="app"></div></html>' }));
  await page.goto(ORIGIN + address);
  await page.evaluate('window.replaced = []; window.searched = []; window.leaving = []; window.started = false;');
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
/** The address once every write asked for has landed. */
const address = async (page: Page) => {
  await page.evaluate(() => new Promise((done) => setTimeout(done, 10)));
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
    expect(await address(page), 'a search sent').toEqual(onScreen('shelter'));

    await clear.click();
    expect(await address(page), 'Clear').toEqual(onScreen(null));

    await submit('  bus shelter ');
    expect(await address(page), 'the words as they are searched').toEqual(onScreen('bus shelter'));
    await box.press('Escape');
    expect(await address(page), 'Escape').toEqual(onScreen(null));

    // The themes that offer suggestions: choosing one sends its words.
    if (offersSuggestions) {
      await page.getByRole('button', { name: 'bus', exact: true }).click();
      expect(await address(page), 'a suggestion').toEqual(onScreen('bus'));
    }

    // A search sent from an empty box lets go of whatever the address still names.
    await box.fill('');
    // Emptying the box may ask for a write of its own: it lands before the stale words are put back.
    await address(page);
    await page.evaluate(() => history.replaceState(null, '', '/search/?q=stale&from=news#top'));
    await box.press('Enter');
    expect(await address(page), 'an empty search').toEqual(onScreen(null));

    // Sent and cleared before the first write lands: the clearing is what stays.
    await box.fill('shelter');
    await clear.waitFor();
    await page.evaluate(() => {
      document.querySelector('form')!.requestSubmit();
      document.querySelector<HTMLButtonElement>('button[class*="__clear"]')!.click();
    });
    expect(await address(page), 'sent and cleared at once').toEqual(onScreen(null));

    expect(await page.evaluate<number>('history.length'), 'no new history entries').toBe(entries);
    expect(errors).toEqual([]);
  });

  it('records no typing, and forgets a search whose box is emptied', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?from=news#top');
    const box = page.locator('input[type="search"]');
    const results = page.locator('li a[href="/found/"]');
    await started(page);

    await box.pressSequentially('map');
    expect(await replaced(page), 'typing alone').toBe(0);

    // Emptied straight after a search, and again with more typed since. Where that takes the results away, the address
    // lets the search go; where they stay, it keeps it.
    for (const more of ['', 's of the town']) {
      await box.fill('map');
      await box.press('Enter');
      await results.waitFor();
      const writes = await replaced(page);
      await box.pressSequentially(more);
      expect(await replaced(page), 'typing after a search').toBe(writes);
      await box.fill('');
      expect(await address(page), `emptied after "map${more}"`).toEqual(onScreen((await results.count()) ? 'map' : null));
    }
    expect(errors).toEqual([]);
  });

  it('writes at once while a link is loading, and never once the history has moved on', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?from=news#top');
    const box = page.locator('input[type="search"]');
    const clear = page.locator('button[class*="__clear"]');
    const submit = async (words: string) => {
      await box.fill(words);
      await box.press('Enter');
    };
    // As SvelteKit starts a navigation: each listener hears of it while the entry being left is still the current one.
    const leave = (type: string) =>
      page.evaluate((kind) => {
        const win = window as unknown as { navigating: string; leaving: ((navigation: { type: string }) => void)[] };
        win.navigating = kind;
        for (const listener of win.leaving) listener({ type: kind });
      }, type);
    // The next entry goes into the history with a state of its own, before its page is drawn.
    const push = (to: string) => page.evaluate((url) => history.pushState({}, '', url), to);
    await started(page);

    // A link on its way to a search address: the entry is still this search's, even once it names the same words.
    await leave('link');
    await submit('town');
    expect(await address(page), 'sent while a link loads').toEqual(onScreen('town'));
    await clear.click();
    expect(await address(page), 'cleared while a link loads').toEqual(onScreen(null));
    expect(await replaced(page), 'neither left for SvelteKit to write later').toBe(0);

    // The link's own entry is in the history, on this same page or another, and its page is not drawn yet.
    for (const to of ['/search/?q=incoming&from=news#top', '/articles/?q=incoming&from=news#top']) {
      await push(to);
      await submit('bench');
      expect(await address(page), `sent once the link has pushed ${to}`).toEqual(onScreen('incoming'));
      await clear.click();
      expect(await address(page), `cleared once the link has pushed ${to}`).toEqual(onScreen('incoming'));
    }

    // Back or Forward has already moved to another entry.
    await leave('popstate');
    await submit('shelter');
    expect(await address(page), 'during Back').toEqual(onScreen('incoming'));
    expect(errors).toEqual([]);
  });

  it('leaves the address to the page’s history when Back brings a search back', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open(theme, '/search/?q=shelter&from=news#top');
    await page.waitForFunction('window.searched.length === 1');
    await page.evaluate(`window.kept.restore({ query: 'map', sent: 'map', status: 'searching', found: null })`);
    await page.waitForFunction('window.searched.length === 2');
    await started(page);
    for (const status of ['done', 'idle']) {
      await page.evaluate((kept) => (window as unknown as { kept: { restore: (value: unknown) => void } }).kept.restore(kept), {
        query: 'map',
        sent: status === 'done' ? 'map' : null,
        status,
        found: status === 'done' ? { words: 'map', total: 0, results: [] } : null
      });
    }
    expect(await replaced(page), 'bringing a search back writes nothing').toBe(0);
    expect(await address(page)).toEqual(onScreen('shelter'));
    expect(errors).toEqual([]);
  });
});

describe("Stator's search as you type", () => {
  it('names the words it searched once the visitor pauses, never each keystroke', async (ctx) => {
    if (!browser) return ctx.skip();
    const { page, errors } = await open('stator', '/search/?from=news#top', { searchAsYouType: true });
    await started(page);
    // Typed within one task, so no pause falls between two keys however busy the machine is.
    await page.locator('input[type="search"]').evaluate((input: HTMLInputElement) => {
      for (const key of 'shelter') {
        input.value += key;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    expect(await replaced(page), 'before the pause').toBe(0);
    await page.locator('li a[href="/found/"]').waitFor();
    expect(await address(page)).toEqual(onScreen('shelter'));
    expect(await replaced(page)).toBe(1);
    expect(errors).toEqual([]);
  });
});
