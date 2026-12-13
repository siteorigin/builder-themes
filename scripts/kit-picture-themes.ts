/**
 * The kit picture jobs a change needs, for pull request CI: one `{ "theme", "shard" }` for each shard of each published
 * theme the change reaches (shared/theme-reach.ts), printed as a JSON array on the last line, `[]` when it reaches none.
 * Each is drawn by `npm run kit-pictures -- --only <theme> --shard <shard>`. Why each theme is reached goes to stderr.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/kit-picture-themes.ts <base>
 *
 * The change is everything committed since `<base>` and HEAD last met (their merge base): in CI, HEAD is the pull
 * request's merge commit and `<base>` its first parent. The themes are loaded, to shard them, only when one is reached.
 */
import { execFileSync } from 'node:child_process';
import { publishedFolders, reachedThemes, REGISTRY } from '../shared/theme-reach';

const root = process.cwd();
const base = process.argv[2];
if (!base || process.argv.length > 3) throw new Error('Usage: scripts/kit-picture-themes.ts <base>');
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const mergeBase = git('merge-base', base, 'HEAD').trim();
// Both sides of a move, every kind of change, NUL-separated so no path is misread.
const changed = git('diff', '--no-renames', '--name-only', '-z', mergeBase, 'HEAD').split('\0').filter(Boolean);
const reached = reachedThemes({
  root,
  changed,
  published: publishedFolders(git('show', `HEAD:${REGISTRY}`)),
  publishedAtBase: publishedFolders(git('show', `${mergeBase}:${REGISTRY}`))
});
for (const { id, why } of reached) console.error(`${id}: ${why}.`);
if (!reached.length) console.error(`No published theme's kit pictures are reached by the ${changed.length} changed path${changed.length === 1 ? '' : 's'}.`);

const jobs: { theme: string; shard: string }[] = [];
if (reached.length) {
  // Loaded only now: a change that reaches no theme never needs the Builder.
  const { PUBLISHED_THEMES } = await import('../themes/index');
  const { kitShards } = await import('../shared/kit-pictures');
  const { packOf } = await import('../shared/release');
  for (const { id } of reached) {
    const theme = PUBLISHED_THEMES.find((t) => t.id === id);
    if (!theme) throw new Error(`themes/${id}/ is published, but no published theme has the ID "${id}": a theme's ID is its folder's name.`);
    const count = kitShards(packOf(theme, root).pack).length;
    for (let i = 1; i <= count; i++) jobs.push({ theme: id, shard: `${i}/${count}` });
  }
}
console.log(JSON.stringify(jobs));
