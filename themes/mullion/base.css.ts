/* Mullion's base stylesheet: Foundation's primitives (the theme contract), drawn square, flat and quiet so the pictures lead. */
/** Every text style the themes define, whose metrics the base stylesheet adjusts for other scripts. */
const TEXT_STYLES = ['display', 'h1', 'h2', 'h3', 'h4', 'lead', 'body', 'small', 'eyebrow', 'stat', 'button'];
/** A class ending in `suffix` anywhere in an element's class list (a component's scoped class may follow it). */
const ends = (suffix: string) => `:is([class$='${suffix}'], [class*='${suffix} '])`;

/**
 * Where a section paints a dark or brand ground, the colours drawn straight on it (focus rings, links, text buttons,
 * check marks and the primary button's fill) switch to the ground's own text colour, which the theme keeps readable
 * there. Sections and the light cards inside them start afresh, so a white card in a dark section keeps the theme's
 * colours. The cards are known by their list-item part names (features cards) or by so-surface (pricing plans,
 * contact methods), which a copy of the section keeps, in the part class the generator writes first; the sections'
 * transparent listing cards are not list items, and a code component's own list items keep the ground's colours.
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
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
}
:where(${ends('--tone-brand')}) {
  --so-surface-ink: var(--so-color-on-brand);
  --so-surface-ink-text: var(--so-color-brand-strong);
  --so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
  --so-table-pin-fill: var(--so-color-brand);
  --so-surface-ink-secondary: currentColor;
  --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
}`;


/**
 * A section's root (any component's, in any copy of it) whose tone paints the whole band, untouched by the placement's
 * own styles (which could give it another ground). A Call to action has its own tighter spacing around
 * the rule, so it always keeps that room.
 */
const SECTION_ROOT = `section.so-section:not([class*='so-o-'], .cta)`;
/**
 * Two neighbouring sections on the same tone, the second of which joins the first one's band, unless the first keeps no
 * padding or the second's author chose its room: a spacing or height option other than the standard one (a Section's
 * Compact, Spacious, Medium, Tall or Fills the screen, whose content is placed within that room), or padding of its own
 * (any style the placement sets on its root gives it an `so-o-` class, which SECTION_ROOT leaves out). The author's
 * choice is the one a reader of the inspector sees, so it is the one that holds.
 */
const EXPLICIT_SPACING = `:is([class*='--spacing-']:not(${ends('--spacing-default')}), [class*='--height-']:not(${ends('--height-default')}))`;
const SAME_TONE = ['default', 'muted', 'inverse', 'brand']
  .map((tone) => `${SECTION_ROOT}${ends(`--tone-${tone}`)}:not(${ends('--spacing-none')}) + ${SECTION_ROOT}${ends(`--tone-${tone}`)}:not(${EXPLICIT_SPACING})`)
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
    margin-block-end: 0.5em; font-weight: 500;
  }
  ${r}[role='tabpanel'] + [role='tabpanel'] { margin-block-start: 1.5em; }`;
};

/**
 * The reset, document defaults and primitive styles every built-in theme shares: the buttons, links and check lists,
 * the colours drawn on dark and brand grounds, the image viewer, the carousel controls, reduced motion and print.
 * A theme's stylesheet starts with its own title line, then this, then any rules of its own.
 */
export const SHARED_BASE_CSS = `*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; scroll-behavior: smooth; }
/* A placement's styles for a code component are important; ":not(#so-motion)" (an id no element has) gives the
   reduced-motion rule an id's weight, so it still wins over them. */
/* Under reduced motion every element has a near-instant transition, and an element that names no property to move would
   move all of them, its type size included, so a page could be drawn with its type at the size it is leaving. Nothing
   moves unless it says what; the rule has no weight, so whatever names a property still moves it. */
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
/* Arabic, Hebrew and other right-to-left scripts join their letters: tracking pulls them apart and capitals mean
   nothing, so every text style drops both. Chinese, Japanese and Korean take no Latin tracking either, and their
   eyebrows step up a size, since those glyphs are small at 12px. Set on the text tokens, so every component follows. */
:root:is(:dir(rtl), :lang(zh), :lang(ja), :lang(ko)) {
  ${TEXT_STYLES.map((t) => `--so-text-${t}-tracking: 0;`).join(' ')}
}
:root:dir(rtl) { ${TEXT_STYLES.map((t) => `--so-text-${t}-transform: none;`).join(' ')} }
:root:is(:dir(rtl), :lang(zh), :lang(ja), :lang(ko)) { --so-text-eyebrow-size: 0.875rem; }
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
/* Jump links land 1rem below the sticky site header instead of under it. The header publishes the height it
   occupies (0 when it does not stick); before it has, the default assumes one 72px row. */
[id] { scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 1rem); }
/* So does whatever takes focus, even when it is already on screen behind the header. The header's own controls are
   left out, so moving through them never moves the page (which is why this is a margin on the target: scroll
   padding on the page would move it for them too), and so is a dialog's content, which the header never covers. */
:where(:focus:not(.so-header *, dialog *)) { scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 1rem); }
/* Dark and brand sections set the colours drawn on them (--so-surface-ink and its pair); elsewhere the theme's own apply. */
${SURFACES}
:focus-visible { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
::selection { background: color-mix(in srgb, var(--so-color-brand) 22%, transparent); }

/* Moved up by its own height, so it stays out of sight at any text size until it is focused. */
.so-skip-link { position: absolute; inset-inline-start: var(--so-space-sm); inset-block-start: var(--so-space-sm); transform: translateY(calc(-100% - var(--so-space-lg))); z-index: 100; padding: var(--so-space-sm) var(--so-space-md); max-width: calc(100% - 2 * var(--so-space-sm)); border-radius: var(--so-radius-sm); background: var(--so-color-text); color: var(--so-color-background); text-decoration: none; }
.so-skip-link:focus { transform: none; }

.so-rich > * + * { margin-top: 1em; }
/* Inline links take the surrounding text colour, so they stay readable on every section tone; the underline, their one
   cue at rest, is strong enough to read as a mark (3:1 or more) on every tone. */
.so-rich a { color: inherit; text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.2em; text-decoration-color: color-mix(in srgb, currentColor 70%, transparent); transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1); }
@media (hover: hover) { .so-rich a:hover { text-decoration-color: currentColor; text-decoration-thickness: max(2px, 0.125em); } }
/* A heading inside long text (an essay's section) takes the section-label size, a step above the text and under the page's own headings. */
.so-rich h2 { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
.so-rich h3 { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); line-height: var(--so-text-h3-line-height); font-weight: var(--so-text-h3-weight); letter-spacing: var(--so-text-h3-tracking); }
/* A link in a definition's value or a list row (an essay's category, in its particulars and at its end) is a 44px
   target of its own; the row grows to hold it, so two of them never overlap when the value wraps. */
:where(dd > .so-rich, li > .so-rich) a { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; }
.so-rich h4 { font-family: var(--so-text-h4-family); font-size: var(--so-text-h4-size); line-height: var(--so-text-h4-line-height); font-weight: var(--so-text-h4-weight); letter-spacing: var(--so-text-h4-tracking); text-transform: var(--so-text-h4-transform); }
.so-rich blockquote { padding-inline-start: 1.25em; border-inline-start: 1px solid color-mix(in srgb, currentColor 40%, transparent); font-size: 1.08em; }
.so-rich--number { padding-inline-start: 1.5em; list-style: decimal; display: grid; gap: 0.65em; }
.so-rich--number > * + * { margin-top: 0; }

.so-link { color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-btn-bg, none); text-decoration: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 0.2em; text-decoration-color: color-mix(in srgb, currentColor 70%, transparent); transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1); }
/* A text link answers the pointer with a fuller, thicker underline, scaled with the text it sits in. */
@media (hover: hover) { :is(a, button).so-link:hover { text-decoration-color: currentColor; text-decoration-thickness: max(2px, 0.125em); } }

.so-plain-link { background: var(--so-btn-bg, none); text-decoration: none; }
@media (hover: hover) { :where(a, button).so-plain-link:hover { text-decoration: underline; text-underline-offset: 3px; } }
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
  content: ''; position: absolute; inset-block-start: 0.6rem; inset-inline-end: 0.6rem; width: 2.25rem; height: 2.25rem; border-radius: var(--so-radius-sm);
  background: rgb(28 33 28 / 0.62) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7'/%3E%3C/svg%3E") center / 1.05rem no-repeat;
  pointer-events: none; transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
}
@media (hover: hover) { .so-action--image:hover::after { background-color: rgb(15 15 18 / 0.82); } }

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
  display: grid; place-items: center; width: var(--so-viewer-control); height: var(--so-viewer-control); padding: 0; border: 0; border-radius: var(--so-radius-sm);
  background: rgb(255 255 255 / 0.12); color: inherit; cursor: pointer;
}
.so-viewer__close { justify-self: end; }
@media (hover: hover) { .so-viewer__close:hover, .so-viewer__step:hover { background: rgb(255 255 255 / 0.24); } }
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
  display: grid; place-items: center; width: max(44px, 2.75rem); height: max(44px, 2.75rem); padding: 0; border-radius: var(--so-radius-sm);
  border: 1px solid color-mix(in srgb, currentColor 60%, transparent); background: none; color: var(--so-surface-ink, currentColor);
  transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1), background-color 150ms cubic-bezier(0.2, 0, 0, 1);
}
@media (hover: hover) { .so-carousel__step:not([aria-disabled='true']):hover { border-color: currentColor; background: color-mix(in srgb, currentColor 8%, transparent); } }

/* A collection index's search and filters (drawn by Studio): their search field, Clear all and Show more take a
   control's edge, the text at 60% as the contact form's fields do, rather than the hairline every rule on the site is
   drawn in, so the field can be found at rest. */
.so-browse, .so-browse__more-band { --so-border-default: 1px solid color-mix(in srgb, var(--so-color-text) 60%, transparent); }
/* Set like captions: the filter's name in the quiet ink at the start of its line, then each choice as plain text after a
   small square that fills with the ink when it is chosen. Every choice keeps its 44 px target. The class is doubled to
   outweigh Studio's own scoped rules for the same parts. */
.so-browse.so-browse .so-browse__label { font-weight: 400; color: var(--so-color-muted); }
.so-browse.so-browse .so-browse__controls { align-items: center; gap: 0 var(--so-space-2xl); }
.so-browse.so-browse .so-browse__group { align-items: center; gap: 0 var(--so-space-lg); }
.so-browse.so-browse .so-browse__group > legend { inline-size: auto; margin: 0; }
.so-browse.so-browse .so-browse__option { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); cursor: pointer; }
@media (hover: hover) { .so-browse.so-browse .so-browse__option:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.25em; } }
.so-browse input[type='checkbox'] {
  appearance: none; flex: none; inline-size: 0.75rem; block-size: 0.75rem; margin: 0; border: 1px solid var(--so-color-text); border-radius: 0; background: none; cursor: inherit;
}
.so-browse input[type='checkbox']:checked { background: var(--so-color-text); box-shadow: inset 0 0 0 2px var(--so-color-background); }
@media (forced-colors: active) { .so-browse input[type='checkbox'] { appearance: auto; } }
/* Clear all is a text action, and takes no room until there is something to clear. */
.so-browse.so-browse .so-browse__controls > .so-browse__button {
  padding-inline: 0; border: 0; font-size: var(--so-text-small-size); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.25em;
}
.so-browse.so-browse .so-browse__controls > .so-browse__button:disabled { display: none; }
/* A collection index's title keeps a title's measure, however long the owner names the collection. */
.so-archive__heading { max-width: 16em; }
/* The sequence of an index hung in plates (collections/index-layouts.ts), by place in the list, so it holds whatever is
   filtered or replaced. Seven to a turn: a plate at the start, one at the end with its label before it, two unequal
   ones on a line, a plate at the start, one across the page, and one at the end. A tablet keeps the sides and the
   pair, its labels under the pictures. */
@media (min-width: 768px) and (max-width: 1023.98px) {
  .so-archive + section > section:has(> .so-card-link .so-img) { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link { grid-column: 1 / -1; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 2) { grid-column: 3 / -1; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 3):not(:last-of-type) { grid-column: span 7; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 4) { grid-column: span 5; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:is(:nth-of-type(7n + 3):not(:last-of-type), :nth-of-type(7n + 4)) > div { align-self: start; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:is(:nth-of-type(7n + 3):not(:last-of-type), :nth-of-type(7n + 4)) > picture { display: block; min-width: 0; align-self: end; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 5) { grid-column: 1 / span 10; }
}
@media (min-width: 1024px) {
  .so-archive + section > section:has(> .so-card-link .so-img) { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link { grid-column: 1 / -1; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 2), .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n) { grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 2) .so-img, .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n) .so-img { order: 1; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 3):not(:last-of-type), .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 4) { grid-column: span 7; grid-row: span 2; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; row-gap: 0; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 4) { grid-column: span 5; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:is(:nth-of-type(7n + 3):not(:last-of-type), :nth-of-type(7n + 4)) > div { align-self: start; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:is(:nth-of-type(7n + 3):not(:last-of-type), :nth-of-type(7n + 4)) > picture { display: block; min-width: 0; align-self: end; }
  .so-archive + section > section:has(> .so-card-link .so-img) > .so-card-link:nth-of-type(7n + 6) { grid-template-columns: minmax(0, 1fr); }
}
/* An index wears the narrower mount too. */
.so-archive + section { --mount-share: 0.35; }
/* A category with three works or fewer hangs them across the page instead of filling one narrow column: one large with
   its label beside its foot, two side by side, three in a row. */
@media (min-width: 768px) {
  .so-archive + section > div:has(> .so-card-link:nth-last-of-type(-n + 3):first-of-type .so-img) { display: grid; align-items: start; column-gap: var(--so-grid-gutter); grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .so-archive + section > div > .so-card-link:nth-last-of-type(-n + 3):first-of-type, .so-archive + section > div > .so-card-link:nth-last-of-type(-n + 3):first-of-type ~ .so-card-link { width: 100%; max-width: 100%; }
  .so-archive + section > div > .so-card-link:nth-last-of-type(-n + 3):first-of-type .so-img, .so-archive + section > div > .so-card-link:nth-last-of-type(-n + 3):first-of-type ~ .so-card-link .so-img { width: 100%; height: auto; max-width: 100%; }
  .so-archive + section > div:has(> .so-card-link:only-of-type:first-of-type .so-img) { grid-template-columns: minmax(0, 1fr); }
  .so-archive + section > div > .so-card-link:only-of-type:has(.so-img) { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 1fr); column-gap: var(--so-grid-gutter); align-items: end; }
  .so-archive + section > div > .so-card-link:only-of-type .so-img { width: 100%; max-height: 44rem; }
}
@media (min-width: 1024px) {
  .so-archive + section > div:has(> .so-card-link:nth-last-of-type(3):first-of-type .so-img) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
/* Four in a list of three columns would leave the third empty, so four hang in two. */
@media (min-width: 1024px) { .so-archive + section > div:has(> .so-card-link:nth-last-of-type(4):first-of-type .so-img) { columns: 2; } }
/* With no pictures an index is a list of titles: each on its own rule at a heading's size, its label at the line's end. */
.so-archive + section > :is(div, section):has(> .so-card-link):not(:has(.so-img)) { display: block; columns: auto; border-block-end: 1px solid var(--so-color-border); }
.so-archive + section > :is(div, section):not(:has(.so-img)) > .so-card-link { display: block; width: 100%; max-width: none; margin-block-end: 0; padding-block: 0; border-block-start: 1px solid var(--so-color-border); }
.so-archive + section > :is(div, section):not(:has(.so-img)) > .so-card-link > div { display: grid; width: 100%; margin: 0; padding-block: var(--so-space-lg); row-gap: var(--so-space-xs); }
.so-archive + section > :is(div, section):not(:has(.so-img)) > .so-card-link h2 { font-size: var(--so-text-h1-size); line-height: var(--so-text-h1-line-height); letter-spacing: var(--so-text-h1-tracking); font-weight: var(--so-text-h1-weight); }
@media (min-width: 768px) {
  .so-archive + section > :is(div, section):not(:has(.so-img)) > .so-card-link > div { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); column-gap: var(--so-grid-gutter); align-items: baseline; }
}
/* The journal opens on its latest essay: a larger picture and title than the rows after it. */
@media (min-width: 1024px) {
  .so-archive + section > div > div > .so-card-link:first-of-type:has(.so-img) > div:nth-of-type(2) { grid-column: 3 / span 4; }
  .so-archive + section > div > div > .so-card-link:first-of-type .so-img { grid-column: 7 / -1; }
  .so-archive + section > div > div > .so-card-link:first-of-type:has(.so-img) h2 { font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
}
/* On a phone the index's heading band is drawn tighter (48px around it, 24 between the heading and the filters), so the
   first work comes up into the first screen. Only the band's own spacing reads these two; its filters use smaller steps. */
@media (max-width: 767.98px) {
  .so-archive { --so-space-3xl: calc(var(--so-space-lg) * 2); --so-space-2xl: var(--so-space-lg); }
}

/* A list's category filter: a row of pills above its items, the one chosen filled in. Disabled until the page's script
   runs, they look the same, so nothing moves when they start working. */
.so-filter { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); margin-block-end: var(--so-space-lg); }
.so-filter__pill {
  display: inline-flex; justify-content: center; align-items: center; min-width: min(44px, 100%); min-height: max(44px, 2.5rem); max-width: 100%; overflow-wrap: anywhere; padding: 0.35em 0.95em; border-radius: var(--so-radius-sm);
  border: 1px solid color-mix(in srgb, currentColor 60%, transparent); background: none; color: inherit; font: inherit;
  font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); cursor: pointer;
  transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1), background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1);
}
.so-filter__pill:disabled { cursor: default; }
@media (hover: hover) { .so-filter__pill:not([aria-pressed='true']):not(:disabled):hover { border-color: currentColor; } }
.so-filter__pill[aria-pressed='true'] {
  border-color: var(--so-surface-ink, var(--so-color-brand)); background: var(--so-surface-ink, var(--so-color-brand)); color: var(--so-surface-ink-text, var(--so-color-on-brand));
}

.so-btn {
  /* None of a secondary button's heavier edge to give, unless it is one: never inherited from a button around it. */
  --so-btn-edge-give: 0px;
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  min-height: 46px; max-width: 100%; overflow-wrap: anywhere; white-space: normal; padding: 0.7em 1.4em;
  border: 1px solid transparent; border-radius: var(--so-radius-button);
  /* Site styles > Buttons: the label's type, and with its size the padding, which is in em. */
  font-family: var(--so-text-button-family); font-size: var(--so-text-button-size); font-weight: var(--so-text-button-weight);
  line-height: var(--so-text-button-line-height); letter-spacing: var(--so-text-button-tracking); text-transform: var(--so-text-button-transform);
  text-align: center; text-decoration: none; cursor: pointer;
  background: var(--so-btn-bg, transparent); color: var(--so-btn-fg, currentColor);
  /* Tone changes settle quickly and decelerate; a press (below) is quicker still. */
  transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1), box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
}
/* A button is as wide as its label and padding. Left to stretch, a button placed straight into a stack, a section or a
   grid fills the whole row. Only the width is set, so a parent's centring or end alignment still places it. Zero
   specificity: any Width the page sets, at any size, wins wherever it sits in the cascade. The header's call to
   action is left to its own menu layout, which stretches it across the phone menu. */
:where(.so-btn:not(.so-header__cta)) { width: fit-content; }
/* Colours come from --so-btn-bg / --so-btn-fg, which the generator sets wherever a button's colours are styled
   (resetting --so-btn-bg-hover), so the hover state follows the colour actually shown. */
/* Pressed is a tone change only: Mullion never moves a control. */
:is(a, button).so-btn:active:not(:disabled, [aria-disabled='true']) { transition-duration: 80ms; }
/* A filled button pressed goes a step further than its hover, in the hover's direction, so the press is seen without
   anything moving. A disabled one does not answer. */
:is(a, button).so-btn--primary:active:not(:disabled, [aria-disabled='true']) { background: color-mix(in srgb, var(--so-btn-bg-hover, var(--so-btn-bg)) 88%, #000); }
.so-btn--primary {
  --so-btn-bg: var(--so-surface-ink, var(--so-color-brand)); --so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
  --so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong)); box-shadow: none;
}
@media (hover: hover) { :is(a, button).so-btn--primary:hover:where(:not(:active, :disabled, [aria-disabled='true'])) { background: var(--so-btn-bg-hover, color-mix(in srgb, var(--so-btn-bg) 84%, #000)); } }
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
@media (hover: hover) { :is(a, button).so-btn--secondary:hover:where(:not(:disabled, [aria-disabled='true'])) { border-color: currentColor; background: color-mix(in srgb, currentColor 6%, var(--so-btn-bg, transparent)); } }
.so-btn--text { min-height: 0; padding: 0.2em 0; border-radius: 0; --so-btn-fg: var(--so-surface-ink, var(--so-color-brand)); background: none; }
/* Laid out inline rather than as a flex row, so a label that wraps keeps its arrow on its last word instead of
   leaving it at the far edge; the underline on hover leaves it in place. The arrow is an inline block that counts no
   width of its own (contain: inline-size), its glyph indented past its gap into room kept at the end for it (the gap
   and up to 1em of glyph). As a box of its own it takes no underline from the label, and counting no width it always
   fits on the last word's line, however the label wraps or balances. A component that takes the arrow away gives the
   room back with --so-btn-arrow-room: 0px. */
.so-btn--text:not(:has(.so-link__icon)) { display: inline-block; padding-inline-end: var(--so-btn-arrow-room, 1.4em); text-align: start; align-content: center; }
@media (any-pointer: coarse), (max-width: 767.98px) { .so-btn--text { min-height: 44px; min-width: 44px; } }
.so-btn--text::after { content: '→'; content: '→' / ''; display: inline-block; contain: inline-size; text-indent: 0.4em; white-space: nowrap; }
@media (hover: hover) { :is(a, button).so-btn--text:hover:where(:not(:disabled, [aria-disabled='true'])) { text-decoration: underline; text-underline-offset: 0.25em; } }
/* Right to left, the arrow points the way the text runs. */
.so-btn--text:dir(rtl)::after { content: '←'; content: '←' / ''; }
.so-btn--text:has(.so-link__icon)::after { content: none; }
/* A phone number or address takes its own direction (above), which in right-to-left text can run against the
   arrow's: there it has none, and none of its room. Matched by the dir attribute, which sets the direction, as a
   site's build keeps it (it rewrites :dir() as a list of languages). */
[dir='rtl'] a:is([href^='tel:' i], [href^='mailto:' i]).so-btn--text:where(:not([dir='rtl'] [dir='ltr'] *)) { --so-btn-arrow-room: 0px; }
[dir='rtl'] a:is([href^='tel:' i], [href^='mailto:' i]).so-btn--text:where(:not([dir='rtl'] [dir='ltr'] *))::after { content: none; }
.so-btn--light { --so-btn-bg: var(--so-color-on-brand); --so-btn-fg: var(--so-color-brand-strong); --so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand)); }
@media (hover: hover) { :is(a, button).so-btn--light:hover:where(:not(:disabled, [aria-disabled='true'])) { background: var(--so-btn-bg-hover, color-mix(in srgb, var(--so-btn-bg) 88%, var(--so-btn-fg))); } }
/* The tab chosen, or a choice that is on, is marked by more than its state: its border, an inner ring on a filled
   button, a heavier underline on a text button or link. After the buttons' own rules, which they
   would otherwise lose to; a component's own styles for it still win. */
.so-btn--secondary:where([aria-selected='true'], [aria-pressed='true']) { border-color: currentColor; background: color-mix(in srgb, currentColor 10%, var(--so-btn-bg, transparent)); }
:is(.so-btn--primary, .so-btn--light):where([aria-selected='true'], [aria-pressed='true']) { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--so-btn-fg, currentColor) 72%, transparent); }
:is(.so-btn--text, .so-link, .so-plain-link):where([aria-selected='true'], [aria-pressed='true']) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

.so-img { width: 100%; height: auto; object-fit: cover; }
/* A look may hang its pictures on a mount: an even margin of board round each photograph, a share of its own width up to a board's
   usual margin, so a panorama is not sunk in one. A
   logo and a work already on a mat set --so-space-mount to 0 and have none. */
.so-img:not(.so-img--placeholder) { box-sizing: border-box; padding: min(var(--so-space-mount) * var(--mount-share, 1), 2.75rem); background: var(--so-color-mount); }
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
  content: ''; position: absolute; inset-inline-start: 0; top: 0.3em; width: 1.05em; height: 1.05em; border-radius: var(--so-radius-sm);
  border: 1px solid color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 40%, transparent);
}
.so-rich--check li::after {
  content: ''; position: absolute; inset-inline-start: 0.33em; top: 0.52em; width: 0.38em; height: 0.6em;
  border: solid var(--so-surface-ink, var(--so-color-brand)); border-width: 0 2px 2px 0; transform: rotate(45deg);
}
.so-rich--bullet li { position: relative; padding-inline-start: 1.25em; }
.so-rich--bullet li::before { content: ''; position: absolute; inset-inline-start: 0.2em; top: 0.7em; width: 6px; height: 6px; border-radius: 0; background: currentColor; opacity: 0.6; }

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
  /* Use the paper's margins. A screen's worth of space above and below a short
     section can strand a heading or the last line of a caption on another sheet. */
  body {
    --so-container-gutter: var(--so-space-sm);
    --so-space-section: var(--so-space-lg);
    --so-space-3xl: var(--so-space-xl);
    --so-space-2xl: var(--so-space-lg);
  }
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

/* A journal of things (collections/things.ts): the newest across the page, cut to a band; the rest in unequal pairs, the
   wide one first and then second. One left over at the end keeps its own width. */
.so-archive + section > ul { display: flex; flex-direction: column; row-gap: var(--so-space-2xl); }
@media (min-width: 768px) {
  .so-archive + section > ul { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--so-space-md) var(--so-grid-gutter); }
  /* Each essay's picture and words share their neighbour's two rows, so the objects stand on one line and the titles start on one. */
  .so-archive + section > ul > li { display: grid; grid-template-rows: subgrid; grid-row: span 2; }
  .so-archive + section > ul > li { grid-column: span 5; }
  .so-archive + section > ul > li .so-img { align-self: end; }
  .so-archive + section > ul > li:not(:first-of-type) { margin-block-start: var(--so-space-2xl); }
  .so-archive + section > ul > li:is(:nth-of-type(4n + 2), :nth-of-type(4n + 5)) { grid-column: span 7; }
  .so-archive + section > ul > li:first-of-type { grid-column: 1 / -1; }
  .so-archive + section > ul > li:first-of-type .so-img { aspect-ratio: 3 / 1; object-fit: cover; object-position: 50% 50%; }
  .so-archive + section > ul > li:first-of-type h2 { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); letter-spacing: var(--so-text-display-tracking); }
}

/* An address the site does not have is the place on the wall where a picture hung: the wall has faded round it, so its
   patch keeps a deeper colour, with the nail still in. The words stand beside its foot as the label did; on a phone,
   under it. The patch is cut from the look's own ground, so every look gets its own. */
.so-not-found.so-not-found { overflow: clip; padding-block: var(--so-space-lg) var(--so-space-3xl); }
.so-not-found .so-not-found__inner.so-not-found__inner { position: relative; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); row-gap: var(--so-space-sm); }
.so-not-found .so-not-found__inner::before {
  content: ''; width: 100%; aspect-ratio: 1; margin-block-end: var(--so-space-sm);
  background: linear-gradient(162deg, color-mix(in oklab, var(--so-color-background) 95%, black), color-mix(in oklab, var(--so-color-background) 91%, black));
  box-shadow: 0 0 2px 1px color-mix(in oklab, var(--so-color-background) 95%, black);
}
/* The nail, and the shadow it throws down the patch. */
.so-not-found .so-not-found__inner::after {
  --nail: 0.7rem;
  content: ''; position: absolute; inset-block-start: 2.5rem; inset-inline-start: 50%; width: var(--nail); height: 4.5rem; pointer-events: none;
  background:
    radial-gradient(circle closest-side at 50% 50%, color-mix(in oklab, white 50%, black) 0, color-mix(in oklab, white 28%, black) 80%, transparent 96%) 0 0 / var(--nail) var(--nail) no-repeat,
    linear-gradient(to bottom, color-mix(in srgb, black 55%, transparent), transparent) 50% calc(var(--nail) * 0.6) / 3px 100% no-repeat;
  transform: rotate(-28deg); transform-origin: 50% calc(var(--nail) / 2);
}
.so-not-found .so-not-found__inner > .so-not-found__heading { font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); }
.so-not-found .so-not-found__inner > .so-not-found__message { max-inline-size: 26em; margin-block-end: var(--so-space-sm); font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); text-wrap: pretty; }
@media (min-width: 768px) {
  .so-not-found .so-not-found__inner.so-not-found__inner { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); grid-template-rows: 1fr auto auto; column-gap: var(--so-space-xl); align-items: end; justify-items: start; }
  .so-not-found .so-not-found__inner::before { grid-row: 1 / -1; aspect-ratio: 3 / 2; max-height: max(24rem, 70svh); margin-block-end: 0; }
  .so-not-found .so-not-found__inner > * { grid-column: 2; }
  .so-not-found .so-not-found__inner::after { --nail: 0.9rem; inset-block-start: 3.5rem; inset-inline-start: 33.3%; height: 7rem; }
}

/* Two neighbouring sections on the same tone read as one band (from PageSugar's section wrapper, with the Section
   component): the second drops its top padding, so the space between their content is one section's padding rather
   than two. A jump to the second stops a little further below the sticky header, since its heading now sits at its
   top edge. Neighbours on different tones, a section whose ground or padding the page has restyled, and one whose
   author chose its spacing, keep both paddings. */
/* Where a look sets words on a reading sheet of another colour (--so-color-sheet), the sheet's edge shows between the two,
   so a sheet, and the section after one, keeps the look's room at its top (--so-space-sheet, none in most looks). */
:is(.text, .steps, .tasks, .faq, .pricing, .features).so-section, :is(.text, .steps, .tasks, .faq, .pricing, .features) + .so-section { --sheet-room: var(--so-space-sheet); }
:is(.text, .steps, .tasks, .faq, .pricing, .features) + :is(.text, .steps, .tasks, .faq, .pricing, .features).so-section { --sheet-room: 0px; }
${SAME_TONE} { padding-block-start: var(--sheet-room, 0px); scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + 2rem); }
`;

/** Mullion base stylesheet: reset, document defaults and shared primitive styles. */
export const MULLION_BASE_CSS = `/* Mullion theme base styles */
${SHARED_BASE_CSS}`;
