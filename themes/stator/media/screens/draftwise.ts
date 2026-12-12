/**
 * Draftwise's sample screens: one invented drafting app, drawn here as HTML and CSS from one set of sample documents
 * and photographed into `../draftwise-*.jpg`. Every screen shows the same team's work (the website relaunch, Sam, Priya
 * and the 14 March launch), and each document is the one the kit's examples print as text, so a picture and the words
 * beside it always say the same thing.
 *
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/draftwise.ts            all of them
 *   npx tsx --tsconfig tsconfig.json themes/stator/media/screens/draftwise.ts review     those whose ID ends so
 *   ... --out <dir>                                                                     somewhere else, to compare
 *
 * Each is drawn to be read where the kit shows it. The hero's sheet stands across the opening at nearly its own size (1136 × 462
 * CSS pixels), with one of its own for phones (332 × 332); the three How it works steps
 * (500 × 400, 5:4) and the template picker (720 × 450) fill a step or a feature row at 16:10; the four
 * documents, one each, fill a use-case or example card and its entry page (342 × 228, 3:2). Phones crop a picture from
 * its top start, so the start of each wide view holds what its copy talks about. There is no window chrome: the theme's
 * own frame is the window.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { DRAFTWISE_DOCS as DOCS, DRAFTWISE_TEMPLATES as TEMPLATES, type DraftCheck as Check, type DraftDoc as Doc } from '../../kits/draftwise-samples';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const font = (pkg: string, file: string) => readFileSync(here(`../../../../node_modules/@fontsource-variable/${pkg}/files/${file}`)).toString('base64');


// ---------------------------------------------------------------------------------------------------------------
// Icons: one stroke weight, drawn on a 24-unit grid.

const ICONS: Record<string, string> = {
  mark: '<path d="M6.5 4.5h4.5a7.5 7.5 0 0 1 0 15H6.5z"/>',
  arrow: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  check: '<path d="m6 12.5 4 4 8-9"/>',
  flag: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
  todo: '<circle cx="12" cy="12" r="8"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-3a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  export: '<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  file: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/>'
};
const icon = (name: string, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------------------------------------------------------------------------------------------------------------
// The app's look: a quiet editor. The brief is a form; the draft is a page; the review is a checklist with three marks.

const CSS = `
@font-face { font-family: Inter; src: url(data:font/woff2;base64,${font('inter', 'inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Mono; src: url(data:font/woff2;base64,${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 800; }
:root {
  --ink: #141414; --muted: #5c5b55; --faint: #6b6a63; --line: #e6e4da; --line-2: #d3d0c3;
  --ground: #f8f7f2; --panel: #ffffff; --accent: #141414; --accent-soft: #fff0ab;
  --ok: #17704a; --ok-soft: #e2f3ea; --added: #8f5208; --added-soft: #fcf1df; --mark: #ffe476;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; }
body { font: 500 14px/1.45 Inter, sans-serif; color: var(--ink); background: var(--panel); font-feature-settings: 'cv11', 'ss01'; -webkit-font-smoothing: antialiased; overflow: hidden; }
.i { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.app { display: flex; flex-direction: column; height: 100%; }
.top { display: flex; align-items: center; gap: 12px; height: 60px; padding: 0 22px; border-block-end: 1px solid var(--line); flex: none; }
.top.mini { height: 50px; padding: 0 16px; gap: 10px; }
.mark { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--ink); color: #fff; flex: none; }
.mark .i { width: 17px; height: 17px; stroke-width: 2.4; }
.mini .mark { width: 26px; height: 26px; }
.mini .mark .i { width: 15px; height: 15px; }
.crumb { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.crumb small { font: 500 11.5px/1.2 Mono, monospace; color: var(--faint); letter-spacing: .02em; }
.crumb b { font-size: 17px; font-weight: 650; letter-spacing: -.015em; line-height: 1.2; white-space: nowrap; }
.mini .crumb b { font-size: 15.5px; }
.grow { flex: 1; }
.waits { font: 500 12px/1.2 Mono, monospace; color: var(--added); }
.sample { align-self: center; padding: 2px 6px; border-radius: 5px; border: 1px dashed var(--line-2); font: 500 10.5px/1.2 Mono, monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--faint); }
.pill { display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px; border-radius: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; background: var(--accent-soft); color: var(--accent); }
.pill.muted { background: var(--ground); color: var(--muted); box-shadow: inset 0 0 0 1px var(--line-2); }
.pill .i { width: 14px; height: 14px; }
.btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 13px; border-radius: 8px; font-size: 13.5px; font-weight: 600; white-space: nowrap; border: 1px solid var(--line-2); background: var(--panel); color: var(--ink); }
.btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn.sm { height: 28px; padding: 0 10px; font-size: 12.5px; border-radius: 7px; }
.btn .i { width: 16px; height: 16px; }
.label { font: 500 11.5px/1.2 Mono, monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--faint); }

/* Workspace: the brief at the start, the draft beside it. */
.work { display: grid; grid-template-columns: 300px 1fr; flex: 1; min-height: 0; }
.brief { display: flex; flex-direction: column; gap: 14px; padding: 20px 20px 0; background: var(--ground); border-inline-end: 1px solid var(--line); }
.field { display: flex; flex-direction: column; gap: 6px; }
.field b { font-size: 13px; font-weight: 600; }
.field span { display: block; padding: 8px 11px; border-radius: 8px; border: 1px solid var(--line-2); background: var(--panel); font-size: 14px; }
.field ul { list-style: none; display: flex; flex-direction: column; gap: 6px; padding: 10px 11px; border-radius: 8px; border: 1px solid var(--line-2); background: var(--panel); }
.field li { display: flex; gap: 8px; font-size: 14px; line-height: 1.35; }
.field li::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--faint); margin-top: 7px; flex: none; }
.doc { display: flex; flex-direction: column; padding: 22px 30px 0; min-width: 0; }
.doc .meta { display: flex; align-items: center; gap: 10px; margin-block-end: 16px; }
.doc h1 { font-size: 24px; line-height: 1.2; font-weight: 650; letter-spacing: -.02em; margin-block-end: 14px; }
.doc p { font-size: 16.5px; line-height: 1.55; margin-block-end: 12px; max-width: 34em; }
.doc h2 { font-size: 14px; font-weight: 650; margin-block: 4px 3px; }
.hl { background: var(--mark); box-shadow: 0 0 0 2px var(--mark); border-radius: 2px; }
.checks { margin-top: 10px; border-block-start: 1px solid var(--line); padding: 14px 0 18px; display: flex; flex-direction: column; gap: 8px; }
.checks .head { display: flex; align-items: center; gap: 10px; margin-block-end: 2px; }
.checks .head b { font-size: 14px; font-weight: 650; }
.checks .head small { font: 500 12px Mono, monospace; color: var(--faint); }
.ck { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.ck .i { width: 20px; height: 20px; }
.ck b { font-weight: 600; white-space: nowrap; }
.ck span { color: var(--muted); }
.ck.ok .i { color: var(--ok); }
.ck.todo .i { color: var(--faint); }
.ck.added .i { color: var(--added); }
.ck.added b { color: var(--added); }

/* Review: the draft with the added sentence marked, the checklist at the end. */
.rev { display: grid; grid-template-columns: 1fr 268px; flex: 1; min-height: 0; }
.rev .doc { padding: 20px 26px 0; }
.rev .doc p { font-size: 16px; }
.bar { display: flex; align-items: center; gap: 6px; margin: -4px 0 12px; }
.side { display: flex; flex-direction: column; gap: 10px; padding: 18px 16px; background: var(--ground); border-inline-start: 1px solid var(--line); }
.side h3 { font-size: 15px; font-weight: 650; display: flex; align-items: baseline; gap: 8px; }
.side h3 small { font: 500 12px Mono, monospace; color: var(--faint); margin-inline-start: auto; }
.card { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line-2); }
.card .t { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 650; }
.card .t .i { width: 18px; height: 18px; }
.card p { font-size: 13.5px; color: var(--muted); line-height: 1.4; }
.card.ok .t .i { color: var(--ok); }
.card.added { border-color: #e9c48c; background: #fffaf1; }
.card.added .t { color: var(--added); }
.card .acts { display: flex; gap: 6px; margin-top: 6px; }

/* Hero: the brief's facts at the start, the draft at the end, a line from each fact to the sentence it became. The last
   sentence has no line: the mark on it, and the note beside it, are the only colour on the page. */
.sheet { position: relative; padding: 0; background: #fff; }
.sheet .cap { display: flex; align-items: center; gap: 12px; height: 30px; font-size: 17px; font-weight: 600; letter-spacing: -.01em; color: var(--muted); }
.sheet .cap i { padding: 2px 7px; border: 1px solid var(--line-2); font-style: normal; font-size: 13px; font-weight: 500; }
.trace { display: grid; grid-template-columns: 314px 70px 1fr; padding: 34px 44px 0; align-items: center; }
.trace .fact { font-size: 20px; line-height: 1.3; letter-spacing: -.022em; white-space: nowrap; color: var(--muted); }
.trace .wire { height: 2px; margin-inline: 4px 22px; background: #b9b6a9; position: relative; }
.trace .wire::before, .trace .wire::after { content: ''; position: absolute; top: -4px; width: 10px; height: 10px; border-radius: 50%; background: #fff; border: 2px solid #8b887c; }
.trace .wire::before { inset-inline-start: -5px; }
.trace .wire::after { inset-inline-end: -5px; background: #8b887c; }
.trace .line { display: flex; align-items: center; min-height: 84px; border-block-start: 1px solid var(--line); font-size: 35px; line-height: 1.2; font-weight: 600; letter-spacing: -.032em; white-space: nowrap; }
.trace .line.first { border: 0; }
.trace .line.ask { min-height: 128px; gap: 22px; }
.trace .ask small { font-size: 19px; font-weight: 500; letter-spacing: -.012em; line-height: 1.25; color: var(--muted); }
.sheet .hl { padding: 5px 12px 7px; margin-inline-start: -12px; background: #ffd836; box-shadow: none; border-radius: 0; }
.trace .note { font-size: 19px; font-weight: 600; letter-spacing: -.012em; text-align: end; }
.sheet.small { padding: 18px 20px 0; }
.small .cap { font-size: 14.5px; height: 24px; }
.small p { margin-top: 10px; font-size: 21px; line-height: 1.46; font-weight: 600; letter-spacing: -.032em; }
.small u { text-decoration: underline; text-decoration-color: #8b887c; text-decoration-thickness: 1.5px; text-underline-offset: 5px; }
.small .hl { padding: 3px 7px 4px; margin-inline-start: -7px; white-space: nowrap; }
.small .keys { display: grid; grid-template-columns: 26px 1fr; gap: 7px 10px; align-items: center; margin-top: 18px; padding-top: 14px; border-block-start: 1px solid var(--line); font-size: 15px; letter-spacing: -.01em; color: var(--muted); }
.small .keys i { height: 2px; background: #8b887c; }
.small .keys i + span + i { height: 16px; background: #ffd836; }
.small .keys b { font-weight: 650; color: var(--ink); }
.kv { display: grid; grid-template-columns: 76px 1fr; gap: 8px; font-size: 14.5px; line-height: 1.4; }
.kv b { font-weight: 600; color: var(--muted); }
.kv ul { list-style: none; display: flex; flex-direction: column; gap: 2px; }
.kv li { display: flex; gap: 7px; }
.kv li::before { content: ''; width: 4px; height: 4px; border-radius: 50%; background: var(--faint); margin-top: 8px; flex: none; }
.side.quiet { background: var(--ground); gap: 8px; }
.side.quiet .kv { grid-template-columns: 1fr; gap: 1px; font-size: 13.5px; }

/* How it works: each step's screen, its work at the start (a phone's 4:5 crop), its context at the end. */
.tour { display: grid; grid-template-columns: 321px 1fr; flex: 1; min-height: 0; }
.tour > section { padding: 14px 16px 0; border-inline-end: 1px solid var(--line); min-width: 0; display: flex; flex-direction: column; }
.form { gap: 8px; padding-block-end: 16px !important; }
.form .row { display: grid; grid-template-columns: 64px 1fr; gap: 4px; align-items: start; }
.form .row b { font-size: 13px; font-weight: 600; color: var(--muted); padding-top: 7px; }
.form .row span, .form .row ul { display: block; padding: 5px 9px; letter-spacing: -.012em; border-radius: 8px; border: 1px solid var(--line-2); background: var(--panel); font-size: 14px; line-height: 1.35; }
.form .row ul { list-style: none; display: flex; flex-direction: column; gap: 3px; }
.form .row li { display: flex; gap: 7px; }
.form .row li::before { content: ''; width: 4px; height: 4px; border-radius: 50%; background: var(--faint); margin-top: 8px; flex: none; }
.page h1 { font-size: 19px; line-height: 1.25; font-weight: 650; letter-spacing: -.015em; margin-block-end: 8px; }
.page p { font-size: 15px; line-height: 1.5; margin-block-end: 8px; }
.page .part { font: 500 11px/1.2 Mono, monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--faint); margin-block-end: 3px; }
.page .card { margin-top: 2px; }
.tour .side { padding: 14px; gap: 8px; }
.parts { list-style: none; display: flex; flex-direction: column; gap: 6px; counter-reset: s; }
.parts li { display: flex; gap: 10px; font-size: 15px; font-weight: 600; counter-increment: s; padding: 8px 10px; border-radius: 8px; background: var(--panel); border: 1px solid var(--line-2); }
.parts li::before { content: counter(s, decimal-leading-zero); font: 500 12px/1.7 Mono, monospace; color: var(--faint); }
.hint { font-size: 13.5px; color: var(--muted); }
.go { margin-top: auto; align-self: flex-start; }
.btn.off { color: var(--faint); background: var(--ground); }
.card.waiting { border-style: dashed; }
.card.waiting .t .i { color: var(--faint); }

/* Template picker. */
.pick { flex: 1; display: grid; grid-template-columns: 360px 1fr; min-height: 0; }
.pick .first { display: flex; flex-direction: column; gap: 12px; padding: 18px 22px 20px; border-inline-end: 1px solid var(--line); }
.pick .lead { font-size: 14.5px; line-height: 1.45; color: var(--muted); }
.pick .first .tpl { padding: 16px 18px; gap: 10px; }
.pick .first .tpl li { font-size: 15px; color: var(--ink); }
.pick .others { display: flex; flex-direction: column; gap: 8px; padding: 14px 18px; background: var(--ground); }
.pick .others .tpl { padding: 9px 12px; gap: 4px; }
.pick .others .tpl .n { font-size: 14.5px; }
.pick .others .tpl li { font-size: 13px; }
.tpl { display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border-radius: 10px; background: var(--panel); border: 1px solid var(--line-2); }
.tpl.on { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
.tpl .n { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 650; letter-spacing: -.01em; }
.tpl .n .i { color: var(--muted); }
.tpl.on .n .i { color: var(--accent); }
.tpl ol { list-style: none; display: flex; flex-direction: column; gap: 3px; counter-reset: s; }
.tpl li { font-size: 14px; color: var(--muted); display: flex; gap: 8px; counter-increment: s; }
.tpl li::before { content: counter(s, decimal-leading-zero); font: 500 12px/1.6 Mono, monospace; color: var(--faint); }
.tpl.on .chosen { margin-inline-start: auto; }

/* A document on its own, for cards (342 × 228). */
.one { flex: 1; padding: 16px 20px 0; display: flex; flex-direction: column; min-height: 0; }
.one h1 { font-size: 19px; line-height: 1.22; font-weight: 650; letter-spacing: -.015em; margin-block-end: 9px; }
.one p { font-size: 15px; line-height: 1.45; margin-block-end: 7px; }
.one .row { display: flex; gap: 10px; align-items: baseline; margin-block-end: 5px; }
.one .row b { font: 600 12px/1.2 Mono, monospace; letter-spacing: .04em; text-transform: uppercase; color: var(--faint); width: 66px; flex: none; }
.one .row span { font-size: 15px; line-height: 1.4; }
.one .ck { margin-top: auto; padding: 10px 0 14px; border-block-start: 1px solid var(--line); font-size: 13.5px; }
.one .ck span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

// ---------------------------------------------------------------------------------------------------------------
// The screens.

const top = (title: string, path: string, end: string, mini = false) => `<header class="top ${mini ? 'mini' : ''}"><span class="mark">${icon('mark')}</span><div class="crumb"><small>${path}</small><b>${title}</b></div><span class="sample">Sample</span><span class="grow"></span>${end}</header>`;
const checkIcon = (s: Check['state']) => icon(s === 'ok' ? 'check' : s === 'added' ? 'flag' : 'todo');

/** The added line, wherever a screen marks it. */
const ADDED = DOCS.followup.draft[2].p;
const checkCard = (c: Check, actions = true) => `<div class="card ${c.state}"><div class="t">${checkIcon(c.state)}${c.label}</div><p>${c.detail}</p>${c.state === 'added' && actions ? '<div class="acts"><span class="btn sm">Keep</span><span class="btn sm">Take out</span></div>' : ''}</div>`;

/** The hero: each fact of the brief joined to the words it became, and the one sentence that came from nowhere, marked
 * and waiting for an answer. */
const KEPT = DOCS.followup.draft.filter((x) => x.p !== ADDED).map((x) => x.p).join(' ').replace('Thanks for Tuesday. ', '').split(/(?<=[.,]) (?=and|Sam)/);
const [LAUNCH, OWNER, COPY] = DOCS.followup.points;
const TRACED = [LAUNCH, COPY, OWNER].map((fact, i) => [fact, KEPT[i]]);
const sheet = () => `<div class="app sheet"><div class="trace">
    <span class="cap">The brief</span><span></span><span class="cap">The draft<i>Sample</i></span>
    ${TRACED.map(([fact, line], i) => `<span class="fact">${fact}</span><i class="wire"></i><span class="line ${i ? '' : 'first'}">${line}</span>`).join('')}
    <span class="note">Not in the brief</span><span></span><span class="line ask"><span class="hl">${ADDED}</span><small>Keep it, or<br>take it out?</small></span>
  </div></div>`;
/** The same sheet for a phone: the draft alone, what came from the brief underlined and what did not marked. */
const sheetPhone = () => `<div class="app sheet small"><span class="cap">The draft<i>Sample</i></span>
    <p>${TRACED.map(([, line]) => `<u>${line}</u>`).join(' ')} <span class="hl">${ADDED}</span></p>
    <div class="keys"><i></i><span>From your brief</span><i></i><span><b>Not in your brief.</b> Keep it?</span></div></div>`;

/** How it works, step 1: the brief filled in for the chosen template, with the next step under it (all a phone's crop
 * shows); the sections the draft will have beside it. */
const brief = () => {
  const d = DOCS.followup;
  const t = TEMPLATES.find((x) => x.on)!;
  return `<div class="app">${top('Meeting follow-up', 'New draft / Brief', '', true)}
  <div class="tour">
    <section class="form">${d.brief.map(([k, v]) => `<div class="row"><b>${k}</b><span>${v}</span></div>`).join('')}<div class="row"><b>Key points</b><ul>${d.points.map((p) => `<li>${p}</li>`).join('')}</ul></div><span class="btn primary go">Write the draft${icon('arrow')}</span></section>
    <aside class="side"><h3>The draft will have</h3><ol class="parts">${t.parts.map((p) => `<li>${p}</li>`).join('')}</ol><p class="hint">In the tone you chose: short and friendly.</p></aside>
  </div></div>`;
};

/** Step 2: the draft, each paragraph under the template section it fills; the brief it came from beside it. */
const draft = () => {
  const d = DOCS.followup;
  return `<div class="app">${top('Meeting follow-up', 'Drafts / First draft', '<span class="pill">First draft</span>', true)}
  <div class="tour">
    <section class="page"><h1>${d.title}</h1>${d.draft.map((x) => `<small class="part">${x.part}</small><p>${x.p}</p>`).join('')}</section>
    <aside class="side quiet"><h3>From your brief</h3><ol class="parts">${d.points.map((p) => `<li>${p}</li>`).join('')}</ol><p class="hint">Short and friendly, for the website relaunch team.</p></aside>
  </div></div>`;
};

/** Step 3: the line the brief did not ask for, marked, with the decision under it; the checklist and finishing beside. */
const review = () => {
  const d = DOCS.followup;
  const added = d.checks.find((c) => c.state === 'added')!;
  return `<div class="app">${top('Meeting follow-up', 'Drafts / Review', '', true)}
  <div class="tour">
    <section class="page"><h1>${d.title}</h1>${d.draft.map((x) => `<p>${x.p === ADDED ? `<span class="hl">${x.p}</span>` : x.p}</p>`).join('')}${checkCard(added)}</section>
    <aside class="side"><h3>Checklist<small>2 of 3</small></h3>${d.checks.filter((c) => c.state !== 'added').map((c) => checkCard(c)).join('')}<div class="card waiting"><div class="t">${checkIcon('todo')}${added.label}</div><p>Waiting for you</p></div><span class="btn go off">Mark as reviewed</span></aside>
  </div></div>`;
};

/** The template picker: the chosen template at the start with its sections and the next step (all a phone's crop
 * shows), the other templates beside it. */
const templates = () => {
  const on = TEMPLATES.find((t) => t.on)!;
  const card = (t: (typeof TEMPLATES)[number]) => `<div class="tpl ${t.on ? 'on' : ''}"><div class="n">${icon('file')}${t.name}${t.on ? '<span class="pill chosen">Chosen</span>' : ''}</div><ol>${t.parts.map((p) => `<li>${p}</li>`).join('')}</ol></div>`;
  return `<div class="app">${top('Choose a template', 'Drafts / New draft', `<span class="btn">${icon('plus')}Add your own</span>`)}
  <div class="pick">
    <section class="first"><p class="lead">The template sets the sections of the draft.</p>${card(on)}<p class="lead">Next, the brief: who it is for, the goal, the tone and the key points.</p><span class="btn primary go">Write the brief${icon('arrow')}</span></section>
    <aside class="others"><span class="label">Other templates</span>${TEMPLATES.filter((t) => !t.on).map(card).join('')}</aside>
  </div></div>`;
};

/** One document, as its card shows it: the draft and the one check that matters most. */
const single = (d: Doc) => () => {
  const first = d.checks.find((c) => c.state !== 'ok') ?? d.checks[0];
  // A card holds two lines of the draft and the one that needs a person: the entry prints the rest.
  const last = d.draft.slice(-2);
  const shown = last.some((x) => x.h || x.p.length > 60) ? last.slice(1) : last;
  const body = d.draft.some((x) => x.h)
    ? shown.map((x) => `<div class="row"><b>${x.h}</b><span>${x.p}</span></div>`).join('')
    : shown.map((x) => `<p>${x.p === ADDED ? `<span class="hl">${x.p}</span>` : x.p.replace('we will arrange another day', '<span class="hl">$&</span>')}</p>`).join('');
  return `<div class="app">${top(d.template, 'First draft', '', true)}
  <div class="one"><h1>${d.title}</h1>${body}<div class="ck ${first.state}">${checkIcon(first.state)}<b>${first.state === 'added' ? first.label : `To check: ${first.label.toLowerCase()}`}</b></div></div></div>`;
};

/** Each picture: its CSS canvas and the size it is saved at (16:10 for the workspace views, 3:2 for the documents). */
const SCREENS: Record<string, { width: number; height: number; out: [number, number]; draw: () => string }> = {
  'draftwise-hero': { width: 1136, height: 462, out: [2272, 924], draw: sheet },
  'draftwise-hero-phone': { width: 332, height: 332, out: [1328, 1328], draw: sheetPhone },
  'draftwise-brief': { width: 500, height: 400, out: [2000, 1600], draw: brief },
  'draftwise-draft': { width: 500, height: 400, out: [2000, 1600], draw: draft },
  'draftwise-review': { width: 500, height: 400, out: [2000, 1600], draw: review },
  'draftwise-templates': { width: 720, height: 450, out: [2048, 1280], draw: templates },
  'draftwise-followup': { width: 342, height: 228, out: [1920, 1280], draw: single(DOCS.followup) },
  'draftwise-update': { width: 342, height: 228, out: [1920, 1280], draw: single(DOCS.update) },
  'draftwise-policy': { width: 342, height: 228, out: [1920, 1280], draw: single(DOCS.policy) },
  'draftwise-email': { width: 342, height: 228, out: [1920, 1280], draw: single(DOCS.email) }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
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
}
