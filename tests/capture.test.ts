/**
 * The review captures' projects and markup (scripts/capture-project.ts), checked without a browser: one theme's
 * component on another theme's site, a site kit's pages inside the site's layout and in a style variation, the
 * photographs' file names, and the folders a capture refuses to write into.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { sampleAssetId } from '@engine/theme-content';
import { STYLES_DIR, generateProject } from '@generator/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { caseNames, checkCaseNames, componentProject, defaultOut, explicitOut, renderCases, reviewOut, starterProject } from '../scripts/capture-project';

const root = process.cwd();
const previous = listThemes();
const packs = new Map<string, ThemePack>();
const scratch = mkdtempSync(join(tmpdir(), 'so-capture-test-'));
beforeAll(() => {
  for (const t of THEMES) packs.set(t.id, packOf(t, root).pack);
  registerPacks([...packs.values()]);
});
afterAll(() => {
  registerPacks(previous);
  rmSync(scratch, { recursive: true, force: true });
});
const tokensCss = (state: ReturnType<typeof createStarterState>) => generateProject(state).get(`${STYLES_DIR}/tokens.css`);

describe('a component on another theme’s site', () => {
  it.each(THEMES.map((theme) => theme.id))('%s: every component’s fixtures can be captured alongside its default and variants', (id) => {
    const pack = packs.get(id)!;
    for (const component of pack.components) componentProject(root, pack, id, component.componentId!);
  });

  it('places the source theme’s component, fixtures and pictures on the site theme’s tokens', () => {
    const source = packs.get('foundation-alt')!;
    const { state, cases } = componentProject(root, source, 'foundation', 'hero.split');
    expect(state.site.themeId).toBe('foundation');
    const defs = Object.values(state.components).filter((d) => d.componentId === 'hero.split');
    expect(defs.map((d) => d.id)).toEqual([source.components.find((c) => c.componentId === 'hero.split')!.id]);
    // The pictures fixtures name are the source theme's.
    const assets = Object.keys(state.assets.assets);
    expect(assets.length).toBeGreaterThan(0);
    expect(assets.every((id) => (source.media ?? []).some((m) => sampleAssetId(source.id, m.id) === id))).toBe(true);
    // The site draws with Foundation's tokens, not the fixture theme's.
    expect(tokensCss(state)).toBe(tokensCss(createStarterState('blank', 'Studio', false, 'foundation')));
    expect(tokensCss(state)).not.toBe(tokensCss(createStarterState('blank', 'Studio', false, 'foundation-alt')));
    expect(cases.map((c) => c.name)).toContain('default');
  });

  it('includes a dragged split in its own capture and keeps it out of the default', async () => {
    const project = componentProject(root, packs.get('foundation')!, 'foundation', 'hero.split');
    const wide = project.cases.findIndex((c) => c.name === 'photo-media-start-wide-image');
    const rendered = await renderCases(project);
    try {
      expect(rendered.html(wide)).toMatch(/--hero-split:\s*4\b/);
      expect(rendered.html(0)).not.toMatch(/--hero-split:\s*4\b/);
    } finally {
      rendered.dispose();
    }
  });

  it('captures a theme’s own component as before when no other site is named', () => {
    const source = packs.get('foundation')!;
    const { state, cases } = componentProject(root, source, 'foundation', 'faq.list');
    const def = Object.values(state.components).find((d) => d.componentId === 'faq.list')!;
    const options = Object.values(def.variantAxes ?? {}).reduce((n, a) => n + Object.keys(a.options).length - 1, 0);
    expect(cases[0].name).toBe('default');
    expect(cases.length).toBeGreaterThan(1 + options);
    expect(new Set(cases.map((c) => c.name)).size).toBe(cases.length);
  });
});

describe('a site kit with its shell', () => {
  it('renders each page inside the site’s layout, with the header the page chose and its own menu item current', async () => {
    const project = starterProject('foundation', 'studio');
    const work = project.cases.find((c) => c.route === '/work/')!;
    const about = project.cases.find((c) => c.route === '/about/')!;
    project.state.pages[about.pageId].showHeader = false;
    const rendered = await renderCases(project, { shell: true });
    try {
      const workHtml = rendered.html(project.cases.indexOf(work));
      const aboutHtml = rendered.html(project.cases.indexOf(about));
      expect(workHtml.match(/<main id="main"/g)).toHaveLength(1);
      expect(workHtml).toMatch(/<header[^>]*class="[^"]*so-header/);
      expect(workHtml).toMatch(/<footer/);
      expect(workHtml).toMatch(/aria-current="page"[^>]*>\s*(<[^>]+>\s*)*Work/);
      expect(aboutHtml).not.toMatch(/<header[^>]*class="[^"]*so-header/);
      expect(aboutHtml).toMatch(/<footer/);
    } finally {
      rendered.dispose();
    }
  });

  it('renders the sections alone, as before, without the shell', async () => {
    const project = starterProject('foundation', 'studio');
    const rendered = await renderCases(project);
    try {
      const html = rendered.html(0);
      expect(html).toContain('<main id="main">');
      expect(html).not.toMatch(/<header[^>]*class="[^"]*so-header/);
    } finally {
      rendered.dispose();
    }
  });

  it('applies the style variation asked for', () => {
    const harbour = packs.get('foundation')!.styleVariations!.find((v) => v.id === 'harbour')!;
    const css = tokensCss(starterProject('foundation', 'studio', 'harbour').state)!;
    const brand = harbour.tokens['color.brand'];
    expect(brand).toBeTruthy();
    expect(css.toLowerCase()).toContain(String(brand).toLowerCase());
    expect(tokensCss(starterProject('foundation', 'studio').state)!.toLowerCase()).not.toContain(String(brand).toLowerCase());
  });
});

describe('where photographs go', () => {
  it('names each page by its address, flattening nested ones and never reusing a name', () => {
    const names = caseNames([
      { pageId: 'a', route: '/' },
      { pageId: 'b', route: '/work/kitchens/' },
      { pageId: 'c', route: '/home/' },
      { pageId: 'd', route: '/about/' }
    ]).map((c) => c.name);
    expect(names).toEqual(['home', 'work-kitchens', 'home-2', 'about']);
  });

  it('keeps the default folders, naming the site theme when it differs', () => {
    expect(defaultOut(root, { source: 'foundation', subject: 'hero.split' })).toBe(join(root, '.tmp', 'captures', 'foundation', 'hero.split'));
    expect(defaultOut(root, { source: 'foundation', site: 'foundation', subject: 'hero.split' })).toBe(join(root, '.tmp', 'captures', 'foundation', 'hero.split'));
    expect(defaultOut(root, { source: 'foundation-alt', site: 'foundation', subject: 'hero.split' })).toBe(join(root, '.tmp', 'captures', 'foundation-alt', 'on-foundation', 'hero.split'));
  });

  it('writes only into a new or empty folder the caller names', () => {
    expect(explicitOut(scratch, 'new')).toBe(join(scratch, 'new'));
    mkdirSync(join(scratch, 'empty'));
    expect(explicitOut(scratch, 'empty')).toBe(join(scratch, 'empty'));
    mkdirSync(join(scratch, 'full'));
    writeFileSync(join(scratch, 'full', 'keep.txt'), 'x');
    expect(() => explicitOut(scratch, 'full')).toThrow(/not empty/);
    expect(() => explicitOut(scratch, '.')).toThrow(/not empty/);
    expect(() => explicitOut(scratch, 'full/keep.txt')).toThrow(/not a directory/);
    symlinkSync(join(scratch, 'empty'), join(scratch, 'link'));
    expect(() => explicitOut(scratch, 'link')).toThrow(/symbolic link/);
    // A new folder inside a linked one would be written wherever the link points.
    expect(() => explicitOut(scratch, 'link/inner')).toThrow(/symbolic link/);
    expect(() => explicitOut(scratch, join(scratch, 'link', 'inner'))).toThrow(/symbolic link/);
    expect(() => explicitOut(scratch, join(tmpdir(), 'elsewhere'))).toThrow(/outside the checkout/);
  });

  it('keeps opt-in design review evidence in fresh subjects under the existing round', () => {
    const run = join(scratch, 'design-review', 'theme-hero');
    const round = join(run, 'round-1');
    const out = join(round, 'native');
    expect(() => reviewOut(root, 'native', undefined, scratch)).toThrow(/DESIGN_CAPTURE_DIR/);
    expect(() => reviewOut(root, 'native', run, scratch)).toThrow(/DESIGN_CAPTURE_DIR/);
    expect(() => reviewOut(root, 'native', round, scratch)).toThrow(/Create/);
    mkdirSync(round, { recursive: true });
    expect(reviewOut(root, 'native', round, scratch)).toBe(out);
    expect(() => explicitOut(root, out)).toThrow(/outside the checkout/);
    expect(() => reviewOut(scratch, 'native', round, scratch)).toThrow(/outside the checkout/);
    for (const name of ['..', '../another', 'sub/path', out]) expect(() => reviewOut(root, name, round, scratch)).toThrow(/plain subject/);
    mkdirSync(out);
    writeFileSync(join(out, 'keep.png'), 'old');
    expect(() => reviewOut(root, 'native', round, scratch)).toThrow(/not empty/);
    symlinkSync(round, join(run, 'redirect'));
    expect(() => reviewOut(root, 'native', join(run, 'redirect'), scratch)).toThrow(/symbolic link/);
    symlinkSync(out, join(round, 'on-foundation'));
    expect(() => reviewOut(root, 'on-foundation', round, scratch)).toThrow(/symbolic link/);
  });

  it('never clears a default folder reached through a link', () => {
    const site = join(scratch, 'checkout');
    mkdirSync(join(site, '.tmp', 'captures'), { recursive: true });
    mkdirSync(join(scratch, 'elsewhere'));
    symlinkSync(join(scratch, 'elsewhere'), join(site, '.tmp', 'captures', 'foundation'));
    expect(() => defaultOut(site, { source: 'foundation', subject: 'hero.split' })).toThrow(/symbolic link/);
    // A link higher up, at `.tmp/captures` itself.
    const other = join(scratch, 'checkout-2');
    mkdirSync(join(other, '.tmp'), { recursive: true });
    symlinkSync(join(scratch, 'elsewhere'), join(other, '.tmp', 'captures'));
    expect(() => defaultOut(other, { source: 'foundation-alt', subject: 'hero.split' })).toThrow(/symbolic link/);
    expect(defaultOut(site, { source: 'foundation-alt', subject: 'hero.split' })).toBe(join(site, '.tmp', 'captures', 'foundation-alt', 'hero.split'));
  });

  it('refuses case names that are not plain file names or that collide', () => {
    const cases = (...names: string[]) => names.map((name, i) => ({ name, pageId: `p${i}` }));
    expect(() => checkCaseNames(cases('default', 'tone-inverse', 'photo'), 'x')).not.toThrow();
    expect(() => checkCaseNames(cases('default', 'Default'), 'x')).toThrow(/same file name/);
    expect(() => checkCaseNames(cases('default', '../escape'), 'x')).toThrow(/plain file name/);
    expect(() => checkCaseNames(cases('default', '.hidden'), 'x')).toThrow(/plain file name/);
  });
});
