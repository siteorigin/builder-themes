/** The build's thumbnails are drawn with the theme's sample pictures, as the Builder's `npm run build:packs` draws them. */
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { previewFile } from '@catalogue/pack';
import { FOUNDATION_PACK } from '@themes/index';
import { SOLWAY_PACK } from '@themes/solway';
import { packOf, releaseOf } from '../shared/release';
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

  it('uses the current pass’s default thumbnail for a kit style with exactly the theme’s tokens', async () => {
    const { pack, files } = packOf(SOLWAY_PACK, process.cwd());
    const bytes = new Map((pack.media ?? []).map((m) => [m.file, Buffer.from(m.id)]));
    const file = (style?: string) => previewFile('features.grid', 'layout', 'sticky-split', style);
    const sage = file('sage-practice');
    const clinic = file('clear-clinic');
    for (const pass of ['first', 'second']) {
      const base = Buffer.from(pass);
      const other = Buffer.from('different palette');
      const pictures = new Map([[file(), base], [sage, Buffer.from('separate draw')], [clinic, other]]);
      renderPreviews.mockResolvedValueOnce({ previews: {}, bytes: pictures, drawn: pictures.size });
      const result = await releasePreviews({ pack, files, bytes }, '/cache/' + pass);
      expect(result.bytes.get(sage)).toBe(base);
      expect(result.bytes.get(clinic)).toBe(other);
      expect(result.bytes.size).toBe(3);
    }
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
