/**
 * Every theme's every component is Svelte 5 that compiles, for the server and the browser. The release build skips
 * the compiler unless it draws thumbnails, so without this a component with a syntax error would build into a release
 * that only fails on a site; here the failure names the theme and the component.
 */
import { describe, expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import { THEMES } from '@themes/index';

const cases = THEMES.flatMap((t) => t.components.map((def) => [t.id, def.componentId, def] as const));

describe('components compile', () => {
  it.each(cases)('%s %s', (_theme, componentId, def) => {
    for (const generate of ['server', 'client'] as const) {
      // A compile error is thrown with its message and location, under the case's theme and component.
      expect(compile(def.source!, { filename: `${componentId}.svelte`, generate, runes: true }).js.code).toBeTruthy();
    }
  });
});
