/**
 * The catalogue index (shared/catalogue.ts): each release entered from its own archive and record, the rules of the
 * index's history (never dropped, published once, revocations kept, a rising sequence), signing with the catalogue key,
 * and the uploads that publish it.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PACK_MANIFEST, type PackManifest } from '@catalogue/pack';
import { COVER_VIEWPORTS, coverFile } from '@catalogue/content';
import { verifyCatalogueIndex } from '@builder/main/packs/catalogue-index';
import { trustPackKeyForTests } from '@builder/main/packs/signing';
import { extractEntries, readZipEntries } from '@builder/main/unzip';
import { zipEntries } from '@builder/main/zip';
import { FOUNDATION_PACK } from '@themes/index';
import { stageRelease as buildRelease } from '../shared/build';
import { packRelease, signingKey, testKey, type SigningKey } from '../shared/sopack';
import { themeAttestations } from '../shared/static-html';
import {
  CATALOGUE_TEST_KEY_ID,
  IMMUTABLE_CACHE,
  INDEX_CACHE,
  catalogueKey,
  catalogueTestKey,
  nextIndex,
  readPublished,
  signIndex,
  stageRelease,
  uploadPlan,
  verifyingKeys,
  writeOutput,
  type StagedRelease
} from '../shared/catalogue';
import { webp } from './helpers/sharp-stand-in';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

// Stand-ins for SiteOrigin's release and catalogue keys, which the Builder trusts under their own IDs in this file only.
const KEYS = await vi.hoisted(async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const pair = (keyId: string) => {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519');
    return { keyId, publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(), privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() };
  };
  return { release: pair('stand-in-release'), catalogue: pair('stand-in-catalogue') };
});
vi.mock('@builder/main/packs/signing', async (original) => {
  const signing = await original<typeof import('@builder/main/packs/signing')>();
  return { ...signing, TRUSTED_PACK_KEYS: { ...signing.TRUSTED_PACK_KEYS, [KEYS.release.keyId]: KEYS.release.publicKey } };
});
vi.mock('@builder/main/packs/catalogue-index', async (original) => {
  const index = await original<typeof import('@builder/main/packs/catalogue-index')>();
  return { ...index, TRUSTED_CATALOGUE_KEYS: { ...index.TRUSTED_CATALOGUE_KEYS, [KEYS.catalogue.keyId]: KEYS.catalogue.publicKey } };
});

const dirs: string[] = [];
const temp = (prefix: string) => {
  const d = mkdtempSync(join(tmpdir(), prefix));
  dirs.push(d);
  return d;
};
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const theme = FOUNDATION_PACK;
const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const BASE = 'https://themes.example.test/';
const NOW = new Date('2026-12-09T06:00:00Z');
const LATER = new Date('2026-12-16T06:00:00Z');

/** The smallest WebP of the size given, carrying `mark` so no two covers are the same bytes. */
function marked(width: number, height: number, mark: string): Buffer {
  const head = webp(width, height);
  const data = Buffer.from(mark);
  const chunk = Buffer.alloc(8 + data.length + (data.length % 2));
  chunk.write('MARK', 0, 'latin1');
  chunk.writeUInt32LE(data.length, 4);
  data.copy(chunk, 8);
  const out = Buffer.concat([head, chunk]);
  out.writeUInt32LE(out.length - 8, 4);
  return out;
}

const attestations = themeAttestations(theme.id, process.cwd());

/**
 * A release run's output for Foundation at `version`: its release built with a cover of every kit page, signed with
 * `key` and packed, beside the `release.json` a run writes, in `<dir>/foundation/`.
 */
async function releaseRun(key: SigningKey = testKey(), version = theme.version): Promise<{ dir: string; digest: string; archiveSha: string }> {
  const built = join(temp('so-cat-build-'), theme.id);
  await buildRelease({ ...theme, version }, process.cwd(), built, undefined, attestations.declared);
  const manifest = JSON.parse(readFileSync(join(built, PACK_MANIFEST), 'utf8')) as PackManifest;
  mkdirSync(join(built, 'covers'));
  for (const kit of manifest.siteKits!) {
    // The kit's own style, then each other style variation of the theme, as the Builder draws them (#5133).
    const styles = [undefined, ...(manifest.styleVariations ?? []).map((v) => v.id).filter((id) => id !== kit.variation)];
    kit.covers = styles.flatMap((variation) =>
      kit.pages.flatMap((p) =>
        (['desktop', 'phone'] as const).map((viewport) => {
          const { width, height } = COVER_VIEWPORTS[viewport];
          const file = coverFile(kit.id, p.key, viewport, variation);
          const bytes = marked(width, height, `${version}:${file}`);
          writeFileSync(join(built, file), bytes);
          manifest.files[file] = { size: bytes.length, sha256: sha256(bytes) };
          return { page: p.key, viewport, ...(variation ? { variation } : {}), file, width, height, alt: `${kit.name}: its ${p.title} page${variation ? `, in ${variation}` : ''}.` };
        })
      )
    );
  }
  const packed = await packRelease(built, theme.id, key, Buffer.from(JSON.stringify(manifest, null, '\t') + '\n'));
  const run = temp('so-cat-run-');
  const dir = join(run, theme.id);
  mkdirSync(dir);
  const archive = `${theme.id}-${version}.sopack`;
  writeFileSync(join(dir, archive), packed.archive);
  const record = {
    id: theme.id,
    version,
    archive: { path: archive, bytes: packed.archive.length, sha256: packed.sha256 },
    manifestDigest: packed.manifestDigest,
    keyId: key.keyId,
    publishable: key.production,
    source: { commit: 'a'.repeat(40), dirty: false, builder: 'b'.repeat(40) }
  };
  writeFileSync(join(dir, 'release.json'), JSON.stringify(record, null, 2));
  return { dir, digest: packed.manifestDigest, archiveSha: packed.sha256 };
}

const stage = (dir: string, requireProduction = false) => stageRelease(dir, { baseUrl: BASE, appMin: '0.1.0', publishedAt: '2026-12-09T06:00:00Z', work: temp('so-cat-work-'), requireProduction });

describe('a release entered in the index', () => {
  it('lists it from its own archive: its digest, archive URL, kits and every cover at a content-addressed URL', async () => {
    const run = await releaseRun();
    const s = await stage(run.dir);
    expect(s.theme).toEqual({ id: 'foundation', name: theme.name, description: theme.description, license: 'MIT-0' });
    expect(s.release.digest).toBe(run.digest);
    expect(s.release.archive.url).toBe(`${BASE}releases/foundation/${theme.version}/${run.archiveSha}.sopack`);
    expect(s.release.status).toBe('listed');
    expect(s.release.compatibility.app).toEqual({ min: '0.1.0' });
    expect(s.release.offers.siteKits.map((k) => k.id)).toEqual(['business', 'studio', 'journal']);
    const pages = s.release.offers.siteKits.reduce((n, k) => n + k.pages.length, 0);
    // A desktop and a phone cover of every page, in the kit's own style (no variation) and in each other style.
    const styles = [undefined, ...s.release.offers.styleVariations.map((v) => v.id)];
    expect(styles).toEqual([undefined, 'night', 'terracotta', 'mono', 'harbour']);
    expect(s.release.offers.covers).toHaveLength(pages * 2 * styles.length);
    for (const kit of s.release.offers.siteKits)
      for (const variation of styles)
        for (const page of kit.pages)
          for (const viewport of ['desktop', 'phone'])
            expect(
              s.release.offers.covers.filter((c) => c.kit === kit.id && c.variation === variation && c.page === page.key && c.viewport === viewport),
              `${kit.id}/${variation}/${page.key}/${viewport}`
            ).toHaveLength(1);
    for (const c of s.release.offers.covers) {
      expect(c.url).toBe(`${BASE}covers/${c.sha256}.webp`);
      const file = s.files.find((f) => f.key === `covers/${c.sha256}.webp`)!;
      expect(sha256(readFileSync(file.file))).toBe(c.sha256);
    }
    expect(s.files[0]).toMatchObject({ key: `releases/foundation/${theme.version}/${run.archiveSha}.sopack`, sha256: run.archiveSha });
  });

  it('refuses an archive that is not the one its record names, or a record that is not publishable when production is required', async () => {
    const run = await releaseRun();
    const record = JSON.parse(readFileSync(join(run.dir, 'release.json'), 'utf8'));
    await expect(stage(run.dir, true)).rejects.toThrow(/not publishable/);
    writeFileSync(join(run.dir, 'release.json'), JSON.stringify({ ...record, manifestDigest: '0'.repeat(64) }));
    await expect(stage(run.dir)).rejects.toThrow(/not the manifest digest/);
    writeFileSync(join(run.dir, 'release.json'), JSON.stringify({ ...record, archive: { ...record.archive, sha256: '0'.repeat(64) } }));
    await expect(stage(run.dir)).rejects.toThrow(/not the size and SHA-256/);
    writeFileSync(join(run.dir, 'release.json'), JSON.stringify({ ...record, source: { ...record.source, dirty: true } }));
    await expect(stage(run.dir)).rejects.toThrow(/uncommitted changes/);
  });

  it('with production required, takes a release signed with a key the Builder trusts for theme code, and no other', async () => {
    // The Builder's own install check, which packing runs, trusts the stand-in only for this test.
    const untrust = trustPackKeyForTests(KEYS.release.keyId, KEYS.release.publicKey);
    try {
      const signed = await releaseRun(signingKey({ privateKeyPem: KEYS.release.privateKey, keyId: KEYS.release.keyId }));
      expect((await stage(signed.dir, true)).release.digest).toBe(signed.digest);
    } finally {
      untrust();
    }
    // A record that claims to be publishable does not make a test-signed archive so.
    const test = await releaseRun();
    const record = JSON.parse(readFileSync(join(test.dir, 'release.json'), 'utf8'));
    writeFileSync(join(test.dir, 'release.json'), JSON.stringify({ ...record, publishable: true }));
    await expect(stage(test.dir, true)).rejects.toThrow(/does not trust/);
  });
  it('installs the whole archive as an app does, so a file changed after signing is refused', async () => {
    const run = await releaseRun();
    const record = JSON.parse(readFileSync(join(run.dir, 'release.json'), 'utf8'));
    const archive = join(run.dir, record.archive.path);
    const entries = await readZipEntries(archive);
    const dir = temp('so-cat-repack-');
    await extractEntries(archive, entries, '', dir);
    // A file of the release the index says nothing of, which the signed manifest lists: one of its fonts.
    const font = entries.find((e) => !e.directory && /\/fonts\/[^/]+\.woff2$/.test(e.path))!.path;
    writeFileSync(join(dir, font), Buffer.concat([readFileSync(join(dir, font)), Buffer.from([0])]));
    const files = entries.filter((e) => !e.directory).map((e) => ({ name: e.path, data: readFileSync(join(dir, e.path)) }));
    const repacked = await zipEntries(files);
    writeFileSync(archive, repacked);
    writeFileSync(join(run.dir, 'release.json'), JSON.stringify({ ...record, archive: { ...record.archive, bytes: repacked.length, sha256: sha256(repacked) } }));
    await expect(stage(run.dir)).rejects.toThrow(/does not install it/);
  });
});

describe('the index', () => {
  const key = catalogueTestKey();
  /** The index after `published` with `staged`, signed and read back as an app reads it. */
  const publish = (published: ReturnType<typeof readPublished> | null, staged: StagedRelease[], revocations: { theme: string; version: string; reason: string }[] = [], now = NOW) => {
    const next = nextIndex(published?.index ?? null, staged, revocations, now);
    const file = signIndex(next.index, key, published?.seen ?? null, now);
    return { next, file, read: readPublished(Buffer.from(file), verifyingKeys(key), now) };
  };

  it('starts at 1 and lists each staged release, issued now and good for 30 days', async () => {
    const s = await stage((await releaseRun()).dir);
    const { next, read } = publish(null, [s]);
    expect(next.index.sequence).toBe(1);
    expect(next.index.issuedAt).toBe('2026-12-09T06:00:00Z');
    expect(next.index.expiresAt).toBe('2027-01-08T06:00:00Z');
    expect(next.added).toEqual([s]);
    expect(read.index.themes).toHaveLength(1);
    expect(read.index.themes[0]).toMatchObject({ id: 'foundation', author: 'SiteOrigin', license: 'MIT-0' });
    expect(read.index.themes[0].tags).toEqual(expect.arrayContaining(['business', 'studio']));
    expect(read.index.themes[0].releases.map((r) => r.digest)).toEqual([s.release.digest]);
    // Every cover as the app reads it back, its style with it: the kit's own (none) and each other style variation.
    const covers = read.index.themes[0].releases[0].offers.covers;
    expect(covers).toEqual(s.release.offers.covers);
    expect([...new Set(covers.map((c) => c.variation))]).toEqual([undefined, 'night', 'terracotta', 'mono', 'harbour']);
  });

  it('keeps every release it listed, adds a newer version beside it, and leaves a release it already lists as it is', async () => {
    const old = await stage((await releaseRun()).dir);
    const first = publish(null, [old]);
    // A later release of the theme, as staging gives one (a real one is built from a theme at that version).
    const newer: StagedRelease = {
      ...old,
      release: { ...old.release, version: '0.2.0', digest: 'e'.repeat(64), archive: { ...old.release.archive, url: `${BASE}releases/foundation/0.2.0/${'d'.repeat(64)}.sopack`, sha256: 'd'.repeat(64) } }
    };
    const second = publish(first.read, [newer, old], [], LATER);
    expect(second.next.index.sequence).toBe(2);
    expect(second.next.added).toEqual([newer]);
    expect(second.next.unchanged).toEqual([`foundation@${theme.version}`]);
    expect(second.read.index.themes[0].releases.map((r) => r.version)).toEqual([theme.version, '0.2.0']);
    // The release already listed keeps the date it was first published.
    expect(second.read.index.themes[0].releases[0].publishedAt).toBe(first.read.index.themes[0].releases[0].publishedAt);
  });

  it('refuses a version the index lists as another release: a version is published once', async () => {
    const a = await stage((await releaseRun()).dir);
    const first = publish(null, [a]);
    const other: StagedRelease = { ...a, release: { ...a.release, digest: 'f'.repeat(64) } };
    expect(() => nextIndex(first.read.index, [other], [], LATER)).toThrow(/already published as manifest .* a version is published once/);
  });

  it('renews with nothing new: the next sequence, a fresh expiry, the same releases and revocations', async () => {
    const s = await stage((await releaseRun()).dir);
    const first = publish(null, [s], [{ theme: 'foundation', version: theme.version, reason: 'A test revocation.' }]);
    const renewed = publish(first.read, [], [], LATER);
    expect(renewed.next.index.sequence).toBe(2);
    expect(renewed.next.index.expiresAt).toBe('2027-01-15T06:00:00Z');
    expect(renewed.read.index.themes).toEqual(first.read.index.themes);
    expect(renewed.read.index.revoked).toEqual(first.read.index.revoked);
    expect(renewed.next.added).toEqual([]);
  });

  it('revokes only a release it lists, by its digest, and never drops a revocation', async () => {
    const s = await stage((await releaseRun()).dir);
    const first = publish(null, [s]);
    expect(() => nextIndex(first.read.index, [], [{ theme: 'foundation', version: '9.9.9', reason: 'x' }], LATER)).toThrow(/does not list/);
    const revoked = publish(first.read, [], [{ theme: 'foundation', version: theme.version, reason: 'Withdrawn in a test.' }], LATER);
    expect(revoked.read.index.revoked).toEqual([{ theme: 'foundation', version: theme.version, digest: s.release.digest, reason: 'Withdrawn in a test.' }]);
    // An index that left it out would be refused by every app that saw it revoked.
    const dropped = { ...nextIndex(revoked.read.index, [], [], new Date('2026-12-20T06:00:00Z')).index, revoked: [] };
    expect(() => signIndex(dropped, key, revoked.read.seen, new Date('2026-12-20T06:00:00Z'))).toThrow(/no longer revokes/);
  });

  it('is refused by an app unless signed with a catalogue key it trusts', async () => {
    const s = await stage((await releaseRun()).dir);
    const { file } = publish(null, [s]);
    expect(verifyCatalogueIndex(Buffer.from(file), { seen: null, now: NOW }).ok).toBe(false);
    expect(verifyCatalogueIndex(Buffer.from(file), { seen: null, now: NOW, keys: { [CATALOGUE_TEST_KEY_ID]: key.publicKey } }).ok).toBe(true);
  });

  it('signs with SiteOrigin\'s catalogue key only when it is the one the Builder trusts, and never quietly with the test key', async () => {
    const production = catalogueKey({ privateKeyPem: KEYS.catalogue.privateKey, keyId: KEYS.catalogue.keyId, requireProduction: true });
    expect(production.production).toBe(true);
    const s = await stage((await releaseRun()).dir);
    const file = signIndex(nextIndex(null, [s], [], NOW).index, production, null, NOW);
    // An app that trusts the stand-in as SiteOrigin's key accepts it.
    expect(verifyCatalogueIndex(Buffer.from(file), { seen: null, now: NOW, keys: { [KEYS.catalogue.keyId]: KEYS.catalogue.publicKey } }).ok).toBe(true);
    expect(() => catalogueKey({ requireProduction: true })).toThrow(/refuses the test key/);
    expect(() => catalogueKey({ privateKeyPem: KEYS.release.privateKey, keyId: KEYS.catalogue.keyId })).toThrow(/not the one the pinned Builder trusts/);
    expect(() => catalogueKey({ privateKeyPem: KEYS.catalogue.privateKey, keyId: 'nobody' })).toThrow(/trusts no catalogue key/);
    expect(catalogueKey().keyId).toBe(CATALOGUE_TEST_KEY_ID);
  });
});

describe('the uploads', () => {
  it('put each archive and cover once, immutable, and the index last, short-lived', async () => {
    const s = await stage((await releaseRun()).dir);
    const out = temp('so-cat-out-');
    const signed = signIndex(nextIndex(null, [s], [], NOW).index, catalogueTestKey(), null, NOW);
    const { plan } = writeOutput(out, signed, [s, s]);
    expect(plan.at(-1)).toMatchObject({ key: 'index.json', cacheControl: INDEX_CACHE, immutable: false, contentType: 'application/json' });
    const rest = plan.slice(0, -1);
    expect(rest.every((u) => u.immutable && u.cacheControl === IMMUTABLE_CACHE)).toBe(true);
    expect(new Set(rest.map((u) => u.key)).size).toBe(rest.length);
    expect(rest).toHaveLength(1 + s.release.offers.covers.length);
    for (const u of plan) expect(sha256(readFileSync(u.file))).toBe(u.sha256);
    // With nothing new, only the index is uploaded.
    expect(uploadPlan([], join(out, 'index.json')).map((u) => u.key)).toEqual(['index.json']);
  });
});
