/**
 * Check themes in SiteOrigin Studio, with no one at the screen: build them into `.tmp/theme-check-packs/` (a folder of
 * its own, so the app `npm run studio` opened keeps its themes) and run a Studio checkout's theme check on each (siteorigin/builder `tests/e2e/theme-check.mjs`). Studio
 * loads the theme from that folder as a development theme (no release, no signature, nothing installed), makes a project
 * from each of its site kits and the showcase (every component once), and from its first kit in each style variation,
 * exports each as a website (which builds it with SvelteKit), and opens every exported page at 1280 and 390 pixels wide.
 *
 *   npm run studio:check                        the themes in progress
 *   npm run studio:check -- <id> [<id>…]        the themes named; --all for every theme
 *   npm run studio:check -- <id> --starters business,showcase --variations all|none|<ids> --sample-images
 *   npm run studio:check -- <id> --max-pages <n>    the most pages of one website to open (default 40)
 *   npm run studio:check -- --builder <checkout>    the Studio checkout (else SITEORIGIN_BUILDER, else ../builder)
 *   npm run studio:check -- --build-builder         build that checkout's app first (it is built when it has none)
 *   npm run studio:check -- --no-previews           no Insert thumbnails in the build
 *
 * Each theme's report is `.tmp/theme-check/<id>/report.json`, beside the screenshots it names: each case's editor and
 * every exported page at both widths. Errors (a project not made, an export that failed, a page error or a failed
 * request) fail the run; warnings (the export's own, console errors, a page wider than the screen) are listed.
 */
import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { IN_PROGRESS_THEMES, THEMES } from '../themes/index';
import {
  BUILDER_ENV,
  THEME_CHECK,
  buildInto,
  devPacksOut,
  devPacksValue,
  findBuilder,
  parseCommandLine,
  realFiles,
  selectThemes,
  themeCheckArgs
} from './builder-launch';

const root = process.cwd();
const { named, flags, values } = parseCommandLine(process.argv.slice(2), {
  flags: ['--all', '--sample-images', '--build-builder', '--no-previews'],
  valued: ['--builder', '--starters', '--variations', '--max-pages']
});
const ids = selectThemes(named, { all: THEMES.map((t) => t.id), inProgress: IN_PROGRESS_THEMES.map((t) => t.id) }, { all: flags.has('--all') });

/**
 * Run a command, its output shown, and resolve its exit code. Only npm goes through a shell (Windows runs it as a
 * `.cmd`), with fixed arguments; everything given a path runs without one, so a path with spaces stays one argument.
 */
const run = (command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = process.env) =>
  new Promise<number>((done) => {
    const npm = command === 'npm';
    const win = process.platform === 'win32';
    const child = spawn(npm && win ? 'npm.cmd' : command, args, { cwd, env, stdio: 'inherit', shell: npm && win });
    child.on('error', () => done(1));
    child.on('exit', (code) => done(code ?? 1));
  });

const found = findBuilder(values.get('--builder'), { root, platform: process.platform, env: process.env, home: homedir(), ...realFiles });
if (found?.target.kind !== 'checkout') {
  console.error(
    `The theme check runs from a SiteOrigin Studio checkout${found ? `, and ${found.from} is an app` : ''}. Name one with --builder <folder> or ${BUILDER_ENV}, or clone siteorigin/builder beside this repository as ../builder (one from before the app was renamed SiteOrigin Studio is not found: update it).`
  );
  process.exit(1);
}
const builder = found.target.dir;
if (!existsSync(join(builder, THEME_CHECK))) {
  console.error(`${builder} has no ${THEME_CHECK}: it predates the theme check. Update it to siteorigin/builder's develop.`);
  process.exit(1);
}

const out = devPacksOut(root, 'check');
rmSync(out, { recursive: true, force: true });
console.log(`Building ${ids.join(', ')} for SiteOrigin Studio…`);
if (!(await buildInto(root, ids, out, { previews: !flags.has('--no-previews') }))) {
  console.error('The build failed (above). Fix it and run again: a theme that does not build does not load.');
  process.exit(1);
}
const devPacks = devPacksValue(out, existsSync);

if (flags.has('--build-builder') || !existsSync(join(builder, 'out', 'main'))) {
  console.log(`\nBuilding SiteOrigin Studio in ${builder} (npm run build)…`);
  if ((await run('npm', ['run', 'build'], builder)) !== 0) {
    console.error(`Studio did not build. Run npm ci, then npm run build, in ${builder}.`);
    process.exit(1);
  }
}

const checks = join(root, '.tmp', 'theme-check');
const results: { id: string; code: number; report: string }[] = [];
for (const id of ids) {
  const report = join(checks, id);
  rmSync(report, { recursive: true, force: true });
  console.log(`\nChecking ${id} in SiteOrigin Studio (${builder})…`);
  const code = await run(
    process.execPath,
    themeCheckArgs(id, devPacks, report, {
      starters: values.get('--starters'),
      variations: values.get('--variations'),
      maxPages: values.get('--max-pages'),
      sampleImages: flags.has('--sample-images')
    }),
    builder,
    // The check's projects and exports go in this repository's .tmp/, beside the reports (never inside one, which the
    // next check of that theme clears), and are kept when it fails.
    { ...process.env, WORK: join(root, '.tmp', 'theme-check-work'), SHOTS: checks }
  );
  results.push({ id, code, report: join(report, 'report.json') });
}

console.log('');
for (const r of results) console.log(`${r.code === 0 ? '✓' : '✗'} ${r.id}: ${r.report}`);
process.exit(results.every((r) => r.code === 0) ? 0 : 1);
