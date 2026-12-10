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
import { existsSync, lstatSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  CATALOGUE_INDEX_FORMAT,
  CATALOGUE_PICTURE_LIMITS,
  type CatalogueCounts,
  type CatalogueCover,
  type CatalogueIndex,
  type CatalogueOffers,
  type CatalogueRender
} from '@catalogue/catalogue-index';
import { captureFile } from '@catalogue/content';
import type { PackManifest, ThemePack } from '@catalogue/pack';
import { CAPTURES_INDEX } from '@builder-scripts/packs/previews';
import { kitMedia } from '@engine/theme-content';
import { parseCatalogueIndex } from '@builder/main/packs/catalogue-index';
import { extractEntries, readZipEntries } from '@builder/main/unzip';
import { variationSwatches } from '@builder/renderer/src/lib/site-look';
import { canonicalJson } from '@shared/editorial/bytes';
import { stackLeadsWith } from '@shared/fonts';
import { imageSize } from './media';

/** A cover as the record lists it: the index's, with its file in the release in place of its published URL. */
export type ReleaseCover = Omit<CatalogueCover, 'url'> & { file: string };

/** A full-length capture as the record lists it: the index's render, with its file beside the release in place of its URL. */
export type ReleaseRender = Omit<CatalogueRender, 'url'> & { file: string };

/**
 * What the release offers, as the catalogue index lists it once each cover's and render's `file` is given its URL. The
 * renders are the full-length captures drawn beside the release (releaseRenders), never in its archive.
 */
export type ReleaseOffers = Omit<CatalogueOffers, 'covers' | 'renders'> & { covers: ReleaseCover[]; renders?: ReleaseRender[] };

const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

/**
 * The names of the fonts the theme's tokens use, and its style variations' (as a person reads them: `Inter`, not
 * `Inter Variable`): each font token's first family, following `{ token }` references, that the release ships.
 */
function tokenFonts(manifest: PackManifest): string[] {
  const fontTokens = manifest.tokens.filter((t) => t.group === 'font').map((t) => t.id);
  const names = new Set<string>();
  for (const variation of [undefined, ...(manifest.styleVariations ?? [])]) {
    for (const id of fontTokens) {
      // The first family of the stack is the font it is set in, compared as the Builder compares them; the rest are
      // fallbacks.
      const stack = resolve(manifest, variation?.tokens, id);
      const font = stack === undefined ? undefined : manifest.fonts.find((f) => stackLeadsWith(stack, f.family));
      if (font) names.add(font.name);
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

/** The starting points New project offers beside a theme's kits (starter-options.ts): a kit with one of their IDs is never offered. */
const NOT_KITS: ReadonlySet<string> = new Set(['blank', 'showcase']);

/**
 * What the release whose signed `pack.json` is `manifest` offers. `cover` gives the bytes of one of its cover files, as
 * the archive holds them; each must be the size and SHA-256 the manifest lists for it, and the size in pixels, or this
 * throws. Throws too for a kit that names no site type, has no Home page (a page at `/`) or takes the ID of a starting
 * point that is not a kit, which the catalogue can't list.
 */
export function releaseOffers(manifest: PackManifest, cover: (file: string) => Buffer): ReleaseOffers {
  const pack = manifest as unknown as ThemePack;
  const kits = manifest.siteKits ?? [];
  const siteKits = kits.map((kit) => {
    if (NOT_KITS.has(kit.id)) throw new Error(`The ${kit.name} site kit's ID, ${kit.id}, is New project's ${kit.id} site, so the catalogue can't list it.`);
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
      let size: { width: number; height: number };
      try {
        size = imageSize(bytes);
      } catch (e) {
        throw new Error(`${c.file}: ${(e as Error).message}`);
      }
      if (size.width !== c.width || size.height !== c.height) throw new Error(`${c.file} is ${size.width}×${size.height}, and the release lists it as ${c.width}×${c.height}.`);
      return {
        kit: kit.id,
        page: c.page,
        viewport: c.viewport,
        ...(c.variation !== undefined ? { variation: c.variation } : {}),
        file: c.file,
        size: bytes.length,
        sha256: sum,
        width: c.width,
        height: c.height,
        alt: c.alt
      };
    })
  );
  return {
    siteKits,
    ...(defaultKit !== undefined && kits.some((k) => k.id === defaultKit) ? { defaultKit } : {}),
    styleVariations: (manifest.styleVariations ?? []).map((v) => ({ id: v.id, name: v.name, swatches: variationSwatches(manifest.tokens, v) })),
    fonts: tokenFonts(manifest),
    covers,
    counts: releaseCounts(manifest)
  };
}

/**
 * What the release brings, counted as the Builder counts an installed theme's (Settings → Themes, MyThemes.tsx): its
 * components, shell parts (header, footer) aside, its page layouts and its patterns.
 */
export function releaseCounts(manifest: PackManifest): CatalogueCounts {
  return {
    components: manifest.components.filter((c) => c.category !== 'shell').length,
    pageLayouts: manifest.pageLayouts?.length ?? 0,
    patterns: manifest.patterns?.length ?? 0
  };
}

/** The list the Builder writes beside a release's full-length captures (writeCaptures, CAPTURES_INDEX). */
interface CapturesList {
  theme: string;
  version: string;
  digest: string;
  captures: { kit: string; page: string; viewport: 'desktop' | 'phone'; variation?: string; file: string; width: number; height: number; cut: boolean; alt: string; size: number; sha256: string }[];
}

/**
 * The full-length captures of a release's kit pages, as the Builder's pack build writes them beside it into `dir`
 * (`captures.json` and `captures/…`, writeCaptures), checked and listed as the catalogue lists them: `captures.json`
 * must name this release (its theme, version and manifest digest), every file must be a plain file in `captures/` with
 * its listed size, SHA-256 and pixel size, within what the catalogue may list (CATALOGUE_PICTURE_LIMITS), and every
 * page of every kit `offers` lists must have a desktop and a phone capture in the kit's own style. A capture in another
 * style is carried with its `variation`. Throws naming what is wrong.
 */
export function releaseRenders(dir: string, release: { id: string; version: string; digest: string }, offers: Pick<ReleaseOffers, 'siteKits' | 'styleVariations'>): ReleaseRender[] {
  const listFile = join(dir, CAPTURES_INDEX);
  if (!existsSync(listFile)) throw new Error(`no full-length captures beside the release (${CAPTURES_INDEX}): build it with its captures drawn.`);
  // The list and its folder are a plain file and a plain folder beside the release, never links out of it.
  if (!lstatSync(listFile).isFile()) throw new Error(`${CAPTURES_INDEX} is not a plain file.`);
  if (!existsSync(join(dir, 'captures')) || !lstatSync(join(dir, 'captures')).isDirectory()) throw new Error('captures/ is not a plain folder beside the release.');
  const list = JSON.parse(readFileSync(listFile, 'utf8')) as CapturesList;
  if (list.theme !== release.id || list.version !== release.version || list.digest !== release.digest)
    throw new Error(`${CAPTURES_INDEX} is of ${list.theme} ${list.version} (manifest ${String(list.digest).slice(0, 12)}), not this release (${release.id} ${release.version}, manifest ${release.digest.slice(0, 12)}).`);
  if (!Array.isArray(list.captures)) throw new Error(`${CAPTURES_INDEX} lists no captures.`);
  const kits = new Map(offers.siteKits.map((k) => [k.id, k]));
  const seen = new Set<string>();
  const renders = list.captures.map((c): ReleaseRender => {
    const kit = kits.get(c.kit);
    if (!kit || !kit.pages.some((p) => p.key === c.page)) throw new Error(`${CAPTURES_INDEX} lists a capture of ${c.kit}/${c.page}, which the release does not offer.`);
    if (c.viewport !== 'desktop' && c.viewport !== 'phone') throw new Error(`${c.file} is on the screen "${c.viewport}".`);
    const at = `${c.kit}/${c.variation ?? ''}/${c.page}/${c.viewport}`;
    if (seen.has(at)) throw new Error(`${CAPTURES_INDEX} lists two ${c.viewport} captures of ${c.kit}/${c.page}${c.variation ? ` in ${c.variation}` : ''}.`);
    seen.add(at);
    // Its file is where the Builder names it, inside captures/, and a plain file: never a link out of the folder.
    if (c.variation === undefined && c.file !== captureFile(c.kit, c.page, c.viewport)) throw new Error(`${c.file} is not where the capture of ${c.kit}/${c.page} on a ${c.viewport} is kept.`);
    if (!/^captures\/[A-Za-z0-9._-]+\.webp$/.test(c.file)) throw new Error(`${c.file} is not a capture file.`);
    const path = join(dir, c.file);
    if (!existsSync(path) || !lstatSync(path).isFile()) throw new Error(`${c.file} is missing.`);
    // Weighed before it is read, so an oversized file is never read whole.
    const weight = statSync(path).size;
    if (weight > CATALOGUE_PICTURE_LIMITS.bytes) throw new Error(`${c.file} weighs ${weight} bytes, more than the ${CATALOGUE_PICTURE_LIMITS.bytes} the catalogue lists.`);
    const bytes = readFileSync(path);
    const sum = sha256(bytes);
    if (bytes.length !== c.size || sum !== c.sha256) throw new Error(`${c.file} is not the file ${CAPTURES_INDEX} lists.`);
    if (bytes.subarray(0, 4).toString('latin1') !== 'RIFF' || bytes.subarray(8, 12).toString('latin1') !== 'WEBP') throw new Error(`${c.file} is not a WebP picture.`);
    let size: { width: number; height: number };
    try {
      size = imageSize(bytes);
    } catch (e) {
      throw new Error(`${c.file}: ${(e as Error).message}`);
    }
    if (size.width !== c.width || size.height !== c.height) throw new Error(`${c.file} is ${size.width}×${size.height}, and ${CAPTURES_INDEX} lists it as ${c.width}×${c.height}.`);
    if (c.width !== CATALOGUE_PICTURE_LIMITS.renderWidth[c.viewport] || c.height > CATALOGUE_PICTURE_LIMITS.renderHeight)
      throw new Error(`${c.file} is ${c.width}×${c.height}; a ${c.viewport} capture is ${CATALOGUE_PICTURE_LIMITS.renderWidth[c.viewport]} pixels wide and at most ${CATALOGUE_PICTURE_LIMITS.renderHeight} tall.`);
    return {
      kit: c.kit,
      page: c.page,
      viewport: c.viewport,
      ...(c.variation !== undefined ? { variation: c.variation } : {}),
      file: c.file,
      size: bytes.length,
      sha256: sum,
      width: c.width,
      height: c.height,
      alt: c.alt
    };
  });
  for (const kit of offers.siteKits)
    for (const page of kit.pages)
      for (const viewport of ['desktop', 'phone'] as const)
        if (!seen.has(`${kit.id}//${page.key}/${viewport}`))
          throw new Error(`The ${kit.name} site kit (${kit.id}) has no full-length ${viewport} capture of its ${page.title} page (${page.key}): build it with its captures drawn.`);
  return renders;
}

/**
 * What the signed release in the `.sopack` at `file` offers (releaseOffers), its `pack.json` being `manifest`, with the
 * covers of its kits' pages copied out of the archive into `<out>/covers/`, each the bytes the archive holds. A theme
 * with no site kit has nothing for the catalogue to show, and a kit lacking a desktop or a phone cover of any of its pages,
 * in its own style or in any other of the theme's style variations, was built without all its covers (the Builder draws a
 * kit's covers all or none, in every style): neither is listed.
 */
export async function archiveOffers(file: string, manifest: PackManifest, out: string): Promise<ReleaseOffers> {
  const kits = manifest.siteKits ?? [];
  if (!kits.length) throw new Error(`${manifest.id} has no site kit, so the catalogue has nothing of it to show.`);
  const root = `${manifest.id}/`;
  const files = new Set(kits.flatMap((k) => (k.covers ?? []).map((c) => c.file)));
  const entries = (await readZipEntries(file)).filter((e) => !e.directory && e.path.startsWith(root) && files.has(e.path.slice(root.length)));
  const held = new Set(entries.map((e) => e.path.slice(root.length)));
  const absent = [...files].filter((f) => !held.has(f));
  if (absent.length) throw new Error(`the archive does not hold covers its pack.json lists: ${absent.join(', ')}.`);
  await extractEntries(file, entries, root, out);
  const offers = releaseOffers(manifest, (rel) => readFileSync(join(out, rel)));
  for (const kit of offers.siteKits) {
    // The kit's own style (no variation), then each of the theme's other style variations.
    const styles = [undefined, ...offers.styleVariations.filter((v) => v.id !== kit.variation)];
    for (const style of styles) {
      for (const page of kit.pages) {
        const lacking = (['desktop', 'phone'] as const).filter(
          (v) => !offers.covers.some((c) => c.kit === kit.id && c.page === page.key && c.viewport === v && c.variation === style?.id)
        );
        if (lacking.length)
          throw new Error(
            `The ${kit.name} site kit (${kit.id}) has no ${lacking.join(' or ')} cover of its ${page.title} page (${page.key})${style ? ` in the ${style.name} style (${style.id})` : ''}: build it with its covers drawn.`
          );
      }
    }
  }
  return offers;
}

/** `offers` as the catalogue index lists them: each cover's and render's `file` given the URL `url` makes of it. */
export function catalogueOffers({ covers, renders, ...rest }: ReleaseOffers, url: (file: string) => string): CatalogueOffers {
  return {
    ...rest,
    covers: covers.map(({ file, ...c }) => ({ ...c, url: url(file) })),
    ...(renders ? { renders: renders.map(({ file, ...r }) => ({ ...r, url: url(file) })) } : {})
  };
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
            offers: catalogueOffers(release.offers, url)
          }
        ]
      }
    ]
  };
  const parsed = parseCatalogueIndex(Buffer.from(canonicalJson(index), 'utf8'));
  return parsed.ok ? null : parsed.reason;
}
