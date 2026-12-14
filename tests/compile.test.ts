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

/** A component's stylesheet as the exported site's build writes it: minified as the site template's Vite config asks. */
function productionCss(css: string, filename: string): string {
  return transform({ filename, code: Buffer.from(css), minify: true, errorRecovery: true, targets: VITE_CSS_TARGETS }).code.toString();
}

describe('components compile', () => {
  it.each(cases)('%s %s', (_theme, componentId, def) => {
    for (const generate of ['server', 'client'] as const) {
      // A compile error is thrown with its message and location, under the case's theme and component.
      const out = compile(def.source!, { filename: `${componentId}.svelte`, generate, runes: true, dev: false, css: 'external' });
      expect(out.js.code).toBeTruthy();
      if (generate !== 'client' || !out.css) continue;
      // A selector Svelte finds no element for inside :has() or :is() comes out as a comment, which the minifier drops,
      // leaving an empty argument; a shorthand the minifier cannot write comes out with no value. Either fails here
      // with the parser's code and the minified CSS around it.
      const css = productionCss(out.css.code, `${componentId}.css`);
      try {
        parseCss(css);
      } catch (e) {
        const at = (e as { start?: { character?: number } }).start?.character ?? 0;
        throw new Error(`${(e as { code?: string }).code}: ${(e as Error).message.split('\n')[0]} in the exported site's CSS: …${css.slice(Math.max(0, at - 160), at + 40)}…`);
      }
    }
  });
});
