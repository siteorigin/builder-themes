/**
 * A release's thumbnails, drawn by the pinned Builder's preview renderer with the release's sample pictures, as the
 * Builder's own `npm run build:packs` draws them: a section that shows one (a post feed's cards) shows the theme's own
 * picture rather than a hole where it would be.
 */
import { renderPreviews } from '@builder-scripts/packs/previews';
import type { releaseOf } from './release';

/**
 * The thumbnails of every component and variant option of `release`, cached in `cacheDir`; with `opts.pictures`, its
 * site kits' covers and full-length captures too, which go beside the release (writeCovers, writeCaptures).
 */
export function releasePreviews(release: Awaited<ReturnType<typeof releaseOf>>, cacheDir: string, opts: { require?: boolean; pictures?: boolean } = {}): ReturnType<typeof renderPreviews> {
  // A picture the pack lists but the release does not carry would draw as a hole: fail naming it instead.
  const absent = (release.pack.media ?? []).filter((m) => !release.bytes.has(m.file)).map((m) => m.id);
  if (absent.length) throw new Error(`The ${release.pack.id} release lists sample pictures it does not carry: ${absent.join(', ')}.`);
  return renderPreviews(release.pack, release.files, cacheDir, { require: opts.require, media: release.bytes, covers: !!opts.pictures, captures: !!opts.pictures });
}
