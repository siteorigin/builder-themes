/**
 * Each site kit of a theme's release, built as the production website Studio's Export files builds (#233). A preview,
 * the kit's pictures and the generated file list all come before the site's production build, and none of them runs
 * it: a theme whose kits drew and generated could still give a site that does not build (#230, a stylesheet Lightning
 * CSS minified into CSS SvelteKit could not read back).
 *
 * Each kit is made as New project makes it (createStarterState): its own style, its examples and its sample
 * pictures, from the release alone. The files Studio's generator writes for it (instrument off, as an export writes
 * them, with the editor's markers taken out of its code) go into the pinned Studio's SvelteKit template, with the
 * release's own font files, its sample pictures and the site's icons, and the template's own Vite, installed from its
 * lockfile, builds it as a static website with its stock production settings. A kit with a shop is built with its
 * sample products (`shopSamples`), as its pictures are drawn, so no store is asked: the template's own rule for a
 * product or collection page a store would make is all that is relaxed, and only for a kit with a shop. Then every
 * public page the site has (its pages, collection entries and archives) must be in the built website.
 *
 * One project folder serves every kit in turn: the template's packages are installed once, and every other file is
 * written afresh for each kit. A failure names the theme, the kit, the stage (generate, install, build or pages) and
 * the compiler's own error, and keeps the build's whole output in a log beside the project.
 *
 * scripts/sopack-run.ts runs it on each release before it is recorded as built, and scripts/kit-pictures.ts on each
 * pull request shard's kits (shared/theme-reach.ts). `npm run test:kit-websites` (scripts/test-kit-websites.ts) proves
 * it on real builds, a broken one among them; tests/kit-websites.test.ts covers the rest without building anything.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ProjectState } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import type { ThemePack } from '@catalogue/pack';
import { registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { sampleAssetId } from '@engine/theme-content';
import { publishedState } from '@engine/published-state';
import { generateProject, packFileCopies, webMcpFormFile } from '@generator/index';
import { usesShop } from '@generator/commerce/index';
import { declaresFormTool } from '@generator/webmcp';
import { defFile } from '@shared/component-paths';
import { todayDate } from '@shared/dates';
import { inGenerationDay } from '@shared/generation-day';
import { reviewPages } from '@shared/review-edition';
import { webMcpOn } from '@shared/webmcp';
import { coverSiteName } from '@builder-scripts/packs/previews';
import { withoutCodeMarkers } from '@builder/main/codecheck';
import { SiteIconMaker, setSiteIconRenderer } from '@builder/main/project/site-icons';
import { renderSiteIcons } from '@builder/main/project/image-variants';

/** The pinned Studio's website template: what New project copies into every site. */
export const TEMPLATE_DIR = join('studio', 'templates', 'sveltekit-brochure', 'files');

/** Where a kit's website can fail, in the order it is made. */
export type KitWebsiteStage = 'generate' | 'install' | 'build' | 'pages';

/** A kit whose website could not be made, built or found whole, naming where and why. */
export class KitWebsiteFailure extends Error {
  constructor(
    readonly theme: string,
    readonly kit: SiteKit,
    readonly stage: KitWebsiteStage,
    readonly detail: string,
    readonly log?: string
  ) {
    super(`the ${kit.name} site kit (${kit.id}) does not build as a website, at its ${stage} stage: ${detail}${log ? `\n  The whole output: ${log}` : ''}`);
  }
}

/** A theme's release as the build makes it (releaseOf, stageRelease): the pack, its font files and its sample pictures. */
export interface KitWebsiteRelease {
  pack: ThemePack;
  files: ReadonlyMap<string, string>;
  bytes: ReadonlyMap<string, Buffer>;
}

export interface BuiltKitWebsite {
  kit: string;
  /** The public pages found in the built website, by route. */
  routes: string[];
  seconds: number;
}

export interface KitWebsiteOptions {
  /** The project folder, kept between runs for its installed packages; nothing else in it is kept. */
  work: string;
  /** The kits to build, by ID: every kit of the release when not given. */
  kits?: readonly string[];
  /** The repository's root, where the template is (the current folder when not given). */
  root?: string;
  /** Called with each kit's line once it is built. */
  log?: (line: string) => void;
  /** The longest one install or one build may take (ten minutes when not given). */
  timeoutMs?: number;
}

/** Variables that would build the website for a host's own adapter, or as a host's own build, rather than as a static website. */
const HOST_VARIABLES = ['SITEORIGIN_ADAPTER', 'WORKERS_CI', 'CF_PAGES', 'NETLIFY', 'VERCEL'];

/**
 * The template's rule for a store's product or collection page, which a static build of a shop may find no page of
 * (its `notAhead` and `unseenRoutes`), turned on for a site with no store connected: it is what lets a kit's sample
 * shop build offline, as it does for a store's product published since. It relaxes nothing else.
 */
const STORE_RULE = "command === 'build' && settings.storefront && settings.deployTarget !== 'node' ? { prerender:";
const OFFLINE_STORE_RULE = "command === 'build' && settings.deployTarget !== 'node' ? { prerender:";

/** The template's Vite config, its store rule turned on for an offline shop when `shop`; throws when the template no longer has the rule where it is expected. */
export function viteConfigFor(source: string, shop: boolean): string {
  if (!shop) return source;
  if (source.split(STORE_RULE).length !== 2) throw new Error("the template's vite.config.js no longer sets the store's prerender rules where the kit website check expects them.");
  return source.replace(STORE_RULE, OFFLINE_STORE_RULE);
}

/** The built website's file for the public page at `route`: the template builds every page as a folder's index.html (trailingSlash 'always'). */
export const builtPageFile = (route: string): string => join('build', ...route.split('/').filter(Boolean), 'index.html');

/** The routes of `expected` with no page, or an empty one, in the website built in `dir`. */
export function missingPages(dir: string, expected: readonly string[]): string[] {
  return expected.filter((route) => {
    const file = join(dir, builtPageFile(route));
    try {
      const stat = statSync(file);
      return !stat.isFile() || stat.size === 0;
    } catch {
      return true;
    }
  });
}

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
/**
 * Lines that start a build's account of its failure, most telling first: Vite's own, then any error a tool printed
 * (esbuild's and Rollup's marks, an error's name). A warning printed earlier (Svelte's a11y codes, say) is none.
 */
const FAILURE_STARTS = [/error during build/i, /^\s*(?:✘|✗|×)|\[ERROR\]|\b[A-Z]\w*Error\b|^\s*Error\b/];

/**
 * What a failed build's output says went wrong, as a few lines: from the line that starts its account of the failure,
 * the lines that follow it (the error's code, position and frame), each cut short. The output's last lines when no
 * line starts one.
 */
export function compilerError(output: string, lines = 12): string {
  const all = output.replace(ANSI, '').split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.trim());
  const first = FAILURE_STARTS.map((re) => all.findIndex((l) => re.test(l))).find((i) => i >= 0) ?? -1;
  const picked = first < 0 ? all.slice(-lines) : all.slice(first, first + lines);
  return picked.map((l) => (l.length > 300 ? `${l.slice(0, 300)}…` : l)).join('\n    ') || 'it said nothing';
}

/** Every stylesheet under `dir`, with its path relative to `from`. */
function stylesheets(dir: string, from: string): { path: string; css: string }[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.css'))
    .map((e) => {
      const path = join(e.parentPath, e.name);
      return { path: relative(from, path), css: readFileSync(path, 'utf8') };
    });
}

/**
 * Where in the built stylesheets a CSS error the build stopped on is: SvelteKit reads each stylesheet it inlines back
 * with Svelte's CSS parser, and its error gives a position in a minified sheet and no file. So each sheet the build
 * wrote is read again with the template's own parser, and the first one that fails is named, with the CSS around the
 * error, which shows the rule. Undefined when the output names no CSS error, or no sheet fails to parse.
 */
export async function failingStylesheet(dir: string, output: string): Promise<string | undefined> {
  if (!/\bcode: '?css_[a-z_]+/.test(output.replace(ANSI, ''))) return undefined;
  const compiler = join(dir, 'node_modules', 'svelte', 'src', 'compiler', 'index.js');
  if (!existsSync(compiler)) return undefined;
  const { parseCss } = (await import(pathToFileURL(compiler).href)) as { parseCss?: (css: string) => unknown };
  if (!parseCss) return undefined;
  for (const sheet of stylesheets(join(dir, '.svelte-kit', 'output'), dir)) {
    try {
      parseCss(sheet.css);
    } catch (e) {
      const at = (e as { start?: { character?: number } }).start?.character ?? 0;
      const code = (e as { code?: string }).code ?? 'a CSS error';
      return `${code} in ${sheet.path.split(sep).join('/')} at ${at}: …${sheet.css.slice(Math.max(0, at - 160), at + 80)}…`;
    }
  }
  return undefined;
}

/** Run a command to the end, its output into `log`: resolves its exit code (null when it was stopped for taking too long). */
function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv, log: string, timeoutMs: number): Promise<number | null> {
  return new Promise((done) => {
    mkdirSync(dirname(log), { recursive: true });
    const out = createWriteStream(log);
    const win = process.platform === 'win32';
    // Its own process group on POSIX, so stopping it stops whatever it started too.
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], detached: !win, shell: win && command === 'npm' });
    child.stdout.pipe(out, { end: false });
    child.stderr.pipe(out, { end: false });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (win) spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        else process.kill(-child.pid!, 'SIGKILL');
      } catch {
        /* already gone */
      }
    }, timeoutMs);
    const finish = (code: number | null) => {
      clearTimeout(timer);
      out.end(() => done(timedOut ? null : code));
    };
    child.on('error', (e) => {
      out.write(`\n${e.message}\n`);
      finish(1);
    });
    // `close`, not `exit`: both streams have ended, so the log holds everything it printed.
    child.on('close', (code) => finish(code ?? 1));
  });
}

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
/** The file in `node_modules` that records which lockfile it was installed from. */
const INSTALLED = join('node_modules', '.kit-websites-lock');

/** Put the template's packages in `dir`, from its lockfile, unless they are already installed from that lockfile. */
async function install(dir: string, logs: string, timeoutMs: number): Promise<{ ok: true } | { ok: false; detail: string; log: string }> {
  const lock = sha256(readFileSync(join(dir, 'package-lock.json')));
  const marker = join(dir, INSTALLED);
  if (existsSync(marker) && readFileSync(marker, 'utf8') === lock) return { ok: true };
  rmSync(join(dir, 'node_modules'), { recursive: true, force: true });
  const log = join(logs, 'install.log');
  const env = { ...process.env, NODE_ENV: 'development' };
  const code = await run('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], dir, env, log, timeoutMs);
  if (code !== 0) return { ok: false, detail: code === null ? `npm ci took longer than ${timeoutMs / 1000}s` : compilerError(readFileSync(log, 'utf8')), log };
  writeFileSync(marker, lock);
  return { ok: true };
}

/** Write every file of `kit`'s project into `dir`, all but its installed packages afresh; returns the site and the routes it publishes. */
async function stage(dir: string, root: string, release: KitWebsiteRelease, kit: SiteKit): Promise<{ state: ProjectState; day: string; routes: string[] }> {
  const { pack } = release;
  const state = createStarterState(kit.id, coverSiteName(kit), true, pack.id);
  // An unregistered theme gives a site on another, which would build that theme's components instead.
  if (state.site.themeId !== pack.id) throw new Error(`it made a site on ${state.site.themeId}, not ${pack.id}`);
  // One day and one moment for the files, the pages the site must have, and the build, as an export has (#4227, #5504).
  const at = Date.now();
  const day = todayDate(new Date(at));
  const files = generateProject(state, { instrument: false, shopSamples: true, today: day, at });
  const routes = inGenerationDay(day, () => reviewPages(publishedState(state)).map((p) => p.route), at);

  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) if (entry !== 'node_modules') rmSync(join(dir, entry), { recursive: true, force: true });
  const put = (rel: string, data: string | Buffer) => {
    const path = join(dir, ...rel.split('/'));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
  };
  const template = join(root, TEMPLATE_DIR);
  for (const f of readdirSync(template)) put(f, readFileSync(join(template, f)));
  put('vite.config.js', viteConfigFor(readFileSync(join(template, 'vite.config.js'), 'utf8'), usesShop(state)));
  // The editor's markers come out of the code components' files, as an export takes them out (stripCodeMarkers).
  const code = new Set(
    Object.values(state.components).flatMap((def) => (def.kind === 'code' ? [defFile(def), ...(webMcpOn(state.site) && declaresFormTool(def) ? [webMcpFormFile(def)] : [])] : []))
  );
  for (const [rel, content] of files) put(rel, code.has(rel) ? await withoutCodeMarkers(content) : content);
  // The release's own font files, where the generated stylesheet looks for them.
  for (const copy of packFileCopies(state)) {
    const from = release.files.get(copy.file);
    if (!from) throw new Error(`the release has no font file ${copy.file} for ${copy.path}`);
    put(copy.path, readFileSync(from));
  }
  // Each sample picture as the release carries it, where the site's library keeps it.
  const byAsset = new Map((pack.media ?? []).map((m) => [sampleAssetId(pack.id, m.id), m.file] as const));
  for (const asset of Object.values(state.assets.assets)) {
    const file = byAsset.get(asset.id);
    const bytes = file ? release.bytes.get(file) : undefined;
    if (!bytes) throw new Error(`the release carries no picture for the site's ${asset.id}`);
    put(asset.file, bytes);
  }
  // The favicon and home-screen icons, which every page links to, drawn as every save in the app draws them.
  setSiteIconRenderer(async (data, mime, icons, opts) => ({ ok: true, icons: await renderSiteIcons(data, mime, icons, opts) }));
  const made = await new SiteIconMaker().make(dir, state, 60_000);
  for (const [rel, bytes] of made.files ?? []) put(rel.startsWith('static/') ? rel : `static/${rel}`, bytes);
  return { state, day, routes };
}

/**
 * Build each kit of `release` (or those `options.kits` names) as a production website, in turn, and check every
 * public page is in it. Throws a KitWebsiteFailure for the first kit that fails; resolves what was built otherwise.
 */
export async function buildKitWebsites(release: KitWebsiteRelease, options: KitWebsiteOptions): Promise<BuiltKitWebsite[]> {
  const { pack } = release;
  const root = options.root ?? process.cwd();
  const timeoutMs = options.timeoutMs ?? 10 * 60_000;
  const all = pack.siteKits ?? [];
  const unknown = options.kits?.filter((id) => !all.some((k) => k.id === id)) ?? [];
  if (unknown.length) throw new Error(`it has no site kit ${unknown.join(', ')}.`);
  const kits = options.kits ? all.filter((k) => options.kits!.includes(k.id)) : all;
  const dir = join(options.work, 'site');
  const logs = join(options.work, 'logs');
  rmSync(logs, { recursive: true, force: true });
  // The release alone, as a site made from one of its kits has it.
  registerPacks([pack]);
  const built: BuiltKitWebsite[] = [];
  let installed = false;
  for (const kit of kits) {
    const started = Date.now();
    const fail = (stage: KitWebsiteStage, detail: string, log?: string) => new KitWebsiteFailure(pack.id, kit, stage, detail, log);
    let staged: Awaited<ReturnType<typeof stage>>;
    try {
      staged = await stage(dir, root, release, kit);
    } catch (e) {
      throw fail('generate', e instanceof Error ? e.message : String(e));
    }
    if (!installed) {
      const result = await install(dir, logs, timeoutMs);
      if (!result.ok) throw fail('install', result.detail, result.log);
      installed = true;
    }
    const log = join(logs, `${kit.id}.log`);
    const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'production', MIMALLOC_PURGE_DELAY: '0', SITEORIGIN_BUILD_DAY: staged.day };
    for (const name of HOST_VARIABLES) delete env[name];
    const code = await run(process.execPath, [join(dir, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], dir, env, log, timeoutMs);
    if (code !== 0) {
      if (code === null) throw fail('build', `the build took longer than ${timeoutMs / 1000}s`, log);
      const output = readFileSync(log, 'utf8');
      const sheet = await failingStylesheet(dir, output).catch(() => undefined);
      throw fail('build', `${sheet ? `${sheet}\n    ` : ''}${compilerError(output)}`, log);
    }
    const missing = missingPages(dir, staged.routes);
    if (missing.length) throw fail('pages', `the built website has no page at ${missing.join(', ')}`, log);
    const seconds = (Date.now() - started) / 1000;
    built.push({ kit: kit.id, routes: staged.routes, seconds });
    options.log?.(`  ${pack.id} ${kit.id}: built as a website with its ${staged.routes.length} public pages in ${seconds.toFixed(1)}s`);
  }
  return built;
}
