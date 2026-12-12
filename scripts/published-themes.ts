/**
 * Print the published themes' IDs (PUBLISHED_THEMES, themes/index.ts) as a JSON array, for the Sopack workflow, which
 * builds each one's release in a job of its own.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/published-themes.ts
 *   npx tsx --tsconfig tsconfig.json scripts/published-themes.ts --unreleased [--base-url <url>]
 *
 * `--unreleased` leaves out each theme whose version the live catalogue index already lists: a version is published
 * once, so a release run builds only the themes whose version is new. The index is read from `--base-url`, else
 * CATALOGUE_BASE_URL, else https://themes.siteorigin.com/; while there is none (404), every theme is new. Its signature
 * is not checked here: a wrong list only builds a theme again or leaves one out, and the Catalogue workflow refuses a
 * release at a version the index lists as anything else.
 */
import { PUBLISHED_THEMES } from '../themes/index';

const args = process.argv.slice(2);
const unreleased = args.includes('--unreleased');
const at = args.indexOf('--base-url');
const baseUrl = (at >= 0 ? args[at + 1] : undefined) ?? process.env.CATALOGUE_BASE_URL ?? 'https://themes.siteorigin.com/';

/** `<theme>@<version>` for every release the live index lists. */
async function listed(): Promise<Set<string>> {
  const response = await fetch(new URL('index.json', baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`), { cache: 'no-store' });
  if (response.status === 404) return new Set();
  if (!response.ok) throw new Error(`The catalogue index could not be read: ${response.status} ${response.statusText}.`);
  const signed = (await response.json()) as { payload?: string };
  if (typeof signed.payload !== 'string') throw new Error('The catalogue index has no payload.');
  const index = JSON.parse(Buffer.from(signed.payload, 'base64').toString('utf8')) as {
    themes?: { id: string; releases?: { version: string }[] }[];
  };
  return new Set((index.themes ?? []).flatMap((t) => (t.releases ?? []).map((r) => `${t.id}@${r.version}`)));
}

const skip = unreleased ? await listed() : new Set<string>();
const ids = PUBLISHED_THEMES.filter((theme) => !skip.has(`${theme.id}@${theme.version}`)).map((theme) => theme.id);
for (const theme of PUBLISHED_THEMES)
  if (skip.has(`${theme.id}@${theme.version}`)) console.error(`${theme.id} ${theme.version} is already in the catalogue: not built again.`);
console.log(JSON.stringify(ids));
