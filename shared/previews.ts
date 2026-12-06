/**
 * A release's thumbnails, drawn by the pinned Builder's preview renderer with the release's sample pictures, as the
 * Builder's own `npm run build:packs` draws them: a section that shows one (a post feed's cards) shows the theme's own
 * picture rather than a hole where it would be.
 */
import { renderPreviews } from '@builder-scripts/packs/previews';
import type { releaseOf } from './release';

/** The thumbnails of every component and variant option of `release`, cached in `cacheDir`. */
export function releasePreviews(release: Awaited<ReturnType<typeof releaseOf>>, cacheDir: string, opts: { require?: boolean } = {}): ReturnType<typeof renderPreviews> {
  return renderPreviews(release.pack, release.files, cacheDir, { ...opts, media: release.bytes });
}
