/**
 * A published theme's release, signed and packed as a `.sopack` (shared/sopack.ts), installs through the Builder's own
 * installed-theme path, which takes a release with Svelte code of its own only when it is signed; two builds of it are
 * the same bytes; and the test key it is signed with when there is no release key is never taken for the release key.
 * Foundation's own release is the one built: it is published, and installs under its own ID.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PACK_MANIFEST, type PackManifest } from '@catalogue/pack';
import { COVER_VIEWPORTS, coverFile } from '@catalogue/content';
import { listThemes } from '@catalogue/index';
import { installPackFile } from '@builder/main/packs/install-file';
import { PACK_SIGNATURE } from '@builder/main/packs/signing';
import { readZipEntries } from '@builder/main/unzip';
import { zipEntries } from '@builder/main/zip';
import { BUNDLED_THEMES, FOUNDATION_PACK, IN_PROGRESS_THEMES, PUBLISHED_THEMES } from '@themes/index';
import { stageRelease } from '../shared/build';
import { RELEASE_KEY_ID, TEST_KEY_ID, checkedManifests, difference, installed, packRelease, signedRelease, signingKey, testKey } from '../shared/sopack';
import { archiveOffers, offersProblem, releaseOffers } from '../shared/release-offers';
import { webp } from './helpers/sharp-stand-in';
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

describe('the release record', () => {
  const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');
  type Kit = NonNullable<PackManifest['siteKits']>[number];

  /** The smallest WebP of the size given, carrying `mark` in a chunk of its own so no two covers are the same bytes. */
  const marked = (width: number, height: number, mark: string) => {
    const head = webp(width, height);
    const data = Buffer.from(mark);
    const chunk = Buffer.alloc(8 + data.length + (data.length % 2));
    chunk.write('MARK', 0, 'latin1');
    chunk.writeUInt32LE(data.length, 4);
    data.copy(chunk, 8);
    const out = Buffer.concat([head, chunk]);
    out.writeUInt32LE(out.length - 8, 4);
    return out;
  };

  /**
   * Foundation's release with a cover of every kit page on both screens, as a build that draws them carries them (the
   * tests draw nothing: each is a WebP of the cover's size with no pixels, marked with its file name), signed and packed.
   */
  async function withCovers() {
    const dir = join(temp('so-sopack-covers-'), theme.id);
    await stageRelease(theme, process.cwd(), dir, undefined, attestations.declared);
    const manifest = JSON.parse(readFileSync(join(dir, PACK_MANIFEST), 'utf8')) as PackManifest;
    mkdirSync(join(dir, 'covers'));
    for (const kit of manifest.siteKits!) {
      // The kit's own style, then each other style variation of the theme, as the Builder draws them (#5133).
      const styles = [undefined, ...(manifest.styleVariations ?? []).map((v) => v.id).filter((id) => id !== kit.variation)];
      kit.covers = styles.flatMap((variation) =>
        kit.pages.flatMap((p) =>
          (['desktop', 'phone'] as const).map((viewport) => {
            const { width, height } = COVER_VIEWPORTS[viewport];
            const file = coverFile(kit.id, p.key, viewport, variation);
            const bytes = marked(width, height, file);
            writeFileSync(join(dir, file), bytes);
            manifest.files[file] = { size: bytes.length, sha256: sha256(bytes) };
            const shown = `${kit.name}: its ${p.title} page, ${viewport === 'desktop' ? 'at desktop width' : 'on a phone'}`;
            return { page: p.key, viewport, ...(variation ? { variation } : {}), file, width, height, alt: variation ? `${shown}, in ${variation}.` : `${shown}.` };
          })
        )
      );
    }
    const packed = await packRelease(dir, theme.id, testKey(), Buffer.from(JSON.stringify(manifest, null, '\t') + '\n'));
    const file = join(temp('so-sopack-out-'), `${theme.id}.sopack`);
    writeFileSync(file, packed.archive);
    return { dir, manifest, file, packed };
  }
  /** `manifest` with its Studio kit changed: the manifest alone, not the archive it was signed into. */
  const studio = (manifest: PackManifest, change: (k: Kit) => Partial<Kit>): PackManifest => ({ ...manifest, siteKits: manifest.siteKits!.map((k) => (k.id === 'studio' ? { ...k, ...change(k) } : k)) });
  /** The fields offersProblem reads of a release record, for offers made from `manifest`. */
  const record = (manifest: PackManifest, offers: ReturnType<typeof releaseOffers>) => ({
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    format: manifest.format,
    schemaVersion: manifest.schemaVersion,
    manifestDigest: '0'.repeat(64),
    offers
  });

  it('lists every kit with its site types, pages and Home, the default kit, each variation with its swatches, the fonts, and every cover as the archive holds it', async () => {
    const { manifest, file, dir, packed } = await withCovers();
    // The fixture is a release the Builder installs, covers and all.
    await installed(file, testKey(), { id: theme.id, version: manifest.version, manifestDigest: packed.manifestDigest });
    // Changed in the build folder once packed: the record still holds what the archive does.
    writeFileSync(join(dir, 'covers/desktop.journal.about.webp'), marked(1280, 800, 'drawn again'));
    const out = temp('so-sopack-record-');
    const offers = await archiveOffers(file, manifest, out);
    expect(offers.siteKits.map((k) => [k.id, k.siteTypes, k.home, k.pages.map((p) => p.key)])).toEqual([
      ['business', ['business'], 'home', ['home', 'about', 'contact']],
      ['studio', ['portfolio'], 'home', ['home', 'work', 'process', 'about', 'contact']],
      ['journal', ['publication'], 'home', ['home', 'about', 'contact']]
    ]);
    const business = manifest.siteKits!.find((k) => k.id === 'business')!;
    expect(offers.siteKits.map(({ id, name, description, tags, pages, samplePictures }) => ({ id, name, description, tags, pages, samplePictures }))).toEqual(
      manifest.siteKits!.map((k) => ({ id: k.id, name: k.name, description: k.description, tags: k.tags ?? [], pages: k.pages.map((p) => ({ key: p.key, title: p.title })), samplePictures: true }))
    );
    expect(offers.siteKits[0].pages[0]).toEqual({ key: 'home', title: business.pages[0].title });
    for (const kit of offers.siteKits) expect(kit.variation, kit.id).toBe(manifest.siteKits!.find((k) => k.id === kit.id)!.variation);
    expect(offers.defaultKit).toBe('business');
    expect(offers.styleVariations.map((v) => v.id)).toEqual(['night', 'terracotta', 'mono', 'harbour']);
    // Surface, ink and accent, as the Builder's picker shows an installed theme's variations.
    expect(offers.styleVariations[0]).toEqual({ id: 'night', name: 'Night', swatches: ['#111614', '#ecebe5', '#e0a66b'] });
    expect(offers.fonts).toEqual(['Inter', 'Fraunces', 'Lora']);
    // Every page of every kit on both screens, in its own style and in each of the theme's four others, in the kits'
    // order, each the bytes the archive holds, copied out.
    expect(offers.covers).toHaveLength(2 * 11 * 5);
    expect(offers.covers.slice(0, 2).map((c) => [c.kit, c.page, c.viewport, c.variation, c.file, c.width, c.height])).toEqual([
      ['business', 'home', 'desktop', undefined, 'covers/desktop.business.home.webp', 1280, 800],
      ['business', 'home', 'phone', undefined, 'covers/phone.business.home.webp', 390, 844]
    ]);
    const styled = offers.covers.filter((c) => c.kit === 'business' && c.page === 'home' && c.viewport === 'desktop');
    expect(styled.map((c) => [c.variation, c.file])).toEqual([
      [undefined, 'covers/desktop.business.home.webp'],
      ...['night', 'terracotta', 'mono', 'harbour'].map((v) => [v, `covers/desktop-style.business.home.${v}.webp`])
    ]);
    for (const c of offers.covers) expect(Object.hasOwn(c, 'variation'), c.file).toBe(c.variation !== undefined);
    const entries = await readZipEntries(file);
    for (const c of offers.covers) {
      const copied = readFileSync(join(out, c.file));
      expect([copied.length, sha256(copied)], c.file).toEqual([c.size, c.sha256]);
      expect(manifest.files[c.file], c.file).toEqual({ size: c.size, sha256: c.sha256 });
      expect(entries.some((e) => e.path === `${theme.id}/${c.file}`), c.file).toBe(true);
    }
    expect(offers.covers.map((c) => [c.kit, c.page, c.viewport, c.variation, c.alt])).toEqual(
      manifest.siteKits!.flatMap((k) => k.covers!.map((c) => [k.id, c.page, c.viewport, c.variation, c.alt]))
    );
    // The record is what the catalogue index lists, once each cover is given its URL.
    expect(offersProblem(record(manifest, offers))).toBeNull();
  });

  it('refuses a kit without a site type or a Home page, and a cover that is not the file the release lists', async () => {
    const { manifest, dir } = await withCovers();
    const read = (rel: string) => readFileSync(join(dir, rel));
    expect(() => releaseOffers(studio(manifest, () => ({ siteTypes: [] })), read)).toThrow('The Studio site kit (studio) names no site type');
    const away = studio(manifest, (k) => ({ pages: k.pages.map((p) => ({ ...p, route: p.route === '/' ? '/start/' : p.route })) }));
    expect(() => releaseOffers(away, read)).toThrow('The Studio site kit (studio) has no Home page');
    // Home is the page at /, whatever its key and wherever it comes in the kit.
    const start = releaseOffers(studio(manifest, (k) => ({ pages: [k.pages[1], { ...k.pages[0], key: 'start' }, ...k.pages.slice(2)], covers: [] })), read);
    expect(start.siteKits[1]).toMatchObject({ home: 'start', pages: [{ key: 'work' }, { key: 'start' }, { key: 'process' }, { key: 'about' }, { key: 'contact' }] });
    // One byte changed, its size kept.
    const changed = (rel: string) => {
      const bytes = Buffer.from(read(rel));
      if (rel === 'covers/phone.studio.work.webp') bytes[bytes.length - 1] ^= 1;
      return bytes;
    };
    expect(() => releaseOffers(manifest, changed)).toThrow("covers/phone.studio.work.webp in the archive is not the file the release's pack.json lists.");
    const unlisted = studio(manifest, (k) => ({ covers: [...k.covers!, { ...k.covers![0], file: 'covers/desktop.studio.elsewhere.webp' }] }));
    expect(() => releaseOffers(unlisted, read)).toThrow('which the release does not list');
    const resized = studio(manifest, (k) => ({ covers: k.covers!.map((c, i) => (i === 0 ? { ...c, width: 1440 } : c)) }));
    expect(() => releaseOffers(resized, read)).toThrow('covers/desktop.studio.home.webp is 1280×800, and the release lists it as 1440×800.');
    const taller = studio(manifest, (k) => ({ covers: k.covers!.map((c, i) => (i === 1 ? { ...c, height: 900 } : c)) }));
    expect(() => releaseOffers(taller, read)).toThrow('covers/phone.studio.home.webp is 390×844, and the release lists it as 390×900.');
  });

  it('names the default kit only when it is one of the kits, a kit variation, and sample pictures only for a kit that shows some', async () => {
    const { manifest, dir } = await withCovers();
    const read = (rel: string) => readFileSync(join(dir, rel));
    const at = (defaults: PackManifest['defaults']) => releaseOffers({ ...manifest, defaults }, read).defaultKit;
    expect(at({ ...manifest.defaults, siteKit: 'studio' })).toBe('studio');
    expect(at({ ...manifest.defaults, siteKit: 'gone' })).toBeUndefined();
    expect(at(undefined)).toBeUndefined();
    const empty = { rootIds: [], nodes: {} };
    const plain = studio(manifest, (k) => ({ variation: 'night', header: empty, footer: empty, collections: [], pages: k.pages.map(({ key, title, route }) => ({ key, title, route })) }));
    const offers = releaseOffers(plain, read);
    expect(offers.siteKits.map((k) => [k.id, k.variation, k.samplePictures])).toEqual([
      ['business', undefined, true],
      ['studio', 'night', false],
      ['journal', undefined, true]
    ]);
    expect(releaseOffers({ ...manifest, styleVariations: undefined }, read).styleVariations).toEqual([]);
    for (const id of ['blank', 'showcase']) expect(() => releaseOffers(studio(manifest, () => ({ id })), read)).toThrow(`The Studio site kit's ID, ${id}, is New project's ${id} site`);
  });

  it('names the fonts the tokens set first, as the Builder compares families, of the theme and its variations', async () => {
    const { manifest, dir } = await withCovers();
    const read = (rel: string) => readFileSync(join(dir, rel));
    const fonts = (body: string, display: string, variations: PackManifest['styleVariations'] = []) =>
      releaseOffers({ ...manifest, styleVariations: variations, tokens: manifest.tokens.map((t) => (t.id === 'font.body' ? { ...t, value: body } : t.id === 'font.display' ? { ...t, value: display } : t)) }, read).fonts;
    // Unquoted, with a run of spaces, and in another case: the same family. A generic name or a fallback is no font.
    expect(fonts('Inter  variable, sans-serif', '"DM Sans Variable", serif')).toEqual(['Inter', 'DM Sans']);
    expect(fonts('serif', "'Comic Sans', 'Lora Variable', serif")).toEqual([]);
    // A variation's own font, and one it reaches through a reference.
    const night = { ...manifest.styleVariations![0], tokens: { 'font.display': { token: 'font.body' }, 'font.body': "'Lora Variable', serif" } };
    expect(fonts("'Inter Variable', sans-serif", "'Inter Variable', sans-serif", [night])).toEqual(['Inter', 'Lora']);
  });

  it('is not written for a theme with no kit, a kit without every cover, or offers the catalogue index refuses', async () => {
    const { manifest, file, dir } = await withCovers();
    await expect(archiveOffers(file, { ...manifest, siteKits: [] }, temp('so-sopack-record-'))).rejects.toThrow('foundation has no site kit');
    const without = (page: string, viewport: string) => studio(manifest, (k) => ({ covers: k.covers!.filter((c) => !(c.page === page && c.viewport === viewport)) }));
    await expect(archiveOffers(file, without('home', 'phone'), temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no phone cover of its Home page (home)');
    await expect(archiveOffers(file, without('process', 'desktop'), temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no desktop cover of its Process page (process)');
    const journal = { ...manifest, siteKits: manifest.siteKits!.map((k) => (k.id === 'journal' ? { ...k, covers: k.covers!.filter((c) => c.page !== 'contact') } : k)) };
    await expect(archiveOffers(file, journal, temp('so-sopack-record-'))).rejects.toThrow('The Journal site kit (journal) has no desktop or phone cover of its Contact page (contact)');
    await expect(archiveOffers(file, studio(manifest, () => ({ covers: undefined })), temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no desktop or phone cover of its Home page (home)');
    // A kit drawn in another style only in part: every page on both screens, in every style the theme has.
    const unstyled = studio(manifest, (k) => ({ covers: k.covers!.filter((c) => !(c.variation === 'mono' && c.page === 'process' && c.viewport === 'phone')) }));
    await expect(archiveOffers(file, unstyled, temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no phone cover of its Process page (process) in the Monochrome style (mono)');
    // The kit's own cover is required for itself: a cover in another style never stands in for it.
    const ownMissing = studio(manifest, (k) => ({ covers: k.covers!.filter((c) => !(c.variation === undefined && c.page === 'work' && c.viewport === 'desktop')) }));
    await expect(archiveOffers(file, ownMissing, temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no desktop cover of its Work page (work): build it with its covers drawn.');
    // Every style the theme has, even one no kit was drawn in.
    const noHarbour = { ...manifest, siteKits: manifest.siteKits!.map((k) => ({ ...k, covers: k.covers!.filter((c) => c.variation !== 'harbour') })) };
    await expect(archiveOffers(file, noHarbour, temp('so-sopack-record-'))).rejects.toThrow('The Business site kit (business) has no desktop or phone cover of its Home page (home) in the Harbour style (harbour)');
    const ownOnly = studio(manifest, (k) => ({ covers: k.covers!.filter((c) => c.variation === undefined) }));
    await expect(archiveOffers(file, ownOnly, temp('so-sopack-record-'))).rejects.toThrow('The Studio site kit (studio) has no desktop or phone cover of its Home page (home) in the Night style (night)');
    // A kit made in one of the theme's styles is drawn in the others, never again in its own.
    const night = studio(manifest, (k) => ({ variation: 'night', covers: k.covers!.filter((c) => c.variation !== 'night') }));
    expect((await archiveOffers(file, night, temp('so-sopack-record-'))).covers.filter((c) => c.kit === 'studio')).toHaveLength(2 * 5 * 4);
    // A cover the manifest lists that the archive lacks is named.
    const elsewhere = studio(manifest, (k) => ({ covers: k.covers!.map((c, i) => (i === 0 ? { ...c, file: 'covers/desktop.studio.elsewhere.webp' } : c)) }));
    await expect(archiveOffers(file, elsewhere, temp('so-sopack-record-'))).rejects.toThrow('the archive does not hold covers its pack.json lists: covers/desktop.studio.elsewhere.webp.');
    const offers = releaseOffers(manifest, (rel) => readFileSync(join(dir, rel)));
    // A colour the catalogue's picker can't paint as it is, and a cover of a page the kit lacks.
    const swatch = { ...offers, styleVariations: offers.styleVariations.map((v, i) => (i === 0 ? { ...v, swatches: ['color(srgb 0.88 0.65 0.42)'] } : v)) };
    expect(offersProblem(record(manifest, swatch))).toMatch(/styleVariations\.0\.swatches\.0/);
    const stray = { ...offers, covers: [...offers.covers, { ...offers.covers[0], page: 'gone' }] };
    expect(offersProblem(record(manifest, stray))).toMatch(/is a cover of the page "gone", which the kit lacks/);
    // A cover in a style the release lacks, and a second cover of a page in one style.
    const unknown = { ...offers, covers: offers.covers.map((c, i) => (i === 0 ? { ...c, variation: 'dusk' } : c)) };
    expect(offersProblem(record(manifest, unknown))).toMatch(/style variation "dusk", which the release lacks/);
    const twice = { ...offers, covers: [...offers.covers, offers.covers.find((c) => c.variation === 'night')!] };
    expect(offersProblem(record(manifest, twice))).toMatch(/is a second desktop cover of that page in that style/);
  });
});
