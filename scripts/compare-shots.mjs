// Compare two folders of showcase photographs (shoot-showcase.mjs), page by page: same size and how many pixels differ
// visibly, with a side-by-side crop of the first changed band written beside the second folder for each page that moved.
//   node scripts/compare-shots.mjs <before-dir> <after-dir>
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
const [before, after] = process.argv.slice(2);
for (const f of readdirSync(before).filter((n) => n.endsWith('.png') && !n.startsWith('diff-')).sort()) {
  const [a, b] = await Promise.all([before, after].map((d) => sharp(join(d, f)).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width, height } = a.info;
  const h = Math.min(height, b.info.height);
  let changed = 0;
  let first = -1;
  if (b.info.width === width)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 3;
        if (Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])) > 16) {
          changed++;
          if (first < 0) first = y;
        }
      }
  const sized = height === b.info.height ? '' : ` height ${height} → ${b.info.height}`;
  console.log(`${f}: ${changed ? `${changed} px differ from y=${first}` : sized ? 'same until the end' : 'identical'}${sized}`);
  if (changed || sized) {
    const top = Math.max(0, (first < 0 ? h - 200 : first) - 100);
    const band = Math.min(700, h - top);
    const crops = await Promise.all([before, after].map((d) => sharp(join(d, f)).extract({ left: 0, top, width, height: band }).png().toBuffer()));
    await sharp({ create: { width: width * 2 + 20, height: band, channels: 3, background: '#ffffff' } })
      .composite([{ input: crops[0], left: 0, top: 0 }, { input: crops[1], left: width + 20, top: 0 }])
      .png()
      .toFile(join(after, `diff-${f}`));
  }
}
