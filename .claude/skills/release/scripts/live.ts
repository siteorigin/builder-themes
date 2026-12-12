/**
 * Check that the live catalogue lists a release run's releases, as an app reads it: the index at the catalogue's URL,
 * verified with the catalogue keys the pinned Builder trusts and usable now, listing each release in the artifact
 * folder at its version and manifest digest, with an archive at its URL that is the bytes the index names, the run's
 * content counts, and every full-length capture the run drew, each served as the index names it.
 *
 *   npx tsx --tsconfig tsconfig.json .claude/skills/release/scripts/live.ts <artifact dir> [base URL]
 *
 * Prints one line per release and exits 1 if any check fails. The index is asked for past the edge cache. The archives
 * and captures are fetched 32 at a time (`LIVE_CONCURRENCY` sets it), so a wave of new themes checks in a few minutes.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifyCatalogueIndex } from '@builder/main/packs/catalogue-index';

const [dir, base = 'https://themes.siteorigin.com/'] = process.argv.slice(2);
if (!dir) throw new Error('usage: live.ts <artifact dir> [base URL]');
const root = base.endsWith('/') ? base : `${base}/`;
const sha256 = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const concurrency = Number(process.env.LIVE_CONCURRENCY ?? '') || 32;

/** `url`'s bytes, or null with its status: tried again on a dropped connection or a 5xx, as a reader would. */
async function bytesOf(url: string): Promise<{ bytes: Uint8Array | null; status: number | string }> {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (r.ok) return { bytes: new Uint8Array(await r.arrayBuffer()), status: r.status };
      if (r.status < 500 || n >= 4) return { bytes: null, status: r.status };
    } catch (e) {
      if (n >= 4) return { bytes: null, status: String((e as Error)?.message ?? e) };
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * n));
  }
}

/** Every fetch the checks below queue, run `concurrency` at a time once they are all queued. */
const jobs: (() => Promise<void>)[] = [];
async function runJobs(): Promise<void> {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, async () => { while (next < jobs.length) await jobs[next++](); }));
}

const res = await fetch(`${root}index.json?fresh=${Date.now()}`, { cache: 'no-store' });
if (!res.ok) throw new Error(`${root}index.json answered ${res.status}.`);
const verified = verifyCatalogueIndex(new Uint8Array(await res.arrayBuffer()), { seen: null, now: new Date() });
if (!verified.ok) throw new Error(`The live index is refused as an app would refuse it: ${verified.reason}`);
if (!verified.discovery.ok) throw new Error(`The live index can't be used: ${verified.discovery.reason}`);
const { index } = verified;
console.log(`ok    index ${index.sequence}, signed with ${verified.keyId}, expires ${index.expiresAt}: ${index.themes.map((t) => `${t.id} (${t.releases.map((r) => r.version).join(', ')})`).join('; ')}`);

let failed = false;
const reports: { id: string; record: { version: string }; listed: (typeof index.themes)[number]['releases'][number] | undefined; problems: string[]; notes: string[] }[] = [];
for (const id of readdirSync(dir).filter((d) => existsSync(join(dir, d, 'release.json')))) {
  const record = JSON.parse(readFileSync(join(dir, id, 'release.json'), 'utf8'));
  const listed = index.themes.find((t) => t.id === id)?.releases.find((r) => r.version === record.version);
  const problems: string[] = [];
  const notes: string[] = [];
  reports.push({ id, record, listed, problems, notes });
  if (!listed) problems.push('not listed');
  else {
    if (listed.digest !== record.manifestDigest) problems.push(`listed as manifest ${listed.digest}, not ${record.manifestDigest}`);
    if (listed.status !== 'listed') problems.push(`its status is ${listed.status}`);
    if (index.revoked.some((r) => r.digest === listed.digest)) problems.push('revoked');
    jobs.push(async () => {
      const { bytes, status } = await bytesOf(listed.archive.url);
      if (!bytes) problems.push(`${listed.archive.url} answered ${status}`);
      // A release already listed keeps the archive it was first published with: the same pack.json, so the same release.
      else if (bytes.length !== listed.archive.size || sha256(bytes) !== listed.archive.sha256)
        problems.push(`${listed.archive.url} is not the archive the index names`);
      else if (listed.archive.sha256 !== record.archive.sha256) notes.push(`its archive is the one first published (${listed.archive.sha256.slice(0, 12)}), the same pack.json`);
    });
    // Its content counts and every full-length capture the run drew, each served as the index names it.
    if (JSON.stringify(listed.offers.counts) !== JSON.stringify(record.offers?.counts)) problems.push('its content counts are not the run\'s');
    // A full-length capture of every kit page on both screens in the kit's own style, each where the run drew it: the same
    // kit, page, screen and style, the same picture. A listing that already had its captures keeps them (a capture the
    // index names is never replaced), so a rebuild's other pictures of the same release are a note, not a failure.
    const renders = listed.offers.renders ?? [];
    for (const k of listed.offers.siteKits)
      for (const p of k.pages)
        for (const v of ['desktop', 'phone'])
          if (!renders.some((r) => r.kit === k.id && r.page === p.key && r.viewport === v && r.variation === undefined)) problems.push(`no ${v} full-length capture of ${k.id}/${p.key}`);
    const at = (r: { kit: string; page: string; viewport: string; variation?: string; sha256: string; size: number; width: number; height: number }) =>
      `${r.kit}/${r.variation ?? ''}/${r.page}/${r.viewport}/${r.sha256}/${r.size}/${r.width}x${r.height}`;
    const want = ((record.offers?.renders ?? []) as Parameters<typeof at>[0][]).map(at);
    const have = new Set(renders.map(at));
    if (renders.length !== want.length || want.some((w) => !have.has(w))) notes.push(`it keeps the ${renders.length} full-length captures first published, not the ${want.length} this run drew`);
    for (const r of renders)
      jobs.push(async () => {
        const { bytes: picture } = await bytesOf(r.url);
        if (!picture || picture.length !== r.size || sha256(picture) !== r.sha256) problems.push(`${r.url} is not the capture the index names`);
      });
  }
}
await runJobs();
for (const { id, record, listed, problems, notes } of reports) {
  if (problems.length) {
    failed = true;
    console.log(`FAIL  ${id} ${record.version}: ${problems.join('; ')}`);
  } else
    console.log(
      `ok    ${id} ${record.version}: listed as ${listed!.digest.slice(0, 12)}, archive at ${listed!.archive.url}, ${listed!.offers.covers.length} covers, ${listed!.offers.renders?.length ?? 0} full-length captures${notes.length ? ` (${notes.join('; ')})` : ''}`
    );
}
process.exit(failed ? 1 : 0);
