/**
 * Try themes in SiteOrigin Studio: build them into `.tmp/dev-packs/` and start Studio with that folder named in
 * SITEORIGIN_DEV_PACKS, so they load as development themes (siteorigin/builder#3781): unsigned, with their own Svelte
 * code, in New project, Insert and Site styles, for that launch only. Nothing is installed or published.
 *
 *   npm run studio                          the themes in progress (IN_PROGRESS_THEMES)
 *   npm run studio -- <id> [<id>…]          the themes named, published or not
 *   npm run studio -- --all                 every theme
 *   npm run studio -- --watch               rebuild when a theme's files change; then App settings → Themes →
 *                                           Reload development themes, in Studio, loads the new build
 *   npm run studio -- --no-previews         no thumbnails (they are drawn once and cached, so this saves the first run)
 *   npm run studio -- --builder <path>      the Studio to start: a checkout (runs its `npm run dev`), its macOS app or
 *                                           an executable (a Linux AppImage); SITEORIGIN_BUILDER names one for every run
 *   npm run studio -- --no-launch           build only, and print the variable to start Studio with
 *
 * Without --builder or SITEORIGIN_BUILDER, the Studio started is a checkout named `builder` beside this repository,
 * else the installed app (/Applications on macOS, the installer's folder on Windows). Studio, if already open, keeps
 * the themes it started with: quit it first.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, rmSync, watch, type FSWatcher } from 'node:fs';
import { homedir } from 'node:os';
import { ADOPTED_COMPONENTS, IN_PROGRESS_THEMES, PUBLISHED_THEMES, THEMES } from '../themes/index';
import {
  BUILDER_ENV,
  DEV_PACKS_ENV,
  buildInto,
  devPacksOut,
  devPacksValue,
  findBuilder,
  launchCommand,
  parseCommandLine,
  realFiles,
  selectThemes,
  watchedFolders
} from './builder-launch';

const root = process.cwd();
const { named, flags, values } = parseCommandLine(process.argv.slice(2), {
  flags: ['--all', '--watch', '--no-previews', '--no-launch'],
  valued: ['--builder']
});
const has = (flag: string) => flags.has(flag);
const builderPath = values.get('--builder');

const ids = selectThemes(named, { all: THEMES.map((t) => t.id), inProgress: IN_PROGRESS_THEMES.map((t) => t.id) }, { all: has('--all') });
const out = devPacksOut(root);
// Only the themes chosen now: a folder left from an earlier run would load its themes too.
rmSync(out, { recursive: true, force: true });

// The build running now, so quitting stops it rather than leaving it writing into the folder.
let active: ChildProcess | undefined;
const build = () =>
  buildInto(root, ids, out, { previews: !has('--no-previews'), started: (child) => (active = child) }).finally(() => (active = undefined));

// With --watch, the folders are watched before the first build, so a change saved while it runs is built next.
const watchers: FSWatcher[] = [];
let timer: NodeJS.Timeout | undefined;
let building = true;
let again = false;
let launched = false;
const rebuild = async () => {
  if (building) {
    again = true;
    return;
  }
  building = true;
  const ok = await build();
  building = false;
  if (ok) console.log(`\nRebuilt ${ids.join(', ')}. In SiteOrigin Studio: App settings → Themes → Reload development themes.`);
  else console.error('\nThe rebuild failed (above): Studio keeps the last build until one succeeds and is reloaded.');
  if (again) {
    again = false;
    void rebuild();
  }
};
if (has('--watch'))
  for (const folder of watchedFolders(root, ids, ADOPTED_COMPONENTS))
    watchers.push(
      watch(folder, { recursive: true }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => void rebuild(), 400);
      })
    );

/** Stop watching and any build under way, then exit with `code`. */
function quit(code: number): never {
  clearTimeout(timer);
  for (const w of watchers) w.close();
  active?.kill();
  process.exit(code);
}

console.log(`Building ${ids.join(', ')} for SiteOrigin Studio…`);
if (!(await build())) {
  console.error('The build failed (above). Fix it and run again: a theme that does not build does not load.');
  quit(1);
}
building = false;
const devPacks = devPacksValue(out, existsSync);
const published = ids.filter((id) => PUBLISHED_THEMES.some((t) => t.id === id));
if (published.length)
  console.log(
    `\n${published.join(', ')} ${published.length === 1 ? 'is' : 'are'} published: where Studio has the catalogue's release installed, that release keeps its ID and this build is listed as refused. Remove it in App settings → Themes to load this one.`
  );

if (!has('--no-launch')) {
  const found = findBuilder(builderPath, { root, platform: process.platform, env: process.env, home: homedir(), ...realFiles });
  if (!found) {
    console.error(
      `\nNo SiteOrigin Studio found: none is installed, and no checkout is beside this one at ../builder (one from before the app was renamed SiteOrigin Studio is not found: update it). Name one with --builder <path> or ${BUILDER_ENV} (a checkout, the macOS app, or an executable), or start one yourself with:\n\n  ${DEV_PACKS_ENV}="${devPacks}"`
    );
    quit(1);
  }
  const { command, args: launchArgs, cwd, shell } = launchCommand(found.target, process.platform);
  console.log(
    `\nStarting SiteOrigin Studio (${found.from}, ${found.target.kind === 'checkout' ? found.target.dir : found.target.executable}) with ${ids.join(', ')} as development themes.` +
      '\nSiteOrigin Studio, if already open, keeps the themes it started with: quit it first.'
  );
  const builder = spawn(command, launchArgs, { cwd, shell, stdio: 'inherit', env: { ...process.env, [DEV_PACKS_ENV]: devPacks } });
  launched = true;
  builder.on('error', (e) => {
    console.error(`SiteOrigin Studio did not start: ${e.message}`);
    quit(1);
  });
  // The run ends when Studio quits; one ended by a signal is not a success.
  builder.on('exit', (code) => quit(code ?? 1));
} else console.log(`\nBuilt into ${out}. Start SiteOrigin Studio with:\n\n  ${DEV_PACKS_ENV}="${devPacks}"`);

if (has('--watch')) {
  console.log(`\nWatching ${ids.join(', ')}: a change rebuilds them. Ctrl-C stops.`);
  if (again) {
    again = false;
    void rebuild();
  }
} else if (!launched) quit(0);
