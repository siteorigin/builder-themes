#!/usr/bin/env node
/**
 * Read the result of a release run's `verify` job (the Sopack workflow): the `sopack-verification` artifact, a few
 * kilobytes, holding `verification.json` (verify.mjs's `--json` result, with the `sopack-release` artifact it checked)
 * and each release's `release.json`. It checks that GitHub held the releases to the plan given here and that every check
 * passed, so the 2 GB of pictures need not be downloaded to check them again.
 *
 *   node .agents/skills/release/scripts/verified.mjs <verification dir> --commit <sha> --builder <sha> --key-id <id> \
 *     [--published <published.json>] [--catalogue <catalogue-digests.json>] [--releases <dir>]
 *
 * - `--commit`, `--builder`, `--key-id`: the commit the run was dispatched on, its Builder pin, and the key ID it was
 *   to sign under. The result must have been verified against exactly these.
 * - `--published` (preflight.sh's `published.json`): every published theme at its version; the result's plan must be
 *   the same themes at the same versions, and each must be released or skipped exactly once.
 * - `--catalogue` (preflight.sh's `catalogue-digests.json`): the live catalogue as /release read it. Each planned
 *   version must be listed with the same digest in the snapshot the run was planned on, or unlisted in both: a publish
 *   between the two means the plan moved underneath the run.
 * - `--releases`: the release folders to match the result against, one for one (Catalogue passes the releases it
 *   downloaded). Without it, the `release.json` copies in the verification folder are matched.
 *
 * Prints one line per release (version, archive, size, SHA-256, manifest digest, key ID) and the release artifact it
 * was verified from, and exits 1 if anything differs or a check did not pass.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) flags[args[i].slice(2)] = args[++i];
  else positional.push(args[i]);
}
const [dir] = positional;
const known = ['commit', 'builder', 'key-id', 'published', 'catalogue', 'releases'];
if (!dir || !flags.commit || !flags.builder || !flags['key-id'] || Object.keys(flags).some((f) => !known.includes(f) || !flags[f])) {
  console.error(
    'usage: verified.mjs <verification dir> --commit <sha> --builder <sha> --key-id <id> [--published <published.json>] [--catalogue <catalogue-digests.json>] [--releases <dir>]'
  );
  process.exit(2);
}

let failed = false;
const fail = (msg) => {
  console.log(`FAIL  ${msg}`);
  failed = true;
};
const read = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    fail(`${file} could not be read: ${e.message}`);
    return null;
  }
};

const result = read(join(dir, 'verification.json'));
const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
// The shape first, so a malformed result fails here rather than passing as empty lists or stopping with an exception.
const rows = (x) => Array.isArray(x) && x.every((r) => isObject(r) && typeof r.id === 'string' && typeof r.version === 'string');
if (
  !isObject(result) ||
  !isObject(result.plan) ||
  !rows(result.plan.themes) ||
  !isObject(result.plan.catalogue) ||
  !rows(result.releases) ||
  !rows(result.skipped) ||
  !result.releases.every((r) => isObject(r.archive) && typeof r.alreadyPublished === 'boolean') ||
  !Array.isArray(result.lines)
) {
  if (result) fail('verification.json is not a verify.mjs result');
  process.exit(1);
}
const { plan, releases, skipped } = result;

if (result.ok !== true) {
  fail('the run did not pass its verification:');
  for (const line of result.lines) if (String(line).startsWith('FAIL')) console.log(`      ${line}`);
}
if (plan.commit !== flags.commit) fail(`verified against commit ${plan.commit}, not ${flags.commit}`);
if (plan.builder !== flags.builder) fail(`verified against Builder ${plan.builder}, not ${flags.builder}`);
if (plan.keyId !== flags['key-id']) fail(`verified against key ID ${plan.keyId}, not ${flags['key-id']}`);
const artifact = result.artifact ?? {};
if (!/^[0-9]+$/.test(String(artifact.id ?? '')) || !/^[0-9a-f]{64}$/.test(String(artifact.digest ?? '')))
  fail('names no sopack-release artifact (its ID and SHA-256)');

const planned = plan.themes;
const key = ({ id, version }) => `${id}@${version}`;
if (flags.published) {
  const published = read(flags.published);
  const want = (published?.themes ?? []).map(key).sort();
  const have = planned.map(key).sort();
  if (JSON.stringify(want) !== JSON.stringify(have)) fail(`verified against the themes ${have.join(', ') || 'none'}, not ${want.join(', ') || 'none'}`);
}
if (flags.catalogue) {
  const local = read(flags.catalogue) ?? {};
  const snapshot = plan.catalogue;
  for (const t of planned)
    if ((local[key(t)] ?? null) !== (snapshot[key(t)] ?? null))
      fail(`${t.id} ${t.version}: the catalogue listed it as ${local[key(t)] ?? 'nothing'} here and ${snapshot[key(t)] ?? 'nothing'} when the run was planned`);
}

// Every planned theme once: released (verified) or skipped (already in the catalogue at that version), never both.
const seen = new Map();
for (const r of releases) seen.set(r.id, (seen.get(r.id) ?? 0) + 1);
for (const s of skipped) seen.set(s.id, (seen.get(s.id) ?? 0) + 1);
for (const t of planned) if (seen.get(t.id) !== 1) fail(`${t.id} ${t.version}: ${seen.get(t.id) ? 'listed more than once' : 'neither released nor skipped'} in the result`);
for (const id of seen.keys()) if (!planned.some((t) => t.id === id)) fail(`${id}: in the result, but not a planned theme`);
for (const s of skipped) {
  const t = planned.find((p) => p.id === s.id);
  if (t && (s.version !== t.version || !plan.catalogue[key(t)] || s.manifestDigest !== plan.catalogue[key(t)]))
    fail(`${s.id}: skipped at ${s.version}, which the catalogue snapshot does not list as ${s.manifestDigest}`);
}

// The release records, one for one with the verified rows.
const recordsDir = flags.releases ?? dir;
if (!existsSync(recordsDir) || !statSync(recordsDir).isDirectory()) fail(`${recordsDir} is not a folder of releases`);
const folders = existsSync(recordsDir) && statSync(recordsDir).isDirectory()
  ? readdirSync(recordsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && existsSync(join(recordsDir, e.name, 'release.json')))
      .map((e) => e.name)
  : [];
for (const id of folders) if (!releases.some((r) => r.id === id)) fail(`${id}: a release in ${recordsDir} that was not verified`);
for (const r of releases) {
  const problems = [];
  const t = planned.find((p) => p.id === r.id);
  if (t && r.version !== t.version) problems.push(`verified at ${r.version}, not ${t.version}`);
  if (r.keyId !== flags['key-id']) problems.push(`signed under ${r.keyId}, not ${flags['key-id']}`);
  // A version the catalogue already listed must be the release it listed (a version is published once).
  const listed = t ? plan.catalogue[key(t)] : undefined;
  if (listed && r.manifestDigest !== listed) problems.push(`the catalogue snapshot lists it as manifest ${listed}, not ${r.manifestDigest}`);
  if (Boolean(listed) !== r.alreadyPublished) problems.push(`marked ${r.alreadyPublished ? '' : 'not '}already published, which the catalogue snapshot does not say`);
  const file = join(recordsDir, r.id, 'release.json');
  const record = folders.includes(r.id) ? read(file) : null;
  if (!record) problems.push(`no release.json in ${recordsDir}`);
  else {
    const fields = (x) => JSON.stringify([x.id, x.version, x.archive?.path, x.archive?.bytes, x.archive?.sha256, x.manifestDigest, x.keyId]);
    if (fields(record) !== fields(r)) problems.push('its release.json is not the one verified');
    else if (createHash('sha256').update(readFileSync(file)).digest('hex') !== r.recordSha256) problems.push('its release.json is not, byte for byte, the one verified');
  }
  if (problems.length) fail(`${r.id} ${r.version}: ${problems.join('; ')}`);
  else
    console.log(
      `ok    ${r.id} ${r.version}${r.alreadyPublished ? ' (already published, same release)' : ''}: ${r.archive.path}, ${r.archive.bytes} bytes, sha256 ${r.archive.sha256}, manifest ${r.manifestDigest}, ${r.keyId}`
    );
}
for (const s of skipped) console.log(`skip  ${s.id} ${s.version}: already in the catalogue, not built again`);
if (!failed) console.log(`ok    verified from sopack-release artifact ${artifact.id}, sha256 ${artifact.digest}`);
process.exit(failed ? 1 : 0);
