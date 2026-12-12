/**
 * A release's thumbnails, drawn by the pinned Builder's preview renderer with the release's sample pictures, as the
 * Builder's own `npm run build:packs` draws them: a section that shows one (a post feed's cards) shows the theme's own
 * picture rather than a hole where it would be.
 */
import { isDeepStrictEqual } from 'node:util';
import { renderPreviews } from '@builder-scripts/packs/previews';
import { kitSheetCases } from '@catalogue/kit-sheets';
import { previewFile, type ThemePack } from '@catalogue/pack';
import type { releaseOf } from './release';

/**
 * A named return to the theme's own tokens (e.g. Solway's Sage Practice) shows exactly the default component.
 * Chromium has produced different bytes for the second photograph of the same sticky layout. Use this build's
 * default thumbnail under both filenames. The Builder still draws kit covers and captures in each kit's own style.
 */
function shareDefaultThumbnails(pack: ThemePack, bytes: Map<string, Buffer>): void {
  const tokens = new Map(pack.tokens.map((t) => [t.id, t.value]));
  const defaults = (pack.styleVariations ?? []).filter((v) =>
    Object.entries(v.tokens).every(([id, value]) => isDeepStrictEqual(tokens.get(id), value))
  );
  if (!defaults.length) return;
  for (const { componentId, axis, option } of kitSheetCases(pack)) {
    const base = bytes.get(previewFile(componentId, axis, option));
    if (!base) continue;
    for (const style of defaults) {
      const file = previewFile(componentId, axis, option, style.id);
      if (bytes.has(file)) bytes.set(file, base);
    }
  }
}

/**
 * The thumbnails of every component and variant option of `release`, cached in `cacheDir`; with `opts.pictures`, its
 * site kits' covers and full-length captures too, which go beside the release (writeCovers, writeCaptures).
 */
export function releasePreviews(release: Awaited<ReturnType<typeof releaseOf>>, cacheDir: string, opts: { require?: boolean; pictures?: boolean } = {}): ReturnType<typeof renderPreviews> {
  // A picture the pack lists but the release does not carry would draw as a hole: fail naming it instead.
  const absent = (release.pack.media ?? []).filter((m) => !release.bytes.has(m.file)).map((m) => m.id);
  if (absent.length) throw new Error(`The ${release.pack.id} release lists sample pictures it does not carry: ${absent.join(', ')}.`);
  return renderPreviews(release.pack, release.files, cacheDir, {
    require: opts.require, media: release.bytes, covers: !!opts.pictures, captures: !!opts.pictures
  }).then((result) => {
    shareDefaultThumbnails(release.pack, result.bytes);
    return result;
  });
}
