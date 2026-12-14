/**
 * Proof that the kit website check (shared/kit-websites.ts) stops a release whose kits do not build as websites, and
 * lets one through whose kits do, on real production builds: too slow for `npm test`, so a command of its own.
 *
 *   npm run test:kit-websites
 *
 * 1. Broadsheet's Weekly kit, fixed in #230, builds, with every public page it has.
 * 2. Barrow's Form & Grain kit, which has a shop, builds offline from its sample products.
 * 3. Broadsheet's release with the header's submenu rules put back as #230 found them (`:has(> a)`) fails at its
 *    build stage, naming the theme, the kit, the error Svelte's CSS parser gave SvelteKit's build, and the built
 *    stylesheet with the empty `:has()` Lightning CSS minified the rule to.
 *
 * It needs the template's packages once (network), in `.tmp/kit-websites/proof/`, and nothing else: no account, no
 * store, no key.
 */
import { join } from 'node:path';
import type { AuthoredPack } from '@catalogue/pack';
import { PUBLISHED_THEMES } from '../themes/index';
import { releaseOf } from '../shared/release';
import { buildKitWebsites, KitWebsiteFailure, missingPages } from '../shared/kit-websites';

process.env.TZ = 'UTC';
const root = process.cwd();
const work = join(root, '.tmp', 'kit-websites', 'proof');
const theme = (id: string): AuthoredPack => {
  const found = PUBLISHED_THEMES.find((t) => t.id === id);
  if (!found) throw new Error(`No published theme has the ID ${id}.`);
  return found;
};

/** The #230 header: each submenu rule's `:has(> :global(a))` back as `:has(> a)`, which Svelte scopes to nothing. */
function brokenBroadsheet(): AuthoredPack {
  const authored = theme('broadsheet');
  let reverted = 0;
  const components = authored.components.map((def) => {
    if (def.componentId !== 'shell.header') return def;
    const source = (def.source ?? '').replace(/:has\(> :global\(a\)\)/g, () => {
      reverted++;
      return ':has(> a)';
    });
    return { ...def, source };
  });
  if (reverted < 4) throw new Error(`Broadsheet's header has ${reverted} of the four submenu rules #230 fixed: update this proof.`);
  return { ...authored, components };
}

const results: string[] = [];
let failed = false;
const check = (ok: boolean, line: string) => {
  results.push(`${ok ? '✓' : '✗'} ${line}`);
  if (!ok) failed = true;
};

for (const [id, kit, expected] of [
  ['broadsheet', 'weekly', ['/', '/support/', '/stories/']],
  ['barrow', 'form-and-grain', ['/', '/products/oak-coffee-table/']]
] as const) {
  try {
    const [built] = await buildKitWebsites(await releaseOf(theme(id), root), { work: join(work, id), kits: [kit], root, log: console.log });
    // Read from the built website itself, not from the list of pages the check expected.
    const missing = [...new Set([...expected.filter((route) => !built.routes.includes(route)), ...missingPages(join(work, id, 'site'), [...expected, ...built.routes])])];
    check(!missing.length, `${id} ${kit} builds as a website with ${built.routes.length} public pages${missing.length ? `, but not ${missing.join(', ')}` : ''}`);
  } catch (e) {
    check(false, `${id} ${kit} does not build: ${(e as Error).message}`);
  }
}

try {
  await buildKitWebsites(await releaseOf(brokenBroadsheet(), root), { work: join(work, 'broadsheet-broken'), kits: ['weekly'], root });
  check(false, 'the broken Broadsheet header built, and would qualify');
} catch (e) {
  // Svelte's CSS parser's own error, as SvelteKit's build printed it, and the stylesheet the check found it in.
  const named =
    e instanceof KitWebsiteFailure &&
    e.theme === 'broadsheet' &&
    e.kit.id === 'weekly' &&
    e.stage === 'build' &&
    /InternalCompileError: Expected a valid CSS identifier/.test(e.message) &&
    /css_expected_identifier in \.svelte-kit\/output\/.+\.css at \d+: .*:has\(\)/.test(e.message);
  check(named, `the broken Broadsheet header stops the release${named ? '' : `, but not as expected: ${(e as Error).message}`}`);
  if (named) console.log(`  It reads: broadsheet: ${(e as Error).message.split('\n').slice(0, 4).join('\n  ')}`);
}

console.log(`\n${results.join('\n')}`);
process.exitCode = failed ? 1 : 0;
