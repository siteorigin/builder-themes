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
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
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
// The date a release draws (a `{year}`) is read in UTC, whatever the machine's own time zone.
process.env.TZ = 'UTC';

const root = process.cwd();
const git = (...a: string[]) => {
  try {
    return execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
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
// Each theme's folder in `out` is replaced whole: inside the repository, only somewhere built output goes. Compared as
// the folders really are, so a link (dist/x → themes/) cannot lead it into the sources.
const real = (path: string): string => {
  if (existsSync(path)) return realpathSync.native(path);
  const parent = dirname(path);
  return parent === path ? path : join(real(parent), basename(path));
};
const within = (dir: string, path: string) => {
  const r = relative(real(dir), real(path));
  return r !== '..' && !r.startsWith(`..${sep}`) && !isAbsolute(r);
};
const builtOutput = within(join(root, 'dist'), out) || within(join(root, '.tmp'), out);
if ((within(root, out) && !builtOutput) || within(work, out) || within(out, work))
  throw new Error(`--out ${out} would overwrite this repository's own files or the build's working folder: name a folder under dist/ or .tmp/ (not .tmp itself), or outside the repository.`);
/** Whether `path` (as it really is) is in this checkout and git tracks anything in it; when git cannot say, it is. */
const holdsTracked = (path: string) => {
  const inside = relative(real(root), real(path));
  if (inside === '..' || inside.startsWith(`..${sep}`) || isAbsolute(inside)) return false;
  return git('ls-files', '--', inside || '.') !== '';
};
// The working folder is cleared before each build, so it must really be a folder of .tmp/ and hold nothing tracked.
if (!within(join(root, '.tmp'), work) || holdsTracked(work)) throw new Error(`${work} is not a folder of this repository's .tmp/, so it is not cleared.`);
const github = !!process.env.GITHUB_ACTIONS;
const requireProduction = flag('require-production');

const themes: AuthoredPack[] = smoke ? [smokeTheme(FOUNDATION_PACK)] : PUBLISHED_THEMES.filter((t) => !only || t.id === only);
if (only && !themes.length) throw new Error(`No published theme has the ID "${only}" (PUBLISHED_THEMES, themes/index.ts).`);
if (!themes.length) {
  // A run meant to sign releases for publishing that signs nothing is not a success.
  if (requireProduction) throw new Error('No theme is published yet (PUBLISHED_THEMES in themes/index.ts is empty): there is nothing to sign with the release key.');
  console.log('No theme is published yet (PUBLISHED_THEMES in themes/index.ts is empty): nothing to pack. `npm run sopack -- --smoke` runs the whole path on a stand-in.');
  process.exit(0);
}

// The key is settled before anything is built, so a key that is set up wrong fails at once.
const key: SigningKey | null = buildOnly
  ? null
  : signingKey({ privateKeyPem: opt('key-file') ? readFileSync(opt('key-file')!, 'utf8') : keyFromEnv, keyId: opt('key-id'), requireProduction });
if (key && !key.production) {
  const say = `Signed with this repository's test key (${key.keyId}), not SiteOrigin's release key: the output is not publishable.`;
  console.warn(github ? `::warning title=Test key::${say}` : `⚠ ${say}`);
}

/** What the build step leaves for the signing step, in `.tmp/sopack/<id>/build.json`. */
interface Built {
  id: string;
  name: string;
  version: string;
  /** How many times the release was built: once, or twice to compare (`pass-<n>/<id>/`). */
  passes: number;
  /** Each pass's manifest digest, as it was built: what is signed must still be it. */
  digests: string[];
  /** What it was built from, which the signing step must still be at. */
  source: Source;
  screenshots: CatalogueScreenshot[];
}

interface Source {
  commit: string | null;
  dirty: boolean;
  builder: string | null;
}

const source = (): Source => ({ commit: git('rev-parse', 'HEAD'), dirty: git('status', '--porcelain') !== '', builder: git('-C', 'builder', 'rev-parse', 'HEAD') });
const passDir = (dir: string, n: number, id: string) => join(dir, `pass-${n}`, id);

/**
 * Run `fn` with the clock set to noon (UTC) on the day of the commit being built, moving on in real time from there, so
 * anything a release draws from the date (a `{year}` in a copyright line) is the commit's, and two builds of one commit
 * agree whenever they run. Only what reads the time of day is moved: how long things take is measured as before.
 */
async function atCommitTime<T>(fn: () => Promise<T>): Promise<T> {
  const seconds = Number(git('log', '-1', '--format=%ct', 'HEAD'));
  if (!seconds) return fn();
  const RealDate = Date;
  const offset = (Math.floor(seconds / 86400) * 86400 + 43200) * 1000 - RealDate.now();
  class CommitDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length) super(...(args as [number]));
      else super(RealDate.now() + offset);
    }
    static override now() {
      return RealDate.now() + offset;
    }
  }
  globalThis.Date = CommitDate as DateConstructor;
  try {
    return await fn();
  } finally {
    globalThis.Date = RealDate;
  }
}

/** Build `theme`'s release (twice, with `--reproducible`) and its screenshots into `.tmp/sopack/<id>/`. */
async function build(theme: AuthoredPack, browser: import('playwright').Browser): Promise<void> {
  // What the Builder's own release build checks, and the components and layouts it asks a site's theme for.
  const dir = join(work, theme.id);
  // An earlier build is gone before anything else, so a build that fails leaves nothing behind to sign.
  rmSync(dir, { recursive: true, force: true });
  const problems = [...(await releaseProblems(theme, root)), ...(await siteThemeProblems(theme))];
  if (problems.length) throw new Error(`not ready to publish:\n    ${problems.join('\n    ')}`);
  const from = source();
  const passes = reproducible ? 2 : 1;
  const { first, digests, screenshots } = await atCommitTime(async () => {
    let first: Awaited<ReturnType<typeof stageRelease>> | undefined;
    const digests: string[] = [];
    for (let n = 1; n <= passes; n++) {
      // Each pass draws every thumbnail afresh: a cached one would hide a renderer that draws differently each time.
      const staged = await stageRelease(theme, root, passDir(dir, n, theme.id), { require: true, cache: join(dir, `pass-${n}-previews`) });
      first ??= staged;
      digests.push(staged.digest);
      console.log(`  ${theme.id} pass ${n}: ${staged.previews} previews, digest ${staged.digest.slice(0, 12)}`);
    }
    const { catalogueScreenshots } = await import('./catalogue-screenshots');
    return { first: first!, digests, screenshots: await catalogueScreenshots(first!.release, dir, browser) };
  });
  const { pack } = first.release;
  const built: Built = { id: pack.id, name: pack.name, version: pack.version, passes, digests, source: from, screenshots };
  writeFileSync(join(dir, 'build.json'), JSON.stringify(built, null, 2) + '\n');
}

/** Sign, pack and install-check what `build` left for `theme`, and write its output folder. */
async function sign(theme: AuthoredPack, key: SigningKey): Promise<string> {
  const dir = join(work, theme.id);
  if (!existsSync(join(dir, 'build.json'))) throw new Error(`nothing built in ${dir}: run --build-only first.`);
  const built = JSON.parse(readFileSync(join(dir, 'build.json'), 'utf8')) as Built;
  if (built.id !== theme.id || (built.passes !== 1 && built.passes !== 2) || built.digests?.length !== built.passes) throw new Error(`${dir}/build.json is not a build of ${theme.id}: build it again.`);
  // The release is signed for what it was built from, which must be what is checked out now; with the release key, a
  // commit with no changes on top.
  const now = source();
  const at = (s: Source) => `${s.commit ?? 'an unknown commit'}${s.dirty ? ' with changes' : ''} (builder ${s.builder ?? 'unknown'})`;
  if (built.source.commit !== now.commit || built.source.builder !== now.builder || built.source.dirty !== now.dirty)
    throw new Error(`it was built from ${at(built.source)}, and this is ${at(now)}: build it again here.`);
  if (key.production && (now.dirty || !now.commit)) throw new Error(`the release key signs only a clean commit, and this is ${at(now)}.`);
  if (reproducible && built.passes < 2) throw new Error('it was built once, so there is nothing to compare: build it with --build-only --reproducible.');
  for (const s of built.screenshots) {
    const png = readFileSync(join(dir, s.path));
    if (createHash('sha256').update(png).digest('hex') !== s.sha256) throw new Error(`${s.path} changed after it was taken: build it again.`);
  }
  const packs: { packed: Packed; dir: string }[] = [];
  for (let n = 1; n <= built.passes; n++) {
    const release = passDir(dir, n, built.id);
    // Checked before anything is signed: a release changed since it was built is never signed at all.
    if (createHash('sha256').update(readFileSync(join(release, PACK_MANIFEST))).digest('hex') !== built.digests[n - 1])
      throw new Error(`pass ${n}'s release changed after it was built: build it again.`);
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
  const stage = join(out, `.staging-${process.pid}`, built.id);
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
    source: built.source,
    screenshots: built.screenshots
  };
  writeFileSync(join(stage, 'release.json'), JSON.stringify(record, null, 2) + '\n');
  // The previous output is set aside, not removed, until the new one is in place.
  const dest = join(out, built.id);
  // Never a link, nor a folder holding the repository's own files, however `out` reached it.
  if (existsSync(dest) && (lstatSync(dest).isSymbolicLink() || holdsTracked(dest))) throw new Error(`${dest} is a link or holds files this repository tracks, so it is not replaced.`);
  const aside = join(out, `.staging-${process.pid}`, `${built.id}.previous`);
  const had = existsSync(dest);
  if (had) renameSync(dest, aside);
  try {
    renameSync(stage, dest);
  } catch (e) {
    if (had) renameSync(aside, dest);
    throw e;
  }
  rmSync(join(out, `.staging-${process.pid}`), { recursive: true, force: true });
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
