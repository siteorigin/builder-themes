/**
 * Build every theme in this repository into the release folders SiteOrigin Builder loads: `dist/packs/<id>/` for
 * every theme but a development fixture, and `dist/packs-dev/<id>/` for those. Building, preview rendering and
 * validation all run through the pinned Builder's own code (`builder/`), so a release that passes here loads in the app.
 *
 *   npm run build                         build every theme, drawing any thumbnail whose source changed
 *   npm run build -- --only foundation    build one theme (or several: --only foundation,<id>)
 *   npm run build -- --out <dir>          write `<dir>/packs/` and `<dir>/packs-dev/` in place of `dist/`
 *   npm run build -- --require-previews   fail rather than build without thumbnails (for releases)
 *   npm run build:fast                    skip thumbnails (format and validation checks only)
 *
 * A theme that fails is reported by its ID (and the component at fault, when there is one) and the rest still build,
 * so one run lists every broken theme; the exit code is then non-zero.
 */
import { resolve } from 'node:path';
import { THEMES } from '../themes/index';
import { annotation, buildThemes } from '../shared/build';

const root = process.cwd();
const args = process.argv.slice(2);
const requirePreviews = args.includes('--require-previews');
const noPreviews = args.includes('--no-previews');
const value = (flag: string, what: string) => {
  if (!args.includes(flag)) return undefined;
  const given = args[args.indexOf(flag) + 1];
  if (!given || given.startsWith('--')) throw new Error(`${flag} needs ${what}.`);
  return given;
};
const only = value('--only', 'a theme ID')?.split(',').map((id) => id.trim()).filter(Boolean);
if (only && !only.length) throw new Error('--only needs a theme ID.');
const out = resolve(root, value('--out', 'a folder') ?? 'dist');
const started = Date.now();
for (const id of only ?? []) if (!THEMES.some((t) => t.id === id)) throw new Error(`No theme has the ID "${id}".`);
const selected = THEMES.filter((t) => !only || only.includes(t.id));
const failures = await buildThemes(selected, { root, out, previews: noPreviews ? undefined : { require: requirePreviews } });
console.log(`Themes built in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
if (failures.length) {
  if (process.env.GITHUB_ACTIONS) for (const f of failures) console.log(annotation(f));
  console.error(`${failures.length} of ${selected.length} themes failed:\n${failures.map((f) => `  ✗ ${f.failure}`).join('\n')}`);
  process.exitCode = 1;
}
