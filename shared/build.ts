/**
 * Building themes into the release folders SiteOrigin Studio loads (scripts/build.ts is the command). Each theme is
 * built on its own: one that fails is reported by its ID (and the component at fault, when there is one) and the
 * rest still build, so one run lists every broken theme.
 */
import { renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { AuthoredPack } from '@catalogue/pack';
import { writeRelease } from '@builder/main/packs/build';
import { writeCaptures, writeCovers } from '@builder-scripts/packs/previews';
import { loadPackDir } from '@builder/main/packs/loader';
import { attest, type StaticHtmlDeclaration } from './static-html';
import { releaseFailure, releaseOf } from './release';
import { releasePreviews } from './previews';

export interface BuildOptions {
  /** Where the themes' sources (fonts, sample pictures) are read from: the repository. */
  root: string;
  /** Where `packs/` and `packs-dev/` are written. */
  out: string;
  /** Draw thumbnails (into `<root>/.tmp/pack-previews`); `require` fails rather than build without them. */
  previews?: { require: boolean };
  log?: (line: string) => void;
  error?: (line: string) => void;
}

/** A theme that did not build, and why, in one line that names it (and the component at fault). */
export interface BuildFailure {
  theme: string;
  failure: string;
}

/** Every theme built, each failure caught and returned. */
export async function buildThemes(themes: AuthoredPack[], options: BuildOptions): Promise<BuildFailure[]> {
  const log = options.log ?? console.log;
  const failures: BuildFailure[] = [];
  for (const authored of themes) {
    try {
      log(await buildTheme(authored, options));
    } catch (e) {
      const failure = { theme: authored.id, failure: releaseFailure(authored, e) };
      failures.push(failure);
      // Reported as it happens, so a later theme that hangs cannot hide it.
      (options.error ?? console.error)(`✗ ${failure.failure}`);
    }
  }
  return failures;
}

/** A failure as a GitHub Actions error annotation, so a red check names the theme on the pull request itself. */
export { annotation } from './annotation';

/** A theme's release written to `dir` (a folder named after the theme), with what it was made from. */
export interface StagedRelease {
  release: Awaited<ReturnType<typeof releaseOf>>;
  /** The SHA-256 of the release's pack.json: its manifest digest, which a project pins. */
  digest: string;
  /** How many thumbnails the release carries, and how many of them were drawn rather than found in the cache. */
  previews: number;
  drawn: number;
  /** How many site kit covers and full-length captures were written beside it (with `previews.pictures`), else 0. */
  covers: number;
  captures: number;
}

/**
 * The release as `npm run sopack` signs it: releaseOf, with the components `staticHtml` declares attested for plain
 * HTML in its pack (shared/static-html.ts), which changes the route modules Studio's generator writes for a page built
 * only from them. Anything that builds the release's kits as websites starts from this, as the release does.
 */
export async function attestedRelease(authored: AuthoredPack, root: string, staticHtml?: StaticHtmlDeclaration): Promise<Awaited<ReturnType<typeof releaseOf>>> {
  const built = await releaseOf(authored, root);
  const record = staticHtml ? await attest(built.pack, staticHtml) : {};
  return Object.keys(record).length ? { ...built, pack: { ...built.pack, staticHtml: { ...record } } } : built;
}

/**
 * Write `authored`'s release into `dir`, as Studio's `npm run build:packs` writes one: the pack, its fonts, its
 * sample pictures, with `previews` its thumbnails (cached in `previews.cache`), and with `staticHtml` the code of the
 * components it declares checked to render the same without JavaScript (shared/static-html.ts), recorded in its
 * `pack.json`. With `previews.pictures`, the covers and full-length captures of its kits' pages are drawn too and
 * written into that folder, beside the release and never in it (`covers.json` and `covers/`, `captures.json` and
 * `captures/`: Studio's writeCovers and writeCaptures), naming the release's manifest digest. Without it none are
 * drawn: nothing but the catalogue shows them. Nothing checks it here: the caller loads it as the app will.
 */
export async function stageRelease(
  authored: AuthoredPack,
  root: string,
  dir: string,
  previews?: { require: boolean; cache: string; pictures?: string },
  staticHtml?: StaticHtmlDeclaration
): Promise<StagedRelease> {
  const release = await attestedRelease(authored, root, staticHtml);
  const { pack, files, bytes: media } = release;
  // Drawing gives the thumbnails and the site kits as the release lists them (without pictures), which replace the
  // pack's own, as Studio's build:packs writes them.
  const drawnRelease = previews ? await releasePreviews(release, previews.cache, { require: previews.require, pictures: !!previews.pictures }) : undefined;
  const thumbs = drawnRelease?.bytes ?? new Map<string, Buffer>();
  const drawn = drawnRelease?.drawn ?? 0;
  const manifest = drawnRelease ? { ...pack, previews: drawnRelease.previews, siteKits: drawnRelease.siteKits } : pack;
  const digest = writeRelease(dir, manifest, files, new Map([...media, ...thumbs]));
  let covers = 0;
  let captures = 0;
  if (previews?.pictures) {
    if (!drawnRelease?.covers) throw new Error('its site kits\' covers were not drawn.');
    if (!drawnRelease.captures) throw new Error('its full-length captures were not drawn.');
    const named = { id: pack.id, version: pack.version, digest };
    writeCovers(previews.pictures, drawnRelease.covers, named);
    writeCaptures(previews.pictures, drawnRelease.captures, named);
    covers = drawnRelease.covers.count;
    captures = drawnRelease.captures.count;
  }
  return { release, digest, previews: thumbs.size, drawn, covers, captures };
}

async function buildTheme(authored: AuthoredPack, { root, out, previews: drawing }: BuildOptions): Promise<string> {
  const dir = join(out, authored.devOnly ? 'packs-dev' : 'packs');
  // Named after the pack, as the loader requires, inside a folder the app skips.
  const stage = join(dir, '.staging', authored.id);
  const { release, digest, previews, drawn } = await stageRelease(authored, root, stage, drawing && { ...drawing, cache: join(root, '.tmp', 'pack-previews') });
  const { pack, files, bytes: media } = release;
  // The release must load exactly as the app will load it, or it is not put in place.
  await loadPackDir(stage, { dir, source: 'bundled' }).catch((e: Error) => {
    rmSync(stage, { recursive: true, force: true });
    throw new Error(`the release does not load: ${e.message}`);
  });
  rmSync(join(dir, pack.id), { recursive: true, force: true });
  renameSync(stage, join(dir, pack.id));
  rmSync(join(dir, '.staging'), { recursive: true, force: true });
  return `${pack.id} ${pack.version}: ${files.size} font files, ${media.size} sample pictures, ${previews} previews (${drawn} drawn), digest ${digest.slice(0, 12)}`;
}
