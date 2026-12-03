/** The sample-picture helpers this repository's build and tools use without an image library. */
import { describe, expect, it } from 'vitest';
import { imageSize, packMediaRecords, sampleFiles } from '../shared/media';
import { sampleAssetId } from '@engine/theme-content';
import { FOUNDATION_PACK } from '@themes/index';
import sharpStandIn from './helpers/sharp-stand-in';

const b64 = (s: string) => Buffer.from(s, 'base64');

describe('sample pictures', () => {
  it('measures JPEG, lossy and lossless WebP, and the stand-in’s extended WebP', async () => {
    const hero = FOUNDATION_PACK.media!.find((m) => m.id === 'hero')!;
    expect(imageSize(hero.src)).toEqual({ width: 1024, height: 1280 });
    // 5 × 3 pictures, as an encoder writes them.
    expect(imageSize(b64('UklGRjgAAABXRUJQVlA4ICwAAACwAQCdASoFAAMAAsBMJaACdLoAAAAAAOyPwrFP8W0joUyH/xDnEFtR1iAAAA=='))).toEqual({ width: 5, height: 3 });
    expect(imageSize(b64('UklGRh4AAABXRUJQVlA4TBEAAAAvBIAAAAdQsiJXpv+BiOh/AAA='))).toEqual({ width: 5, height: 3 });
    const { data, info } = await sharpStandIn(b64('UklGRh4AAABXRUJQVlA4TBEAAAAvBIAAAAdQsiJXpv+BiOh/AAA=')).rotate().resize({ width: 2400, height: 2400 }).webp().toBuffer();
    expect(info).toEqual({ width: 5, height: 3 });
    expect(imageSize(data)).toEqual({ width: 5, height: 3 });
    expect(() => imageSize(Buffer.from('GIF89a........'))).toThrow(/neither/);
  });

  it('lists Foundation’s pictures as a release does, and serves each under the file name its library record gives', () => {
    const records = packMediaRecords(FOUNDATION_PACK.media);
    expect(records.map((r) => r.file)).toEqual(FOUNDATION_PACK.media!.map((m) => `media/${m.id}.webp`));
    expect(records.every((r) => !('src' in r) && r.width > 0 && r.height > 0)).toBe(true);
    const files = sampleFiles('foundation', FOUNDATION_PACK.media);
    expect(files.get(`${sampleAssetId('foundation', 'hero')}.webp`)).toBe(FOUNDATION_PACK.media![0].src);
  });
});
