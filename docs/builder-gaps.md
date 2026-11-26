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

### 6. Content a state hides cannot keep its place (tab panels, billing periods)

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

The same holds for any content a UI state shows or hides. `pricing-billing-toggle-01` stacks every period's
commitment line in one grid cell and hides the others with `visibility`, so nothing below moves when the period changes
(`reference/pagesugar/catalogue/components/pricing/pricing-billing-toggle-01/source/BillingPeriodSwitcher.svelte:132-147`);
`pricing.toggle` keeps both periods' prices in one row of each card instead, so only that row can move. siteorigin/builder#1001
asks for a tab set to keep the height of its tallest panel.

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

### 8. A link's hover reaches it when it has nowhere to go

**Missing.** A link node with no destination renders as a `<span>` carrying the node's class
(`builder/src/generator/runtime-files.ts:70`), and the node's rules, its `base:hover` ones included, are written
against that class alone (`builder/src/generator/index.ts:1239`). So a hover tone set on a link in a list whose items
may or may not have a destination (a footer's contact details: an email, a phone number, a street address) also
lights up the plain-text items, which nothing can click.

**Evidence.** PageSugar's footers turn links from muted to ink on hover and leave the address as text
(`reference/pagesugar/catalogue/components/footers/footer-multi-column-01/source/FooterMultiColumn.svelte:123-124`,
`:209-215`).

**Meanwhile.** `shell.footer` sets no hover tone on its links and leaves hover to the theme's plain-link underline,
which only a real link gets (`themes/foundation/base.css.ts:138`). A hover state that applies only while the link
resolves (or a `link:hover` scope) would let it port the tone change.

### 9. No layout that follows how many items a list has

**Missing.** A grid's columns are set per screen size or container range (`builder/src/shared/types.ts:33`), and the
only count-free option is "as many as fit" (`repeat(auto-fit, …)`, `builder/src/shared/styles.ts:582-583`). Nothing
lays a list out by how many items it holds: no scope or condition reads a list's length, and Custom CSS cannot hold a
selector (`builder/src/shared/styles.ts:821-837`), so `:has(> :nth-child(4))` is out of reach too.

**Evidence.** `pricing-grid-01` sets one plan at a single card's width, two or four plans two a row (so four sit two by
two, never three and one), and three or more three a row
(`reference/pagesugar/catalogue/components/pricing/pricing-grid-01/source/PricingGrid.svelte:48-57`).

**Meanwhile.** `pricing.plans` and `pricing.toggle` lay plans out as many as fit from desktop up, three at most: two
plans share the row, but four leave one on a second row and a single plan spans the content width.

Filed as siteorigin/builder#1008.

### 10. A contrast pair cannot check a mixed text tone

**Missing.** A theme's contrast pair names its text colour as one token (`fg: string`,
`builder/src/shared/contrast.ts:64-65`); only the ground may be a mix (`bg: PairColor`). So a quieter ink made
from two tokens, such as the dark tone's muted text (`color-mix()` of `color.on-inverse` towards `color.inverse`), has
no pair, and Site styles cannot warn an owner whose colours make it fail. There is no muted-on-dark token to name
instead (`themes/foundation/tokens.ts:8-20`).

**Evidence.** PageSugar sets muted text on dark grounds as its own colour, checked at 4.5:1
(`reference/pagesugar/catalogue/components/features/feature-card-01/component.json`, accessibility notes: muted
`#a1a1aa` on `#18181b`); DESIGN.md §3.2 asks that a third text tone exist only as a token in the contrast pairs.

**Meanwhile.** The blocks (`themes/foundation/blocks.ts`, `blockTone`) mix the dark tone's text 78% towards its ground,
a solid colour rather than an opacity. It measures 9.2:1 (Foundation), 10.4:1 (Editorial) and 10.2:1 (Signal) on
the shipped colours, but nothing checks it when an owner changes them. A Builder fix is either a mixed `fg`, or a
`color.on-inverse-muted` token every theme declares.

Filed as siteorigin/builder#1015.

### 11. No error colour in the palette

**Missing.** A palette sets thirteen colour roles, none of them for an error or a warning
(`builder/src/shared/palette.ts:41-55`), so when an owner generates a palette in Site styles
nothing would retone an error colour, and no contrast pair checks one against the grounds a form
sits on (the theme's pairs are built from those roles, as the focus pairs are:
`builder/src/catalogue/foundation/contrast.ts:27`). A theme can declare a token of its own, but a
fixed red stays fixed on a generated dark ground it may fail on.

**Evidence.** PageSugar's fields draw the invalid edge, the mark and the message in an error colour
of their own, with a retone for dark bands
(`reference/pagesugar/catalogue/components/form-structure/form-field-01/source/FormField.svelte:181`, `:221-225`,
`reference/pagesugar/catalogue/components/text-inputs/text-field-01/source/TextField.svelte:268`, `:294-298`;
`form-field-01/usage.md`, "Retoning").

**Meanwhile.** `contact.form` and `block.signup` mark a field that is wrong with a two-pixel edge in
the ink, a mark and the browser's own message in the ink at the label's weight, so the error never
rests on colour and reads on every tone. Once the palette has an error role (with its contrast
pairs), the edge, the mark and the message take it. Filed as siteorigin/builder#1016.

### 12. No text derived from a property, and no generated quotation marks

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

Filed as siteorigin/builder#1017.

### 13. No style keyed to an item's place in a list or to the list's length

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
`logos.strip` wraps its logos in equal cells and centres the last row. `features.alternating` cannot swap its pictures'
side by row position (`alternating-features-01` does it from each row's index,
`reference/pagesugar/catalogue/components/features/alternating-features-01/source/AlternatingFeatures.svelte:72-79`):
each row carries a Picture side field, alternating in the defaults, and draws its picture twice, the field showing one.

The same need as §9: siteorigin/builder#1008.

### 14. A repeated item cannot show its own position

**Missing.** Nothing a design can bind reads an item's place in its list: a binding names a property, an item field or
an entry field (`builder/src/shared/types.ts:146`), never the index. The CSS route is closed as well: no style property
sets `counter-reset`, `counter-increment` or `content`, Custom CSS allows `list-style-type` but not
`list-style-position` or `counter()` (`builder/src/shared/styles.ts:811-838`), and the shared reset takes the markers
off every list (`themes/foundation/base.css.ts`, `ul, ol { list-style: none }`), so even a native `::marker` cannot be
drawn inside a marker element.

**Evidence.** `process-steps-01` numbers each step in a ringed marker and hides the numeral from assistive technology,
since the ordered list already announces it
(`reference/pagesugar/catalogue/components/features/process-steps-01/source/ProcessSteps.svelte:138-148`). DESIGN.md §4
lists "numbered steps with a rule running through them" among the strong moves.

**Meanwhile.** `content.steps` shows each step's icon in its marker (PageSugar's own `numbering="icons"` mode) inside an
`<ol>`, so the order is still announced. An item index binding (`{ $item: '$index' }`, one-based, with a two-digit
option) would let the marker show the number and keep it right when steps are reordered; authors typing their own
numbers would not.

Filed with §12 as siteorigin/builder#1017.

### 15. No art direction for an image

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

### 16. No table in a managed definition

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

Filed as siteorigin/builder#1019.

### 17. No way to style part of a price, or to isolate it for bidirectional text

**Missing.** A plan's price is one string property, shown by one text node (`builder/src/shared/types.ts:146`), so the
currency symbol inside it cannot take its own size or position: nothing splits a value into a symbol and a number, and
no style reaches part of a text node's content. Nor can the amount be isolated for bidirectional text: `unicode-bidi` is
neither a style property nor in the Custom CSS allowlist (`builder/src/shared/styles.ts:821-837`).

**Evidence.** `price-display-01` formats the amount with `Intl.NumberFormat`, sets the currency symbol at half size raised
to the digits' cap height so the number leads, raises an Arabic abbreviation further, and isolates the amount so a
right-to-left page keeps the locale's order
(`reference/pagesugar/catalogue/components/pricing/price-display-01/source/PriceDisplay.svelte:62`, `:68`, `:177`, `:219-221`).

**Meanwhile.** `pricing.plans` and `pricing.toggle` set the whole price, symbol included, at the statistic size in
figures of one width, with the words before and after it on its baseline. A price value type (an amount, a currency and
a locale, formatted by the generator into a symbol and a number a design can style apart) would carry the raised symbol
and the isolation; the authors' free text ("Custom", "Quoted") would need to stay possible beside it.

The isolation half is siteorigin/builder#1007.

### 18. A scrim cannot take the theme's colours

**Missing.** A background image's scrim is a colour or one gradient of colours spelled out in full (hex, `rgb()`,
`hsl()` or a keyword), never a token or a `var(--so-*)` (`builder/src/shared/styles.ts:954`, `:973-977`), and it lives
inside the image value, which only a placement sets. So a scrim cannot follow the theme or the owner's Site styles (a
light wash towards the page's own warm ground, a dark one in the dark sections' colour), and a definition cannot offer
overlays as a variant option, since an option cannot set half of an image value. The inspector's presets are black or
white (`builder/src/renderer/src/panels/BackgroundImageControl.tsx:16-22`).

**Evidence.** `full-bleed-section-01` mixes its overlays from its own surface and overlay colours: a light wash 82%
towards the surface, a dark tint at 72% and an eased scrim darkest where the content sits, with stronger stops on a
phone (`reference/pagesugar/catalogue/components/layout/full-bleed-section-01/source/FullBleedSection.svelte:150-191`).

**Meanwhile.** `layout.section` offers the band's minimum heights and where its content sits, and leaves the picture
and its scrim to the root's Background image in the inspector; its fixtures spell the eased scrim out in the dark
sections' colour and set a stronger one for phones. A scrim that accepts colour tokens (resolved by the generator, so
the browser never drops the picture over a missing variable) would let a theme ship overlay presets that follow Site
styles.

Filed as siteorigin/builder#1021.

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
| An answer or note that keeps the line breaks its author typed | No style property sets `white-space` (`builder/src/shared/styles.ts:836` allows it in Custom CSS only) | `white-space: pre-line` |

---

## Closed

None yet.
