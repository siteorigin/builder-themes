/**
 * Design-review captures: render a component's cases, or a starter site's pages, through the pinned Builder's real
 * generator and photograph them at phone, tablet and desktop widths. Writes PNGs and a measurements.json (horizontal
 * overflow, undersized touch targets, page height, line length by paragraph) to `.tmp/captures/<theme>/<subject>/`, or the folder `--out` names.
 *
 *   npm run capture -- --component hero.split --theme foundation   default + non-default options + fixtures
 *   npm run capture -- --component hero.split --theme foundation-alt   the switching fixture instead
 *   npm run capture -- --component hero.split --theme foundation-alt --site foundation
 *                                                                 one theme's component on another theme's site
 *   npm run capture -- --starter business --theme foundation      every page of a site kit (or blank, showcase)
 *   npm run capture -- --theme foundation --starter studio --shell --variation harbour   with the shell in a variation
 *   npm run capture -- ... --widths 360,1280                      other widths
 *   npm run capture -- ... --states                               also hover and focus of the first link, button or summary
 *   npm run capture -- ... --out .tmp/captures/run/native         into a new or empty folder (one theme only)
 *   npm run capture -- ... --review-out native                    below the global review's DESIGN_CAPTURE_DIR
 *
 * `--theme` names whose component, fixtures and sample pictures are captured (every non-development theme when left
 * out). `--site` names the theme whose tokens, base styles and fonts the page draws with, as when a site places another
 * installed theme's component; it is the same theme unless given, and goes with `--component` only. `--shell` renders a
 * starter's pages inside the site's layout, with its header and footer; `--variation <id>` applies one of the theme's
 * style variations to a site kit, and `--no-variation` the theme's own look where the kit chose a variation.
 * measurements.json is `{ sourceTheme, siteTheme, subject, shell, variation, widths, caseNames, notServed, cases }`: `variation`
 * is the look the pages were drawn in (the kit's own choice included), `notServed` the files the pages asked for that
 * the capture could not serve, and `cases` one entry per `<case>--<width>`, with any picture that failed to load in
 * `brokenImages` and every paragraph of three lines or more in `paragraphs`: its `role` and how it was known
 * (`roleFrom`, DESIGN.md §3.1), its content `width` in px, the characters on each line (`lineChars`), the median of every
 * line but the last (`medianFullLine`) and the `longestLine` (shared/text-measurement.ts). The measure is reviewed at
 * 1280 and 390 px: add 390 with `--widths 360,390,768,1280`. Widths under 600 px are photographed with touch emulated (a
 * coarse pointer, no hover), as a phone is.
 *
 * Fixtures can show the theme's sample pictures as `@media:<id>` (`@media:hero`, `@media:studio`, ...: the theme's
 * media/index.ts). Fixtures for a component live beside it, in
 * `themes/<theme>/components/<componentId>/fixtures.json`: `{ "<name>": { "props": {...}, "variants": {"<axis>":
 * "<option>"} } }`, with optional `overrides` (the placement's own styles by part, such as a background image on
 * `root`), `slots` (content for the component's slots) and `after` (sections placed after it on the page), each a list
 * of component placements or element nodes (see PageEntry in capture-project.ts). Each theme owns its components'
 * fixtures; the development fixture, which adopts Foundation's components, is captured with Foundation's.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Page } from 'playwright';
import { join, posix } from 'node:path';
import { registerPacks } from '@catalogue/index';
import type { StarterId } from '@catalogue/starters';
import { THEMES } from '../themes/index';
import { sampleFiles } from '../shared/media';
import { packOf } from '../shared/release';
import { TEXT_MEASUREMENT } from '../shared/text-measurement';
import { componentProject, defaultOut, explicitOut, renderCases, reviewOut, starterProject } from './capture-project';

const ORIGIN = 'http://capture.local';
const root = process.cwd();
const args = process.argv.slice(2);
// A flag's value: the next argument, which must be there and must not be another flag.
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`--${name} needs a value.`);
  return value;
};
const componentId = opt('component');
const starter = opt('starter') as StarterId | undefined;
const widths = (opt('widths') ?? '360,768,1280').split(',').map(Number);
if (!widths.length || widths.some((w) => !Number.isInteger(w) || w < 200 || w > 3840)) throw new Error(`--widths takes pixel widths between 200 and 3840, such as 360,768,1280.`);
// Phone widths are photographed with touch emulated, so `(pointer: coarse)` and `(hover: none)` rules apply as on a phone.
const TOUCH_UNDER = 600;
const withStates = args.includes('--states');
const siteId = opt('site');
const shell = args.includes('--shell');
const variation = args.includes('--no-variation') ? null : opt('variation');
const outArg = opt('out');
const reviewArg = opt('review-out');
if (outArg && reviewArg) throw new Error('Pass --out or --review-out, not both.');
const namedOut = reviewArg
  ? () => reviewOut(root, reviewArg, process.env.DESIGN_CAPTURE_DIR)
  : outArg ? () => explicitOut(root, outArg) : undefined;
if (!componentId === !starter) throw new Error('Pass exactly one of --component <componentId> or --starter <starterId>.');
if (siteId && !componentId) throw new Error('--site goes with --component: a starter is captured on its own theme.');
if ((shell || variation !== undefined) && !starter) throw new Error('--shell, --variation and --no-variation go with --starter.');
if (args.includes('--no-variation') && opt('variation')) throw new Error('Pass --variation <id> or --no-variation, not both.');
if (variation && starter === 'showcase') throw new Error('The showcase has no style variation: capture it in the theme’s own look.');
const themes = THEMES.filter((t) => (opt('theme') ? t.id === opt('theme') : !t.devOnly));
if (!themes.length) throw new Error(`No theme has the ID "${opt('theme')}".`);
if (siteId && !THEMES.some((t) => t.id === siteId)) throw new Error(`No theme has the ID "${siteId}" (--site).`);
if (namedOut && themes.length !== 1) throw new Error('A named capture folder takes one theme. Name it with --theme.');

const MEASURE = `(() => {
  const vw = document.documentElement.clientWidth;
  const overflow = Math.max(0, document.documentElement.scrollWidth - vw);
  const offenders = overflow ? [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > vw + 1).slice(0, 5).map((el) => el.className || el.tagName) : [];
  const small = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])')]
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
    .map(({ el, r }) => ({
      text: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40),
      width: Math.round(r.width),
      height: Math.round(r.height),
      // A link in running text, which DESIGN.md §3.8 exempts from the 44 px target.
      ...(el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, .so-rich') ? { prose: true } : {})
    }));
  const brokenImages = [...document.images].filter((img) => img.currentSrc && img.complete && !img.naturalWidth).map((img) => img.currentSrc.replace(location.origin, '')).slice(0, 10);
  // Every paragraph of three lines or more: its role, the characters on each line, the median full line and the longest.
  const paragraphs = (${TEXT_MEASUREMENT}).paragraphs();
  return { overflow, offenders, small, height: document.documentElement.scrollHeight, paragraphs, ...(brokenImages.length ? { brokenImages } : {}) };
})()`;

// Every theme's release, built once: a component of one theme may be captured on another's site.
const packs = new Map(THEMES.map((t) => [t.id, packOf(t, root)]));
registerPacks(THEMES.map((t) => packs.get(t.id)!.pack));

const { chromium } = await import('playwright');
const browser = await chromium.launch();
try {
  for (const theme of themes) {
    const { pack } = packs.get(theme.id)!;
    const site = siteId ?? theme.id;
    if (variation && !(pack.styleVariations ?? []).some((v) => v.id === variation))
      throw new Error(`${theme.name} has no style variation "${variation}" (it has ${(pack.styleVariations ?? []).map((v) => v.id).join(', ') || 'none'}).`);
    const subject = componentId ?? [`starter-${starter}`, ...(shell ? ['shell'] : []), ...(variation ? [variation] : variation === null ? ['unvaried'] : [])].join('+');
    // The folder is settled, and refused, before anything is rendered.
    const out = namedOut ? namedOut() : defaultOut(root, { source: theme.id, site, subject });
    const project = componentId ? componentProject(root, pack, site, componentId) : starterProject(theme.id, starter!, variation);
    const { state, cases } = project;
    // The look the pages are drawn in: the one asked for, or the kit's own choice.
    const look = variation === null ? null : (variation ?? pack.siteKits?.find((k) => k.id === starter)?.variation ?? null);
    const rendered = await renderCases(project, { shell });
    try {
      // Checked again just before clearing: a folder on the way may have been swapped for a link while the pages bundled.
      // A named folder is checked again too, for the same reason.
      if (namedOut) namedOut();
      else rmSync(defaultOut(root, { source: theme.id, site, subject }), { recursive: true, force: true });
      mkdirSync(out, { recursive: true });
      // The site's fonts; the source theme's sample pictures, whose records name the release's WebP copies and whose
      // source photos stand in for them.
      const fonts = new Map([...packs.get(site)!.files].filter(([rel]) => rel.startsWith('fonts/')).map(([rel, abs]) => [rel.slice('fonts/'.length), readFileSync(abs)]));
      const images = sampleFiles(pack.id, theme.media);
      const measurements: Record<string, Record<string, unknown>> = {};
      let current = '';
      const missing = new Set<string>();
      const serve = (page: Page) => page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        // Anything from elsewhere is not part of the capture: refused, and recorded so the gate says what went missing.
      if (url.origin !== ORIGIN) {
        missing.add(url.href);
        return route.abort();
      }
        if (url.pathname === '/page.html') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: current });
        const font = url.pathname.startsWith('/fonts/') ? fonts.get(url.pathname.slice('/fonts/'.length)) : undefined;
        if (font) return route.fulfill({ contentType: 'font/woff2', body: font });
        // Sample pictures: served by file name, whatever folder the generated site puts them in.
        const image = images.get(posix.basename(url.pathname));
        if (image) return route.fulfill({ path: image });
        // The layout's site icons and manifest are not part of what is reviewed.
        if (!/^\/(favicon|apple-touch-icon|manifest)/.test(url.pathname)) missing.add(url.pathname);
        return route.abort();
      });
      const options = { deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' } as const;
      const mouse = await browser.newPage(options);
      const touch = await browser.newPage({ ...options, hasTouch: true });
      await serve(mouse);
      await serve(touch);
      for (const [i, c] of cases.entries()) {
        current = rendered.html(i);
        for (const w of widths) {
          const page = w < TOUCH_UNDER ? touch : mouse;
          await page.setViewportSize({ width: w, height: 900 });
          await page.goto(`${ORIGIN}/page.html`, { waitUntil: 'load' });
          await page.evaluate('document.fonts.ready.then(() => undefined)');
          // A full-page photograph includes what is below the fold: lazy images there must load, and be decoded (they are
          // `decoding="async"`, so a loaded one can still paint as an empty frame), before the shot. A broken one is skipped.
          await page.evaluate(`Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => null); }))`);
          await page.screenshot({ path: join(out, `${c.name}--${w}.png`), fullPage: true });
          measurements[`${c.name}--${w}`] = await page.evaluate(MEASURE);
          if (withStates) {
            const target = page.locator('#main a[href]:visible, #main button:visible, #main summary:visible').first();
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
      await mouse.close();
      await touch.close();
      const file = {
        sourceTheme: theme.id,
        siteTheme: site,
        subject: componentId ? { component: componentId } : { starter, routes: Object.fromEntries(cases.map((c) => [c.name, state.pages[c.pageId].route])) },
        shell,
        variation: look,
        widths,
        caseNames: cases.map((c) => c.name),
        notServed: [...missing],
        cases: measurements
      };
      writeFileSync(join(out, 'measurements.json'), JSON.stringify(file, null, 2) + '\n');
      const problems = Object.entries(measurements as Record<string, { overflow: number; small: Array<{ prose?: boolean }>; brokenImages?: string[] }>).filter(
        ([k, m]) => m.overflow > 0 || m.brokenImages?.length || (Number(k.split('--').pop()) < TOUCH_UNDER && m.small.some((s) => !s.prose))
      );
      const label = site === theme.id ? theme.id : `${theme.id} on ${site}`;
      console.log(`${label}: ${cases.length} case${cases.length === 1 ? '' : 's'} × ${widths.length} widths → ${out}${problems.length ? ` (${problems.length} with overflow, small targets or broken pictures; see measurements.json)` : ''}${missing.size ? ` · not served: ${[...missing].slice(0, 5).join(', ')}` : ''}`);
    } finally {
      rendered.dispose();
    }
  }
} finally {
  await browser.close();
}
