/* Octavo's base stylesheet: Foundation's primitives, restyled square and quiet for reading (shared/core-contract.ts). */
/** Every text style the themes define, whose metrics the base stylesheet adjusts for other scripts. */
const TEXT_STYLES = ['display', 'book', 'button', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'eyebrow', 'stat'];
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
  [class*='--tone-'], .so-surface,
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
  /* A field and an outline button need the same strength on a cover or brand colour. */
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
}`;


/**
 * A section's root (any component's, in any copy of it) whose tone paints the whole band, untouched by the placement's
 * own styles (which could give it another ground).
 */
const SECTION_ROOT = `section.so-section:not([class*='so-o-'])`;
/**
 * Two neighbouring sections on the same tone, the second of which joins the first one's band, unless the first keeps no
 * padding or the second's author chose its room: a spacing or height option other than the standard one (a Section's
 * Compact, Spacious, Medium, Tall or Fills the screen, whose content is placed within that room), or padding of its own
 * (any style the placement sets on its root gives it an `so-o-` class, which SECTION_ROOT leaves out). The author's
 * choice is the one a reader of the inspector sees, so it is the one that holds.
 */
const EXPLICIT_SPACING = `:is([class*='--spacing-']:not(${ends('--spacing-default')}), [class*='--height-']:not(${ends('--height-default')}))`;
/** A layout that paints a ground of its own whatever its tone, so the section after it keeps its room: Search's sentence. */
const OWN_GROUND = ':not(.site-search--layout-sentence)';
const SAME_TONE = ['default', 'muted', 'inverse', 'brand']
  .map((tone) => `${SECTION_ROOT}${OWN_GROUND}${ends(`--tone-${tone}`)}:not(${ends('--spacing-none')}) + ${SECTION_ROOT}${ends(`--tone-${tone}`)}:not(${EXPLICIT_SPACING})`)
  .join(',\n');

/* One topic, or one guest, of a list with its pictures at the side (the podcast's episodes). */
const DIVIDER = `.so-archive:has(> .so-archive__inner > .so-archive__header > .so-archive__eyebrow a):has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__card--flip, .so-archive__card--lead, .so-archive__list--narrow, .so-archive__facts)))`;

/** The grid of an archive that shows pictures and no facts, unless it is a topic's page (which has its own band). */
const BOARD = `.so-archive:not(:has(:is(.so-archive__eyebrow a, .so-archive__facts))) .so-archive__inner.so-archive__inner > ul.so-archive__grid:has(.so-archive__image)`;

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
export const SHARED_BASE_CSS = `*, *::before, *::after { box-sizing: border-box; }
/* A jump within the page is a jump: nothing glides down a long page (the brief allows motion only as a tone change). */
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
/* A placement's styles for a code component are important; ":not(#so-motion)" (an id no element has) gives the
   reduced-motion rule an id's weight, so it still wins over them. A duration alone would set every property of every
   element moving, its type size among them, and a page could be drawn for a moment at a size it was leaving: so only
   an element that names what it moves has anything to move. */
@media (prefers-reduced-motion: reduce) { *, ::before, ::after { transition-property: none; } :not(#so-motion), :not(#so-motion)::before, :not(#so-motion)::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }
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
/* Leave joined letters intact. Titles, button labels and the book face follow the language
   of the page, including where the letter spacing is set on a local text style. */
:root:is(:dir(rtl), :lang(zh), :lang(ja), :lang(ko)) {
  ${TEXT_STYLES.map((t) => `--so-text-${t}-tracking: 0;`).join(' ')}
}
:root:dir(rtl) { ${TEXT_STYLES.map((t) => `--so-text-${t}-transform: none;`).join(' ')} }
/* Keep the author's kicker size. Give taller glyphs room above and below a wrapped heading. */
:root:is(:lang(ar), :lang(fa), :lang(ur), :lang(zh), :lang(ja), :lang(ko)) {
  --so-text-display-line-height: 1.2; --so-text-book-line-height: 1.2;
  --so-text-h1-line-height: 1.2; --so-text-h2-line-height: 1.24; --so-text-h3-line-height: 1.3;
  --so-text-eyebrow-line-height: 1.45; --so-text-button-line-height: 1.4;
}
/* Headings in Chinese, Japanese and Korean break only where a line may; Korean keeps its words whole. */
:is(:lang(zh), :lang(ja), :lang(ko)) :is(h1, h2, h3, h4, h5, h6) { line-break: strict; }
:lang(ko) :is(h1, h2, h3, h4, h5, h6, p) { word-break: keep-all; }
/* Arabic letterforms run taller and deeper than Latin, and CJK text reads better a little looser: reading text
   opens its leading for both. */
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
/* Jump links and pinned columns clear the sticky masthead. Until it measures its own height, allow
   for one row on pages with a sticky header. Other pages need no reservation. */
:where(:root:has(.so-header--sticky)) { --so-header-offset: 4.5rem; }
[id] { scroll-margin-top: calc(var(--so-header-offset, 0px) + 1rem); }
/* So does whatever takes focus, even when it is already on screen behind the header. The header's own controls are
   left out, so moving through them never moves the page (which is why this is a margin on the target: scroll
   padding on the page would move it for them too), and so is a dialog's content, which the header never covers. */
:where(:focus:not(.so-header *, dialog *)) { scroll-margin-top: calc(var(--so-header-offset, 0px) + 1rem); }
/* Dark and brand sections set the colours drawn on them (--so-surface-ink and its pair); elsewhere the theme's own apply. */
${SURFACES}
:focus-visible { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
/* Reverse the same two inks as the primary action so selected links remain readable. */
::selection { background-color: var(--so-surface-ink, var(--so-color-brand)); color: var(--so-surface-ink-text, var(--so-color-on-brand)); }

/* Moved up by its own height, so it stays out of sight at any text size until it is focused. */
.so-skip-link {
  position: absolute; inset-inline-start: var(--so-space-sm); inset-block-start: var(--so-space-sm); z-index: 100;
  transform: translateY(calc(-100% - 2 * var(--so-space-sm)));
  max-inline-size: calc(100% - 2 * var(--so-space-sm)); min-block-size: 2.75rem;
  padding: var(--so-space-xs) var(--so-space-md); border-radius: var(--so-radius-sm);
  background: var(--so-color-text); color: var(--so-color-background); text-decoration: none;
}
.so-skip-link:focus { transform: none; }

.so-rich > * + * { margin-top: 1.05em; }
/* Inline links take the surrounding text colour, so they stay readable on every section tone, and a full-strength
   underline marks where each begins and ends without colour (thicker under the pointer). */
.so-rich a { color: var(--so-surface-ink, var(--so-color-brand)); text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.22em; text-decoration-color: currentColor; transition: text-decoration-thickness 150ms cubic-bezier(0.2, 0, 0, 1); }
.so-rich a:hover { text-decoration-color: currentColor; text-decoration-thickness: max(2px, 0.125em); }
.so-rich h2 { font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); font-weight: var(--so-text-h2-weight); letter-spacing: var(--so-text-h2-tracking); }
.so-rich h3 { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.so-rich h4 { font-family: var(--so-text-h4-family); font-size: var(--so-text-h4-size); line-height: var(--so-text-h4-line-height); font-weight: var(--so-text-h4-weight); letter-spacing: var(--so-text-h4-tracking); text-transform: var(--so-text-h4-transform); }
.so-rich blockquote { padding-inline-start: 1.25em; border-inline-start: 1px solid color-mix(in srgb, currentColor 40%, transparent); }
.so-rich blockquote > * + * { margin-top: 0.75em; }
.so-rich--number { padding-inline-start: 1.5em; list-style: decimal; display: grid; gap: 0.65em; }
.so-rich--number > * + * { margin-top: 0; }

.so-link { color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-btn-bg, none); text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.2em; text-decoration-color: currentColor; transition: text-decoration-thickness 150ms cubic-bezier(0.2, 0, 0, 1); }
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

/* A carousel's count of the slides showing, and its Previous and Next buttons, in the colours of the ground they sit on.
   A control's edge is its ink at 56%, at least 3:1 against any ground the theme's variations give it. */
.so-carousel__status { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
.so-carousel__step {
  display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border-radius: var(--so-radius-md);
  border: 1px solid color-mix(in srgb, currentColor 56%, transparent); background: none; color: var(--so-surface-ink, currentColor);
  transition: border-color 160ms ease, background-color 160ms ease;
}
.so-carousel__step:not([aria-disabled='true']):hover { border-color: currentColor; background: color-mix(in srgb, currentColor 8%, transparent); }

/* A list's category filter: a row of pills above its items, the one chosen filled in, each a fingertip tall at every
   width (WCAG 2.5.5's 44 px). Disabled until the page's script runs, they look the same, so nothing moves when they
   start working. */
.so-filter { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-end: var(--so-space-lg); }
.so-filter__pill {
  display: inline-flex; align-items: center; min-width: 44px; min-height: max(44px, 2.5rem); padding: 0.35em 0.95em; border-radius: var(--so-radius-md);
  border: 1px solid color-mix(in srgb, currentColor 56%, transparent); background: none; color: inherit; font: inherit;
  font-family: var(--so-text-small-family); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease;
}
.so-filter__pill:disabled { cursor: default; }
.so-filter__pill:not([aria-pressed='true']):not(:disabled):hover { border-color: currentColor; }
.so-filter__pill[aria-pressed='true'] {
  border-color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-surface-ink, var(--so-color-brand)); color: var(--so-surface-ink-text, var(--so-color-on-brand));
}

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
  /* A button answers by tone alone, settling quickly: nothing moves. */
  transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1), box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
}
/* A button is as wide as its label and padding. Left to stretch, a button placed straight into a stack, a section or a
   grid fills the whole row. Only the width is set, so a parent's centring or end alignment still places it. Zero
   specificity: any Width the page sets, at any size, wins wherever it sits in the cascade. The header's call to
   action is left to its own menu layout, which stretches it across the phone menu. */
:where(.so-btn:not(.so-header__cta)) { width: fit-content; }
/* Colours come from --so-btn-bg / --so-btn-fg, which the generator sets wherever a button's colours are styled
   (resetting --so-btn-bg-hover), so the hover state follows the colour actually shown. */
.so-btn--primary {
  --so-btn-bg: var(--so-surface-ink, var(--so-color-brand)); --so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
  --so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
}
:is(a, button).so-btn--primary:hover { background: var(--so-btn-bg-hover, color-mix(in srgb, var(--so-btn-bg) 84%, #000)); }
/* A button that cannot be used yet (a signup with no form service) says so: no fill, the dashed edge its unready fields
   have, its label a step quieter than the text around it (still well above 4.5:1), and no hover or press, because no
   click lands. */
button.so-btn:disabled, button.so-btn:disabled:hover { cursor: default; background: transparent; color: color-mix(in srgb, currentColor var(--so-surface-quiet, 78%), transparent); border-style: dashed; border-color: color-mix(in srgb, currentColor 64%, transparent); }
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
   leaving it at the far edge. Like every button it answers by tone alone: the arrow stays where it is. The arrow is
   an inline block that counts no width of its own (contain: inline-size), its glyph indented past its gap into room
   kept at the end for it (the gap and up to 1em of glyph). As a box of its own it takes no underline from the label,
   and counting no width it always fits on the last word's line, however the label wraps or balances. A component
   that takes the arrow away gives the room back with --so-btn-arrow-room: 0px. */
.so-btn--text:not(:has(.so-link__icon)) { display: inline-block; padding-inline-end: var(--so-btn-arrow-room, 1.4em); text-align: start; align-content: center; }
@media (any-pointer: coarse), (max-width: 767.98px) { .so-btn--text { min-height: 44px; min-width: 44px; } }
.so-btn--text::after { content: '→'; content: '→' / ''; display: inline-block; contain: inline-size; text-indent: 0.4em; white-space: nowrap; }
/* Right to left, the arrow points the way the text runs. */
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
  content: ''; position: absolute; inset-inline-start: 0; top: 0.36em; width: 1.05em; height: 1.05em; border-radius: var(--so-radius-sm);
  background: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 14%, transparent);
  -webkit-mask: none;
}
.so-rich--check li::after {
  content: ''; position: absolute; inset-inline-start: 0.33em; top: 0.54em; width: 0.38em; height: 0.6em;
  border: solid var(--so-surface-ink, var(--so-color-brand)); border-width: 0 2px 2px 0; transform: rotate(45deg);
}
.so-rich--bullet li { position: relative; padding-inline-start: 1.25em; }
.so-rich--bullet li::before { content: ''; position: absolute; inset-inline-start: 0.2em; top: 0.7em; width: 5px; height: 5px; border-radius: 0; background: currentColor; }

details > summary { list-style: none; cursor: pointer; }
details > summary::-webkit-details-marker { display: none; }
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
  .so-rich :is(p, li, blockquote) { orphans: 3; widows: 3; }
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

/* An entry's own text (Studio's so-article-body, styled again by each entry route: hence body as the context).
   Octavo's entry layouts set the measure on the whole column (collections/parts.ts MEASURE), so every block fills it
   and the headline, cover, text and colophon share both edges. The text opens straight under the cover or the facts,
   its section headings take room above and sit close to what they introduce, and its last paragraph ends on a small
   square end mark in the text's own ink, the publication's sign that the piece is over. A profile, a book or an
   appearance, whose text is a short note that often ends on a link, sets it in a section (NOTE_COLUMN,
   collections/parts.ts), which takes no mark, so the mark never sits beside a link like a stray glyph. */
body .so-rich.so-article-body > :is(p, h2, h3, h4, blockquote, ul, ol) { max-inline-size: none; }
body .so-rich.so-article-body > :first-child { margin-top: 0; }
body .so-rich.so-article-body > * + h2 { margin-top: 1.4em; }
body .so-rich.so-article-body > * + :is(h3, h4) { margin-top: 1.5em; }
body .so-rich.so-article-body > :is(h2, h3, h4) + * { margin-top: 0.55em; }
/* A conversation: a paragraph that opens with a bold name on a line of its own. The name stands over the words, and
   hangs in the margin beside them where the page has one. */
body .so-rich.so-article-body > p > strong:first-child:has(+ br) { font-family: var(--so-text-h3-family); font-weight: var(--so-text-h3-weight); color: var(--so-color-brand); }
@media (min-width: 1100px) {
  body .so-rich.so-article-body > p:has(> strong:first-child + br) { position: relative; }
  body .so-rich.so-article-body > p > strong:first-child:has(+ br) { position: absolute; inset-inline-end: calc(100% + var(--so-space-lg)); inline-size: 9rem; text-align: end; }
  body .so-rich.so-article-body > p > strong:first-child + br { display: none; }
}
/* The sentence a piece turns on: larger than anything in the column but the headlines, in the reading face, and where the
   page has a margin it steps out into it on both sides. */
body .so-rich.so-article-body > blockquote { margin-block: 1.35em; margin-inline: 0; padding: 0; border: 0; font-size: clamp(1.5rem, 1.2rem + 1.1vw, 2.125rem); line-height: 1.28; font-style: normal; text-wrap: pretty; }
@media (min-width: 1100px) { body .so-rich.so-article-body > blockquote { margin-inline: -4rem; } }
/* In a person's note the quotation is what they said, and the largest thing after their name. */
body .so-rich.so-article-body > p:first-child + blockquote:last-child { margin: var(--so-space-sm) 0 0; font-family: var(--so-text-h2-family); font-size: calc(var(--so-text-h1-size) * 0.9); font-weight: var(--so-text-h2-weight); line-height: 1.12; letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
/* The same across a whole page (an aside, collections/parts.ts): a writer's sentence in the reading face, as large as a
   headline, with the piece it comes from over it. */
body aside > .so-rich.so-article-body > p:first-child + blockquote:last-child { max-inline-size: 19em; font-family: var(--so-text-body-family); font-size: clamp(2rem, 1.1rem + 3.6vw, 4.25rem); font-weight: var(--so-text-body-weight); line-height: 1.1; letter-spacing: -0.02em; }
/* A page of prose (a section within a section, collections/parts.ts): larger, and its paragraphs run on with an indent
   as a book's do, except the first and any that follows something else. */
body section > section > .so-rich.so-article-body { font-size: clamp(1.25rem, 1.1rem + 0.7vw, 1.625rem); line-height: 1.55; }
body section > section > .so-rich.so-article-body > p { text-wrap: pretty; }
@media (min-width: 768px) { body section > section > .so-rich.so-article-body > p:last-child { text-wrap: balance; } }
body section > section > .so-rich.so-article-body > p + p { margin-top: 0; text-indent: 1.6em; }
body .so-rich.so-article-body > :is(p, blockquote):last-child::after,
body .so-rich.so-article-body > :is(ul, ol):last-child > li:last-child::after { content: '\\00a0\\00a0\\00a0\\00a0'; background: linear-gradient(currentColor, currentColor) 100% 66% / 0.5em 0.5em no-repeat; }
body :is(article > div > section, aside) > .so-rich.so-article-body > :is(p, blockquote):last-child::after,
body :is(article > div > section, aside) > .so-rich.so-article-body > :is(ul, ol):last-child > li:last-child::after { content: none; }
/*
 * A book's page (a division inside a section, collections/entries.ts). A table that opens the text belongs to the band
 * above it: it carries the cover ink on, its figures the size of a headline, and a column with nothing in it keeps its
 * rules past the last row, so that it reads as left blank. With one, the cover steps back beside the title.
 */
body article > section > div > .so-rich.so-article-body > :is(p, ul, ol) { font-size: var(--so-text-lead-size); line-height: 1.6; }
body article > section > div > .so-rich.so-article-body > :is(p, blockquote):last-child::after { content: none; }
body article > section > div > .so-rich.so-article-body > h2 { max-inline-size: 13em; font-size: calc(var(--so-text-h1-size) * 0.92); line-height: 1.08; text-wrap: balance; }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) { overflow: visible; inline-size: auto; max-inline-size: none; margin: calc(-1 * var(--so-space-2xl)) calc(50% - 50vw) var(--so-space-2xl); padding: 0 max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2)) var(--so-space-2xl); border: 0; background-color: var(--so-color-cover-2); color: var(--so-color-on-cover-2); }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) table { inline-size: 100%; min-inline-size: 0; table-layout: fixed; font-family: var(--so-text-body-family); font-size: clamp(1.75rem, 0.9rem + 3.4vw, 3.75rem); line-height: 1.1; font-variant-numeric: oldstyle-nums tabular-nums; }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) :is(th, td) { padding-block: 0.16em; padding-inline: 0 var(--so-space-sm); border: 0; border-block-end: 1px solid color-mix(in srgb, currentColor 30%, transparent); text-align: start; }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) th { padding-block: var(--so-space-sm); font-family: var(--so-text-small-family); font-size: var(--so-text-body-size); border-block-end-color: currentColor; }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) tr > * + * { padding-inline-start: clamp(0.75rem, 1.8vw, 1.5rem); border-inline-start: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) tr:last-child > td { padding-block-end: var(--so-space-xl); border-block-end: 0; }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table) td:empty { border-block-end-color: transparent; }
body article:has(> section > div > .so-article-body > div:first-child > table) { overflow-x: clip; }
body article:has(> section > div > .so-article-body > div:first-child > table) > header img { inline-size: clamp(6rem, 15vw, 12rem); flex: 0 0 auto; margin-block-end: 0; }
body article:has(> section > div > .so-article-body > div:first-child > table) > header > div { flex-wrap: nowrap; align-items: flex-start; column-gap: var(--so-space-lg); padding-block-end: var(--so-space-lg); }
body article:has(> section > div > .so-article-body > div:first-child > table) > header > div > div { padding-block-end: 0; }
/* A picture of its own between the two carries the band on too, from edge to edge, and the cover steps back as it does
   over a table. */
body article:has(> section > div > .so-article-body) > header:has(+ :is(img, picture)) img { inline-size: clamp(6rem, 15vw, 12rem); flex: 0 0 auto; margin-block-end: 0; }
body article:has(> section > div > .so-article-body) > header:has(+ :is(img, picture)) > div { flex-wrap: nowrap; align-items: flex-start; column-gap: var(--so-space-lg); padding-block-end: var(--so-space-lg); }
body article:has(> section > div > .so-article-body) > header:has(+ :is(img, picture)) > div > div { padding-block-end: 0; }
/*
 * A table with a place left blank is a page of the ledger itself: the theme's paper from edge to edge under the cover ink,
 * ruled across in a thin line and down in a double one. A picture between the band and that page lies on it, over the
 * last column, as something put down there.
 */
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table td:empty) { padding-block-start: var(--so-space-md); background-color: var(--so-color-surface); color: var(--so-color-text); }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table td:empty) :is(td, td:empty) { border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent); }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table td:empty) th { border-block-end: 2px solid var(--so-color-brand); }
body article > section > div > .so-rich.so-article-body > div:first-child:has(> table td:empty) tr > * + * { border-inline-start: 4px double var(--so-color-brand); }
body article:has(> section > div > .so-article-body > div:first-child td:empty) > header + :is(img, picture) { position: relative; z-index: 1; display: block; inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content)); block-size: 0; margin-inline: auto; }
body article:has(> section > div > .so-article-body > div:first-child td:empty) > header + picture img { position: absolute; inset-block-start: clamp(4rem, 7vw, 6.5rem); inset-inline-end: 4%; inline-size: auto; block-size: clamp(13rem, 4rem + 26vw, 27rem); max-inline-size: none; }
/*
 * Quotations in a row are one printed page: paper, a shade where it runs into the spine, a book's margins and measure,
 * paragraphs that run on with an indent, and the opening words of the chapter standing alone at its head.
 */
body article > section > div > .so-rich.so-article-body > blockquote { margin: 0 calc(-1 * var(--so-container-gutter)); padding-inline: 1.75rem 1.5rem; background: linear-gradient(to right, color-mix(in srgb, var(--so-color-text) 13%, transparent), transparent 2.5rem) var(--so-color-surface); color: var(--so-color-text); font-size: 1.1875rem; line-height: 1.62; text-wrap: pretty; }
body article > section > div > .so-rich.so-article-body > blockquote:dir(rtl) { background-image: linear-gradient(to left, color-mix(in srgb, var(--so-color-text) 13%, transparent), transparent 2.5rem); }
body article > section > div > .so-rich.so-article-body > blockquote + blockquote { text-indent: 1.5em; }
body article > section > div > .so-rich.so-article-body > :not(blockquote) + blockquote { margin-block-start: var(--so-space-2xl); padding-block-start: 4rem; }
body article > section > div > .so-rich.so-article-body > blockquote:not(:has(+ blockquote)) { margin-block-end: var(--so-space-md); padding-block-end: 4rem; }
body article > section > div > .so-rich.so-article-body > blockquote:has(> strong:only-child) { padding-block-end: 2.5rem; font-size: 1.5rem; text-align: center; }
body article > section > div > .so-rich.so-article-body > blockquote:has(> strong:only-child) strong { font-weight: 500; }
body article > section > div > .so-rich.so-article-body > blockquote:has(> strong:only-child) + blockquote { text-indent: 0; }
@media (min-width: 768px) {
  body article:has(> section > div > .so-article-body > div:first-child > table) > header > div { align-items: flex-end; }
  body article:has(> section > div > .so-article-body) > header:has(+ :is(img, picture)) > div { align-items: flex-end; }
  body article > section > div > .so-rich.so-article-body > blockquote { margin-inline: calc((100% - 41rem) / 2); padding-inline: 6rem 5rem; font-size: 1.3125rem; line-height: 1.6; }
  body article > section > div > .so-rich.so-article-body > :not(blockquote) + blockquote { padding-block-start: 7rem; }
  body article > section > div > .so-rich.so-article-body > blockquote:not(:has(+ blockquote)) { padding-block-end: 7rem; }
}
/* A table in a piece reads as the Text section's do: the whole of it in the small sans with tabular figures, the header
   row a step heavier on its rule. */
body .so-rich.so-article-body table { font-family: var(--so-text-small-family); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); font-variant-numeric: tabular-nums; }
body .so-rich.so-article-body table th { font-weight: var(--so-text-h3-weight); line-height: 1.35; vertical-align: bottom; border-block-end: 1px solid currentColor; }
body .so-rich.so-article-body table :is(th, td):first-child { padding-inline-start: 0; }
/* Five or more columns are held to a readable width and scroll inside their box on a phone, rather than crush. */
body .so-rich.so-article-body table:has(tr > :nth-child(5)) { min-inline-size: 36em; }
/* The entry's people and topics, in the header's credit and the colophon under the text, are links on their own
   rather than words in a sentence: each takes a full fingertip, its words centred in it. */
body article > header .so-rich a, body .so-article-body ~ footer .so-rich a { display: inline-flex; align-items: center; min-block-size: 44px; min-inline-size: 44px; }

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

/* A collection's archive: a page of the publication's index, drawn in the front page's grammar. The heading hangs from
   the strong rule, as a section head does, and from desktop it sits in a rail beside the list (three columns to nine,
   the hung lists' split on the home pages), so the list reaches the page's edge instead of stopping two thirds across.
   Studio draws the archive with scoped styles, so every selector carries the archive's own classes for weight. */
.so-archive .so-archive__inner > .so-archive__header { gap: var(--so-space-xs); padding-block-start: var(--so-space-sm); border-block-start: 1px solid currentColor; }
.so-archive .so-archive__header .so-archive__eyebrow { display: flex; flex-wrap: wrap; align-items: center; }
.so-archive .so-archive__header .so-archive__eyebrow a { margin-block: calc((1lh - 2.75rem) / 2); }
/* The archive switches to its rail where every band does: at 56rem of content, measured inside the gutters. */
.so-archive { container-type: inline-size; }
/* On a phone or tablet the first entry follows the heading closely, as an index's first line does. */
@container (max-width: 55.99rem) {
  .so-archive .so-archive__inner:has(> :is(.so-archive__list, .so-archive__grid)) { row-gap: var(--so-space-lg); }
}
@container (min-width: 56rem) {
  .so-archive .so-archive__inner:has(> .so-archive__list) {
    /* The rail is the section grid's own (three of twelve columns and their gutters), so the list starts on the column-4
       seam under the masthead's first route. */
    --archive-cols: max(2, var(--so-grid-columns));
    --archive-span: round(max(1, min(var(--archive-cols) - 1, var(--archive-cols) * 3 / 12)), 1);
    display: grid; grid-template-columns: calc((100% - (var(--archive-cols) - 1) * var(--so-grid-gutter)) / var(--archive-cols) * var(--archive-span) + (var(--archive-span) - 1) * var(--so-grid-gutter)) minmax(0, 1fr);
    column-gap: var(--so-grid-gutter); row-gap: var(--so-space-xl); align-items: start;
  }
  .so-archive .so-archive__inner:has(> .so-archive__list) > * { grid-column: 2; }
  /* The heading takes the first row beside the list; page links, when there are any, make the only row after it. */
  .so-archive .so-archive__inner:has(> .so-archive__list) > .so-archive__header { grid-column: 1; grid-row: 1; }
  /* In the rail the page's heading takes the section heading's size, so a long collection name fits its column. */
  .so-archive .so-archive__inner:has(> .so-archive__list) > .so-archive__header .so-archive__heading {
    font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); overflow-wrap: anywhere;
  }
}
/* A list of words alone (Text only) has nothing but type to open on: the collection's name at the display size over the
   run, and every title a step up, in the heading face. */
.so-archive .so-archive__inner:has(> .so-archive__list--narrow) > .so-archive__header { padding-block-start: 0; border-block-start: 0; }
.so-archive .so-archive__inner:has(> .so-archive__list--narrow) > .so-archive__header .so-archive__heading {
  font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.35), 13vw); font-weight: var(--so-text-display-weight);
  line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); overflow-wrap: break-word;
}
.so-archive .so-archive__inner .so-archive__list--narrow .so-archive__title {
  font-family: var(--so-text-h2-family); font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); font-weight: var(--so-text-h2-weight);
  line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking);
}
@container (min-width: 56rem) {
  .so-archive .so-archive__inner:has(> .so-archive__list--narrow) { row-gap: var(--so-space-2xl); }
  .so-archive .so-archive__inner:has(> .so-archive__list--narrow) > .so-archive__header { grid-column: 1 / -1; }
  .so-archive .so-archive__inner:has(> .so-archive__list--narrow) > .so-archive__header ~ * { grid-row: auto; }
  .so-archive .so-archive__inner:has(> .so-archive__list--narrow) > ul.so-archive__list--narrow { grid-column: 1 / -1; }
}
@media (min-width: 1024px) {
  .so-archive .so-archive__list--narrow:has(:is(.so-archive__meta, .so-archive__facts)) .so-archive__card > .so-archive__text { grid-template-columns: minmax(10rem, 3fr) minmax(0, 9fr); column-gap: var(--so-grid-gutter); }
}
/* Records with their portrait at the row's end (a directory of people): the collection's name across the page, each name
   at the heading size, and the portraits large. */
.so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > .so-archive__header { padding-block-start: 0; border-block-start: 0; }
.so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > .so-archive__header .so-archive__heading {
  font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.35), 13vw); font-weight: var(--so-text-display-weight);
  line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); overflow-wrap: break-word;
}
@container (min-width: 56rem) {
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > .so-archive__header { grid-column: 1 / -1; }
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > .so-archive__header ~ * { grid-row: auto; grid-column: 1 / -1; }
}
/* The run itself is a sheet of paper on the first cover ink, as an edition's own page is. */
.so-archive:has(> .so-archive__inner > .so-archive__list--narrow):not(:has(.so-archive__post)) { background-color: var(--so-color-cover); color: var(--so-color-on-cover); padding-block-end: 0; }
.so-archive:has(> .so-archive__inner > .so-archive__list--narrow):not(:has(.so-archive__post)) .so-archive__header * { color: inherit; }
.so-archive .so-archive__inner > ul.so-archive__list--narrow:not(:has(.so-archive__post)) { padding: var(--so-space-sm) clamp(var(--so-space-md), 6vw, var(--so-space-2xl)) var(--so-space-2xl); border-block: 0; background-color: var(--so-color-surface); color: var(--so-color-text); }
.so-archive:has(> .so-archive__inner > .so-archive__list--narrow):not(:has(.so-archive__post)) .so-archive__inner:has(> .so-archive__pages) { padding-block-end: var(--so-space-xl); }

/* Full posts read as an open notebook: each piece's date and subject in the margin, its title at the first heading's
   size, then the picture and the words down one generous column. */
.so-archive .so-archive__inner > ul.so-archive__list--narrow:has(.so-archive__post) { border-block-end: 0; }
.so-archive .so-archive__inner > ul.so-archive__list--narrow:has(.so-archive__post) > li { padding-block: var(--so-space-lg) var(--so-space-2xl); }
.so-archive .so-archive__post .so-article-body { max-inline-size: 38em; font-size: var(--so-text-body-size); }
@media (min-width: 900px) {
  .so-archive .so-archive__inner .so-archive__post { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 9fr); grid-template-rows: auto auto 1fr; gap: var(--so-space-lg) var(--so-grid-gutter); align-items: start; }
  .so-archive .so-archive__inner .so-archive__post > .so-archive__text { display: contents; }
  .so-archive .so-archive__inner .so-archive__post :is(.so-archive__category, .so-archive__meta) { grid-column: 1; grid-row: 1; margin: 0; }
  .so-archive .so-archive__inner .so-archive__post .so-archive__category + .so-archive__post-title + .so-archive__meta { padding-block-start: 2lh; }
  .so-archive .so-archive__inner .so-archive__post .so-archive__post-title { grid-column: 2; grid-row: 1; margin: 0; max-inline-size: 18em; font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.05), 7vw); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); font-weight: var(--so-text-display-weight); text-wrap: balance; }
  .so-archive .so-archive__inner .so-archive__post .so-archive__photo { grid-column: 2; grid-row: 2; margin: 0; inline-size: 100%; block-size: auto; aspect-ratio: auto; max-block-size: 30rem; object-fit: cover; }
  .so-archive .so-archive__inner .so-archive__post > .so-article-body { grid-column: 2; margin: 0; font-size: var(--so-text-lead-size); }
}

/* A grid of pictures is the page itself: no rail and no rule, the collection's name at the display size over the whole
   width, and covers edge to edge with no hairline over them. */
.so-archive .so-archive__inner:has(> :is(.so-archive__grid, .so-archive__masonry)) > .so-archive__header { padding-block-start: 0; border-block-start: 0; }
.so-archive .so-archive__inner:has(> :is(.so-archive__grid, .so-archive__masonry)) > .so-archive__header .so-archive__heading {
  font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.35), 13vw); font-weight: var(--so-text-display-weight);
  line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); overflow-wrap: break-word;
}
/* The list opens on a hairline: level with the heading's strong rule beside it, or under the heading on a narrow screen. */
.so-archive .so-archive__inner > ul.so-archive__list { border-block-start: 1px solid var(--so-color-border); }

/*
 * A topic filed like a card: the topic's name on the tab of a divider, its stories on the card below, and the next
 * divider's tab standing behind. The card and its tab take the cover's two colours in every look.
 */
${DIVIDER} { --divider: var(--so-color-cover); --divider-ink: var(--so-color-on-cover); --so-surface-ink: var(--divider-ink); padding-block-end: 0; overflow-x: clip; }
${DIVIDER} .so-archive__inner.so-archive__inner { row-gap: 0; }
${DIVIDER} .so-archive__inner.so-archive__inner > .so-archive__header { position: relative; grid-column: 1 / -1; justify-self: start; inline-size: fit-content; max-inline-size: 100%; padding: var(--so-space-sm) clamp(1.5rem, 5vw, 4.5rem) 0 0; border: 0; color: var(--divider-ink); isolation: isolate; }
${DIVIDER} .so-archive__inner.so-archive__inner > .so-archive__header::before { content: ''; position: absolute; inset: 0 0 -1px -100vmax; z-index: -1; background: var(--divider); border-start-end-radius: 0.75rem; transform: skewX(12deg); transform-origin: 100% 100%; }
${DIVIDER} .so-archive__inner.so-archive__inner > .so-archive__header::after { content: ''; position: absolute; inset-block: 1.25rem 0; inset-inline-start: 100%; inline-size: 100vmax; z-index: -2; background: linear-gradient(color-mix(in srgb, var(--divider) 34%, var(--so-color-background)) 0 0) 0 0 / 100% 100% no-repeat; transform: skewX(12deg); transform-origin: 100% 100%; border-start-end-radius: 0.75rem; max-inline-size: clamp(5rem, 22vw, 18rem); }
${DIVIDER} .so-archive__inner.so-archive__inner > .so-archive__header :is(.so-archive__eyebrow, .so-archive__eyebrow a, .so-archive__heading) { color: inherit; }
${DIVIDER} .so-archive__inner.so-archive__inner > .so-archive__header .so-archive__heading { font-family: var(--so-text-display-family); max-inline-size: none; margin-inline-start: -0.04em; font-size: clamp(3rem, 12cqi, 10rem); line-height: 0.95; overflow-wrap: break-word; letter-spacing: var(--so-text-display-tracking); }
${DIVIDER} .so-archive__inner.so-archive__inner > ul.so-archive__list { grid-column: 1 / -1; border-block: 0; color: var(--divider-ink); background: var(--divider); box-shadow: 0 0 0 100vmax var(--divider); clip-path: inset(0 -100vmax); padding-block: var(--so-space-xl) var(--so-space-2xl); }
${DIVIDER} .so-archive__inner.so-archive__inner > ul.so-archive__list :is(.so-archive__title, .so-archive__title a, .so-archive__category, .so-archive__category a, .so-archive__meta, .so-archive__excerpt) { color: inherit; }
${DIVIDER} .so-archive__inner.so-archive__inner > ul.so-archive__list > li { border-color: color-mix(in srgb, var(--divider-ink) 40%, transparent); }

/*
 * A topic's page, or a writer's (an archive reached from the whole collection, drawn as a grid), opens as a section of a
 * printed magazine does: its name as wide as the page on a plate of cover ink, with the stories' pictures laid over the
 * plate's foot. Stories left over from the last full row lie on their sides, picture first, and share the width, so a
 * topic with one story, four or five ends on a whole row.
 */
.so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) { padding-block-start: 0; overflow-x: clip; }
.so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > .so-archive__header { margin-inline: calc(50% - 50vw); padding: var(--so-space-lg) max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2)) clamp(5rem, 13vw, 10rem); background-color: var(--so-color-cover); color: var(--so-color-on-cover); }
.so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > .so-archive__header * { color: inherit; }
.so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > .so-archive__header .so-archive__heading { max-inline-size: none; margin-inline-start: -0.045em; font-size: clamp(3rem, 16cqi, 13.5rem); line-height: 0.86; letter-spacing: -0.045em; text-wrap: balance; hyphens: auto; overflow-wrap: break-word; }
.so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid { position: relative; margin-block-start: calc(-1 * clamp(3.5rem, 10vw, 7.5rem) - var(--so-space-lg)); }
/* On a phone the newest keeps the width, and each story after it is a picture with its words beside it. */
@media (max-width: 767.98px) {
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(n + 2) > .so-archive__card:has(.so-archive__image) { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); column-gap: var(--so-space-md); align-items: start; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(n + 2) > .so-archive__card .so-archive__image { aspect-ratio: 4 / 5; }
}
@media (min-width: 768px) and (max-width: 1023.98px) {
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:last-child:nth-child(odd):not(:first-child) > .so-archive__card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: var(--so-grid-gutter); align-items: start; }
}
@media (min-width: 1024px) {
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li { grid-column: span 2; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(3n + 1):nth-last-child(2), .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(3n + 2):last-child { grid-column: span 3; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(3n + 1):last-child { grid-column: 1 / -1; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:is(:nth-child(3n + 1):nth-last-child(2), :nth-child(3n + 2):last-child) > .so-archive__card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: var(--so-grid-gutter); align-items: start; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(3n + 1):last-child > .so-archive__card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); column-gap: var(--so-grid-gutter); align-items: end; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:nth-child(3n + 1):last-child .so-archive__title { font-family: var(--so-text-h1-family); font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); font-weight: var(--so-text-h1-weight); letter-spacing: var(--so-text-h1-tracking); }
}

/* One or two stories are the whole row over the plate, so their words keep clear of it: two stand upright side by side,
   and one has its picture two thirds of the page wide with its words at the foot. */
@media (min-width: 1024px) {
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:is(:first-child:nth-last-child(2), :nth-child(2):last-child) > .so-archive__card { display: flex; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:first-child:last-child > .so-archive__card { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: end; }
  .so-archive:has(.so-archive__eyebrow a):has(> .so-archive__inner > .so-archive__grid):not(:has(.so-archive__facts)) .so-archive__inner > ul.so-archive__grid > li:first-child:last-child .so-archive__title { font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); font-weight: var(--so-text-h2-weight); letter-spacing: var(--so-text-h2-tracking); }
}

/* Rows: one ruled run, a medium space each side of the rule between two entries, as wide as its column. */
.so-archive .so-archive__inner > ul.so-archive__list { gap: 0; max-inline-size: none; border-block-end: 1px solid var(--so-color-border); }
.so-archive .so-archive__inner > ul.so-archive__list > li { padding-block: var(--so-space-md); }
.so-archive .so-archive__inner > ul.so-archive__list > li + li { border-block-start: 1px solid var(--so-color-border); }
.so-archive .so-archive__list .so-archive__card { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: var(--so-space-sm) var(--so-space-lg); min-block-size: 2.75rem; }
.so-archive .so-archive__list .so-archive__card .so-archive__text { gap: var(--so-space-xs); }
/* A topic label is its own destination, a 44px target that keeps its line's height: the target reaches up into the
   space above the row (outside every entry's link) rather than down over the headline, so a tap on the headline
   always opens the story. */
.so-archive .so-archive__inner .so-archive__card .so-archive__category a { align-items: flex-end; min-height: 2.75rem; margin-block: calc(1lh - 2.75rem) 0; }
/* Two topics or more may wrap, so each keeps its whole 44px in the flow and no target reaches over another. */
.so-archive .so-archive__inner .so-archive__card .so-archive__category:has(a ~ a) { display: flex; flex-wrap: wrap; align-items: flex-end; column-gap: 0.3em; }
.so-archive .so-archive__inner .so-archive__card .so-archive__category:has(a ~ a) a { margin-block: 0; }
/* Every entry, whatever the preset, is at least a 44px target. */
.so-archive .so-archive__inner .so-archive__card { min-block-size: 2.75rem; }
.so-archive .so-archive__inner .so-archive__card .so-archive__title a { min-height: 0; text-wrap: balance; }
/* The summary is for choosing: a step below the body size, held to a reading measure however wide the row. */
.so-archive .so-archive__card .so-archive__excerpt { max-inline-size: 32em; font-size: calc(var(--so-text-body-size) * 0.9); line-height: 1.5; }
/* The byline before the date, as the front page sets them: "Nell Okafor, November 20, 2026". */
.so-archive .so-archive__card :is(.so-archive__meta, .so-archive__facts) { column-gap: 0.3em; font-variant-numeric: tabular-nums; }
.so-archive .so-archive__card .so-archive__meta > span { order: -1; }
.so-archive .so-archive__card .so-archive__meta:has(time) > span::after { content: ','; }
.so-archive .so-archive__inner .so-archive__card :is(.so-archive__image, .so-archive__photo) { border-radius: var(--so-radius-sm); }

/* A list with pictures keeps one thumbnail track, at the row's end (Image right) or its start (Image left), and keeps
   it on rows with no picture too, so every headline starts on one edge and every summary keeps one width. */
.so-archive .so-archive__list:has(.so-archive__media) { --so-archive-thumb: clamp(5.5rem, 24vw, 7rem); }
.so-archive .so-archive__list:has(.so-archive__media):has(.so-archive__facts) { --so-archive-thumb: clamp(4.5rem, 20vw, 6rem); }
@media (min-width: 768px) {
  .so-archive .so-archive__list:has(.so-archive__media) { --so-archive-thumb: clamp(7rem, 16%, 10rem); }
  .so-archive .so-archive__list:has(.so-archive__media):has(.so-archive__facts) { --so-archive-thumb: 6rem; }
}
.so-archive .so-archive__list:has(.so-archive__card--side) .so-archive__card { grid-template-columns: var(--so-archive-thumb) minmax(0, 1fr); }
.so-archive .so-archive__list:has(.so-archive__card--flip) .so-archive__card { grid-template-columns: minmax(0, 1fr) var(--so-archive-thumb); }
.so-archive .so-archive__list .so-archive__card > .so-archive__media { grid-area: 1 / 1; }
.so-archive .so-archive__list .so-archive__card > .so-archive__text { grid-area: 1 / 2; }
.so-archive .so-archive__list .so-archive__card.so-archive__card--flip > .so-archive__media { grid-area: 1 / 2; }
.so-archive .so-archive__list:has(.so-archive__card--flip) .so-archive__card > .so-archive__text { grid-area: 1 / 1; }
.so-archive .so-archive__list:not(:has(.so-archive__card--side)) .so-archive__card > .so-archive__text { grid-area: auto; }
/* Alternating: the picture changes sides from row to row, so each row places its own picture and text, and a row with no
   picture runs the whole width. */
.so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__card--side:not(.so-archive__card--flip)) .so-archive__card:not(.so-archive__card--side) { grid-template-columns: minmax(0, 1fr); }
.so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__card--side:not(.so-archive__card--flip)) .so-archive__card:not(.so-archive__card--side) > .so-archive__text { grid-area: 1 / 1; }
.so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__card--side:not(.so-archive__card--flip)) .so-archive__card--side:not(.so-archive__card--flip) { grid-template-columns: var(--so-archive-thumb) minmax(0, 1fr); }
.so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__card--side:not(.so-archive__card--flip)) .so-archive__card--side:not(.so-archive__card--flip) > .so-archive__text { grid-area: 1 / 2; }
/* On a phone the thumbnail sits beside the topic, the headline and the byline or a record's facts; the summary runs the
   whole row beneath. They stay together at the top: a picture taller than them leaves its extra height below. */
@media (max-width: 767.98px) {
  .so-archive .so-archive__inner .so-archive__list .so-archive__card--side { grid-template-rows: auto auto 1fr; row-gap: var(--so-space-xs); column-gap: var(--so-space-md); }
  .so-archive .so-archive__inner .so-archive__list .so-archive__card--side > .so-archive__text { display: contents; }
  .so-archive .so-archive__inner .so-archive__list .so-archive__card--side > .so-archive__media { grid-row: 1 / span 3; }
  .so-archive .so-archive__inner .so-archive__list .so-archive__card--side :is(.so-archive__category, .so-archive__title, .so-archive__meta, .so-archive__facts) { grid-column: 2; align-self: start; }
  .so-archive .so-archive__inner .so-archive__list .so-archive__card--side :is(.so-archive__excerpt, .so-archive__more) { grid-column: 1 / -1; }
  /* A trailing picture (Image right, and every row of Alternating on a phone, so the thumbnails keep one side). */
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--flip) .so-archive__card--side { grid-template-columns: minmax(0, 1fr) var(--so-archive-thumb); }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--flip) .so-archive__card--side > .so-archive__media { grid-column: 2; }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--flip) .so-archive__card--side :is(.so-archive__category, .so-archive__title, .so-archive__meta, .so-archive__facts) { grid-column: 1; }
  /* A story with no picture uses the whole width for its headline; a record with no portrait (in a list of portraits)
     keeps the portraits' track, so every name starts on one edge. */
  .so-archive .so-archive__inner .so-archive__list:not(:has(.so-archive__facts)) .so-archive__card:not(.so-archive__card--side) { grid-template-columns: minmax(0, 1fr); }
  .so-archive .so-archive__inner .so-archive__list:not(:has(.so-archive__facts)) .so-archive__card:not(.so-archive__card--side) > .so-archive__text { grid-area: 1 / 1; }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts) .so-archive__card:not(.so-archive__card--side) { row-gap: var(--so-space-xs); column-gap: var(--so-space-md); }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts) .so-archive__card:not(.so-archive__card--side) > .so-archive__text { display: contents; }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts) .so-archive__card:not(.so-archive__card--side) :is(.so-archive__category, .so-archive__title, .so-archive__meta, .so-archive__facts) { grid-column: 2; }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts) .so-archive__card:not(.so-archive__card--side) :is(.so-archive__category, .so-archive__title, .so-archive__meta, .so-archive__facts) { grid-column: 1; }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts) .so-archive__card:not(.so-archive__card--side) :is(.so-archive__excerpt, .so-archive__more) { grid-column: 1 / -1; }
}

/* A dated list with no pictures (Text only) is a ledger: the date in its own column from tablets, in tabular figures,
   so every headline starts on one edge and the dates read down as a run. A record's facts stand in the same column,
   their values only (the label is still there for screen readers): the date, then the rest quieter. */
@media (min-width: 768px) {
  .so-archive .so-archive__list--narrow:has(:is(.so-archive__meta, .so-archive__facts)) .so-archive__card > .so-archive__text {
    display: grid; grid-template-columns: 10rem minmax(0, 1fr); column-gap: var(--so-space-lg); row-gap: 0; align-items: start;
  }
  /* The column's spacing is on its items, so the date's tall span adds no empty space below a short entry. */
  .so-archive .so-archive__list--narrow .so-archive__text > .so-archive__category + .so-archive__title,
  .so-archive .so-archive__list--narrow .so-archive__text > :is(.so-archive__excerpt, .so-archive__more) { margin-block-start: var(--so-space-xs); }
  .so-archive .so-archive__list--narrow .so-archive__text > * { grid-column: 2; }
  .so-archive .so-archive__list--narrow .so-archive__text > :is(.so-archive__meta, .so-archive__facts) { grid-column: 1; grid-row: 1 / span 4; }
  .so-archive .so-archive__list--narrow .so-archive__meta { flex-direction: column; color: var(--so-color-text); }
  .so-archive .so-archive__list--narrow .so-archive__meta > span { color: var(--so-color-muted); }
  .so-archive .so-archive__list--narrow .so-archive__meta:has(time) > span::after { content: none; }
}
.so-archive .so-archive__list--narrow .so-archive__facts { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-md); }
@media (min-width: 768px) {
  .so-archive .so-archive__list--narrow .so-archive__facts { flex-direction: column; gap: 0; }
}
.so-archive .so-archive__list--narrow .so-archive__facts dt {
  position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
.so-archive .so-archive__list--narrow .so-archive__facts > div + div dd { color: var(--so-color-muted); }

/*
 * People by what they say: records with a portrait at the row's start and two facts or more. The first fact is a sentence
 * of theirs, set as large as a headline beside the portrait; the name signs it, the next fact says what they do, and the rest is small beneath. Its label
 * is still there for screen readers.
 */
.so-archive:has(.so-archive__list .so-archive__card--side .so-archive__facts > div:nth-child(2)):not(:has(:is(.so-archive__list--narrow, .so-archive__card--flip, .so-archive__facts time))) .so-archive__inner > .so-archive__header { grid-column: 1 / -1; padding-block-start: 0; border-block-start: 0; }
.so-archive:has(.so-archive__list .so-archive__card--side .so-archive__facts > div:nth-child(2)):not(:has(:is(.so-archive__list--narrow, .so-archive__card--flip, .so-archive__facts time))) .so-archive__inner > .so-archive__header .so-archive__heading { font-family: var(--so-text-display-family); font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); font-weight: var(--so-text-display-weight); letter-spacing: var(--so-text-display-tracking); }
.so-archive:has(.so-archive__list .so-archive__card--side .so-archive__facts > div:nth-child(2)):not(:has(:is(.so-archive__list--narrow, .so-archive__card--flip, .so-archive__facts time))) .so-archive__inner > .so-archive__header ~ * { grid-column: 1 / -1; grid-row: auto; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) { border-block: 0; row-gap: var(--so-space-xl); }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) > li { padding-block: 0; border-block: 0; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__card { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); grid-template-rows: auto; column-gap: clamp(1rem, 5vw, 5rem); align-items: center; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__card > .so-archive__media { grid-area: 1 / 1; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__card > .so-archive__text { grid-area: 1 / 2; display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-2xs); }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts { display: contents; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts dt { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts > div:first-child { order: -1; margin-block-end: var(--so-space-sm); }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts > div:first-child dd { font-family: var(--so-text-body-family); font-size: clamp(1.5rem, 0.55rem + 4vw, 4.5rem); font-weight: 400; line-height: 1.06; letter-spacing: -0.02em; color: var(--so-color-text); text-wrap: balance; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__excerpt { order: 1; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts > div ~ div { order: 0; }
.so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__facts > div ~ div dd { font-family: var(--so-text-h4-family); font-size: var(--so-text-h4-size); font-weight: var(--so-text-h4-weight); color: var(--so-color-brand); }
@media (min-width: 768px) {
  .so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) { row-gap: var(--so-space-2xl); }
  .so-archive .so-archive__inner > ul.so-archive__list:not(.so-archive__list--narrow):not(:has(:is(.so-archive__card--flip, .so-archive__facts time))):has(.so-archive__card--side):has(.so-archive__facts > div:nth-child(2)) .so-archive__card { grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); }
}

/*
 * People by one thing about them: records with a portrait at the row's end and a single fact. The name and the fact are
 * one large sentence in two inks, "Ada Renner keeps one paper notebook", and the summary is small beneath. The fact's
 * label is still there for screen readers.
 */
.so-archive:has(.so-archive__list .so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__inner > .so-archive__header { grid-column: 1 / -1; padding-block-start: 0; border-block-start: 0; }
.so-archive:has(.so-archive__list .so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__inner > .so-archive__header ~ * { grid-column: 1 / -1; grid-row: auto; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) { border-block: 0; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) > li { padding-block: 0; border-block: 0; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) > li + li { margin-block-start: var(--so-space-lg); }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__card { grid-template-columns: minmax(0, 9fr) minmax(0, 4fr); grid-template-rows: auto; column-gap: var(--so-space-md); align-items: center; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__card > .so-archive__media { grid-area: 1 / 2; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__card > .so-archive__text { grid-area: 1 / 1; display: flex; flex-direction: column; align-items: flex-start; gap: 0; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) :is(.so-archive__title, .so-archive__facts dd) { align-self: flex-start; font-family: var(--so-text-display-family); font-size: clamp(1.5rem, 0.5rem + 4.4vw, 4.75rem); font-weight: var(--so-text-display-weight); line-height: 1.02; letter-spacing: var(--so-text-display-tracking); text-wrap: balance; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__facts { display: block; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__facts dt { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__facts dd { color: var(--so-color-brand); }
.so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__excerpt { margin-block-start: var(--so-space-sm); }
@media (min-width: 768px) {
  .so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) > li + li { margin-block-start: 0; }
  .so-archive .so-archive__inner > ul.so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts > div:only-child):not(:has(.so-archive__facts time)) .so-archive__card { grid-template-columns: minmax(0, 9fr) minmax(0, 3fr); column-gap: var(--so-space-xl); }
}

/* Dated entries with their pictures at the row's start (episodes, each with its art) are a run of sleeves: the pictures
   stand one on the next in a single strip down the page, and each title is large beside its own. The collection's name
   goes over the whole width. Art is shown whole, so a wide picture among the squares keeps both its ends. */
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > .so-archive__header { grid-column: 1 / -1; padding-block-start: 0; border-block-start: 0; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > .so-archive__header .so-archive__heading { font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.35), 13vw); font-weight: var(--so-text-display-weight); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); overflow-wrap: break-word; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > .so-archive__header ~ * { grid-column: 1 / -1; grid-row: auto; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > ul.so-archive__list { --so-archive-thumb: clamp(6.5rem, 36vw, 10rem); border-block: 0; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > ul.so-archive__list > li + li { border-block-start: 0; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__card--shaped .so-archive__image { object-fit: contain; }
.so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__title { font-family: var(--so-text-h2-family); font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
@media (min-width: 640px) {
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > ul.so-archive__list { --so-archive-thumb: clamp(14rem, 27%, 20rem); gap: 3px; }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner > ul.so-archive__list > li { padding-block: 0; }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__card { align-items: center; column-gap: var(--so-space-xl); }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__card:not(.so-archive__card--side) { padding-block: var(--so-space-xl); }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__image { border-radius: 0; }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__card > .so-archive__text { padding-block: var(--so-space-xs); }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__title { font-size: var(--so-text-h2-size); max-inline-size: 16em; }
}
@media (min-width: 1180px) {
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__title { font-family: var(--so-text-h1-family); font-size: var(--so-text-h1-size); font-weight: var(--so-text-h1-weight); line-height: var(--so-text-h1-line-height); letter-spacing: var(--so-text-h1-tracking); max-inline-size: 16em; }
  .so-archive:has(.so-archive__list .so-archive__card--side):not(:has(:is(.so-archive__facts, .so-archive__card--flip))) .so-archive__inner .so-archive__list .so-archive__excerpt { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
}

@media (min-width: 1024px) {
  .so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts) { --so-archive-thumb: clamp(13rem, 25%, 18rem); }
  .so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts) .so-archive__card { align-items: end; }
  .so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts) .so-archive__title { font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); font-family: var(--so-text-h1-family); letter-spacing: var(--so-text-h1-tracking); font-weight: var(--so-text-h1-weight); }
  .so-archive .so-archive__list:has(.so-archive__card--flip):has(.so-archive__facts) .so-archive__excerpt { font-size: var(--so-text-lead-size); }
}

/* On a phone a portrait keeps its size: the name, large, stands level with its foot, and open ground parts the people. */
@media (max-width: 639.98px) {
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > ul.so-archive__list { --so-archive-thumb: clamp(7rem, 35vw, 9rem); border-block: 0; }
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > ul.so-archive__list > li { padding-block: 0 var(--so-space-xl); border-block: 0; }
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > ul.so-archive__list .so-archive__card.so-archive__card--side { grid-template-rows: 1fr auto auto; }
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > ul.so-archive__list .so-archive__card .so-archive__title { align-self: end; font-family: var(--so-text-h1-family); font-size: min(var(--so-text-h1-size), 9vw); font-weight: var(--so-text-h1-weight); line-height: var(--so-text-h1-line-height); letter-spacing: var(--so-text-h1-tracking); }
  .so-archive .so-archive__inner:has(> .so-archive__list .so-archive__card--flip .so-archive__facts) > ul.so-archive__list .so-archive__card .so-archive__excerpt { font-size: var(--so-text-body-size); }
}

/* Records that begin with a date, each with its picture at the row's start, are a programme: the date is the headline,
   as it is on the appearance's own page, the title under it, and the pictures large on the first cover ink. */
.so-archive:has(.so-archive__list .so-archive__facts > div:first-child time) { background-color: var(--so-color-cover); color: var(--so-color-on-cover); }
.so-archive:has(.so-archive__list .so-archive__facts > div:first-child time):not(:has(.so-archive__list--narrow)) { --so-color-text: var(--so-color-on-cover); --so-color-muted: var(--so-color-on-cover); --so-color-brand: var(--so-color-on-cover); --so-color-link: var(--so-color-on-cover); --so-color-border: color-mix(in srgb, var(--so-color-on-cover) 34%, transparent); }
.so-archive .so-archive__inner:has(> .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts > div:first-child time) > .so-archive__header { padding-block-start: 0; border-block-start: 0; }
.so-archive .so-archive__inner:has(> .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts > div:first-child time) > .so-archive__header .so-archive__heading { font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
.so-archive .so-archive__list:not(.so-archive__list--narrow):has(.so-archive__facts > div:first-child time) .so-archive__text { display: flex; flex-direction: column; gap: var(--so-space-sm); }
.so-archive .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts:has(> div:first-child time) { order: -1; }
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow):has(.so-archive__facts > div:first-child time) .so-archive__title { font-family: var(--so-text-h2-family); font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts:has(> div:first-child time) dt { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts:has(> div:first-child time) > div:first-child { flex: 1 0 100%; margin-block-end: var(--so-space-2xs); }
.so-archive .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts > div:first-child time { font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.1), 9vw); font-weight: var(--so-text-display-weight); line-height: 1; letter-spacing: var(--so-text-display-tracking); text-wrap: balance; }
@container (min-width: 56rem) {
  .so-archive .so-archive__inner:has(> .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts > div:first-child time) > :is(.so-archive__header, .so-archive__list) { grid-column: 1 / -1; grid-row: auto; }
}
@media (min-width: 768px) {
  .so-archive .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts > div:first-child time) { --so-archive-thumb: minmax(0, 6fr); }
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__card--side):has(.so-archive__facts > div:first-child time) .so-archive__card { grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); align-items: end; }
}
@media (max-width: 767.98px) {
  .so-archive .so-archive__inner .so-archive__list:has(.so-archive__facts > div:first-child time) .so-archive__card--side { display: flex; flex-direction: column; align-items: stretch; gap: var(--so-space-sm); }
}

/* Dated entries with their pictures at the row's end are an index of objects on the first cover ink: each headline large,
   and what it is about lying beside it. A cut-out picture keeps its outline there. */
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) {
  --so-color-text: var(--so-color-on-cover); --so-color-muted: var(--so-color-on-cover); --so-color-brand: var(--so-color-on-cover); --so-color-link: var(--so-color-on-cover); --so-color-border: color-mix(in srgb, var(--so-color-on-cover) 34%, transparent);
  --so-surface-ink: var(--so-color-on-cover); background-color: var(--so-color-cover); color: var(--so-color-on-cover);
}
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner > .so-archive__header { grid-column: 1 / -1; padding-block-start: 0; border-block-start: 0; }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner > .so-archive__header .so-archive__heading { font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.35), 13vw); font-weight: var(--so-text-display-weight); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); overflow-wrap: break-word; }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner > .so-archive__header ~ * { grid-column: 1 / -1; grid-row: auto; }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner > ul.so-archive__list { border-block-end: 0; }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list { --so-archive-thumb: clamp(6.5rem, 30vw, 9rem); }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list .so-archive__title { font-family: var(--so-text-h2-family); font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); font-weight: var(--so-text-h2-weight); }
.so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list .so-archive__meta { order: -1; }
@media (min-width: 768px) {
  .so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list { --so-archive-thumb: clamp(13rem, 28%, 20rem); }
  .so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list .so-archive__card { align-items: center; }
  .so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list .so-archive__title { font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); max-inline-size: 16em; }
  .so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner .so-archive__list .so-archive__excerpt { font-size: var(--so-text-lead-size); }
  .so-archive:has(.so-archive__list .so-archive__card--flip):not(:has(:is(.so-archive__facts, .so-archive__card--side:not(.so-archive__card--flip)))) .so-archive__inner > ul.so-archive__list > li { padding-block: var(--so-space-sm); }
}

/* Records led by the newest, in upright pictures, are books: every cover is shown whole, two by three. The newest stands
   on the second cover ink, so a pale cover keeps its edge; the rest are a shelf, each cover beside its title and facts. */
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) {
  --so-color-text: var(--so-color-on-cover-2); --so-color-muted: var(--so-color-on-cover-2); --so-color-brand: var(--so-color-on-cover-2); --so-color-link: var(--so-color-on-cover-2);
  padding: var(--so-space-lg); border: 0; background-color: var(--so-color-cover-2); color: var(--so-color-on-cover-2);
}
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) .so-archive__image,
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) ~ .so-archive__grid .so-archive__image { aspect-ratio: 2 / 3; }
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) .so-archive__excerpt { font-size: var(--so-text-lead-size); }
/* What the book is comes before how many pages it has. */
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) .so-archive__text { gap: var(--so-space-md); }
.so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) .so-archive__facts { order: 1; }
@container (min-width: 40rem) {
  .so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: var(--so-space-2xl); align-items: center; }
  .so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) .so-archive__title { font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.8), 9cqi); line-height: 0.96; letter-spacing: var(--so-text-display-tracking); font-weight: var(--so-text-display-weight); }
}
@container (min-width: 56rem) {
  .so-archive .so-archive__inner > .so-archive__card--lead.so-archive__card--shaped:has(.so-archive__facts) ~ .so-archive__grid .so-archive__card { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); column-gap: var(--so-space-lg); align-items: end; }
}

/* The newest story opens the index as a plate: its headline across the whole page, the drawing large under it, and what
   it is about beside the drawing's foot. With no drawing the headline does it alone. */
.so-archive .so-archive__inner:has(> .so-archive__card--lead):not(:has(.so-archive__facts)) > .so-archive__header .so-archive__heading { font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)) { border: 0; padding-block-end: var(--so-space-lg); }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)) .so-archive__title { font-family: var(--so-text-display-family); font-size: min(calc(var(--so-text-display-size) * 1.6), 11.5cqi); font-weight: var(--so-text-display-weight); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); text-wrap: balance; overflow-wrap: break-word; }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)) .so-archive__excerpt { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-sm) var(--so-grid-gutter); }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) > .so-archive__text { display: contents; }
.so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) .so-archive__title { order: -1; margin-block-end: var(--so-space-xs); }
@container (min-width: 48rem) {
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); grid-template-rows: auto 1fr auto auto; }
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)) .so-archive__image { grid-column: 1; grid-row: 2 / span 3; }
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) .so-archive__title { grid-column: 1 / -1; grid-row: 1; margin-block-end: var(--so-space-sm); }
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) .so-archive__category { grid-column: 2; grid-row: 2; align-self: end; }
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) .so-archive__excerpt { grid-column: 2; grid-row: 3; }
  .so-archive .so-archive__inner > .so-archive__card--lead:not(:has(.so-archive__facts)):has(.so-archive__image) .so-archive__meta { grid-column: 2; grid-row: 4; }
}

/*
 * A grid of stories with pictures, outside a topic's own page, is a chequerboard from edge to edge: a picture, then a
 * square of cover ink with the headline on it, and the next story the other way about. On a phone each story is one row
 * of the board, its picture and its headline changing sides. A story with no picture is all ink.
 */
${BOARD} { grid-template-columns: minmax(0, 1fr); gap: 0; margin-inline: calc(50% - 50vw); }
.so-archive:has(> .so-archive__inner > .so-archive__grid .so-archive__image) { overflow-x: clip; }
${BOARD} .so-archive__card { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0; min-block-size: 50vw; }
${BOARD} .so-archive__card:not(:has(.so-archive__image)) { grid-template-columns: minmax(0, 1fr); }
${BOARD} .so-archive__image { inline-size: 100%; block-size: 100%; max-inline-size: none; aspect-ratio: auto; object-fit: cover; outline: 0; }
${BOARD} .so-archive__card > picture { display: block; position: relative; min-block-size: 0; }
${BOARD} .so-archive__card > picture .so-archive__image { position: absolute; inset: 0; }
${BOARD} > li:nth-child(even) .so-archive__card:has(.so-archive__image) > .so-archive__text { order: -1; }
${BOARD} .so-archive__text { justify-content: flex-end; gap: var(--so-space-xs); padding: var(--so-space-md); background-color: var(--so-color-cover); color: var(--so-color-on-cover); }
${BOARD} > li:is(:nth-child(6n + 2), :nth-child(6n + 4)) .so-archive__text { background-color: var(--so-color-cover-2); color: var(--so-color-on-cover-2); }
${BOARD} > li:is(:nth-child(6n + 3), :nth-child(6n + 5)) .so-archive__text { background-color: var(--so-color-cover-3); color: var(--so-color-on-cover-3); }
${BOARD} .so-archive__text :is(*, a) { color: inherit; }
${BOARD} .so-archive__title { font-family: var(--so-text-h3-family); font-size: clamp(1.125rem, 0.7rem + 1.5vw, 2rem); line-height: 1.12; text-wrap: balance; }
@media (max-width: 599.98px) {
  ${BOARD} :is(.so-archive__excerpt, .so-archive__meta time) { display: none; }
  ${BOARD} .so-archive__card .so-archive__meta > span::after { content: none; }
}
@media (min-width: 600px) {
  ${BOARD} { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: minmax(33vw, auto); }
  ${BOARD} > li { display: grid; grid-row: span 2; grid-template-rows: subgrid; }
  ${BOARD} .so-archive__card { grid-row: span 2; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; min-block-size: 0; }
  ${BOARD} .so-archive__card:not(:has(.so-archive__image)) > .so-archive__text { grid-row: span 2; }
}
@media (min-width: 600px) and (max-width: 1023.98px) {
  ${BOARD} > li:last-child:nth-child(odd) { grid-column: 1 / -1; grid-row: span 1; }
  ${BOARD} > li:last-child:nth-child(odd) .so-archive__card:has(.so-archive__image) { grid-row: span 1; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (min-width: 1024px) {
  ${BOARD} { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: minmax(22.5vw, auto); }
  ${BOARD} > li:nth-child(n) .so-archive__card:has(.so-archive__image) > .so-archive__text { order: 0; }
  ${BOARD} > li:nth-child(3n + 2) .so-archive__card:has(.so-archive__image) > .so-archive__text { order: -1; }
  ${BOARD} > li:last-child:nth-child(3n + 1) { grid-column: 1 / -1; grid-row: span 1; }
  ${BOARD} > li:last-child:nth-child(3n + 1) .so-archive__card:has(.so-archive__image) { grid-row: span 1; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
  ${BOARD} > li:last-child:nth-child(3n + 1) { min-block-size: 33vw; }
  ${BOARD} .so-archive__text { padding: var(--so-space-lg); }
}

/* A record's facts beside a portrait (or in any list row): each label and value on one line, wrapping as a run. */
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-md); }
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts > div { display: flex; flex-wrap: wrap; gap: 0 0.3em; }
/* On one line a label needs its colon, so it reads "Role: Guest" and not as two words run together. */
.so-archive .so-archive__inner .so-archive__list:not(.so-archive__list--narrow) .so-archive__facts dt::after { content: ':'; }

/* Columns (Grid, Featured first): the card hangs from a hairline like a story in the front page's grid, with no box,
   and every title starts on one line under its cover. */
.so-archive .so-archive__inner > .so-archive__grid .so-archive__card,
.so-archive .so-archive__inner > .so-archive__masonry .so-archive__card {
  padding: 0; border: 0; border-radius: 0; gap: var(--so-space-sm);
}
.so-archive .so-archive__inner > .so-archive__grid { column-gap: var(--so-space-lg); row-gap: var(--so-space-xl); }
/* Narrower than the page's grid a record's grid (books) is one column of catalogue rows: the cover held to a book's
   size, never a poster, with the title, facts and description beside it, so every row is read whole and a long list
   stays short. */
@container (max-width: 55.99rem) {
  .so-archive .so-archive__inner > .so-archive__grid:has(.so-archive__facts) { grid-template-columns: minmax(0, 1fr); }
  .so-archive .so-archive__inner > .so-archive__grid:has(.so-archive__facts) .so-archive__card:has(.so-archive__image) {
    display: grid; grid-template-columns: minmax(6rem, min(36%, 11rem)) minmax(0, 1fr); column-gap: var(--so-space-md); align-items: start;
  }
  .so-archive .so-archive__inner > .so-archive__grid:has(.so-archive__facts) .so-archive__image { max-inline-size: none; }
}
.so-archive .so-archive__card .so-archive__facts { gap: var(--so-space-2xs) var(--so-space-md); }
/* Under a cover a last fact left without a partner (an imprint, a venue) takes the card's width, the pairs above it. */
.so-archive .so-archive__inner > :is(.so-archive__grid, .so-archive__masonry) .so-archive__facts > div:nth-child(odd):last-child { grid-column: 1 / -1; }
.so-archive .so-archive__card .so-archive__facts dd { color: var(--so-color-text); }
.so-archive .so-archive__card.so-archive__card--lead { padding-block-end: var(--so-space-md); border-block-end: 1px solid var(--so-color-border); }
.so-archive .so-archive__pages a { border-radius: var(--so-radius-sm); }
.so-tablist > .so-plain-link[role='tab'][aria-selected='true']:active::after { border-color: var(--so-surface-ink-hover, var(--so-color-brand-strong)); }
.so-tablist > .so-plain-link[role='tab']:focus-visible { outline-offset: -4px; }
/* With forced colours every bar and fill takes the same system colour, so the chosen tab and the choice that is on
   are marked by shape instead (#1911): only the chosen tab keeps its bar, and the choice that is on gains one inside
   its foot, clear of the focus ring outside it. */
@media (forced-colors: active) {
  :focus-visible { outline-color: Highlight; }
  ::selection { background-color: Highlight; color: HighlightText; }
  .so-tablist > .so-plain-link[role='tab']:not([aria-selected='true'])::after { display: none; }
  .so-tablist > .so-plain-link[role='tab'][aria-selected='true']::after,
  .so-tablist > .so-plain-link[role='tab'][aria-selected='true']:active::after { border-block-end-color: CanvasText; }
  .so-filter__pill[aria-pressed='true'] { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
  .so-choice-group > .so-btn--secondary[aria-pressed='true'] { position: relative; }
  .so-choice-group > .so-btn--secondary[aria-pressed='true']::after {
    content: ''; position: absolute; inset-inline: 25%; inset-block-end: 4px; border-block-end: 2px solid ButtonText; pointer-events: none;
  }
}

/* An address the site does not have is a leaf the publication never printed: one sheet of its first cover ink, the
   words at the head and the folio, 404, standing off the foot of the page. */
main:has(> .so-not-found) { display: flex; flex-direction: column; }
.so-not-found.so-not-found {
  --so-surface-ink: var(--so-color-on-cover); --so-surface-ink-text: var(--so-color-cover);
  --so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-cover) 88%, var(--so-color-cover));
  --so-surface-ink-secondary: currentColor;
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
  container-type: inline-size; overflow: clip; padding-block: var(--so-space-2xl) 0;
  background-color: var(--so-color-cover); color: var(--so-color-on-cover);
}
.so-not-found .so-not-found__inner.so-not-found__inner { max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); }
.so-not-found .so-not-found__inner > .so-not-found__heading { font-family: var(--so-text-display-family); font-size: var(--so-text-display-size); font-weight: var(--so-text-display-weight); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); text-wrap: balance; }
.so-not-found .so-not-found__inner > .so-not-found__message { max-inline-size: 34em; text-wrap: pretty; }
.so-not-found .so-not-found__inner::after {
  content: '404'; content: '404' / ''; align-self: flex-end; margin-block: var(--so-space-lg) -0.17em; margin-inline-end: 0.02em;
  font-family: var(--so-text-display-family); font-size: 42cqi; font-weight: var(--so-text-display-weight); line-height: 0.8;
  letter-spacing: -0.05em; font-variant-numeric: lining-nums; white-space: nowrap; pointer-events: none;
}
@container (min-width: 56rem) {
  .so-not-found .so-not-found__inner::after { margin-block-start: calc(-1 * var(--so-space-2xl)); font-size: min(37cqi, 34rem); }
}

/* Two neighbouring sections on the same tone read as one band (from PageSugar's section wrapper, with the Section
   component): the second drops its top padding, so the space between their content is one section's padding rather
   than two. A jump to the second stops a little further below the sticky header, since its heading now sits at its
   top edge. Neighbours on different tones, a section whose ground or padding the page has restyled, and one whose
   author chose its spacing, keep both paddings. */
${SAME_TONE} { padding-block-start: 0; scroll-margin-top: calc(var(--so-header-offset, 0px) + 2rem); }
`;

/** Octavo's base stylesheet: reset, document defaults and shared primitive styles. */
export const OCTAVO_BASE_CSS = `/* Octavo theme base styles */
${SHARED_BASE_CSS}`;
