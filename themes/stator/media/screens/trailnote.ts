/**
 * Trailnote's sample screens: one invented phone app for walks, drawn here as HTML, CSS and SVG from one set of sample
 * data and photographed into `../trailnote-*.jpg`. Every screen is the same app on the same phone: one status bar, one
 * tab bar (Walks, Map, Offline), one green, and one walk (the Heron Hill loop, 4.2 km, with its three numbered notes),
 * so the hero, the feature rows, the gallery and the release notes all show the same thing.
 *
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/trailnote.ts           all of them
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/trailnote.ts share     those whose ID ends so
 *   ... --out <dir>                                                                    somewhere else, to compare
 *
 * Each screen is drawn at 306 × 544 CSS pixels (9:16, the phone shape the theme's frames use) and saved at
 * 1152 × 2048. That is narrower than a real phone's 390, on purpose: a site shows a phone screen 240 to 300 pixels
 * wide, so the app's type is drawn large enough to read there (15 px body text reads at 12 to 15 px). The photo in the
 * note is `trailnote-garlic.jpg`, cut from the earlier generated sample (CC0).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const font = (pkg: string, file: string) => readFileSync(here(`../../../../node_modules/@fontsource-variable/${pkg}/files/${file}`)).toString('base64');
const photo = () => `data:image/jpeg;base64,${readFileSync(here('./trailnote-garlic.jpg')).toString('base64')}`;

// ---------------------------------------------------------------------------------------------------------------
// The sample data: one walk with three notes, the other walks, the map areas. Every screen reads from here.

const WALK = { name: 'Heron Hill loop', km: '4.2 km', date: 'Sat 18 Apr' };
const NOTES = [
  { n: 1, icon: 'leaf', title: 'Wild garlic by the stile', text: 'Smells strongly from the path. Pick only a few leaves.', tags: ['Plants', 'Spring'], at: '10:42', where: '0.6 km in, by the stile' },
  { n: 2, icon: 'peak', title: 'Hilltop viewpoint', text: 'A bench out of the wind, behind the wall.', tags: ['View'], at: '11:05', where: '1.6 km in, 324 m up' },
  { n: 3, icon: 'drop', title: 'Stream crossing', text: 'Stones are under water after rain. The footbridge is 200 m upstream.', tags: ['Path'], at: '11:20', where: '2.3 km in' }
];
const WALKS = [
  { name: WALK.name, km: WALK.km, notes: 3, date: WALK.date, seed: 0 },
  { name: 'Mill pond circuit', km: '6.8 km', notes: 5, date: 'Sun 12 Apr', seed: 1 },
  { name: 'Quarry edge path', km: '3.1 km', notes: 2, date: 'Sat 4 Apr', seed: 2 },
  { name: 'Ridge view walk', km: '5.6 km', notes: 4, date: 'Mon 30 Mar', seed: 3 }
];
const AREAS = {
  saved: [
    { name: 'Heron Hill area', size: '24 MB', when: 'Saved 17 Apr', seed: 0 },
    { name: 'Mill pond area', size: '31 MB', when: 'Saved 11 Apr', seed: 1 }
  ],
  toSave: [{ name: 'Riverside woods', size: '18 MB', seed: 5 }]
};
const LINK = 'trailnote.example/w/7kq2';

// ---------------------------------------------------------------------------------------------------------------
// Icons: one stroke weight, drawn on a 24-unit grid.

const ICONS: Record<string, string> = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  share: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  walks: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  offline: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m6 12.5 4 4 8-9"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  pin: '<path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 7"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  file: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-3a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  wifi: '<path d="M4.5 10a11 11 0 0 1 15 0M7.5 13.2a6.5 6.5 0 0 1 9 0"/><circle cx="12" cy="16.8" r="1.1"/>',
  tag: '<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  leaf: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z"/><path d="M5 19 13 11"/>',
  drop: '<path d="M12 3.5s-6 6.6-6 10.8a6 6 0 0 0 12 0C18 10.1 12 3.5 12 3.5z"/>',
  peak: '<path d="M3 19 10 7l4 6 2-3 5 9z"/>'
};
const icon = (name: string, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------------------------------------------------------------------------------------------------------------
// The map: one hill, one stream, one loop over the top, drawn in SVG on a 300 × 320 grid. Smaller maps (a walk's
// thumbnail, a saved area) reuse it, shifted by a seed so each place looks like somewhere else.

type Pt = [number, number];
const ROUTE: Pt[] = [[70, 252], [60, 205], [88, 162], [128, 124], [166, 104], [214, 104], [246, 146], [240, 192], [206, 236], [150, 262], [102, 264]];
/** Where each numbered note sits on the route: the stile, the summit, the stream crossing. */
const PIN_AT: Record<number, number> = { 1: 2, 2: 4, 3: 7 };

/** A closed smooth path through the points (Catmull-Rom, as cubic Béziers). */
const loop = (pts: Pt[]) => {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${p(0)[0]} ${p(0)[1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return `${d}Z`;
};

const terrain = (seed = 0) => {
  const r = (k: number) => ((Math.sin((seed + 1) * 9301 + k * 49297) + 1) / 2);
  const hx = 166 + (seed ? (r(1) - 0.5) * 80 : 0);
  const hy = 104 + (seed ? (r(2) - 0.5) * 60 : 0);
  const rings = [0, 1, 2, 3, 4, 5].map((k) => `<ellipse cx="${hx + k * 3}" cy="${hy + k * 5}" rx="${26 + k * 27}" ry="${18 + k * 21}" transform="rotate(-12 ${hx} ${hy})" class="contour"/>`).join('');
  const sx = seed ? 40 + r(3) * 220 : 300;
  return `<rect width="300" height="320" class="land"/>
    <path class="wood" d="M-10 40c30-18 70-10 78 18s-20 52-48 50-48-22-30-68z"/>
    <path class="wood" d="M236 250c26-14 70-2 74 30s-34 50-62 40-36-54-12-70z"/>
    <path class="wood" d="M-6 268c22-8 46 2 48 22s-22 38-44 34z"/>
    ${rings}
    <path class="stream" d="M${sx} ${seed ? -10 : 56}C${seed ? sx - 30 : 272} ${seed ? 80 : 110} ${seed ? sx + 20 : 252} 150 ${seed ? sx - 10 : 240} 192S${seed ? sx - 40 : 214} 282 ${seed ? sx - 20 : 228} 330"/>
    <path class="lane" d="M-10 300C60 286 120 300 180 290S280 250 320 262"/>`;
};

const bigMap = (view = '14 76 284 204', me: Pt = [218, 242]) => `<svg class="map" viewBox="${view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  ${terrain()}
  <text x="160" y="170" class="hill">Heron Hill</text><text x="160" y="182" class="hill sm">324 m</text>
  <path class="route-halo" d="${loop(ROUTE)}"/><path class="route" d="${loop(ROUTE)}"/>
  <g class="park"><rect x="60" y="262" width="20" height="20" rx="4"/><text x="70" y="276.5">P</text></g>
  ${NOTES.map((x) => { const [cx, cy] = ROUTE[PIN_AT[x.n]]; return `<g class="pin"><circle cx="${cx}" cy="${cy}" r="11"/><text x="${cx}" y="${cy + 4.3}">${x.n}</text></g>`; }).join('')}
  <g class="me"><circle cx="${me[0]}" cy="${me[1]}" r="13" class="halo"/><circle cx="${me[0]}" cy="${me[1]}" r="6"/></g>
</svg>`;

const miniMap = (seed: number, route = true) => `<svg class="mini" viewBox="40 40 240 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${terrain(seed)}${route ? `<path class="route" d="${loop(ROUTE.map(([x, y]) => [x + (seed % 3) * 6 - 6, y - (seed % 2) * 8] as Pt))}" transform="rotate(${seed * 23} 160 170)"/>` : ''}</svg>`;

// ---------------------------------------------------------------------------------------------------------------
// The app's look: a light app with one green, large type for a small screen, a status bar and a tab bar on every
// screen.

const CSS = `
@font-face { font-family: Inter; src: url(data:font/woff2;base64,${font('inter', 'inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
:root {
  --ink: #15212b; --muted: #556470; --faint: #6a7884; --line: #e3e7e2; --line-2: #d3dad3;
  --ground: #f5f6f2; --panel: #ffffff; --green: #1f6a46; --green-ink: #175237; --green-soft: #e4efe7;
  --land: #eef2e4; --wood: #d4e5c3; --contour: #c4d6ae; --water: #7cb0d6; --lane: #ffffff; --blue: #2f6fd0;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; }
body { font: 500 15px/1.4 Inter, sans-serif; color: var(--ink); background: var(--ground); font-feature-settings: 'cv11', 'ss01'; -webkit-font-smoothing: antialiased; overflow: hidden; }
.i { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.app { display: flex; flex-direction: column; height: 100%; }

/* Status bar and tab bar: the same on every screen. */
.status { display: flex; align-items: center; justify-content: space-between; height: 30px; padding: 0 20px 0 24px; font-size: 13.5px; font-weight: 650; flex: none; }
.status .sys { display: flex; align-items: center; gap: 5px; }
.status .bars { display: flex; align-items: flex-end; gap: 1.5px; height: 10px; }
.status .bars i { width: 3px; background: var(--ink); border-radius: 1px; }
.status .wifi { width: 15px; height: 15px; stroke-width: 2.4; }
.status .batt { width: 23px; height: 11px; border: 1.5px solid var(--ink); border-radius: 3.5px; padding: 1.5px; position: relative; }
.status .batt::after { content: ''; position: absolute; inset-block: 3px; inset-inline-end: -4px; width: 2px; border-radius: 0 1px 1px 0; background: var(--ink); }
.status .batt b { display: block; height: 100%; width: 78%; border-radius: 1.5px; background: var(--ink); }
.tabs { display: grid; grid-template-columns: repeat(3, 1fr); height: 58px; padding-block-end: 8px; border-block-start: 1px solid var(--line); background: var(--panel); flex: none; }
.tabs span { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 11.5px; font-weight: 600; color: var(--faint); }
.tabs span .i { width: 22px; height: 22px; }
.tabs .on { color: var(--green); }

/* Screen headers: a back link and actions for a pushed screen, a large title for a tab's own screen. */
.nav { display: flex; align-items: center; gap: 6px; height: 46px; padding: 0 12px 0 8px; flex: none; }
.nav .back { display: flex; align-items: center; gap: 1px; color: var(--green); font-size: 15px; font-weight: 600; }
.nav .back .i { width: 22px; height: 22px; stroke-width: 2.2; }
.nav .grow { flex: 1; }
.nav { position: relative; }
.nav .title { position: absolute; inset-inline: 0; text-align: center; font-size: 16.5px; font-weight: 700; pointer-events: none; }
.nav .act { display: grid; place-items: center; width: 34px; height: 34px; color: var(--green); }
.nav .txt { color: var(--green); font-weight: 650; font-size: 15px; padding-inline: 6px; }
.big { padding: 4px 18px 10px; flex: none; }
.big h1 { font-size: 28px; line-height: 1.15; font-weight: 750; letter-spacing: -.02em; }
.big p { margin-top: 4px; color: var(--muted); font-size: 14.5px; line-height: 1.4; }
.body { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
.body > * { flex-shrink: 0; }
.pad { padding: 0 16px; }

.btn { display: flex; align-items: center; justify-content: center; gap: 7px; height: 46px; border-radius: 12px; font-size: 15.5px; font-weight: 650; background: var(--green); color: #fff; }
.btn.ghost { background: var(--green-soft); color: var(--green-ink); }
.btn.sm { height: 34px; padding: 0 13px; border-radius: 9px; font-size: 14px; }
.btn .i { width: 19px; height: 19px; stroke-width: 2.2; }
.meta { color: var(--muted); font-size: 14px; }
.section { padding: 12px 18px 6px; font-size: 12.5px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; color: var(--faint); }

/* The map. */
.map { display: block; width: 100%; height: 100%; }
.land { fill: var(--land); }
.wood { fill: var(--wood); }
.contour { fill: none; stroke: var(--contour); stroke-width: 1.1; }
.stream { fill: none; stroke: var(--water); stroke-width: 4; stroke-linecap: round; }
.lane { fill: none; stroke: var(--lane); stroke-width: 6; }
.route-halo { fill: none; stroke: #fff; stroke-width: 9; stroke-linejoin: round; opacity: .85; }
.route { fill: none; stroke: var(--green); stroke-width: 4.5; stroke-linejoin: round; }
.hill { font: 650 11px Inter, sans-serif; fill: #4c6a3f; text-anchor: middle; }
.hill.sm { font-weight: 550; font-size: 10px; }
.pin circle { fill: var(--green); stroke: #fff; stroke-width: 2.5; }
.pin text { font: 750 12.5px Inter, sans-serif; fill: #fff; text-anchor: middle; }
.park rect { fill: var(--blue); }
.park text { font: 800 13px Inter, sans-serif; fill: #fff; text-anchor: middle; }
.me circle { fill: var(--blue); stroke: #fff; stroke-width: 2.5; }
.me .halo { fill: var(--blue); opacity: .18; stroke: none; }
.mini { display: block; width: 100%; height: 100%; }
.mini .route { stroke-width: 7; }
.mini .stream { stroke-width: 7; }
.mini .contour { stroke-width: 2; }

/* Map screen: the map above, the walk's sheet below. */
.mapwrap { position: relative; height: 190px; flex: none; }
.sheethead { display: flex; align-items: center; gap: 10px; }
.sheethead .t { flex: 1; min-width: 0; }
.fabmap { position: absolute; inset-inline-end: 12px; inset-block-start: 12px; height: 38px; padding: 0 14px 0 11px; border-radius: 19px; box-shadow: 0 2px 6px rgba(20,40,30,.25); }
.scale { position: absolute; inset-inline-start: 12px; inset-block-end: 24px; padding: 3px 7px 4px; border-radius: 6px; background: rgba(255,255,255,.9); font-size: 11.5px; font-weight: 650; }
.scale i { display: block; width: 56px; height: 4px; margin-top: 2px; border: 1.5px solid var(--ink); border-top: 0; }
.sheet { position: relative; margin-top: -14px; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; background: var(--panel); border-radius: 18px 18px 0 0; box-shadow: 0 -1px 0 var(--line); padding: 8px 16px 12px; }
.grab { align-self: center; width: 38px; height: 5px; border-radius: 3px; background: var(--line-2); margin-bottom: 8px; }
.sheet h2 { font-size: 21px; font-weight: 750; letter-spacing: -.015em; line-height: 1.2; }
.sheet .meta { margin-top: 2px; }
.rows { display: flex; flex-direction: column; margin: 6px 0 0; }
.row { display: flex; align-items: center; gap: 11px; padding: 7px 0; border-block-end: 1px solid var(--line); }
.row:last-child { border: 0; }
.num { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--green); color: #fff; font-size: 13px; font-weight: 750; flex: none; }
.row .t { flex: 1; min-width: 0; }
.row b { display: block; font-size: 15px; font-weight: 650; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row small { display: block; font-size: 14px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row > .i { color: var(--faint); width: 18px; height: 18px; }


/* Note screen. */
.photo { margin: 2px 16px 0; height: 150px; border-radius: 14px; background: center / cover no-repeat; flex: none; }
.note { padding: 14px 18px 0; display: flex; flex-direction: column; gap: 10px; }
.note .head { display: flex; align-items: center; gap: 10px; }
.note h2 { font-size: 22px; line-height: 1.2; font-weight: 750; letter-spacing: -.015em; }
.note p { font-size: 16px; line-height: 1.45; }
.chips { display: flex; gap: 6px; }
.chip { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 11px; border-radius: 14px; background: var(--green-soft); color: var(--green-ink); font-size: 13.5px; font-weight: 650; }
.chip .i { width: 15px; height: 15px; }
.facts { margin: 4px 16px 0; border-radius: 12px; background: var(--panel); border: 1px solid var(--line); }
.fact { display: flex; align-items: center; gap: 10px; padding: 10px 12px; font-size: 14px; }
.fact + .fact { border-block-start: 1px solid var(--line); }
.fact .i { color: var(--green); width: 19px; height: 19px; }
.fact span { color: var(--muted); }

/* Out walking, and a note being written. */
.walk { position: relative; flex: 1 1 auto; min-height: 0; }
.walk .map { position: absolute; inset: 0; }
.walk .hill { display: none; }
.walk .next { position: absolute; inset-inline: 12px; top: 8px; display: flex; align-items: center; gap: 11px; padding: 12px 14px; border-radius: 16px; background: var(--green); color: #fff; box-shadow: 0 6px 16px rgba(20,40,30,.28); }
.walk .next .i { width: 26px; height: 26px; }
.walk .next b { display: block; font-size: 17px; font-weight: 700; line-height: 1.2; }
.walk .next small { font-size: 14px; color: #dcefe3; }
.walk .dock { position: absolute; inset-inline: 12px; bottom: 12px; display: flex; flex-direction: column; gap: 10px; padding: 12px 14px 14px; border-radius: 18px; background: var(--panel); box-shadow: 0 6px 18px rgba(20,40,30,.22); }
.walk .gone { display: flex; align-items: baseline; gap: 6px; font-size: 15px; color: var(--muted); }
.walk .gone b { font-size: 26px; font-weight: 750; letter-spacing: -.02em; color: var(--ink); }
.draft { margin: 12px 16px 0; padding: 14px 14px 16px; min-height: 152px; border-radius: 14px; background: var(--panel); border: 1.5px solid var(--green); }
.draft h2 { font-size: 20px; line-height: 1.2; font-weight: 750; letter-spacing: -.015em; }
.draft p { margin-top: 8px; font-size: 16px; line-height: 1.45; }
.draft i { display: inline-block; width: 2px; height: 19px; margin-inline-start: 2px; vertical-align: -3px; background: var(--green); }
.shots { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 12px 16px 0; }
.shots span { height: 92px; border-radius: 12px; background: center / cover no-repeat; }
.shots .add { display: flex; align-items: center; justify-content: center; gap: 6px; border: 1.5px dashed var(--line-2); color: var(--green); font-weight: 650; }
.chip.off { background: none; box-shadow: inset 0 0 0 1px var(--line-2); color: var(--muted); }

/* Lists of walks and areas. */
.search { display: flex; align-items: center; gap: 8px; height: 38px; margin: 0 16px 6px; padding: 0 11px; border-radius: 10px; background: #e9ebe6; color: var(--faint); font-size: 15px; }
.search .i { width: 18px; height: 18px; }
.list { display: flex; flex-direction: column; margin: 0 16px; border-radius: 14px; background: var(--panel); border: 1px solid var(--line); overflow: hidden; }
.item { display: flex; align-items: center; gap: 11px; padding: 8px 11px; }
.item + .item { border-block-start: 1px solid var(--line); }
.thumb { width: 46px; height: 46px; border-radius: 10px; overflow: hidden; flex: none; box-shadow: inset 0 0 0 1px rgba(0,0,0,.06); }
.item .t { flex: 1; min-width: 0; }
.item b { display: block; font-size: 15.5px; font-weight: 650; line-height: 1.25; }
.item small { display: block; font-size: 14px; color: var(--muted); margin-top: 1px; }
.item .date { font-size: 13px; color: var(--faint); align-self: flex-start; margin-top: 4px; white-space: nowrap; }
.item .ok { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--green); color: #fff; }
.item .ok .i { width: 15px; height: 15px; stroke-width: 2.8; }
.store { margin: 4px 16px 0; display: flex; flex-direction: column; gap: 7px; }
.store .bar { height: 8px; border-radius: 4px; background: #e2e6df; overflow: hidden; }
.store .bar i { display: block; height: 100%; width: 34%; background: var(--green); }
.store .meta { display: flex; justify-content: space-between; }
.toggle { display: flex; align-items: center; gap: 10px; margin: 12px 16px 0; padding: 11px 12px; border-radius: 12px; background: var(--panel); border: 1px solid var(--line); font-size: 14.5px; font-weight: 600; }
.toggle .t { flex: 1; }
.toggle small { display: block; font-size: 12.5px; font-weight: 500; color: var(--muted); }
.sw { width: 44px; height: 26px; border-radius: 13px; background: var(--green); position: relative; flex: none; }
.sw::after { content: ''; position: absolute; inset-block-start: 3px; inset-inline-end: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; }
.fab { margin: auto 16px 12px; }

/* Share screen. */
.card { display: flex; gap: 12px; align-items: center; margin: 4px 16px 0; padding: 8px 10px; border-radius: 14px; background: var(--panel); border: 1px solid var(--line); }
.card .thumb { width: 44px; height: 44px; }
.card b { display: block; font-size: 17px; font-weight: 700; }
.opts { margin: 0 16px; display: flex; flex-direction: column; border-radius: 14px; background: var(--panel); border: 1px solid var(--line); overflow: hidden; }
.opt { display: flex; align-items: center; gap: 11px; padding: 6px 12px; }
.opt + .opt { border-block-start: 1px solid var(--line); }
.opt > .i { color: var(--green); }
.opt .t { flex: 1; }
.opt b { display: block; font-size: 15px; font-weight: 650; }
.opt small { display: block; font-size: 14px; color: var(--muted); }
.radio { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line-2); flex: none; }
.radio.on { border: 7px solid var(--green); }
.linkbox { margin: 10px 16px 0; padding: 11px 12px; border-radius: 14px; background: var(--panel); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 9px; }
.linkbox .top { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 650; }
.linkbox .top .t { flex: 1; }
.url { display: flex; align-items: center; gap: 8px; }
.url code { flex: 1; min-width: 0; height: 34px; display: flex; align-items: center; padding: 0 10px; border-radius: 9px; background: var(--ground); border: 1px solid var(--line); font: 500 13.5px Inter, sans-serif; white-space: nowrap; overflow: hidden; }
.pdfgo { height: 40px; }
.btn.icon { width: 38px; padding: 0; }
.hint { font-size: 13.5px; color: var(--muted); line-height: 1.35; }
`;

// ---------------------------------------------------------------------------------------------------------------
// The pieces every screen shares.

const status = () => `<div class="status"><span>9:41</span><span class="sys"><span class="bars"><i style="height:4px"></i><i style="height:6px"></i><i style="height:8px"></i><i style="height:10px"></i></span>${icon('wifi', 'wifi')}<span class="batt"><b></b></span></span></div>`;
const tabs = (on: 'walks' | 'map' | 'offline') => `<nav class="tabs">${([['walks', 'Walks'], ['map', 'Map'], ['offline', 'Offline']] as const).map(([k, l]) => `<span class="${k === on ? 'on' : ''}">${icon(k)}${l}</span>`).join('')}</nav>`;
const screen = (tab: 'walks' | 'map' | 'offline', inner: string) => `<div class="app">${status()}<div class="body">${inner}</div>${tabs(tab)}</div>`;
const nav = (back: string, end = '', title = '') => `<header class="nav"><span class="back">${icon('back')}${back}</span>${title ? `<b class="title">${title}</b>` : ''}<span class="grow"></span>${end}</header>`;

// ---------------------------------------------------------------------------------------------------------------
// The screens.

/** The walk on the map: the loop with its three numbered notes, and the sheet listing them. */
const mapScreen = () => screen('map', `${nav('Walks', `<span class="act">${icon('share')}</span><span class="act">${icon('more')}</span>`)}
  <div class="mapwrap">${bigMap()}<span class="scale">500 m<i></i></span></div>
  <section class="sheet"><span class="grab"></span><div class="sheethead"><span class="t"><h2>${WALK.name}</h2><p class="meta">${WALK.km} with ${NOTES.length} notes</p></span><span class="btn sm">${icon('plus')}Note</span></div>
    <div class="rows">${NOTES.map((x) => `<div class="row"><span class="num">${x.n}</span><span class="t"><b>${x.title}</b><small>${x.where}</small></span>${icon('chev')}</div>`).join('')}</div></section>`);

/** One note: its photo, words, tags and where on the walk it was written. */
const noteScreen = () => {
  const x = NOTES[0];
  return screen('map', `${nav(WALK.name, '<span class="txt">Edit</span>')}
  <div class="photo" style="background-image:url(${photo()})"></div>
  <div class="note"><div class="head"><span class="num">${x.n}</span><h2>${x.title}</h2></div><p>${x.text}</p>
    <div class="chips">${x.tags.map((t) => `<span class="chip">${icon('tag')}${t}</span>`).join('')}</div></div>
  <div class="facts" style="margin-top:14px"><div class="fact">${icon('pin')}<b>${x.where}</b></div><div class="fact">${icon('clock')}<b>${WALK.date} at ${x.at}</b></div></div>`);
};

/** Out walking: the map the whole screen's height, how far to the next note, and the two things a walker reaches for. */
const walkingScreen = () => screen('map', `<div class="walk">${bigMap('146 56 142 212', ROUTE[6])}
    <div class="next">${icon('drop')}<span class="t"><b>${NOTES[2].title}</b><small>Your note 3, in 180 m</small></span></div>
    <div class="dock"><div class="gone"><b>2.1 km</b><span>of ${WALK.km}</span></div><span class="btn">${icon('plus')}Pin a note here</span></div></div>`);

/** Writing a note where you stand: the place already set, the photo taken, the words going in. */
const newNoteScreen = () => {
  const x = NOTES[0];
  return screen('map', `${nav('Map', '<span class="txt">Save</span>', 'New note')}
  <div class="facts" style="margin-top:2px"><div class="fact">${icon('pin')}<b>${x.where}</b></div></div>
  <div class="draft"><h2>${x.title}</h2><p>Smells strongly from the path. Pick only<i></i></p></div>
  <div class="shots"><span style="background-image:url(${photo()})"></span><span class="add">${icon('plus')}Photo</span></div>
  <p class="section">Tags</p>
  <div class="chips" style="padding:0 18px">${x.tags.map((t) => `<span class="chip">${icon('check')}${t}</span>`).join('')}<span class="chip off">Path</span></div>`);
};

/** The walks list: each walk with its route, distance, notes and date. */
const walksScreen = () => screen('walks', `<div class="big"><h1>Walks</h1></div>
  <div class="search">${icon('search')}Search walks and notes</div>
  <p class="section">Recent</p>
  <div class="list">${WALKS.map((w) => `<div class="item"><span class="thumb">${miniMap(w.seed)}</span><span class="t"><b>${w.name}</b><small>${w.km} with ${w.notes} notes</small></span><span class="date">${w.date.replace(/^\w+ /, '')}</span></div>`).join('')}</div>
  <span class="btn fab">${icon('plus')}Start a walk</span>`);

/** Offline maps: the areas on this phone, one still to save, and the Wi-Fi setting. */
const offlineScreen = () => screen('offline', `<div class="big"><h1>Offline maps</h1><p>Saved areas open without a signal.</p></div>
  <p class="section">On this phone</p>
  <div class="list">${AREAS.saved.map((a) => `<div class="item"><span class="thumb">${miniMap(a.seed, false)}</span><span class="t"><b>${a.name}</b><small>${a.size}, ${a.when.replace('Saved', 'saved')}</small></span><span class="ok">${icon('check')}</span></div>`).join('')}</div>
  <p class="section">Not saved yet</p>
  <div class="list">${AREAS.toSave.map((a) => `<div class="item"><span class="thumb">${miniMap(a.seed, false)}</span><span class="t"><b>${a.name}</b><small>${a.size}</small></span><span class="btn sm">Save</span></div>`).join('')}</div>
  <div class="toggle">${icon('wifi')}<span class="t">Save over Wi-Fi only</span><span class="sw"></span></div>`);

/** Sharing a walk: a link, a PDF or a route file. With a link chosen, the link while sharing is on; with the PDF
 * chosen (what release 1.1.0 added), what goes into it and the button that makes it. */
const SHARE_AS = [
  { k: 'link', icon: 'link', label: 'Link', hint: 'Anyone with it can view' },
  { k: 'pdf', icon: 'file', label: 'PDF', hint: 'The map and every note' },
  { k: 'gpx', icon: 'route', label: 'Route file', hint: 'GPX, for other map apps' }
];
const shareScreen = (as: 'link' | 'pdf') => () => screen('walks', `${nav('Back', '', 'Share walk')}
  <div class="card"><span class="thumb">${miniMap(0)}</span><span><b>${WALK.name}</b><span class="meta">${WALK.km} with ${NOTES.length} notes</span></span></div>
  <p class="section">Share as</p>
  <div class="opts">${SHARE_AS.map((o) => `<div class="opt">${icon(o.icon)}<span class="t"><b>${o.label}</b><small>${o.hint}</small></span><span class="radio ${o.k === as ? 'on' : ''}"></span></div>`).join('')}</div>
  ${as === 'link'
    ? `<div class="linkbox"><div class="top"><span class="t">Sharing is on</span><span class="sw"></span></div><div class="url"><code>${LINK}</code><span class="btn sm icon" aria-label="Copy">${icon('copy')}</span></div><p class="hint">Turn sharing off to stop the link.</p></div>`
    : `<div class="linkbox"><div class="top"><span class="t">In the PDF</span></div><p class="hint">The map and every note, 3 pages.</p><span class="btn pdfgo">${icon('share')}Export PDF</span></div>`}`);

/** Each picture: its CSS canvas (9:16) and the size it is saved at. */
const SCREENS: Record<string, () => string> = {
  'trailnote-map': mapScreen,
  'trailnote-note': noteScreen,
  'trailnote-walking': walkingScreen,
  'trailnote-new': newNoteScreen,
  'trailnote-walks': walksScreen,
  'trailnote-offline': offlineScreen,
  'trailnote-share': shareScreen('link'),
  'trailnote-pdf': shareScreen('pdf')
};
const SIZE = { width: 306, height: 544, out: [1152, 2048] as const };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const outAt = args.indexOf('--out');
  const outDir = outAt >= 0 ? args.splice(outAt, 2)[1] : here('..').replace(/\/$/, '');
  const only = args;
  const browser = await chromium.launch();
  try {
    for (const [id, draw] of Object.entries(SCREENS)) {
      if (only.length && !only.some((o) => id.endsWith(o))) continue;
      const page = await browser.newPage({ viewport: { width: SIZE.width, height: SIZE.height }, deviceScaleFactor: SIZE.out[0] / SIZE.width });
      await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${draw()}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot({ type: 'png' });
      await page.close();
      await sharp(png).resize(SIZE.out[0], SIZE.out[1]).jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(`${outDir}/${id}.jpg`);
      console.log(`${outDir}/${id}.jpg`);
    }
  } finally {
    await browser.close();
  }
}
