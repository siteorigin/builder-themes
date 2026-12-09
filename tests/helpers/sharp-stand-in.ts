/**
 * A stand-in for sharp in the tests that make theme releases: the Builder's buildPackMedia encodes each sample picture
 * to WebP with sharp, and the Builder's own tests cover that encoder. Here each picture becomes the smallest file the
 * pack loader accepts as WebP (a RIFF container with an extended header giving its size), at the source's own size,
 * so the tests need no native image library. Used with `vi.mock('sharp', () => import('./helpers/sharp-stand-in'))`.
 *
 * It has no pixels: a browser could not show it. The tests check what a release lists and that the loader accepts
 * it; the Builder's own tests and its `npm run build:packs` encode real pictures.
 */
import { imageSize } from '../../shared/media';

export function webp(width: number, height: number): Buffer {
  const chunk = Buffer.alloc(18);
  chunk.write('VP8X', 0, 'latin1');
  chunk.writeUInt32LE(10, 4);
  chunk.writeUIntLE(width - 1, 12, 3);
  chunk.writeUIntLE(height - 1, 15, 3);
  const head = Buffer.alloc(12);
  head.write('RIFF', 0, 'latin1');
  head.writeUInt32LE(4 + chunk.length, 4);
  head.write('WEBP', 8, 'latin1');
  return Buffer.concat([head, chunk]);
}

export default function sharp(input: Buffer) {
  const size = imageSize(input);
  let box: { width: number; height: number } = { width: Infinity, height: Infinity };
  const chain = {
    rotate: () => chain,
    resize: (o: { width: number; height: number }) => ((box = o), chain),
    webp: () => chain,
    toBuffer: async () => {
      const scale = Math.min(1, box.width / size.width, box.height / size.height);
      const width = Math.round(size.width * scale);
      const height = Math.round(size.height * scale);
      return { data: webp(width, height), info: { width, height } };
    }
  };
  return chain;
}
