/**
 * A published theme's release, signed and packed as a `.sopack` (shared/sopack.ts), installs through the Builder's own
 * installed-theme path, which takes a release with Svelte code of its own only when it is signed; two builds of it are
 * the same bytes; and the test key it is signed with when there is no release key is never taken for the release key.
 * Foundation's own release is the one built: it is published, and installs under its own ID.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PACK_MANIFEST, type PackManifest } from '@catalogue/pack';
import { listThemes } from '@catalogue/index';
import { installPackFile } from '@builder/main/packs/install-file';
import { PACK_SIGNATURE } from '@builder/main/packs/signing';
import { readZipEntries } from '@builder/main/unzip';
import { zipEntries } from '@builder/main/zip';
import { BUNDLED_THEMES, FOUNDATION_PACK, IN_PROGRESS_THEMES, PUBLISHED_THEMES } from '@themes/index';
import { stageRelease } from '../shared/build';
import { RELEASE_KEY_ID, TEST_KEY_ID, checkedManifests, difference, installed, packRelease, signedRelease, signingKey, testKey } from '../shared/sopack';
import { catalogueKit } from '../scripts/catalogue-screenshots';
import { placementProblems, stopsSigning, themeAttestations } from '../shared/static-html';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

// A stand-in for SiteOrigin's release key, which the Builder's trusted keys list under its own ID for this file, so a
// release key that matches can be told apart from one that does not.
const STAND_IN = await vi.hoisted(async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  return { keyId: 'stand-in-release', publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(), privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() };
});
vi.mock('@builder/main/packs/signing', async (original) => {
  const signing = await original<typeof import('@builder/main/packs/signing')>();
  return { ...signing, TRUSTED_PACK_KEYS: { ...signing.TRUSTED_PACK_KEYS, [STAND_IN.keyId]: STAND_IN.publicKey } };
});

const dirs: string[] = [];
const temp = (prefix: string) => {
  const d = mkdtempSync(join(tmpdir(), prefix));
  dirs.push(d);
  return d;
};
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const theme = FOUNDATION_PACK;
/** The start of the SHA-256 of the test key's public half (SPKI PEM). */
const TEST_KEY_FINGERPRINT = '5c6b07424cdc0a1c';

/** Foundation's components attested for plain HTML, and the reviewed baseline its release is signed against. */
const attestations = themeAttestations(theme.id, process.cwd());

/** Foundation's release built afresh, attesting what its declaration does, signed with `key` and written as a `.sopack`. */
async function build(key = testKey()) {
  const dir = join(temp('so-sopack-'), theme.id);
  const { digest, release } = await stageRelease(theme, process.cwd(), dir, undefined, attestations.declared);
  const packed = await packRelease(dir, theme.id, key);
  const file = join(temp('so-sopack-out-'), `${theme.id}.sopack`);
  writeFileSync(file, packed.archive);
  return { dir, digest, packed, file, version: release.pack.version };
}

describe('a signed release', () => {
  it('installs through the Builder, signed, with the digest its manifest has; and two builds are the same bytes', async () => {
    const a = await build();
    const b = await build();
    expect(a.packed.manifestDigest).toBe(a.digest);
    expect(a.packed.manifestDigest).toBe(createHash('sha256').update(readFileSync(join(a.dir, PACK_MANIFEST))).digest('hex'));
    expect(a.packed.sha256).toBe(createHash('sha256').update(readFileSync(a.file)).digest('hex'));
    await installed(a.file, testKey(), { id: theme.id, version: a.version, manifestDigest: a.digest });
    // Installed as anything else than what was built, it is refused.
    await expect(installed(a.file, testKey(), { id: theme.id, version: '9.9.9', manifestDigest: a.digest })).rejects.toThrow(/not foundation 9\.9\.9/);
    await expect(installed(a.file, testKey(), { id: theme.id, version: a.version, manifestDigest: '0'.repeat(64) })).rejects.toThrow(/digest is/);
    expect(difference(a, b)).toBeNull();
    expect(b.packed.sha256).toBe(a.packed.sha256);
    // The archive holds exactly the signed manifest, its signature and the files the manifest lists.
    const listed = Object.keys((JSON.parse(readFileSync(join(a.dir, PACK_MANIFEST), 'utf8')) as { files: object }).files);
    const names = (await readZipEntries(a.file)).map((e) => e.path).sort();
    expect(names).toEqual([PACK_MANIFEST, PACK_SIGNATURE, ...listed].map((f) => `${theme.id}/${f}`).sort());
  });

  it('is refused by a Builder that does not trust the test key, and when a file is changed after signing', async () => {
    const { file, dir } = await build();
    const refused = await installPackFile(file, temp('so-sopack-user-'), new Set<string>());
    expect(refused).toMatchObject({ ok: false });
    expect(!refused.ok && refused.message).toContain(TEST_KEY_ID);
    // One byte of a listed file changed after signing, its size kept: the manifest's hash of it no longer matches.
    const entries = await readZipEntries(file);
    const victim = entries.find((e) => e.path.endsWith('.woff2'))!.path;
    const data = entries.map((e) => {
      const bytes = readFileSync(join(dir, e.path.slice(theme.id.length + 1)));
      if (e.path === victim) bytes[bytes.length - 1] ^= 1;
      return { name: e.path, data: bytes };
    });
    const tampered = join(temp('so-sopack-tampered-'), `${theme.id}.sopack`);
    writeFileSync(tampered, await zipEntries(data));
    await expect(installed(tampered, testKey(), { id: theme.id, version: '0', manifestDigest: '' })).rejects.toThrow(/does not match the hash the pack lists/);
    // The test key is trusted only while a check runs: after one that failed, the Builder refuses it again.
    expect(await installPackFile(file, temp('so-sopack-user-'), new Set<string>())).toMatchObject({ ok: false });
  });

  it('records the attestations the reviewed baseline holds, which the Builder honours, as shipped and as exported, once installed signed', async () => {
    const { dir, file, digest, version } = await build();
    const manifest = JSON.parse(readFileSync(join(dir, PACK_MANIFEST), 'utf8')) as PackManifest;
    expect(Object.keys(manifest.staticHtml ?? {}).sort()).toEqual(Object.keys(attestations.declared).sort());
    expect(await stopsSigning(manifest, attestations)).toBeNull();
    const pack = await installed(file, testKey(), { id: theme.id, version, manifestDigest: digest });
    expect(pack).toMatchObject({ signed: true, source: 'user' });
    expect(await placementProblems(pack)).toEqual([]);
    // The registered packs are put back as they were.
    expect(listThemes().map((p) => p.id)).not.toContain(theme.id);
    // A record the Builder's check does not bear out is named: a shipped digest that is not the code's keeps the page's
    // scripts, an unmarked digest that is not the exported code's is refused, and an unsigned release vouches for nothing.
    const record = pack.staticHtml!;
    const shipped = { ...record, 'hero.split': { ...record['hero.split'], shipped: record['hero.centered'].shipped } };
    expect(await placementProblems({ ...pack, staticHtml: shipped })).toEqual([
      'hero.split (static) as placed, as shipped: keeps its scripts (code), where the Builder should serve it as plain HTML.'
    ]);
    const unmarked = { ...record, 'hero.split': { ...record['hero.split'], unmarked: record['hero.split'].shipped } };
    expect(await placementProblems({ ...pack, staticHtml: unmarked })).toEqual([`hero.split: its code without the editor's markers is not the code the release records.`]);
    const strip = { ...pack, components: pack.components.map((c) => (c.componentId === 'logos.strip' ? { ...c, variantAxes: undefined } : c)) };
    expect(await placementProblems(strip)).toEqual(['logos.strip (ticker) has no layout axis passed as variant_layout, which the ticker check reads.']);
    expect(await placementProblems({ ...pack, signed: false })).toEqual([`${theme.id} is not loaded as signed, so the Builder takes none of its attestations.`]);
  });

  it('is signed only when every pass attests what the reviewed baseline holds, and only once the Builder’s check holds', async () => {
    const { dir, digest, version } = await build();
    const passes = [{ dir, digest }];
    const reviewed = await attestations.reviewed();
    const [manifest] = await checkedManifests(passes, attestations);
    expect(manifest.equals(readFileSync(join(dir, PACK_MANIFEST)))).toBe(true);
    // A changed attestation, and a new one, stop it before anything is signed.
    const baseline = (rows: typeof reviewed) => ({ ...attestations, reviewed: async () => rows, baseline: 'themes/foundation/static-html.json' });
    const changed = { ...reviewed, 'hero.split': { ...reviewed['hero.split'], shipped: reviewed['hero.centered'].shipped } };
    await expect(checkedManifests(passes, baseline(changed))).rejects.toThrow(/^pass 1: .*hero\.split changed its shipped since it was reviewed/);
    const { 'logos.strip': _, ...older } = reviewed;
    await expect(checkedManifests(passes, baseline(older))).rejects.toThrow(/logos\.strip is attested as ticker, and the baseline holds no review of it/);
    // So does a second pass that differs from the first, however its digest was recorded.
    await expect(checkedManifests([...passes, { dir, digest: '0'.repeat(64) }], attestations)).rejects.toThrow(/pass 2's release changed after it was built/);
    // Signed with what was checked, whatever is on disk by then, it installs and passes the Builder's check.
    writeFileSync(join(dir, PACK_MANIFEST), '{}');
    const packed = await signedRelease(dir, theme.id, testKey(), manifest, version);
    expect(packed.manifestDigest).toBe(digest);
    // signedRelease installed it as that digest, so the archive holds the checked bytes; the folder does again too.
    expect(readFileSync(join(dir, PACK_MANIFEST)).equals(manifest)).toBe(true);
    // An attestation the loader takes but the Builder's check does not bear out (an unmarked digest that is not the
    // exported code's) is never published.
    const m = JSON.parse(manifest.toString('utf8')) as PackManifest;
    m.staticHtml!['hero.split'].unmarked = m.staticHtml!['hero.split'].shipped;
    await expect(signedRelease(dir, theme.id, testKey(), Buffer.from(JSON.stringify(m, null, '\t') + '\n'), version)).rejects.toThrow(
      /plain-HTML check does not hold for what it attests:\n {4}hero\.split: its code without the editor's markers is not the code the release records\./
    );
  });

  it('names what differs between two builds that are not the same bytes', async () => {
    const a = await build();
    const b = await build();
    const changed = { ...b, packed: { ...b.packed, archive: Buffer.concat([b.packed.archive, Buffer.from([0])]) } };
    expect(difference(a, changed)).toBe('pack.json is the same, but the archives differ.');
    const manifest = JSON.parse(readFileSync(join(b.dir, PACK_MANIFEST), 'utf8')) as { files: Record<string, { sha256: string }> };
    const file = Object.keys(manifest.files)[0];
    manifest.files[file].sha256 = '0'.repeat(64);
    writeFileSync(join(b.dir, PACK_MANIFEST), JSON.stringify(manifest));
    expect(difference(a, { ...changed, packed: { ...changed.packed, manifestDigest: 'other' } })).toBe(`1 file differs: ${file}.`);
  });
});

describe('the signing key', () => {
  it('is the fixed test key, never publishable, when no release key is given', () => {
    const key = signingKey({});
    expect(key).toMatchObject({ keyId: TEST_KEY_ID, production: false });
    expect(key.publicKey).toBe(testKey().publicKey);
    // Fixed, so every build signs with the same key: its public half is always this.
    expect(createHash('sha256').update(key.publicKey).digest('hex').slice(0, 16)).toBe(TEST_KEY_FINGERPRINT);
    expect(signingKey({ privateKeyPem: '  \n' }).production).toBe(false);
  });

  it('is the release key, publishable, when the key given is the one the Builder trusts under its ID', () => {
    const key = signingKey({ privateKeyPem: STAND_IN.privateKey, keyId: STAND_IN.keyId, requireProduction: true });
    expect(key).toMatchObject({ keyId: STAND_IN.keyId, production: true });
    expect(key.publicKey).toBe(STAND_IN.publicKey);
  });

  it('refuses the test key when production is required, and a release key that is not the one the Builder trusts', () => {
    expect(() => signingKey({ requireProduction: true })).toThrow(/refuses the test key/);
    const ed = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    expect(() => signingKey({ privateKeyPem: ed })).toThrow(`not the one the pinned Builder trusts as "${RELEASE_KEY_ID}"`);
    expect(() => signingKey({ privateKeyPem: ed, keyId: STAND_IN.keyId, requireProduction: true })).toThrow(`not the one the pinned Builder trusts as "${STAND_IN.keyId}"`);
    expect(() => signingKey({ privateKeyPem: ed, keyId: STAND_IN.keyId })).toThrow(`not the one the pinned Builder trusts as "${STAND_IN.keyId}"`);
    expect(() => signingKey({ privateKeyPem: ed, keyId: 'someone-else' })).toThrow(/trusts no key "someone-else"/);
    const rsa = generateKeyPairSync('rsa', { modulusLength: 1024 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    expect(() => signingKey({ privateKeyPem: rsa })).toThrow(/is rsa, not Ed25519/);
    expect(() => signingKey({ privateKeyPem: 'not a key' })).toThrow(/could not be read/);
  });
});

describe('the themes packed', () => {
  it('are the published ones, Foundation among them: never the development fixture, nor a theme in progress', () => {
    const ids = PUBLISHED_THEMES.map((t) => t.id);
    expect(PUBLISHED_THEMES).toContain(FOUNDATION_PACK);
    expect(ids).not.toContain('foundation-alt');
    for (const t of BUNDLED_THEMES.filter((b) => b.devOnly)) expect(ids).not.toContain(t.id);
    for (const t of PUBLISHED_THEMES) expect(t.devOnly, t.id).toBeFalsy();
    for (const t of IN_PROGRESS_THEMES) expect(ids).not.toContain(t.id);
  });
});

describe('the catalogue screenshots', () => {
  it("show the site kit New project selects first, else the theme's first, and a theme without one says so", () => {
    const kits = [{ id: 'studio', name: 'Studio' }, { id: 'shop', name: 'Shop' }] as never;
    const pack = (p: object) => ({ id: 'harbor', ...p }) as Parameters<typeof catalogueKit>[0];
    expect(catalogueKit(pack({ siteKits: kits, defaults: { siteKit: 'shop' } }))).toEqual({ id: 'shop', name: 'Shop' });
    const three = [...(kits as unknown as object[]), { id: 'journal', name: 'Journal' }] as never;
    expect(catalogueKit(pack({ siteKits: three, defaults: { siteKit: 'shop' } }))).toEqual({ id: 'shop', name: 'Shop' });
    expect(catalogueKit(pack({ siteKits: three, defaults: { siteKit: 'journal' } }))).toEqual({ id: 'journal', name: 'Journal' });
    expect(catalogueKit(pack({ siteKits: kits }))).toEqual({ id: 'studio', name: 'Studio' });
    expect(catalogueKit(pack({ siteKits: kits, defaults: { siteKit: 'gone' } }))).toEqual({ id: 'studio', name: 'Studio' });
    expect(() => catalogueKit(pack({}))).toThrow('harbor has no site kit');
  });
});
