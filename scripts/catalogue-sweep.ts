/**
 * The catalogue's sweep: which archives and covers in its bucket the published index no longer names, and which of
 * them may be deleted now (shared/catalogue.ts sweepPlan). scripts/catalogue-sweep.sh lists the bucket, runs this, and
 * deletes what it says.
 *
 *   npm run catalogue:sweep -- --current <index.json> --written <ISO time> --objects <objects.json> --out <plan.json>
 *
 * `--current` is the published index, `--written` when it was written to the bucket, `--objects` the bucket's archives
 * and covers (`[{ "key", "lastModified" }]`). Options: `--base-url <url>` (CATALOGUE_BASE_URL, or
 * https://themes.siteorigin.com/), `--now <ISO time>`, and `--test-key`, which reads an index signed with this
 * repository's catalogue test key rather than one the pinned Builder trusts (for trying it out). It writes `<plan.json>`:
 * `{ "remove": [keys], "waiting": [keys] }`. It needs no key: the index is only read, and checked as an app checks it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { TRUSTED_CATALOGUE_KEYS } from '@builder/main/packs/catalogue-index';
import { catalogueTestKey, readPublished, sweepPlan, verifyingKeys, type BucketObject } from '../shared/catalogue';

const args = process.argv.slice(2);
const OPTIONS = ['current', 'written', 'objects', 'out', 'base-url', 'now'];
for (let i = 0; i < args.length; i++) {
  const name = args[i].replace(/^--/, '');
  if (OPTIONS.includes(name) && args[i].startsWith('--') && i + 1 < args.length) i++;
  else if (args[i] !== '--test-key') throw new Error(`Unknown or incomplete argument ${args[i]}: see scripts/catalogue-sweep.ts.`);
}
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const need = (name: string) => opt(name) ?? (() => { throw new Error(`Pass --${name}: see scripts/catalogue-sweep.ts.`); })();
const time = (name: string, value: string) => {
  const t = new Date(value);
  if (Number.isNaN(t.getTime())) throw new Error(`--${name} ${value} is not a time.`);
  return t;
};

const now = opt('now') ? time('now', opt('now')!) : new Date();
const written = time('written', need('written'));
const baseUrl = opt('base-url') ?? process.env.CATALOGUE_BASE_URL ?? 'https://themes.siteorigin.com/';
const keys = args.includes('--test-key') ? verifyingKeys(catalogueTestKey()) : TRUSTED_CATALOGUE_KEYS;
const { index } = readPublished(readFileSync(need('current')), keys, now);
const objects = JSON.parse(readFileSync(need('objects'), 'utf8')) as BucketObject[];
if (!Array.isArray(objects) || !objects.every((o) => typeof o?.key === 'string' && typeof o?.lastModified === 'string'))
  throw new Error(`${opt('objects')} is not a list of { key, lastModified }.`);
const plan = sweepPlan(index, baseUrl, objects, written, now);
writeFileSync(need('out'), JSON.stringify(plan, null, 2) + '\n');
console.log(`Index ${index.sequence}, written ${written.toISOString()}: ${objects.length} archives and covers in the bucket, ${plan.remove.length} to delete now, ${plan.waiting.length} no longer named but not yet a day old.`);
