/**
 * Juniper Table's table requests keep to the published week (siteorigin/studio-themes#241). Cruet's contact form takes
 * weekly times, which choices are offered on which days: a closed day is refused on the date, a choice that day does
 * not offer is refused on the choice, again whenever the day changes, and again when a draft is given back with no
 * event (Back). The other answers stay, and a connected form sends nothing until the day and the choice agree. The
 * starter's Reservations page, built by Studio's generator, runs in Chromium in a time zone west of UTC, where reading
 * a date as UTC would land it on the day before; each case opens it afresh.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { compile, compileModule } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { Browser, BrowserContext, Page } from 'playwright';
import type { ProjectState } from '@shared/types';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { validateState } from '@pipeline/validate';
import { STYLES_DIR, generateProject, pageFile } from '@generator/index';
import { publishedState } from '@engine/published-state';
import { THEMES } from '@themes/index';
import { loadedRelease } from './helpers/release';
import { instances } from './helpers/theme-checks';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const ORIGIN = 'http://weekly-times.local';
const ENDPOINT = 'https://forms.example.com/f/table';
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
let context: BrowserContext | undefined;
let page: Page | undefined;
let errors: string[] = [];
let sent: string[] = [];
const bundles: Record<string, string> = {};
let html = '';

/** The Reservations page of a Juniper Table starter, bundled for the browser with Studio's generated site around it. */
async function bundle(state: ProjectState): Promise<string> {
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
  if (!html) {
    const css = ['tokens.css', 'theme.css', 'components.css', 'site.css', 'global.css'].map((f) => files.get(`${STYLES_DIR}/${f}`) ?? '').join('\n');
    html = `<!doctype html><html lang="en" class="so-js"><head><meta charset="utf-8"><style>${css}</style><script type="module" src="/app.js"></script></head><body></body></html>`;
  }
  return chunk.code;
}

/** The starter's table request form, to change as an owner would. */
const requestForm = (state: ProjectState) => {
  const reservations = Object.values(state.pages).find((p) => p.route === '/reservations/')!;
  return instances(state, reservations.id).find((n) => n.definitionId.endsWith('contact.form'))!;
};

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
  bundles.stock = await bundle(createStarterState('juniper-table', 'Juniper Table', false, 'cruet'));
  // Connected, with a time the owner added and named in no rule, and another whose label was changed after it was named.
  const edited = createStarterState('juniper-table', 'Juniper Table', false, 'cruet');
  const form = requestForm(edited);
  form.props.endpoint = ENDPOINT;
  // The late table's days written out as a list, with a serial comma.
  form.props.weeklyTimes = String(form.props.weeklyTimes).replace('Tue to Sat | 9 pm', 'Tue, Wed, Thu, Fri, and Sat | 9 pm');
  const fields = form.props.fields as Array<{ name: string; options?: Array<{ id: string; label: string; value: string }> }>;
  const time = fields.find((f) => f.name === 'time')!;
  time.options = [...time.options!.map((o) => (o.value === '12 noon' ? { ...o, label: 'Noon' } : o)), { id: '10-pm', label: '10 pm', value: '10 pm' }];
  // Another date and another dropdown of times, both optional, around the ones the rules name: they take nothing over.
  const at = fields.indexOf(time);
  fields.splice(at, 0, { id: 'backup', label: 'Backup day', name: 'backup', type: 'date', required: false, placeholder: '' } as (typeof fields)[number]);
  fields.splice(at + 2, 0, { id: 'callback', label: 'Best time to call', name: 'callback', type: 'select', required: false, placeholder: '', options: time.options!.filter((o) => ['5 pm', '6 pm'].includes(o.value)) } as (typeof fields)[number]);
  bundles.edited = await bundle(edited);
  // Rules that name a question the form lacks.
  const broken = createStarterState('juniper-table', 'Juniper Table', false, 'cruet');
  requestForm(broken).props.weeklyChoice = 'hour';
  bundles.broken = await bundle(broken);
}, 180_000);

/** Opens the Reservations page of a bundle in a tab of its own. */
async function open(which: 'stock' | 'edited' | 'broken') {
  await context?.close();
  errors = [];
  sent = [];
  context = await browser!.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'America/Los_Angeles', locale: 'en-US' });
  page = await context.newPage();
  // Before the reservation days, so the earliest date ("today") lets every one of them through.
  await page.clock.setFixedTime(new Date('2027-01-10T18:00:00-08:00'));
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.route('**/*', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === ENDPOINT) {
      sent.push(request.postData() ?? '');
      return route.fulfill({ contentType: 'application/json', body: '{"ok":true}' });
    }
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/app.js') return route.fulfill({ contentType: 'text/javascript', body: bundles[which] });
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.goto(`${ORIGIN}/reservations/`);
  await page.waitForSelector('html[data-ready] form');
}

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
    if (!browser) return ctx.skip();
    await open('stock');
    await page!.fill('[name="guests"]', '4');
    await page!.fill('[name="name"]', 'Ada');
    await page!.selectOption('[name="time"]', '12 noon');
    expect(await said('time')).toEqual(fine);
    await page!.fill('[name="date"]', '2027-01-18');
    expect(await said('date')).toEqual({ invalid: true, error: 'We are closed on Mondays. Please choose Tuesday to Sunday, or ring us.' });
    // A closed day says so on the day alone.
    expect(await said('time')).toEqual(fine);
    expect(await note()).toBe('We are closed on Mondays. Please choose Tuesday to Sunday, or ring us.');
    await page!.fill('[name="date"]', '2027-01-19');
    expect(await said('date')).toEqual(fine);
    expect(await said('time')).toEqual({ invalid: true, error: 'We don’t take tables at that time on the day you chose. That day, choose from: 5 pm, 6 pm, 7 pm, 8 pm, 9 pm.' });
    expect(await note()).toBe('We don’t take tables at that time on the day you chose. That day, choose from: 5 pm, 6 pm, 7 pm, 8 pm, 9 pm.');
    expect(await page!.inputValue('[name="time"]')).toBe('12 noon');
    expect(await page!.inputValue('[name="guests"]')).toBe('4');
    expect(await page!.inputValue('[name="name"]')).toBe('Ada');
    // Saturday takes the lunch, and the time's problem goes with the day's change alone.
    await page!.fill('[name="date"]', '2027-01-23');
    expect(await said('time')).toEqual(fine);
    expect(errors).toEqual([]);
  });

  it('rechecks a late time as the day moves to Sunday and back, on the calendar day in any time zone', async (ctx) => {
    if (!browser) return ctx.skip();
    await open('stock');
    await page!.fill('[name="date"]', '2027-01-24');
    await page!.selectOption('[name="time"]', '9 pm');
    expect(await said('time')).toEqual({ invalid: true, error: 'We don’t take tables at that time on the day you chose. That day, choose from: 12 noon, 1 pm, 5 pm, 6 pm, 7 pm.' });
    await page!.fill('[name="date"]', '2027-01-23');
    expect(await said('time')).toEqual(fine);
    expect(await page!.inputValue('[name="time"]')).toBe('9 pm');
    await page!.fill('[name="date"]', '2027-01-24');
    expect((await said('time')).invalid).toBe(true);
    await page!.selectOption('[name="time"]', '7 pm');
    expect(await said('time')).toEqual(fine);
    expect(await said('date')).toEqual(fine);
    expect(errors).toEqual([]);
  });

  it('checks a draft given back with no event, as on Back', async (ctx) => {
    if (!browser) return ctx.skip();
    await open('stock');
    await page!.evaluate(() => {
      (document.querySelector('[name="date"]') as HTMLInputElement).value = '2027-01-24';
      (document.querySelector('[name="time"]') as HTMLSelectElement).value = '9 pm';
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await page!.waitForFunction(() => document.querySelector('[name="time"]')?.getAttribute('aria-invalid') === 'true');
    expect((await said('time')).error).toContain('choose from: 12 noon, 1 pm, 5 pm, 6 pm, 7 pm.');
    // Given back again, now right: the problem goes.
    await page!.evaluate(() => {
      (document.querySelector('[name="time"]') as HTMLSelectElement).value = '6 pm';
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await page!.waitForFunction(() => document.querySelector('[name="time"]')?.getAttribute('aria-invalid') !== 'true');
    expect(await said('time')).toEqual(fine);
    expect(errors).toEqual([]);
  });

  it('sends nothing, connected, until the day and time agree; a time no rule names is offered on no day', async (ctx) => {
    if (!browser) return ctx.skip();
    await open('edited');
    await page!.fill('[name="date"]', '2027-01-23');
    await page!.fill('[name="guests"]', '2');
    await page!.fill('[name="name"]', 'Ada');
    // The rules hold the date and the question they name, whatever the other date and dropdown say.
    await page!.fill('[name="date"]', '2027-01-24');
    await page!.selectOption('[name="time"]', '9 pm');
    expect((await said('time')).invalid).toBe(true);
    await page!.fill('[name="backup"]', '2027-01-23');
    expect((await said('time')).invalid).toBe(true);
    expect(await said('backup')).toEqual(fine);
    expect(await said('callback')).toEqual(fine);
    await page!.fill('[name="date"]', '2027-01-23');
    await page!.fill('[name="email"]', 'ada@example.com');
    // Renamed after its rule was written: the rule still finds it by what it is sent as.
    await page!.selectOption('[name="time"]', 'Noon');
    expect(await said('time')).toEqual(fine);
    await page!.selectOption('[name="time"]', '10 pm');
    expect(await said('time')).toEqual({ invalid: true, error: 'We don’t take tables at that time on the day you chose. That day, choose from: Noon, 1 pm, 5 pm, 6 pm, 7 pm, 8 pm, 9 pm.' });
    // A Monday given back with no event, then sent from the keyboard: nothing goes, and the day has the focus.
    await page!.evaluate(() => ((document.querySelector('[name="date"]') as HTMLInputElement).value = '2027-01-18'));
    await page!.focus('[name="email"]');
    await page!.keyboard.press('Enter');
    await page!.waitForFunction(() => document.activeElement?.getAttribute('name') === 'date');
    expect((await said('date')).invalid).toBe(true);
    expect(sent).toEqual([]);
    await page!.fill('[name="date"]', '2027-01-23');
    await page!.selectOption('[name="time"]', '9 pm');
    expect(await said('time')).toEqual(fine);
    await page!.focus('[name="email"]');
    await page!.keyboard.press('Enter');
    await expect.poll(() => sent.length).toBe(1);
    expect(sent[0]).toContain('9 pm');
    expect(errors).toEqual([]);
  });

  it('says under the form when the rules name a question it lacks, and holds nothing back', async (ctx) => {
    if (!browser) return ctx.skip();
    await open('broken');
    expect(await page!.locator('.so-form__status--setup').allTextContents()).toContainEqual(expect.stringContaining('The weekly times name a date or a question this form doesn’t have'));
    await page!.fill('[name="date"]', '2027-01-18');
    await page!.selectOption('[name="time"]', '12 noon');
    expect(await said('date')).toEqual(fine);
    expect(await said('time')).toEqual(fine);
    expect(errors).toEqual([]);
  });
});
