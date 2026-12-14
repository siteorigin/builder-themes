/**
 * Draw published themes' kit covers and full-length captures as a release draws them, and fail naming every picture
 * that cannot be drawn (shared/kit-pictures.ts). Nothing is signed or written beside a release: the pictures go to
 * `.tmp/kit-pictures/<id>/`, where a later run finds the ones it drew before (a picture that failed is never kept).
 * Then each kit drawn is built as the production website Studio's Export files builds, as a release builds it
 * (shared/kit-websites.ts), in `.tmp/kit-websites/<id>/` (a shard's own folder for each shard), and a kit that does not build fails it too.
 * Pull request CI runs it for each theme a change reaches, a shard at a time (scripts/kit-picture-themes.ts).
 *
 *   npm run kit-pictures                                  every published theme
 *   npm run kit-pictures -- --only <id>[,<id>…]           some of them
 *   npm run kit-pictures -- --only <id> --shard <i>/<n>   one shard of one theme's kits (kitShards)
 *
 * It needs Playwright's Chromium (`npx playwright install chromium`), and the website template's packages, installed
 * once from its lockfile (network).
 */
import { join } from 'node:path';
import type { AuthoredPack } from '@catalogue/pack';
import { PUBLISHED_THEMES } from '../themes/index';
import { annotation } from '../shared/annotation';
import { atCommitTime } from '../shared/commit-time';
import { drawKitPictures, kitShards, namedFailure, parseShard } from '../shared/kit-pictures';
import { buildKitWebsites } from '../shared/kit-websites';
import { attestedRelease } from '../shared/build';
import { packOf } from '../shared/release';
import { themeAttestations } from '../shared/static-html';

// The date a page draws (a `{year}`, the upcoming events a kit lists) is read in UTC on the day of the commit drawn, as a
// release reads it (atCommitTime), so the same commit always draws the same pages and a rerun gives the same answer. A
// release builds `develop`'s head, a later commit whose day a pull request cannot know: a page that draws differently
// on that day is caught by the release alone.
process.env.TZ = 'UTC';

const root = process.cwd();
const args = process.argv.slice(2);
const OPTIONS = ['only', 'shard'];
const opts: Record<string, string> = {};
for (let i = 0; i < args.length; i++) {
  const name = args[i].replace(/^--/, '');
  const value = args[i + 1];
  if (!args[i].startsWith('--') || !OPTIONS.includes(name)) throw new Error(`Unknown argument ${args[i]}: see scripts/kit-pictures.ts.`);
  if (value === undefined || value === '' || value.startsWith('--')) throw new Error(`--${name} needs a value.`);
  if (name in opts) throw new Error(`--${name} is given twice: name every theme in one --only, separated by commas.`);
  opts[name] = value;
  i++;
}
const onlyIds = opts.only?.split(',').map((id) => id.trim()).filter(Boolean);
if (opts.only !== undefined && !onlyIds?.length) throw new Error('--only names no theme.');
const unknown = onlyIds?.filter((id) => !PUBLISHED_THEMES.some((t) => t.id === id)) ?? [];
if (unknown.length) throw new Error(`No published theme has the ID ${unknown.map((id) => `"${id}"`).join(', ')} (PUBLISHED_THEMES, themes/index.ts).`);
const themes: AuthoredPack[] = PUBLISHED_THEMES.filter((t) => !onlyIds || onlyIds.includes(t.id));
const shard = opts.shard === undefined ? undefined : parseShard(opts.shard);
if (shard && themes.length !== 1) throw new Error('--shard draws part of one theme: name it with --only.');

const github = !!process.env.GITHUB_ACTIONS;
const failures: string[] = [];
const started = Date.now();
for (const theme of themes) {
  try {
    let kits: string[] | undefined;
    let part = '';
    if (shard) {
      const shards = kitShards(packOf(theme, root).pack);
      if (shards.length !== shard.count) throw new Error(`its kits are drawn in ${shards.length} shard${shards.length === 1 ? '' : 's'}, not ${shard.count}: list them again (scripts/kit-picture-themes.ts).`);
      kits = shards[shard.index - 1];
      part = ` (shard ${shard.index} of ${shard.count}: ${kits.join(', ')})`;
    }
    const t = Date.now();
    // As the release makes it, its plain-HTML attestations included, so its kits build as the release's do.
    const release = await attestedRelease(theme, root, themeAttestations(theme.id, root).declared);
    const drawn = await atCommitTime(root, () => drawKitPictures(theme, root, join(root, '.tmp', 'kit-pictures', theme.id), kits, release));
    console.log(`${theme.id}${part}: ${drawn.covers} covers and ${drawn.captures} full-length captures of ${drawn.kits.length} site kit${drawn.kits.length === 1 ? '' : 's'} (${drawn.drawn} drawn) in ${((Date.now() - t) / 1000).toFixed(1)}s.`);
    const w = Date.now();
    await atCommitTime(root, () => buildKitWebsites(release, { work: join(root, '.tmp', 'kit-websites', shard ? `${theme.id}-${shard.index}-of-${shard.count}` : theme.id), kits: drawn.kits, root, log: console.log }));
    console.log(`${theme.id}${part}: ${drawn.kits.length} site kit${drawn.kits.length === 1 ? '' : 's'} built as websites in ${((Date.now() - w) / 1000).toFixed(1)}s.`);
  } catch (e) {
    const failure = namedFailure(theme.id, e);
    failures.push(failure);
    console.error(github ? annotation({ theme: theme.id, failure }, 'kit pictures') : `✗ ${failure}`);
  }
}
console.log(`${themes.length - failures.length} of ${themes.length} theme${themes.length === 1 ? '' : 's'} drawn whole and built as websites in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
if (failures.length) process.exitCode = 1;
