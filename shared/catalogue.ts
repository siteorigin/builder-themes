/**
 * The theme catalogue index (siteorigin/builder#4979): the one signed list of published releases that SiteOrigin
 * Builder fetches from the catalogue to learn which themes it may install. This module builds the next index from the
 * one already published and the releases a release run signed, signs it with the catalogue key, and plans the uploads
 * that publish it (#96).
 *
 * The rules it keeps, which the Builder's verifier holds every app to as well:
 *
 * - A release already published stays in the index, listed or archived, and is never dropped.
 * - A theme version is published once: a release with the theme and version of a published one and another manifest
 *   digest is refused, and a release that is the published one (the same digest) is left as it is.
 * - The sequence always rises, and every index is issued afresh with a new expiry, so a run with nothing new re-signs
 *   the index and it never lapses while nothing ships.
 * - A revocation is never dropped. New ones come only from `catalogue/revoked.json`, a reviewed change; re-signing
 *   alone (`renew`) carries the published revocations and adds none.
 *
 * A release enters the index from its own archive: the `.sopack` must be the size and SHA-256 its `release.json`
 * records, its `pack.json` the recorded manifest digest, signed with a key the pinned Builder trusts for theme code,
 * and its offers (kits, variations, fonts, covers) are read from that `pack.json` and the cover files in the archive
 * (shared/release-offers.ts). So a release run's output from before `release.json` described its offers is listed
 * exactly as the download holds it too.
 */
import { createHash, createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CATALOGUE_INDEX_FORMAT,
  type CatalogueIndex,
  type CatalogueRelease,
  type CatalogueTheme,
  type RevokedRelease
} from '@catalogue/catalogue-index';
import {
  TRUSTED_CATALOGUE_KEYS,
  signCatalogueIndex,
  verifyCatalogueIndex,
  type CatalogueIndexSeen
} from '@builder/main/packs/catalogue-index';
import { PACK_MANIFEST, comparePackVersions, type PackManifest } from '@catalogue/pack';
import { PACK_SIGNATURE, TRUSTED_PACK_KEYS, checkPackSignature } from '@builder/main/packs/signing';
import { extractEntries, readZipEntries } from '@builder/main/unzip';
import { archiveOffers } from './release-offers';
import { TEST_KEY_ID, installed, testKey } from './sopack';

/** The key ID SiteOrigin's catalogue key signs under, which the Builder trusts (TRUSTED_CATALOGUE_KEYS). */
export const CATALOGUE_KEY_ID = 'siteorigin-catalogue-2026';
/** The key ID of this repository's catalogue test key, which no Builder trusts. */
export const CATALOGUE_TEST_KEY_ID = 'builder-themes-catalogue-test';
/** How long an index is good for: the scheduled renewal re-signs it well before then. */
export const INDEX_LIFETIME_DAYS = 30;
/** Who publishes every theme in the catalogue. */
export const CATALOGUE_AUTHOR = 'SiteOrigin';

/** Cache-Control for an object that never changes once written: releases and covers, on content-addressed paths. */
export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
/** Cache-Control for the index, which is replaced: an app sees a new one within about a minute. */
export const INDEX_CACHE = 'public, max-age=60';
/** Where the index is published, in the catalogue's bucket and under its base URL. */
export const INDEX_KEY = 'index.json';

const TEST_KEY_SEED = createHash('sha256').update('builder-themes catalogue test key: never trusted by a released SiteOrigin Builder').digest();
const sha256 = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');

/** The key an index is signed with. */
export interface CatalogueKey {
  keyId: string;
  privateKey: KeyObject;
  /** SubjectPublicKeyInfo PEM. */
  publicKey: string;
  /** SiteOrigin's catalogue key, which the pinned Builder trusts: what it signs is publishable. */
  production: boolean;
}

const pem = (privateKey: KeyObject) => createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString();
const der = (key: string | KeyObject) => createPublicKey(key).export({ type: 'spki', format: 'der' });

/** This repository's catalogue test key: public on purpose and fixed, so an index signed with it is reproducible. */
export function catalogueTestKey(): CatalogueKey {
  const privateKey = createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), TEST_KEY_SEED]), format: 'der', type: 'pkcs8' });
  return { keyId: CATALOGUE_TEST_KEY_ID, privateKey, publicKey: pem(privateKey), production: false };
}

/**
 * The key to sign with. `privateKeyPem` is the catalogue key when there is one: an Ed25519 key whose public half is the
 * one the pinned Builder trusts under `keyId`, or this throws, so a key set up wrong is never swapped for the test key.
 * Without one, the test key, unless `requireProduction`.
 */
export function catalogueKey({ privateKeyPem, keyId = CATALOGUE_KEY_ID, requireProduction = false }: { privateKeyPem?: string; keyId?: string; requireProduction?: boolean } = {}): CatalogueKey {
  if (Object.hasOwn(TRUSTED_CATALOGUE_KEYS, CATALOGUE_TEST_KEY_ID)) throw new Error(`The pinned Builder trusts the catalogue key ID "${CATALOGUE_TEST_KEY_ID}", which is this repository's public test key.`);
  if (!privateKeyPem?.trim()) {
    if (requireProduction) throw new Error('No catalogue key was given (SOPACK_CATALOGUE_KEY or --key-file), and --require-production refuses the test key.');
    return catalogueTestKey();
  }
  let privateKey: KeyObject;
  try {
    privateKey = createPrivateKey(privateKeyPem);
  } catch (e) {
    throw new Error(`The catalogue key could not be read: ${(e as Error).message}`);
  }
  if (privateKey.asymmetricKeyType !== 'ed25519') throw new Error(`The catalogue key is ${privateKey.asymmetricKeyType ?? 'not an asymmetric key'}, not Ed25519.`);
  const trusted = Object.hasOwn(TRUSTED_CATALOGUE_KEYS, keyId) ? TRUSTED_CATALOGUE_KEYS[keyId] : undefined;
  if (!trusted) throw new Error(`The pinned Builder trusts no catalogue key "${keyId}" (src/main/packs/catalogue-index.ts TRUSTED_CATALOGUE_KEYS).`);
  if (!der(privateKey).equals(der(trusted))) throw new Error(`The catalogue key given is not the one the pinned Builder trusts as "${keyId}".`);
  return { keyId, privateKey, publicKey: pem(privateKey), production: true };
}

/** The keys an index signed with `key` is checked against: the Builder's own, or the test key alone. */
export const verifyingKeys = (key: CatalogueKey): Readonly<Record<string, string>> => (key.production ? TRUSTED_CATALOGUE_KEYS : { [key.keyId]: key.publicKey });

/** The published index: what it says, and what an app that accepted it remembers (the next index is held to it). */
export interface PublishedIndex {
  index: CatalogueIndex;
  seen: CatalogueIndexSeen;
}

/**
 * Read the index published now, checked as an app checks it: signed by a key in `keys`, well formed. An expired one is
 * still read (the next index replaces it); one an app would refuse outright stops the run, since nothing built on it
 * could be trusted.
 */
export function readPublished(file: Uint8Array, keys: Readonly<Record<string, string>>, now = new Date()): PublishedIndex {
  const verified = verifyCatalogueIndex(file, { seen: null, now, keys });
  if (!verified.ok) throw new Error(`The published catalogue index is not one this can build on: ${verified.reason}`);
  return { index: verified.index, seen: verified.seen };
}

/** A release run's record of one release (`release.json`, scripts/sopack-run.ts), as far as the index reads it. */
export interface ReleaseRecord {
  id: string;
  version: string;
  archive: { path: string; bytes: number; sha256: string };
  manifestDigest: string;
  keyId: string;
  publishable: boolean;
  source: { commit: string; dirty: boolean; builder: string };
}

/** A release ready for the index: its entry, and the files to publish for it (by their path under the base URL). */
export interface StagedRelease {
  theme: { id: string; name: string; description: string; license: string };
  release: CatalogueRelease;
  /** The archive and covers to upload: object key → local file. */
  files: { key: string; file: string; sha256: string; contentType: string }[];
}

/** The object key of a release's archive: content-addressed, so a path never holds two different files. */
export const archiveKey = (id: string, version: string, sha: string) => `releases/${id}/${version}/${sha}.sopack`;
/** The object key of a cover: content-addressed. */
export const coverKey = (sha: string) => `covers/${sha}.webp`;
const urlOf = (base: string, key: string) => new URL(key, base.endsWith('/') ? base : `${base}/`).toString();

/** Read one file out of a release archive: `<id>/<name>`. */
async function archiveFile(archive: string, id: string, name: string, out: string): Promise<Buffer> {
  const entries = (await readZipEntries(archive)).filter((e) => !e.directory && e.path === `${id}/${name}`);
  if (entries.length !== 1) throw new Error(`the archive holds no ${id}/${name}.`);
  mkdirSync(out, { recursive: true });
  await extractEntries(archive, entries, `${id}/`, out);
  return readFileSync(join(out, name));
}

/**
 * The release in `dir` (`<dir>/release.json` and its archive), checked and described for the index. `appMin` is the
 * lowest app version it runs in: the version of the Builder it was built against. `work` is a folder of its own for the
 * files read out of the archive. With `requireProduction`, a release that is not publishable is refused.
 */
export async function stageRelease(
  dir: string,
  { baseUrl, appMin, publishedAt, work, requireProduction }: { baseUrl: string; appMin: string; publishedAt: string; work: string; requireProduction: boolean }
): Promise<StagedRelease> {
  const record = JSON.parse(readFileSync(join(dir, 'release.json'), 'utf8')) as ReleaseRecord;
  const name = `${record.id} ${record.version}`;
  const fail = (why: string): never => {
    throw new Error(`${name}: ${why}`);
  };
  if (requireProduction && record.publishable !== true) fail('its release.json says it is not publishable (signed with the test key).');
  if (record.source?.dirty) fail('it was built from a checkout with uncommitted changes.');
  const archive = join(dir, record.archive.path);
  if (!existsSync(archive)) fail(`its archive ${record.archive.path} is missing.`);
  const bytes = readFileSync(archive);
  if (bytes.length !== record.archive.bytes || sha256(bytes) !== record.archive.sha256) fail('its archive is not the size and SHA-256 its release.json records.');

  const manifestBytes = await archiveFile(archive, record.id, PACK_MANIFEST, join(work, 'manifest'));
  if (sha256(manifestBytes) !== record.manifestDigest) fail(`its ${PACK_MANIFEST} is not the manifest digest its release.json records.`);
  const manifest = JSON.parse(manifestBytes.toString('utf8')) as PackManifest;
  if (manifest.id !== record.id || manifest.version !== record.version) fail(`its ${PACK_MANIFEST} is ${manifest.id} ${manifest.version}.`);
  const trusted = Object.hasOwn(TRUSTED_PACK_KEYS, record.keyId) ? TRUSTED_PACK_KEYS[record.keyId] : undefined;
  if (requireProduction) {
    if (record.publishable !== true || !trusted) fail(`it is signed under "${record.keyId}", which the pinned Builder does not trust for theme code.`);
    const sig = (await archiveFile(archive, record.id, PACK_SIGNATURE, join(work, 'signature'))).toString('utf8');
    const checked = checkPackSignature(manifestBytes, sig, TRUSTED_PACK_KEYS);
    if (!checked.ok) fail(checked.reason);
  }
  // The whole archive, installed as an app installs it: every file it ships, not only the ones the index describes. A
  // release signed with the test key is installed trusting that key for the moment, as the release build checks it.
  const publicKey = trusted ?? (record.keyId === TEST_KEY_ID ? testKey().publicKey : undefined);
  if (!publicKey) fail(`it is signed under "${record.keyId}", which neither the pinned Builder nor this repository knows.`);
  await installed(archive, { keyId: record.keyId, publicKey: publicKey!, production: !!trusted }, { id: record.id, version: record.version, manifestDigest: record.manifestDigest }).catch((e: Error) =>
    fail(e.message)
  );

  const offers = await archiveOffers(archive, manifest, join(work, 'offers'));
  const files: StagedRelease['files'] = [{ key: archiveKey(record.id, record.version, record.archive.sha256), file: archive, sha256: record.archive.sha256, contentType: 'application/zip' }];
  const covers = offers.covers.map(({ file, ...c }) => {
    const key = coverKey(c.sha256);
    if (!files.some((f) => f.key === key)) files.push({ key, file: join(work, 'offers', file), sha256: c.sha256, contentType: 'image/webp' });
    return { ...c, url: urlOf(baseUrl, key) };
  });
  return {
    theme: { id: manifest.id, name: manifest.name, description: manifest.description, license: manifest.license },
    release: {
      version: record.version,
      archive: { url: urlOf(baseUrl, files[0].key), size: record.archive.bytes, sha256: record.archive.sha256 },
      digest: record.manifestDigest,
      publishedAt,
      status: 'listed',
      compatibility: { format: manifest.format, schemaVersion: manifest.schemaVersion, app: { min: appMin } },
      offers: { ...offers, covers }
    },
    files
  };
}

/** A revocation as `catalogue/revoked.json` makes it: the release by theme and version, and why. */
export interface Revocation {
  theme: string;
  version: string;
  reason: string;
}

/** What `nextIndex` makes: the index, and which of the staged releases it adds (the rest it already listed). */
export interface NextIndex {
  index: CatalogueIndex;
  added: StagedRelease[];
  /** Releases it already listed, as theme@version. */
  unchanged: string[];
}

/** A theme's tags: the tags of the kits of its newest release, each once, as many as the index takes. */
function themeTags(release: CatalogueRelease): string[] {
  return [...new Set(release.offers.siteKits.flatMap((k) => k.tags))].slice(0, 40);
}


/**
 * The index after `published` (null for the first): every release it lists, the staged releases it does not yet list,
 * and the revocations it makes and `revocations` adds, at the next sequence, issued at `now`. Throws for a staged
 * release whose theme and version the index lists with another digest, and for a revocation of a release it does not
 * list.
 */
export function nextIndex(
  published: CatalogueIndex | null,
  staged: StagedRelease[],
  revocations: Revocation[],
  now: Date,
  lifetimeDays = INDEX_LIFETIME_DAYS
): NextIndex {
  const themes: CatalogueTheme[] = structuredClone(published?.themes ?? []);
  const added: StagedRelease[] = [];
  const unchanged: string[] = [];
  for (const s of staged) {
    let theme = themes.find((t) => t.id === s.theme.id);
    const listed = theme?.releases.find((r) => r.version === s.release.version);
    if (listed) {
      if (listed.digest !== s.release.digest)
        throw new Error(
          `${s.theme.id} ${s.release.version} is already published as manifest ${listed.digest}, and this release is ${s.release.digest}: a version is published once, so give the theme a new version.`
        );
      unchanged.push(`${s.theme.id}@${s.release.version}`);
      continue;
    }
    if (!theme) {
      theme = { id: s.theme.id, name: s.theme.name, description: s.theme.description, author: CATALOGUE_AUTHOR, license: s.theme.license, tags: [], releases: [] };
      themes.push(theme);
    }
    theme.releases.push(s.release);
    added.push(s);
  }
  // A theme a release was added to is described by its newest release; any other is left exactly as published, so an
  // index re-signed with nothing new says what the last one said.
  for (const theme of themes.filter((t) => added.some((s) => s.theme.id === t.id))) {
    const newest = theme.releases.reduce((a, b) => (comparePackVersions(b.version, a.version) > 0 ? b : a));
    const own = added.find((s) => s.theme.id === theme.id && s.release.version === newest.version);
    if (own) Object.assign(theme, { name: own.theme.name, description: own.theme.description, license: own.theme.license });
    theme.tags = themeTags(newest);
  }
  const revoked: RevokedRelease[] = structuredClone(published?.revoked ?? []);
  for (const r of revocations) {
    const release = themes.find((t) => t.id === r.theme)?.releases.find((x) => x.version === r.version);
    if (!release) throw new Error(`catalogue/revoked.json revokes ${r.theme} ${r.version}, which the catalogue does not list.`);
    if (!revoked.some((x) => x.digest === release.digest)) revoked.push({ theme: r.theme, version: r.version, digest: release.digest, reason: r.reason });
  }
  const issuedAt = new Date(Math.floor(now.getTime() / 1000) * 1000);
  return {
    index: {
      format: CATALOGUE_INDEX_FORMAT,
      sequence: (published?.sequence ?? 0) + 1,
      issuedAt: issuedAt.toISOString().replace('.000Z', 'Z'),
      expiresAt: new Date(issuedAt.getTime() + lifetimeDays * 86_400_000).toISOString().replace('.000Z', 'Z'),
      revoked,
      themes
    },
    added,
    unchanged
  };
}

/**
 * Sign `index` with `key` as the file to publish, held to what the published index's apps remember (`seen`), then
 * checked as an app will read it, with the keys an app trusts for it: a file the app would refuse is never written.
 */
export function signIndex(index: CatalogueIndex, key: CatalogueKey, seen: CatalogueIndexSeen | null, now: Date): string {
  const file = signCatalogueIndex(index, key.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(), key.keyId, seen);
  const checked = verifyCatalogueIndex(Buffer.from(file, 'utf8'), { seen, now, keys: verifyingKeys(key) });
  if (!checked.ok) throw new Error(`The signed index does not verify: ${checked.reason}`);
  if (!checked.discovery.ok) throw new Error(`The signed index can't be used: ${checked.discovery.reason}`);
  return file;
}

/** One object to upload, in order: every archive and cover first, the index last. */
export interface Upload {
  key: string;
  file: string;
  sha256: string;
  contentType: string;
  cacheControl: string;
  /** An immutable object is written only where nothing is: an existing one must be the same bytes. */
  immutable: boolean;
}

/** The uploads that publish `added` and then the index in `indexFile`. */
export function uploadPlan(added: StagedRelease[], indexFile: string): Upload[] {
  const seen = new Set<string>();
  const objects: Upload[] = [];
  for (const s of added)
    for (const f of s.files) {
      if (seen.has(f.key)) continue;
      seen.add(f.key);
      objects.push({ ...f, cacheControl: IMMUTABLE_CACHE, immutable: true });
    }
  objects.push({ key: INDEX_KEY, file: indexFile, sha256: sha256(readFileSync(indexFile)), contentType: 'application/json', cacheControl: INDEX_CACHE, immutable: false });
  return objects;
}

/** Write the signed index and its upload plan into `out`. */
export function writeOutput(out: string, signed: string, added: StagedRelease[]): { indexFile: string; planFile: string; plan: Upload[] } {
  mkdirSync(out, { recursive: true });
  const indexFile = join(out, INDEX_KEY);
  writeFileSync(indexFile, signed);
  const plan = uploadPlan(added, indexFile);
  const planFile = join(out, 'uploads.json');
  writeFileSync(planFile, JSON.stringify(plan, null, 2) + '\n');
  return { indexFile, planFile, plan };
}
