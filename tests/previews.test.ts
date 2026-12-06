/** The build's thumbnails are drawn with the theme's sample pictures, as the Builder's `npm run build:packs` draws them. */
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FOUNDATION_PACK } from '@themes/index';
import { releaseOf } from '../shared/release';
import { releasePreviews } from '../shared/previews';

const renderPreviews = vi.hoisted(() => vi.fn(async () => ({ previews: {}, bytes: new Map<string, Buffer>(), drawn: 0 })));
vi.mock('@builder-scripts/packs/previews', () => ({ renderPreviews }));

beforeEach(() => renderPreviews.mockClear());

describe('thumbnails', () => {
  it('hand the renderer every sample picture the release ships', async () => {
    const release = await releaseOf(FOUNDATION_PACK, process.cwd());
    await releasePreviews(release, '/cache', { require: true });
    expect(renderPreviews).toHaveBeenCalledOnce();
    const [pack, files, cacheDir, { require, media }] = renderPreviews.mock.calls[0] as unknown as [unknown, unknown, string, { require: boolean; media: Map<string, Buffer> }];
    expect([pack, files, cacheDir]).toEqual([release.pack, release.files, '/cache']);
    expect(require).toBe(true);
    expect([...media.keys()]).toEqual(FOUNDATION_PACK.media!.map((m) => `media/${m.id}.webp`));
    for (const [file, bytes] of release.bytes) expect(media.get(file), file).toBe(bytes);
  });

  it.each(['studio', 'person-2'])('are never drawn for a theme whose %s picture is missing: the build fails naming it', async (id) => {
    const media = FOUNDATION_PACK.media!.map((m) => (m.id === id ? { ...m, src: join(process.cwd(), '.tmp', `no-such-${id}.jpg`) } : m));
    await expect(releaseOf({ ...FOUNDATION_PACK, media }, process.cwd())).rejects.toThrow(`The sample picture ${id} is missing`);
  });

  it('are never drawn for a release that lists a picture it does not carry', async () => {
    const release = await releaseOf(FOUNDATION_PACK, process.cwd());
    const bytes = new Map([...release.bytes].filter(([file]) => file !== 'media/kitchen.webp'));
    expect(() => releasePreviews({ ...release, bytes }, '/cache')).toThrow('The foundation release lists sample pictures it does not carry: kitchen.');
    expect(renderPreviews).not.toHaveBeenCalled();
  });
});
