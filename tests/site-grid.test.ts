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
      styleVariation({ id: 'airy', name: 'Airy', description: 'A wider gutter alone.', tokens: { 'grid.gutter': '40px' } }),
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

/** The themes whose tokens are Foundation's: Foundation, and its development fixture, which shares them. */
const FOUNDATIONS = THEMES.filter((t) => t.switchFamily === 'foundation').map((t) => t.id);

const site = (themeId: string) => createStarterState('blank', 'Grid Studio', false, themeId);

describe('the site grid', () => {
  it('is part of the theme contract, each token once', () => {
    for (const id of SITE_GRID_TOKEN_IDS) expect(CORE_TOKEN_IDS).toContain(id);
    expect(new Set(CORE_TOKEN_IDS).size).toBe(CORE_TOKEN_IDS.length);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))('%s defines the grid and writes it on the site root', (themeId, theme) => {
    const tokens = packs.get(themeId)!.tokens;
    const own = (id: string) => tokens.find((t) => t.id === id);
    expect(own('grid.columns')).toMatchObject({ group: 'container', value: theme.tokens.find((t) => t.id === 'grid.columns')!.value });
    expect(own('grid.gutter')).toMatchObject({ group: 'space', value: theme.tokens.find((t) => t.id === 'grid.gutter')!.value });
    const vars = rootVars(site(themeId));
    expect(vars.has('--so-grid-columns')).toBe(true);
    expect(vars.has('--so-grid-gutter')).toBe(true);
  });

  it.each(FOUNDATIONS)('%s exports a twelve-column grid whose gutter follows Large spacing, its page widths as they were', (themeId) => {
    const tokens = packs.get(themeId)!.tokens;
    expect(tokens.find((t) => t.id === 'grid.columns')).toMatchObject({ group: 'container', value: '12' });
    expect(tokens.find((t) => t.id === 'grid.gutter')).toMatchObject({ group: 'space', value: { token: 'space.lg' } });
    const vars = rootVars(site(themeId));
    expect(vars.get('--so-grid-columns')).toBe('12');
    expect(vars.get('--so-grid-gutter')).toBe('var(--so-space-lg)');
    expect(vars.get('--so-space-lg')).toBe('24px');
    expect(vars.get('--so-container-reading')).toBe('720px');
    expect(vars.get('--so-container-content')).toBe('1200px');
    expect(vars.get('--so-container-gutter')).toBe('clamp(1.25rem, 0.8rem + 2.4vw, 2.5rem)');
  });

  it('takes a style variation’s grid through the pack loader onto the site root', () => {
    expect(packs.get(GRID_FIXTURE)!.styleVariations!.find((v) => v.id === 'narrow')!.tokens).toEqual({ 'grid.columns': '2', 'grid.gutter': '0px' });
    const { state } = applyOperations(site(GRID_FIXTURE), [{ type: 'theme.applyVariation', variationId: 'narrow' }]);
    const vars = rootVars(state);
    expect(vars.get('--so-grid-columns')).toBe('2');
    expect(vars.get('--so-grid-gutter')).toBe('0px');
    expect(vars.get('--so-space-lg')).toBe('24px');
  });

  it('takes a variation that sets the gutter alone, keeping the count', () => {
    const { state } = applyOperations(site(GRID_FIXTURE), [{ type: 'theme.applyVariation', variationId: 'airy' }]);
    const vars = rootVars(state);
    expect(vars.get('--so-grid-gutter')).toBe('40px');
    expect(vars.get('--so-grid-columns')).toBe('12');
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

/**
 * Foundation's split and multi-column sections (siteorigin/builder#4894, #90) lay their columns on the site grid, so
 * their edges fall on the same lines as every other section's: the site's column count, a grid gutter between, and
 * each split's first column a share of that count rather than a track of its own.
 */
describe("Foundation's splits on the site grid", () => {
  const SPLITS = ['content.media', 'tabs.showcase', 'features.alternating', 'features.grid', 'layout.split'];
  const component = (id: string) => FOUNDATION_PACK.components.find((c) => c.componentId === id)!;
  const style = (id: string) => /<style>([\s\S]*)<\/style>/.exec(component(id).source ?? '')?.[1] ?? '';

  it.each(SPLITS)('%s splits on the site’s columns, a grid gutter apart', (id) => {
    const css = style(id);
    expect(css).toContain('grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));');
    expect(css).toContain('column-gap: var(--so-grid-gutter);');
    // Each split's line is its first column's share of the count, whole columns, never all of them.
    expect(css).toMatch(/max\(1, min\(var\(--so-grid-columns\) - 1, var\(--so-grid-columns\) \* (?:\d+|var\(--[\w-]+\)) \/ 12\)\) \+ 1\)/);
    // No proportions as tracks of their own, no twelve columns of its own, and no wider gap of the section's own.
    expect(css).not.toMatch(/minmax\(0, [\d.]+fr\) minmax\(0, [\d.]+fr\)/);
    expect(css).not.toMatch(/repeat\(12,/);
    expect(css).not.toMatch(/column-gap: var\(--so-space-3xl\)/);
  });

  it('lets a site owner size the columns of Content with image and Split layout', () => {
    const controls = (id: string, part: string) => component(id).parts?.[part]?.styleControls ?? [];
    for (const [id, part] of [['content.media', 'content'], ['content.media', 'frame'], ['layout.split', 'primary'], ['layout.split', 'secondary']])
      expect(controls(id, part), `${id} ${part}`).toEqual(expect.arrayContaining(['maxWidth', 'columnSpan']));
    expect(controls('content.media', 'media')).toContain('aspectRatio');
    expect(component('content.media').source).toContain("class={['media__content', so_o?.content]}");
  });
});
