/**
 * Taskline's sample screens: one invented project app, drawn here as HTML and CSS from one set of sample data and
 * photographed into `../taskline-*.jpg`. Every screen shows the same workspace (the same project, team, tasks and
 * dates), so the pictures read as one product wherever the kit, layouts and fixtures place them.
 *
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/render.ts            all of them
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/render.ts timeline   those whose ID ends so
 *   ... --out <dir>                                                                  somewhere else, to compare
 *
 * Each is drawn to be read where the theme shows it. The hero is the whole board, the width of the page, with one task
 * crossing it (1280 × 480 CSS pixels, with a narrower crop of its own for phones); the two workflows on one scale
 * are 864 × 486; the four workspace views fill a feature row or a tab (800 × 500);
 * the four focused views, one example each, fill a Features card and its entry page (420 × 280, 3:2); and
 * the four tab views, compact, fill the Features tabs (600 × 375), which a phone shows at 135% of its panel. Phones crop a
 * picture to 4:5 from its top left, so the left half of each wide view holds the part its copy talks about. There is
 * no window chrome: the theme's own frame is the window.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const font = (pkg: string, file: string) => readFileSync(here(`../../../../node_modules/@fontsource-variable/${pkg}/files/${file}`)).toString('base64');

// ---------------------------------------------------------------------------------------------------------------
// The sample data: one project in the week of 9 December, a team of five. Nothing here is a real person or product.

type Person = { id: string; name: string; initials: string; tint: string; ink: string };
const PEOPLE: Record<string, Person> = {
  maya: { id: 'maya', name: 'Maya Chen', initials: 'MC', tint: '#dbe5fb', ink: '#1d3c8f' },
  jonah: { id: 'jonah', name: 'Jonah Reed', initials: 'JR', tint: '#d8efe7', ink: '#0f5a46' },
  priya: { id: 'priya', name: 'Priya Nair', initials: 'PN', tint: '#f8e6cf', ink: '#7c4a0e' },
  tom: { id: 'tom', name: 'Tom Becker', initials: 'TB', tint: '#e5e9ef', ink: '#334155' },
  lena: { id: 'lena', name: 'Lena Ortiz', initials: 'LO', tint: '#f9dfe2', ink: '#8f1d33' }
};

type Stage = 'backlog' | 'week' | 'review' | 'done';
type Task = { title: string; tag: string; owner?: string; due?: string; stage: Stage; blockedBy?: string };
const TASKS: Task[] = [
  { title: 'Write FAQ answers', tag: 'Copy', stage: 'backlog' },
  { title: 'Plan launch email', tag: 'Copy', stage: 'backlog' },
  { title: 'Redirect old blog links', tag: 'Build', stage: 'backlog' },
  { title: 'Compress hero images', tag: 'Build', stage: 'backlog' },
  { title: 'Draft homepage copy', tag: 'Copy', owner: 'maya', due: 'Thu 12', stage: 'week' },
  { title: 'Build pricing page', tag: 'Build', owner: 'tom', due: 'Mon 16', stage: 'week' },
  { title: 'Set up analytics', tag: 'Build', owner: 'jonah', due: 'Fri 13', stage: 'week', blockedBy: 'Maya' },
  { title: 'Update footer links', tag: 'Build', owner: 'tom', due: 'Fri 13', stage: 'week' },
  { title: 'Homepage hero design', tag: 'Design', owner: 'lena', due: 'Thu 12', stage: 'review' },
  { title: 'Pricing page copy', tag: 'Copy', owner: 'priya', due: 'Tue 10', stage: 'review' },
  { title: 'Set up staging site', tag: 'Build', owner: 'jonah', due: 'Mon 2', stage: 'done' },
  { title: 'Site map agreed', tag: 'Plan', owner: 'maya', due: 'Tue 3', stage: 'done' },
  { title: 'Content audit', tag: 'Plan', owner: 'priya', due: 'Thu 5', stage: 'done' },
  { title: 'Choose type and colours', tag: 'Design', owner: 'lena', due: 'Fri 6', stage: 'done' }
];
const STAGES: { id: Stage; name: string }[] = [
  { id: 'backlog', name: 'Backlog' },
  { id: 'week', name: 'This week' },
  { id: 'review', name: 'In review' },
  { id: 'done', name: 'Done' }
];

// ---------------------------------------------------------------------------------------------------------------
// Icons: one stroke weight, drawn on a 24-unit grid.

const ICONS: Record<string, string> = {
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5v-5.5H9V20H4z"/>',
  board: '<rect x="3.5" y="4.5" width="5" height="15" rx="1"/><rect x="10.5" y="4.5" width="5" height="10" rx="1"/><rect x="17.5" y="4.5" width="3" height="12" rx="1"/>',
  timeline: '<path d="M4 6.5h9M8 12h11M6 17.5h7"/>',
  review: '<path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20"/><path d="M4 13.5 6.5 5h11l2.5 8.5V19H4z"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.6-3 3-5 6-5s5.4 2 6 5"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c1.7.7 2.9 2.4 3.3 4.7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  check: '<path d="m6 12.5 4 4 8-9"/>',
  clip: '<path d="m19.5 11.5-7.4 7.4a4.6 4.6 0 0 1-6.5-6.5l7.6-7.6a3 3 0 0 1 4.3 4.3l-7.5 7.5a1.5 1.5 0 0 1-2.1-2.1l6.8-6.8"/>',
  file: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/>',
  wait: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  arrow: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>'
};
const icon = (name: string, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const avatar = (id: string, size = '') => {
  const p = PEOPLE[id];
  return `<span class="av ${size}" style="--tint:${p.tint};--ink:${p.ink}">${p.initials}</span>`;
};

// ---------------------------------------------------------------------------------------------------------------
// The app's look: the same surfaces, lines, type and status colours in every screen.

const CSS = `
@font-face { font-family: Inter; src: url(data:font/woff2;base64,${font('inter', 'inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Mono; src: url(data:font/woff2;base64,${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 800; }
:root {
  --ink: #122033; --muted: #52647b; --faint: #5f6f85; --line: #e2e8f1; --line-2: #d5ddea;
  --ground: #f6f8fc; --panel: #ffffff; --accent: #1944c7; --accent-soft: #e4ecff;
  --week: #1944c7; --review: #8f5208; --review-soft: #fcf1df; --done: #17704a; --done-soft: #e2f3ea;
  --block: #b4410f; --block-soft: #fcebe3; --backlog: #8b98aa;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; }
body { font: 500 14px/1.4 Inter, sans-serif; color: var(--ink); background: var(--panel); font-feature-settings: 'cv11', 'ss01'; -webkit-font-smoothing: antialiased; overflow: hidden; }
.i { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.num { white-space: nowrap; font-family: Mono, monospace; font-size: .92em; letter-spacing: -.01em; }
.av { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--tint); color: var(--ink); font-size: 10.5px; font-weight: 650; letter-spacing: .01em; flex: none; }
.av.lg { width: 32px; height: 32px; font-size: 12px; }
.av.sm { width: 24px; height: 24px; font-size: 9.5px; }
.stack { display: flex; }
.stack .av { box-shadow: 0 0 0 2px var(--panel); margin-inline-start: -3px; }
.stack .av:first-child { margin: 0; }
.dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.pill { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.pill.review { background: var(--review-soft); color: var(--review); }
.pill.done { background: var(--done-soft); color: var(--done); }
.pill.week { background: var(--accent-soft); color: var(--accent); }
.pill.block { background: var(--block-soft); color: var(--block); }
.btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border-radius: 8px; font-size: 13.5px; font-weight: 600; white-space: nowrap; border: 1px solid var(--line-2); background: var(--panel); color: var(--ink); }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn .i { width: 16px; height: 16px; }
.pill .i { width: 14px; height: 14px; }

/* The app: a top bar for the project, and the view below. The theme's frame is the window, so there is no chrome. */
.mark { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; background: var(--ink); color: #fff; flex: none; }
.mark .i { width: 18px; height: 18px; stroke-width: 2.4; }
.main { display: flex; flex-direction: column; min-width: 0; }
.top { display: flex; align-items: center; gap: 14px; height: 64px; padding: 0 24px; border-block-end: 1px solid var(--line); flex: none; }
.crumb { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.crumb small { font: 500 11.5px/1.2 Mono, monospace; color: var(--faint); letter-spacing: .02em; }
.crumb b { font-size: 18px; font-weight: 650; letter-spacing: -.015em; line-height: 1.2; }
.views { display: flex; padding: 3px; gap: 2px; border-radius: 9px; background: var(--ground); border: 1px solid var(--line); }
.views span { display: flex; align-items: center; gap: 6px; height: 28px; padding: 0 11px; border-radius: 6px; font-size: 13px; font-weight: 600; color: var(--muted); }
.views span.on { background: var(--panel); color: var(--ink); box-shadow: 0 1px 2px rgb(18 32 51 / .08), 0 0 0 1px var(--line-2); }
.views .i { width: 15px; height: 15px; }
.grow { flex: 1; }

/* Two plans on one scale */
.plans { position: relative; height: 100%; padding-top: 44px; display: grid; grid-template-rows: 1fr 1fr; gap: 14px; background: var(--panel); }
.rules { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(4, 1fr); }
.rules span { padding: 13px 16px; font: 500 13px/1.2 Mono, monospace; color: var(--muted); border-inline-start: 1px solid var(--line-2); }
.rules span:first-child { border: 0; }
.plan { position: relative; display: flex; }
.run { position: relative; width: calc(25% * var(--weeks)); padding: 22px 24px; border-radius: 0 16px 16px 0; display: flex; flex-direction: column; overflow: hidden; }
.plan.long .run { border-radius: 16px 0 0 0; }
.run b { font-size: 60px; font-weight: 680; letter-spacing: -.045em; line-height: 1; white-space: nowrap; }
.run small { margin-top: 8px; font-size: 19px; font-weight: 550; letter-spacing: -.01em; }
.plan.short .run { background: #c7d7ff; color: var(--ink); }
.plan.long .run { background: #0b1733; color: #fff; }
.parts { position: absolute; inset: auto 0 0 0; display: grid; grid-template-columns: repeat(var(--weeks), 1fr); }
.parts span { padding: 13px 16px 15px 24px; font-size: 15px; font-weight: 600; border-inline-start: 1px solid rgb(255 255 255 / .22); border-block-start: 1px solid rgb(255 255 255 / .22); white-space: nowrap; }
.plan.short .parts span { border-color: rgb(18 32 51 / .18); }
.parts span:first-child { border-inline-start: 0; }
.plan.long .parts span:last-child { background: #c9f0dc; color: #0d3a26; }
.plans.small { padding-top: 36px; gap: 10px; }
.small .rules span { padding: 10px 12px; }
.small .run { padding: 16px; }
.small .run b { font-size: 28px; }
.small .run small { font-size: 15px; margin-top: 5px; }
.small .parts span { height: 34px; padding: 0; }

/* Board */
.board { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 16px 18px 0; flex: 1; min-height: 0; background: var(--ground); }
.col { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.col h3 { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 4px; font-size: 13.5px; font-weight: 650; }
.col h3 .n { margin-inline-start: auto; font: 600 12px Mono, monospace; color: var(--faint); }
.card { display: flex; flex-direction: column; gap: 9px; padding: 12px 12px 11px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); box-shadow: 0 1px 2px rgb(18 32 51 / .05); }
.card .t { font-size: 14.5px; font-weight: 600; line-height: 1.3; letter-spacing: -.005em; }
.card .meta { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); }
.card .meta .i { width: 15px; height: 15px; }
.card .meta .av { margin-inline-start: auto; }
.tag { font-size: 12px; font-weight: 600; color: var(--muted); padding: 2px 7px; border-radius: 5px; background: var(--ground); border: 1px solid var(--line); }
.card.empty .meta { color: var(--faint); }
.card.blocked { border-color: #f1cdbd; }
.card.done .t { color: var(--muted); }
.add { display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 8px; font-size: 13px; font-weight: 600; color: var(--faint); }
.add .i { width: 15px; height: 15px; }

/* The hero: the whole board, edge to edge, and the one task on its way across it: the empty place it left, where it has
   been, and the card itself. */
.wide { position: relative; display: grid; grid-template-columns: repeat(4, 320px); height: 100%; background: #fff; }
.wide section { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 22px 18px 0; }
.wide section:first-child { padding-inline-start: 45px; }
.wide section:last-child { padding-inline-end: 45px; }
.wide h3 { display: flex; align-items: baseline; justify-content: space-between; height: 36px; padding-inline: 2px; font-size: 24px; font-weight: 680; letter-spacing: -.035em; line-height: 1.2; }
.wide h3 small { font: 500 15px/1 Mono, monospace; color: var(--muted); letter-spacing: 0; }
.wide .later { background: #fff; }
.wide .from { background: #eef3fd; }
.wide .to { background: #d6e2ff; color: #12339a; }
.wide .to h3 small { color: #12339a; }
.wide .end { background: #e3f4ec; color: #0f5a46; }
.wide .end h3 small { color: #0f5a46; }
.wide .gap, .wide .room { height: 98px; flex: none; border-radius: 12px; }
.wide .gap { border: 2.5px dashed #8fa5d6; }
.wide .room { height: 128px; }
.wide .rest { display: flex; flex-direction: column; justify-content: space-between; height: 98px; flex: none; padding: 13px 15px 12px; border-radius: 12px; background: #fff; color: var(--ink); box-shadow: 0 0 0 1px rgb(18 32 51 / .08), 0 1px 2px rgb(18 32 51 / .08); }
.wide .rest b { font-size: 19px; font-weight: 640; letter-spacing: -.028em; line-height: 1.18; }
.wide .rest > span { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 550; color: var(--muted); white-space: nowrap; }
.wide .rest > span .av { margin-inline-start: auto; }
.wide .rest.wait > span { color: var(--block); }
.wide .rest.ok > span { color: var(--done); }
.wide .av { width: 28px; height: 28px; font-size: 11.5px; }
.wide .was { position: absolute; display: block; width: 284px; height: 98px; padding: 0; border: 0; border-radius: 12px; background: var(--accent); }
.wide .task { position: absolute; left: 640px; top: 80px; width: 284px; height: 104px; padding: 14px 16px 13px; display: flex; flex-direction: column; justify-content: space-between; border-radius: 13px; background: var(--accent); color: #fff; transform: rotate(-3deg); box-shadow: 0 18px 24px -10px rgb(18 51 154 / .5), 0 3px 8px rgb(18 51 154 / .22); }
.wide .task b { font-size: 24px; font-weight: 680; letter-spacing: -.04em; line-height: 1.1; white-space: nowrap; }
.wide .by { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; letter-spacing: -.015em; }
.wide .by em { margin-inline-start: auto; font-style: normal; color: #dfe8ff; }
.wide .hand { position: absolute; right: -14px; bottom: -24px; width: 40px; height: 40px; fill: var(--ink); stroke: #fff; stroke-width: 1.5; stroke-linejoin: round; }
/* A phone looks at the middle of the same board: the next columns show at both edges. */
.glance { height: 100%; overflow: hidden; }
.glance .wide { grid-template-columns: repeat(4, 172px); width: 688px; margin-inline-start: -149px; }
.glance .wide section { gap: 8px; padding: 14px 8px 0; }
.glance .wide h3 { height: 27px; font-size: 18px; white-space: nowrap; }
.glance .wide h3 small { font-size: 13px; }
.glance .wide .gap { height: 92px; }
.glance .wide .room { height: 116px; }
.glance .wide .rest { height: 92px; padding: 10px 11px; }
.glance .wide .rest b { font-size: 15.5px; }
.glance .wide .rest > span { font-size: 13px; gap: 4px; }
.glance .wide .av { width: 24px; height: 24px; font-size: 10px; }
.glance .wide .was { width: 156px; height: 92px; }
.glance .wide .task { left: 322px; top: 58px; width: 178px; height: 98px; padding: 11px 13px; }
.glance .wide .task b { font-size: 19.5px; white-space: normal; line-height: 1.08; }
.glance .wide .by { font-size: 13px; }
.glance .wide .hand { width: 34px; height: 34px; right: -10px; bottom: -20px; }

/* The hero's board: three lanes, each on its own ground. */
.top.hero { height: 58px; gap: 16px; padding: 0 20px; }
.top.hero .views { margin-inline-start: 12px; }
.lanes { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; flex: 1; padding: 14px; }
.lane { display: flex; flex-direction: column; gap: 10px; padding: 0 10px 10px; border-radius: 12px; }
.lane h3 { display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 4px; font-size: 17px; font-weight: 650; letter-spacing: -.015em; }
.lane h3 i { font: 600 14px Mono, monospace; }
.lane.week { background: #dce6ff; color: #12339a; }
.lane.review { background: #eceff6; color: #33415f; }
.lane.done { background: #d3f3e6; color: #0d5a40; }
.bc { display: flex; flex-direction: column; justify-content: space-between; height: 97px; padding: 12px 14px 10px; border-radius: 10px; background: #fff; color: var(--ink); box-shadow: 0 1px 2px rgb(18 32 80 / .1); }
.bc b { font-size: 18px; font-weight: 650; letter-spacing: -.02em; line-height: 1.2; }
.bm { display: flex; align-items: center; justify-content: space-between; }
.st { display: inline-flex; align-items: center; gap: 5px; font-size: 14.5px; font-weight: 600; color: var(--muted); }
.st.rev { color: var(--review); } .st.wait { color: var(--block); } .st.ok { color: var(--done); }
.bc.on { background: var(--accent); color: #fff; box-shadow: 0 10px 24px -8px rgb(18 51 154 / .6); }
.bc.on .st { color: #dfe8ff; }
.bc.on, .lane .bc:first-of-type { height: 118px; }
.who { display: flex; align-items: center; gap: 9px; height: 40px; padding: 0 10px 0 7px; border-radius: 8px; background: #fff; color: var(--ink); font-size: 15.5px; font-weight: 600; }
.who .i { margin-inline-start: auto; }

/* The phone's board and timeline. */
.top.hero.slim { height: 54px; padding: 0 16px; gap: 12px; }
.box2.tight { padding-block: 8px; }
.box2.tight .slip { padding-block: 6px; }
.one.tall { gap: 12px; padding: 16px; }
.one.tall .ttl { font-size: 21px; letter-spacing: -.02em; }
.one.tall .reply { width: auto; }
.one.tall .acts { display: flex; gap: 8px; margin-top: auto; }
.one.tall .btn { padding: 0 11px; white-space: nowrap; }
.imp { display: flex; flex-direction: column; height: 100%; padding: 18px; background: #fff; }
.imp .csv { flex: none; border: 1px solid var(--line-2); border-radius: 10px; overflow: hidden; }
.imp .r { display: grid; grid-template-columns: 1.9fr .7fr .8fr .95fr; align-items: center; height: 33px; padding: 0 12px; border-top: 1px solid var(--line); font-size: 14.5px; color: var(--muted); white-space: nowrap; }
.imp .r.h { border: 0; font: 600 13px Mono, monospace; background: var(--ground); }
.imp .r.on { background: #dce6ff; color: #12339a; font-weight: 650; }
.imp .step { height: 38px; padding-inline-start: 12px; font-size: 14.5px; }
.imp .bc.on { height: auto; flex: 1; padding: 12px 14px; }
.imp .bc.on b { font-size: 21px; }
.imp .bc.on .st { font-size: 15px; }
.move { position: relative; display: flex; flex-direction: column; gap: 0; flex: 1; padding: 12px; }
.move .lane { padding-bottom: 12px; }
.was { display: flex; align-items: center; height: 50px; padding: 0 14px; border-radius: 10px; border: 1.5px dashed #7d95d8; color: #3c56a8; font-size: 16px; font-weight: 600; }
.step { display: flex; align-items: center; gap: 8px; height: 40px; padding-inline-start: 14px; font-size: 14px; font-weight: 600; color: var(--muted); }
.move .lane .bc.on { height: 148px; padding: 14px; }
.move .bc.on b { font-size: 21px; }
.move .bc.on .st { font-size: 16px; }
.pname { position: absolute; z-index: 1; padding-inline-end: 6px; background: var(--panel); font-size: 14.5px; font-weight: 600; line-height: 20px; white-space: nowrap; color: var(--ink); }

/* The task alone, and one open request: each large enough to read in a half-width picture. */
.split.tight { grid-template-columns: 400px 1fr; }
.split.tight .list { border-inline: 1px solid var(--line); }
.split.tight .row { height: 52px; padding: 0 14px; font-size: 14.5px; line-height: 1.15; letter-spacing: -.01em; }
.split.tight .panel { gap: 15px; padding: 20px 24px; }
.split.tight .fields, .split.tight .checks, .split.tight .comment { font-size: 16px; }
.split.tight .sec { font-size: 13px; }
.split.tight .comment p { max-width: 250px; }
.one { display: flex; flex-direction: column; gap: 12px; flex: 1; padding: 14px 20px; background: var(--panel); }
.one .by { display: flex; align-items: center; gap: 10px; font-size: 16px; }
.one .by .when { margin-inline-start: auto; font-size: 14px; color: var(--muted); }
.one .pill { font-size: 13.5px; }
.one .preview { flex: none; height: 104px; gap: 8px; padding: 16px; }
.one .preview i { height: 9px; }
.one .preview .blk { width: 62px; height: 20px; border-radius: 5px; }
.one .preview small { font-size: 13px; right: 14px; top: 12px; }
.one .reply { width: 248px; font-size: 16px; padding: 10px 13px; }
.one .btn { height: 40px; padding: 0 12px; font-size: 14.5px; }

/* Timeline */
.tl { position: relative; flex: 1; background: var(--panel); }
.tl .weeks { position: relative; height: 44px; border-block-end: 1px solid var(--line); }
.tl .weeks span { position: absolute; top: 0; bottom: 0; padding: 13px 12px 0; font: 600 12px Mono, monospace; color: var(--muted); border-inline-start: 1px solid var(--line); white-space: nowrap; }
.tl .weeks span:first-child { border: 0; }
.tl .rule { position: absolute; top: 44px; bottom: 0; width: 1px; background: var(--line); }
.bar-label { position: absolute; display: flex; align-items: center; gap: 8px; height: 34px; font-size: 13.5px; font-weight: 600; white-space: nowrap; }
.bar { position: absolute; overflow: hidden; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 6px 0 11px; border-radius: 8px; font-size: 13.5px; font-weight: 600; white-space: nowrap; }
.bar { padding-inline-start: 5px; }
.bar.done { background: var(--done-soft); color: var(--done); }
.bar.week { background: var(--accent); color: #fff; }
.bar.review { background: var(--review-soft); color: var(--review); }
.bar.plan { background: var(--panel); color: var(--muted); border: 1.5px dashed var(--line-2); }
.ghost { position: absolute; height: 34px; border-radius: 8px; border: 1.5px dashed #6f84a6; }
.today { position: absolute; top: 44px; bottom: 0; width: 2px; background: var(--accent); }
.today b { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); padding: 3px 7px; border-radius: 5px; background: var(--accent); color: #fff; font: 600 11px Mono, monospace; white-space: nowrap; }
.link { position: absolute; fill: none; stroke: #7f93b5; stroke-width: 1.6; }
.note { position: absolute; white-space: nowrap; display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 10px; background: var(--ink); color: #fff; font-size: 13px; font-weight: 500; box-shadow: 0 8px 24px rgb(18 32 51 / .18); }
.note .i { width: 16px; height: 16px; color: #8fe3c5; }
.ms { position: absolute; font-size: 13.5px; font-weight: 650; line-height: 22px; }
.bar.cont { border-start-start-radius: 0; border-end-start-radius: 0; }
.bar.block { background: var(--block-soft); color: var(--block); box-shadow: inset 0 0 0 1.5px #e7a385; }
.tl .names { position: absolute; top: 44px; bottom: 0; left: 0; border-inline-end: 1px solid var(--line); }
.diamond { position: absolute; width: 16px; height: 16px; background: var(--ink); transform: rotate(45deg); border-radius: 3px; }

/* Task panel */
.split { display: grid; grid-template-columns: 1fr 400px; flex: 1; min-height: 0; }
.list { background: var(--ground); border-inline-end: 1px solid var(--line); padding: 10px 0; }
.list .row { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 16px; font-size: 14px; font-weight: 600; border-block-end: 1px solid var(--line); }
.list .row .d { margin-inline-start: auto; font-size: 12.5px; color: var(--muted); }
.list .row.on { background: var(--panel); box-shadow: inset 3px 0 0 var(--accent); }
.list .row.muted { color: var(--muted); }
.list .head { padding: 6px 16px 10px; font: 600 11.5px Mono, monospace; color: var(--faint); letter-spacing: .03em; text-transform: uppercase; }
.panel { display: flex; flex-direction: column; gap: 14px; padding: 18px 22px; background: var(--panel); min-width: 0; box-shadow: -8px 0 24px rgb(18 32 51 / .06); }
.panel h2 { font-size: 20px; font-weight: 650; letter-spacing: -.02em; line-height: 1.2; }
.fields { display: grid; grid-template-columns: 64px 1fr; gap: 8px 12px; align-items: center; font-size: 13.5px; }
.fields dt { color: var(--muted); font-weight: 500; }
.fields dd { display: flex; align-items: center; gap: 8px; font-weight: 600; }
.sec { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 650; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.sec .n { font-family: Mono, monospace; font-weight: 600; }
.checks { display: flex; flex-direction: column; gap: 7px; font-size: 13.5px; }
.checks div { display: flex; align-items: center; gap: 9px; }
.box { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 5px; border: 1.5px solid var(--line-2); flex: none; }
.box.on { background: var(--accent); border-color: var(--accent); color: #fff; }
.box .i { width: 13px; height: 13px; stroke-width: 2.6; }
.checks .on + span { color: var(--muted); text-decoration: line-through; text-decoration-color: #b6c1d0; }
.filerow { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 9px; font-size: 13.5px; font-weight: 600; }
.filerow small { margin-inline-start: auto; font-size: 12px; color: var(--muted); font-weight: 500; }
.comment { display: flex; gap: 10px; font-size: 13.5px; line-height: 1.4; }
.comment b { font-weight: 650; }
.comment small { color: var(--faint); font-weight: 500; font-size: 12px; margin-inline-start: 6px; }
.comment p { color: var(--ink); font-weight: 450; margin-block-start: 2px; }

/* Review queue */
.tabs { display: flex; gap: 22px; padding: 0 24px; border-block-end: 1px solid var(--line); flex: none; }
.tabs > span { display: flex; align-items: center; gap: 7px; height: 44px; font-size: 13.5px; font-weight: 600; color: var(--muted); }
.tabs > span.on { color: var(--ink); box-shadow: inset 0 -2px 0 var(--accent); }
.tabs .c { font: 600 11.5px Mono, monospace; padding: 2px 6px; border-radius: 5px; background: var(--ground); color: var(--muted); }
.tabs > span.on .c { background: var(--accent-soft); color: var(--accent); }
.queue { display: flex; flex-direction: column; gap: 8px; padding: 12px 24px; background: var(--ground); flex: 1; }
.item { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); }
.item.open { border-color: var(--line-2); box-shadow: 0 2px 6px rgb(18 32 51 / .06); }
.item .h { display: flex; align-items: center; gap: 10px; }
.item .h b { font-size: 15px; font-weight: 650; letter-spacing: -.005em; }
.item .by { display: flex; align-items: center; gap: 10px; margin-block-start: 4px; }
.item .by small { font-size: 12.5px; color: var(--muted); font-weight: 500; }
.item .h .when { margin-inline-start: auto; font-size: 12.5px; color: var(--muted); }
.item .from { display: flex; flex-direction: column; gap: 1px; }
.open-body { display: grid; grid-template-columns: 340px 1fr; gap: 18px; align-items: start; }
.open-body .left { display: flex; flex-direction: column; gap: 12px; }
.preview { position: relative; display: flex; flex-direction: column; gap: 6px; height: 96px; padding: 12px; border-radius: 8px; border: 1px solid var(--line); background: var(--ground); overflow: hidden; }
.preview i { display: block; height: 6px; border-radius: 3px; background: #c9d3e2; }
.preview span { display: flex; gap: 5px; margin-block-start: 4px; }
.preview .blk { width: 38px; height: 12px; border-radius: 3px; background: var(--accent); }
.preview .ghosty { background: none; border: 1px solid #b8c4d6; }
.preview .shot { position: absolute; right: -14px; bottom: -10px; width: 52%; height: 64%; border-radius: 6px; border: 1px solid var(--line-2); background: var(--panel); }
.preview small { position: absolute; right: 10px; top: 8px; font: 600 11px Mono, monospace; color: var(--muted); }
.reply { padding: 10px 12px; border-radius: 8px; border: 1px solid var(--line-2); font-size: 13.5px; font-weight: 450; line-height: 1.45; color: var(--ink); }
.acts { display: flex; gap: 8px; }

/* Weekly summary */
.wk { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 14px 24px; background: var(--ground); flex: 1; align-items: start; }
.colw { display: flex; flex-direction: column; gap: 12px; }
.i.ok { width: 16px; height: 16px; color: var(--done); stroke-width: 2.2; }
.box2 { display: flex; flex-direction: column; gap: 9px; padding: 12px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); }
.box2 h4 { font-size: 13.5px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.box2 h4 small { margin-inline-start: auto; font-size: 12px; font-weight: 500; color: var(--muted); }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.stat { display: flex; flex-direction: column; gap: 0; padding: 10px 14px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line); }
.stat small { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--muted); font-weight: 600; }
.stat b { font-size: 28px; font-weight: 650; letter-spacing: -.02em; font-variant-numeric: tabular-nums; line-height: 1.15; }
.proj { display: grid; grid-template-columns: 1fr auto; gap: 5px 12px; align-items: center; font-size: 13.5px; font-weight: 600; }
.proj .meter { grid-column: 1 / -1; display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: var(--ground); margin-block-end: 2px; }
.proj .meter i { display: block; height: 100%; }
.proj small { font-size: 12.5px; color: var(--muted); font-weight: 500; }
.slip { display: flex; align-items: center; gap: 10px; padding-block: 8px; border-block-start: 1px solid var(--line); font-size: 13.5px; font-weight: 600; }
.slip:first-of-type { border: 0; padding-block-start: 0; }
.fin .slip .av { margin-inline-start: auto; }
.slip.more { color: var(--muted); font-weight: 500; }
.wk.one { grid-template-columns: 1fr; padding: 14px 16px; }
.top.mini { height: 52px; padding: 0 16px; gap: 10px; }
.top.mini .mark { width: 28px; height: 28px; }
.top.mini .crumb b { font-size: 16px; }
.board.two { grid-template-columns: 1fr 1fr; padding: 12px 14px 0; }
.board.three { grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 10px 14px 0; }
.wk.tab { grid-template-columns: 416px 1fr; gap: 10px; padding: 12px 14px; }
.proj.stacked { grid-template-columns: 1fr; gap: 2px; }
.proj.stacked small { margin-block-end: 3px; }
.narrow { padding: 12px; gap: 8px; }
.stack-slip { display: flex; flex-direction: column; gap: 2px; padding-block-start: 8px; border-block-start: 1px solid var(--line); font-size: 13px; line-height: 1.3; }
.stack-slip:first-of-type { border: 0; padding-block-start: 0; }
.stack-slip small { font-size: 12px; color: var(--muted); font-weight: 500; }
.tl.focus .weeks { height: 40px; }
.tl.focus .names { top: 40px; }
.big .card .meta, .big .pill, .big .item .by small, .big .item .h .when { font-size: 13.5px; }
.big .tag { font-size: 13px; }
.untagged .tag { display: none; }
.big .col h3 .n, .big .tl .weeks span { font-size: 13px; }
.tl.focus .rule, .tl.focus .today { top: 40px; }
.row-name { position: absolute; left: 16px; display: flex; align-items: center; height: 34px; width: 124px; font-size: 13.5px; font-weight: 600; line-height: 1.15; }
.note.small { padding: 8px 12px; font-size: 12.5px; }
.slip small { margin-inline-start: auto; font-size: 12.5px; color: var(--muted); font-weight: 500; white-space: nowrap; }
.sent { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); font-weight: 500; }
.sent .i { width: 15px; height: 15px; }
`;

// ---------------------------------------------------------------------------------------------------------------
// The screens.

const views = (on: string) => `<div class="views">${[['board', 'Board'], ['timeline', 'Timeline'], ['review', 'List']].map(([i, l]) => `<span class="${l.toLowerCase() === on ? 'on' : ''}">${icon(i)}${l}</span>`).join('')}</div>`;
const team = `<span class="stack">${Object.keys(PEOPLE).map((id) => avatar(id, 'sm')).join('')}</span>`;
const top = (title: string, path: string, end: string) => `<header class="top"><span class="mark">${icon('check')}</span><div class="crumb"><small>${path}</small><b>${title}</b></div><span class="grow"></span>${end}</header>`;

const card = (t: Task) => {
  const meta = t.owner
    ? `<span class="meta">${icon('calendar')}<span class="num">${t.due}</span><span class="tag">${t.tag}</span>${avatar(t.owner)}</span>`
    : `<span class="meta"><span class="tag">${t.tag}</span>No owner or date yet</span>`;
  const waits = t.blockedBy ? `<span class="pill block">${icon('wait')}Waits on ${t.blockedBy}</span>` : '';
  return `<div class="card ${t.owner ? '' : 'empty'} ${t.blockedBy ? 'blocked' : ''} ${t.stage === 'done' ? 'done' : ''}"><span class="t">${t.title}</span>${waits}${meta}</div>`;
};
const STAGE_COLOUR: Record<Stage, string> = { backlog: 'var(--backlog)', week: 'var(--week)', review: 'var(--review)', done: 'var(--done)' };

/**
 * The hero: the whole board, its four stages from edge to edge, with one task in the app's blue on its way from one to
 * the next: its old place is an empty outline and the way it came is shown behind it. The phone's picture is the same
 * moment, looking at the middle of the board.
 */
const pointer = '<svg class="hand" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8.2-6.3 1.5L9.4 18.6z"/></svg>';
const rest = (title: string) => {
  const t = TASKS.find((x) => x.title === title)!;
  const [cls, note] = t.blockedBy ? ['wait', `Waits on ${t.blockedBy}`] : t.stage === 'done' ? ['ok', `${icon('check')}Done`] : ['', `Due ${t.due}`];
  return `<div class="rest ${cls}"><b>${t.title}</b><span>${note}${avatar(t.owner!)}</span></div>`;
};
const unowned = (title: string) => `<div class="rest"><b>${title}</b><span>No owner yet</span></div>`;
/** Where the task has been, from the place it left (x, y in the board's own pixels). */
const trail = (from: [number, number], to: [number, number]) => [0.34, 0.56, 0.78].map((t, i) => `<i class="was" style="left:${from[0] + (to[0] - from[0]) * t}px;top:${from[1] + (to[1] - from[1]) * t - 10 * t}px;opacity:${[0.1, 0.2, 0.36][i]};transform:rotate(${-3 * t}deg)"></i>`).join('');
const handover = (phone = false) => `<div class="wide">
  <section class="later"><h3>Backlog<small>4</small></h3>${TASKS.filter((t) => t.stage === 'backlog').map((t) => unowned(t.title)).join('')}</section>
  <section class="from"><h3>This week<small>4</small></h3><i class="gap"></i>${rest('Set up analytics')}${rest('Build pricing page')}${rest('Draft homepage copy')}</section>
  <section class="to"><h3>In review<small>2</small></h3><i class="room"></i>${rest('Pricing page copy')}</section>
  <section class="end"><h3>Done<small>4</small></h3>${['Site map agreed', 'Content audit', 'Set up staging site', 'Choose type and colours'].map(rest).join('')}</section>
  ${phone ? trail([180, 49], [322, 68]) : trail([338, 68], [640, 92])}
  <div class="task"><b>Homepage hero design</b><span class="by">${avatar('lena')}<span>${phone ? 'Lena' : 'Lena Ortiz'}</span><em>${phone ? 'Thu 12' : 'Due Thu 12'}</em></span>${pointer}</div>
</div>`;
const board = () => handover();
const boardPhone = () => `<div class="glance">${handover(true)}</div>`;

// The timeline counts working days (Mon 9 Dec is 0, Mon 16 is 5, Mon 23 is 10), one scale for the week rules, bars, old
// positions, arrows and the launch. Task names sit in a column at the start, so a phone's crop from the left keeps the
// names, the old outlines and the arrows together. Today is Thu 12 (3.5). A bar that began earlier runs in from the edge.
type Bar = { title: string; cls: string; from: number; to: number; owner?: string; was?: number };
const TIMELINE: Bar[] = [
  { title: 'Homepage hero design', cls: 'review', from: 2, to: 4, owner: 'lena', was: 0 },
  { title: 'Build pricing page', cls: 'week', from: 4, to: 6, owner: 'tom', was: 2 },
  { title: 'Draft homepage copy', cls: 'week', from: -2, to: 4, owner: 'maya' },
  { title: 'Set up analytics', cls: 'block', from: 4, to: 5, owner: 'jonah' }
];
const NAMES = 150;
const scale = (span: number, width: number) => (day: number) => NAMES + Math.max(0, Math.round((day * (width - NAMES)) / span));
const barsAt = (rows: Bar[], y: (i: number) => number, xOf: (d: number) => number) =>
  rows
    .map((r, i) => {
      const left = xOf(r.from) + (r.from < 0 ? 0 : 2);
      const width = xOf(r.to) - left - 2;
      const ghost = r.was === undefined ? '' : `<div class="ghost" style="left:${xOf(r.was) + 2}px;top:${y(i)}px;width:${xOf(r.was + r.to - r.from) - xOf(r.was) - 4}px"></div>`;
      const name = `<span class="row-name" style="top:${y(i)}px">${r.title}</span>`;
      return name + ghost + `<div class="bar ${r.cls} ${r.from < 0 ? 'cont' : ''}" style="left:${left}px;top:${y(i)}px;width:${width}px">${r.owner ? avatar(r.owner, 'sm') : ''}</div>`;
    })
    .join('');
const linkAt = (rows: Bar[], y: (i: number) => number, xOf: (d: number) => number, a: number, b: number) => {
  const xa = xOf(rows[a].to) - 12, ya = y(a) + 34, yb = y(b) + 17, xb = xOf(rows[b].from) + 1;
  return `<path d="M${xa} ${ya} V${yb} H${xb}"/><path d="M${xb - 5} ${yb - 4} L${xb} ${yb} L${xb - 5} ${yb + 4}"/>`;
};
const weekHeads = (xOf: (d: number) => number, weeks: number[], short = false) =>
  `<div class="weeks">${weeks.map((d) => `<span style="left:${xOf(d)}px">${short ? '' : 'Mon '}${9 + (d / 5) * 7} Dec</span>`).join('')}</div>${weeks.slice(1).map((d) => `<div class="rule" style="left:${xOf(d)}px"></div>`).join('')}<div class="names" style="width:${NAMES}px"></div>`;
const timeline = () => {
  const x = scale(15, 800);
  const y = (i: number) => 66 + i * 56;
  const launch = x(10);
  return `<div class="main" style="height:100%">
  ${top('Website relaunch', 'Projects / Marketing', `${views('timeline')}`)}
  <div class="tl">${weekHeads(x, [0, 5, 10])}
    <svg class="link" style="left:0;top:0" width="800" height="436">${linkAt(TIMELINE, y, x, 0, 1)}${linkAt(TIMELINE, y, x, 2, 3)}<path d="M${x(6) - 12} ${y(1) + 34} V${y(4) + 9} H${launch - 11}"/></svg>
    <div class="today" style="left:${x(3.5)}px"><b>Today</b></div>
    ${barsAt(TIMELINE, y, x)}
    <span class="row-name" style="top:${y(4) - 8}px">Launch</span>
    <div class="diamond" style="left:${launch - 8}px;top:${y(4) + 1}px"></div><span class="ms" style="left:${launch + 16}px;top:${y(4) - 2}px">Mon 23</span>
    <div class="note" style="left:16px;top:${y(5) + 10}px">${icon('check')}Hero design moved 2 days. Pricing page followed.</div>
  </div></div>`;
};

/** The timeline for a phone: each task's name over its own bar, from the move to the launch that depends on it. */
const timelinePhone = () => {
  const x = (d: number) => 18 + d * 24;
  const y = [78, 158, 238];
  const row = (i: number, name: string, was: number, from: number, to: number, cls: string, owner: string) => `<span class="pname" style="top:${y[i] - 24}px;left:18px">${name}</span><div class="ghost" style="left:${x(was)}px;top:${y[i]}px;width:${(to - from) * 24 - 4}px"></div><div class="bar ${cls}" style="left:${x(from)}px;top:${y[i]}px;width:${(to - from) * 24 - 4}px">${avatar(owner, 'sm')}</div>`;
  return `<div class="main" style="height:100%">
  <header class="top hero slim"><span class="mark">${icon('check')}</span><div class="crumb"><b>Website relaunch</b></div></header>
  <div class="tl"><div class="weeks">${[0, 5, 10].map((d) => `<span style="left:${d ? x(d) : 0}px">${9 + (d / 5) * 7} Dec</span>`).join('')}</div>${[5, 10].map((d) => `<div class="rule" style="left:${x(d)}px"></div>`).join('')}
    <svg class="link" style="left:0;top:0" width="332" height="360"><path d="M${x(4) - 14} ${y[0] + 34} V${y[1] + 17} H${x(4) + 1}"/><path d="M${x(6) - 14} ${y[1] + 34} V${y[2] + 17} H${x(10) - 12}"/></svg>
    ${row(0, 'Homepage hero design', 0, 2, 4, 'review', 'lena')}${row(1, 'Build pricing page', 2, 4, 6, 'week', 'tom')}
    <span class="pname" style="top:${y[2] - 4}px;left:${x(10) - 66}px"></span><div class="diamond" style="left:${x(10) - 8}px;top:${y[2] + 9}px"></div><span class="pname" style="top:${y[2] + 30}px;left:${x(10) - 46}px;width:92px;text-align:center">Launch</span>
    <div class="note" style="left:16px;bottom:16px">${icon('check')}Moved 2 days, and what follows it</div>
  </div></div>`;
};

/** The task alone, large: the panel with the owner, checklist and talk, then a strip of the week's list for its place. */
const taskTab = () => `<div class="main" style="height:100%">${mini('Draft homepage copy', 'Website relaunch / This week')}
  <div class="split tight"><aside class="panel">
    <dl class="fields"><dt>Owner</dt><dd>${avatar('maya', 'sm')}Maya Chen</dd><dt>Due</dt><dd class="num">${icon('calendar')}Thu 12 Dec</dd></dl>
    <div class="sec">Checklist <span class="n">2/3</span></div>
    <div class="checks"><div><span class="box on">${icon('check')}</span><span>Headline and lead</span></div><div><span class="box on">${icon('check')}</span><span>Three feature rows</span></div><div><span class="box"></span><span>Pricing teaser</span></div></div>
    <div class="comment">${avatar('jonah', 'sm')}<div><b>Jonah Reed</b><small>10:24</small><p>Can the lead fit on one line?</p></div></div>
    <div class="comment">${avatar('maya', 'sm')}<div><b>Maya Chen</b><small>11:02</small><p>Done. Sending it now.</p></div></div>
  </aside>
  <div class="list"><div class="head">This week</div>${TASKS.filter((t) => t.stage === 'week').map((t) => `<div class="row ${t.title === 'Draft homepage copy' ? 'on' : ''}">${avatar(t.owner!, 'sm')}<span class="t">${t.title}</span></div>`).join('')}</div></div></div>`;

const queueItem = (who: string, title: string, state: string, when: string, body = '') => `<div class="item ${body ? 'open' : ''}"><div class="h">${avatar(who)}<div class="from"><b>${title}</b><span class="by">${state}<small>From ${PEOPLE[who].name}</small></span></div><span class="when num">${when}</span></div>${body}</div>`;
const preview = `<div class="preview"><i style="width:44%;height:9px;background:#122033"></i><i style="width:70%"></i><i style="width:58%"></i><span><i class="blk"></i><i class="blk ghosty"></i></span><div class="shot"></div><small>hero-v4.png</small></div>`;
/** One request, open and large: what is asked, the picture it is about, and the decision. */
const reviewOne = () => `<div class="main" style="height:100%">${mini('Homepage hero design', 'Review / Website relaunch')}
  <div class="one"><div class="by">${avatar('lena')}<b>Lena Ortiz</b><span class="pill review">Needs review</span><span class="when num">Wed 11</span></div>
    ${preview}
    <div class="reply">Can the screenshot sit higher on mobile?</div>
    <div class="acts"><span class="btn primary">${icon('check')}Approve</span><span class="btn">Request changes</span></div></div></div>`;

/** Each project's tasks past Backlog this week: finished, under way, blocked. The totals above are their sums. */
const PROJECTS: [string, number, number, number][] = [
  ['Website relaunch', 4, 5, 1],
  ['Onboarding guide', 3, 1, 0],
  ['Q1 planning', 1, 0, 0]
];
const projectRow = ([n, d, w, b]: [string, number, number, number]) => {
  const all = d + w + b;
  return `<span>${n}</span><small>${[`${d} finished`, w && `${w} under way`, b && `${b} blocked`].filter(Boolean).join(', ')}</small><span class="meter"><i style="width:${(d / all) * 100}%;background:var(--done)"></i><i style="width:${(w / all) * 100}%;background:#9db3ec"></i><i style="width:${(b / all) * 100}%;background:#e7a385"></i></span>`;
};
const totals = `<div class="stats"><div class="stat"><small><span class="dot" style="background:var(--done)"></span>Finished</small><b>8</b></div><div class="stat"><small><span class="dot" style="background:var(--week)"></span>Under way</small><b>6</b></div><div class="stat"><small><span class="dot" style="background:var(--block)"></span>Blocked</small><b>1</b></div></div>`;
const carryover = `<div class="box2"><h4>Carried over</h4>
      <div class="slip">${avatar('tom', 'sm')}Build pricing page<small>new date <span class="num">Mon 16</span></small></div>
      <div class="slip">${avatar('jonah', 'sm')}Set up analytics<small>no new date, waits on Maya</small></div></div>`;
const weekly = () => `<div class="main" style="height:100%">
  ${top('Week of 9 December', 'Weekly summary', `<span class="sent">${icon('mail')}Emailed to 5 people, Fri 13 Dec</span>`)}
  <div class="wk"><div class="colw">
    ${totals}
    <div class="box2"><h4>By project</h4><div class="proj">${PROJECTS.map(projectRow).join('')}</div></div>
    ${carryover}
  </div>
  <div class="colw"><div class="box2 fin"><h4>Finished this week<small class="num">8</small></h4>
      ${[['Set up staging site', 'jonah'], ['Site map agreed', 'maya'], ['Content audit', 'priya'], ['Choose type and colours', 'lena'], ['Welcome email', 'priya'], ['Q1 dates agreed', 'maya']].map(([t, o]) => `<div class="slip">${icon('check', 'ok')}${t}${avatar(o, 'sm')}</div>`).join('')}
      <div class="slip more">and 2 more on Onboarding guide</div></div>
  </div></div></div>`;

// ---------------------------------------------------------------------------------------------------------------
// The focused views: one example each, drawn at 420 × 280 for the Features cards and their entry pages.

const mini = (title: string, path: string, end = '') => `<header class="top mini"><span class="mark">${icon('check')}</span><div class="crumb"><small>${path}</small><b>${title}</b></div><span class="grow"></span>${end}</header>`;
const boardFocus = () => `<div class="main big" style="height:100%">${mini('Website relaunch', 'Board')}
  <div class="board two">${STAGES.filter((st) => st.id === 'week' || st.id === 'review').map((st) => {
    const all = TASKS.filter((t) => t.stage === st.id);
    const shown = Math.min(2, all.length);
    return `<section class="col"><h3><span class="dot" style="background:${STAGE_COLOUR[st.id]}"></span>${st.name}<span class="n">${shown < all.length ? `${shown} of ${all.length}` : all.length}</span></h3>${all.slice(0, shown).map(card).join('')}</section>`;
  }).join('')}</div></div>`;
/** The board on a phone: two whole columns, the blocked card first, since it is the one the words beside it name. */
const boardTabPhone = () => `<div class="main big untagged" style="height:100%">${mini('Website relaunch', 'Board')}
  <div class="board two">${STAGES.filter((st) => st.id === 'week' || st.id === 'review').map((st) => {
    const all = TASKS.filter((t) => t.stage === st.id);
    const shown = [...all].sort((a, b) => Number(!!b.blockedBy) - Number(!!a.blockedBy)).slice(0, 2);
    return `<section class="col"><h3><span class="dot" style="background:${STAGE_COLOUR[st.id]}"></span>${st.name}<span class="n">${shown.length < all.length ? `${shown.length} of ${all.length}` : all.length}</span></h3>${shown.map(card).join('')}</section>`;
  }).join('')}</div></div>`;
const timelineFocus = () => {
  const rows = TIMELINE.slice(0, 2);
  const fx = scale(7, 420);
  const y = (i: number) => 62 + i * 58;
  return `<div class="main big" style="height:100%">${mini('Website relaunch', 'Timeline')}
  <div class="tl focus">${weekHeads(fx, [0, 5], true)}
    <svg class="link" style="left:0;top:0" width="420" height="228">${linkAt(rows, y, fx, 0, 1)}</svg>
    <div class="today" style="left:${fx(3.5)}px"><b>Today</b></div>
    ${barsAt(rows, y, fx)}
    <div class="note small" style="left:16px;top:${y(2) + 4}px">${icon('check')}Moved 2 days, and the pricing page with it</div>
  </div></div>`;
};
const reviewFocus = () => `<div class="main big" style="height:100%">${mini('Review', 'Website relaunch')}
  <div class="queue">${queueItem('lena', 'Homepage hero design', '<span class="pill review">Needs review</span>', 'Wed 11', `<div class="reply">Can the screenshot sit higher on mobile?</div><div class="acts"><span class="btn primary">${icon('check')}Approve</span><span class="btn">Request changes</span></div>`)}</div></div>`;
/** A sprint's own summary, its first week of two: what finished, what is under way, and what runs into week two. */
const sprintFocus = () => `<div class="main big" style="height:100%">${mini('Search and filters', 'Sprint / Week 1 of 2')}
  <div class="wk one"><div class="colw"><div class="stats"><div class="stat"><small><span class="dot" style="background:var(--done)"></span>Finished</small><b>4</b></div><div class="stat"><small><span class="dot" style="background:var(--week)"></span>Under way</small><b>2</b></div><div class="stat"><small><span class="dot" style="background:var(--block)"></span>Blocked</small><b>1</b></div></div>
    <div class="box2 tight"><div class="slip">${avatar('tom', 'sm')}Saved searches<small>into week 2</small></div><div class="slip">${avatar('jonah', 'sm')}Search in notes<small>waits on Priya</small></div></div></div></div></div>`;
/** The review for phones: one request and its decision, drawn upright so both answers are whole. */
const reviewPhone = () => `<div class="main" style="height:100%">
  <header class="top hero slim"><span class="mark">${icon('check')}</span><div class="crumb"><b>Review</b></div></header>
  <div class="one tall"><div class="by">${avatar('lena')}<b>Lena Ortiz</b><span class="when num">Wed 11</span></div>
    <b class="ttl">Homepage hero design</b>${preview}
    <div class="reply">Can the screenshot sit higher on mobile?</div>
    <div class="acts"><span class="btn primary">${icon('check')}Approve</span><span class="btn">Request changes</span></div></div></div>`;
/** A spreadsheet's row, and the card it becomes: the same title, owner and date, now on the board. */
const importOne = () => `<div class="imp"><section class="csv">
    <div class="r h"><span>tasks.csv</span><span>owner</span><span>due</span><span>status</span></div>
    <div class="r on"><span>Draft homepage copy</span><span>Maya</span><span>12 Dec</span><span>This week</span></div>
    <div class="r"><span>Homepage hero design</span><span>Lena</span><span>12 Dec</span><span>In review</span></div></section>
  <span class="step"><svg class="i" viewBox="0 0 24 24"><path d="M12 4v15M6.5 13.5 12 19l5.5-5.5"/></svg>Each row becomes a card</span>
  <div class="bc on"><b>Draft homepage copy</b><span class="st">This week, due Thu 12</span><span class="who">${avatar('maya')}Maya Chen</span></div></div>`;
const weeklyFocus = () => `<div class="main big" style="height:100%">${mini('Week of 9 December', 'Weekly summary')}
  <div class="wk one"><div class="colw">${totals}<div class="box2"><div class="proj">${projectRow(PROJECTS[0])}</div></div>
    <div class="box2"><div class="slip">${avatar('tom', 'sm')}Build pricing page<small>carried over to <span class="num">Mon 16</span></small></div></div></div></div></div>`;

// The tab views: each workspace view drawn compact at 600 × 375 (16:10) for the tabs, so a phone, which shows a tab's
// picture at 135% of its panel and crops the end, still reads the start of it.
const boardTab = () => `<div class="main" style="height:100%">${mini('Website relaunch', 'Board')}
  <div class="board three">${STAGES.filter((st) => st.id !== 'backlog').map((st) => {
    const all = TASKS.filter((t) => t.stage === st.id);
    const shown = [...all].sort((a, b) => Number(!!b.blockedBy) - Number(!!a.blockedBy)).slice(0, 2);
    return `<section class="col"><h3><span class="dot" style="background:${STAGE_COLOUR[st.id]}"></span>${st.name}<span class="n">${shown.length < all.length ? `${shown.length} of ${all.length}` : all.length}</span></h3>${shown.map(card).join('')}</section>`;
  }).join('')}</div></div>`;
const timelineTab = () => {
  const x = scale(10, 600);
  const y = (i: number) => 60 + i * 50;
  return `<div class="main" style="height:100%">${mini('Website relaunch', 'Timeline')}
  <div class="tl">${weekHeads(x, [0, 5], true)}
    <svg class="link" style="left:0;top:0" width="600" height="323">${linkAt(TIMELINE, y, x, 0, 1)}${linkAt(TIMELINE, y, x, 2, 3)}</svg>
    <div class="today" style="left:${x(3.5)}px"><b>Today</b></div>
    ${barsAt(TIMELINE, y, x)}
    <div class="note" style="left:16px;top:${y(4) + 6}px">${icon('check')}Hero design moved 2 days. Pricing page followed.</div>
  </div></div>`;
};
const reviewTab = () => `<div class="main" style="height:100%">${mini('Review', 'Website relaunch')}
  <div class="queue">
    ${queueItem('lena', 'Homepage hero design', '<span class="pill review">Needs review</span>', 'Wed 11', `<div class="reply">Can the screenshot sit higher on mobile?</div><div class="acts"><span class="btn primary">${icon('check')}Approve</span><span class="btn">Request changes</span></div>`)}
    ${queueItem('priya', 'Pricing page copy', '<span class="pill review">Needs review</span>', 'Tue 10')}
  </div></div>`;
const weeklyTab = () => `<div class="main" style="height:100%">${mini('Week of 9 December', 'Weekly summary')}
  <div class="wk tab"><div class="colw">${totals}<div class="box2"><h4>By project</h4><div class="proj">${PROJECTS.map(projectRow).join('')}</div></div></div>
  <div class="colw"><div class="box2 narrow"><h4>Carried over</h4>
    <div class="stack-slip"><b>Build pricing page</b><small>new date <span class="num">Mon 16</span></small></div>
    <div class="stack-slip"><b>Set up analytics</b><small>no new date, waits on Maya</small></div></div></div></div></div>`;

// The two workflows on one scale: four weeks across, each plan a bar as long as it takes, so the picture says which is
// the shorter before a word is read. On a phone the bars stand under their names.
const PLANS = [
  { weeks: 2, name: 'Two weeks', what: 'A product sprint', parts: ['Plan and build', 'Finish and review'], cls: 'short' },
  { weeks: 4, name: 'Four weeks', what: 'A website relaunch', parts: ['Copy', 'Design', 'Build', 'Review, launch'], cls: 'long' }
];
const plans = (phone = false) => `<div class="plans${phone ? ' small' : ''}"><div class="rules">${[1, 2, 3, 4].map((w) => `<span>${phone ? w : `Week ${w}`}</span>`).join('')}</div>
  ${PLANS.map((p) => `<section class="plan ${p.cls}" style="--weeks:${p.weeks}"><div class="run"><b>${p.name}</b><small>${p.what}</small>
    <div class="parts">${p.parts.map((x) => `<span>${phone ? '' : x}</span>`).join('')}</div></div></section>`).join('')}</div>`;

/** Each picture: its CSS canvas and the size it is saved at (16:9 for the hero, 16:10 for the workspace views, 3:2 for the focused ones). */
const SCREENS: Record<string, { width: number; height: number; out: [number, number]; draw: () => string }> = {
  'taskline-hero': { width: 1280, height: 480, out: [2560, 960], draw: board },
  'taskline-hero-phone': { width: 390, height: 372, out: [1560, 1488], draw: boardPhone },
  'taskline-plans': { width: 864, height: 486, out: [2400, 1350], draw: () => plans() },
  'taskline-plans-phone': { width: 332, height: 372, out: [1328, 1488], draw: () => plans(true) },
  'taskline-timeline-phone': { width: 332, height: 400, out: [1328, 1600], draw: timelinePhone },
  'taskline-timeline': { width: 800, height: 500, out: [2048, 1280], draw: timeline },
  'taskline-task': { width: 640, height: 400, out: [2048, 1280], draw: taskTab },
  'taskline-review': { width: 560, height: 350, out: [2048, 1280], draw: reviewOne },
  'taskline-weekly': { width: 800, height: 500, out: [2048, 1280], draw: weekly },
  'taskline-board-phone': { width: 360, height: 330, out: [1440, 1320], draw: boardTabPhone },
  'taskline-board-focus': { width: 420, height: 280, out: [1920, 1280], draw: boardFocus },
  'taskline-timeline-focus': { width: 420, height: 280, out: [1920, 1280], draw: timelineFocus },
  'taskline-review-focus': { width: 420, height: 280, out: [1920, 1280], draw: reviewFocus },
  'taskline-weekly-focus': { width: 420, height: 280, out: [1920, 1280], draw: weeklyFocus },
  'taskline-sprint-focus': { width: 420, height: 280, out: [1920, 1280], draw: sprintFocus },
  'taskline-review-phone': { width: 332, height: 400, out: [1328, 1600], draw: reviewPhone },
  'taskline-import': { width: 480, height: 300, out: [2048, 1280], draw: importOne },
  'taskline-board-tab': { width: 600, height: 375, out: [2048, 1280], draw: boardTab },
  'taskline-timeline-tab': { width: 600, height: 375, out: [2048, 1280], draw: timelineTab },
  'taskline-review-tab': { width: 600, height: 375, out: [2048, 1280], draw: reviewTab },
  'taskline-weekly-tab': { width: 600, height: 375, out: [2048, 1280], draw: weeklyTab }
};

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const outDir = outAt >= 0 ? args.splice(outAt, 2)[1] : here('..').replace(/\/$/, '');
const only = args;
const browser = await chromium.launch();
try {
  for (const [id, s] of Object.entries(SCREENS)) {
    if (only.length && !only.some((o) => id.endsWith(o))) continue;
    const page = await browser.newPage({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.out[0] / s.width });
    await page.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${s.draw()}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: 'png' });
    await page.close();
    await sharp(png).resize(s.out[0], s.out[1]).jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(`${outDir}/${id}.jpg`);
    console.log(`${outDir}/${id}.jpg`);
  }
} finally {
  await browser.close();
}
