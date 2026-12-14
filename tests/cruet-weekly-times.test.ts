/**
 * Juniper Table's table requests keep to the published week (siteorigin/studio-themes#241). Cruet's contact form takes
 * weekly times, which choices are offered on which days: a closed day is refused on the date, a choice that day does
 * not offer is refused on the choice, again whenever the day changes, and again when a draft is given back with no
 * event (Back). The other answers stay. The fresh starter's Reservations page, built by Studio's generator, runs in
 * Chromium in a time zone west of UTC, where reading a date as UTC would land it on the day before.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { compile, compileModule } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { validateState } from '@pipeline/validate';
import { STYLES_DIR, generateProject, pageFile } from '@generator/index';
import { publishedState } from '@engine/published-state';
import { THEMES } from '@themes/index';
import { loadedRelease } from './helpers/release';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const ORIGIN = 'http://weekly-times.local';
const GEN = '\0gen:';
const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-cruet-weekly-'));

const STATE = `export const page = $state({ route: { id: '/reservations' }, url: new URL(location.href), params: {}, data: {}, status: 200, error: null, form: null, state: {} });
export const navigating = { from: null, to: null, type: null };
export const updated = { current: false, check: async () => false };`;
// SvelteKit's afterNavigate runs once the page has mounted, and on every visit after.
const NAVIGATION = `import { onMount } from 'svelte';
export const afterNavigate = (fn) => onMount(() => fn({ type: 'enter' }));
export const beforeNavigate = () => {};
export const onNavigate = () => {};
export const goto = async () => {};
export const invalidate = async () => {};
export const invalidateAll = async () => {};
export const preloadData = async () => {};
export const preloadCode = async () => {};
export const replaceState = () => {};
export const pushState = () => {};`;
const ENV = 'export const browser = true; export const dev = false; export const building = false; export const version = "test";';
const APP: Record<string, string> = {
  '$app/paths': "export const resolve = (p) => p; export const asset = (p) => '/' + p; export const base = '';",
  '$app/environment': ENV,
  '$app/env': ENV
};

let browser: Browser | undefined;
let page: Page | undefined;
let errors: string[] = [];

beforeAll(async () => {
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there, and nothing is built.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  registerPacks([await loadedRelease(THEMES.find((t) => t.id === 'foundation')!, root), await loadedRelease(THEMES.find((t) => t.id === 'cruet')!, root)]);
  const state = createStarterState('juniper-table', 'Juniper Table', false, 'cruet');
  expect(validateState(state).filter((d) => d.severity === 'error').map((d) => `${d.code}: ${d.message}`)).toEqual([]);
  const files = generateProject(publishedState(state));
  const reservations = Object.values(state.pages).find((p) => p.route === '/reservations/')!;
  const entry = `const { mount, flushSync } = await import('svelte');
const { default: Page } = await import(${JSON.stringify(GEN + pageFile(reservations))});
mount(Page, { target: document.body });
flushSync();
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
  if (!chunk || chunk.type !== 'chunk') throw new Error('The page did not bundle.');
  const css = ['tokens.css', 'theme.css', 'components.css', 'site.css', 'global.css'].map((f) => files.get(`${STYLES_DIR}/${f}`) ?? '').join('\n');
  const html = `<!doctype html><html lang="en" class="so-js"><head><meta charset="utf-8"><style>${css}</style><script type="module" src="/app.js"></script></head><body></body></html>`;
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'America/Los_Angeles', locale: 'en-US' });
  page = await context.newPage();
  // Before the reservation days, so the earliest date ("today") lets every one of them through.
  await page.clock.setFixedTime(new Date('2027-01-10T18:00:00-08:00'));
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/app.js') return route.fulfill({ contentType: 'text/javascript', body: chunk.code });
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.goto(`${ORIGIN}/reservations/`);
  await page.waitForSelector('html[data-ready] form');
}, 120_000);

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** The words under a field, and whether its control says it is wrong, by the control's name. */
const said = (name: string) =>
  page!.evaluate((name) => {
    const control = document.querySelector<HTMLInputElement | HTMLSelectElement>(`form [name="${name}"]`)!;
    const error = (control.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((el) => el?.classList.contains('so-form__error'));
    return { invalid: control.getAttribute('aria-invalid') === 'true', error: error?.textContent?.trim() ?? '' };
  }, name);
const fine = { invalid: false, error: '' };
const note = () => page!.evaluate(() => document.querySelector('[aria-live="polite"]')?.textContent?.trim() ?? '');

describe('Juniper Table’s table request', () => {
  it('refuses a Monday, and a weekend lunch on a weekday, keeping the other answers', async (ctx) => {
    if (!page) return ctx.skip();
    expect(errors).toEqual([]);
    await page.fill('[name="guests"]', '4');
    await page.fill('[name="name"]', 'Ada');
    await page.selectOption('[name="time"]', '12 noon');
    expect(await said('time')).toEqual(fine);
    await page.fill('[name="date"]', '2027-01-18');
    expect(await said('date')).toEqual({ invalid: true, error: 'We are closed on Mondays. Please choose Tuesday to Sunday, or ring us.' });
    // A closed day says so on the day alone.
    expect(await said('time')).toEqual(fine);
    expect(await note()).toContain('closed on Mondays');
    await page.fill('[name="date"]', '2027-01-19');
    expect(await said('date')).toEqual(fine);
    expect(await said('time')).toEqual({ invalid: true, error: 'We don’t take tables at that time on the day you chose. That day, choose from: 5 pm, 6 pm, 7 pm, 8 pm, 9 pm.' });
    expect(await note()).toContain('choose from: 5 pm');
    expect(await page.inputValue('[name="time"]')).toBe('12 noon');
    expect(await page.inputValue('[name="guests"]')).toBe('4');
    expect(await page.inputValue('[name="name"]')).toBe('Ada');
    // From the keyboard: the time takes focus and its new answer clears it.
    await page.focus('[name="time"]');
    await page.selectOption('[name="time"]', '5 pm');
    expect(await said('time')).toEqual(fine);
  });

  it('rechecks a late time when the day moves to Sunday, on the calendar day in any time zone', async (ctx) => {
    if (!page) return ctx.skip();
    await page.fill('[name="date"]', '2027-01-23');
    await page.selectOption('[name="time"]', '9 pm');
    expect(await said('time')).toEqual(fine);
    await page.fill('[name="date"]', '2027-01-24');
    expect(await said('time')).toEqual({ invalid: true, error: 'We don’t take tables at that time on the day you chose. That day, choose from: 12 noon, 1 pm, 5 pm, 6 pm, 7 pm.' });
    await page.selectOption('[name="time"]', '7 pm');
    expect(await said('time')).toEqual(fine);
    expect(await said('date')).toEqual(fine);
  });

  it('checks a draft given back with no event, as on Back', async (ctx) => {
    if (!page) return ctx.skip();
    await page.evaluate(() => {
      (document.querySelector('[name="date"]') as HTMLInputElement).value = '2027-01-24';
      (document.querySelector('[name="time"]') as HTMLSelectElement).value = '9 pm';
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await page.waitForFunction(() => document.querySelector('[name="time"]')?.getAttribute('aria-invalid') === 'true');
    expect((await said('time')).error).toContain('choose from: 12 noon');
    expect(errors).toEqual([]);
  });
});
