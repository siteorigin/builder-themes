/**
 * The kit website check (#233, shared/kit-websites.ts) without building anything: the template's store rule it turns
 * on for an offline shop, the built page each public route must have, and how a failed build is read back into the
 * theme, kit, stage and compiler error. `npm run test:kit-websites` runs the real builds.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SiteKit } from '@catalogue/content';
import type { ThemePack } from '@catalogue/pack';
import { buildKitWebsites, builtPageFile, compilerError, editorMarkupIn, failingStylesheet, KitWebsiteFailure, missingPages, shopSampleRoutes, TEMPLATE_DIR, viteConfigFor } from '../shared/kit-websites';

const root = process.cwd();
let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'kit-websites-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const put = (rel: string, data = 'x') => {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), data);
};

describe("the template's store rule", () => {
  const source = readFileSync(join(root, TEMPLATE_DIR, 'vite.config.js'), 'utf8');
  const samples = ['/collections/sample-1/', '/products/sample-1/'];
  /** The handler the config gives the build for a page it could not make, wrapped as it is for a kit's sample shop. */
  const handler = (config: string) => {
    const added = config.slice(config.indexOf('// Added by the kit website check'));
    const notAhead = ({ status, path, message }: { status: number; path: string; message: string }) => {
      if (status !== 404 || !/^\/(?:products|collections)\/[\w-]+\/?$/.test(path)) throw new Error(message);
    };
    return new Function(`${added}\nreturn offlineSamples;`)()(notAhead) as (details: { status: number; path: string; message: string }) => void;
  };

  it('is left as it is for a kit with no shop', () => {
    expect(viteConfigFor(source, null)).toBe(source);
  });

  it("is turned on for a kit's sample shop, its errors passed through the sample addresses, and nothing else changed", () => {
    const shop = viteConfigFor(source, samples);
    expect(shop).toContain("command === 'build' && settings.deployTarget !== 'node' ? { prerender: { handleUnseenRoutes: unseenRoutes, handleHttpError: offlineSamples(notAhead(publishedBase(settings))),");
    const [head] = shop.split('\n// Added by the kit website check');
    expect(
      head
        .replace("settings.deployTarget !== 'node' ? { prerender:", "settings.storefront && settings.deployTarget !== 'node' ? { prerender:")
        .replace('offlineSamples(notAhead(publishedBase(settings)))', 'notAhead(publishedBase(settings))')
    ).toBe(source);
  });

  it("lets the sample shop's own addresses alone go unmade, and fails a link to any other product or collection", () => {
    const pass = handler(viteConfigFor(source, samples));
    expect(() => pass({ status: 404, path: '/products/sample-1/', message: '404 /products/sample-1/' })).not.toThrow();
    expect(() => pass({ status: 404, path: '/collections/sample-1', message: '404 /collections/sample-1' })).not.toThrow();
    expect(() => pass({ status: 404, path: '/products/oak-cofee-table/', message: '404 /products/oak-cofee-table/ (linked from /)' })).toThrow('404 /products/oak-cofee-table/ (linked from /)');
    // A sample's address still goes through the template's own rule: only a missing page there passes.
    expect(() => pass({ status: 500, path: '/products/sample-1/', message: '500 /products/sample-1/' })).toThrow('500 /products/sample-1/');
  });

  it('stops the check when the pinned template no longer has the rule, or has it more than once', () => {
    expect(() => viteConfigFor('export default {}', samples)).toThrow("the template's vite.config.js no longer sets the store's prerender rules");
    const rule = "command === 'build' && settings.storefront && settings.deployTarget !== 'node' ? { prerender:";
    expect(() => viteConfigFor(`${source}\n// ${rule}`, samples)).toThrow("no longer sets the store's prerender rules");
    expect(() => viteConfigFor(source.replace('handleHttpError: notAhead(publishedBase(settings))', 'handleHttpError: notAhead(base)'), samples)).toThrow(
      "no longer sets the store's prerender rules"
    );
  });

  it("names Studio's own sample products and collections, and the site's, by their addresses", () => {
    const routes = shopSampleRoutes({ site: {}, assets: { assets: {} } } as unknown as Parameters<typeof shopSampleRoutes>[0]);
    expect(routes).toContain('/products/sample-1/');
    expect(routes).toContain('/collections/sample-1/');
    expect(routes.every((r) => /^\/(products|collections)\/[\w-]+\/$/.test(r))).toBe(true);
  });
});

describe('the pages a built website must have', () => {
  it('is each route as a folder with an index.html, as the template builds every page', () => {
    expect(builtPageFile('/')).toBe(join('build', 'index.html'));
    expect(builtPageFile('/stories/')).toBe(join('build', 'stories', 'index.html'));
    expect(builtPageFile('/stories/the-long-read/')).toBe(join('build', 'stories', 'the-long-read', 'index.html'));
  });

  it('finds a route missing when its page is absent, empty or not a file', () => {
    put('build/index.html', '<!doctype html>');
    put('build/stories/index.html', '');
    mkdirSync(join(dir, 'build', 'about', 'index.html'), { recursive: true });
    expect(missingPages(dir, ['/', '/stories/', '/about/', '/support/'])).toEqual(['/stories/', '/about/', '/support/']);
  });
});

describe("a failed build's error", () => {
  it("starts at Vite's account of the failure, past the warnings before it, without the terminal's colours", () => {
    const output = [
      '\u001b[33m[vite-plugin-svelte] src/lib/Hero.svelte:3:1 a11y_missing_attribute\u001b[39m',
      'vite v8.3.8 building for production...',
      '✓ 312 modules transformed.',
      '\u001b[31merror during build:\u001b[39m',
      '[InternalCompileError: Expected a valid CSS identifier',
      'https://svelte.dev/e/css_expected_identifier] {',
      "  code: 'css_expected_identifier',"
    ].join('\n');
    expect(compilerError(output)).toBe(["error during build:", '[InternalCompileError: Expected a valid CSS identifier', 'https://svelte.dev/e/css_expected_identifier] {', "  code: 'css_expected_identifier',"].join('\n    '));
  });

  it('takes an error a tool printed when Vite gives no account, and cuts a long line short', () => {
    const output = `building\n✘ [ERROR] Could not resolve "#lib/x"\n${'a'.repeat(400)}\ndone`;
    const read = compilerError(output).split('\n    ');
    expect(read[0]).toBe('✘ [ERROR] Could not resolve "#lib/x"');
    expect(read[1]).toBe(`${'a'.repeat(300)}…`);
  });

  it("prefers Vite's account to a tool's error printed before it, and knows each tool's mark on its own", () => {
    expect(compilerError('✘ [ERROR] first\nmore\nerror during build:\nRollupError: x', 2)).toBe('error during build:\n    RollupError: x');
    expect(compilerError('ok\n✘ Could not resolve\nnext', 1)).toBe('✘ Could not resolve');
    expect(compilerError('ok\n[ERROR] Could not resolve\nnext', 1)).toBe('[ERROR] Could not resolve');
    expect(compilerError('ok\nTypeError: x is not a function\nnext', 1)).toBe('TypeError: x is not a function');
  });

  it('is the last lines when nothing in the output starts an account of the failure', () => {
    expect(compilerError(Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n'), 3)).toBe('line 17\n    line 18\n    line 19');
    expect(compilerError('')).toBe('it said nothing');
  });

  it('names the built stylesheet a CSS error is in, with the rule around it, read with the parser in the build’s node_modules', async () => {
    // A parser in the build's node_modules (this repository's Svelte here; the build has the template's own).
    mkdirSync(join(dir, 'node_modules'), { recursive: true });
    symlinkSync(join(root, 'node_modules', 'svelte'), join(dir, 'node_modules', 'svelte'), 'dir');
    put('.svelte-kit/output/server/_app/immutable/assets/_page.css', '.a{color:red}');
    put('.svelte-kit/output/server/_app/immutable/assets/_layout.css', '.so-header__sub:where(.so-header__group:has():focus-within){display:block}');
    const found = await failingStylesheet(dir, "error during build:\n  code: 'css_expected_identifier',");
    expect(found).toMatch(/^css_expected_identifier in \.svelte-kit\/output\/server\/_app\/immutable\/assets\/_layout\.css at \d+: …\.so-header__sub:where\(\.so-header__group:has\(\):focus-within/);
    // An error that is not about CSS is not looked for in the stylesheets.
    expect(await failingStylesheet(dir, 'error during build:\nRollupError: Could not resolve')).toBeUndefined();
  });
});

describe("the editor's own markup in a built website", () => {
  it('finds the editor’s attributes, bridge or a code marker in a page or script, and nothing in a clean one', () => {
    put('build/index.html', '<!doctype html><p class="lead">Data so node: the words alone</p>');
    put('build/about/index.html', '<div data-so-node="n1">About</div>');
    put('build/_app/immutable/chunks/a.js', 'const x = "siteorigin-bridge";');
    put('build/_app/immutable/chunks/b.js', 'export const y = 1;');
    put('build/notes.txt', 'data-so-node="n2"');
    expect(editorMarkupIn(dir)).toEqual(['build/_app/immutable/chunks/a.js', 'build/about/index.html']);
  });
});

describe('the release', () => {
  it('records a release as built only after its kits have built as websites', () => {
    const source = readFileSync(join(root, 'scripts', 'sopack-run.ts'), 'utf8');
    const build = source.slice(source.indexOf('async function build('), source.indexOf('async function sign('));
    const gate = build.indexOf('await atCommitTime(root, () => buildKitWebsites(first.release');
    expect(gate).toBeGreaterThan(0);
    expect(gate).toBeLessThan(build.indexOf("writeFileSync(join(dir, 'build.json')"));
  });
});

describe('the kits it builds', () => {
  const kit = (id: string) => ({ id, name: id[0].toUpperCase() + id.slice(1), pages: [] }) as unknown as SiteKit;
  const release = { pack: { id: 'mytheme', siteKits: [kit('one')] } as unknown as ThemePack, files: new Map(), bytes: new Map() };

  it('refuses a kit the release does not have before building anything', async () => {
    await expect(buildKitWebsites(release, { work: dir, kits: ['two'], root })).rejects.toThrow('it has no site kit two.');
    expect(readdirSync(dir)).toEqual([]);
  });

  it('names a stage with no output to point to without a log line', () => {
    const failure = new KitWebsiteFailure('mytheme', kit('one'), 'generate', 'the release has no font file a.woff2 for static/fonts/a.woff2');
    expect(failure.message).toBe('the One site kit (one) does not build as a website, at its generate stage: the release has no font file a.woff2 for static/fonts/a.woff2');
  });

  it('names the theme, the kit, the stage and the error, and where the whole output is', () => {
    const failure = new KitWebsiteFailure('broadsheet', kit('weekly'), 'build', "css_expected_identifier in _layout.css at 12: …:has()…", '/logs/weekly.log');
    expect([failure.theme, failure.kit.id, failure.stage]).toEqual(['broadsheet', 'weekly', 'build']);
    expect(failure.message).toBe("the Weekly site kit (weekly) does not build as a website, at its build stage: css_expected_identifier in _layout.css at 12: …:has()…\n  The whole output: /logs/weekly.log");
  });
});
