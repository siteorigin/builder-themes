/**
 * Build every theme in this repository into the release folders SiteOrigin Builder loads: `dist/packs/<id>/` for
 * every theme but a development fixture, and `dist/packs-dev/<id>/` for those. Building, preview rendering and
 * validation all run through the pinned Builder's own code (`builder/`), so a release that passes here loads in the app.
 *
 *   npm run build                         build every theme, drawing any thumbnail whose source changed
 *   npm run build -- --only foundation    build one theme
 *   npm run build -- --require-previews   fail rather than build without thumbnails (for releases)
 *   npm run build:fast                    skip thumbnails (format and validation checks only)
 *
 * A theme that fails is reported by its ID (and the component at fault, when there is one) and the rest still build,
 * so one run lists every broken theme; the exit code is then non-zero.
 */
import { join } from 'node:path';
import { THEMES } from '../themes/index';
import { annotation, buildThemes } from '../shared/build';

const root = process.cwd();
const args = process.argv.slice(2);
const requirePreviews = args.includes('--require-previews');
const noPreviews = args.includes('--no-previews');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
if (args.includes('--only') && (!only || only.startsWith('--'))) throw new Error('--only needs a theme ID.');
const started = Date.now();
const selected = THEMES.filter((t) => !only || t.id === only);
if (!selected.length) throw new Error(`No theme has the ID "${only}".`);
const failures = await buildThemes(selected, { root, out: join(root, 'dist'), previews: noPreviews ? undefined : { require: requirePreviews } });
console.log(`Themes built in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
if (failures.length) {
  if (process.env.GITHUB_ACTIONS) for (const f of failures) console.log(annotation(f));
  console.error(`${failures.length} of ${selected.length} themes failed:\n${failures.map((f) => `  ✗ ${f.failure}`).join('\n')}`);
  process.exitCode = 1;
}
