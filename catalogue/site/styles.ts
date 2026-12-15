export const styles = `
:root {
  color-scheme: only light;
  --ink: #121212;
  --muted: #656565;
  --line: #dfdfdf;
  --soft: #f4f4f3;
  --page: #fff;
  --gutter: clamp(20px, 3.5vw, 80px);
  font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  color: var(--ink);
  background: var(--page);
}
* { box-sizing: border-box; }
body, h1, h2, p, ul, dl, dd, fieldset, legend { margin: 0; padding: 0; }
h1, h2 { text-wrap: balance; font-weight: 500; line-height: 1.08; }
h2 { font-size: 1.5rem; letter-spacing: -.022em; }
a, button { color: inherit; text-decoration: none; }
button, input, select { background: none; border: 0; padding: 0; font: inherit; color: inherit; }
button, select, summary, label, input[type=checkbox], input[type=radio] { cursor: pointer; }
button, a, label { -webkit-tap-highlight-color: transparent; }
svg { width: 20px; height: 20px; flex: none; }
:focus-visible { outline: 2px solid #2971bc; outline-offset: 4px; }
[hidden] { display: none !important; }
html:not(.js) :is(search, #types, .devices, .views), .theme:has([aria-haspopup=dialog]) details { display: none; }
.wrap { padding-inline: var(--gutter); margin-inline: auto; max-width: 1840px; }
header, nav, .brand, .button, .download, footer, footer a { display: flex; align-items: center; }
header, footer { justify-content: space-between; gap: 16px; }
header { min-height: 88px; }
.brand { gap: 9px; font-size: 1.375rem; font-weight: 650; letter-spacing: -.025em; }
.brand span span { font-weight: 400; }
.brand svg { width: 44px; height: 30px; filter: brightness(.25); }
nav { gap: 30px; font-size: .9375rem; font-weight: 500; }
nav a:not(.button):hover, summary:hover, .reset:not(.button):hover { text-decoration: underline; text-underline-offset: 4px; }
.button, #action a { min-height: 46px; padding-inline: 22px; background: var(--ink); color: var(--page); gap: 14px; border-radius: 5px; font-weight: 500; }
.button:hover, #action a:hover { opacity: .8; text-decoration: none; }
nav svg, .download svg { width: 17px; height: 17px; }
.hero { text-align: center; padding-block: clamp(36px, 4vw, 78px) clamp(44px, 4.6vw, 78px); }
h1 { font-size: clamp(2.8rem, 4.45vw, 4.7rem); letter-spacing: -.038em; line-height: 1.055; }
.hero p { font-size: 1.0625rem; color: var(--muted); margin: 20px auto 0; text-wrap: balance; }
search {
  display: flex; align-items: center; gap: 16px; margin: 28px auto 0; padding-inline: 22px 16px;
  width: min(600px, 100%); border-radius: 6px; border: 1px solid var(--line);
  box-shadow: 0 12px 32px -4px #0000001a, 0 2px 5px #0001;
}
search > svg { width: 23px; height: 23px; }
search:focus-within { border-color: var(--ink); }
search input { min-width: 0; flex: 1; height: 60px; }
search input:focus { outline: none; }
search input::placeholder { color: var(--muted); opacity: 1; }
search input::-webkit-search-cancel-button { display: none; }
kbd { color: var(--muted); border: 1px solid var(--line); padding: 2px 8px; font-size: .875rem; line-height: 1.35; border-radius: 4px; }
#clear, #close { width: 44px; height: 44px; display: grid; place-items: center; }
.catalogue { display: grid; gap: 22px clamp(30px, 4vw, 72px); align-items: start; }
.js .catalogue { grid-template-columns: clamp(150px, 12vw, 210px) 1fr; grid-template-rows: auto 1fr; }
.tools { display: flex; gap: 16px; align-items: center; justify-content: space-between; min-height: 44px; }
.js .tools, .js .themes, .js .kits, .js #empty { grid-column: 2; }
.tools h2 { font-weight: 550; margin-right: auto; }
#count { color: var(--muted); font-size: 1.125rem; font-weight: 400; }
#toggle { display: none; }
#types { grid-row: 1 / span 2; }
fieldset { border: 0; min-width: 0; }
legend { font-weight: 600; font-size: .9375rem; line-height: 44px; margin-bottom: 14px; }
fieldset label { display: flex; align-items: center; gap: 12px; min-height: 38px; font-size: .9375rem; color: var(--muted); }
fieldset label:hover, fieldset label:has(:checked) { color: var(--ink); }
input[type=checkbox] { width: 17px; height: 17px; margin: 0; accent-color: var(--ink); }
#types .reset { margin-top: 12px; font-size: .875rem; min-height: 44px; }
.devices, .views { display: flex; padding: 3px; background: var(--soft); border-radius: 6px; }
.devices label, .views label { display: grid; width: 44px; height: 38px; place-items: center; color: var(--muted); border-radius: 4px; position: relative; }
.views label { width: auto; padding-inline: 14px; font-size: .9375rem; font-weight: 500; white-space: nowrap; }
:is(.devices, .views) label:hover { color: var(--ink); }
#close:hover { background: var(--soft); }
:is(.devices, .views) label:has(:checked) { color: var(--ink); background: var(--page); box-shadow: 0 1px 3px #0002; }
:is(.devices, .views) input { position: absolute; inset: -3px 0; appearance: none; margin: 0; border-radius: inherit; }
.themes, .kits { list-style: none; display: grid; gap: 44px clamp(24px, 2.4vw, 42px); grid-template-columns: repeat(3, minmax(0, 1fr)); }
:is(.themes, .kits).pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.theme, .kit { min-width: 0; }
.cover {
  display: grid; position: relative; place-items: center; width: 100%; aspect-ratio: 8 / 5;
  border-radius: 8px; background: var(--soft); overflow: hidden; isolation: isolate;
}
.cover img { width: 100%; height: 100%; object-fit: cover; object-position: top; position: absolute; inset: 0; }
.cover .phone { width: 43%; height: auto; margin: 5% auto 0; border-radius: 8px; box-shadow: 0 6px 24px #0002; }
.cover > :is(b, span) { grid-area: 1 / 1; }
.cover b { font-weight: 500; padding: 16px; text-align: center; }
.cover::after { content: ""; position: absolute; inset: 0; border: 1px solid #0001; border-radius: inherit; }
.cover span {
  display: flex; gap: 12px; align-items: center; min-height: 46px; padding: 0 20px; border-radius: 5px;
  color: #111; background: white; font-size: .9375rem; font-weight: 500; z-index: 1; opacity: 0;
}
.cover span svg { width: 16px; }
.cover:focus-visible span { opacity: 1; }
.cover:focus-visible::after { background: #0004; }
@media (hover: hover) {
  .cover:hover::after { background: #0004; }
  .cover:hover span { opacity: 1; }
  .cover:hover img { scale: 1.025; }
}
@media (prefers-reduced-motion: no-preference) {
  .cover img { transition: scale .35s; }
  .cover::after, .cover span, .button { transition: background .2s, opacity .2s; }
}
.caption { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 16px; }
.caption h2 { font-size: 1.25rem; font-weight: 550; letter-spacing: -.02em; overflow-wrap: anywhere; }
.caption p { margin-top: 5px; font-size: .875rem; color: var(--muted); }
.download { font-size: .875rem; font-weight: 500; min-height: 44px; gap: 10px; }
.caption .download { border: 1px solid var(--line); padding-inline: 14px; border-radius: 5px; }
.caption .download:hover { border-color: currentColor; text-decoration: none; }
#empty, .notice { background: var(--soft); text-align: center; padding: 76px 18px; border-radius: 8px; }
#empty p { margin: 8px 0 24px; }
.reset.button { margin-inline: auto; }
#install { display: grid; grid-template-columns: 1fr 1.5fr; gap: 0 20px; border-top: 1px solid var(--line); margin-top: 80px; padding-block: 56px; }
#install h2 { grid-row: span 2; font-weight: 400; font-size: clamp(1.75rem, 2.75vw, 2.4rem); margin-bottom: 20px; letter-spacing: -.04em; }
#install p { max-width: 680px; margin-bottom: 8px; color: var(--muted); }
#install strong { color: var(--ink); font-weight: 500; }
footer { flex-wrap: wrap; padding-block: 20px 36px; font-size: .8125rem; color: var(--muted); }
footer nav { gap: 20px; font-size: inherit; }
footer a { gap: 5px; min-height: 44px; }
footer svg { width: 14px; }

html:has(dialog[open]) { overflow: hidden; }
dialog {
  width: min(96vw, 1760px); height: 94dvh; border: 0; padding: 0; max-width: 100%; max-height: 100%;
  color: inherit; background: var(--page); border-radius: 10px;
}
dialog[open] { display: grid; grid-template-rows: auto minmax(0, 1fr); }
dialog::backdrop { background: #0009; }
.preview-bar { display: grid; grid-template-columns: 1fr auto 1fr auto; gap: 18px; align-items: center; padding: 14px 18px 14px 28px; border-bottom: 1px solid var(--line); }
.preview-bar h2 { overflow-wrap: anywhere; }
#action { justify-self: end; }
#close { border-radius: 4px; }
.preview-body { display: grid; grid-template-columns: 1fr 320px; min-height: 0; }
.options { grid-column: 2; grid-row: 1; padding: 24px; overflow: auto; }
.options label, summary { font-size: .9375rem; font-weight: 500; }
.options label { display: block; margin-bottom: 18px; }
#installs { font-size: .875rem; line-height: 1.5; color: var(--muted); margin-bottom: 18px; }
#installs:empty { display: none; }
select { width: 100%; display: block; margin-top: 6px; height: 44px; font-size: 1rem; font-weight: 400; padding: 0 10px; border: 1px solid var(--line); border-radius: 5px; background: var(--page); }
summary { line-height: 44px; }
.info { font-size: .9rem; line-height: 1.55; color: var(--muted); overflow-wrap: anywhere; }
dl { margin-top: 20px; }
dl div { border-top: 1px solid var(--line); display: flex; gap: 8px; padding-block: 10px; justify-content: space-between; }
dt { flex: none; }
dd { text-align: right; color: var(--ink); }
.stage { overflow: auto; min-width: 0; background: var(--soft); padding: 3%; }
.stage:focus-visible { outline-offset: -3px; }
.stage img { display: block; width: 100%; margin-inline: auto; box-shadow: 0 4px 24px #0001; }
.stage .phone { max-width: 390px; }
.stage p:not(:empty) { text-align: center; padding-top: 40px; color: var(--muted); }
/* A render of the top of a longer page fades out above the notice that says so (gallery.ts). */
.stage img.cut { -webkit-mask-image: linear-gradient(#000 calc(100% - 96px), #0003); mask-image: linear-gradient(#000 calc(100% - 96px), #0003); }
.stage #ends { padding-top: 18px; color: var(--ink); font-size: .9375rem; font-weight: 500; }

@media (min-width: 900px) and (min-height: 540px) {
  #types { position: sticky; top: 16px; }
}
@media (max-width: 1170px) {
  .themes, .kits { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 899px) {
  header { min-height: 76px; }
  .js .catalogue { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto; gap: 16px; }
  .js .tools, .js .themes, .js .kits, .js #empty { grid-column: auto; }
  .tools { gap: 12px; }
  .js #toggle { display: flex; align-items: center; gap: 8px; min-height: 44px; font-size: .9375rem; }
  #types { display: none; grid-row: auto; padding-bottom: 16px; border-bottom: 1px solid var(--line); }
  .catalogue:has([aria-expanded=true]) #types { display: block; }
  fieldset { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 12px; }
  fieldset label { min-height: 44px; }
  legend { margin: 0; }
  dialog { width: 100%; height: 100dvh; border-radius: 0; }
  .preview-bar { gap: 8px; padding: 10px 12px 10px 16px; grid-template-columns: 1fr auto auto auto; }
  .preview-bar h2 { font-size: 1.2rem; }
  #action a { padding-inline: 14px; gap: 6px; }
  .preview-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .options { grid-column: 1; display: flex; gap: 0 12px; flex-wrap: wrap; padding: 12px 16px 0; max-height: 40dvh; }
  .options label { flex: 1; min-width: 0; margin: 0; }
  .options details, #installs { width: 100%; }
  #installs { margin: 0 0 8px; }
}
@media (max-width: 675px) {
  header { min-height: 70px; }
  .brand { gap: 5px; font-size: 1.125rem; }
  .brand svg { width: 35px; height: 23px; }
  header nav a:first-child, kbd { display: none; }
  header .button { white-space: nowrap; padding-inline: 14px; min-height: 44px; gap: 8px; font-size: .875rem; }
  .hero { padding-block: 44px; }
  h1 { font-size: clamp(2.6rem, 10vw, 3.1rem); }
  .hero p { font-size: 1rem; margin-top: 16px; }
  search { margin-top: 24px; padding-inline: 14px 6px; gap: 10px; }
  search input { height: 54px; }
  .tools h2 { font-size: 1.2rem; }
  #count { font-size: 1rem; }
  .themes, .kits, :is(.themes, .kits).pair { grid-template-columns: minmax(0, 1fr); gap: 32px; }
  .tools { flex-wrap: wrap; }
  .views { order: -1; flex-basis: 100%; }
  .views label { flex: 1; }
  .caption { padding-top: 12px; }
  #install { display: block; margin-top: 50px; padding-block: 36px; }
  #install h2 { font-size: 1.625rem; }
  footer { gap: 4px; }
  .preview-bar { gap: 2px; }
  #action a { font-size: 0; min-height: 44px; width: 44px; padding: 0; gap: 0; justify-content: center; }
  #action svg { width: 20px; height: 20px; }
}
@media (max-width: 379px) {
  :root { --gutter: 16px; }
  .brand span span, header .button svg { display: none; }
  #toggle { width: 44px; justify-content: center; }
  #toggle span { position: absolute; clip-path: inset(50%); }
  #toggle:has(.active) { background: var(--soft); border-radius: 6px; }
  .tools { gap: 4px; }
  .caption .download { padding-inline: 10px; }
  footer nav { gap: 12px; }
}
`;
