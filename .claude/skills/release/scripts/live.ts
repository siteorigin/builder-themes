/**
 * Check that the live catalogue lists a release run's releases, as an app reads it: the index at the catalogue's URL,
 * verified with the catalogue keys the pinned Builder trusts and usable now, listing each release in the artifact
 * folder at its version and manifest digest, with an archive at its URL that is the bytes the index names.
 *
 *   npx tsx --tsconfig tsconfig.json .claude/skills/release/scripts/live.ts <artifact dir> [base URL]
 *
 * Prints one line per release and exits 1 if any check fails. The index is asked for past the edge cache.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifyCatalogueIndex } from '@builder/main/packs/catalogue-index';

const [dir, base = 'https://themes.siteorigin.com/'] = process.argv.slice(2);
if (!dir) throw new Error('usage: live.ts <artifact dir> [base URL]');
const root = base.endsWith('/') ? base : `${base}/`;
const sha256 = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');

const res = await fetch(`${root}index.json?fresh=${Date.now()}`, { cache: 'no-store' });
if (!res.ok) throw new Error(`${root}index.json answered ${res.status}.`);
const verified = verifyCatalogueIndex(new Uint8Array(await res.arrayBuffer()), { seen: null, now: new Date() });
if (!verified.ok) throw new Error(`The live index is refused as an app would refuse it: ${verified.reason}`);
if (!verified.discovery.ok) throw new Error(`The live index can't be used: ${verified.discovery.reason}`);
const { index } = verified;
console.log(`ok    index ${index.sequence}, signed with ${verified.keyId}, expires ${index.expiresAt}: ${index.themes.map((t) => `${t.id} (${t.releases.map((r) => r.version).join(', ')})`).join('; ')}`);

let failed = false;
for (const id of readdirSync(dir).filter((d) => existsSync(join(dir, d, 'release.json')))) {
  const record = JSON.parse(readFileSync(join(dir, id, 'release.json'), 'utf8'));
  const listed = index.themes.find((t) => t.id === id)?.releases.find((r) => r.version === record.version);
  const problems: string[] = [];
  if (!listed) problems.push('not listed');
  else {
    if (listed.digest !== record.manifestDigest) problems.push(`listed as manifest ${listed.digest}, not ${record.manifestDigest}`);
    if (listed.status !== 'listed') problems.push(`its status is ${listed.status}`);
    if (index.revoked.some((r) => r.digest === listed.digest)) problems.push('revoked');
    const archive = await fetch(listed.archive.url);
    const bytes = archive.ok ? new Uint8Array(await archive.arrayBuffer()) : null;
    if (!bytes) problems.push(`${listed.archive.url} answered ${archive.status}`);
    else if (bytes.length !== listed.archive.size || sha256(bytes) !== listed.archive.sha256 || listed.archive.sha256 !== record.archive.sha256)
      problems.push(`${listed.archive.url} is not the archive the release run signed`);
  }
  if (problems.length) {
    failed = true;
    console.log(`FAIL  ${id} ${record.version}: ${problems.join('; ')}`);
  } else console.log(`ok    ${id} ${record.version}: listed as ${listed!.digest.slice(0, 12)}, archive at ${listed!.archive.url}`);
}
process.exit(failed ? 1 : 0);
