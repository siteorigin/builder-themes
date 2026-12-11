/**
 * Every theme builds into a release that SiteOrigin Builder's own loader accepts, the releases committed to the Builder
 * keep in step with its list and import only what it can import with them, and the development fixture implements
 * Foundation's component contracts exactly, both ways, so theme switching stays exercised. Other themes own their
 * components, and their contracts, outright.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BUNDLED_PACK_IDS } from '@catalogue/pack';
import { LOCKED_RELEASES } from '@builder-scripts/packs/locked-releases';
import { ADOPTED_COMPONENTS, BUNDLED_THEMES, FOUNDATION_ALT_PACK, FOUNDATION_PACK, IN_PROGRESS_THEMES, PUBLISHED_THEMES, READY_THEMES, THEMES } from '@themes/index';
import { bundledImportProblems, bundledListProblems, tsconfigAliases } from '../shared/builder-requirements';
import { componentFolder } from '../shared/fixtures';
import { readJson } from '../shared/components';
import { loadedRelease } from './helpers/release';
import { componentOf, contract } from './helpers/contract';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

describe('themes', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s builds into a release the Builder loads', async (_id, authored) => {
    const root = mkdtempSync(join(tmpdir(), 'so-theme-'));
    dirs.push(root);
    // Read before the build, so a build that lost a picture could not hide it by changing what it was given.
    const media = (authored.media ?? []).map((m) => m.id);
    const loaded = await loadedRelease(authored, root);
    expect(loaded.id).toBe(authored.id);
    expect(loaded.components.map((c) => c.componentId)).toEqual(authored.components.map((c) => c.componentId));
    // A release lists no sample pictures when the theme has none (a new theme's `media: []`).
    expect((loaded.media ?? []).map((m) => m.id)).toEqual(media);
  });

  it('gives every theme a unique ID', () => {
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });

  it('lists every theme once: the releases committed to the Builder first, then the other published themes, then those in progress', () => {
    expect(THEMES).toEqual([...BUNDLED_THEMES, ...PUBLISHED_THEMES.filter((t) => !BUNDLED_THEMES.includes(t)), ...IN_PROGRESS_THEMES]);
    // The Builder refuses a first-party theme's sample picture under any other licence (a published theme is signed, so
    // first-party, and so is a release committed to it): one public-domain notice covers them all.
    for (const t of READY_THEMES) for (const m of t.media ?? []) expect(m.license, `${t.id}: ${m.id}`).toBe('CC0-1.0');
  });

  it('lists every release the pinned Builder commits, as it locks them, and may list a free theme before it does', () => {
    // A theme is listed here, in a pushed commit, before the Builder's build:packs can build it and list it (AGENTS.md).
    expect(BUNDLED_PACK_IDS).toContain('foundation');
    expect(bundledListProblems(BUNDLED_THEMES, { published: PUBLISHED_THEMES, inProgress: IN_PROGRESS_THEMES }, { ids: BUNDLED_PACK_IDS, locked: LOCKED_RELEASES })).toEqual([]);
  });

  it('keeps everything a bundled theme imports or reads to what the Builder can take with it: no other theme, no alias of ours', () => {
    const localAliases = tsconfigAliases('tsconfig.json').filter((a) => !tsconfigAliases(join('builder', 'tsconfig.base.json')).includes(a));
    expect(localAliases).toEqual(expect.arrayContaining(['@themes/', '@builder/', '@builder-scripts/']));
    expect(bundledImportProblems(process.cwd(), BUNDLED_THEMES, localAliases)).toEqual([]);
  });

  it('keeps the development fixture to every contract of Foundation, both ways', () => {
    // foundation-alt exercises switching against Foundation, so it implements every contract Foundation does, and
    // nothing more. Other themes own different components.
    for (const [a, b] of [[FOUNDATION_PACK, FOUNDATION_ALT_PACK], [FOUNDATION_ALT_PACK, FOUNDATION_PACK]]) {
      expect(b.components.map((c) => c.componentId), `${a.id} → ${b.id}`).toEqual(a.components.map((c) => c.componentId));
      for (const c of a.components) expect(contract(componentOf(b, c.componentId!)!), `${a.id} → ${b.id}: ${c.componentId}`).toEqual(contract(c));
    }
  });

  it('lets Foundation\'s Services grid card show its own picture in place of its icon, empty by default (#3284)', () => {
    for (const t of [FOUNDATION_PACK, FOUNDATION_ALT_PACK]) {
      const items = componentOf(t, 'features.grid')!.properties.items;
      expect(items.type, t.id).toBe('list');
      if (items.type !== 'list') continue;
      expect(Object.keys(items.fields).slice(0, 2), t.id).toEqual(['icon', 'image']);
      expect(items.fields.image, t.id).toMatchObject({ type: 'image', default: { assetId: null, alt: '' } });
      expect((items.default as unknown[]).length, t.id).toBeGreaterThan(0);
      for (const card of items.default as Record<string, unknown>[]) expect(card.image, `${t.id}: ${card.id}`).toEqual({ assetId: null, alt: '' });
    }
  });

  it("offers Foundation's Logo strip a Ticker layout with its speed and direction, wrapping by default (#3496)", () => {
    for (const t of [FOUNDATION_PACK, FOUNDATION_ALT_PACK]) {
      const strip = componentOf(t, 'logos.strip')!;
      expect(strip.variantAxes?.layout, t.id).toMatchObject({ prop: 'variant_layout', default: 'wrap' });
      expect(Object.keys(strip.variantAxes!.layout.options), t.id).toEqual(['wrap', 'ticker']);
      expect(strip.properties.speed, t.id).toMatchObject({ type: 'enum', default: 'standard', options: [{ value: 'slow' }, { value: 'standard' }] });
      expect(strip.properties.direction, t.id).toMatchObject({ type: 'enum', default: 'start', options: [{ value: 'start' }, { value: 'end' }] });
      // The copy that closes the loop is hidden from assistive technology, out of the tab order and unmarked for the editor.
      expect(strip.source, t.id).toMatch(/aria-hidden="true" inert/);
      expect(strip.source?.match(/so_text\?\.\('logos\.name'/g), t.id).toHaveLength(1);
    }
  });

  it("lets Foundation's Gallery settle its images in, staggered, and keeps them still by default (#3502)", () => {
    for (const t of [FOUNDATION_PACK, FOUNDATION_ALT_PACK]) {
      const gallery = componentOf(t, 'media.gallery')!;
      expect(gallery.properties.imageEntrance, t.id).toMatchObject({ type: 'enum', default: 'none', options: [{ value: 'none' }, { value: 'settle', label: 'Settle in' }] });
      // The Builder turns the site's entrances on for a placement only while this exact gate says settle.
      expect(gallery.source, t.id).toContain("data-appear={imageEntrance === 'settle' ? 'settle' : undefined}");
      expect(gallery.source, t.id).toContain("data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}");
      // The section's own entrance is still its placement's.
      expect(gallery.source, t.id).toContain('data-appear={so_appear} data-appear-stagger={so_stagger}');
    }
  });

  it('keeps every dependency inside its own theme', () => {
    for (const t of THEMES)
      for (const c of t.components)
        for (const dep of c.dependencies ?? []) expect(t.components.some((x) => x.id === dep), `${c.id} needs ${dep}`).toBe(true);
  });

  it("keeps each component's review fixtures in its own folder, naming only options it has", () => {
    expect(existsSync(join('catalogue', 'fixtures'))).toBe(false);
    let checked = 0;
    for (const t of THEMES)
      for (const c of t.components) {
        const dir = componentFolder(process.cwd(), t.id, c.componentId!, ADOPTED_COMPONENTS[t.id]);
        expect(dir, `${t.id}: ${c.componentId}`).toBeDefined();
        // The folder holds this very component: an adopted one is unchanged from the theme it came from.
        const svelte = readdirSync(dir!).find((f) => f.endsWith('.svelte'))!;
        expect(readFileSync(join(dir!, svelte), 'utf8'), `${t.id}: ${c.componentId}`).toBe(c.source);
        if (!existsSync(join(dir!, 'fixtures.json'))) continue;
        const fixtures = readJson(join(dir!, 'fixtures.json')) as Record<string, { variants?: Record<string, string> }>;
        for (const [name, f] of Object.entries(fixtures))
          for (const [axis, option] of Object.entries(f.variants ?? {})) expect(c.variantAxes?.[axis]?.options[option], `${t.id}: ${c.componentId} ${name} ${axis}=${option}`).toBeDefined();
        checked++;
      }
    expect(checked).toBeGreaterThan(0);
    // Every theme folder with components of its own has a folder for each of them, and nothing else.
    for (const t of THEMES) {
      const dir = join('themes', t.id, 'components');
      if (!existsSync(dir)) continue;
      const folders = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
      expect(folders, t.id).toEqual(t.components.map((c) => c.componentId!).sort());
    }
  });
});
