/**
 * What `npm run builder` (scripts/builder.ts) and `npm run builder:check` (scripts/builder-check.ts) decide before they
 * build and launch anything: which themes to build, which SiteOrigin Builder to start, how to start it, what to name in
 * its SITEORIGIN_DEV_PACKS, and how to run its theme check. Kept apart from the commands, with the file system passed
 * in, so the tests can hold each decision without a Builder or a build.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { delimiter as pathDelimiter, join, resolve } from 'node:path';

/** The Builder's product name: its macOS app, and its executable on every system. */
export const BUILDER_PRODUCT = 'SiteOrigin Builder';
/** The `name` in a Builder checkout's package.json, and the folder its Windows installer installs into. */
export const BUILDER_PACKAGE = 'siteorigin-builder';
/** The environment variable naming the Builder to start: a checkout, a macOS app, or an executable. */
export const BUILDER_ENV = 'SITEORIGIN_BUILDER';
/** The Builder's variable for development theme folders (siteorigin/builder#3781, src/main/packs/dev-packs.ts). */
export const DEV_PACKS_ENV = 'SITEORIGIN_DEV_PACKS';

export interface ThemeLists {
  /** Every theme, by ID. */
  all: readonly string[];
  /** The themes in progress (IN_PROGRESS_THEMES), by ID. */
  inProgress: readonly string[];
}

/**
 * The themes to build: those named, every theme with `all`, or else the themes in progress. Throws, saying what to do,
 * when an ID is unknown or nothing would be built.
 */
export function selectThemes(named: readonly string[], lists: ThemeLists, opts: { all?: boolean } = {}): string[] {
  if (opts.all) {
    if (named.length) throw new Error('Name themes or pass --all, not both.');
    return [...lists.all];
  }
  if (named.length) {
    const unknown = named.filter((id) => !lists.all.includes(id));
    if (unknown.length) throw new Error(`No theme has the ID ${unknown.map((id) => `"${id}"`).join(', ')}. The themes: ${lists.all.join(', ')}.`);
    return [...new Set(named)];
  }
  if (!lists.inProgress.length)
    throw new Error(
      `No theme is in progress (IN_PROGRESS_THEMES in themes/index.ts is empty). Name the themes to load, for example \`npm run builder -- ${lists.all[0] ?? '<id>'}\`, or pass --all.`
    );
  return [...lists.inProgress];
}

/** How to start a Builder: `npm run dev` in a checkout, or an app's executable. */
export type BuilderTarget = { kind: 'checkout'; dir: string } | { kind: 'app'; executable: string };

export interface FindBuilderContext {
  /** This repository's root: a checkout named `builder` beside it is found. */
  root: string;
  platform: NodeJS.Platform;
  env: Record<string, string | undefined>;
  home: string;
  /** Whether a path exists, and whether it is a folder. */
  stat: (path: string) => 'file' | 'dir' | null;
  /** A file's text, or null when it cannot be read. */
  read: (path: string) => string | null;
}

/** Whether `dir` is a checkout of the Builder: its package.json is the Builder's. */
function isCheckout(dir: string, ctx: FindBuilderContext): boolean {
  const text = ctx.read(join(dir, 'package.json'));
  if (!text) return false;
  try {
    return (JSON.parse(text) as { name?: unknown }).name === BUILDER_PACKAGE;
  } catch {
    return false;
  }
}

/** A path given for the Builder, as something to start, or null when it is neither a checkout, an app nor a file. */
function targetAt(path: string, ctx: FindBuilderContext): BuilderTarget | null {
  const kind = ctx.stat(path);
  if (kind === 'file') return { kind: 'app', executable: path };
  if (kind !== 'dir') return null;
  if (path.endsWith('.app')) {
    const executable = join(path, 'Contents', 'MacOS', BUILDER_PRODUCT);
    return ctx.stat(executable) === 'file' ? { kind: 'app', executable } : null;
  }
  return isCheckout(path, ctx) ? { kind: 'checkout', dir: path } : null;
}

/** Where the Builder's installer puts the app on this system; none on Linux, whose AppImage goes anywhere. */
export function installedBuilderPaths(platform: NodeJS.Platform, env: Record<string, string | undefined>, home: string): string[] {
  if (platform === 'darwin') return [`/Applications/${BUILDER_PRODUCT}.app`, join(home, 'Applications', `${BUILDER_PRODUCT}.app`)];
  if (platform === 'win32') {
    const local = env.LOCALAPPDATA ?? join(home, 'AppData', 'Local');
    return [join(local, 'Programs', BUILDER_PACKAGE, `${BUILDER_PRODUCT}.exe`)];
  }
  return [];
}

/**
 * The Builder to start: the one `given` (`--builder`) or SITEORIGIN_BUILDER names, which must be a Builder; else a
 * checkout named `builder` beside this repository (the Builder finds this one beside it as `builder-themes`); else the
 * installed app. `from` says which, for the command to report. Throws when a path named is not a Builder; null when
 * none is named and none is found.
 */
export function findBuilder(given: string | undefined, ctx: FindBuilderContext): { target: BuilderTarget; from: string } | null {
  const named = given ? { path: given, from: '--builder' } : ctx.env[BUILDER_ENV]?.trim() ? { path: ctx.env[BUILDER_ENV]!.trim(), from: BUILDER_ENV } : null;
  if (named) {
    const path = resolve(ctx.root, named.path.replace(/^~(?=$|[\\/])/, ctx.home));
    const target = targetAt(path, ctx);
    if (!target)
      throw new Error(`${named.from} names ${path}, which is not a SiteOrigin Builder checkout, its macOS app, or an executable.`);
    return { target, from: named.from };
  }
  const sibling = resolve(ctx.root, '..', 'builder');
  if (ctx.stat(sibling) === 'dir' && isCheckout(sibling, ctx)) return { target: { kind: 'checkout', dir: sibling }, from: 'the checkout beside this one' };
  for (const path of installedBuilderPaths(ctx.platform, ctx.env, ctx.home)) {
    const target = targetAt(path, ctx);
    if (target) return { target, from: 'the installed app' };
  }
  return null;
}

/** The command that starts this Builder. A checkout runs its own `npm run dev`, which builds it first. */
export function launchCommand(target: BuilderTarget, platform: NodeJS.Platform): { command: string; args: string[]; cwd?: string; shell: boolean } {
  if (target.kind === 'checkout') return { command: platform === 'win32' ? 'npm.cmd' : 'npm', args: ['run', 'dev'], cwd: target.dir, shell: platform === 'win32' };
  return { command: target.executable, args: [], shell: false };
}

/** The value of SITEORIGIN_DEV_PACKS for a build written to `out`: its `packs` and `packs-dev` folders that exist. */
export function devPacksValue(out: string, exists: (path: string) => boolean, delimiter = pathDelimiter): string {
  return ['packs', 'packs-dev']
    .map((folder) => join(out, folder))
    .filter(exists)
    .join(delimiter);
}

/**
 * The folders whose changes call for a rebuild: each theme's own, the theme whose components it adopts
 * (ADOPTED_COMPONENTS), and `shared/`, which every theme's build reads.
 */
export function watchedFolders(root: string, ids: readonly string[], adopted: Readonly<Record<string, string>>): string[] {
  const themes = new Set(ids.flatMap((id) => (adopted[id] ? [id, adopted[id]] : [id])));
  return [...[...themes].map((id) => join(root, 'themes', id)), join(root, 'shared')];
}

/**
 * Where each command builds the themes it names: `npm run builder` into `.tmp/dev-packs/`, which the Builder it starts
 * (and the test driver an agent points at it) reads until it quits, and `npm run builder:check` into a folder of its
 * own, so a check never takes themes away from a Builder that is open. Each holds `packs/` and `packs-dev/`.
 */
export const devPacksOut = (root: string, use: 'builder' | 'check' = 'builder') =>
  use === 'builder' ? join(root, '.tmp', 'dev-packs') : join(root, '.tmp', 'theme-check-packs');

/** tsx's own command line, run with this Node: no shell, so a path with spaces stays one argument on Windows too. */
const tsxCli = () => createRequire(import.meta.url).resolve('tsx/cli');

/**
 * Build these themes into `out` through scripts/build.ts, in a process of its own so it reads the theme's files as they
 * are now (a watch rebuilds after every change). `started` is given the build's process, for a caller that must stop
 * it. Resolves whether every theme built.
 */
export function buildInto(
  root: string,
  ids: readonly string[],
  out: string,
  opts: { previews: boolean; started?: (child: ChildProcess) => void }
): Promise<boolean> {
  const args = [tsxCli(), '--tsconfig', 'tsconfig.json', 'scripts/build.ts', '--only', ids.join(','), '--out', out];
  if (!opts.previews) args.push('--no-previews');
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit' });
    opts.started?.(child);
    child.on('error', () => done(false));
    child.on('exit', (code) => done(code === 0));
  });
}

/** The file system as findBuilder reads it. */
export const realFiles: Pick<FindBuilderContext, 'stat' | 'read'> = {
  stat: (path) => {
    try {
      return statSync(path).isDirectory() ? 'dir' : 'file';
    } catch {
      return null;
    }
  },
  read: (path) => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      return null;
    }
  }
};

/** The Builder's theme check, in a checkout (siteorigin/builder `tests/e2e/theme-check.mjs`). */
export const THEME_CHECK = join('tests', 'e2e', 'theme-check.mjs');

/** What `npm run builder:check` passes on to the Builder's theme check, as given: which cases, and how many pages. */
export interface CheckOptions {
  starters?: string;
  variations?: string;
  maxPages?: string;
  sampleImages?: boolean;
}

/** The arguments of the Builder's theme check for one theme, its report and screenshots written to `out`. */
export function themeCheckArgs(theme: string, devPacks: string, out: string, opts: CheckOptions = {}): string[] {
  return [
    THEME_CHECK,
    '--dev-packs',
    devPacks,
    '--theme',
    theme,
    '--out',
    out,
    ...(opts.starters ? ['--starters', opts.starters] : []),
    ...(opts.variations ? ['--variations', opts.variations] : []),
    ...(opts.maxPages ? ['--max-pages', opts.maxPages] : []),
    ...(opts.sampleImages ? ['--sample-images'] : [])
  ];
}

/**
 * The command line: theme IDs, the flags it knows and the options that take a value, each read once. Throws on an
 * option it does not know or one missing its value.
 */
export function parseCommandLine(
  args: readonly string[],
  known: { flags: readonly string[]; valued: readonly string[] }
): { named: string[]; flags: Set<string>; values: Map<string, string> } {
  const named: string[] = [];
  const flags = new Set<string>();
  const values = new Map<string, string>();
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (known.valued.includes(a)) {
      const v = args[++i];
      if (!v || v.startsWith('--')) throw new Error(`${a} needs a value.`);
      values.set(a, v);
    } else if (a.startsWith('--')) {
      if (!known.flags.includes(a)) throw new Error(`Unknown option ${a}. The options: ${[...known.flags, ...known.valued].join(', ')}.`);
      flags.add(a);
    } else named.push(a);
  }
  return { named, flags, values };
}
