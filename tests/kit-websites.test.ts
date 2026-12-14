/**
 * The kit website check (#233, shared/kit-websites.ts) without building anything: the template's store rule it turns
 * on for an offline shop, the built page each public route must have, and how a failed build is read back into the
 * theme, kit, stage and compiler error. `npm run test:kit-websites` runs the real builds.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SiteKit } from '@catalogue/content';
import type { ThemePack } from '@catalogue/pack';
import { buildKitWebsites, builtPageFile, compilerError, failingStylesheet, KitWebsiteFailure, missingPages, TEMPLATE_DIR, viteConfigFor } from '../shared/kit-websites';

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

  it('is left as it is for a kit with no shop', () => {
    expect(viteConfigFor(source, false)).toBe(source);
  });

  it("is turned on, and nothing else changed, for a kit with a shop and no store", () => {
    const shop = viteConfigFor(source, true);
    expect(shop).not.toBe(source);
    expect(shop).toContain("command === 'build' && settings.deployTarget !== 'node' ? { prerender: { handleUnseenRoutes: unseenRoutes, handleHttpError: notAhead(");
    expect(shop.replace("settings.deployTarget !== 'node' ? { prerender:", "settings.storefront && settings.deployTarget !== 'node' ? { prerender:")).toBe(source);
  });

  it('stops the check when the pinned template no longer has the rule where it expects it', () => {
    expect(() => viteConfigFor('export default {}', true)).toThrow("the template's vite.config.js no longer sets the store's prerender rules");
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

  it('is the last lines when nothing in the output starts an account of the failure', () => {
    expect(compilerError(Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n'), 3)).toBe('line 17\n    line 18\n    line 19');
    expect(compilerError('')).toBe('it said nothing');
  });

  it('names the built stylesheet a CSS error is in, with the rule around it, read with the template’s own parser', async () => {
    // The parser the template installs, as the build has it in its node_modules.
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

describe('the kits it builds', () => {
  const kit = (id: string) => ({ id, name: id[0].toUpperCase() + id.slice(1), pages: [] }) as unknown as SiteKit;
  const release = { pack: { id: 'mytheme', siteKits: [kit('one')] } as unknown as ThemePack, files: new Map(), bytes: new Map() };

  it('refuses a kit the release does not have before building anything', async () => {
    await expect(buildKitWebsites(release, { work: dir, kits: ['two'], root })).rejects.toThrow('it has no site kit two.');
  });

  it('names the theme, the kit, the stage and the error, and where the whole output is', () => {
    const failure = new KitWebsiteFailure('broadsheet', kit('weekly'), 'build', "css_expected_identifier in _layout.css at 12: …:has()…", '/logs/weekly.log');
    expect([failure.theme, failure.kit.id, failure.stage]).toEqual(['broadsheet', 'weekly', 'build']);
    expect(failure.message).toBe("the Weekly site kit (weekly) does not build as a website, at its build stage: css_expected_identifier in _layout.css at 12: …:has()…\n  The whole output: /logs/weekly.log");
  });
});
