/**
 * Every theme's every component is Svelte 5 that compiles, for the server and the browser. The release build skips
 * the compiler unless it draws thumbnails, so without this a component with a syntax error would build into a release
 * that only fails on a site; here the failure names the theme and the component.
 *
 * Its styles also go through the exported site's production CSS step, which neither a preview nor generating the
 * files reaches (#230): the site template's Vite minifies each stylesheet with Lightning CSS, and SvelteKit then reads
 * every stylesheet small enough to inline back with Svelte's CSS parser (`fix_css_urls`), so CSS the minifier writes
 * and that parser cannot read stops the site's build.
 */
import { describe, expect, it } from 'vitest';
import { compile, parseCss } from 'svelte/compiler';
import { transform, type Targets } from 'lightningcss';
import { THEMES } from '@themes/index';

const cases = THEMES.flatMap((t) => t.components.map((def) => [t.id, def.componentId, def] as const));

/**
 * The browsers Vite 8 builds CSS for by default (`build.cssTarget`, "baseline-widely-available": Chrome and Edge 111,
 * Firefox 114, Safari 16.4), as Lightning CSS reads them: major << 16 | minor << 8.
 */
const version = (major: number, minor = 0) => (major << 16) | (minor << 8);
const VITE_CSS_TARGETS: Targets = { chrome: version(111), edge: version(111), firefox: version(114), safari: version(16, 4), ios_saf: version(16, 4) };

/**
 * Stylesheets as the exported site's build writes them: minified as the site template's Vite config asks, with Svelte's
 * CSS parser reading the result back as SvelteKit does. A rule the minifier cannot read it leaves out with a warning
 * (errorRecovery), so the site would lose it: that fails too. Lightning CSS can also merge declarations across sheets
 * it is given together, as it is a page's bundled chunk, so a whole theme's sheets are checked as one as well.
 */
function checkProductionCss(css: string, filename: string): void {
  const out = transform({ filename, code: Buffer.from(css), minify: true, errorRecovery: true, targets: VITE_CSS_TARGETS });
  expect(out.warnings.map((w) => `${w.message} at ${w.loc.line}:${w.loc.column}`), 'rules the minifier leaves out').toEqual([]);
  const minified = out.code.toString();
  try {
    parseCss(minified);
  } catch (e) {
    const at = (e as { start?: { character?: number } }).start?.character ?? 0;
    throw new Error(`${(e as { code?: string }).code}: ${(e as Error).message.split('\n')[0]} in the exported site's CSS: …${minified.slice(Math.max(0, at - 120), at + 80)}…`);
  }
}

/** Each component's client compile, made once for both checks below. */
const compiled = new Map<string, ReturnType<typeof compile>>();
const clientCompile = (themeId: string, componentId: string, source: string) => {
  const key = `${themeId}/${componentId}`;
  if (!compiled.has(key)) compiled.set(key, compile(source, { filename: `${componentId}.svelte`, generate: 'client', runes: true, dev: false, css: 'external' }));
  return compiled.get(key)!;
};

describe('components compile', () => {
  it.each(cases)('%s %s', (themeId, componentId, def) => {
    // A compile error is thrown with its message and location, under the case's theme and component.
    expect(compile(def.source!, { filename: `${componentId}.svelte`, generate: 'server', runes: true, dev: false }).js.code).toBeTruthy();
    const out = clientCompile(themeId, componentId, def.source!);
    expect(out.js.code).toBeTruthy();
    // A selector Svelte finds no element for inside :has() or :is() comes out as a comment, which the minifier drops,
    // leaving an empty argument; a shorthand the minifier cannot write comes out with no value. Either fails here with
    // the parser's code and the minified CSS around it.
    if (out.css) checkProductionCss(out.css.code, `${componentId}.css`);
  });
});

describe("a theme's component styles bundled together", () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s', (themeId, theme) => {
    const sheets = theme.components.map((def) => clientCompile(themeId, def.componentId, def.source!).css?.code ?? '');
    checkProductionCss(sheets.join('\n'), `${themeId}.css`);
  });
});
