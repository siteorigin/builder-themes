/**
 * Build every theme in this repository into the release folders SiteOrigin Builder loads: `dist/packs/<id>/` for
 * shipped themes and `dist/packs-dev/<id>/` for development fixtures. Building, preview rendering and validation
 * all run through the pinned Builder's own code (`builder/`), so a release that passes here loads in the app.
 *
 *   npm run build                         build every theme, drawing any thumbnail whose source changed
 *   npm run build -- --only foundation    build one theme
 *   npm run build -- --require-previews   fail rather than build without thumbnails (for releases)
 *   npm run build:fast                    skip thumbnails (format and validation checks only)
 *
 * A theme that fails is reported by its ID (and the component at fault, when there is one) and the rest still build,
 * so one run lists every broken theme; the exit code is then non-zero.
 */
import { renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { writeRelease } from '@builder/main/packs/build';
import { loadPackDir } from '@builder/main/packs/loader';
import { THEMES } from '../themes/index';
import { releaseFailure, releaseOf } from '../shared/release';
import { releasePreviews } from '../shared/previews';

const root = process.cwd();
const args = process.argv.slice(2);
const requirePreviews = args.includes('--require-previews');
const noPreviews = args.includes('--no-previews');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
const started = Date.now();
const selected = THEMES.filter((t) => !only || t.id === only);
if (!selected.length) throw new Error(`No theme has the ID "${only}".`);
const failures: string[] = [];
for (const authored of selected) {
  try {
    await buildTheme(authored);
  } catch (e) {
    const failure = releaseFailure(authored, e);
    failures.push(failure);
    console.error(`✗ ${failure}`);
    // A GitHub Actions annotation, so a red check names the theme on the pull request itself.
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=${authored.id} release::${failure.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
  }
}
console.log(`Themes built in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
if (failures.length) {
  console.error(`${failures.length} of ${selected.length} themes failed:\n${failures.map((f) => `  ${f}`).join('\n')}`);
  process.exitCode = 1;
}

async function buildTheme(authored: (typeof THEMES)[number]): Promise<void> {
  const release = await releaseOf(authored, root);
  const { pack, files, bytes: media } = release;
  const { previews, bytes: thumbs, drawn } = noPreviews
    ? { previews: undefined, bytes: new Map<string, Buffer>(), drawn: 0 }
    : await releasePreviews(release, join(root, '.tmp', 'pack-previews'), { require: requirePreviews });
  const dir = join(root, 'dist', authored.devOnly ? 'packs-dev' : 'packs');
  // Named after the pack, as the loader requires, inside a folder the app skips.
  const stage = join(dir, '.staging', pack.id);
  const bytes = new Map([...media, ...thumbs]);
  const digest = writeRelease(stage, { ...pack, ...(previews ? { previews } : {}) }, files, bytes);
  // The release must load exactly as the app will load it, or it is not put in place.
  await loadPackDir(stage, { dir, source: 'bundled' }).catch((e: Error) => {
    rmSync(stage, { recursive: true, force: true });
    throw new Error(`the release does not load: ${e.message}`);
  });
  rmSync(join(dir, pack.id), { recursive: true, force: true });
  renameSync(stage, join(dir, pack.id));
  rmSync(join(dir, '.staging'), { recursive: true, force: true });
  console.log(`${pack.id} ${pack.version}: ${files.size} font files, ${media.size} sample pictures, ${thumbs.size} previews (${drawn} drawn), digest ${digest.slice(0, 12)}`);
}
