/**
 * Build every published theme (PUBLISHED_THEMES, themes/index.ts) into the files the catalogue offers: its release
 * built through the pinned Builder with thumbnails, `pack.json` signed and packed as a `.sopack`, installed back through
 * the Builder's installed-theme path, and its catalogue screenshots (scripts/catalogue-screenshots.ts). Each theme is
 * written to `dist/sopack/<id>/`:
 *
 *   <id>-<version>.sopack          the release, as the Builder installs it
 *   <id>-<version>.sopack.sha256   its SHA-256, as `sha256sum -c` reads it
 *   screenshots/*.png              its catalogue screenshots
 *   release.json                   the archive's size and SHA-256, the manifest digest a project pins, the key it was
 *                                  signed with, whether it is publishable, the commits it was built from, and each
 *                                  screenshot's size, SHA-256 and alt text
 *
 *   npm run sopack                           every published theme
 *   npm run sopack -- --only <id>            one of them
 *   npm run sopack -- --smoke                Foundation under another ID, into .tmp/sopack-smoke/ (the whole path, while
 *                                            no theme is published)
 *   npm run sopack -- --reproducible         build each release twice, from empty thumbnail caches, and fail unless the
 *                                            two archives are the same bytes
 *   npm run sopack -- --build-only           build the releases and screenshots into .tmp/sopack/ and stop: no key is read
 *   npm run sopack -- --sign-only            sign, pack and check what --build-only built, and write the output
 *   npm run sopack -- --out <dir>            write somewhere other than dist/sopack/ (or .tmp/sopack-smoke/)
 *
 * The release key is SiteOrigin's Ed25519 key, given as PEM in SOPACK_RELEASE_KEY or in the file `--key-file` names,
 * under `--key-id` (siteorigin-2026 unless given); it must be the key the pinned Builder trusts under that ID. Without
 * one, releases are signed with this repository's test key and are not publishable: the command says so, and
 * `--require-production` fails instead. SOPACK_RELEASE_KEY is taken out of the environment before anything else runs,
 * so the browser that draws thumbnails and screenshots never inherits it; CI goes further and gives it only to a
 * `--sign-only` step.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { PACK_MANIFEST, type AuthoredPack } from '@catalogue/pack';
import { FOUNDATION_PACK, PUBLISHED_THEMES } from '../themes/index';
import { stageRelease } from '../shared/build';
import { releaseFailure } from '../shared/release';
import { releaseProblems, siteThemeProblems } from '../shared/builder-requirements';
import { difference, installed, packRelease, signingKey, smokeTheme, type Packed, type SigningKey } from '../shared/sopack';
import type { CatalogueScreenshot } from './catalogue-screenshots';

// First, before anything can start a process that would inherit it.
const keyFromEnv = process.env.SOPACK_RELEASE_KEY;
delete process.env.SOPACK_RELEASE_KEY;

const root = process.cwd();
const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`--${name} needs a value.`);
  return value;
};
const flag = (name: string) => args.includes(`--${name}`);
const smoke = flag('smoke');
const only = opt('only');
const buildOnly = flag('build-only');
const signOnly = flag('sign-only');
const reproducible = flag('reproducible');
if (buildOnly && signOnly) throw new Error('Pass --build-only or --sign-only, not both.');
if (smoke && only) throw new Error('--smoke packs its own theme: leave --only out.');
const work = join(root, '.tmp', smoke ? 'sopack-smoke-work' : 'sopack');
const out = resolve(root, opt('out') ?? (smoke ? join('.tmp', 'sopack-smoke') : join('dist', 'sopack')));
const github = !!process.env.GITHUB_ACTIONS;

const themes: AuthoredPack[] = smoke ? [smokeTheme(FOUNDATION_PACK)] : PUBLISHED_THEMES.filter((t) => !only || t.id === only);
if (only && !themes.length) throw new Error(`No published theme has the ID "${only}" (PUBLISHED_THEMES, themes/index.ts).`);
if (!themes.length) {
  console.log('No theme is published yet (PUBLISHED_THEMES in themes/index.ts is empty): nothing to pack. `npm run sopack -- --smoke` runs the whole path on a stand-in.');
  process.exit(0);
}

// The key is settled before anything is built, so a key that is set up wrong fails at once.
const key: SigningKey | null = buildOnly
  ? null
  : signingKey({ privateKeyPem: opt('key-file') ? readFileSync(opt('key-file')!, 'utf8') : keyFromEnv, keyId: opt('key-id'), requireProduction: flag('require-production') });
if (key && !key.production) {
  const say = `Signed with this repository's test key (${key.keyId}), not SiteOrigin's release key: the output is not publishable.`;
  console.warn(github ? `::warning title=Test key::${say}` : `⚠ ${say}`);
}

/** What the build step leaves for the signing step, in `.tmp/sopack/<id>/build.json`. */
interface Built {
  id: string;
  name: string;
  version: string;
  /** The release folders: one, or two to compare. */
  passes: string[];
  screenshots: CatalogueScreenshot[];
}

const git = (...a: string[]) => {
  try {
    return execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

/** Build `theme`'s release (twice, with `--reproducible`) and its screenshots into `.tmp/sopack/<id>/`. */
async function build(theme: AuthoredPack, browser: import('playwright').Browser): Promise<void> {
  // What the Builder's own release build checks, and the components and layouts it asks a site's theme for.
  const problems = [...(await releaseProblems(theme, root)), ...(await siteThemeProblems(theme))];
  if (problems.length) throw new Error(`not ready to publish:\n    ${problems.join('\n    ')}`);
  const dir = join(work, theme.id);
  rmSync(dir, { recursive: true, force: true });
  const passes: string[] = [];
  let first: Awaited<ReturnType<typeof stageRelease>> | undefined;
  for (let n = 1; n <= (reproducible ? 2 : 1); n++) {
    // Each pass draws every thumbnail afresh: a cached one would hide a renderer that draws differently each time.
    const release = join(dir, `pass-${n}`, theme.id);
    const staged = await stageRelease(theme, root, release, { require: true, cache: join(dir, `pass-${n}-previews`) });
    first ??= staged;
    passes.push(release);
    console.log(`  ${theme.id} pass ${n}: ${staged.previews} previews, digest ${staged.digest.slice(0, 12)}`);
  }
  const { catalogueScreenshots } = await import('./catalogue-screenshots');
  const screenshots = await catalogueScreenshots(first!.release, dir, browser);
  const { pack } = first!.release;
  writeFileSync(join(dir, 'build.json'), JSON.stringify({ id: pack.id, name: pack.name, version: pack.version, passes, screenshots } satisfies Built, null, 2) + '\n');
}

/** Sign, pack and install-check what `build` left for `theme`, and write its output folder. */
async function sign(theme: AuthoredPack, key: SigningKey): Promise<string> {
  const dir = join(work, theme.id);
  if (!existsSync(join(dir, 'build.json'))) throw new Error(`nothing built in ${dir}: run --build-only first.`);
  const built = JSON.parse(readFileSync(join(dir, 'build.json'), 'utf8')) as Built;
  if (built.id !== theme.id) throw new Error(`${dir}/build.json is ${built.id}'s.`);
  if (reproducible && built.passes.length < 2) throw new Error('it was built once, so there is nothing to compare: build it with --build-only --reproducible.');
  const packs: { packed: Packed; dir: string }[] = [];
  for (const release of built.passes) {
    const packed = await packRelease(release, built.id, key);
    const file = `${release}.sopack`;
    writeFileSync(file, packed.archive);
    await installed(file, key, { id: built.id, version: built.version, manifestDigest: packed.manifestDigest });
    packs.push({ packed, dir: release });
  }
  if (packs.length === 2) {
    const differs = difference(packs[0], packs[1]);
    if (differs) throw new Error(`two builds of the same commit are not the same archive: ${differs}`);
  }
  const [{ packed, dir: release }] = packs;
  const manifest = JSON.parse(readFileSync(join(release, PACK_MANIFEST), 'utf8')) as { format: number; schemaVersion: number };
  const archive = `${built.id}-${built.version}.sopack`;
  // Written beside the output, and put in place whole only once every file is there.
  const stage = join(out, '.staging', built.id);
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(join(stage, 'screenshots'), { recursive: true });
  writeFileSync(join(stage, archive), packed.archive);
  writeFileSync(join(stage, `${archive}.sha256`), `${packed.sha256}  ${archive}\n`);
  for (const s of built.screenshots) copyFileSync(join(dir, s.path), join(stage, s.path));
  const record = {
    id: built.id,
    name: built.name,
    version: built.version,
    format: manifest.format,
    schemaVersion: manifest.schemaVersion,
    archive: { path: archive, bytes: packed.archive.length, sha256: packed.sha256 },
    manifestDigest: packed.manifestDigest,
    keyId: key.keyId,
    publishable: key.production,
    reproducible: packs.length === 2,
    source: { commit: git('rev-parse', 'HEAD'), dirty: git('status', '--porcelain') !== '', builder: git('-C', 'builder', 'rev-parse', 'HEAD') },
    screenshots: built.screenshots
  };
  writeFileSync(join(stage, 'release.json'), JSON.stringify(record, null, 2) + '\n');
  rmSync(join(out, built.id), { recursive: true, force: true });
  renameSync(stage, join(out, built.id));
  rmSync(join(out, '.staging'), { recursive: true, force: true });
  return `${built.id} ${built.version}: ${basename(archive)}, ${packed.archive.length} bytes, sha256 ${packed.sha256.slice(0, 12)}, manifest ${packed.manifestDigest.slice(0, 12)}, signed with ${key.keyId}${key.production ? '' : ' (not publishable)'}${packs.length === 2 ? ', the same bytes built twice' : ''} → ${join(out, built.id)}`;
}

const failures: string[] = [];
const started = Date.now();
const browser = signOnly ? null : await (await import('playwright')).chromium.launch();
try {
  for (const theme of themes) {
    try {
      if (browser) await build(theme, browser);
      if (key) console.log(await sign(theme, key));
      else console.log(`${theme.id}: built into ${join(work, theme.id)}; sign it with --sign-only.`);
    } catch (e) {
      const failure = releaseFailure(theme, e);
      failures.push(failure);
      console.error(github ? `::error title=${theme.id} sopack::${failure.replace(/\n/g, '%0A')}` : `✗ ${failure}`);
    }
  }
} finally {
  await browser?.close();
}
console.log(`${themes.length - failures.length} of ${themes.length} theme${themes.length === 1 ? '' : 's'} done in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
if (failures.length) process.exitCode = 1;
