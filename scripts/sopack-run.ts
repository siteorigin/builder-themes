/**
 * `npm run sopack`, after scripts/sopack.ts has taken the release key out of the environment: see that file for what it
 * does and how it is run.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { PACK_MANIFEST, type AuthoredPack, type PackManifest } from '@catalogue/pack';
import { FOUNDATION_PACK, PUBLISHED_THEMES } from '../themes/index';
import { stageRelease } from '../shared/build';
import { releaseFailure } from '../shared/release';
import { releaseProblems, siteThemeProblems } from '../shared/builder-requirements';
import { difference, installed, packRelease, signingKey, smokeTheme, type Packed, type SigningKey } from '../shared/sopack';
import { placementProblems, smokeAttestations, stopsSigning, themeAttestations, type Attestations } from '../shared/static-html';
import type { CatalogueScreenshot } from './catalogue-screenshots';
import { takeReleaseKey } from './sopack-key';

const keyFromEnv = takeReleaseKey();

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
// Anything else is a mistake, not something to ignore.
const FLAGS = ['smoke', 'build-only', 'sign-only', 'reproducible', 'require-production'];
const OPTIONS = ['only', 'key-file', 'key-id'];
for (let i = 0; i < args.length; i++) {
  const name = args[i].replace(/^--/, '');
  if (OPTIONS.includes(name)) i++;
  else if (!FLAGS.includes(name) || !args[i].startsWith('--')) throw new Error(`Unknown argument ${args[i]}: see scripts/sopack.ts.`);
}
const smoke = flag('smoke');
const only = opt('only');
const buildOnly = flag('build-only');
const signOnly = flag('sign-only');
const reproducible = flag('reproducible');
if (buildOnly && signOnly) throw new Error('Pass --build-only or --sign-only, not both.');
if (smoke && only) throw new Error('--smoke packs its own theme: leave --only out.');
// The smoke theme is published nowhere, and its attestations are reviewed in the Builder, not here.
if (smoke && flag('require-production')) throw new Error('--smoke is never signed with the release key: leave --require-production out.');
const work = join(root, '.tmp', smoke ? 'sopack-smoke-work' : 'sopack');
// Fixed folders, as `npm run build` writes dist/packs/: each theme's folder in them is replaced whole.
const out = join(root, 'dist', smoke ? 'sopack-smoke' : 'sopack');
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
if (smoke && key?.production) throw new Error('--smoke is never signed with the release key.');
if (key && !key.production) {
  const say = `Signed with this repository's test key (${key.keyId}), not SiteOrigin's release key: the output is not publishable.`;
  console.warn(github ? `::warning title=Test key::${say}` : `⚠ ${say}`);
}

/**
 * The components `theme` attests for plain HTML and the reviewed baseline they must match (shared/static-html.ts): a
 * published theme's are committed beside it; the smoke theme's are Foundation's, as the Builder declares them.
 */
const attestationsOf = (theme: AuthoredPack): Attestations => (smoke ? smokeAttestations(theme, root) : themeAttestations(theme.id, root));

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
  const { declared } = attestationsOf(theme);
  const { first, digests, screenshots } = await atCommitTime(async () => {
    let first: Awaited<ReturnType<typeof stageRelease>> | undefined;
    const digests: string[] = [];
    for (let n = 1; n <= passes; n++) {
      // Each pass draws every thumbnail afresh: a cached one would hide a renderer that draws differently each time.
      const staged = await stageRelease(theme, root, passDir(dir, n, theme.id), { require: true, cache: join(dir, `pass-${n}-previews`) }, declared);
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
  // Every pass is checked before any is signed: a release changed since it was built, or one that attests components
  // for plain HTML other than the reviewed baseline in this checkout, is never signed at all.
  const attestations = attestationsOf(theme);
  const manifests: Buffer[] = [];
  for (let n = 1; n <= built.passes; n++) {
    const manifest = readFileSync(join(passDir(dir, n, built.id), PACK_MANIFEST));
    if (createHash('sha256').update(manifest).digest('hex') !== built.digests[n - 1]) throw new Error(`pass ${n}'s release changed after it was built: build it again.`);
    const stop = await stopsSigning(JSON.parse(manifest.toString('utf8')) as PackManifest, attestations);
    if (stop) throw new Error(`pass ${n}: ${stop}`);
    manifests.push(manifest);
  }
  const packs: { packed: Packed; dir: string }[] = [];
  for (let n = 1; n <= built.passes; n++) {
    const release = passDir(dir, n, built.id);
    const packed = await packRelease(release, built.id, key, manifests[n - 1]);
    const file = `${release}.sopack`;
    writeFileSync(file, packed.archive);
    const pack = await installed(file, key, { id: built.id, version: built.version, manifestDigest: packed.manifestDigest });
    // The Builder's own plain-HTML check, against the release as a site installs it.
    const placements = await placementProblems(pack);
    if (placements.length) throw new Error(`pass ${n}: the Builder's plain-HTML check does not hold for what it attests:\n    ${placements.join('\n    ')}`);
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
