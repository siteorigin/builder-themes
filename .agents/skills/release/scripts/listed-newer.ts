/**
 * The newest version of `<theme>` the live catalogue names, printed when it is `<version>` or later (nothing
 * otherwise): the catalogue lists each theme's current release and keeps the ones it replaced archived, and versions
 * only rise (shared/catalogue.ts).
 * Ordered as Studio orders versions (comparePackVersions), so a pre-release ranks below its release.
 *
 *   npx tsx --tsconfig tsconfig.json .agents/skills/release/scripts/listed-newer.ts <catalogue-digests.json> <theme> <version>
 */
import { readFileSync } from 'node:fs';
import { comparePackVersions } from '@catalogue/pack';

const [file, theme, version] = process.argv.slice(2);
if (!version) throw new Error('usage: listed-newer.ts <catalogue-digests.json> <theme> <version>');
const listed = Object.keys(JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>)
  .filter((k) => k.startsWith(`${theme}@`))
  .map((k) => k.slice(theme.length + 1));
const newest = listed.reduce<string | null>((a, b) => (a === null || comparePackVersions(b, a) > 0 ? b : a), null);
if (newest !== null && comparePackVersions(newest, version) >= 0) console.log(newest);
