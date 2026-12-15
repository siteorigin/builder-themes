/**
 * Kit pictures on pull requests (#176): which published themes a change reaches, how a theme's kits are split into
 * shards, and how a picture that cannot be drawn is reported. Nothing here starts a browser: Studio's renderer is
 * stood in for where drawing is checked.
 */
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SiteKit } from '@catalogue/content';
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { PUBLISHED_THEMES } from '@themes/index';
import { DRAWING_ENTRIES, GLOBAL_INPUTS, importClosure, publishedFolders, reachedThemes, REGISTRY } from '../shared/theme-reach';

const render = vi.hoisted(() => ({ fn: vi.fn() }));
const release = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock('@builder-scripts/packs/previews', async (actual) => ({ ...(await actual<object>()), renderKitPictures: render.fn }));
const releaseOf = vi.hoisted(() => vi.fn());
vi.mock('../shared/release', async (actual) => ({ ...(await actual<object>()), releaseOf }));

const { drawKitPictures, kitShards, kitWeight, namedFailure, parseShard } = await import('../shared/kit-pictures');

const root = process.cwd();
const published = PUBLISHED_THEMES.map((t) => t.id);
const reach = (changed: string[], publishedAtBase = published) => reachedThemes({ root, changed, published, publishedAtBase }).map((r) => r.id);

describe('the published themes a change reaches', () => {
  it('reads PUBLISHED_THEMES from themes/index.ts as the folders of its themes, each named by its ID', () => {
    expect(publishedFolders(readFileSync(join(root, REGISTRY), 'utf8'))).toEqual(published);
  });

  it('refuses a PUBLISHED_THEMES it cannot read rather than guess', () => {
    expect(() => publishedFolders('export const THEMES = [];')).toThrow(/no PUBLISHED_THEMES list/);
    expect(() => publishedFolders("import { A } from './a';\nexport const PUBLISHED_THEMES = [A, ...more];")).toThrow(/lists \.\.\.more/);
    expect(() => publishedFolders("import { A } from './a';\nexport const PUBLISHED_THEMES = [A, STRAY];")).toThrow(/lists STRAY/);
    expect(publishedFolders("import { A_PACK } from './a';\nimport { B_PACK } from './b';\nexport const PUBLISHED_THEMES: X[] = [\n  B_PACK,\n  A_PACK,\n];")).toEqual(['b', 'a']);
  });

  it('reaches none for docs, tests, the catalogue, other scripts or a script-only package.json change', () => {
    expect(reach(['docs/DESIGN.md', 'AGENTS.md', 'tests/themes.test.ts', 'catalogue/featured.json', 'scripts/capture.ts', 'shared/design-lint.ts', 'package.json', '.github/workflows/sopack.yml'])).toEqual([]);
  });

  it('reaches a theme through anything in its own folder, and only that theme', () => {
    const [, second] = published;
    expect(reach([`themes/${second}/components/hero.split/component.json`])).toEqual([second]);
    expect(reach([`themes/${second}/media/gone.jpg`])).toEqual([second]);
    expect(reach([`themes/${published[0]}/pack.ts`, `themes/${second}/kits/x.ts`])).toEqual([published[0], second]);
  });

  it('can leave sample pictures to the own-folder rule: every published theme reads its own', () => {
    const top = realpathSync(root);
    for (const theme of PUBLISHED_THEMES)
      for (const m of theme.media ?? []) expect(relative(top, realpathSync(m.src)).split(sep).join('/'), `${theme.id} ${m.id}`).toMatch(new RegExp(`^themes/${theme.id}/`));
  });

  it('reaches every theme that imports a changed shared helper', () => {
    // Every theme reads its components through shared/components.ts.
    expect(reach(['shared/components.ts'])).toEqual(published);
  });

  it('reaches every theme through Studio pin, the installed packages, the aliases and the drawing code', () => {
    for (const path of ['studio', 'package-lock.json', 'tsconfig.json', 'shared/build.ts', 'shared/previews.ts', 'scripts/kit-pictures.ts', 'shared/kit-pictures.ts', 'shared/release.ts', 'shared/media.ts', 'shared/commit-time.ts'])
      expect(reach([path]), path).toEqual(published);
    expect(reach(['docs/DESIGN.md', `themes/${published[1]}/pack.ts`, 'studio'])).toEqual(published);
  });

  it('reaches a theme the change publishes, and none when a theme in progress is added or the list is only reformatted', () => {
    const last = published.at(-1)!;
    expect(reach([REGISTRY], published.slice(0, -1))).toEqual([last]);
    expect(reach([REGISTRY], published.slice(1, -1))).toEqual([published[0], last]);
    expect(reach([REGISTRY], [...published].reverse())).toEqual([]);
    expect(reach([REGISTRY, 'themes/newcomer/index.ts'])).toEqual([]);
  });

  describe('in a repository of its own', () => {
    let dir: string;
    const write = (path: string, text: string) => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    };
    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'theme-reach-'));
      write('tsconfig.json', JSON.stringify({ compilerOptions: { paths: { '@themes/*': ['./themes/*'], '@catalogue/*': ['./studio/src/catalogue/*'] } } }));
      write('themes/index.ts', "import { A_PACK } from './a';\nimport { B_PACK } from './b';\nimport { C_PACK } from './c';\nexport const PUBLISHED_THEMES = [A_PACK, B_PACK, C_PACK];\n");
      write('themes/a/index.ts', "import { borrowed } from '../b/borrowed';\nimport type { AuthoredPack } from '@catalogue/pack';\nexport const A_PACK = borrowed;\n");
      write('themes/b/index.ts', "import { helper } from '../../shared/helper';\nexport const B_PACK = helper;\n");
      write('themes/b/borrowed.ts', 'export const borrowed = 1;\n');
      write('themes/c/index.ts', "import { borrowed } from '@themes/b/borrowed';\nimport { THEMES } from '../index';\nexport const C_PACK = borrowed + THEMES;\n");
      write('shared/helper.ts', "export { tool } from './tool';\nexport const helper = 2;\n");
      write('shared/tool.ts', 'export const tool = 3;\n');
      write('shared/kit-pictures.ts', "import { THEMES } from '../themes/index';\nimport { draw } from './draw';\nexport { THEMES, draw };\n");
      write('shared/draw.ts', 'export const draw = 4;\n');
    });
    afterEach(() => rmSync(dir, { recursive: true, force: true }));
    const reachHere = (changed: string[]) => reachedThemes({ root: dir, changed, published: ['a', 'b', 'c'], publishedAtBase: ['a', 'b', 'c'] });

    it('follows relative imports, re-exports and its own aliases into another theme and shared/, but not the registry or Studio', () => {
      expect([...importClosure(dir, ['themes/c/index.ts'], (f) => f === REGISTRY)].sort()).toEqual(['themes/b/borrowed.ts', 'themes/c/index.ts', 'themes/index.ts']);
      expect(reachHere(['themes/b/borrowed.ts']).map((r) => r.id)).toEqual(['a', 'b', 'c']);
      expect(reachHere(['shared/tool.ts'])).toEqual([{ id: 'b', why: 'it imports shared/tool.ts' }]);
    });

    it('takes what the drawing code imports outside themes/ to reach every theme, and nothing it reaches through the registry', () => {
      expect(reachHere(['shared/draw.ts']).map((r) => r.id)).toEqual(['a', 'b', 'c']);
      expect(reachHere(['themes/b/index.ts']).map((r) => r.id)).toEqual(['b']);
    });
  });

  it("keeps CI's quick test of the diff wide enough for every path that can reach a theme", () => {
    const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
    const specs = /git diff --quiet --no-renames HEAD\^1 HEAD -- (.+?)(?: \|\||$)/m.exec(ci)?.[1].split(' ');
    expect(specs, 'the kit-picture-themes job tests the diff with git diff --quiet and pathspecs').toBeTruthy();
    const quick = { test: (p: string) => specs!.some((spec) => p === spec || p.startsWith(`${spec}/`)) };
    expect(specs).toContain('scripts/kit-picture-themes.ts');
    const paths = new Set([...GLOBAL_INPUTS, ...importClosure(root, DRAWING_ENTRIES, (f) => f.startsWith('themes/')), REGISTRY]);
    for (const id of published) for (const f of importClosure(root, [`themes/${id}/index.ts`], (f) => f === REGISTRY)) paths.add(f);
    paths.add(`themes/${published[0]}/media/any.jpg`);
    expect([...paths].filter((p) => !quick.test(p))).toEqual([]);
    expect(quick.test('docs/DESIGN.md') || quick.test('tests/kit-pictures.test.ts') || quick.test('scripts/capture.ts')).toBe(false);
  });
});

/** A kit of `pages` pages in its own style. */
const kit = (id: string, pages: number, variation?: string) =>
  ({ id, name: id, pages: Array.from({ length: pages }, (_, i) => ({ key: `p${i}`, title: `P${i}`, route: `/p${i}` })), ...(variation ? { variation } : {}) }) as unknown as SiteKit;
const styles = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, name: `S${i}`, tokens: {} })) as unknown as ThemePack['styleVariations'];

describe('kit shards', () => {
  it('counts a kit once in each style its covers are drawn in: its own, and each style that is not its own', () => {
    expect(kitWeight({ styleVariations: styles(3) }, kit('a', 4))).toBe(16);
    expect(kitWeight({ styleVariations: styles(3) }, kit('a', 4, 's1'))).toBe(12);
  });

  it('keeps a theme within one shard when it is small, and splits a large one into whole kits, each once, in pack order', () => {
    const siteKits = [kit('a', 10), kit('b', 40), kit('c', 5), kit('d', 30), kit('e', 20)];
    const pack = { styleVariations: styles(1), siteKits };
    expect(kitShards(pack, 1000)).toEqual([['a', 'b', 'c', 'd', 'e']]);
    const shards = kitShards(pack, 80);
    expect(shards).toHaveLength(3);
    expect(shards.flat().sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
    for (const s of shards) expect(s).toEqual([...s].sort((x, y) => siteKits.findIndex((k) => k.id === x) - siteKits.findIndex((k) => k.id === y)));
    // Each kit in its own style and one other: b 80, d 60, e 40, a 20, c 10. Heaviest first, each to the lightest
    // shard (the first of equals): b; d; e; a joins e (40); c joins d (60, before e and a's 60). The same split every time.
    expect(shards).toEqual([['b'], ['c', 'd'], ['a', 'e']]);
    expect(kitShards(pack, 80)).toEqual(shards);
  });

  it('never makes more shards than kits, nor an empty one', () => {
    expect(kitShards({ styleVariations: styles(4), siteKits: [kit('a', 100), kit('b', 1)] }, 10)).toEqual([['a'], ['b']]);
    expect(kitShards({ siteKits: [] })).toEqual([[]]);
  });

  it('reads --shard as <i>/<n>', () => {
    expect(parseShard('2/3')).toEqual({ index: 2, count: 3 });
    for (const bad of ['0/3', '4/3', '3', 'a/b', '1/0', '']) expect(() => parseShard(bad), bad).toThrow(/--shard takes <i>\/<n>/);
  });
});

describe('drawing kit pictures', () => {
  const authored = { id: 'mytheme' } as AuthoredPack;
  const pack = { id: 'mytheme', styleVariations: styles(1), siteKits: [kit('one', 2), kit('two', 3)], media: [{ id: 'hero', file: 'media/hero.webp' }] } as unknown as ThemePack;
  const files = new Map<string, string>();
  const bytes = new Map([['media/hero.webp', Buffer.from('webp')]]);
  const rendered = (count: number) => ({ list: [], bytes: new Map(), count, weight: 0, drawn: count });
  beforeEach(() => {
    release.value = { pack, files, bytes };
    render.fn.mockReset();
    releaseOf.mockReset();
    releaseOf.mockImplementation(async () => release.value);
  });

  it("draws the chosen kits' covers and captures as a release requires them, and counts every one", async () => {
    // Kit two: three pages in its own style and one other, on two screens.
    render.fn.mockResolvedValue({ covers: { ...rendered(12), drawn: 5 }, captures: { ...rendered(12), drawn: 2 } });
    await expect(drawKitPictures(authored, root, '/cache', ['two'])).resolves.toEqual({ kits: ['two'], covers: 12, captures: 12, drawn: 7 });
    const [drawnPack, drawnFiles, cache, opts] = render.fn.mock.calls[0];
    expect(drawnPack.siteKits.map((k: SiteKit) => k.id)).toEqual(['two']);
    expect(drawnPack.media).toBe(pack.media);
    expect([drawnFiles, cache]).toEqual([files, '/cache']);
    expect(opts).toEqual({ require: true, media: bytes, covers: true, captures: true });
  });

  it('draws from a release the caller has already made, rather than making it again', async () => {
    render.fn.mockResolvedValue({ covers: rendered(12), captures: rendered(12) });
    const own = { pack, files: new Map([['fonts/x.woff2', '/x.woff2']]), bytes };
    await expect(drawKitPictures(authored, root, '/cache', ['two'], own)).resolves.toMatchObject({ kits: ['two'], covers: 12 });
    expect(render.fn.mock.calls[0][1]).toBe(own.files);
    expect(releaseOf).not.toHaveBeenCalled();
    await drawKitPictures(authored, root, '/cache', ['two']);
    expect(releaseOf).toHaveBeenCalledTimes(1);
  });

  it('fails when fewer pictures come back than the kits have pages in each style on each screen', async () => {
    render.fn.mockResolvedValue({ covers: rendered(20), captures: rendered(19) });
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toThrow('19 of its 20 full-length captures were made.');
    render.fn.mockResolvedValue({ covers: null, captures: rendered(20) });
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toThrow('0 of its 20 kit covers were drawn.');
    render.fn.mockResolvedValue({ covers: rendered(21), captures: rendered(20) });
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toThrow('21 of its 20 kit covers were drawn.');
    render.fn.mockResolvedValue({ covers: rendered(20), captures: rendered(21) });
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toThrow('21 of its 20 full-length captures were made.');
    // Both kits, in pack order whatever order they are asked for in.
    render.fn.mockResolvedValue({ covers: rendered(20), captures: rendered(20) });
    await expect(drawKitPictures(authored, root, '/cache', ['two', 'one'])).resolves.toMatchObject({ kits: ['one', 'two'] });
    expect(render.fn.mock.calls.at(-1)![0].siteKits.map((k: SiteKit) => k.id)).toEqual(['one', 'two']);
  });

  it('refuses a kit the theme does not have, or a release missing a sample picture, before drawing', async () => {
    await expect(drawKitPictures(authored, root, '/cache', ['three'])).rejects.toThrow('it has no site kit three.');
    release.value = { pack, files, bytes: new Map([['media/other.webp', Buffer.from('webp')]]) };
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toThrow('the release lists sample pictures it does not carry: hero.');
    expect(render.fn).not.toHaveBeenCalled();
  });

  it('passes on a failure the renderer names, as it named it', async () => {
    const error = new Error("mytheme: the Two site kit's Home page on a phone screen: the release does not have /assets/x.webp.");
    render.fn.mockRejectedValue(error);
    await expect(drawKitPictures(authored, root, '/cache')).rejects.toBe(error);
  });

  it("names the theme, kit, page, style and screen of each picture the renderer could not draw, the kit's own style included", () => {
    const error = new Error(
      "mytheme: the Two site kit's Home page on a phone screen: the release does not have /assets/x.webp. the Two site kit's About page in its Night style on a desktop screen: its cover was drawn 1×1, not 2560×1600."
    );
    expect(namedFailure('mytheme', error)).toBe(
      "mytheme: the Two site kit's Home page in its own style on a phone screen: the release does not have /assets/x.webp.\n  the Two site kit's About page in its Night style on a desktop screen: its cover was drawn 1×1, not 2560×1600."
    );
    expect(namedFailure('mytheme', new Error('it has no site kit three.'))).toBe('mytheme: it has no site kit three.');
  });
});
