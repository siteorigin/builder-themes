/* Barrow's base stylesheet: Foundation's core classes (the theme contract), drawn flat: no resting shadow on buttons, small radii. */
/** Every text style the themes define, whose metrics the base stylesheet adjusts for other scripts. */
const TEXT_STYLES = ['display', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'eyebrow', 'stat', 'button', 'shop-name', 'navigation', 'card-title', 'price'];
/** A class ending in `suffix` anywhere in an element's class list (a component's scoped class may follow it). */
const ends = (suffix: string) => `:is([class$='${suffix}'], [class*='${suffix} '])`;

/**
 * Where a section paints a dark or brand ground, the colours drawn straight on it (focus rings, links, text buttons,
 * check marks and the primary button's fill) switch to the ground's own text colour, which the theme keeps readable
 * there. Sections and the light cards inside them start afresh, so a white card in a dark section keeps the theme's
 * colours. The cards are known by their list-item part names (features cards) or by so-surface (pricing plans,
 * contact methods), which a copy of the section keeps, in the part class the generator writes first; the sections'
 * transparent listing cards are not list items, and a code component's own list items keep the ground's colours.
 * A Call to action, whose tone paints its panel rather than its band, sets these on its own panel.
 * The ground's colour itself is the fill of a runtime table's pinned row headings (--so-table-pin-fill), which must
 * hide the values scrolling under them: a soft, dark or brand ground's own colour, and the page's elsewhere.
 * All four lists match with no specificity, in this order: light, soft, dark, brand.
 */
const SURFACES = `:where(
  [class*='--tone-']:not(.facts--tone-default), .so-surface,
  .so-form, .so-overlay
) {
  --so-surface-ink: initial; --so-surface-ink-text: initial; --so-surface-ink-hover: initial; --so-table-pin-fill: initial;
  --so-surface-ink-secondary: initial; --so-surface-ink-secondary-edge: initial;
}
:where(${ends('--tone-muted')}) { --so-table-pin-fill: var(--so-color-surface-alt); }
:where(${ends('--tone-inverse')}) {
  --so-surface-ink: var(--so-color-on-inverse);
  --so-surface-ink-text: var(--so-color-inverse);
  --so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
  --so-table-pin-fill: var(--so-color-inverse);
  --so-surface-ink-secondary: currentColor;
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
}
:where(${ends('--tone-brand')}) {
  --so-surface-ink: var(--so-color-on-brand);
  --so-surface-ink-text: var(--so-color-brand-strong);
  --so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
  --so-table-pin-fill: var(--so-color-brand);
  --so-surface-ink-secondary: currentColor;
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
}`;


/**
 * A section's root (any component's, in any copy of it) whose tone paints the whole band, untouched by the placement's
 * own styles (which could give it another ground). A Call to action's tone colours its panel, not its band, so it is
 * never taken for a neighbour on the same ground.
 */
const SECTION_ROOT = `section.so-section:not([class*='so-o-'], .cta, .section--width-inset)`;
/**
 * Two neighbouring sections on the same tone, the second of which joins the first one's band, unless the first keeps no
 * padding or the second's author chose its room: a spacing or height option other than the standard one (a Section's
 * Compact, Spacious, Medium, Tall or Fills the screen, whose content is placed within that room), or padding of its own
 * (any style the placement sets on its root gives it an `so-o-` class, which SECTION_ROOT leaves out). The author's
 * choice is the one a reader of the inspector sees, so it is the one that holds.
 */
const EXPLICIT_SPACING = `:is([class*='--spacing-']:not(${ends('--spacing-default')}), [class*='--height-']:not(${ends('--height-default')}))`;
const SAME_TONE = ['default', 'muted', 'campaign', 'inverse', 'brand']
  .map((tone) => `${SECTION_ROOT}${ends(`--tone-${tone}`)}:not(${ends('--spacing-none')}, ${ends('--spacing-shelf')}, [class*='hero--layout-'], [class*='intro--pictured']) + ${SECTION_ROOT}${ends(`--tone-${tone}`)}:not(${EXPLICIT_SPACING})`)
  .join(',\n');

/**
 * Every tab's panel shown at once, each under its tab's label, without the row of tabs: in print, and on screen inside
 * `root` where no script runs. (Pricing's billing switch leaves itself out in both, in its own styles.)
 */
const ALL_PANELS = (root = '') => {
  const r = root ? `${root} ` : '';
  return `  ${r}.so-tablist:not(#so-print) { display: none !important; }
  ${r}[role='tabpanel'][data-tab-label]:not([data-tab-label=''])::before {
    content: attr(data-tab-label); display: block; grid-column: 1 / -1; flex-basis: 100%;
    margin-block-end: 0.5em; font-weight: 600;
  }
  ${r}[role='tabpanel'] + [role='tabpanel'] { margin-block-start: 1.5em; }`;
};

/**
 * The reset, document defaults and primitive styles every built-in theme shares: the buttons, links and check lists,
 * the colours drawn on dark and brand grounds, the image viewer, the carousel controls, reduced motion and print.
 * A theme's stylesheet starts with its own title line, then this, then any rules of its own.
 */
import { EMPTY_BAG, EMPTY_BOX, EMPTY_JAR, EMPTY_RAIL, EMPTY_TABLE } from './empty-cart';
import { MISSING_CUP, MISSING_DROP, MISSING_SHIRT, MISSING_STOOL, MISSING_TAPE } from './not-found';
export const SHARED_BASE_CSS = `*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scroll-behavior: smooth; }
/* A placement's styles for a code component are important; ":not(#so-motion)" (an id no element has) gives the
   reduced-motion rule an id's weight, so it still wins over them. A duration alone would set every property of every
   element moving, its type size among them, and a page could be drawn for a moment at a size it was leaving: so only
   an element that names what it moves has anything to move. */
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } *, ::before, ::after { transition-property: none; } :not(#so-motion), :not(#so-motion)::before, :not(#so-motion)::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }
body {
  margin: 0;
  background: var(--so-color-background);
  color: var(--so-color-text);
  font-family: var(--so-font-body);
  font-size: var(--so-text-body-size);
  line-height: var(--so-text-body-line-height);
  /* A word wider than its box (a display heading or an email address at a visitor's enlarged text size) breaks
     instead of pushing the page sideways. Unlike break-word, anywhere also lets flex and fit-content boxes
     shrink below that word. Text that fits wraps exactly as before. */
  overflow-wrap: anywhere;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}
h1, h2, h3, h4, h5, h6, p, figure, blockquote, dl, dd { margin: 0; }
/* A word too long for its line (a German compound in a display heading) hyphenates where the page's language allows,
   in browsers with a dictionary for it. Only words of 12 letters or more, at least 5 from either end, so a shorter
   word still moves to the next line whole; the body's overflow-wrap stays the last resort. */
h1, h2, h3, h4, h5, h6 { font-weight: inherit; font-size: inherit; text-wrap: balance; hyphens: auto; hyphenate-limit-chars: 12 5 5; }
/* Narrow boxes that hold a word or two, a submenu link or a table cell, hyphenate long words on the same terms. */
nav, th, td { hyphens: auto; hyphenate-limit-chars: 12 5 5; }
/* A table's columns are sized to their longest word (an ingredient's INCI name), so a word breaks only where a
   dictionary hyphenates it or the table truly has no room, never mid-word in a column that could have widened. */
th, td { overflow-wrap: break-word; }
/* WebKit (the only engine with the prefixed hyphenation limits) breaks at a word's first hyphenation point even when
   the letters before it are wider than the line, and never wraps those letters, so at an enlarged text size a heading
   ran past the page's edge. Its headings, navigation and table cells wrap long words by the body's overflow-wrap alone. */
@supports (-webkit-hyphenate-limit-before: 5) {
  h1, h2, h3, h4, h5, h6 { -webkit-hyphens: manual; hyphens: manual; }
  nav, th, td { -webkit-hyphens: manual; hyphens: manual; }
}
p { text-wrap: pretty; }
/* What a component's own state hides (a tab's panel while another is chosen, a step that is not open, the other
   billing period), while scripts run: without them its buttons do nothing, so everything shows. Hidden on screen
   only, so printing shows each panel; an id no element has (#so-print) outweighs a placement's own styles. */
@media not print { .so-js .so-state-off:not(#so-print) { display: none !important; } }
.so-js .so-choice-off:not(#so-print) { display: none !important; }
/* Right-to-left text drops Latin tracking and capitals. In scripts with joining letters,
   tracking would pull them apart. Chinese, Japanese and Korean take no Latin tracking either, and their
   labels keep the full size of Barrow's small text. Set on the text tokens, so every component follows. */
:root:is(:dir(rtl), :lang(zh), :lang(ja), :lang(ko)) {
  ${TEXT_STYLES.map((t) => `--so-text-${t}-tracking: 0;`).join(' ')}
}
:root:dir(rtl) { ${TEXT_STYLES.map((t) => `--so-text-${t}-transform: none;`).join(' ')} }
/* Headings in Chinese, Japanese and Korean break only where a line may; Korean keeps its words whole. */
:is(:lang(zh), :lang(ja), :lang(ko)) :is(h1, h2, h3, h4, h5, h6) { line-break: strict; }
:lang(ko) :is(h1, h2, h3, h4, h5, h6, p) { word-break: keep-all; }
/* Arabic letterforms run taller and deeper than Latin, and CJK text reads better a little looser: reading text
   opens its leading for both. Keep the marks on one line of a large title clear of the next. */
:root:is(:lang(ar), :lang(fa), :lang(ur), :lang(zh), :lang(ja), :lang(ko)) {
  --so-text-display-line-height: 1.25; --so-text-stat-line-height: 1.25; --so-text-shop-name-line-height: 1.25;
  --so-text-h1-line-height: 1.3; --so-text-h2-line-height: 1.3; --so-text-button-line-height: 1.4;
}
:root:is(:lang(ar), :lang(fa), :lang(ur)) { --so-text-body-line-height: 1.8; --so-text-lead-line-height: 1.8; }
:root:is(:lang(zh), :lang(ja), :lang(ko)) { --so-text-body-line-height: 1.75; --so-text-lead-line-height: 1.75; }
:is(:lang(zh), :lang(ja), :lang(ko)) p { line-break: strict; }
/* Japanese headings break between phrases where the browser can find them, so a particle never starts a line. */
:lang(ja) :is(h1, h2, h3, h4, h5, h6, p) { word-break: auto-phrase; }
ul, ol { margin: 0; padding: 0; list-style: none; }
img, svg { display: block; max-width: 100%; }
a { color: inherit; }
/* A phone number or email address keeps its own order inside right-to-left text: what the link says decides which
   way it runs, so "+1 555 0134" reads left to right while an Arabic "Call us" still reads right to left. */
a:is([href^='tel:' i], [href^='mailto:' i]) { unicode-bidi: plaintext; }
address, cite { font-style: normal; }
/* Jump links land 1rem below the sticky site header instead of under it. The header publishes the height it
   occupies (0 when it does not stick); before it has, the default assumes one 72px row. */
[id] { scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 1rem); }
/* So does whatever takes focus, even when it is already on screen behind the header. The header's own controls are
   left out, so moving through them never moves the page (which is why this is a margin on the target: scroll
   padding on the page would move it for them too), and so is a dialog's content, which the header never covers. */
:where(:focus:not(.so-header *, dialog *)) { scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 1rem); }
/* Dark and brand sections set the colours drawn on them (--so-surface-ink and its pair); elsewhere the theme's own apply. */
${SURFACES}
:focus-visible { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; border-radius: 4px; }
::selection { background: color-mix(in srgb, var(--so-color-brand) 22%, transparent); }

/* Moved up by its own height, so it stays out of sight at any text size until it is focused. */
.so-skip-link { position: absolute; inset-inline-start: 12px; top: 12px; transform: translateY(calc(-100% - 24px)); z-index: 100; padding: 10px 16px; border-radius: var(--so-radius-sm); background: var(--so-color-text); color: var(--so-color-background); text-decoration: none; }
.so-skip-link:focus { transform: none; }

.so-rich > * + * { margin-top: 1em; }
/* Inline links take the surrounding text colour, so they stay readable on every section tone. */
.so-rich a { color: inherit; text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.2em; text-decoration-color: color-mix(in srgb, currentColor 45%, transparent); transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1); }
.so-rich a:hover { text-decoration-color: currentColor; text-decoration-thickness: max(2px, 0.125em); }
.so-rich h3 { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.so-rich h4 { font-family: var(--so-text-h4-family); font-size: var(--so-text-h4-size); line-height: var(--so-text-h4-line-height); font-weight: var(--so-text-h4-weight); letter-spacing: var(--so-text-h4-tracking); text-transform: var(--so-text-h4-transform); }
.so-rich blockquote { padding-inline-start: 1em; border-inline-start: 3px solid color-mix(in srgb, currentColor 28%, transparent); }
.so-rich--number { padding-inline-start: 1.5em; list-style: decimal; display: grid; gap: 0.65em; }
.so-rich--number > * + * { margin-top: 0; }

.so-link { color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-btn-bg, none); text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.2em; text-decoration-color: color-mix(in srgb, currentColor 45%, transparent); transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1); }
/* A text link answers the pointer with a fuller, thicker underline, scaled with the text it sits in. */
:is(a, button).so-link:hover { text-decoration-color: currentColor; text-decoration-thickness: max(2px, 0.125em); }

.so-plain-link { background: var(--so-btn-bg, none); text-decoration: none; }
.so-plain-link:hover { text-decoration: underline; text-underline-offset: 3px; }
/* A button that changes what a component shows (a tab, a disclosure) while looking like a link. */
:where(button:is(.so-link, .so-plain-link)) { padding: 0; border: 0; font: inherit; text-align: inherit; cursor: pointer; }
:where(button.so-plain-link) { color: inherit; }
/* A link's icon beside its label. Buttons space it with their own gap; text links (and a link left without a
   destination, shown as plain text) sit it on the line with a margin. */
:not(.so-btn) > .so-link__icon { display: inline-block; vertical-align: -0.18em; }
:not(.so-btn) > .so-link__icon--start { margin-inline-end: 0.35em; }
:not(.so-btn) > .so-link__icon--end { margin-inline-start: 0.35em; }
/* A whole card as one link: it keeps the card's own layout and colours (any rule on the card wins). */
:where(.so-card-link) { display: block; color: inherit; text-decoration: none; }
/* A thumbnail that opens full size (a gallery photo): a badge in its corner says so, on touch screens too. */
.so-action--image { position: relative; cursor: zoom-in; }
.so-action--image::after {
  content: ''; position: absolute; inset-block-start: 0.6rem; inset-inline-end: 0.6rem; width: 2.25rem; height: 2.25rem; border-radius: 50%;
  background: rgb(15 15 18 / 0.6) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7'/%3E%3C/svg%3E") center / 1.05rem no-repeat;
  pointer-events: none; transition: background-color 160ms ease;
}
.so-action--image:hover::after { background-color: rgb(15 15 18 / 0.82); }

/* A component's dialog or drawer (where each one sits is the generated components stylesheet's): the page's own
   colours and type on a raised surface over a dimmed page, whatever section it sits in (see SURFACES). A drawer runs to
   the screen's edge, so only a dialog is rounded. A component's own styles for it win. */
.so-overlay {
  padding: var(--so-space-lg); border: 0; border-radius: var(--so-radius-md);
  background: var(--so-color-background); color: var(--so-color-text); box-shadow: var(--so-shadow-lg);
}
.so-overlay:where(.so-overlay--drawer-start, .so-overlay--drawer-end, .so-overlay--drawer-bottom) { border-radius: 0; }
.so-overlay::backdrop { background: rgb(12 12 14 / 0.55); }

/* The full-size image viewer: the whole screen, the image as large as it fits, and Close and the arrows in easy reach.
   The page behind it does not scroll while it is open. */
html:has(.so-viewer[open]) { overflow: hidden; }
.so-viewer {
  /* Close and the arrows keep a 44 px target but stop growing with the visitor's text size once the screen is small,
     and the padding follows the screen's shorter side, so enlarged text leaves the photo its room. */
  --so-viewer-control: max(44px, min(2.75rem, 12vmin)); --so-viewer-nav-gap: 1.25rem; --so-viewer-figure-gap: 0.75rem;
  width: 100%; max-width: none; height: 100%; height: 100dvh; max-height: none; margin: 0; padding: clamp(min(0.75rem, 12px), 3vmin, min(1.5rem, 24px));
  border: 0; background: rgb(12 12 14 / 0.94); color: #f4f4f5; font-family: var(--so-font-body);
}
/* One column no wider than the screen: nothing inside can widen the viewer and make it pan sideways. */
.so-viewer[open] { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 0.5rem; }
.so-viewer::backdrop { background: rgb(0 0 0 / 0.5); }
.so-viewer__close, .so-viewer__step {
  display: grid; place-items: center; width: var(--so-viewer-control); height: var(--so-viewer-control); padding: 0; border: 0; border-radius: 50%;
  background: rgb(255 255 255 / 0.12); color: inherit; cursor: pointer;
}
.so-viewer__close { justify-self: end; }
.so-viewer__close:hover, .so-viewer__step:hover { background: rgb(255 255 255 / 0.24); }
.so-viewer svg { width: min(1.4rem, 28px); height: min(1.4rem, 28px); fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.so-viewer :focus-visible { outline-color: #fff; }
/* The photo takes the room the controls leave it. A caption sits just under it, and the two rest on the arrows below, so
   the picture, its words and the way on read as one, and a photo keeps its place as a gallery steps past captions; a
   photo alone, with neither, is centred. The caption takes at most half the figure and scrolls within it, so a long
   caption never squeezes the photo away. */
.so-viewer__figure {
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); grid-auto-rows: fit-content(max(0px, 50% - var(--so-viewer-figure-gap)));
  place-items: center; gap: var(--so-viewer-figure-gap); min-height: 0;
}
.so-viewer__img { align-self: end; width: auto; height: auto; max-width: 100%; max-height: 100%; object-fit: contain; }
.so-viewer:where(:not(:has(.so-viewer__nav))) .so-viewer__img:where(:only-child) { align-self: center; }
.so-viewer__caption { align-self: stretch; max-width: min(60ch, 100%); max-height: 25vh; overflow-y: auto; text-align: center; font-size: 0.95rem; line-height: 1.5; color: rgb(244 244 245 / 0.86); }
.so-viewer__caption:focus-visible { outline-offset: 2px; }
.so-viewer__nav { display: flex; align-items: center; justify-content: center; gap: var(--so-viewer-nav-gap); }
.so-viewer__step { flex: none; }
/* Previous sits at the start of the row: right to left, its arrow and Next's point the other way. */
.so-viewer__step:dir(rtl) svg { transform: scaleX(-1); }
.so-viewer__count { min-width: clamp(0px, calc(100% - 2 * (var(--so-viewer-control) + var(--so-viewer-nav-gap))), 4.5em); text-align: center; font-size: 0.9rem; font-variant-numeric: tabular-nums; }
/* A screen wider than a 3:2 photo, a phone turned sideways or a widescreen display, where a photo runs out of height
   first: Close and the arrows move to the sides, so the photo has the whole height, with its caption and the count
   under it, and the photo and caption are centred between the arrows. Previous stays at the start, Close and Next at
   the end. A gallery moves its controls aside a little sooner, from 7:5: stacked, it gives up a row for the arrows as
   well as Close. */
@media (min-aspect-ratio: 7/5) {
  .so-viewer[open]:where(:has(> .so-viewer__nav)) { grid-template-columns: var(--so-viewer-control) minmax(0, 1fr) var(--so-viewer-control); grid-template-rows: minmax(0, 1fr); gap: 0.25rem var(--so-viewer-figure-gap); }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__close { grid-area: 1 / 3; align-self: start; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__figure { grid-area: 1 / 2; grid-template-rows: minmax(0, auto); align-content: center; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__nav { display: contents; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__step { grid-row: 1 / span 2; align-self: center; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__step:where(:first-child) { grid-column: 1; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__step:where(:last-child) { grid-column: 3; }
  .so-viewer:where(:has(> .so-viewer__nav)) .so-viewer__count { grid-area: 2 / 2; }
}
@media (min-aspect-ratio: 3/2) {
  .so-viewer[open] { grid-template-columns: var(--so-viewer-control) minmax(0, 1fr) var(--so-viewer-control); grid-template-rows: minmax(0, 1fr); gap: 0.25rem var(--so-viewer-figure-gap); }
  .so-viewer__close { grid-area: 1 / 3; align-self: start; }
  .so-viewer__figure { grid-area: 1 / 2; grid-template-rows: minmax(0, auto); align-content: center; }
  .so-viewer__nav { display: contents; }
  .so-viewer__step { grid-row: 1 / span 2; align-self: center; }
  .so-viewer__step:where(:first-child) { grid-column: 1; }
  .so-viewer__step:where(:last-child) { grid-column: 3; }
  .so-viewer__count { grid-area: 2 / 2; }
}

/* A carousel's count of the slides showing, and its Previous and Next buttons, in the colours of the ground they sit on. */
.so-carousel__status { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
.so-carousel__step {
  display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border-radius: 50%;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent); background: none; color: var(--so-surface-ink, currentColor);
  transition: border-color 160ms ease, background-color 160ms ease;
}
.so-carousel__step:not([aria-disabled='true']):hover { border-color: currentColor; background: color-mix(in srgb, currentColor 8%, transparent); }

/* A list's category filter: a row of pills above its items, the one chosen filled in. Disabled until the page's script
   runs, they look the same, so nothing moves when they start working. */
.so-filter { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-end: var(--so-space-lg); }
.so-filter__pill {
  display: inline-flex; align-items: center; min-height: 2.5rem; padding: 0.35em 1em; border-radius: var(--so-radius-sm);
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent); background: none; color: inherit; font: inherit;
  font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease;
}
.so-filter__pill:disabled { cursor: default; }
/* At phone width each pill is a fingertip tall (WCAG 2.5.5's 44 px). */
@media (max-width: 767.98px) { .so-filter__pill { min-width: 44px; min-height: max(44px, 2.5rem); } }
.so-filter__pill:not([aria-pressed='true']):not(:disabled):hover { border-color: currentColor; }
.so-filter__pill[aria-pressed='true'] {
  border-color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-surface-ink, var(--so-color-brand)); color: var(--so-surface-ink-text, var(--so-color-on-brand));
}
/* Forced colours flatten the fill, so the chosen pill keeps a heavier edge there. */
@media (forced-colors: active) { .so-filter__pill[aria-pressed='true'] { border: 3px solid SelectedItem; font-weight: 600; } }

.so-btn {
  /* None of a secondary button's heavier edge to give, unless it is one: never inherited from a button around it. */
  --so-btn-edge-give: 0px;
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  min-height: 46px; padding: 0.7em 1.35em;
  border: 1px solid transparent; border-radius: var(--so-radius-button);
  /* Site styles > Buttons: the label's type, and with its size the padding, which is in em. */
  font-family: var(--so-text-button-family); font-size: var(--so-text-button-size); font-weight: var(--so-text-button-weight);
  line-height: var(--so-text-button-line-height); letter-spacing: var(--so-text-button-tracking); text-transform: var(--so-text-button-transform);
  text-align: center; text-decoration: none; cursor: pointer;
  background: var(--so-btn-bg, transparent); color: var(--so-btn-fg, currentColor);
  /* Tone changes settle quickly and decelerate; a press (below) is quicker still. */
  transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1), transform 150ms cubic-bezier(0.2, 0, 0, 1), box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
}
/* A button is as wide as its label and padding. Left to stretch, a button placed straight into a stack, a section or a
   grid fills the whole row. Only the width is set, so a parent's centring or end alignment still places it. Zero
   specificity: any Width the page sets, at any size, wins wherever it sits in the cascade. The header's call to
   action is left to its own menu layout, which stretches it across the phone menu. */
:where(.so-btn:not(.so-header__cta)) { width: fit-content; }
/* Colours come from --so-btn-bg / --so-btn-fg, which the generator sets wherever a button's colours are styled
   (resetting --so-btn-bg-hover), so the hover state follows the colour actually shown. */
:is(a, button).so-btn:active { transform: scale(0.98); transition-duration: 80ms; }
/* Pressing still answers with its colour, without the movement. */
@media (prefers-reduced-motion: reduce) { :is(a, button).so-btn:active { transform: none; } }
.so-btn--primary {
  --so-btn-bg: var(--so-surface-ink, var(--so-color-brand)); --so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
  --so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
}
:is(a, button).so-btn--primary:hover { background: var(--so-btn-bg-hover, color-mix(in srgb, var(--so-btn-bg) 84%, #000)); }
/* Site styles > Buttons: the secondary button's text, edge and edge width. Untouched, its text is the text around it and
   its edge a softer shade of that (about 3:1 against the page), quieter than the label. On a dark or brand ground the
   colours drawn on it (--so-surface-ink-secondary and its edge) follow the text there instead, so a colour chosen for
   the light page never goes unread. Inspector colours (--so-btn-fg) win over both. A heavier edge takes its extra width
   out of the padding (--so-btn-edge-give, which a component with padding of its own subtracts too, and a secondary
   button drawn filled sets to 0px), so the button stays the size of a primary one beside it. Without the site's
   stylesheet of styles, it is drawn as these styles' defaults draw it. */
.so-btn--secondary {
  --so-btn-edge-give: calc(var(--so-space-button-secondary-edge, 1px) - 1px);
  color: var(--so-btn-fg, var(--so-surface-ink-secondary, var(--so-color-button-secondary, currentColor)));
  border-width: var(--so-space-button-secondary-edge, 1px);
  border-color: var(--so-surface-ink-secondary-edge, var(--so-color-button-secondary-edge, color-mix(in srgb, currentColor 52%, transparent)));
  padding: max(0px, calc(0.7em - var(--so-btn-edge-give))) max(0px, calc(1.35em - var(--so-btn-edge-give)));
}
/* The whole button the pointer is over takes a faint tint, so the hover shows the surface a click lands on. */
:is(a, button).so-btn--secondary:hover { border-color: currentColor; background: color-mix(in srgb, currentColor 6%, var(--so-btn-bg, transparent)); }
.so-btn--text { min-height: 0; padding: 0.2em 0; border-radius: 0; --so-btn-fg: var(--so-surface-ink, var(--so-color-brand)); background: none; }
/* Laid out inline rather than as a flex row, so a label that wraps keeps its arrow on its last word instead of
   leaving it at the far edge. The arrow is an inline block that counts no width of its own (contain: inline-size),
   its glyph indented past its gap into room kept at the end for it (the gap and up to 1em of glyph). As a box of its
   own it takes no underline from the label, and counting no width it always fits on the last word's line, however
   the label wraps or balances. A component that takes the arrow away gives the room back with --so-btn-arrow-room:
   0px. Its nudge widens its gap, which moves nothing else. */
.so-btn--text:not(:has(.so-link__icon)) { display: inline-block; padding-inline-end: var(--so-btn-arrow-room, 1.4em); text-align: start; align-content: center; }
@media (any-pointer: coarse), (max-width: 767.98px) { .so-btn--text { min-height: 44px; min-width: 44px; } }
.so-btn--text::after { content: '→'; content: '→' / ''; display: inline-block; contain: inline-size; text-indent: 0.4em; white-space: nowrap; transition: text-indent 150ms cubic-bezier(0.2, 0, 0, 1); }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { :is(a, button).so-btn--text:hover::after { text-indent: calc(0.4em + 3px); } }
/* Right to left, the arrow points the way the text runs and moves that way. */
.so-btn--text:dir(rtl)::after { content: '←'; content: '←' / ''; }
.so-btn--text:has(.so-link__icon)::after { content: none; }
/* A phone number or address takes its own direction (above), which in right-to-left text can run against the
   arrow's: there it has none, and none of its room. Matched by the dir attribute, which sets the direction, as a
   site's build keeps it (it rewrites :dir() as a list of languages). */
[dir='rtl'] a:is([href^='tel:' i], [href^='mailto:' i]).so-btn--text:where(:not([dir='rtl'] [dir='ltr'] *)) { --so-btn-arrow-room: 0px; }
[dir='rtl'] a:is([href^='tel:' i], [href^='mailto:' i]).so-btn--text:where(:not([dir='rtl'] [dir='ltr'] *))::after { content: none; }
.so-btn--light { --so-btn-bg: var(--so-color-on-brand); --so-btn-fg: var(--so-color-brand-strong); --so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand)); }
:is(a, button).so-btn--light:hover { background: var(--so-btn-bg-hover, color-mix(in srgb, var(--so-btn-bg) 88%, var(--so-btn-fg))); }
/* The tab chosen, or a choice that is on, is marked by more than its state: its border, an inner ring on a filled
   button, a heavier underline on a text button or link. After the buttons' own rules, which they
   would otherwise lose to; a component's own styles for it still win. */
.so-btn--secondary:where([aria-selected='true'], [aria-pressed='true']) { border-color: currentColor; background: color-mix(in srgb, currentColor 10%, var(--so-btn-bg, transparent)); }
:is(.so-btn--primary, .so-btn--light):where([aria-selected='true'], [aria-pressed='true']) { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--so-btn-fg, currentColor) 72%, transparent); }
:is(.so-btn--text, .so-link, .so-plain-link):where([aria-selected='true'], [aria-pressed='true']) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

.so-img { width: 100%; height: auto; object-fit: cover; }
.so-img--placeholder {
  display: grid; place-items: center; width: 100%; min-height: 160px; aspect-ratio: 4 / 3;
  /* A quiet frame with its own ground and ink: muted on the soft ground (a checked pair), or on a dark or brand section
     that section's ink on its own ground, lightly tinted, so it neither vanishes nor outshines the section. */
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, var(--so-surface-ink, var(--so-color-surface-alt)) 8%, var(--so-surface-ink-text, var(--so-color-surface-alt)));
  color: var(--so-surface-ink, var(--so-color-muted));
}
.so-img--placeholder svg { width: 36px; height: 36px; }

.so-icon { width: 1.25em; height: 1.25em; flex: none; }
.so-divider { border: 0; border-top: 1px solid var(--so-color-border); margin: 0; width: 100%; }

.so-rich--check, .so-rich--bullet { display: grid; gap: 0.65em; }
.so-rich--check > * + *, .so-rich--bullet > * + * { margin-top: 0; }
.so-rich--check li { position: relative; padding-inline-start: 1.75em; }
.so-rich--check li::before {
  content: ''; position: absolute; inset-inline-start: 0; top: 0.32em; width: 1.05em; height: 1.05em; border-radius: 50%;
  background: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 14%, transparent);
  -webkit-mask: none;
}
.so-rich--check li::after {
  content: ''; position: absolute; inset-inline-start: 0.33em; top: 0.52em; width: 0.38em; height: 0.6em;
  border: solid var(--so-surface-ink, var(--so-color-brand)); border-width: 0 2px 2px 0; transform: rotate(45deg);
}
.so-rich--bullet li { position: relative; padding-inline-start: 1.25em; }
.so-rich--bullet li::before { content: ''; position: absolute; inset-inline-start: 0.2em; top: 0.7em; width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.6; }

details > summary { list-style: none; cursor: pointer; }
details > summary::-webkit-details-marker { display: none; }
details > summary .so-icon { transition: transform 200ms ease; }
details[open] > summary .so-icon { transform: rotate(45deg); }

.so-visually-hidden { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }

.so-container { width: 100%; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); margin-inline: auto; padding-inline: var(--so-container-gutter); }

/* Where scripts never run, a component's tabs would do nothing. The generator then shows every tab's panel (its rules
   hide them only under <html class="so-js">, which a script of the page's own sets), laid out as printed, and the tabs
   are left out. */
@media not print {
${ALL_PANELS(':root:not(.so-js)')}
}

/* Printed, a page is a handout. */
@media print {
  /* Colours print as designed. Without their backgrounds, light text on a dark band (the footer, a dark section,
     a button) would print pale grey on white. */
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* Every disclosure prints its content without being opened, so the questions a visitor opened are still the
     ones open after printing, or after cancelling the print dialog. */
  details::details-content { content-visibility: visible; display: block; }
  /* The FAQ's open/close icon, in any copy of it (whose classes start differently). An icon of an author's own
     that tells something stays. */
  details > summary :is([class$='__toggle-icon'], [class*='__toggle-icon ']) { display: none; }
  /* Controls and ways around the site that only work on screen: submit and reset buttons (a button whose label is
     content, such as an address it copies, stays), the skip link, the menu button and phone menu, the header's search
     link, an entry's links to the entries beside it, and the contact form's actions and service messages. Components'
     own (scoped) styles show some of them, hence !important, and a placement's styles for a code component are
     important too, hence the weight of an id no element has (":not(#so-print)"). */
  :is(:is(button, input):is([type='submit'], [type='reset']), form button:not([type]),
  .so-skip-link, .so-header__menu, .so-header__toggle, .so-header__nav, .so-header__search, .so-entry-nav, .so-form__actions, .so-form__messages, .so-form__trap, .so-viewer):not(#so-print) { display: none !important; }
  .so-action--image::after { display: none; }
  .so-header:not(#so-print) { position: static !important; }
  /* A component's tabs print every panel (the generated rule hiding the others applies on screen only), each under
     its tab's label, so the row of tabs is left out. A group of buttons prints, since its labels may say what the
     page does not, unless its component leaves it out (Pricing's billing switch: the price printed names its period). */
${ALL_PANELS()}
  /* Where the sheet has room: a heading, or a section's heading group (eyebrow, heading and lead, in any copy of
     the section), stays with what follows it, and short units (a plan, a contact method, a question and its
     answer, a gallery image and its caption, the contact form) stay whole. */
  h1, h2, h3, h4, h5, h6, summary, :is([class$='__intro'], [class*='__intro ']) { break-after: avoid; break-inside: avoid; }
  li, details, figure, .so-form__inner, .so-form__form, .so-form__field { break-inside: avoid; }
}

/* A group of choice buttons (Pricing's billing switch) is one segmented control: inside the group's own track its
   secondary buttons drop their resting edge, so the track is the one outline, and the one that is on is filled like a
   primary button in the ground's colours (the selected state is the brand colour's job), on hover too. An edge still
   arrives under the pointer on the others. */
.so-choice-group > .so-btn--secondary { border-color: transparent; }
.so-choice-group > .so-btn--secondary[aria-pressed='true'] {
  --so-btn-bg: var(--so-surface-ink, var(--so-color-brand)); --so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
  border-color: transparent; background: var(--so-btn-bg); color: var(--so-btn-fg);
}

/* Rich text's rhythm (from PageSugar's rich-text display, with the Text section): a heading inside the text takes
   more space above than below, so it belongs to what follows it rather than to what came before. Kept apart from the
   shared rules above, which it only adjusts. */
.so-rich > * + :is(h2, h3, h4) { margin-top: 2em; }
.so-rich > :is(h2, h3, h4) + * { margin-top: 0.75em; }
/* Japanese prose, like its headings, breaks between phrases where the browser can find them. */
:lang(ja) .so-rich :is(p, li, blockquote) { word-break: auto-phrase; }

/* A row of tabs that look like links (from PageSugar's content tabs, with the Tabbed showcase). Each tab is padded by
   the small space on both sides, and a 2px bar spans its label at its foot, where a component sets the row's hairline.
   The tab chosen takes the ground's ink (whatever quieter tone its component rests it in) and its bar in the brand
   colour, or the ground's ink on dark and brand grounds, so it is marked by more than colour; under the pointer the
   others take the ink and a faint bar, and darker while pressed, instead of an underline, so nothing moves. The focus
   ring sits inside the tab, clear of the bar, where a row that scrolls sideways cannot clip it. */
.so-tablist > .so-plain-link[role='tab'] { position: relative; padding-inline: var(--so-space-xs); text-decoration: none; }
.so-tablist > .so-plain-link[role='tab']::after {
  content: ''; position: absolute; inset-inline: var(--so-space-xs); inset-block-end: 0; border-block-end: 2px solid transparent;
  pointer-events: none; transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
}
@media (hover: hover) {
  .so-tablist > .so-plain-link[role='tab']:hover { color: inherit; }
  .so-tablist > .so-plain-link[role='tab']:hover::after { border-color: color-mix(in srgb, currentColor 22%, transparent); }
}
.so-tablist > .so-plain-link[role='tab']:active::after { border-color: color-mix(in srgb, currentColor 40%, transparent); transition-duration: 80ms; }
.so-tablist > .so-plain-link[role='tab'][aria-selected='true'] { color: inherit; text-decoration: none; }
.so-tablist > .so-plain-link[role='tab'][aria-selected='true']::after { border-color: var(--so-surface-ink, var(--so-color-brand)); }
.so-tablist > .so-plain-link[role='tab'][aria-selected='true']:active::after { border-color: var(--so-surface-ink-hover, var(--so-color-brand-strong)); }
.so-tablist > .so-plain-link[role='tab']:focus-visible { outline-offset: -4px; }
/* With forced colours every bar and fill takes the same system colour, so the chosen tab and the choice that is on
   are marked by shape instead (#1911): only the chosen tab keeps its bar, and the choice that is on gains one inside
   its foot, clear of the focus ring outside it. */
@media (forced-colors: active) {
  .so-tablist > .so-plain-link[role='tab']:not([aria-selected='true'])::after { display: none; }
  .so-tablist > .so-plain-link[role='tab'][aria-selected='true']::after,
  .so-tablist > .so-plain-link[role='tab'][aria-selected='true']:active::after { border-block-end-color: CanvasText; }
  .so-choice-group > .so-btn--secondary[aria-pressed='true'] { position: relative; }
  .so-choice-group > .so-btn--secondary[aria-pressed='true']::after {
    content: ''; position: absolute; inset-inline: 25%; inset-block-end: 4px; border-block-end: 2px solid ButtonText; pointer-events: none;
  }
}

/* Two neighbouring sections on the same tone read as one band (from PageSugar's section wrapper, with the Section
   component): the second drops its top padding, so the space between their content is one section's padding rather
   than two. A jump to the second stops a little further below the sticky header, since its heading now sits at its
   top edge. Neighbours on different tones, a section whose ground or padding the page has restyled, and one whose
   author chose its spacing, keep both paddings. */
${SAME_TONE} { padding-block-start: 0; scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 2rem); }
`;


/**
 * Barrow's shop skin. Studio's runtime draws the product card, price, options, purchase row, gallery and filters
 * with its own plain markup and styles; this is how Barrow dresses them wherever a Shop section is placed, so a card
 * looks like Barrow's on any Shop section. Each rule names its class three times: the runtime's own rule is its class plus Svelte's scoping class and comes
 * later in the page, so a rule must outweigh two classes to win.
 * The product decision reads in order: picture, title, price, state, then the one action. The card's title link covers
 * the whole card (the picture is never a second link), flat, with no shadow and a hairline-quiet picture ground.
 */
const SHOP_SKIN = `:root { --so-shop-gallery-ratio: 4 / 5; }
.shop-card.shop-card.shop-card { position: relative; gap: var(--feature-gap, var(--so-space-xs)); }
.shop-card__body.shop-card__body.shop-card__body { flex: 1 1 auto; gap: var(--feature-copy-gap, var(--so-space-2xs)); padding-inline: var(--so-space-product-inset, 0px); padding-block-end: var(--so-space-product-inset, 0px); }
.shop-card.shop-card.shop-card { background: var(--so-color-product-card, transparent); }
/* In a row of cards the prices share a line: a card fills its grid cell and its title takes the room a longer
   neighbour's needs, so a name that wraps never pushes its price below the others. */
.shop-card.shop-card.shop-card:where(li > .shop-card) { height: 100%; }
.shop-card__title.shop-card__title.shop-card__title { margin-block-end: auto; }
/* On a shelf that scrolls sideways a price keeps to its own name: the neighbour that wraps may be out of sight. */
@media (max-width: 1023.98px) { .shop-card__title.shop-card__title.shop-card__title:where(.product-grid--layout-shelf ul:not(:has(> li:nth-child(3):last-child)) *) { margin-block-end: 0; } }
.shop-card__image.shop-card__image.shop-card__image { border-radius: var(--so-radius-picture, 0px); background: var(--feature-mat, var(--so-color-picture-mat, var(--so-color-surface-alt))); object-fit: var(--feature-fit, cover); }
.shop-card__link.shop-card__link.shop-card__link::after { content: ''; position: absolute; inset: 0; }
.shop-card__link.shop-card__link.shop-card__link {
  --hit-space: max(0px, (44px - 1lh) / 2);
  display: inline-block; min-width: min(44px, 100%); max-width: 100%; min-height: 44px;
  margin-block: calc(-1 * var(--hit-space)); padding-block: var(--hit-space); text-decoration: none;
}
@media (hover: hover) { .shop-card__link.shop-card__link.shop-card__link:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; } }
.shop-card__link.shop-card__link.shop-card__link:focus-visible { outline: none; }
.shop-card:has(.shop-card__link:focus-visible) img.shop-card__image { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
.shop-card:has(.shop-card__link:focus-visible):not(:has(img.shop-card__image)) { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
/* A list in which no product has a picture yet reads as ruled rows of names and prices rather than a wall of empty
   frames. A list with some pictures keeps every frame, so its rows stay level. */
.shop-card__image.shop-card__image.shop-card__image:where(div):where(ul:not(:has(img.shop-card__image)) *) { display: none; }
.shop-card__frame.shop-card__frame.shop-card__frame:where(ul:not(:has(img.shop-card__image)) *):where(:not(:has(.shop-card__badge))) { display: none; }
.shop-card__frame.shop-card__frame.shop-card__frame:where(ul:not(:has(img.shop-card__image)) *) { position: absolute; inset: 0; pointer-events: none; }
/* The badge sits at the start of its own row, over the name it belongs to; every row of such a list keeps that line,
   so names and prices stay level across the row. */
.shop-card.shop-card.shop-card.shop-card:where(ul:not(:has(img.shop-card__image)):has(.shop-card__badge) *) { padding-block-start: calc(var(--so-space-sm) + 1.75rem); }
.shop-card.shop-card.shop-card:where(ul:not(:has(img.shop-card__image)) *) { padding-block-start: var(--so-space-sm); border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
.shop-card__badge.shop-card__badge.shop-card__badge.shop-card__badge:where(ul:not(:has(img.shop-card__image)) *) { inset-block: var(--so-space-sm) auto; inset-inline: 0 auto; }
/* A product alone on its row (one result, or the last of a list whose columns at that width leave it alone; the
   product grid marks which, and these conditions repeat its own): the list item spans the row on the grid's columns,
   and the card follows them (column-gap normal takes the grid's gap), its picture one column wide and its name and
   price across the rest, so it reads as found rather than as the start of an empty grid. Without a picture the card
   spans the row as a ruled row. */
.shop-card.shop-card.shop-card:where(:is(li.product-grid__item:not(.product-grid--layout-shelf *, .product-grid--layout-tag *, .product-grid--layout-wall *, .product-grid--layout-bays *, .product-grid--layout-lead *), .shop-search__grid > li):only-child > *) { grid-column: 1 / -1; }
.shop-card.shop-card.shop-card:where(:is(li.product-grid__item:not(.product-grid--layout-shelf *, .product-grid--layout-tag *, .product-grid--layout-wall *, .product-grid--layout-bays *, .product-grid--layout-lead *), .shop-search__grid > li):only-child > *):has(img.shop-card__image) { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: normal; align-items: center; }
@media (max-width: 767.98px) {
  .shop-card.shop-card.shop-card:where(.product-grid__item--alone-2 > *) { grid-column: 1 / -1; }
  .shop-card.shop-card.shop-card:where(.product-grid__item--alone-2 > *):has(img.shop-card__image) { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: normal; align-items: center; }
}
@media (min-width: 768px) and (max-width: 1099.98px) {
  .shop-card.shop-card.shop-card:where(:is(.product-grid--layout-default, .product-grid--layout-three-columns) .product-grid__item--alone-3 > *, .product-grid--layout-two-columns .product-grid__item--alone-2 > *) { grid-column: 1 / -1; }
  .shop-card.shop-card.shop-card:where(:is(.product-grid--layout-default, .product-grid--layout-three-columns) .product-grid__item--alone-3 > *, .product-grid--layout-two-columns .product-grid__item--alone-2 > *):has(img.shop-card__image) { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: normal; align-items: center; }
}
@media (min-width: 1100px) {
  .shop-card.shop-card.shop-card:where(.product-grid--layout-default .product-grid__grid:not(.product-grid__grid--few) > .product-grid__item--alone-4 > *, .product-grid--layout-default .product-grid__grid--few > .product-grid__item--alone-3 > *, .product-grid--layout-three-columns .product-grid__item--alone-3 > *, .product-grid--layout-two-columns .product-grid__item--alone-2 > *) { grid-column: 1 / -1; }
  .shop-card.shop-card.shop-card:where(.product-grid--layout-default .product-grid__grid:not(.product-grid__grid--few) > .product-grid__item--alone-4 > *, .product-grid--layout-default .product-grid__grid--few > .product-grid__item--alone-3 > *, .product-grid--layout-three-columns .product-grid__item--alone-3 > *, .product-grid--layout-two-columns .product-grid__item--alone-2 > *):has(img.shop-card__image) { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: normal; align-items: center; }
}
.shop-card__body.shop-card__body.shop-card__body:where(li > .shop-card > *) { grid-column: 2 / -1; }
.shop-card__vendor.shop-card__vendor.shop-card__vendor { color: var(--so-surface-ink-secondary, var(--so-color-muted)); font-size: var(--so-text-small-size); }
.shop-card__status.shop-card__status.shop-card__status { color: var(--so-surface-ink-secondary, var(--so-color-muted)); font-size: var(--so-text-small-size); }
/* A card's price a step above its name, in the theme's price style. */
.shop-card .shop-price { color: var(--so-color-price, inherit); font-family: var(--so-text-price-family, inherit); font-size: var(--so-text-price-size, var(--so-text-body-size)); line-height: var(--so-text-price-line-height, 1.3); font-weight: var(--so-text-price-weight, 600); letter-spacing: var(--so-text-price-tracking, normal); }
/* Prices line up figure under figure wherever they are drawn: in a grid, on a product page, in the cart. */
.shop-price.shop-price.shop-price { min-width: 0; max-width: 100%; font-variant-numeric: tabular-nums; }
.shop-price__now, .shop-price__was { unicode-bidi: isolate; overflow-wrap: anywhere; }
.shop-price__now.shop-price__now.shop-price__now { font-weight: var(--so-text-price-weight, 600); }
.shop-price__was.shop-price__was.shop-price__was { color: var(--so-surface-ink-secondary, var(--so-color-muted)); font-weight: 400; text-decoration: line-through; text-decoration-thickness: 1px; }
/* On a dark or brand ground the secondary ink is the ground's own, so the former price steps down from the current one. */
:where(${ends('--tone-inverse')}, ${ends('--tone-brand')}) .shop-price__was.shop-price__was.shop-price__was { color: color-mix(in srgb, currentColor 70%, transparent); }
/* On a shelf the cards touch: the words are inset from each picture's edge, and the picture keeps square corners. */
.shop-card.shop-card.shop-card:where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *) { gap: 0; }
.shop-card__body.shop-card__body.shop-card__body:where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *) { gap: 1px; padding-block: var(--so-space-sm); padding-inline: var(--shop-card-inset, var(--so-space-md)) var(--so-space-xs); }
.shop-card__image.shop-card__image.shop-card__image:where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *) { border-radius: 0; aspect-ratio: var(--shelf-picture, 4 / 5); height: var(--shelf-picture-height, auto); }
/* With no pictures a price stays under its name, however tall the row. */
.shop-card__body.shop-card__body.shop-card__body.shop-card__body:where(ul:not(:has(img.shop-card__image)) *) { flex: 0 1 auto; }
/* With no pictures a shelf's tag stands over the name, on its inset. */
.shop-card__badge.shop-card__badge.shop-card__badge.shop-card__badge:where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *):where(ul:not(:has(img.shop-card__image)) *) { inset-inline: var(--shop-card-inset, var(--so-space-md)) auto; }
/* Two inks against an unknown photograph, both inside the shelf so neither gets clipped.
   The indicator never changes the picture's size or crop. */
.shop-card:has(.shop-card__link:focus-visible):where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *) .shop-card__frame:has(img)::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  border: 2px solid var(--so-color-inverse); outline: 2px solid var(--so-color-on-inverse); outline-offset: -4px;
}
.shop-card:has(.shop-card__link:focus-visible):where(.product-grid--layout-shelf *, .product-grid--layout-wall *, .product-grid--layout-bays *) img.shop-card__image { outline: none; }
/* Three side by side on a phone are narrow: their names take the small text size. */
@media (max-width: 767.98px) { .shop-card__link.shop-card__link.shop-card__link:where(.product-grid--layout-shelf ul:has(> li:nth-child(3):last-child) *) { font-size: var(--so-text-small-size); letter-spacing: var(--so-text-card-title-tracking); } }
/* One first: the first product's name and price at a heading's size, on one line under its picture. */
.shop-card__image.shop-card__image.shop-card__image:where(.product-grid--layout-lead *) { aspect-ratio: var(--shelf-picture, 4 / 5); height: var(--shelf-picture-height, auto); }
.shop-card__body.shop-card__body.shop-card__body:where(.product-grid--layout-lead li:first-child *) { flex-direction: row; flex-wrap: wrap; align-items: baseline; justify-content: space-between; column-gap: var(--so-space-md); }
.shop-card__title.shop-card__title.shop-card__title:where(.product-grid--layout-lead li:first-child *) { margin-block-end: 0; font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.shop-card .shop-price:where(.product-grid--layout-lead li:first-child *) { font-size: var(--so-text-h3-size); }
/* With no campaign picture the store's own upright one keeps its shape in one half, its name and price large in the other. */
@media (min-width: 768px) {
  .shop-card.shop-card.shop-card:where(.product-grid--layout-lead li:first-child:not(:has(> .product-grid__staged)):not(:nth-last-child(2)) > *):has(img.shop-card__image) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); align-items: end; }
  .shop-card__body.shop-card__body.shop-card__body:where(.product-grid--layout-lead li:first-child:not(:has(> .product-grid__staged)):not(:nth-last-child(2)) *) { flex-direction: column; align-items: stretch; }
  .shop-card__title.shop-card__title.shop-card__title:where(.product-grid--layout-lead li:first-child:not(:has(> .product-grid__staged)):not(:nth-last-child(2)) *) { font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); font-weight: var(--so-text-h1-weight); letter-spacing: var(--so-text-h1-tracking); }
}
/* On the picture: the words straight on the panel, in its own ink. */
.shop-card.shop-card.shop-card:where(.product-grid--layout-tag *) { gap: var(--so-space-xs); }
@media (max-width: 767.98px) {
  .shop-card.shop-card.shop-card:where(.product-grid--layout-tag *) { flex-direction: row; align-items: center; gap: var(--so-space-sm); padding-block: var(--so-space-xs); }
  .shop-card__frame.shop-card__frame.shop-card__frame:where(.product-grid--layout-tag *) { flex: none; width: 48px; }
  .shop-card__body.shop-card__body.shop-card__body:where(.product-grid--layout-tag *) { flex: 1; flex-direction: row; align-items: center; justify-content: space-between; gap: var(--so-space-md); }
  .shop-card__title.shop-card__title.shop-card__title:where(.product-grid--layout-tag *) { margin-block-end: 0; }
}
.shop-card__image.shop-card__image.shop-card__image:where(.product-grid__grid--pair *) { aspect-ratio: var(--product-picture, 4 / 5); }
/* A single size or colour is a fact, not a choice: its name and value stand in words, with no button to press. */
.shop-options__values.shop-options__values.shop-options__values:where(.shop-options__group:has(.shop-options__value:only-child) *) { display: none; }
.shop-options__legend.shop-options__legend.shop-options__legend:where(.shop-options__group:has(.shop-options__value:only-child) *) { margin-block-end: 0; }
.shop-card__badge.shop-card__badge.shop-card__badge {
  inset-block-start: var(--so-space-xs); inset-inline-start: var(--so-space-xs); padding: 0.2em 0.55em; border: 1px solid var(--so-color-border);
  border-radius: var(--so-radius-sm); background: var(--so-color-text); color: var(--so-color-background); border-color: var(--so-color-text);
  max-width: calc(100% - 2 * var(--so-space-xs)); overflow-wrap: anywhere;
  font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-card-title-weight); letter-spacing: var(--so-text-eyebrow-tracking); line-height: var(--so-text-eyebrow-line-height);
}
.shop-card__add.shop-card__add.shop-card__add { position: relative; z-index: 1; width: 100%; min-height: 44px; }
/* On a dark or brand section the colours drawn on it apply, as for every secondary button. */
.shop-card__add.shop-card__add.shop-card__add.so-btn--secondary { border-color: var(--so-surface-ink-secondary-edge, var(--so-color-text)); color: var(--so-surface-ink-secondary, var(--so-color-text)); }

/* Options start as exposed buttons. The chosen one is filled and heavier, so it never relies on colour. */
.shop-options.shop-options.shop-options { flex-flow: var(--options-flow, column nowrap); column-gap: var(--so-space-lg); }
.shop-options__group.shop-options__group.shop-options__group { max-width: 100%; }
.shop-options__legend.shop-options__legend.shop-options__legend { max-width: 100%; font-size: var(--so-text-small-size); font-weight: var(--so-text-eyebrow-weight); }
.shop-options__chosen.shop-options__chosen.shop-options__chosen { color: var(--so-surface-ink-secondary, var(--so-color-muted)); }
/* The radio covers the inside of a one-pixel border, leaving 44px for the control itself. */
.shop-options__value.shop-options__value.shop-options__value {
  border-color: var(--so-surface-ink-secondary-edge, var(--so-color-muted)); border-radius: var(--so-radius-sm);
  min-width: 46px; min-height: 46px; max-width: 100%; justify-content: center; align-items: center;
  padding: var(--so-space-xs) var(--so-space-md); gap: var(--so-space-xs); overflow-wrap: anywhere;
  transition: background-color 150ms, color 150ms, border-color 150ms; transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
}
@media (hover: hover) { .shop-options__value.shop-options__value.shop-options__value:hover { border-color: var(--so-surface-ink, var(--so-color-text)); } }
.shop-options__value.shop-options__value.shop-options__value:has(input:checked) { border-color: var(--so-surface-ink, var(--so-color-text)); background: var(--so-surface-ink, var(--so-color-text)); color: var(--so-surface-ink-text, var(--so-color-background)); box-shadow: none; font-weight: 600; }
.shop-options__value--off.shop-options__value--off.shop-options__value--off { border-style: dashed; color: var(--so-surface-ink-secondary, var(--so-color-muted)); }
.shop-options__value--off.shop-options__value--off.shop-options__value--off:has(input:checked) { background: color-mix(in srgb, currentColor 8%, transparent); color: inherit; border-style: dashed; border-color: currentColor; }
.shop-options__swatch.shop-options__swatch.shop-options__swatch { flex: none; border-radius: var(--so-radius-sm); }
.shop-options__select.shop-options__select.shop-options__select {
  min-width: 0; max-width: 100%; border-radius: var(--so-radius-sm); border-color: var(--so-surface-ink-secondary-edge, var(--so-color-muted));
}
.shop-options__select option { color: var(--so-color-text); background: var(--so-color-surface); }

/* The purchase row: the quantity beside one full-width action. The stock line is stated in the text's own ink, since it
   is part of the decision. */
/* The button grows from 9rem, so beside the quantity it shares a row in any column a phone's width or wider, and
   still drops under it where the column is narrower or its label long. */
.shop-buy__button.shop-buy__button.shop-buy__button { min-width: 0; min-height: 48px; flex-basis: var(--buy-button-basis, 9rem); overflow-wrap: anywhere; }
.shop-buy__quantity.shop-buy__quantity.shop-buy__quantity { border-radius: var(--so-radius-sm); border-color: var(--so-surface-ink-secondary-edge, var(--so-color-muted)); }
.shop-buy__quantity.shop-buy__quantity.shop-buy__quantity button { font-size: var(--so-text-h3-size); }
.shop-buy__quantity input { font-variant-numeric: tabular-nums; }
.shop-buy__quantity.shop-buy__quantity.shop-buy__quantity button:disabled { opacity: 0.55; color: inherit; }
.shop-buy__stock.shop-buy__stock.shop-buy__stock { color: inherit; font-size: var(--so-text-small-size); font-weight: var(--so-text-card-title-weight); }
/* A combination that cannot be bought: the action goes quiet and flat, outlined in dashes like an unavailable option,
   so it never looks pressable. (Product details leaves the quantity out while its choice is sold out.) */
.shop-buy__button.shop-buy__button.shop-buy__button:disabled {
  border: 1px dashed var(--so-surface-ink-secondary-edge, var(--so-color-muted)); background: color-mix(in srgb, currentColor 6%, transparent); color: inherit; cursor: not-allowed;
}

/* Gallery: the picture on a quiet ground, a thumbnail strip with the current picture ringed. Placed beside the picture,
   the strip runs down its start edge at every width, so on a phone the pictures cost one frame's height and the options
   follow them on the first screen; below it, it is a row. The current picture's ring is drawn outside the thumbnail, on
   the page's ground, so it shows whatever the photograph's colours. */
.shop-gallery__image.shop-gallery__image.shop-gallery__image { background: var(--gallery-mat, var(--so-color-picture-mat)); object-fit: var(--gallery-fit, cover); border-radius: var(--so-radius-picture); }
/* A long roll of pictures takes one row, including on narrow product labels. Its gutter
   gives the selected thumbnail and the keyboard ring room, even at either end. */
.shop-gallery__thumbnails.shop-gallery__thumbnails.shop-gallery__thumbnails {
  flex-wrap: nowrap; padding: var(--so-space-2xs); margin-block: calc(-1 * var(--so-space-2xs));
  overflow-x: auto; scroll-padding: var(--so-space-2xs); scrollbar-width: thin;
}
.shop-gallery--beside.shop-gallery--beside.shop-gallery--beside { flex-direction: row-reverse; align-items: start; }
.shop-gallery--beside.shop-gallery--beside.shop-gallery--beside .shop-gallery__frame { flex: 1; }
/* The strip is never taller than the picture: it takes no height of its own (contain: size), stretches to the frame's,
   and scrolls when a product has more pictures than fit; the padding keeps each ring inside the scrolling box. */
.shop-gallery--beside.shop-gallery--beside.shop-gallery--beside .shop-gallery__thumbnails {
  flex-direction: column; flex-wrap: nowrap; flex: none; align-self: stretch; contain: size; contain-intrinsic-size: 48px 0;
  overflow-y: auto; overscroll-behavior: contain;
}
@media (min-width: 768px) { .shop-gallery--beside.shop-gallery--beside.shop-gallery--beside .shop-gallery__thumbnails { contain-intrinsic-size: 64px 0; } }
.shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail { width: 48px; height: 60px; border-color: var(--so-color-border); border-radius: var(--so-radius-sm); }
@media (min-width: 768px) { .shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail { width: 64px; height: 80px; } }
/* On a tablet the gallery has half the page: a rail beside it would leave the picture smaller than a phone's, so the
   picture takes the column's whole width and the thumbnails run in a row under it. */
@media (min-width: 768px) and (max-width: 1023.98px) {
  .shop-gallery--beside.shop-gallery--beside.shop-gallery--beside { flex-direction: column; align-items: stretch; }
  .shop-gallery--beside.shop-gallery--beside.shop-gallery--beside .shop-gallery__thumbnails { flex-direction: row; align-self: auto; contain: none; }
}
/* The selection stays visible inside the keyboard focus ring. */
.shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail[aria-pressed='true'] { outline: 2px solid var(--so-surface-ink, var(--so-color-text)); outline-offset: 2px; }
.shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail:focus-visible { outline-color: transparent; box-shadow: 0 0 0 3px var(--so-surface-ink, var(--so-color-focus)); }
.shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail[aria-pressed='true']:focus-visible { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; box-shadow: 0 0 0 2px var(--so-color-background); border: 3px solid var(--so-surface-ink, var(--so-color-text)); }
/* Forced colours drop the ring's shadow: there the chosen thumbnail is a thick system-colour border and focus an outline
   just outside it, inside the rail's padding. */
@media (forced-colors: active) {
  .shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail[aria-pressed='true'] { outline: none; border: 3px solid SelectedItem; }
  .shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail:focus-visible,
  .shop-gallery__thumbnail.shop-gallery__thumbnail.shop-gallery__thumbnail[aria-pressed='true']:focus-visible { outline: 2px solid Highlight; outline-offset: 1px; }
}
/* An option's focus ring is drawn in the section's ink, so it shows on a dark product page as on a light one. */
.shop-options__value.shop-options__value.shop-options__value:has(input:focus-visible) { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }

/* Filters: a toolbar above the grid at every width, so the products keep the whole width. Each group is a labelled row
   of values drawn as pills, each holding its checkbox, name and count; the sort closes the row at the end. A chosen
   value is edged in ink and heavier, a value no product has is dashed and quiet, so neither relies on colour. */
.shop-filters.shop-filters.shop-filters { flex-direction: row; flex-wrap: wrap; align-items: flex-end; column-gap: var(--so-space-lg); row-gap: var(--so-space-md); width: auto; }
.shop-filters__group.shop-filters__group.shop-filters__group { flex-direction: row; flex-wrap: wrap; align-items: center; gap: var(--so-space-xs); width: auto; }
/* The legend floats, so it lies above the values instead of on the fieldset's border. The sort's label matches it. */
.shop-filters__legend.shop-filters__legend.shop-filters__legend { float: left; width: 100%; margin-block-end: var(--so-space-2xs); font-size: var(--so-text-small-size); font-weight: 600; }
.shop-filters__sort.shop-filters__sort.shop-filters__sort { width: auto; gap: var(--so-space-2xs); }
/* On a phone the sort is one row, its label beside the select, so it costs one line above the products. */
@media (max-width: 767.98px) { .shop-filters__sort.shop-filters__sort.shop-filters__sort { flex-direction: row; align-items: center; gap: var(--so-space-xs); } .shop-filters__sort.shop-filters__sort.shop-filters__sort select { flex: 0 1 12rem; width: auto; min-width: 0; } }
.shop-filters__sort.shop-filters__sort.shop-filters__sort label { font-size: var(--so-text-small-size); font-weight: 600; }
.shop-filters__option.shop-filters__option.shop-filters__option {
  gap: var(--so-space-xs); min-height: 44px; padding-inline: var(--so-space-sm); border: 1px solid var(--so-surface-ink-secondary-edge, var(--so-color-muted)); border-radius: var(--so-radius-sm);
  background: transparent; color: inherit; font-size: var(--so-text-small-size); cursor: pointer; transition: border-color 150ms ease;
}
@media (hover: hover) { .shop-filters__option.shop-filters__option.shop-filters__option:hover { border-color: currentColor; } }
.shop-filters__option.shop-filters__option.shop-filters__option:has(input:checked) { border-color: currentColor; font-weight: 600; }
.shop-filters__option.shop-filters__option.shop-filters__option:has(input:focus-visible) { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
.shop-filters__option input:focus-visible { outline: none; }
/* A value no product has is greyed by the runtime; its pill stands down with it, dashed and on the hairline. An
   available value is edged like the sort beside it, so the whole pill reads as the control. */
.shop-filters__option.shop-filters__option.shop-filters__option:has(input:disabled) { border-style: dashed; border-color: var(--so-surface-ink-secondary-edge, var(--so-color-border)); color: var(--so-surface-ink-secondary, var(--so-color-muted)); cursor: default; }
/* A long value's name wraps inside its pill rather than pushing the row past the screen. */
.shop-filters__option.shop-filters__option.shop-filters__option { max-width: 100%; overflow-wrap: anywhere; }
.shop-filters__option input { flex: none; margin: 0; accent-color: var(--so-color-brand); width: 1rem; height: 1rem; }
.shop-filters__count.shop-filters__count.shop-filters__count { color: var(--so-surface-ink-secondary, var(--so-color-muted)); font-variant-numeric: tabular-nums; }
.shop-filters__price.shop-filters__price.shop-filters__price input, .shop-filters__sort.shop-filters__sort.shop-filters__sort select { border-radius: var(--so-radius-sm); border-color: var(--so-surface-ink-secondary-edge, var(--so-color-muted)); }
/* The sort's label stays on one line, and its select leaves its arrow room past the longest option's words. */
.shop-filters__sort.shop-filters__sort.shop-filters__sort label { white-space: nowrap; }
.shop-filters__sort.shop-filters__sort.shop-filters__sort select { min-height: 44px; padding-inline-end: 2.25rem; }
`;

/**
 * The cart a connected store adds: the drawer and the /cart/ page, which the runtime draws with plain markup and
 * zero-specificity rules. Barrow sets them like its product page: the page's title and edges on the site's grid, the
 * lines between hairlines, prices in tabular figures, square-cornered controls, and a retry that is a real button.
 *
 * Each line reads across, in the drawer as on the page: the product and its option (a size or colour, set as a tag so a
 * bare "8" still reads as the one chosen), then the quantity and, at the end of the same row, what the line costs, so
 * the prices make one column to run down. The page is the cart laid out to check before paying: from 768px the lines
 * are a table whose quantities and prices line up from row to row, and from 1200px the summary (code, totals and
 * checkout) stands beside them, so the whole order and its total are in view together (a cart with lines that can't
 * be bought keeps them before the checkout instead). Its title stands on the shop's campaign ground, the ground the
 * empty cart's poster fills.
 */
const CART_SKIN = `.so-cart-page {
  max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); padding-block: var(--so-space-2xl) var(--so-space-section); padding-inline: var(--so-container-gutter);
}
.so-cart-page > h1 {
  margin: 0 0 var(--so-space-lg); font-family: var(--so-text-h1-family); font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); font-weight: var(--so-text-h1-weight); letter-spacing: var(--so-text-h1-tracking);
}
.so-cart-page:not(:has(.so-cart__empty)) > h1 {
  margin-block-end: var(--so-space-xl); padding-block-end: var(--so-space-lg);
  background: var(--so-color-campaign, var(--so-color-surface-alt)); box-shadow: 0 0 0 100vmax var(--so-color-campaign, var(--so-color-surface-alt)); clip-path: inset(calc(-1 * var(--so-space-2xl)) -100vmax 0);
}
.so-cart-drawer__head { padding-inline: var(--so-space-lg) var(--so-space-sm); }
.so-cart-drawer__title { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.so-cart-drawer__close { border-radius: var(--so-radius-sm); }
.so-cart-drawer .so-cart { padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg); }
.so-cart__lines { gap: 0; border-block-start: 1px solid var(--so-color-border); }
.so-cart__line { grid-template-columns: 4rem minmax(0, 1fr); padding-block: var(--so-space-md); border-block-end: 1px solid var(--so-color-border); }
.so-cart__image { width: 4rem; height: 5rem; border-radius: var(--so-radius-sm); background: var(--so-color-surface-alt); }
/* The product and its option across the top, then the quantity with the line's price at the row's end. The price comes
   first in the markup; dense placement puts the controls back beside it. The quantity keeps its width, the remove
   button wraps under it when room runs short, and a price too long for what is left wraps rather than overlapping. */
.so-cart__details { display: grid; grid-template-columns: minmax(min-content, 1fr) minmax(0, max-content); grid-auto-flow: row dense; align-items: center; gap: var(--so-space-2xs) var(--so-space-sm); }
.so-cart__title, .so-cart__variant, .so-cart__status { grid-column: 1 / -1; }
.so-cart__actions { grid-column: 1; margin-block-start: var(--so-space-xs); }
.so-cart__price { grid-column: 2; align-self: start; display: flex; align-items: center; justify-content: end; min-height: 44px; margin-block-start: var(--so-space-xs); text-align: end; overflow-wrap: anywhere; }
/* In a cart narrower than a quantity and a price side by side (a small phone, or larger text), the price takes its own
   row under the quantity, still at the end. Measured in rem, so larger text reaches it sooner. */
.so-cart { container-type: inline-size; }
@container (width < 18rem) {
  .so-cart__price { grid-column: 1 / -1; order: 1; margin-block-start: 0; }
}
.so-cart__title { font-weight: 500; overflow-wrap: anywhere; }
.so-cart__variant {
  justify-self: start; max-width: 100%; padding: 0.125rem var(--so-space-xs); border-radius: var(--so-radius-sm); background: var(--so-color-surface-alt);
  font-weight: 500; overflow-wrap: anywhere;
}
.so-cart__variant, .so-cart__empty, .so-cart__note, .so-cart__status { color: var(--so-color-muted); font-size: var(--so-text-small-size); }
.so-cart__variant { color: var(--so-color-text); }
.so-cart__price, .so-cart__totals dd, .so-cart__count { font-variant-numeric: tabular-nums; }
.so-cart__price { font-weight: 600; }
.so-cart__quantity, .so-cart__remove, .so-cart__discount input { border-radius: var(--so-radius-sm); }
.so-cart__quantity { border-color: var(--so-color-muted); }
.so-cart__notice { border-radius: var(--so-radius-sm); border-inline-start-width: 2px; font-size: var(--so-text-small-size); }
.so-cart__retry {
  align-self: start; min-height: 44px; padding-inline: var(--so-space-md); border: var(--so-space-button-secondary-edge, 1px) solid var(--so-color-button-secondary-edge, var(--so-color-text)); border-radius: var(--so-radius-button, var(--so-radius-sm));
  background: transparent; color: var(--so-surface-ink-secondary, var(--so-color-button-secondary, currentColor)); font: inherit; font-size: var(--so-text-small-size); font-weight: 600; cursor: pointer;
}
.so-cart__retry:focus-visible { outline: 2px solid var(--so-color-focus); outline-offset: 2px; }
.so-cart__code { padding-block: 0; border-radius: var(--so-radius-sm); border: 1px solid var(--so-color-border); background: var(--so-color-surface-alt); font-size: var(--so-text-small-size); font-weight: 500; }
/* The lines above already end on a hairline. */
.so-cart__lines + .so-cart__unavailable { border-block-start: 0; }
.so-cart__totals { padding-block-start: var(--so-space-sm); }
.so-cart__totals .so-cart__total { padding-block-start: var(--so-space-xs); border-block-start: 1px solid var(--so-color-border); }
/* An empty drawer does not offer a page that would be just as empty. */
.so-cart:has(> .so-cart__empty) > .so-cart__page { display: none; }
.so-cart__page { align-self: center; min-height: 44px; display: inline-flex; align-items: center; color: inherit; font-size: var(--so-text-small-size); font-weight: 600; text-underline-offset: 0.2em; }
/* The page's summary: the total outweighs the subtotal, and the checkout is as wide as the summary. */
.so-cart-page .so-cart__totals .so-cart__total { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.so-cart-page .so-cart__checkout { display: flex; width: 100%; min-height: 48px; }
/* The page's breakpoints are in em, so a larger default text size moves them out with the text it has to fit. */
@media (min-width: 48em) {
  .so-cart-page > .so-cart > :is(.so-cart__discount, .so-cart__codes, .so-cart__totals, .so-cart__note, .so-cart__checkout) { width: min(100%, 24rem); margin-inline-start: auto; }
}
/* A table from 768px: picture, product, quantity and price in columns that every line shares, through subgrids. */
@supports (grid-template-columns: subgrid) {
  @media (min-width: 48em) {
    .so-cart-page .so-cart__image { width: 5rem; height: 6.25rem; }
    .so-cart-page .so-cart__lines { display: grid; grid-template-columns: 5rem minmax(0, 1fr) minmax(11rem, max-content) minmax(6rem, max-content); column-gap: var(--so-space-lg); }
    .so-cart-page .so-cart__line { grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center; }
    .so-cart-page .so-cart__details { grid-column: 2 / -1; grid-template-columns: subgrid; grid-auto-flow: row; row-gap: var(--so-space-xs); }
    .so-cart-page .so-cart__details > :is(.so-cart__title, .so-cart__variant, .so-cart__status) { grid-column: 1; }
    .so-cart-page .so-cart__details > :is(.so-cart__actions, .so-cart__price) { grid-row: 1 / span 3; align-self: center; margin: 0; }
    .so-cart-page .so-cart__actions { grid-column: 2; justify-content: space-between; }
    .so-cart-page .so-cart__line--unavailable .so-cart__actions { justify-content: end; }
    .so-cart-page .so-cart__count { min-width: 3ch; }
    .so-cart-page .so-cart__price { grid-column: 3; font-size: var(--so-text-h4-size, 1.125rem); }
  }
}
/* From 1200px, where the table still leaves a long product name its room, the lines take the page and the summary
   stands at its end, beside them, however many lines there are. A cart holding lines that can't be bought stays
   stacked, so those lines and their note come before the checkout rather than below it in the other column. */
@supports (float: inline-start) {
  @media (min-width: 75em) {
    .so-cart-page > .so-cart:not(:has(> .so-cart__unavailable)) { display: flow-root; }
    .so-cart-page > .so-cart:not(:has(> .so-cart__unavailable)) > * { margin-block: 0 var(--so-space-md); }
    .so-cart-page > .so-cart:not(:has(> .so-cart__unavailable)) > .so-cart__lines { float: inline-start; width: calc(100% - 24rem - var(--so-space-3xl)); margin-block-end: var(--so-space-xl); }
    /* Every part of the summary starts its own formatting context, so it keeps clear of the floated lines; a retry
       takes its own row above them. */
    .so-cart-page > .so-cart:not(:has(> .so-cart__unavailable)) > :is(.so-cart__note, .so-cart__retry) { display: flow-root; }
    .so-cart-page > .so-cart:not(:has(> .so-cart__unavailable)) > .so-cart__retry { width: fit-content; }
  }
}
`;

/** How tall the empty cart's drawing stands: only one of them has a height in any one look. */
const EMPTY_DRAWINGS = [[EMPTY_RAIL, 'rail'], [EMPTY_TABLE, 'table'], [EMPTY_JAR, 'jar'], [EMPTY_BAG, 'bag'], [EMPTY_BOX, 'box']] as const;
const emptyHeight = (share: number): string => `${share} * (${EMPTY_DRAWINGS.map(([, id]) => `var(--so-space-empty-${id}, 0px)`).join(' + ')})`;
const emptyGround = (share: number): string => `${EMPTY_DRAWINGS.map(([art, id]) => `${art} 50% 100% / auto calc(${share} * var(--so-space-empty-${id}, 0px)) no-repeat`).join(', ')}, var(--so-color-campaign, var(--so-color-surface-alt))`;

/**
 * The cart with nothing in it, on its page and in its drawer: the store's own sentence as a poster on the shop's ground,
 * over the shop's own empty thing. It waits a moment before it shows, because the cart says it is loading in the same place.
 */
const EMPTY_CART_SKIN = `.so-cart-page:has(.so-cart__empty) {
  max-width: none; min-height: min(72svh, 48rem); padding-block: var(--so-space-xl) calc(var(--so-space-xl) + ${emptyHeight(1)}); padding-inline: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2); background: ${emptyGround(1)}; animation: barrow-empty 0.2s 0.3s backwards;
}
.so-cart-page:has(.so-cart__empty) > h1 { margin-block-end: var(--so-space-xs); font-family: var(--so-text-lead-family); font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); font-weight: 500; letter-spacing: 0; }
.so-cart-page:has(.so-cart__empty) > .so-cart { max-width: none; }
.so-cart-page .so-cart__empty { max-width: 9em; font-family: var(--so-text-display-family); font-size: clamp(3rem, 9vw, 8.5rem); line-height: 0.96; font-weight: var(--so-text-display-weight); letter-spacing: var(--so-text-display-tracking); text-transform: var(--so-text-display-transform, none); text-wrap: balance; color: var(--so-color-text); }
.so-cart-drawer .so-cart:has(> .so-cart__empty) { padding-block: var(--so-space-lg) calc(var(--so-space-lg) + ${emptyHeight(0.75)}); background: ${emptyGround(0.75)}; animation: barrow-empty 0.2s 0.3s backwards; }
.so-cart-drawer .so-cart__empty { font-family: var(--so-text-h1-family); font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); font-weight: var(--so-text-h1-weight); letter-spacing: var(--so-text-h1-tracking); text-transform: var(--so-text-h1-transform, none); text-wrap: balance; color: var(--so-color-text); }
@keyframes barrow-empty { from { opacity: 0; } }
`;

/**
 * The archive page of a collection of guides or stories, which Studio draws with its own scoped rules (two to four
 * classes, so these name theirs more often): Barrow's flat index, as on its home pages. The cards after the lead have
 * no box; they take as many columns as there are of them, up to three, and one alone lies beside its picture (when it
 * has one) like the lead. The
 * title stands on the campaign ground, the width of the page, so an index opens as the shop's other pages do.
 */
const ARCHIVE_SKIN = `.so-archive__grid.so-archive__grid .so-archive__card.so-archive__card.so-archive__card { padding: 0; border: 0; border-radius: 0; }
.so-archive__card .so-archive__image.so-archive__image.so-archive__image { border-radius: var(--so-radius-picture, var(--so-radius-sm)); }
.so-archive .so-archive__header.so-archive__header { padding-block-end: var(--so-space-xl); background: var(--so-color-campaign, var(--so-color-surface-alt)); box-shadow: 0 0 0 100vmax var(--so-color-campaign, var(--so-color-surface-alt)); clip-path: inset(-12rem -100vmax 0); }
@media (min-width: 1024px) {
  .so-archive__grid.so-archive__grid.so-archive__grid:has(> li:nth-child(2):last-child) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 768px) {
  .so-archive__grid.so-archive__grid.so-archive__grid:has(> li:only-child) { grid-template-columns: minmax(0, 1fr); }
  .so-archive__grid.so-archive__grid > li:only-child > .so-archive__card.so-archive__card.so-archive__card:has(.so-archive__image) { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: var(--so-space-xl); }
}
`;

const LOST_DRAWINGS = [[MISSING_SHIRT, 'shirts'], [MISSING_STOOL, 'furniture'], [MISSING_DROP, 'drops'], [MISSING_CUP, 'cups'], [MISSING_TAPE, 'tapes']] as const;
const lostHeight = LOST_DRAWINGS.map(([, id]) => `var(--so-space-lost-${id}, 0px)`).join(' + ');
const lostGround = LOST_DRAWINGS.map(([art, id]) => `${art} 50% 100% / auto var(--so-space-lost-${id}, 0px) no-repeat`).join(', ');

/** The page a wrong address shows: the same few words, as a poster on the shop's own ground, over its drawing when it has one. */
const NOT_FOUND_SKIN = `.so-not-found.so-not-found.so-not-found {
  display: flex; align-items: flex-end; min-height: min(72svh, 48rem);
  padding-block-end: calc(var(--so-space-section) + ${lostHeight});
  background: ${lostGround}, var(--so-color-campaign, var(--so-color-surface-alt));
}
.so-not-found .so-not-found__inner.so-not-found__inner { width: 100%; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); }
.so-not-found .so-not-found__heading.so-not-found__heading { font-size: clamp(3.25rem, 13vw, 13rem); line-height: 0.92; text-wrap: balance; }
:root:is(:lang(ar), :lang(fa), :lang(ur), :lang(zh), :lang(ja), :lang(ko)) :is(.so-not-found__heading, .so-cart-page .so-cart__empty) {
  line-height: var(--so-text-display-line-height);
}
.so-not-found .so-not-found__message.so-not-found__message { max-width: 36ch; margin-block-start: var(--so-space-lg); }
@media (max-width: 767px) { .so-not-found .so-not-found__heading.so-not-found__heading { font-size: clamp(3rem, 20vw, 8rem); overflow-wrap: anywhere; } }
`;

/** Barrow base stylesheet: reset, document defaults, shared primitive styles and the shop skin. */
export const BARROW_BASE_CSS = `/* Barrow theme base styles */
${SHARED_BASE_CSS}
${SHOP_SKIN}
${CART_SKIN}
${EMPTY_CART_SKIN}
${ARCHIVE_SKIN}
${NOT_FOUND_SKIN}`;
