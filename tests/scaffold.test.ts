/**
 * `npm run new-theme` and `npm run new-component`. A throwaway theme is scaffolded as an author would scaffold one, and
 * held to everything a new theme starts with: every one of Foundation's component IDs with Foundation's contract, a
 * plain rendering with none of Foundation's layout or copy that keeps to the theme contract and compiles, neutral
 * review fixtures, its content, defaults and assistant examples wired into the pack, a release the Builder loads and
 * makes a site from, and the checks every theme's content and components are held to. A scaffolded component then
 * keeps to the contract too.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'svelte/compiler';
import type { InstanceNode, NodeTree, PropSchema } from '@shared/types';
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { installComponent, makeInstance } from '@engine/install';
import { generateProject } from '@generator/index';
import { unlinkedButtons } from '@generator/checks';
import { buildPack, writeRelease } from '@builder/main/packs/build';
import { loadPackDir } from '@builder/main/packs/loader';
import { codeContractNames, packManifestProblems } from '@builder/main/codecheck';
import { CONTENT_FOLDERS, TEMPLATES_DIR, newComponent, newTheme, pascalCase } from '../shared/scaffold';
import { classesIn, componentPortabilityProblems, themeContractProblems } from '../shared/portability';
import { componentProblems, contentProblems, strandedIn } from './helpers/theme-checks';

const repo = process.cwd();
const FOUNDATION = join(repo, 'themes', 'foundation');
const ORDER = JSON.parse(readFileSync(join(FOUNDATION, 'components', 'order.json'), 'utf8')) as string[];
type Manifest = Record<string, unknown> & { properties: Record<string, PropSchema & Record<string, unknown>>; parts: Record<string, unknown>; slots?: Record<string, unknown>; variantAxes?: Record<string, { prop: string; options: Record<string, unknown> }> };
const foundationManifest = (id: string) => JSON.parse(readFileSync(join(FOUNDATION, 'components', id, 'component.json'), 'utf8')) as Manifest;

const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

/**
 * A copy of the repository's theme folders to scaffold into, under .tmp/ so its imports resolve as the real ones do:
 * the Foundation files the scaffold copies (never its components: only their order), the plain templates and the
 * shared helpers, and a registry with no private theme yet.
 */
function stage(): string {
  mkdirSync(join(repo, '.tmp'), { recursive: true });
  const root = mkdtempSync(join(repo, '.tmp', 'scaffold-'));
  dirs.push(root);
  symlinkSync(resolve(repo, 'shared'), join(root, 'shared'));
  symlinkSync(resolve(repo, 'scaffold'), join(root, 'scaffold'));
  mkdirSync(join(root, 'themes', 'foundation', 'components'), { recursive: true });
  for (const f of ['tokens.ts', 'base.css.ts', 'contrast.ts', 'fonts.ts', 'components/order.json']) cpSync(join(FOUNDATION, f), join(root, 'themes', 'foundation', f));
  writeFileSync(join(root, 'themes', 'bundled.ts'), 'export const BUNDLED_THEMES = [];\n');
  writeFileSync(
    join(root, 'themes', 'index.ts'),
    "import type { AuthoredPack } from '@catalogue/pack';\nimport { BUNDLED_THEMES } from './bundled';\n\n/** Private themes. */\nexport const PRIVATE_THEMES: AuthoredPack[] = [\n];\n\nexport const THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PRIVATE_THEMES];\n"
  );
  return root;
}

/** A property's schema without what each theme writes for itself: its default, its sample mark and its help text. */
function schemaShape(schema: Record<string, unknown>): Record<string, unknown> {
  const { default: _default, sampleDefault: _sample, description: _help, fields, ...rest } = schema;
  return fields ? { ...rest, fields: Object.fromEntries(Object.entries(fields as Record<string, Record<string, unknown>>).map(([k, f]) => [k, schemaShape(f)])) } : rest;
}

/**
 * What a placement and the Builder's features rely on: the manifest without its catalogue description (which may
 * describe a design), its examples, and each property's default copy and help. Properties, parts, slots, variant axes,
 * insertion, form and shop bindings are all kept.
 */
function contractShape(m: Manifest) {
  const { description: _description, examples: _examples, properties, ...rest } = m;
  return { ...rest, properties: Object.fromEntries(Object.entries(properties).map(([k, p]) => [k, schemaShape(p)])) };
}

/** Every string in a value. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

/**
 * Foundation's copy: the illustrative text its manifests mark as sample defaults, its manifests' examples, its review
 * fixtures and its assistant examples. Phrases of three words or more, so a generic label ("Email", "Read more") or
 * an example address ("hello@example.com") it shares with every site is not copy.
 */
const FOUNDATION_COPY: string[] = (() => {
  const found = new Set<string>();
  const add = (v: unknown) => strings(v).forEach((s) => s.trim().split(/\s+/).filter((w) => /\p{L}{2}/u.test(w)).length >= 3 && found.add(s.trim()));
  for (const id of ORDER) {
    const m = foundationManifest(id);
    add(m.examples);
    for (const p of Object.values(m.properties)) {
      if (p.sampleDefault) add(p.default);
      if (p.type === 'object') for (const [f, fs] of Object.entries(p.fields)) if ((fs as { sampleDefault?: true }).sampleDefault) add((p.default as Record<string, unknown>)[f]);
    }
    const fixtures = join(FOUNDATION, 'components', id, 'fixtures.json');
    if (existsSync(fixtures)) add(JSON.parse(readFileSync(fixtures, 'utf8')));
  }
  for (const m of readFileSync(join(FOUNDATION, 'ai-examples.ts'), 'utf8').matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) add(m[2]);
  return [...found];
})();
const foundationCopyIn = (text: string) => FOUNDATION_COPY.filter((s) => text.includes(s) || text.includes(JSON.stringify(s).slice(1, -1)));

/**
 * The pinned Builder's code checks predate two props its editor now passes (so_px, a part's parallax, and so_editing,
 * Edit or Preview); Foundation takes both, as docs/SVELTE.md describes.
 */
const NEWER_EDITOR_PROPS = /The code takes (so_px|so_editing) from \$props\(\)/;

describe('a new theme', () => {
  let root = '';
  let theme = '';
  let pack: AuthoredPack;
  let files: string[] = [];
  let index = '';
  beforeAll(async () => {
    root = stage();
    files = newTheme(root, 'studio-north', 'Studio North');
    theme = join(root, 'themes', 'studio-north');
    index = readFileSync(join(root, 'themes', 'index.ts'), 'utf8');
    const { PRIVATE_THEMES } = (await import(pathToFileURL(join(root, 'themes', 'index.ts')).href)) as { PRIVATE_THEMES: AuthoredPack[] };
    pack = PRIVATE_THEMES[0];
  });
  const def = (componentId: string) => pack.components.find((c) => c.componentId === componentId)!;
  const manifest = (componentId: string) => JSON.parse(readFileSync(join(theme, 'components', componentId, 'component.json'), 'utf8')) as Manifest;

  it("is registered among the private themes, MIT-0, with every one of Foundation's component IDs in Foundation's order", () => {
    expect(files).toContain('themes/index.ts');
    expect(index).toContain("import { BUNDLED_THEMES } from './bundled';\nimport { STUDIO_NORTH_PACK } from './studio-north';\n");
    expect(index).toContain('export const PRIVATE_THEMES: AuthoredPack[] = [\n  STUDIO_NORTH_PACK,\n];');
    expect(pack).toMatchObject({ id: 'studio-north', name: 'Studio North', license: 'MIT-0' });
    expect(pack.devOnly).toBeFalsy();
    expect(ORDER.length).toBeGreaterThanOrEqual(61);
    expect(JSON.parse(readFileSync(join(theme, 'components', 'order.json'), 'utf8'))).toEqual(ORDER);
    expect(pack.components.map((c) => c.id)).toEqual(ORDER.map((id) => `studio-north.${id}`));
    // One folder for each, holding its own Svelte file, manifest and review fixtures, and nothing of Foundation's.
    expect(readdirSync(join(theme, 'components'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()).toEqual([...ORDER].sort());
    for (const id of ORDER) expect(readdirSync(join(theme, 'components', id)).sort(), id).toEqual([`${pascalCase(id)}.svelte`, 'component.json', 'fixtures.json'].sort());
  });

  it('wires its content, defaults and assistant examples into the pack, all empty, with no switch family of Foundation’s', async () => {
    for (const folder of Object.keys(CONTENT_FOLDERS)) for (const f of ['README.md', 'index.ts']) expect(existsSync(join(theme, folder, f)), `${folder}/${f}`).toBe(true);
    for (const f of ['content.ts', 'defaults.ts', 'ai-examples.ts']) expect(existsSync(join(theme, f)), f).toBe(true);
    const packSource = readFileSync(join(theme, 'pack.ts'), 'utf8');
    expect(packSource).toContain('...STUDIO_NORTH_CONTENT,');
    expect(packSource).toContain('examples: STUDIO_NORTH_EXAMPLES,');
    expect(pack).toMatchObject({ pageLayouts: [], patterns: [], siteKits: [], styleVariations: [], collectionLayouts: [], media: [], defaults: {} });
    expect(pack.switchFamily).toBeUndefined();
    expect(pack.aiProfile).toEqual({ examples: [], guidance: [] });
    // The defaults helper restates a list's own items from this theme's manifests.
    const { defaultItems } = (await import(pathToFileURL(join(theme, 'defaults.ts')).href)) as { defaultItems: (c: string, p: string, f: () => Record<string, unknown>) => Array<Record<string, unknown>> };
    expect(defaultItems('faq.list', 'items', () => ({})).map((i) => i.question)).toEqual((def('faq.list').properties.items.default as Array<{ question: string }>).map((i) => i.question));
  });

  it('meets the theme contract, starts no button that goes nowhere, and passes the checks every theme’s components are held to', () => {
    expect(themeContractProblems(pack)).toEqual([]);
    expect(pack.components.flatMap((c) => strandedIn(Object.fromEntries(Object.entries(c.properties).map(([k, p]) => [k, (p as { default?: unknown }).default])), c.componentId!))).toEqual([]);
    // Its forms keep the form contract the editor reads from their source, and its sample defaults the Builder's rules.
    expect(pack.components.filter((c) => ['contact.form', 'block.signup'].includes(c.componentId!))).toHaveLength(2);
    expect(componentProblems(pack)).toEqual([]);
  });

  it('builds into a release the Builder loads, and makes a site with every component placed', async () => {
    const out = mkdtempSync(join(repo, '.tmp', 'scaffold-release-'));
    dirs.push(out);
    const { pack: built, files: release } = buildPack(pack, repo);
    writeRelease(join(out, built.id), built, release);
    // Loaded as a bundled pack: the Builder's loader refuses code components in a pack a person installs.
    const loaded: ThemePack = (await loadPackDir(join(out, built.id), { dir: out, source: 'bundled' })).pack;
    expect(loaded.components.map((c) => c.componentId)).toEqual(ORDER);
    const previous = listThemes();
    try {
      registerPacks([...previous.filter((t) => t.id !== loaded.id), loaded]);
      // With no content yet it passes every check a theme's content is held to, with nothing to fail.
      expect(contentProblems(loaded)).toEqual([]);
      const s = createStarterState('blank', 'Harbor Studio', false, 'studio-north');
      expect(s.site.themeId).toBe('studio-north');
      const page = s.pages[s.site.homePageId];
      const placed = ORDER.map((id) => makeInstance(s.components[installComponent(s, id)]));
      const tree: NodeTree = { rootIds: placed.map((n) => n.id), nodes: Object.fromEntries(placed.map((n) => [n.id, n])) };
      Object.assign(page, tree);
      expect(placed.map((n: InstanceNode) => n.definitionId)).toEqual(ORDER.map((id) => `studio-north.${id}`));
      expect(unlinkedButtons(s, tree).map((b) => b.label)).toEqual([]);
      expect(generateProject(s).size).toBeGreaterThan(0);
    } finally {
      registerPacks(previous);
    }
  });

  describe.each(ORDER)('%s', (componentId) => {
    it("keeps Foundation's contract, its options starting where Foundation's do", () => {
      const mine = manifest(componentId);
      const foundation = foundationManifest(componentId);
      expect(contractShape(mine)).toEqual(contractShape(foundation));
      for (const [k, p] of Object.entries(foundation.properties))
        if (['enum', 'boolean', 'number', 'shopify'].includes(p.type)) expect(mine.properties[k].default, k).toEqual(p.default);
    });

    it("renders plainly, with none of Foundation's layout or copy, and compiles cleanly", () => {
      const c = def(componentId);
      const source = c.source!;
      expect(source, 'a plain rendering has no styles of its own').not.toMatch(/<style\b/);
      expect(foundationCopyIn(source)).toEqual([]);
      expect(foundationCopyIn(JSON.stringify(manifest(componentId)))).toEqual([]);
      expect(componentPortabilityProblems(c, classesIn(pack.baseCss))).toEqual([]);
      for (const generate of ['server', 'client'] as const) expect(compile(source, { filename: `${pascalCase(componentId)}.svelte`, generate, runes: true }).warnings.map((w) => `${w.code}: ${w.message}`)).toEqual([]);
      // Every option reaches the markup.
      for (const axis of Object.values(c.variantAxes ?? {})) expect(source, axis.prop).toContain(axis.prop);
    });

    it("shows every part and slot, and agrees with its manifest as the Builder checks the assistant's code", async () => {
      const c = def(componentId);
      // One message per component: "Component <id>: line <n>: <problem> line <m>: <problem> part "<x>" declares ...".
      const problems = (await packManifestProblems([c])).flatMap((p) => p.replace(/^Component [^:]+: /, '').split(/ (?=line \d+: |part ")/)).filter((p) => !NEWER_EDITOR_PROPS.test(p));
      expect(problems).toEqual([]);
      const names = (await codeContractNames(c.source!))!;
      expect(Object.keys(c.parts).filter((p) => !names.parts.includes(p)), 'parts with no element').toEqual([]);
      expect(names.shown.sort(), 'slots shown').toEqual(Object.keys(c.slots ?? {}).map((s) => `slot_${s}`).sort());
    });

    it('has neutral review fixtures, naming only what it has', () => {
      const c = def(componentId);
      const fixtures = JSON.parse(readFileSync(join(theme, 'components', componentId, 'fixtures.json'), 'utf8')) as Record<string, { props?: Record<string, unknown>; variants?: Record<string, string>; slots?: Record<string, unknown> }>;
      expect(Object.keys(fixtures).length).toBeGreaterThan(0);
      const text = JSON.stringify(fixtures);
      expect(foundationCopyIn(text)).toEqual([]);
      // The theme has no sample pictures of its own yet.
      expect(text).not.toMatch(/@media:/);
      for (const [name, f] of Object.entries(fixtures)) {
        for (const prop of Object.keys(f.props ?? {})) expect(c.properties, `${name}: ${prop}`).toHaveProperty([prop]);
        for (const [axis, option] of Object.entries(f.variants ?? {})) expect(c.variantAxes?.[axis]?.options[option], `${name}: ${axis}=${option}`).toBeDefined();
        for (const slot of Object.keys(f.slots ?? {})) expect(c.slots, `${name}: slot ${slot}`).toHaveProperty([slot]);
        expect(strandedIn(f.props ?? {}, name)).toEqual([]);
      }
    });
  });

  it('takes a component of its own that compiles and keeps to the contract', () => {
    newComponent(root, 'studio-north', 'hero.quiet-split');
    const dir = join(theme, 'components', 'hero.quiet-split');
    expect(existsSync(join(dir, 'HeroQuietSplit.svelte'))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, 'fixtures.json'), 'utf8'))).toEqual({});
    expect(JSON.parse(readFileSync(join(theme, 'components', 'order.json'), 'utf8'))).toEqual([...ORDER, 'hero.quiet-split']);
    const source = readFileSync(join(dir, 'HeroQuietSplit.svelte'), 'utf8');
    for (const generate of ['server', 'client'] as const) expect(compile(source, { filename: 'HeroQuietSplit.svelte', generate, runes: true }).warnings.map((w) => w.code)).toEqual([]);
    expect(componentPortabilityProblems({ componentId: 'hero.quiet-split', source, properties: JSON.parse(readFileSync(join(dir, 'component.json'), 'utf8')).properties }, classesIn(pack.baseCss))).toEqual([]);
    // A component Foundation has is already there.
    expect(() => newComponent(root, 'studio-north', 'faq.list')).toThrow(/already exists/);
  });
});

describe('new-theme and new-component', () => {
  it('adds each theme on its own line, whatever comments the list holds, and names its constants apart from its files', async () => {
    const root = stage();
    const index = join(root, 'themes', 'index.ts');
    writeFileSync(index, readFileSync(index, 'utf8').replace('[\n];', '[\n  // the first private theme comes here\n];'));
    newTheme(root, 'fonts', 'Fonts');
    newTheme(root, 'quiet', 'Quiet');
    expect(readFileSync(index, 'utf8')).toContain('[\n  // the first private theme comes here\n  FONTS_PACK,\n  QUIET_PACK,\n];');
    const { THEMES } = (await import(pathToFileURL(index).href)) as { THEMES: AuthoredPack[] };
    expect(THEMES.map((t) => t.id)).toEqual(['fonts', 'quiet']);
  });

  it("starts a theme in a folder that holds only its brief, keeping the brief, and refuses one that holds more", () => {
    const root = stage();
    mkdirSync(join(root, 'themes', 'quiet'));
    writeFileSync(join(root, 'themes', 'quiet', 'BRIEF.md'), '# Quiet\n');
    writeFileSync(join(root, 'themes', 'quiet', '.DS_Store'), '');
    expect(newTheme(root, 'quiet', 'Quiet')).toContain('themes/quiet/pack.ts');
    expect(existsSync(join(root, 'themes', 'quiet', 'pack.ts'))).toBe(true);
    expect(readFileSync(join(root, 'themes', 'quiet', 'BRIEF.md'), 'utf8')).toBe('# Quiet\n');
    // Anything else there is a theme already, left as it was; so is a link to a folder elsewhere.
    mkdirSync(join(root, 'themes', 'loud'));
    writeFileSync(join(root, 'themes', 'loud', 'BRIEF.md'), '# Loud\n');
    writeFileSync(join(root, 'themes', 'loud', 'tokens.ts'), '// mine\n');
    expect(() => newTheme(root, 'loud', 'Loud')).toThrow(/already exists/);
    expect(readFileSync(join(root, 'themes', 'loud', 'tokens.ts'), 'utf8')).toBe('// mine\n');
    expect(readFileSync(join(root, 'themes', 'loud', 'BRIEF.md'), 'utf8')).toBe('# Loud\n');
    expect(existsSync(join(root, 'themes', 'loud', 'pack.ts'))).toBe(false);
    mkdirSync(join(root, 'elsewhere'));
    writeFileSync(join(root, 'elsewhere', 'BRIEF.md'), '# Linked\n');
    symlinkSync(join(root, 'elsewhere'), join(root, 'themes', 'linked'));
    expect(() => newTheme(root, 'linked', 'Linked')).toThrow(/already exists/);
    expect(existsSync(join(root, 'elsewhere', 'pack.ts'))).toBe(false);
  });

  it('refuses a taken theme ID, a bad ID, a component that exists, and a Foundation component with no plain template', () => {
    const root = stage();
    expect(() => newTheme(root, 'foundation', 'Again')).toThrow(/already exists/);
    expect(() => newTheme(root, 'Bad_Id', 'Bad')).toThrow(/not a theme ID/);
    expect(() => newTheme(root, 'bundled', 'Bundled')).toThrow(/clash with themes\/bundled.ts/);
    newTheme(root, 'quiet', 'Quiet');
    newComponent(root, 'quiet', 'faq.grid');
    expect(() => newComponent(root, 'quiet', 'faq.grid')).toThrow(/already exists/);
    expect(() => newComponent(root, 'quiet', 'FAQ')).toThrow(/not a component ID/);
    expect(() => newComponent(root, 'nowhere', 'faq.list')).toThrow(/no components\/order.json/);
    // Foundation gains a component the scaffold has no template for: nothing is written.
    const order = join(root, 'themes', 'foundation', 'components', 'order.json');
    writeFileSync(order, JSON.stringify([...ORDER, 'hero.brand-new']));
    expect(() => newTheme(root, 'later', 'Later')).toThrow(new RegExp(`${TEMPLATES_DIR.replace('/', '\\/')} has no plain template for hero.brand-new`));
    expect(existsSync(join(root, 'themes', 'later'))).toBe(false);
  });

  it('names a component file in PascalCase', () => {
    expect(pascalCase('features.grid')).toBe('FeaturesGrid');
    expect(pascalCase('shop.product-grid')).toBe('ShopProductGrid');
  });
});
