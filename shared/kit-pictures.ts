/**
 * A published theme's kit covers and full-length captures, drawn as its release draws them, but on a pull request:
 * nothing signed, no thumbnails, no second build. A page that cannot be drawn, a picture missing from a kit or a capture
 * that cannot be made would otherwise first stop a release run (#176). scripts/kit-pictures.ts is the command, and
 * pull request CI runs it for the themes a change reaches (shared/theme-reach.ts).
 *
 * The pictures are drawn by the pinned Builder's own renderer (renderKitPictures), from the release as the release
 * build makes it (releaseOf), every kit page in each of its cover styles on both screens, exactly as `npm run sopack`
 * draws them beside a release. A large theme is drawn in shards of whole kits, so no one CI job takes half an hour.
 */
import { coverStyles, renderKitPictures } from '@builder-scripts/packs/previews';
import { COVER_VIEWPORTS } from '@catalogue/content';
import type { AuthoredPack, SiteKit, ThemePack } from '@catalogue/pack';
import { absentMedia, releaseOf } from './release';

/**
 * About how many kit pages, counted once in each cover style, one shard draws: each is a cover and a full-length
 * capture on both screens, so four pictures. 150 of them is about ten minutes on a laptop, and up to twice that on a CI
 * runner.
 */
export const SHARD_PAGES = 150;

/** How many of a kit's pages are drawn, each counted once in every style its covers are drawn in (coverStyles). */
export const kitWeight = (pack: Pick<ThemePack, 'styleVariations'>, kit: Pick<SiteKit, 'variation' | 'pages'>): number => coverStyles(pack, kit).length * kit.pages.length;

/**
 * The pack's site kits (their IDs) split into shards of whole kits: as many as SHARD_PAGES needs, no more than there are
 * kits, each kit given in turn, heaviest first, to the lightest shard. Every kit is in one shard, each shard keeps the
 * pack's order, and the same pack always splits the same way, so the selector and each shard's job agree.
 */
export function kitShards(pack: Pick<ThemePack, 'styleVariations' | 'siteKits'>, perShard = SHARD_PAGES): string[][] {
  const kits = (pack.siteKits ?? []).map((kit, index) => ({ id: kit.id, index, weight: kitWeight(pack, kit) }));
  if (!kits.length) return [[]];
  const total = kits.reduce((n, k) => n + k.weight, 0);
  const count = Math.min(kits.length, Math.max(1, Math.ceil(total / perShard)));
  const shards = Array.from({ length: count }, () => ({ weight: 0, kits: [] as typeof kits }));
  for (const kit of [...kits].sort((a, b) => b.weight - a.weight || a.index - b.index)) {
    const lightest = shards.reduce((best, s) => (s.weight < best.weight ? s : best));
    lightest.weight += kit.weight;
    lightest.kits.push(kit);
  }
  return shards.map((s) => s.kits.sort((a, b) => a.index - b.index).map((k) => k.id));
}

/** `i/n` (1-based) as numbers, or a reason it is not a shard. */
export function parseShard(value: string): { index: number; count: number } {
  const m = /^(\d+)\/(\d+)$/.exec(value);
  const index = m ? Number(m[1]) : NaN;
  const count = m ? Number(m[2]) : NaN;
  if (!(index >= 1 && count >= 1 && index <= count)) throw new Error(`--shard takes <i>/<n>, such as 2/3, not "${value}".`);
  return { index, count };
}

/**
 * A failure as the Builder's renderer reports it, with the theme named first and the kit's own style named where the
 * renderer leaves it unsaid (it names a style only when it is not the kit's own), so every picture at fault reads as a
 * theme, kit, page, style and screen, one picture a line.
 */
export function namedFailure(theme: string, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const named = message
    .replace(/ page on a (desktop|phone) screen/g, ' page in its own style on a $1 screen')
    // One picture a line: the renderer runs them together.
    .replace(/\. (?=the .+? site kit's )/g, '.\n  ');
  return named.startsWith(`${theme}: `) ? named : `${theme}: ${named}`;
}

export interface DrawnPictures {
  /** The kits drawn, by ID. */
  kits: string[];
  covers: number;
  captures: number;
  /** How many were drawn rather than found in `cacheDir`. */
  drawn: number;
}

/**
 * Draw the covers and full-length captures of `kits` (every kit when not given) of `authored`'s release into `cacheDir`
 * with the Builder's renderer, requiring every one, as a release does. Throws with the renderer's reason, which names
 * the kit, page, style and screen of each picture at fault (namedFailure), or when it returns fewer pictures than the
 * kits' pages in each style on each screen.
 */
export async function drawKitPictures(authored: AuthoredPack, root: string, cacheDir: string, kits?: readonly string[]): Promise<DrawnPictures> {
  const release = await releaseOf(authored, root);
  const absent = absentMedia(release);
  if (absent.length) throw new Error(`the release lists sample pictures it does not carry: ${absent.join(', ')}.`);
  const all = release.pack.siteKits ?? [];
  const unknown = kits?.filter((id) => !all.some((k) => k.id === id)) ?? [];
  if (unknown.length) throw new Error(`it has no site kit ${unknown.join(', ')}.`);
  const chosen = kits ? all.filter((k) => kits.includes(k.id)) : all;
  // The pack as the release has it, its kits narrowed to this shard's: each kit's pages are made, and their pictures
  // keyed, from the kit and the theme alone, so they are the same pictures the whole release draws.
  const pack: ThemePack = { ...release.pack, siteKits: chosen };
  const { covers, captures } = await renderKitPictures(pack, release.files, cacheDir, { require: true, media: release.bytes, covers: true, captures: true });
  const want = chosen.reduce((n, kit) => n + kitWeight(pack, kit), 0) * Object.keys(COVER_VIEWPORTS).length;
  if (!covers || covers.count !== want) throw new Error(`${covers?.count ?? 0} of its ${want} kit covers were drawn.`);
  if (!captures || captures.count !== want) throw new Error(`${captures?.count ?? 0} of its ${want} full-length captures were made.`);
  return { kits: chosen.map((k) => k.id), covers: covers.count, captures: captures.count, drawn: covers.drawn + captures.drawn };
}
