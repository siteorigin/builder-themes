/**
 * The site grid (siteorigin/builder#4894): every theme defines its column count and the gutter between columns as
 * core tokens, a generated site writes them on its root beside the page widths and spacing sizes, and a style
 * variation that sets them changes what the site writes. Each theme is made into a release and loaded as the app loads
 * it, so a token or variation the release loses or the loader refuses fails here.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProjectState } from '@shared/types';
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { createPack } from '@catalogue/dsl';
import { styleVariation } from '@catalogue/content-dsl';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@engine/apply';
import { STYLES_DIR, generateProject } from '@generator/index';
import { FOUNDATION_PACK, THEMES } from '@themes/index';
import { CORE_TOKEN_IDS, SITE_GRID_TOKEN_IDS } from '../shared/core-contract';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const GRID_FIXTURE = 'grid-fixture';

/** Foundation under another ID, with variations that set the grid and the spacing it follows. */
function gridTheme(): AuthoredPack {
  const { components, pageLayouts: _l, patterns: _p, siteKits: _k, styleVariations: _v, collectionLayouts: _c, media: _m, defaults: _d, switchFamily: _f, ...meta } = FOUNDATION_PACK;
  const pack = createPack({
    ...meta,
    id: GRID_FIXTURE,
    name: 'Grid (test fixture)',
    description: 'Foundation with style variations that set the site grid.',
    devOnly: true,
    styleVariations: [
      styleVariation({ id: 'narrow', name: 'Narrow', description: 'Two columns, side by side.', tokens: { 'grid.columns': '2', 'grid.gutter': '0px' } }),
      styleVariation({ id: 'roomy', name: 'Roomy', description: 'Larger spacing.', tokens: { 'space.lg': '40px' } })
    ]
  });
  return pack.define(components.map((d) => pack.adopt(d)));
}

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-site-grid-'));
const packs = new Map<string, ThemePack>();
beforeAll(async () => {
  for (const authored of [...THEMES, gridTheme()]) packs.set(authored.id, await loadedRelease(authored, root));
  registerPacks([...packs.values()]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

/** The declarations a site's tokens.css writes on its root, by custom property. */
function rootVars(state: ProjectState): Map<string, string> {
  const css = generateProject(state).get(`${STYLES_DIR}/tokens.css`) ?? '';
  const block = /:root \{([^}]*)\}/.exec(css)?.[1] ?? '';
  return new Map([...block.matchAll(/^\s*(--[\w-]+):\s*(.*);$/gm)].map((m) => [m[1], m[2]]));
}

const site = (themeId: string) => createStarterState('blank', 'Grid Studio', false, themeId);

describe('the site grid', () => {
  it('is part of the theme contract, each token once', () => {
    for (const id of SITE_GRID_TOKEN_IDS) expect(CORE_TOKEN_IDS).toContain(id);
    expect(new Set(CORE_TOKEN_IDS).size).toBe(CORE_TOKEN_IDS.length);
  });

  it.each(THEMES.map((t) => [t.id] as const))('%s exports a twelve-column grid with a gutter that follows Large spacing', (themeId) => {
    const tokens = packs.get(themeId)!.tokens;
    expect(tokens.find((t) => t.id === 'grid.columns')).toMatchObject({ group: 'container', value: '12' });
    expect(tokens.find((t) => t.id === 'grid.gutter')).toMatchObject({ group: 'space', value: { token: 'space.lg' } });
  });

  it.each(THEMES.map((t) => [t.id] as const))('%s writes the grid on the site root, beside page widths it leaves as they were', (themeId) => {
    const vars = rootVars(site(themeId));
    expect(vars.get('--so-grid-columns')).toBe('12');
    expect(vars.get('--so-grid-gutter')).toBe('var(--so-space-lg)');
    expect(vars.get('--so-space-lg')).toBe('24px');
    const own = (id: string) => packs.get(themeId)!.tokens.find((t) => t.id === id)!.value;
    expect(vars.get('--so-container-reading')).toBe(own('container.reading'));
    expect(vars.get('--so-container-content')).toBe(own('container.content'));
    expect(vars.get('--so-container-gutter')).toBe(own('container.gutter'));
    expect(vars.get('--so-container-gutter')).not.toBe(vars.get('--so-grid-gutter'));
  });

  it('takes a style variation’s grid through the pack loader onto the site root', () => {
    expect(packs.get(GRID_FIXTURE)!.styleVariations!.find((v) => v.id === 'narrow')!.tokens).toEqual({ 'grid.columns': '2', 'grid.gutter': '0px' });
    const { state } = applyOperations(site(GRID_FIXTURE), [{ type: 'theme.applyVariation', variationId: 'narrow' }]);
    const vars = rootVars(state);
    expect(vars.get('--so-grid-columns')).toBe('2');
    expect(vars.get('--so-grid-gutter')).toBe('0px');
    expect(vars.get('--so-space-lg')).toBe('24px');
  });

  it('keeps the gutter on Large spacing when a variation changes the spacing alone', () => {
    const { state } = applyOperations(site(GRID_FIXTURE), [{ type: 'theme.applyVariation', variationId: 'roomy' }]);
    const vars = rootVars(state);
    expect(vars.get('--so-space-lg')).toBe('40px');
    expect(vars.get('--so-grid-gutter')).toBe('var(--so-space-lg)');
    expect(vars.get('--so-grid-columns')).toBe('12');
  });
});
