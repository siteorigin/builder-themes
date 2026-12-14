/**
 * Solway's header before its script runs (siteorigin/builder-themes#211): server-rendered as the review captures and
 * the catalogue's kit pictures draw it, every site kit's header and every fixture of the component holds one line at
 * the widest row. Its links sit on one line, or the number drops to its icon, or the links fold into the menu; no link
 * takes a second line and nothing spills past the row. A header whose words fit with room to spare is not folded.
 */
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright';
import { listThemes, registerPacks } from '@catalogue/index';
import type { StarterId } from '@catalogue/starters';
import { THEMES } from '@themes/index';
import { sampleFiles } from '../shared/media';
import { packOf } from '../shared/release';
import { componentProject, renderCases, starterProject, type CaptureProject } from '../scripts/capture-project';

const root = process.cwd();
const ORIGIN = 'http://solway-header.local';
const previous = listThemes();
const packs = new Map(THEMES.map((t) => [t.id, packOf(t, root)]));
const solway = packs.get('solway')!;
const theme = THEMES.find((t) => t.id === 'solway')!;
const fonts = new Map([...solway.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), readFileSync(abs)]));
const images = sampleFiles(solway.pack.id, theme.media);
const kits = (solway.pack.siteKits ?? []).map((k) => k.id);
// A fixture that restyles the row (its width, its gaps) is left to the script's measurement: the estimate reads the
// header's words, not an author's styles.
const fixtures = JSON.parse(readFileSync('themes/solway/components/shell.header/fixtures.json', 'utf8')) as Record<string, { overrides?: unknown }>;
const restyled = new Set(Object.entries(fixtures).filter(([, f]) => f.overrides).map(([name]) => name));

let browser: Browser | undefined;
let page: Page | undefined;
let current = '';

beforeAll(async () => {
  registerPacks(THEMES.map((t) => packs.get(t.id)!.pack));
  const { chromium } = await import('playwright');
  try {
    browser = await chromium.launch();
  } catch (err) {
    // PR CI runs without `npx playwright install chromium`: the browser tests are skipped there.
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return;
  }
  page = await browser.newPage({ deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) return route.abort();
    if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
    const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
    if (font) return route.fulfill({ contentType: 'font/woff2', body: font });
    const image = images.get(posix.basename(url.pathname));
    if (image) return route.fulfill({ path: image });
    return route.abort();
  });
});

afterAll(async () => {
  await browser?.close();
  registerPacks(previous);
});

interface Row {
  arrangement: string;
  compact: boolean;
  phoneIcon: boolean;
  /** List items whose top is at or below the first item's foot: links on a second line. */
  wrapped: string[];
  /** How far the row, the navigation or a link reaches past the room it has, in pixels. */
  spill: number;
  /** In the folded bar: whether the menu button shows and the links are put away. */
  folded: boolean;
  /** How many links the navigation holds. */
  links: number;
  /** Shown parts of the row (the brand aside) whose top is at or below the brand's foot: on a second line. */
  below: string[];
  /** The width the row's content takes laid out unfolded on one line, with the number's words and with its icon. */
  words: number;
  icon: number;
  /** The width the row has for its content. */
  room: number;
}

/** Each header on the page, as it is drawn before the script runs, and what it would take laid out on one line. */
const readHeaders = () =>
  page!.evaluate(() => {
    const box = (el: Element) => el.getBoundingClientRect();
    const shown = (el: Element | null) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    return [...document.querySelectorAll<HTMLElement>('header.so-header')].map((h) => {
      const row = h.querySelector<HTMLElement>(':scope > .so-header__inner')!;
      const nav = row.querySelector<HTMLElement>('.so-header__nav');
      const list = nav?.querySelector<HTMLElement>('.so-header__list') ?? null;
      const items = [...(list?.children ?? [])];
      const compact = h.classList.contains('so-header--compact');
      const style = getComputedStyle(row);
      const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const room = row.clientWidth - padding;
      const first = items[0] ? box(items[0]) : null;
      const wrapped = !compact && first && shown(nav) ? items.filter((i) => box(i).top >= first.bottom - 1).map((i) => i.textContent!.trim()) : [];
      let spill = Math.max(0, row.scrollWidth - row.clientWidth);
      if (!compact && nav && shown(nav)) {
        // The links' room: the navigation's box, and before it as far as the list's own negative margin reaches (links-below).
        const start = box(nav).left + Math.min(0, parseFloat(getComputedStyle(list!).marginLeft));
        const end = box(nav).right;
        spill = Math.max(spill, nav.scrollWidth - nav.clientWidth, ...items.map((i) => Math.max(start - box(i).left, box(i).right - end)));
      }
      const folded = shown(row.querySelector('.so-header__toggle')) && !!nav && !shown(nav);
      // Everything shown in the row sits beside the brand, but the links on a ruled row of their own (links-below).
      const brand = box(row.querySelector('.so-header__brand')!);
      const ownRow = h.classList.contains('so-header--links-below') && !compact;
      const below = [...row.children].filter((el) => shown(el) && !el.matches('.so-header__brand') && !(ownRow && el === nav) && box(el).top >= brand.bottom - 1).map((el) => el.className);
      if (ownRow && nav && box(nav).top < brand.bottom - 1) below.push('the links are not on a row of their own');
      // The row unfolded and on one line, as wide as its contents: what it needs.
      const classes = h.className;
      const natural = (icon: boolean) => {
        h.classList.remove('so-header--compact', 'so-header--phone-icon');
        if (icon) h.classList.add('so-header--phone-icon');
        row.style.width = 'max-content';
        row.style.maxWidth = 'none';
        if (list) list.style.flexWrap = 'nowrap';
        const width = box(row).width - padding;
        row.style.width = '';
        row.style.maxWidth = '';
        if (list) list.style.flexWrap = '';
        h.className = classes;
        return Math.round(width);
      };
      const arrangement = [...h.classList].find((c) => c.startsWith('so-header--links-'))?.slice('so-header--links-'.length) ?? 'start';
      return { arrangement, compact, phoneIcon: h.classList.contains('so-header--phone-icon'), wrapped, spill: Math.round(spill), folded, links: items.length, below, words: natural(false), icon: natural(true), room: Math.round(room) };
    });
  }) as Promise<Row[]>;

/** Draws each case of the project at each width and reads its headers. */
async function headers(project: CaptureProject, widths: number[], names?: string[], shell = true) {
  const picked = names ? project.cases.filter((c) => names.includes(c.name)) : project.cases;
  const rendered = await renderCases({ state: project.state, cases: picked }, { shell });
  const out: Array<{ name: string; width: number; rows: Row[] }> = [];
  try {
    for (const width of widths) {
      await page!.setViewportSize({ width, height: 900 });
      for (const [i, c] of picked.entries()) {
        current = rendered.html(i);
        await page!.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
        await page!.evaluate('document.fonts.ready.then(() => undefined)');
        out.push({ name: c.name, width, rows: await readHeaders() });
      }
    }
  } finally {
    rendered.dispose();
  }
  return out;
}

/** One line: folded into the menu, or every link on the first line with nothing spilling. */
function expectOneLine(where: string, row: Row) {
  expect(row.below, `${where}: parts of the row on a second line`).toEqual([]);
  if (row.compact) {
    expect(row.links, `${where}: the folded header has links to fold`).toBeGreaterThan(0);
    expect(row.folded, `${where}: the folded header shows its menu button and puts its links away`).toBe(true);
    expect(row.spill, `${where}: the folded bar spills`).toBeLessThanOrEqual(1);
    return;
  }
  expect(row.wrapped, `${where}: links on a second line`).toEqual([]);
  expect(row.spill, `${where}: the row spills`).toBeLessThanOrEqual(1);
}

/** A header whose words fit with room to spare keeps its links in the row, and its number's words. */
function expectNotFoldedNeedlessly(where: string, row: Row) {
  if (row.arrangement === 'below') return;
  if (row.words <= row.room - 40) expect({ compact: row.compact, phoneIcon: row.phoneIcon }, `${where}: needs ${row.words} of ${row.room}px`).toEqual({ compact: false, phoneIcon: false });
  else if (row.icon <= row.room - 40) expect(row.compact, `${where}: needs ${row.icon} of ${row.room}px with the icon`).toBe(false);
}

describe('Solway’s header before its script runs', () => {
  it('every site kit’s header holds one line at the widest row', async (ctx) => {
    if (!page) return ctx.skip();
    for (const kit of kits) {
      const project = starterProject('solway', kit as StarterId);
      const [{ rows }] = await headers(project, [1280], ['home']);
      expect(rows.length, `${kit}: one header`).toBe(1);
      expectOneLine(`${kit} at 1280`, rows[0]);
      expectNotFoldedNeedlessly(`${kit} at 1280`, rows[0]);
    }
  });

  it('the Physiotherapist kit’s header holds one line at laptop widths', async (ctx) => {
    if (!page) return ctx.skip();
    const project = starterProject('solway', 'solway-physiotherapist' as StarterId);
    for (const { width, rows } of await headers(project, [1024, 1100, 1200, 1280, 1440], ['home'])) {
      expect(rows.length, `at ${width}: one header`).toBe(1);
      expectOneLine(`solway-physiotherapist at ${width}`, rows[0]);
    }
  });

  it('every fixture of the header holds one line at the widest row', async (ctx) => {
    if (!page) return ctx.skip();
    const project = componentProject(root, solway.pack, 'solway', 'shell.header');
    const names = project.cases.map((c) => c.name).filter((name) => !restyled.has(name));
    expect(names).toEqual(expect.arrayContaining(['many-links', 'many-links-below']));
    for (const { name, rows } of await headers(project, [1280], names, false)) {
      expect(rows.length, `fixture ${name}: one header`).toBe(1);
      expectOneLine(`fixture ${name} at 1280`, rows[0]);
      expectNotFoldedNeedlessly(`fixture ${name} at 1280`, rows[0]);
    }
  });
});
