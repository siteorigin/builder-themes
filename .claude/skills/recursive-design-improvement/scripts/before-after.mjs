// The one image a run keeps: the first round's capture on the left, the last on the right, labelled, on a grey ground.
//
//   node before-after.mjs <before.png> <after.png> <out.png> [--max-height 3000]
//
// Both are kept at their own scale (they come from the same width), centred vertically; a capture taller than
// --max-height is cut there. Prints `BEFORE_AFTER <out> size=<w>x<h>`.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const args = process.argv.slice(2);
let maxHeight = 3000;
const at = args.indexOf('--max-height');
if (at >= 0) maxHeight = Number(args.splice(at, 2)[1]);
const [before, after, out] = args;
if (!before || !after || !out?.endsWith('.png') || !Number.isInteger(maxHeight) || maxHeight < 1) {
  console.error('usage: node before-after.mjs <before.png> <after.png> <out.png> [--max-height 3000]');
  process.exit(2);
}

const GAP = 24;
const LABEL = 40;
const load = async (file) => {
  const { data, info } = await sharp(file).png().toBuffer({ resolveWithObject: true });
  if (info.height <= maxHeight) return { data, width: info.width, height: info.height };
  return { data: await sharp(data).extract({ left: 0, top: 0, width: info.width, height: maxHeight }).png().toBuffer(), width: info.width, height: maxHeight };
};
const label = (text, w) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${LABEL}"><text x="0" y="28" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#ffffff">${text}</text></svg>`);

const [b, a] = await Promise.all([load(before), load(after)]);
const height = Math.max(b.height, a.height) + LABEL;
const width = b.width + GAP + a.width;
mkdirSync(dirname(out), { recursive: true });
await sharp({ create: { width, height, channels: 3, background: '#6b6b6b' } })
  .composite([
    { input: label('Before', b.width), left: 0, top: 0 },
    { input: b.data, left: 0, top: LABEL + Math.floor((height - LABEL - b.height) / 2) },
    { input: label('After', a.width), left: b.width + GAP, top: 0 },
    { input: a.data, left: b.width + GAP, top: LABEL + Math.floor((height - LABEL - a.height) / 2) }
  ])
  .png()
  .toFile(out);
console.log(`BEFORE_AFTER ${out} size=${width}x${height}`);
