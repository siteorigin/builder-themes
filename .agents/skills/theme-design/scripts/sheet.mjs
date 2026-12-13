// Tile captures into one labelled contact sheet, so a review stays within its image budget (a sheet counts as one
// image). Each tile is scaled to the column width and labelled with its file name minus `.png`; a tile taller than
// --max-height is cut there and marked as cut, so one long page can't dwarf the rest.
//
//   node sheet.mjs <out.png> [--cols 3] [--width 560] [--max-height 2400] <capture.png>...
//
// At most 12 tiles a sheet: past that each tile is too small to read. Prints `SHEET <out> tiles=<n> size=<w>x<h>`.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { basename, dirname } from 'node:path';

const MAX_TILES = 12;
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const [, value] = args.splice(i, 2);
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) fail(`--${name} needs a positive integer`);
  return n;
};
function fail(message) {
  console.error(`SHEET_ERROR ${message}`);
  console.error('usage: node sheet.mjs <out.png> [--cols 3] [--width 560] [--max-height 2400] <capture.png>...');
  process.exit(2);
}

const cols = flag('cols', 3);
const width = flag('width', 560);
const maxHeight = flag('max-height', 2400);
const [out, ...inputs] = args;
if (!out || !out.endsWith('.png')) fail('the first argument is the sheet to write, a .png');
if (!inputs.length) fail('no captures given');
if (inputs.length > MAX_TILES) fail(`${inputs.length} captures: at most ${MAX_TILES} a sheet, so split them`);

const PAD = 12;
const LABEL = 30;
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const label = (text, w) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${LABEL}"><text x="0" y="21" font-family="Helvetica, Arial, sans-serif" font-size="17" fill="#ffffff">${escape(text)}</text></svg>`
  );

const tiles = [];
for (const file of inputs) {
  let image;
  try {
    image = sharp(file);
    await image.metadata();
  } catch {
    fail(`not a readable image: ${file}`);
  }
  const scaled = await image.resize({ width, withoutEnlargement: false }).png().toBuffer({ resolveWithObject: true });
  let { data, info } = scaled;
  let name = basename(file).replace(/\.png$/i, '');
  if (info.height > maxHeight) {
    data = await sharp(data).extract({ left: 0, top: 0, width: info.width, height: maxHeight }).png().toBuffer();
    name += ` (cut at ${Math.round((maxHeight * 100) / info.height)}%)`;
    info = { ...info, height: maxHeight };
  }
  tiles.push({ data, height: info.height, name });
}

const rows = [];
for (let i = 0; i < tiles.length; i += cols) rows.push(tiles.slice(i, i + cols));
const cell = width + PAD * 2;
const sheetWidth = Math.min(cols, tiles.length) * cell;
const composites = [];
let y = 0;
for (const row of rows) {
  const tall = Math.max(...row.map((t) => t.height));
  row.forEach((t, i) => {
    const x = i * cell + PAD;
    composites.push({ input: label(t.name, width), left: x, top: y + PAD });
    composites.push({ input: t.data, left: x, top: y + PAD + LABEL });
  });
  y += tall + LABEL + PAD * 2;
}

mkdirSync(dirname(out), { recursive: true });
await sharp({ create: { width: sheetWidth, height: y, channels: 3, background: '#6b6b6b' } }).composite(composites).png().toFile(out);
console.log(`SHEET ${out} tiles=${tiles.length} size=${sheetWidth}x${y}`);
