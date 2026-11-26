# Builder gaps

Things a theme's components cannot say with Builder's style vocabulary, found while porting
PageSugar's craft. A component in this repository never works around one of these with code of
its own: an installed pack may not bring code (`builder/src/main/packs/loader.ts:323`), and a
free theme that does is a theme a paid one cannot match. Record the gap here, file it against
siteorigin/builder, and ship the component without the effect.

Each entry says what is missing, the Builder code that shows it is missing, the PageSugar
evidence that the effect is worth having, and what a theme can do meanwhile. Line numbers are
for the pinned `builder/` submodule; update them when the pin moves. When Builder closes a gap,
move the entry to the bottom section with the Builder version that closed it.

Before adding an entry, check that it is really missing. Builder already has hover, focus and
pressed states (hover only where the device can hover), group hover and focus for cards,
transitions with named easings, translate, scale and rotate, entrance presets on scroll, backdrop
blur, container width ranges, colour tokens at part strength, `color-mix()` and OKLCH in colour
values, layered shadow tokens, gradients, background images with a scrim, and an allowlisted
Custom CSS property for single declarations.

---

## Open

### 1. No looping animation

**Missing.** A component's styles cannot run a keyframe animation. The motion properties are
shift, scale, rotate and a transition (`builder/src/shared/styles.ts:182-195`); `animation` is
not in the Custom CSS allowlist (`builder/src/shared/styles.ts:821-837`); the only keyframes the
generator writes are the four entrance presets (`builder/src/generator/appear.ts:30-33`).

**Evidence.** `customer-logo-strip-01` offers a slow marquee that pauses on hover, on focus and
from its own button, and stops under reduced motion
(`reference/pagesugar/catalogue/components/social-proof/customer-logo-strip-01/source/CustomerLogoStrip.svelte:375-403`).

**Meanwhile.** `logos.strip` ports the static wrap only, which DESIGN.md prefers anyway. A
marquee also needs a pause control (WCAG 2.2.2), so the Builder feature is a component behaviour
with UI state, not just a style.

### 2. No mask

**Missing.** No style property sets `mask-image`, and Custom CSS does not allow it
(`builder/src/shared/styles.ts:821-837`).

**Evidence.** PageSugar fades the ends of a scrolling row so a cut-off item reads as "more this
way": the logo marquee (`CustomerLogoStrip.svelte:353`) and the overflowing tab row
(`reference/pagesugar/catalogue/components/features/feature-tabs-01/source/FeatureTabs.svelte:207-216`).
Ten PageSugar components use a mask.

**Meanwhile.** A tab row that can overflow wraps instead, or scrolls with no fade. Never fake the
fade with a gradient overlay in the section's colour: it breaks on every other tone.

### 3. No entry motion for content a state reveals

**Missing.** Content that a component's UI state shows (a tab's panel, a step's description, a
disclosure's answer) is hidden with `display: none !important` and shown by removing the class
(`builder/src/generator/index.ts:1370-1374`), so it appears in one frame. A state rule may not
set a transition (`builder/src/shared/styles.ts:202-207`), and there is no scope for a starting
style: the scopes and states are only sizes, container ranges and hover, focus and pressed
(`builder/src/shared/types.ts:33`, `:42`). Open and close therefore cannot have the different
durations DESIGN.md §3.6 asks for either.

**Evidence.** `feature-tabs-01` fades and lifts the new panel in
(`FeatureTabs.svelte:245-256`); `grouped-faq-01` grows the answer to its height with
`::details-content` and `interpolate-size`
(`reference/pagesugar/catalogue/components/help/grouped-faq-01/source/GroupedFaq.svelte:308-331`).

**Meanwhile.** A theme may add one restrained rule for every tab panel or disclosure in its
baseCss (`@starting-style` on `[role='tabpanel']`, `details::details-content`), under
`prefers-reduced-motion: no-preference`. That is theme-wide; a single component cannot opt in or
out.

### 4. An element cannot move in its own hover or pressed state

**Missing.** An element's own hover, focus and pressed rules may change only its appearance
(`builder/src/shared/styles.ts:207`). Shift, scale and rotate are allowed only in a group state
(`builder/src/shared/styles.ts:213`), and a group state styles the elements inside the group,
never the group element itself (`builder/src/generator/index.ts:738-744`). So a card cannot rise
when it is hovered, and nothing but a `.so-btn` can be pressed in.

**Evidence.** PageSugar pairs every pressed control with `active:scale-[.98]` and a reduced-motion
reset
(`reference/pagesugar/catalogue/components/calls-to-action/cta-section-01/source/CtaSection.svelte:151`).
Signal's tiles rise on hover through its stylesheet, and its components say so: "Movement is left
to the stylesheet" (`themes/signal/components.ts:98`).

**Meanwhile.** Buttons press through the theme's `.so-btn:active` rule in baseCss. A linked card
changes its shadow or ground on hover, not its position. Do not add class-suffix selectors to
baseCss to move one component's cards.

### 5. No direction or language scope

**Missing.** Style rules are scoped by size, container range and interactive state only
(`builder/src/shared/types.ts:33`, `:42`). A component that sets a literal `letterSpacing`
(`builder/src/shared/styles.ts:159`) or an uppercase transform cannot reset it under
right-to-left text, and cannot set `word-break` for Japanese or Korean only.

**Evidence.** PageSugar resets tracking and caps under `:dir(rtl)` in 71 components and sets CJK
breaking under `:lang()` in 28; DESIGN.md §3.1 explains why (Arabic and Hebrew letters join).

**Meanwhile.** This is mostly a theme job, and a theme can do it: text style tokens are written
as variables on `:root` (`builder/src/generator/index.ts:619-643`), so the theme's baseCss resets
`--so-text-*-tracking` and `--so-text-*-transform` under `:root:dir(rtl)` and sets heading and
paragraph breaking under `:lang(ja)`, `:lang(zh)` and `:lang(ko)`. The rule for components that
follows: set tracking and caps through a text token, never as a literal on a node.

### 6. No text derived from a property, and no generated quotation marks

**Missing.** A text node shows a property or a list item's field as it is: a binding reads one value and nothing
transforms it (`builder/src/shared/types.ts:146`). So a component cannot show a person's initials where their portrait
is missing. Nor can it draw the language's own quotation marks around a quote: there is no pseudo-element content in
the style vocabulary, and Custom CSS takes declarations for the element itself only
(`builder/src/shared/styles.ts:821-837`).

**Evidence.** `testimonial-grid-01` sets a monogram disc of the author's initials when there is no portrait, choosing
one initial for scripts without case
(`reference/pagesugar/catalogue/components/social-proof/testimonial-grid-01/source/TestimonialGrid.svelte:125-136`,
`:229-233`), and hangs the opening mark (`content: open-quote`, so `quotes: auto` picks „“, « » or 「」 by language)
outside the text edge so the words start on the column's edge (`TestimonialGrid.svelte:279-297`).

**Meanwhile.** `testimonials.grid` shows no disc when a portrait is missing (the name and role stand alone), and marks
each quote with the theme's quote icon above it instead of hanging punctuation.

### 7. No style keyed to an item's place in a list or to the list's length

**Missing.** A repeated item's nodes all take the same styles; a node can be shown or hidden by an item's own field
(`when`/`unless`), but no scope or condition reads the item's position or how many items the list has
(`builder/src/shared/types.ts:33`, `:42`). So a grid cannot choose two columns for four items and three for six, and
cannot set the first item large without the author marking it.

**Evidence.** `testimonial-grid-01` moves its featured quote to the front and falls back from three columns to two when
the cells would strand one quote on the last row
(`reference/pagesugar/catalogue/components/social-proof/testimonial-grid-01/source/TestimonialGrid.svelte:69-95`);
`customer-logo-strip-01` gives each logo an equal cell sized by the list's length, so no row strands one logo
(`reference/pagesugar/catalogue/components/social-proof/customer-logo-strip-01/source/CustomerLogoStrip.svelte:86-111`).

**Meanwhile.** `testimonials.grid` lays its quotes on an auto-fit grid, so two quotes share the row, and offers a
per-item "Set large" switch shown through a second entry node; its help says to use it on the first quote, once.
`logos.strip` wraps its logos in equal cells and centres the last row.

---

## Expressible only through Custom CSS

These work today through the Custom CSS property, whose allowlist covers them
(`builder/src/shared/styles.ts:821-837`). Custom CSS is a last resort in a managed definition:
it sits behind the inspector's "More style options", its values are not token links, and a
theme restyle replaces the whole string rather than patching one declaration of it. Each would be better as a first-class property.

| Need | Why the vocabulary falls short | Custom CSS that works |
| --- | --- | --- |
| DESIGN.md's enter and exit curves | Easing offers the CSS keywords plus `smooth` and `overshoot` (`builder/src/shared/styles.ts:931`) | `transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1)` |
| Tabular numerals on prices and stats | A text style token has family, size, leading, weight, tracking and transform only (`builder/src/shared/types.ts:863-870`) | `font-variant-numeric: tabular-nums` |
| A mark one line tall beside wrapping text | Lengths take px, rem, em, %, vw, vh, svh, dvh, ch and ex, not `lh` (`builder/src/shared/styles.ts:409`) | `height: 1lh` |
| Rows that line up across cards (pricing, features) | Column sizes set columns only; there is no row template, so no subgrid (`builder/src/shared/styles.ts:82`, `:90`) | `grid-template-rows: subgrid; grid-row: span 4` |

---

## Closed

None yet.
