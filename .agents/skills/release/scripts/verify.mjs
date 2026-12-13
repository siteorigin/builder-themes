#!/usr/bin/env node
/**
 * Check a downloaded `sopack-release` artifact against what was meant to be released: every published theme at its
 * version (less any the live catalogue already lists at that version, which a release run does not build again), signed with the release key under the expected ID, built twice to the same bytes, from the dispatched
 * commit and the pinned Builder, with archives that match their recorded SHA-256, the site kits and covers each release
 * record lists (a cover of every kit page on both screens, each beside the archive with its recorded size and SHA-256,
 * at its full size and every smaller width, and listed by the Builder's covers.json for this release), and any
 * version the live catalogue already lists built to the digest it lists (a version is published once).
 *
 *   node .agents/skills/release/scripts/verify.mjs <artifact dir> <commit> <builder commit> <key id> <published.json> \
 *     [catalogue-digests.json] [--json <file>]
 *
 * Prints one line per release and exits 1 if any check fails. `--json` also writes the result there: whether it passed,
 * the plan it was held to, each release's archive (path, size, SHA-256), manifest digest, key ID and the SHA-256 of its
 * release.json, the versions the
 * catalogue already had, and the lines printed. The Sopack workflow's `verify` job runs it on GitHub after signing, and
 * `/release` and the Catalogue workflow read that result (verified.mjs) instead of downloading the pictures.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json');
const jsonFile = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : undefined;
const [dir, commit, builder, keyId, publishedFile, catalogueFile] = args;
if (!publishedFile || (jsonAt >= 0 && !jsonFile)) {
  console.error('usage: verify.mjs <artifact dir> <commit> <builder commit> <key id> <published.json> [catalogue-digests.json] [--json <file>]');
  process.exit(2);
}
const { themes } = JSON.parse(readFileSync(publishedFile, 'utf8'));
// `<theme>@<version>` to the manifest digest the live catalogue lists for it (preflight.sh writes it).
const catalogue = catalogueFile ? JSON.parse(readFileSync(catalogueFile, 'utf8')) : {};
let failed = false;
const lines = [];
const say = (line) => {
  console.log(line);
  lines.push(line);
};
const fail = (msg) => {
  say(`FAIL  ${msg}`);
  failed = true;
};
// What --json records: each release that passed, and each version the catalogue already had.
const releases = [];
const skipped = [];

const found = readdirSync(dir, { withFileTypes: true })
  .filter((e) => e.isDirectory() && existsSync(join(dir, e.name, 'release.json')))
  .map((e) => e.name);
for (const { id, version } of themes) {
  if (found.includes(id)) continue;
  // A version is published once: the release run builds only the themes whose version the catalogue does not list.
  if (catalogue[`${id}@${version}`]) {
    say(`skip  ${id} ${version}: already in the catalogue, not built again`);
    skipped.push({ id, version, manifestDigest: catalogue[`${id}@${version}`] });
  } else fail(`${id}: no release in the artifact`);
}
for (const id of found) if (!themes.some((t) => t.id === id)) fail(`${id}: released, but not a published theme`);

for (const { id, version } of themes.filter((t) => found.includes(t.id))) {
  const r = JSON.parse(readFileSync(join(dir, id, 'release.json'), 'utf8'));
  const problems = [];
  if (r.id !== id) problems.push(`id is ${r.id}`);
  if (r.version !== version) problems.push(`version ${r.version}, not ${version}`);
  if (r.publishable !== true) problems.push('not publishable (signed with the test key)');
  if (r.keyId !== keyId) problems.push(`signed under ${r.keyId}, not ${keyId}`);
  if (r.reproducible !== true) problems.push('not built twice to the same bytes');
  if (r.source?.commit !== commit) problems.push(`built from ${r.source?.commit}, not ${commit}`);
  if (r.source?.dirty !== false) problems.push('built from a dirty checkout');
  if (r.source?.builder !== builder) problems.push(`built on Builder ${r.source?.builder}, not ${builder}`);
  const listed = catalogue[`${id}@${version}`];
  if (listed && r.manifestDigest !== listed)
    problems.push(`the catalogue already lists ${version} as manifest ${listed}, and this built ${r.manifestDigest}: give the theme a new version`);
  const archive = join(dir, id, r.archive?.path ?? '');
  if (!r.archive?.path || !existsSync(archive)) problems.push('archive missing');
  else {
    const bytes = readFileSync(archive);
    const sha = createHash('sha256').update(bytes).digest('hex');
    if (sha !== r.archive.sha256) problems.push('archive SHA-256 differs from release.json');
    if (bytes.length !== r.archive.bytes) problems.push('archive size differs from release.json');
    const side = join(dir, id, `${r.archive.path}.sha256`);
    if (!existsSync(side) || readFileSync(side, 'utf8').split(/\s+/)[0] !== sha) problems.push('.sha256 file missing or different');
  }
  if (!r.offers?.siteKits?.length) problems.push('lists no site kit');
  if (!r.offers?.covers?.length) problems.push('lists no cover');
  for (const k of r.offers?.siteKits ?? []) if (!k.pages?.length) problems.push(`lists no page of ${k.id}`);
  // A kit's covers are drawn all or none: every page of every kit, on both screens, in its own style and in each other
  // style variation of the theme.
  for (const k of r.offers?.siteKits ?? [])
    for (const style of [undefined, ...(r.offers.styleVariations ?? []).map((v) => v.id).filter((id) => id !== k.variation)])
      for (const p of k.pages ?? [])
        for (const v of ['desktop', 'phone'])
          if (!r.offers.covers?.some((c) => c.kit === k.id && c.page === p.key && c.viewport === v && c.variation === style))
            problems.push(`no ${v} cover of ${k.id}/${p.key}${style ? ` in ${style}` : ''}`);
  // The Builder's covers.json beside the archive names this release and lists exactly the covers the record does.
  const coversList = join(dir, id, 'covers.json');
  const coverIndex = existsSync(coversList) ? JSON.parse(readFileSync(coversList, 'utf8')) : null;
  // Every width of a picture is part of its row: its full size, then each smaller one, narrowest first.
  const widthRow = (s) => [s.file, s.size, s.sha256, s.width, s.height];
  const pictureRow = (c) =>
    JSON.stringify([c.kit, c.variation ?? null, c.page, c.viewport, c.file, c.size, c.sha256, c.width, c.height, c.alt, Array.isArray(c.sizes) ? c.sizes.map(widthRow) : null]);
  /**
   * Every file of a picture the record lists, its full size and each smaller width, beside the archive with its recorded
   * size and SHA-256, and only a file of its kind (`pattern`), so nothing it names reads outside the release's folder.
   */
  const checkFiles = (c, what, pattern) => {
    if (!Array.isArray(c.sizes) || !c.sizes.length) problems.push(`${what} ${c.file} lists no smaller width`);
    for (const f of [c, ...(Array.isArray(c.sizes) ? c.sizes : [])]) {
      if (typeof f.file !== 'string' || !pattern.test(f.file)) {
        problems.push(`a ${what} at ${JSON.stringify(f.file)}`);
        continue;
      }
      const at = join(dir, id, f.file);
      if (!existsSync(at)) problems.push(`${what} ${f.file} missing`);
      else {
        const bytes = readFileSync(at);
        if (bytes.length !== f.size || createHash('sha256').update(bytes).digest('hex') !== f.sha256) problems.push(`${what} ${f.file} differs from release.json`);
      }
    }
  };
  // The same rows, each as often: a list that repeats one is not the record's.
  const sameRows = (a, b) => a.length === b.length && JSON.stringify(a.map(pictureRow).sort()) === JSON.stringify(b.map(pictureRow).sort());
  if (!coverIndex) problems.push('covers.json missing');
  else if (coverIndex.theme !== id || coverIndex.version !== version || coverIndex.digest !== r.manifestDigest) problems.push('covers.json is not of this release');
  else {
    if (!sameRows(coverIndex.covers ?? [], r.offers?.covers ?? [])) problems.push('covers.json and release.json list different covers');
  }
  for (const c of r.offers?.covers ?? []) checkFiles(c, 'cover', /^covers\/[a-z0-9.-]+\.webp$/);
  // Its content counts, and a full-length capture of every page of every kit on both screens, in the kit's own style,
  // each beside the archive with its recorded size and SHA-256 at every width, and listed by the Builder's captures.json
  // for this release.
  const counts = r.offers?.counts;
  if (!counts || !['components', 'pageLayouts', 'patterns'].every((k) => Number.isInteger(counts[k]) && counts[k] >= 0)) problems.push('lists no content counts');
  if (!r.offers?.renders?.length) problems.push('lists no full-length capture');
  for (const k of r.offers?.siteKits ?? [])
    for (const p of k.pages ?? [])
      for (const v of ['desktop', 'phone'])
        if (!r.offers.renders?.some((c) => c.kit === k.id && c.page === p.key && c.viewport === v && c.variation === undefined)) problems.push(`no ${v} full-length capture of ${k.id}/${p.key}`);
  const capturesList = join(dir, id, 'captures.json');
  const captures = existsSync(capturesList) ? JSON.parse(readFileSync(capturesList, 'utf8')) : null;
  if (!captures) problems.push('captures.json missing');
  else if (captures.theme !== id || captures.version !== version || captures.digest !== r.manifestDigest) problems.push('captures.json is not of this release');
  else {
    // The Builder's list and the record agree, capture for capture.
    if (!sameRows(captures.captures ?? [], r.offers?.renders ?? [])) problems.push('captures.json and release.json list different captures');
  }
  for (const c of r.offers?.renders ?? []) checkFiles(c, 'capture', /^captures\/[A-Za-z0-9._-]+\.webp$/);
  if (problems.length) fail(`${id} ${version}: ${problems.join('; ')}`);
  else {
    say(`ok    ${id} ${version}${listed ? ' (already published, same release)' : ''}: ${r.archive.path}, ${r.archive.bytes} bytes, sha256 ${r.archive.sha256}, manifest ${r.manifestDigest}, ${r.keyId}`);
    // The record's own bytes too, so a copy of it can be held to the one checked here.
    const recordSha256 = createHash('sha256').update(readFileSync(join(dir, id, 'release.json'))).digest('hex');
    releases.push({ id, version, archive: { path: r.archive.path, bytes: r.archive.bytes, sha256: r.archive.sha256 }, manifestDigest: r.manifestDigest, keyId: r.keyId, alreadyPublished: Boolean(listed), recordSha256 });
  }
}
if (jsonFile)
  writeFileSync(
    jsonFile,
    `${JSON.stringify({ ok: !failed, plan: { commit, builder, keyId, themes: themes.map(({ id, version }) => ({ id, version })), catalogue }, releases, skipped, lines }, null, 2)}\n`
  );
process.exit(failed ? 1 : 0);
