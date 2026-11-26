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

### 6. Hidden tab panels cannot keep their place

**Missing.** A panel that another tab hides is taken out of the layout with `display: none !important`
(`builder/src/generator/index.ts:1373`), and no style lets panels share one grid cell while the hidden ones keep
their size. So a set of panels is as tall as the one showing, and choosing a tab with shorter copy moves the page
below it.

**Evidence.** `feature-tabs-01` stacks every panel in one grid cell and hides the others with `visibility: hidden`,
so the section keeps the height of its tallest panel and switching never moves the page
(`reference/pagesugar/catalogue/components/features/feature-tabs-01/source/FeatureTabs.svelte:231-239`). DESIGN.md
§3.6 asks for the same.

**Meanwhile.** `tabs.showcase` gives each panel's picture a fixed ratio, which sets the panel's height wherever the
picture sits beside the copy (from desktop). On a phone, where the copy stacks above the picture, the page below
moves by the difference in copy length. Best solved with siteorigin/builder#1001, which changes how revealed content
is shown.

### 7. The built-in fonts have no italic faces

**Missing.** Each built-in font ships the stylesheet `@fontsource-variable/<font>/index.css`
(`builder/src/catalogue/builtin-fonts.ts:8`), which declares upright faces only; the italics are in
the package's `wght-italic.css`, and a pack font takes one stylesheet (`builder/src/catalogue/pack.ts:102-109`).
So every `<em>` in rich text, and any node set to `fontStyle: italic`, is drawn as the browser's
slanted upright, which for a serif such as Lora or Fraunces is visibly wrong.

**Evidence.** Meadow wanted its section labels in Lora italic (a written label, its strongest
typographic move) and set them upright instead. Emphasis in every theme's rich text is synthesized
the same way today.

**Meanwhile.** Do not set `fontStyle: italic` in a definition or a restyle. A font source could take
a list of stylesheets (or the built-in list could name both), so a pack ships the italic faces with
the upright ones and a site only gets them when it uses the font.

### 8. No art direction for an image

**Missing.** An image value is one library asset, its alternative text and a decorative flag
(`builder/src/shared/types.ts:110-114`). The generated `<picture>` offers only format copies of that one asset
(WebP, AVIF: `builder/src/generator/runtime-files.ts:84-104`), never a different crop or file for a size. So a
section cannot show a phone a different picture from a laptop.

**Evidence.** `hero-product-screenshot-01` takes a `narrow` crop under 640 px and a `medium` view under 1024 px, because
a desktop screenshot shrunk to a 360 px screen is unreadable
(`reference/pagesugar/catalogue/components/heroes/hero-product-screenshot-01/source/ProductScreenshotHero.svelte:21-26`,
`:196-212`).

**Meanwhile.** `hero.screenshot` gives its picture a taller ratio on a phone (4:3 against 16:10), so `object-fit: cover`
shows a larger part of it around the author's Image focus. A real crop per size wants an optional second image (or a
crop per size) on an image value, written as a `<source media>` in the generated `<picture>`.

### 9. No table in a managed definition

**Missing.** A managed element's tag is one of `ELEMENT_TAGS` and a text node's one of `TEXT_TAGS`
(`builder/src/shared/types.ts:400-405`): there is no `table`, `thead`, `tbody`, `tr`, `th` or `td`, and no `scope`
attribute, so a definition cannot give its cells column and row headers. Only the `data.table` code component writes a
real table (`themes/foundation/table.ts`), and it holds plain text. Nor can a definition hide text visually while
keeping it for screen readers (no visually-hidden option; Builder's own `.so-visually-hidden` class is for its generated
controls). And a list item's fields are single values (`builder/src/shared/types.ts:325-331`), so a row cannot hold
one value per item of another list.

**Evidence.** `pricing-comparison-table-01` is a native table with a caption, a column header per plan, a row header
per feature and a row group per section, every mark with a text equivalent
(`reference/pagesugar/catalogue/components/pricing/pricing-comparison-table-01/source/PricingComparisonTable.svelte:201-438`).

**Meanwhile.** `pricing.compare` lays each row out as the same grid (the feature in a start column, one equal column per
plan) and writes its values as a description list: each value's term is its plan's name, shown on a phone where the
values stack and kept for screen readers from tablet up by a visually-hidden recipe from allowlisted declarations
(`position: absolute`, a 1 px box, `clip-path: inset(50%)`). The marks are icons named by the section's Included and
Not included labels. Its plans are three fixed columns (the third shown while it has a name), each row holding one value
per plan; PageSugar's row groups and sticky plan row are left out. A managed table (table tags with header scopes, a
row list bound to a column list) would let it become a real table with no change to what an author edits.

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
