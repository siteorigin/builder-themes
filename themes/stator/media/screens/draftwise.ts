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
 * Each is drawn to be read where the kit shows it. The hero's brief and draft stand across the opening at nearly their own size (1136 × 470
 * CSS pixels), with one of its own for phones (332 × 434); the three How it works steps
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

/* Hero: the email itself, the picture its page, with the brief it came from small at its foot. The sentence nobody
   asked for is as wide as the page and the one thing in yellow, so it still reads when the page is a thumbnail. */
.papers { position: relative; background: #141414; overflow: hidden; }
.papers .sheet { position: absolute; background: #fff; letter-spacing: -.02em; }
.papers h2 { display: flex; align-items: baseline; justify-content: space-between; font-size: 46px; font-weight: 700; letter-spacing: -.05em; line-height: 1; }
.papers h2 i { padding: 3px 8px; border: 1px solid var(--line-2); font-style: normal; font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--muted); }
.papers .in { left: 40px; top: 48px; width: 378px; padding: 28px 28px 32px; }
.papers .in ul { list-style: none; margin-top: 20px; }
.papers .in li { padding: 11px 0; border-block-start: 2px solid var(--ink); font-size: 22px; font-weight: 600; line-height: 1.2; letter-spacing: -.035em; white-space: nowrap; }
.papers .in li:last-child { padding-block-end: 0; }
.papers .out { left: 506px; top: 24px; bottom: -20px; width: 582px; padding: 32px 36px 0; }
.papers .out p { margin-top: 18px; font-size: 25px; font-weight: 500; line-height: 1.32; letter-spacing: -.025em; }
.papers .theirs { position: absolute; left: 446px; top: 293px; display: flex; align-items: center; gap: 42px; width: 642px; height: 84px; padding: 0 0 4px 20px; background: #ffd836; font-size: 40px; font-weight: 700; letter-spacing: -.045em; line-height: 1; white-space: nowrap; }
.papers .theirs svg { width: 34px; height: 34px; flex: none; margin-top: 5px; }
.papers .ask { position: absolute; left: 542px; top: 396px; font-size: 23px; font-weight: 500; letter-spacing: -.02em; color: var(--muted); }
.papers .ask b { color: var(--ink); font-weight: 680; }
.papers.small h2 { font-size: 27px; }
.papers.small h2 i { font-size: 12px; padding: 2px 6px; }
.papers.small .in { left: 14px; top: 14px; width: 244px; padding: 14px 14px 12px; }
.papers.small .in ul { margin-top: 9px; }
.papers.small .in li { padding: 5px 0; border-width: 1.5px; font-size: 14.5px; }
.papers.small .out { left: 38px; top: 176px; bottom: -10px; width: 280px; padding: 16px 16px 0; }
.papers.small .out p { margin-top: 8px; font-size: 15.5px; line-height: 1.35; }
.papers.small .theirs { left: 14px; top: 340px; width: 304px; height: 46px; gap: 12px; padding: 0 0 2px 11px; font-size: 20px; }
.papers.small .theirs svg { width: 17px; height: 17px; margin-top: 2px; }
.papers.small .ask { left: 54px; top: 396px; font-size: 14px; }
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

/** The hero: the short brief and the draft written from it, two sheets on the dark, and the one sentence nobody asked for
 * pushed into the draft from the side, marked and waiting for an answer. */
const papers = (phone = false) => {
  const d = DOCS.followup;
  // A date stays on one line.
  const whole = (text: string) => text.replace(/(\d+) (?=[A-Z])/g, '$1\u00a0');
  const rest = d.draft.filter((x) => x.p !== ADDED).map((x) => `<p>${whole(x.p)}</p>`).join('');
  return `<div class="app papers${phone ? ' small' : ''}">
    <section class="sheet in"><h2>Brief</h2><ul>${d.points.map((x) => `<li>${whole(x)}</li>`).join('')}</ul></section>
    <section class="sheet out"><h2>First draft<i>Sample</i></h2>${rest}</section>
    <span class="theirs"><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2v30M2 17h30" stroke="#141414" stroke-width="6" fill="none"/></svg>${ADDED}</span>
    <span class="ask"><b>Not in your brief.</b> Keep it, or take it out?</span></div>`;
};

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
  'draftwise-hero': { width: 1136, height: 470, out: [2272, 940], draw: () => papers() },
  'draftwise-hero-phone': { width: 332, height: 434, out: [1328, 1736], draw: () => papers(true) },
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
