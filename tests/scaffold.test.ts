/**
 * `npm run new-theme` and `npm run new-component`: a scaffolded theme registers itself, meets the theme contract,
 * builds into a release the Builder loads, and takes a scaffolded component that compiles and keeps to the contract.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'svelte/compiler';
import type { AuthoredPack } from '@catalogue/pack';
import { buildPack, writeRelease } from '@builder/main/packs/build';
import { loadPackDir } from '@builder/main/packs/loader';
import { CONTENT_FOLDERS, newComponent, newTheme, pascalCase } from '../shared/scaffold';
import { classesIn, componentPortabilityProblems, themeContractProblems } from '../shared/portability';

const repo = process.cwd();
const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A copy of the repository's theme folders to scaffold into, under .tmp/ so its imports resolve as the real ones do. */
function stage(): string {
  mkdirSync(join(repo, '.tmp'), { recursive: true });
  const root = mkdtempSync(join(repo, '.tmp', 'scaffold-'));
  dirs.push(root);
  symlinkSync(resolve(repo, 'shared'), join(root, 'shared'));
  mkdirSync(join(root, 'themes'));
  mkdirSync(join(root, 'themes', 'foundation'));
  for (const f of ['tokens.ts', 'base.css.ts', 'contrast.ts', 'fonts.ts']) cpSync(join(repo, 'themes', 'foundation', f), join(root, 'themes', 'foundation', f));
  writeFileSync(
    join(root, 'themes', 'index.ts'),
    "import type { AuthoredPack } from '@catalogue/pack';\n\n/** Private themes. */\nexport const PRIVATE_THEMES: AuthoredPack[] = [];\n"
  );
  return root;
}

describe('new-theme and new-component', () => {
  it('scaffold a theme that registers, meets the contract, builds and loads, with a component that keeps to it', async () => {
    const root = stage();
    const files = newTheme(root, 'studio-north', 'Studio North');
    expect(files).toContain('themes/index.ts');
    for (const folder of Object.keys(CONTENT_FOLDERS)) expect(existsSync(join(root, 'themes', 'studio-north', folder, 'README.md')), folder).toBe(true);
    expect(JSON.parse(readFileSync(join(root, 'themes', 'studio-north', 'components', 'order.json'), 'utf8'))).toEqual([]);
    const index = readFileSync(join(root, 'themes', 'index.ts'), 'utf8');
    expect(index).toContain("import { STUDIO_NORTH_PACK } from './studio-north';");
    expect(index).toContain('export const PRIVATE_THEMES: AuthoredPack[] = [STUDIO_NORTH_PACK];');

    newComponent(root, 'studio-north', 'hero.quiet-split');
    const dir = join(root, 'themes', 'studio-north', 'components', 'hero.quiet-split');
    expect(existsSync(join(dir, 'HeroQuietSplit.svelte'))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, 'fixtures.json'), 'utf8'))).toEqual({});
    expect(JSON.parse(readFileSync(join(root, 'themes', 'studio-north', 'components', 'order.json'), 'utf8'))).toEqual(['hero.quiet-split']);

    const { STUDIO_NORTH_PACK: pack } = (await import(pathToFileURL(join(root, 'themes', 'studio-north', 'index.ts')).href)) as { STUDIO_NORTH_PACK: AuthoredPack };
    expect(pack.id).toBe('studio-north');
    expect(pack.components.map((c) => c.id)).toEqual(['studio-north.hero.quiet-split']);
    expect(themeContractProblems(pack)).toEqual([]);
    const component = pack.components[0];
    expect(componentPortabilityProblems(component, classesIn(pack.baseCss))).toEqual([]);
    for (const generate of ['server', 'client'] as const) expect(compile(component.source!, { filename: 'HeroQuietSplit.svelte', generate, runes: true }).warnings.map((w) => w.code)).toEqual([]);

    const out = mkdtempSync(join(repo, '.tmp', 'scaffold-release-'));
    dirs.push(out);
    const { pack: built, files: release } = buildPack(pack, repo);
    writeRelease(join(out, built.id), built, release);
    // Loaded as a bundled pack: the Builder's loader refuses code components in a pack a person installs.
    const loaded = await loadPackDir(join(out, built.id), { dir: out, source: 'bundled' });
    expect(loaded.pack.components.map((c) => c.componentId)).toEqual(['hero.quiet-split']);
  });

  it('refuses a taken theme ID, a bad ID, and a component that exists', () => {
    const root = stage();
    expect(() => newTheme(root, 'foundation', 'Again')).toThrow(/already exists/);
    expect(() => newTheme(root, 'Bad_Id', 'Bad')).toThrow(/not a theme ID/);
    newTheme(root, 'quiet', 'Quiet');
    newComponent(root, 'quiet', 'faq.list');
    expect(() => newComponent(root, 'quiet', 'faq.list')).toThrow(/already exists/);
    expect(() => newComponent(root, 'quiet', 'FAQ')).toThrow(/not a component ID/);
    expect(() => newComponent(root, 'nowhere', 'faq.list')).toThrow(/no components\/order.json/);
  });

  it('names a component file in PascalCase', () => {
    expect(pascalCase('features.grid')).toBe('FeaturesGrid');
    expect(pascalCase('shop.product-grid')).toBe('ShopProductGrid');
  });
});
