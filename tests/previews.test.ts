/** The build's thumbnails are drawn with the theme's sample pictures, as the Builder's `npm run build:packs` draws them. */
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { FOUNDATION_PACK } from '@themes/index';
import { releaseOf } from '../shared/release';
import { releasePreviews } from '../shared/previews';

const renderPreviews = vi.hoisted(() => vi.fn(async () => ({ previews: {}, bytes: new Map<string, Buffer>(), drawn: 0 })));
vi.mock('@builder-scripts/packs/previews', () => ({ renderPreviews }));

describe('thumbnails', () => {
  it('hand the renderer every sample picture the release ships', async () => {
    const release = await releaseOf(FOUNDATION_PACK, process.cwd());
    await releasePreviews(release, '/cache', { require: true });
    expect(renderPreviews).toHaveBeenCalledOnce();
    const [pack, files, cacheDir, { require, media }] = renderPreviews.mock.calls[0] as unknown as [unknown, unknown, string, { require: boolean; media: Map<string, Buffer> }];
    expect([pack, files, cacheDir]).toEqual([release.pack, release.files, '/cache']);
    expect(require).toBe(true);
    expect([...media.keys()]).toEqual(FOUNDATION_PACK.media!.map((m) => `media/${m.id}.webp`));
    expect(media.get('media/hero.webp')).toBe(release.bytes.get('media/hero.webp'));
  });

  it('are never drawn for a theme missing a sample picture: the build fails naming it', async () => {
    const media = FOUNDATION_PACK.media!.map((m) => (m.id === 'studio' ? { ...m, src: join(process.cwd(), '.tmp', 'no-such-studio.jpg') } : m));
    await expect(releaseOf({ ...FOUNDATION_PACK, media }, process.cwd())).rejects.toThrow('The sample picture studio is missing');
  });
});
