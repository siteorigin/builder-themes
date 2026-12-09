/**
 * What a published theme's release offers, as its release record (`release.json`, scripts/sopack-run.ts) lists it for
 * the theme catalogue: its site kits, style variations, fonts and the covers of its kits' pages, read from the release's
 * own signed `pack.json` and the cover files in its archive, so the catalogue describes exactly what the download holds.
 *
 * It is the Builder's catalogue index entry for the release's contents (CatalogueOffers, @catalogue/catalogue-index),
 * field for field, except that a cover names its file (its path in the release, and in the record's folder, where it is
 * copied) where the index has the URL it is published at. Kits, pages, variations and covers keep the release's order.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATALOGUE_INDEX_FORMAT, type CatalogueCover, type CatalogueIndex, type CatalogueOffers } from '@catalogue/catalogue-index';
import type { PackManifest, ThemePack } from '@catalogue/pack';
import { kitMedia } from '@engine/theme-content';
import { parseCatalogueIndex } from '@builder/main/packs/catalogue-index';
import { extractEntries, readZipEntries } from '@builder/main/unzip';
import { variationSwatches } from '@builder/renderer/src/lib/site-look';
import { canonicalJson } from '@shared/editorial/bytes';
import { imageSize } from './media';

/** A cover as the record lists it: the index's, with its file in the release in place of its published URL. */
export type ReleaseCover = Omit<CatalogueCover, 'url'> & { file: string };

/** What the release offers, as the catalogue index lists it once each cover's `file` is given its URL. */
export type ReleaseOffers = Omit<CatalogueOffers, 'covers'> & { covers: ReleaseCover[] };

const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

/**
 * The names of the fonts the theme's tokens use, and its style variations' (as a person reads them: `Inter`, not
 * `Inter Variable`): each font token's first family, following `{ token }` references, that the release ships.
 */
function tokenFonts(manifest: PackManifest): string[] {
  const byFamily = new Map(manifest.fonts.map((f) => [f.family.toLowerCase(), f.name]));
  const fontTokens = manifest.tokens.filter((t) => t.group === 'font').map((t) => t.id);
  const names = new Set<string>();
  for (const variation of [undefined, ...(manifest.styleVariations ?? [])]) {
    for (const id of fontTokens) {
      // The first family of the stack is the font it is set in; the rest are fallbacks.
      const stack = resolve(manifest, variation?.tokens, id);
      const family = stack?.split(',')[0].trim().replace(/^(['"])(.*)\1$/, '$2').toLowerCase();
      const name = family === undefined ? undefined : byFamily.get(family);
      if (name) names.add(name);
    }
  }
  return [...names];
}

/** A token's value with a variation's laid over the theme's, following `{ token }` references a few steps. */
function resolve(manifest: PackManifest, over: Record<string, unknown> | undefined, id: string, depth = 0): string | undefined {
  const v = over && Object.hasOwn(over, id) ? over[id] : manifest.tokens.find((t) => t.id === id)?.value;
  if (typeof v === 'string') return v;
  const ref = v && typeof v === 'object' ? (v as { token?: unknown }).token : undefined;
  return typeof ref === 'string' && depth < 16 ? resolve(manifest, over, ref, depth + 1) : undefined;
}

/**
 * What the release whose signed `pack.json` is `manifest` offers. `cover` gives the bytes of one of its cover files, as
 * the archive holds them; each must be the size and SHA-256 the manifest lists for it, or this throws. Throws too for a
 * kit that names no site type, or has no Home page (a page at `/`), which the catalogue can't list.
 */
export function releaseOffers(manifest: PackManifest, cover: (file: string) => Buffer): ReleaseOffers {
  const pack = manifest as unknown as ThemePack;
  const kits = manifest.siteKits ?? [];
  const siteKits = kits.map((kit) => {
    if (!kit.siteTypes?.length) throw new Error(`The ${kit.name} site kit (${kit.id}) names no site type, so the catalogue can't list it.`);
    const home = kit.pages.find((p) => p.route === '/');
    if (!home) throw new Error(`The ${kit.name} site kit (${kit.id}) has no Home page (a page at /), so the catalogue can't list it.`);
    return {
      id: kit.id,
      name: kit.name,
      description: kit.description,
      siteTypes: [...kit.siteTypes],
      tags: [...(kit.tags ?? [])],
      pages: kit.pages.map((p) => ({ key: p.key, title: p.title })),
      home: home.key,
      ...(kit.variation ? { variation: kit.variation } : {}),
      samplePictures: kitMedia(pack, kit).length > 0
    };
  });
  const defaultKit = manifest.defaults?.siteKit;
  const covers = kits.flatMap((kit) =>
    (kit.covers ?? []).map((c): ReleaseCover => {
      const listed = Object.hasOwn(manifest.files, c.file) ? manifest.files[c.file] : undefined;
      if (!listed) throw new Error(`The ${kit.id} kit's ${c.viewport} cover of ${c.page} is ${c.file}, which the release does not list.`);
      const bytes = cover(c.file);
      const sum = sha256(bytes);
      if (bytes.length !== listed.size || sum !== listed.sha256) throw new Error(`${c.file} in the archive is not the file the release's pack.json lists.`);
      const size = imageSize(bytes);
      if (size.width !== c.width || size.height !== c.height) throw new Error(`${c.file} is ${size.width}×${size.height}, and the release lists it as ${c.width}×${c.height}.`);
      return { kit: kit.id, page: c.page, viewport: c.viewport, file: c.file, size: bytes.length, sha256: sum, width: c.width, height: c.height, alt: c.alt };
    })
  );
  return {
    siteKits,
    ...(defaultKit !== undefined && kits.some((k) => k.id === defaultKit) ? { defaultKit } : {}),
    styleVariations: (manifest.styleVariations ?? []).map((v) => ({ id: v.id, name: v.name, swatches: variationSwatches(manifest.tokens, v) })),
    fonts: tokenFonts(manifest),
    covers
  };
}

/**
 * What the signed release in the `.sopack` at `file` offers (releaseOffers), its `pack.json` being `manifest`, with the
 * covers of its kits' pages copied out of the archive into `<out>/covers/`, each the bytes the archive holds. A theme
 * with no site kit has nothing for the catalogue to show, and a kit without a desktop and a phone cover of its Home page
 * nothing for it to lead with: neither is listed.
 */
export async function archiveOffers(file: string, manifest: PackManifest, out: string): Promise<ReleaseOffers> {
  const kits = manifest.siteKits ?? [];
  if (!kits.length) throw new Error(`${manifest.id} has no site kit, so the catalogue has nothing of it to show.`);
  const root = `${manifest.id}/`;
  const files = new Set(kits.flatMap((k) => (k.covers ?? []).map((c) => c.file)));
  const entries = (await readZipEntries(file)).filter((e) => !e.directory && e.path.startsWith(root) && files.has(e.path.slice(root.length)));
  if (entries.length !== files.size) throw new Error('the archive does not hold every cover its pack.json lists.');
  await extractEntries(file, entries, root, out);
  const offers = releaseOffers(manifest, (rel) => readFileSync(join(out, rel)));
  for (const kit of offers.siteKits) {
    const lacking = (['desktop', 'phone'] as const).filter((v) => !offers.covers.some((c) => c.kit === kit.id && c.page === kit.home && c.viewport === v));
    if (lacking.length) throw new Error(`The ${kit.name} site kit (${kit.id}) has no ${lacking.join(' or ')} cover of its Home page: build it with its covers drawn.`);
  }
  return offers;
}

/**
 * Why the catalogue index could not list a release that offers `offers`, or null when it could: the offers, with a
 * stand-in URL for each file and stand-ins for what the index adds (when it was published, the app versions it runs in),
 * put through the Builder's own reading of an index (parseCatalogueIndex), so a record it would refuse is never
 * written. The index generated from the records is checked again with its real URLs when it is signed.
 */
export function offersProblem(release: { id: string; name: string; version: string; format: number; schemaVersion: number; manifestDigest: string; offers: ReleaseOffers }): string | null {
  const url = (file: string) => `https://catalogue.invalid/${release.id}/${release.version}/${file}`;
  const index: CatalogueIndex = {
    format: CATALOGUE_INDEX_FORMAT,
    sequence: 1,
    issuedAt: '2026-01-01T00:00:00Z',
    expiresAt: '2026-01-02T00:00:00Z',
    revoked: [],
    themes: [
      {
        id: release.id,
        name: release.name,
        description: '',
        author: 'SiteOrigin',
        license: 'MIT-0',
        tags: [],
        releases: [
          {
            version: release.version,
            archive: { url: url('release.sopack'), size: 1, sha256: release.manifestDigest },
            digest: release.manifestDigest,
            publishedAt: '2026-01-01T00:00:00Z',
            status: 'listed',
            compatibility: { format: release.format, schemaVersion: release.schemaVersion, app: { min: '0.0.0' } },
            offers: { ...release.offers, covers: release.offers.covers.map(({ file, ...c }) => ({ ...c, url: url(file) })) }
          }
        ]
      }
    ]
  };
  const parsed = parseCatalogueIndex(Buffer.from(canonicalJson(index), 'utf8'));
  return parsed.ok ? null : parsed.reason;
}
