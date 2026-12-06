/**
 * `npm run new-theme` and `npm run new-component`: a scaffolded theme registers itself, meets the theme contract,
 * builds into a release the Builder loads, passes the checks every theme's content and components are held to, and
 * takes a scaffolded component that compiles and keeps to the contract.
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
import { listThemes, registerPacks } from '@catalogue/index';
import { componentProblems, contentProblems } from './helpers/theme-checks';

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
  for (const f of ['tokens.ts', 'base.css.ts', 'contrast.ts', 'fonts.ts', 'components/shell.header', 'components/shell.footer'])
    cpSync(join(repo, 'themes', 'foundation', f), join(root, 'themes', 'foundation', f), { recursive: true });
  writeFileSync(join(root, 'themes', 'bundled.ts'), 'export const BUNDLED_THEMES = [];\n');
  writeFileSync(
    join(root, 'themes', 'index.ts'),
    "import type { AuthoredPack } from '@catalogue/pack';\nimport { BUNDLED_THEMES } from './bundled';\n\n/** Private themes. */\nexport const PRIVATE_THEMES: AuthoredPack[] = [\n];\n\nexport const THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PRIVATE_THEMES];\n"
  );
  return root;
}

describe('new-theme and new-component', () => {
  it('scaffold a theme that registers, meets the contract, builds and loads, with a component that keeps to it', async () => {
    const root = stage();
    const files = newTheme(root, 'studio-north', 'Studio North');
    expect(files).toContain('themes/index.ts');
    for (const folder of Object.keys(CONTENT_FOLDERS)) expect(existsSync(join(root, 'themes', 'studio-north', folder, 'README.md')), folder).toBe(true);
    // Its own header and footer, so the Builder can make a site on it.
    expect(JSON.parse(readFileSync(join(root, 'themes', 'studio-north', 'components', 'order.json'), 'utf8'))).toEqual(['shell.header', 'shell.footer']);
    // Without Foundation's review cases, which show Foundation's sample pictures.
    for (const shell of ['shell.header', 'shell.footer']) expect(JSON.parse(readFileSync(join(root, 'themes', 'studio-north', 'components', shell, 'fixtures.json'), 'utf8'))).toEqual({});
    const index = readFileSync(join(root, 'themes', 'index.ts'), 'utf8');
    expect(index).toContain("import { BUNDLED_THEMES } from './bundled';\nimport { STUDIO_NORTH_PACK } from './studio-north';\n");
    expect(index).toContain('export const PRIVATE_THEMES: AuthoredPack[] = [\n  STUDIO_NORTH_PACK,\n];');

    newComponent(root, 'studio-north', 'hero.quiet-split');
    const dir = join(root, 'themes', 'studio-north', 'components', 'hero.quiet-split');
    expect(existsSync(join(dir, 'HeroQuietSplit.svelte'))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, 'fixtures.json'), 'utf8'))).toEqual({});
    expect(JSON.parse(readFileSync(join(root, 'themes', 'studio-north', 'components', 'order.json'), 'utf8'))).toEqual(['shell.header', 'shell.footer', 'hero.quiet-split']);

    const { STUDIO_NORTH_PACK: pack } = (await import(pathToFileURL(join(root, 'themes', 'studio-north', 'index.ts')).href)) as { STUDIO_NORTH_PACK: AuthoredPack };
    expect(pack.id).toBe('studio-north');
    expect(pack.components.map((c) => c.id)).toEqual(['studio-north.shell.header', 'studio-north.shell.footer', 'studio-north.hero.quiet-split']);
    expect(themeContractProblems(pack)).toEqual([]);
    for (const c of pack.components) expect(componentPortabilityProblems(c, classesIn(pack.baseCss)), c.componentId).toEqual([]);
    const component = pack.components[2];
    for (const generate of ['server', 'client'] as const) expect(compile(component.source!, { filename: 'HeroQuietSplit.svelte', generate, runes: true }).warnings.map((w) => w.code)).toEqual([]);

    const out = mkdtempSync(join(repo, '.tmp', 'scaffold-release-'));
    dirs.push(out);
    const { pack: built, files: release } = buildPack(pack, repo);
    writeRelease(join(out, built.id), built, release);
    // Loaded as a bundled pack: the Builder's loader refuses code components in a pack a person installs.
    const loaded = await loadPackDir(join(out, built.id), { dir: out, source: 'bundled' });
    expect(loaded.pack.components.map((c) => c.componentId)).toEqual(['shell.header', 'shell.footer', 'hero.quiet-split']);

    // With no content yet it passes every check a theme's content and components are held to, with nothing to fail.
    const previous = listThemes();
    registerPacks([loaded.pack]);
    try {
      expect(contentProblems(loaded.pack)).toEqual([]);
      expect(componentProblems(pack)).toEqual([]);
    } finally {
      registerPacks(previous);
    }
  });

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

  it('refuses a taken theme ID, a bad ID, and a component that exists', () => {
    const root = stage();
    expect(() => newTheme(root, 'foundation', 'Again')).toThrow(/already exists/);
    expect(() => newTheme(root, 'Bad_Id', 'Bad')).toThrow(/not a theme ID/);
    expect(() => newTheme(root, 'bundled', 'Bundled')).toThrow(/clash with themes\/bundled.ts/);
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
