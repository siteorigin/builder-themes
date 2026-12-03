/**
 * A theme's sample pictures at build time: their release records, and the files this repository's tools (capture,
 * showcase) serve for them, where fixtures and content name them as `@media:<id>`.
 */
import { readFileSync } from 'node:fs';
import type { PackMediaSource } from '@catalogue/pack';
import { mediaFile, type PackMedia } from '@catalogue/content';
import { sampleAssetId } from '@engine/theme-content';

/** A JPEG's or PNG's width and height, read from its header (no image library needed): a file's path, or its bytes. */
export function imageSize(file: string | Buffer): { width: number; height: number } {
  const b = typeof file === 'string' ? readFileSync(file) : file;
  const what = typeof file === 'string' ? file : 'The image';
  if (b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error(`${what} is neither a JPEG nor a PNG.`);
  for (let i = 2; i < b.length; ) {
    if (b[i] !== 0xff) throw new Error(`${what}: a JPEG marker was expected at byte ${i}.`);
    const marker = b[i + 1];
    // A start-of-frame marker (not DHT, JPG or DAC) holds the size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`${what}: no JPEG frame header.`);
}

/**
 * A theme's sample pictures as a release lists them, measured from their source files, without making the WebP copies
 * (the Builder's buildPackMedia, which needs sharp). The sizes match while a source is no more than 2400 pixels a side.
 */
export function packMediaRecords(media: readonly PackMediaSource[] = []): PackMedia[] {
  return media.map(({ src, ...m }) => ({ ...m, file: mediaFile(m.id), ...imageSize(src) }));
}

/**
 * The files a project made with a theme's sample pictures asks for, by file name, and the source picture to answer
 * each with: a kit's library records name the release's WebP copy, `<asset ID>.webp`, which the editor imports.
 */
export function sampleFiles(packId: string, media: readonly PackMediaSource[] = []): Map<string, string> {
  return new Map(media.map((m) => [`${sampleAssetId(packId, m.id)}.webp`, m.src] as const));
}
