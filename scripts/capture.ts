/**
 * Design-review captures: render a component's cases, or a starter site's pages, through the pinned Builder's real
 * generator and photograph them at phone, tablet and desktop widths. Writes PNGs and a measurements.json (horizontal
 * overflow, undersized touch targets, page height) to `.tmp/captures/<theme>/<subject>/`.
 *
 *   npm run capture -- --component hero.split                     Foundation: default + each variant option + fixtures
 *   npm run capture -- --component hero.split --theme foundation-alt   the switching fixture instead
 *   npm run capture -- --starter business --theme foundation      every page of a starter site
 *   npm run capture -- ... --widths 360,1280                      other widths
 *   npm run capture -- ... --states                               also hover and focus of the first link or button
 *
 * Fixtures can use the Builder's sample photos by asset ID (`a_hero`, `a_studio`, ...: STARTER_ASSETS in
 * builder/src/catalogue/starters.ts). Fixtures for a component live beside it, in
 * `themes/<theme>/components/<componentId>/fixtures.json`: `{ "<name>": { "props": {...}, "variants": {"<axis>":
 * "<option>"} } }`, with optional `overrides` (the placement's own styles by part, such as a background image on
 * `root`), `slots` (content for the component's slots) and `after` (sections placed after it on the page), each a list
 * of component placements or element nodes (see PageEntry). Each theme owns its components' fixtures; the development
 * fixture, which adopts Foundation's components, is captured with Foundation's.
 *
 * The page bundling mirrors `bundlePages` in the Builder's scripts/packs/previews.ts, which is not exported.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { compile } from 'svelte/compiler';
import { build, type Rolldown } from 'vite';
import type { GraphNode, ProjectState, ResponsiveStyles } from '@shared/types';
import { registerPacks } from '@catalogue/index';
import { createStarterState, STARTER_ASSETS, type StarterId } from '@catalogue/starters';
import { installComponent, makeInstance } from '@engine/install';
import { STYLES_DIR, generateProject, pageFile } from '@generator/index';
import { buildPack } from '@builder/main/packs/build';
import { THEMES } from '../themes/index';
import { loadFixtures as fixturesOf } from '../shared/fixtures';

const ORIGIN = 'http://capture.local';
const GEN = '\0gen:';
const root = process.cwd();
const args = process.argv.slice(2);
const opt = (name: string) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);
const componentId = opt('component');
const starter = opt('starter') as StarterId | undefined;
const widths = (opt('widths') ?? '360,768,1280').split(',').map(Number);
const withStates = args.includes('--states');
if (!componentId === !starter) throw new Error('Pass exactly one of --component <componentId> or --starter <starterId>.');
const themes = THEMES.filter((t) => (opt('theme') ? t.id === opt('theme') : !t.devOnly));
if (!themes.length) throw new Error(`No theme has the ID "${opt('theme')}".`);

/**
 * Content for a slot, or a section placed beside the one under review: a placement of another component, or an element
 * node as a page holds it (`{ "kind": "text", "tag": "h2", "text": "...", "styles": {...} }`), whose `children` are more
 * of the same. IDs are given here.
 */
type PageEntry = { component: string; props?: Record<string, unknown>; variants?: Record<string, string>; overrides?: Record<string, ResponsiveStyles>; slots?: Record<string, PageEntry[]> } | ({ kind: string; children?: PageEntry[] } & Record<string, unknown>);
interface Fixture {
  props?: Record<string, unknown>;
  variants?: Record<string, string>;
  /** The placement's own styles, by part ID, as an author sets them in the inspector (a background image on `root`). */
  overrides?: Record<string, ResponsiveStyles>;
  /** Content for the component's slots, by slot name. */
  slots?: Record<string, PageEntry[]>;
  /** Sections placed after the component on the same page, such as a neighbour on the same tone. */
  after?: PageEntry[];
  /** The page's language, such as `ar` or `ja`; right-to-left languages also set `dir="rtl"`. */
  lang?: string;
}
interface Case {
  name: string;
  pageId: string;
  lang?: string;
}
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'yi']);


/** A project holding one page per case: the component's defaults, each variant option, then each fixture. */
async function componentProject(themeId: string, id: string): Promise<{ state: ProjectState; cases: Case[] }> {
  const state = createStarterState('blank', 'Studio', false, themeId);
  state.site.themeId = themeId;
  // Fixtures can show the sample photos by their asset IDs (a_hero, a_studio, a_kitchen, ...: see STARTER_ASSETS).
  await addStarterAssets(state);
  const template = state.pages[state.site.homePageId];
  const def = state.components[installComponent(state, id)];
  const runs: Array<[string, Fixture]> = [['default', {}]];
  for (const [axis, a] of Object.entries(def.variantAxes ?? {}))
    for (const option of Object.keys(a.options)) if (option !== a.default) runs.push([`${axis}-${option}`, { variants: { [axis]: option } }]);
  const authored = THEMES.find((t) => t.id === themeId)?.components.find((c) => c.componentId === id);
  runs.push(...Object.entries(authored ? fixturesOf<Fixture>(root, themeId, authored) : {}));
  const cases: Case[] = [];
  for (const [name, f] of runs) {
    const pageId = `pg_capture${cases.length}`;
    const nodes: Record<string, GraphNode> = {};
    let n = 0;
    // Each entry's node, with its children and slot content, into `nodes`; returns its ID.
    const add = (entry: PageEntry): string => {
      const id = `n_fx${cases.length}x${n++}`;
      if ('component' in entry && typeof entry.component === 'string') {
        const placed = entry as { component: string; props?: Record<string, unknown>; variants?: Record<string, string>; overrides?: Record<string, ResponsiveStyles>; slots?: Record<string, PageEntry[]> };
        const child = makeInstance(state.components[installComponent(state, placed.component)], placed.props ?? {}, placed.variants);
        nodes[id] = { ...child, id, ...(placed.overrides ? { overrides: placed.overrides } : {}), ...(placed.slots ? { slots: Object.fromEntries(Object.entries(placed.slots).map(([k, v]) => [k, v.map(add)])) } : {}) };
      } else {
        const { children, ...rest } = entry as { children?: PageEntry[] } & Record<string, unknown>;
        nodes[id] = { ...rest, id, ...(children ? { children: children.map(add) } : {}) } as unknown as GraphNode;
      }
      return id;
    };
    const node = makeInstance(def, f.props ?? {}, f.variants);
    if (f.overrides) node.overrides = f.overrides;
    if (f.slots) node.slots = Object.fromEntries(Object.entries(f.slots).map(([k, v]) => [k, v.map(add)]));
    nodes[node.id] = node;
    const rootIds = [node.id, ...(f.after ?? []).map(add)];
    state.pages[pageId] = { ...structuredClone(template), id: pageId, title: def.name, route: `/capture-${cases.length}/`, rootIds, nodes };
    state.site.pageOrder.push(pageId);
    cases.push({ name, pageId, lang: f.lang });
  }
  return { state, cases };
}

const STARTER_ASSET_DIR = join(root, 'builder', 'resources', 'starter-assets');

/** The sample photos as the app records them when it creates a project (originals only, no responsive copies). */
async function addStarterAssets(state: ProjectState): Promise<void> {
  for (const a of STARTER_ASSETS) {
    const abs = join(STARTER_ASSET_DIR, a.source);
    if (!existsSync(abs)) continue;
    const { width, height } = await sharp(abs).metadata();
    state.assets.assets[a.id] = { id: a.id, name: a.name, file: `static/images/${a.source}`, mime: 'image/jpeg', bytes: readFileSync(abs).length, width, height, hash: a.id, kind: 'image', createdAt: '2026-01-01T00:00:00.000Z' };
  }
}

async function starterProject(themeId: string, id: StarterId): Promise<{ state: ProjectState; cases: Case[] }> {
  const state = createStarterState(id, 'Studio', true, themeId);
  await addStarterAssets(state);
  return { state, cases: state.site.pageOrder.map((pageId) => ({ name: state.pages[pageId].route.replace(/^\/|\/$/g, '') || 'home', pageId })) };
}

interface Rendered {
  render: (component: unknown, options: { props: Record<string, unknown> }) => { body: string; head: string };
  pages: unknown[];
}

async function bundlePages(files: Map<string, string>, pages: string[]): Promise<{ module: Rendered; dir: string }> {
  const entry = ["export { render } from 'svelte/server';", ...pages.map((p, i) => `import P${i} from ${JSON.stringify(GEN + p)};`), `export const pages = [${pages.map((_, i) => `P${i}`).join(', ')}];`].join('\n');
  const out = (await build({
    configFile: false,
    logLevel: 'silent',
    ssr: { noExternal: true },
    plugins: [
      {
        name: 'generated-site',
        enforce: 'pre',
        resolveId(id, importer) {
          if (id === '\0entry' || id.startsWith(GEN)) return id;
          if (id === '$app/paths' || id === '$app/state' || id === '$app/navigation') return `\0${id}`;
          if (importer?.startsWith(GEN) && id.startsWith('.')) {
            const path = posix.join(posix.dirname(importer.slice(GEN.length)), id);
            if (files.has(path)) return GEN + path;
          }
          return null;
        },
        load(id) {
          if (id === '\0entry') return entry;
          if (id === '\0$app/paths') return "export const resolve = (p) => p; export const asset = (p) => '/' + p; export const base = '';";
          if (id === '\0$app/state') return "export const page = { route: { id: '/' }, url: new URL('https://site.test/') };";
          if (id === '\0$app/navigation') return 'export const afterNavigate = () => {}; export const beforeNavigate = () => {};';
          if (!id.startsWith(GEN)) return null;
          const path = id.slice(GEN.length);
          const source = files.get(path)!;
          const code = path.endsWith('.svelte') ? compile(source, { filename: path, generate: 'server', runes: true, css: 'injected' }).js.code : source;
          return { code, moduleType: 'js' };
        }
      }
    ],
    build: { write: false, ssr: true, minify: false, rolldownOptions: { input: '\0entry', output: { format: 'esm', codeSplitting: false } } }
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  const chunk = (Array.isArray(out) ? out[0] : out).output.find((o) => o.type === 'chunk');
  if (!chunk || chunk.type !== 'chunk') throw new Error('The capture pages did not bundle.');
  const dir = mkdtempSync(join(tmpdir(), 'so-capture-'));
  writeFileSync(join(dir, 'pages.mjs'), chunk.code);
  return { module: (await import(pathToFileURL(join(dir, 'pages.mjs')).href)) as Rendered, dir };
}

const MEASURE = `(() => {
  const vw = document.documentElement.clientWidth;
  const overflow = Math.max(0, document.documentElement.scrollWidth - vw);
  const offenders = overflow ? [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > vw + 1).slice(0, 5).map((el) => el.className || el.tagName) : [];
  const small = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])')]
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
    .map(({ el, r }) => ({ text: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40), width: Math.round(r.width), height: Math.round(r.height) }));
  return { overflow, offenders, small, height: document.documentElement.scrollHeight };
})()`;

const { chromium } = await import('playwright');
const browser = await chromium.launch();
try {
  for (const theme of themes) {
    const { pack, files } = buildPack(theme, root);
    registerPacks(THEMES.map((t) => (t.id === pack.id ? pack : buildPack(t, root).pack)));
    const { state, cases } = componentId ? await componentProject(theme.id, componentId) : await starterProject(theme.id, starter!);
    const generated = generateProject(state);
    const css = ['tokens.css', 'theme.css', 'components.css', 'site.css'].map((f) => generated.get(`${STYLES_DIR}/${f}`) ?? '').join('\n');
    const { module, dir } = await bundlePages(generated, cases.map((c) => pageFile(state.pages[c.pageId])));
    const fonts = new Map([...files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), readFileSync(abs)]));
    const images = new Map(existsSync(STARTER_ASSET_DIR) ? readdirSync(STARTER_ASSET_DIR).map((f) => [f, join(STARTER_ASSET_DIR, f)] as const) : []);
    const out = join(root, '.tmp', 'captures', theme.id, (componentId ?? `starter-${starter}`).replace(/[^a-z0-9.-]/gi, '-'));
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    const measurements: Record<string, unknown> = {};
    const page = await browser.newPage({ deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' });
    let current = '';
    const missing = new Set<string>();
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== ORIGIN) return route.abort();
      if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
      const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
      if (font) return route.fulfill({ contentType: 'font/woff2', body: font });
      // Sample photos: served by file name, whatever folder the generated site puts them in.
      const image = images.get(posix.basename(url.pathname));
      if (image) return route.fulfill({ path: image });
      missing.add(url.pathname);
      return route.abort();
    });
    for (const [i, c] of cases.entries()) {
      const { body, head } = module.render(module.pages[i], { props: {} });
      const lang = c.lang ?? 'en';
      const dir = RTL.has(lang.split('-')[0]) ? ' dir="rtl"' : '';
      current = `<!doctype html><html lang="${lang}"${dir} class="so-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>${head}</head><body><main id="main">${body}</main></body></html>`;
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
        await page.evaluate('document.fonts.ready.then(() => undefined)');
        // A full-page photograph includes what is below the fold: lazy images there must load first.
        await page.evaluate(`Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }); }))`);
        await page.screenshot({ path: join(out, `${c.name}--${w}.png`), fullPage: true });
        measurements[`${c.name}--${w}`] = await page.evaluate(MEASURE);
        if (withStates) {
          const target = page.locator('#main a[href]:visible, #main button:visible').first();
          if (await target.count()) {
            await target.hover();
            await page.screenshot({ path: join(out, `${c.name}--${w}--hover.png`), fullPage: true });
            await page.mouse.move(0, 0);
            await target.focus();
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            await page.screenshot({ path: join(out, `${c.name}--${w}--focus.png`), fullPage: true });
          }
        }
      }
    }
    await page.close();
    rmSync(dir, { recursive: true, force: true });
    writeFileSync(join(out, 'measurements.json'), JSON.stringify(measurements, null, 2) + '\n');
    const problems = Object.entries(measurements as Record<string, { overflow: number; small: unknown[] }>).filter(([k, m]) => m.overflow > 0 || (k.endsWith('--360') && m.small.length));
    console.log(`${theme.id}: ${cases.length} case${cases.length === 1 ? '' : 's'} × ${widths.length} widths → ${out}${problems.length ? ` (${problems.length} with overflow or small targets; see measurements.json)` : ''}${missing.size ? ` · not served: ${[...missing].slice(0, 5).join(', ')}` : ''}`);
  }
} finally {
  await browser.close();
}
