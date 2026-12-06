// Cut a long full-page capture into parts the reviewer can read at full size, top to bottom, each overlapping the
// last by a little so a section on a cut is seen whole in one of them.
//
//   node slice.mjs <capture.png> <out-dir> [--height 1800] [--overlap 120]
//
// Writes <out-dir>/<name>--part<i>of<n>.png and prints `SLICE <capture> parts=<n>`. A capture no taller than
// --height is copied as one part.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const n = Number(args.splice(i, 2)[1]);
  if (!Number.isInteger(n) || n < 0) usage();
  return n;
};
function usage() {
  console.error('usage: node slice.mjs <capture.png> <out-dir> [--height 1800] [--overlap 120]');
  process.exit(2);
}
const height = flag('height', 1800);
const overlap = flag('overlap', 120);
const [file, out] = args;
if (!file || !out || height < 200 || overlap >= height) usage();

const { width, height: total } = await sharp(file).metadata();
const step = height - overlap;
const n = total <= height ? 1 : Math.ceil((total - overlap) / step);
const name = basename(file).replace(/\.png$/i, '');
mkdirSync(out, { recursive: true });
for (let i = 0; i < n; i++) {
  const top = Math.min(i * step, Math.max(0, total - height));
  await sharp(file)
    .extract({ left: 0, top, width, height: Math.min(height, total - top) })
    .png()
    .toFile(join(out, `${name}--part${i + 1}of${n}.png`));
}
console.log(`SLICE ${file} parts=${n}`);
