/**
 * A theme's foundations sheet: one page that shows everything a theme sets before any component is designed on it.
 * The colours with their contrast pairs measured, every text style as a specimen, the space, radius, border and shadow
 * scales, and the core classes the base stylesheet styles (buttons, links, rich text, a light card) on each ground a
 * section can paint: the page, the soft one, the dark one and the brand one. `npm run foundations` renders it with the
 * stylesheets a generated site gets and photographs it; the `/new-theme` skill shows it to the author at its
 * foundations gate.
 *
 * The page's own scaffolding is drawn in `fs-*` classes on the theme's tokens, so the sheet itself changes with the
 * theme. Grounds are marked the way components mark them (a class ending in `--tone-<tone>`, docs/SVELTE.md), so the
 * base stylesheet paints what sits on them exactly as it does in a section.
 */
import type { TokenDef } from '@shared/types';
import { evaluatePairs, formatRatio, type ContrastPair } from '@shared/contrast';
import { tokenVar } from '@shared/styles';
import { CORE_TOKEN_IDS } from './core-contract';
import { LEAD_TARGET_CHARS, PROSE_TARGET_CHARS, measureEm } from './text-measurement';

/** What the sheet needs from a theme: an authored pack has all of it. */
export interface SheetTheme {
  id: string;
  name: string;
  description?: string;
  tokens: TokenDef[];
  contrastPairs?: ContrastPair[];
}

/** The grounds a section paints, each with the class suffix the base stylesheet reads and its colours. */
export const SHEET_GROUNDS = [
  { tone: 'default', label: 'Page', bg: 'color.background', ink: 'color.text' },
  { tone: 'muted', label: 'Soft background', bg: 'color.surface-alt', ink: 'color.text' },
  { tone: 'inverse', label: 'Dark', bg: 'color.inverse', ink: 'color.on-inverse' },
  { tone: 'brand', label: 'Brand', bg: 'color.brand', ink: 'color.on-brand' }
] as const;

const esc = (s: unknown): string => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** A token's custom property as the generator names it: every run of other characters becomes `-`, so it is safe in CSS. */
const v = (id: string) => `var(${tokenVar(id)})`;

/** A token's value as the author wrote it: a reference to another token, a text style's parts, or the literal. */
function shown(value: unknown): string {
  if (value && typeof value === 'object') {
    if ('token' in value) return `→ ${(value as { token: string }).token}`;
    return Object.entries(value as Record<string, unknown>)
      .map(([k, x]) => `${k} ${x && typeof x === 'object' && 'token' in x ? (x as { token: string }).token : x}`)
      .join(' · ');
  }
  return String(value);
}

/**
 * The body face's average character width, measured in the browser from the theme's own `text.body` style
 * (scripts/foundations.ts), with the font size and family it was measured at and the viewport width it was read at.
 */
export interface FaceMetrics {
  emPerChar: number;
  fontSize: number;
  family: string;
  viewport: number;
  /** False when the stack's faces did not all load, so a fallback may have drawn the sample. */
  loaded?: boolean;
}

/** The text-style declarations for a `text.*` token, through its custom properties. */
export const textStyle = (id: string) => {
  const p = (field: string) => `var(${tokenVar(id)}-${field})`;
  return `font-family:${p('family')};font-size:${p('size')};line-height:${p('line-height')};font-weight:${p('weight')};letter-spacing:${p('tracking')};text-transform:${p('transform')}`;
};

/** Specimen copy for each text style: plain words a site might really use, never lorem ipsum. */
const SPECIMEN: Record<string, string> = {
  'text.display': 'Made with care',
  'text.h1': 'A page title of a few words',
  'text.h2': 'A section heading that may wrap',
  'text.h3': 'A card or question heading',
  'text.lead': 'A lead paragraph sets up the section in a sentence or two, at a size that reads before the body does.',
  'text.body': 'Body text carries the detail. It has to stay comfortable over a few lines, at a measure of sixty to seventy characters, in every language the site is written in.',
  'text.small': 'Small print: a caption, a footnote, a date.',
  'text.eyebrow': 'Eyebrow label',
  'text.stat': '1,284',
  'text.button': 'Button label'
};

function group(tokens: TokenDef[], name: TokenDef['group']): TokenDef[] {
  return tokens.filter((t) => t.group === name);
}

function colourSection(tokens: TokenDef[]): string {
  const swatches = group(tokens, 'color')
    .map(
      (t) => `<li class="fs-swatch"><span class="fs-swatch__chip" style="background:${v(t.id)}"></span><span class="fs-swatch__name">${esc(t.label)}</span><code class="fs-code">${esc(t.id)}</code><code class="fs-code">${esc(shown(t.value))}</code></li>`
    )
    .join('');
  return `<section class="fs-part"><h2 class="fs-heading">Colour</h2><ul class="fs-swatches">${swatches}</ul></section>`;
}

function contrastSection(theme: SheetTheme): string {
  const results = evaluatePairs(theme.tokens, theme.contrastPairs ?? []);
  if (!results.length) return `<section class="fs-part"><h2 class="fs-heading">Contrast</h2><p class="fs-note">This theme declares no contrast pairs (contrast.ts).</p></section>`;
  const rows = results
    .map((r) => {
      if (r.status === 'unknown') return `<tr class="fs-unknown"><td>${esc(r.pair.use)}</td><td colspan="3">Not measurable here (a colour that is a var(), currentcolor or missing).</td></tr>`;
      const verdict = r.status === 'fail' ? 'Fails' : 'Passes';
      return `<tr class="${r.status === 'fail' ? 'fs-fail' : ''}"><td>${esc(r.pair.use)}</td><td><span class="fs-pair" style="color:${esc(r.fg)};background:${esc(r.bg)}">Aa</span></td><td class="fs-num">${esc(formatRatio(r.ratio))}:1 / ${esc(r.min)}:1</td><td>${verdict}</td></tr>`;
    })
    .join('');
  const failing = results.filter((r) => r.status === 'fail').length;
  return `<section class="fs-part"><h2 class="fs-heading">Contrast</h2><p class="fs-note">${results.length} pairs from contrast.ts, ${failing ? `<strong>${failing} failing</strong>` : 'none failing'}.</p><div class="fs-scroll"><table class="fs-table"><thead><tr><th>Use</th><th>Sample</th><th>Ratio / needed</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

/** The body face's width and the prose and lead measures it gives (DESIGN.md §3.1), or where they come from. */
function measureBlock(face?: FaceMetrics): string {
  if (!face) return `<div class="fs-measure"><p class="fs-note">The body face's average character width, and the prose and lead measures it gives, are measured from <code class="fs-code">text.body</code> when <code class="fs-code">npm run foundations</code> draws this sheet.</p></div>`;
  const w = face.emPerChar.toFixed(3);
  // The first family of the computed stack, quoted or not: a quoted name may hold a comma.
  const first = /^\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^,]*))/.exec(face.family);
  const family = (first?.[1] ?? first?.[2] ?? first?.[3] ?? face.family).trim();
  return `<div class="fs-measure"><span class="fs-swatch__name">Measure</span><dl class="fs-measure__list"><div><dt>Body face</dt><dd><strong class="fs-measure__value">${w} em</strong> a character: ${esc(family)} at ${esc(face.fontSize.toFixed(1))} px, read at ${face.viewport} px${face.loaded === false ? ` <strong class="fs-fail">(the face did not load: a fallback may have drawn it)</strong>` : ''}</dd></div><div><dt>Prose</dt><dd><strong class="fs-measure__value">${measureEm(PROSE_TARGET_CHARS, face.emPerChar).toFixed(1)}em</strong> for ${PROSE_TARGET_CHARS} characters on the median line</dd></div><div><dt>Lead</dt><dd><strong class="fs-measure__value">${measureEm(LEAD_TARGET_CHARS, face.emPerChar).toFixed(1)}em</strong> for ${LEAD_TARGET_CHARS} characters</dd></div></dl><p class="fs-note">Characters × width ÷ 0.95, the share of the box a median line fills.</p></div>`;
}

function typeSection(tokens: TokenDef[], face?: FaceMetrics): string {
  const rows = group(tokens, 'text')
    .map(
      (t) =>
        `<div class="fs-type"><div class="fs-type__meta"><span class="fs-swatch__name">${esc(t.label)}</span><code class="fs-code">${esc(t.id)}</code><code class="fs-code">${esc(shown(t.value))}</code></div><p class="fs-type__sample" style="${textStyle(t.id)}">${esc(SPECIMEN[t.id] ?? t.label)}</p></div>`
    )
    .join('');
  const fonts = group(tokens, 'font')
    .map((t) => `<li><span class="fs-swatch__name" style="font-family:${v(t.id)}">${esc(t.label)}: Aa Bb Gg 0123</span> <code class="fs-code">${esc(t.id)}</code> <code class="fs-code">${esc(shown(t.value))}</code></li>`)
    .join('');
  return `<section class="fs-part"><h2 class="fs-heading">Type</h2><ul class="fs-fonts">${fonts}</ul>${measureBlock(face)}${rows}</section>`;
}

function scaleSection(tokens: TokenDef[]): string {
  const space = group(tokens, 'space')
    .map((t) => `<li class="fs-scale"><span class="fs-scale__label"><code class="fs-code">${esc(t.id)}</code> <code class="fs-code">${esc(shown(t.value))}</code></span><span class="fs-bar" style="inline-size:${v(t.id)}"></span></li>`)
    .join('');
  const radius = group(tokens, 'radius')
    .map((t) => `<li class="fs-shape"><span class="fs-shape__box" style="border-radius:${v(t.id)}"></span><code class="fs-code">${esc(t.id)}</code></li>`)
    .join('');
  const border = group(tokens, 'border')
    .map((t) => `<li class="fs-shape"><span class="fs-shape__box fs-shape__box--plain" style="border:${v(t.id)}"></span><code class="fs-code">${esc(t.id)}</code></li>`)
    .join('');
  const shadow = group(tokens, 'shadow')
    .map((t) => `<li class="fs-shape"><span class="fs-shape__box fs-shape__box--card" style="box-shadow:${v(t.id)}"></span><code class="fs-code">${esc(t.id)}</code></li>`)
    .join('');
  const container = group(tokens, 'container')
    .map((t) => `<li class="fs-scale"><span class="fs-scale__label"><code class="fs-code">${esc(t.id)}</code> <code class="fs-code">${esc(shown(t.value))}</code></span></li>`)
    .join('');
  return `<section class="fs-part"><h2 class="fs-heading">Space, shape and depth</h2><ul class="fs-scales">${space}</ul><ul class="fs-shapes">${radius}${border}${shadow}</ul><ul class="fs-scales">${container}</ul></section>`;
}

/** The core classes on one ground, as a section on that tone would show them. */
function groundBand(theme: SheetTheme, ground: (typeof SHEET_GROUNDS)[number]): string {
  const light = ground.tone === 'brand' ? '<a class="so-btn so-btn--light" href="#">Light button</a>' : '';
  return `<section class="so-section fs-band fs-band--tone-${ground.tone}" style="background:${v(ground.bg)};color:${v(ground.ink)}">
  <div class="fs-band__inner">
    <p class="fs-eyebrow">${esc(ground.label)} ground</p>
    <h2 class="fs-band__title">${esc(theme.name)} on the ${esc(ground.label.toLowerCase())}</h2>
    <p class="fs-band__lead">A lead sentence in the ground's ink, then body text with <a class="so-link" href="#">an inline link</a> in it, the way a section would set them.</p>
    <div class="fs-actions"><a class="so-btn so-btn--primary" href="#">Primary action</a><a class="so-btn so-btn--secondary" href="#">Secondary</a>${light}<a class="so-btn so-btn--text" href="#">Text button</a></div>
    <ul class="so-rich so-rich--check fs-list"><li>A checked list item</li><li>Another, which may run long enough to wrap onto a second line on a phone</li></ul>
    <div class="so-surface fs-card"><h3 class="fs-card__title">A light card inside it</h3><p class="fs-card__text">Cards keep the theme's own colours on any ground: <a class="so-link" href="#">a link</a> and a button.</p><a class="so-btn so-btn--primary" href="#">Card action</a></div>
  </div>
</section>`;
}

/** The sheet's own scaffolding, on the theme's tokens. */
const SHEET_CSS = `
.fs-head, .fs-part { max-inline-size: ${v('container.content')}; margin-inline: auto; padding-inline: ${v('container.gutter')}; padding-block: ${v('space.2xl')} 0; }
.fs-title { ${textStyle('text.h1')}; margin: 0 0 ${v('space.xs')}; }
.fs-heading { ${textStyle('text.h2')}; margin: 0 0 ${v('space.lg')}; }
.fs-note, .fs-code, .fs-swatch__name { ${textStyle('text.small')}; }
.fs-note { color: ${v('color.muted')}; margin: 0 0 ${v('space.md')}; }
.fs-code { font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace; color: ${v('color.muted')}; overflow-wrap: anywhere; }
.fs-swatch__name { font-weight: 600; }
.fs-swatches { list-style: none; padding: 0; margin: 0; display: grid; gap: ${v('space.md')}; grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr)); }
.fs-swatch { display: flex; flex-direction: column; gap: ${v('space.2xs')}; }
.fs-swatch__chip { block-size: 4rem; border-radius: ${v('radius.sm')}; border: ${v('border.default')}; }
.fs-scroll { overflow-x: auto; }
.fs-table { border-collapse: collapse; inline-size: 100%; ${textStyle('text.small')}; }
.fs-table th, .fs-table td { text-align: start; padding: ${v('space.xs')} ${v('space.sm')}; border-block-end: ${v('border.default')}; }
.fs-fail td { color: ${v('color.error')}; font-weight: 600; }
.fs-num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.fs-pair { display: inline-block; padding: 0 ${v('space.xs')}; border-radius: ${v('radius.sm')}; font-weight: 600; }
.fs-fonts { list-style: none; padding: 0; margin: 0 0 ${v('space.lg')}; display: grid; gap: ${v('space.xs')}; }
.fs-measure { display: grid; gap: ${v('space.xs')}; padding-block: ${v('space.md')}; border-block-start: ${v('border.default')}; }
.fs-measure__list { margin: 0; display: grid; gap: ${v('space.2xs')}; ${textStyle('text.small')}; }
.fs-measure__list div { display: flex; flex-wrap: wrap; gap: ${v('space.sm')}; }
.fs-measure__list dt { min-inline-size: 6rem; font-weight: 600; }
.fs-measure__list dd { margin: 0; }
.fs-measure__value { font-variant-numeric: tabular-nums; }
.fs-measure .fs-note { margin: 0; }
.fs-type { display: grid; gap: ${v('space.xs')}; padding-block: ${v('space.md')}; border-block-start: ${v('border.default')}; }
.fs-type__meta { display: flex; flex-wrap: wrap; gap: ${v('space.sm')}; align-items: baseline; }
.fs-type__sample { margin: 0; max-inline-size: 38em; }
.fs-scales, .fs-shapes { list-style: none; padding: 0; margin: 0 0 ${v('space.xl')}; display: grid; gap: ${v('space.xs')}; }
.fs-scale { display: grid; grid-template-columns: minmax(8rem, 14rem) 1fr; gap: ${v('space.sm')}; align-items: center; }
.fs-bar { block-size: ${v('space.sm')}; background: ${v('color.brand')}; border-radius: ${v('radius.sm')}; max-inline-size: 100%; }
.fs-shapes { grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: ${v('space.lg')}; }
.fs-shape { display: flex; flex-direction: column; gap: ${v('space.xs')}; }
.fs-shape__box { block-size: 5rem; background: ${v('color.surface-alt')}; }
.fs-shape__box--plain { background: ${v('color.surface')}; }
.fs-shape__box--card { background: ${v('color.surface')}; border-radius: ${v('radius.md')}; }
.fs-bands { margin-block-start: ${v('space.2xl')}; }
.fs-band { padding-block: ${v('space.section')}; padding-inline: ${v('container.gutter')}; }
.fs-band__inner { max-inline-size: ${v('container.content')}; margin-inline: auto; display: grid; gap: ${v('space.md')}; }
.fs-eyebrow { ${textStyle('text.eyebrow')}; margin: 0; }
.fs-band__title { ${textStyle('text.h2')}; margin: 0; max-inline-size: 20em; }
.fs-band__lead { ${textStyle('text.lead')}; margin: 0; max-inline-size: 36em; }
.fs-actions { display: flex; flex-wrap: wrap; gap: ${v('space.sm')}; align-items: center; margin-block-start: ${v('space.sm')}; }
.fs-list { margin: 0; }
.fs-card { background: ${v('color.surface')}; color: ${v('color.text')}; border: ${v('border.default')}; border-radius: ${v('radius.md')}; padding: ${v('space.lg')}; display: grid; gap: ${v('space.sm')}; justify-items: start; max-inline-size: 28rem; }
.fs-card__title { ${textStyle('text.h3')}; margin: 0; }
.fs-card__text { ${textStyle('text.body')}; margin: 0; }
`;

/** The sheet: its own stylesheet (to follow the theme's) and its body, with the body face's width once it is measured. */
export function foundationsSheet(theme: SheetTheme, face?: FaceMetrics): { css: string; body: string } {
  const missing = CORE_TOKEN_IDS.filter((id) => !theme.tokens.some((t) => t.id === id));
  const warning = missing.length ? `<p class="fs-note fs-fail">Missing core tokens (the theme contract): ${missing.map(esc).join(', ')}</p>` : '';
  const body = `<main id="main"><header class="fs-head"><p class="fs-eyebrow">Foundations</p><h1 class="fs-title">${esc(theme.name)}</h1>${theme.description ? `<p class="fs-note">${esc(theme.description)}</p>` : ''}${warning}</header>
${colourSection(theme.tokens)}
${contrastSection(theme)}
${typeSection(theme.tokens, face)}
${scaleSection(theme.tokens)}
<div class="fs-bands">${SHEET_GROUNDS.map((g) => groundBand(theme, g)).join('\n')}</div></main>`;
  return { css: SHEET_CSS, body };
}
