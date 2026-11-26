# Making a theme

A theme is a pack: an identity, tokens, contrast pairs, fonts, a base stylesheet, an article
layout, guidance for the assistant, and one design for every component contract. Free themes
ship inside Builder; paid ones are sold later and installed by the site owner. Either way, a
site must be able to switch to the theme and back without losing anything it holds, so a new
theme never invents its own components: it adopts Foundation's contracts and restyles them.

`docs/DESIGN.md` is the standard each component is held to; this file is the order a theme is
made in and the review of whole pages that only a theme can fail. Foundation
(`themes/foundation/`) is the reference implementation; Editorial (`themes/editorial/`) and
Signal (`themes/signal/`) show the two ways a theme restyles it.

## What a theme may and may not bring

- **Contracts are Foundation's.** Same component IDs, properties and defaults, parts, slots,
  variant axes and options, UI state and examples, in the same order. `tests/themes.test.ts`
  checks it both ways for every shipped theme.
- **Token IDs are Foundation's.** Same IDs, the theme's own values, so a choice the owner made
  in Site styles ("this heading uses Heading 3") keeps meaning the same thing after a switch.
- **No code of its own.** An installed pack's components are managed definitions, or code
  Builder ships, unchanged (`builder/src/main/packs/loader.ts:323`). Code components
  (`shell.header`, `contact.form`, `block.signup`, `site.search`, `data.table`, `media.video`,
  `block.video`) are restyled through baseCss on their `.so-*` classes.
- **baseCss** may hold any CSS except `@import` and anything that loads a resource; inline
  `data:image` URLs are allowed (`builder/src/main/packs/loader.ts:165-180`).
- **Fonts** come from the pack's own files (a Fontsource package, OFL or similar), never a
  remote service.

## The order of work

Work top down. Each layer is cheaper and more consistent than the one after it, so do not reach
for the next until the current one is exhausted.

### 1. The brief

One paragraph: who the theme is for (three kinds of business, at least one outside the obvious
one), its mood from DESIGN §2, and the one thing it does differently from Foundation, Editorial
and Signal. "High-contrast and typographic, for magazines, architects and studios" is a brief;
"modern and clean" is not. A theme that differs from an existing one only in colour is a
palette, not a theme.

### 2. Tokens

`themes/<id>/tokens.ts`, every Foundation token ID with the theme's value.

- **Colour.** One neutral family for background, surfaces, text, muted text and border; a brand
  colour that carries the primary action, links and selection; an accent for small marks on
  dark grounds; a dark ground (`color.inverse`) that is a designed surface, not black; a focus
  colour that clears 3:1 on every light ground. Pick the brand colour by its job, then check it
  on all three light grounds as text, not only as a button fill.
- **Type.** The DESIGN §3.1 scale as text style tokens: fluid sizes, leading and tracking that
  tighten as the size grows, positive tracking on the eyebrow, weights that skip neighbours.
  Check the display and section title at 360 px: one word a line is a failure.
- **Space, containers, radii, borders, shadows.** Keep the four-pixel steps. Choose the radius
  scale as a set (DESIGN §3.4) and the shadows as layered pairs lit from above (§3.5); a Soft
  theme earns larger radii, an Editorial one may have none.

### 3. Fonts and contrast

- `fonts.ts`: the theme's faces, plus every face Foundation ships, so a site that chose one of
  them in Site styles keeps it after a switch (Signal's `fonts.ts` does this). Ship only the
  subsets the theme needs.
- `contrast.ts`: every pairing the theme's stylesheet and restyles set, at rest and on hover,
  starting from Foundation's list. A new pairing (a tinted pill, a label on a card) is added
  here the moment it is introduced. Site styles uses this list to warn the owner when their
  own colours stop being readable, so a missing pair is a hidden accessibility bug.

### 4. Base stylesheet

`themes/<id>/base.css.ts`: the shared base (`SHARED_BASE_CSS` in
`themes/foundation/base.css.ts`), then the theme's own rules. This is where the primitives every
component shares are designed:

- buttons (`.so-btn` and its appearances): height, padding, weight, tone-change hover, press;
- links in prose and as actions, rich text (`.so-rich`), check and bullet lists;
- focus, selection, dialogs and drawers (`.so-overlay`), carousel controls, filter pills, the
  empty-image placeholder;
- the colours drawn on dark and brand grounds (`--so-surface-ink`), which the shared base sets;
- other scripts: reset the text tokens' tracking and capitals under `:root:dir(rtl)`, and set
  heading and paragraph breaking under `:lang(ja)`, `:lang(zh)` and `:lang(ko)`. The shared
  base has neither yet; whichever theme adds them should add them to the shared base, so every
  theme has them;
- the theme's own movement, inside `@media (hover: hover)` and
  `prefers-reduced-motion: no-preference`;
- the code components' look, by their `.so-*` classes.

Rules that only add something have no specificity (`:where()`), so a style the owner sets
always wins. A rule that reaches into one managed component by class ending (`ends('__bento')`)
is a last resort (DESIGN §3.10): name the node something only this theme has, as Signal does,
and say why in a comment.

### 5. Restyle components, only where tokens are not enough

The theme adopts every Foundation definition and changes node styles and variant option
styles; it never changes IDs, properties, parts or the shape of the tree a placement relies on.
Signal's `Restyle` (`themes/signal/components.ts`) is the pattern to follow: per component, a
map of node patches by scope (`base`, `desktop`, `base:hover`), option patches by axis, and
optional node renames for its stylesheet. A patch to a node or option that no longer exists
stops the build, so a change to Foundation can never silently drop a theme's look.

- Restyle where the theme's identity needs a different composition (Editorial's heading rail
  beside the FAQ, Signal's eyebrow pills), not to correct a token you could have set.
- Review each restyled component against DESIGN §7 in this theme. A finding that every theme
  shows goes back to Foundation's definition, not into a restyle.
- Keep a short list, at the top of `components.ts`, of what the theme changes and why.

### 6. Article layout and the assistant

- `articleTemplate`: Foundation's article layout, restyled the same way, or the theme's own
  built from elements and the site's tokens.
- `aiProfile.guidance`: five to seven sentences on how the theme reads, which tones to
  alternate, how to open and close pages, and how to write for it. Editorial's and Signal's are
  the model.
- `aiProfile.examples`: Foundation's where its copy suits the theme; the theme's own where its
  voice differs.

### 7. Pages to review on

A theme is reviewed on pages, not components. `npm run capture -- --starter business --theme
<id>` photographs every page of a starter site at 360, 768 and 1280 px; build the rest in the
app, in the theme, with the owner's kind of copy:

1. Builder's **business starter** (Home, About, Contact) with its sample images.
2. A **long home page** using most sections in a typical order: header, hero, logos, features,
   tabs or steps, statistics, testimonials, pricing, FAQ, call to action, footer, with tones
   alternated as the guidance says.
3. An **inner page**: page introduction, text section, media, contact details or form.
4. A **news article** from the article layout, and a post list.
5. The long home page again with copy from another kind of business, and once right to left.

Switch a populated site from Foundation to the theme and back: nothing the site holds may be
lost (the contract test proves the data; this proves the look).

## Whole-page review

Run at 360, 768 and 1280 px, on every page above. It uses DESIGN §7's score bands and
calibration rules, with these dimensions in place of the component ones. A page's score is
capped by its weakest section's component score plus one: a great rhythm cannot carry a
placeholder section.

| #   | Dimension                | The question                                                                                                                                       |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | One designer             | Scroll the page quickly. Does every section read as made by the same hands: one type voice, one radius scale, one way of drawing a boundary?       |
| 2   | Section rhythm           | Does the page breathe evenly? Are sections of similar weight given similar space, and does density vary on purpose (a dense list after an open hero), not by accident? |
| 3   | Padding cadence          | Is every standalone section on `space.section`? Are the deliberate exceptions (logo strip, page introduction) compact in the same way?            |
| 4   | Tone alternation         | Do default, soft and dark tones alternate so adjacent sections separate without a rule? Never two dark sections in a row; at most one or two dark bands a page. |
| 5   | Header to hero           | Does the header sit quietly on the hero, with the hero's first line clear of it at every width, sticky or not, on every hero tone?                 |
| 6   | Hierarchy across the page | Is there one H1-sized moment per page? Do section titles share one size, and does the closing call to action land as the last strong moment?     |
| 7   | Primary actions          | Is there at most one filled primary action in view at a time, and do they all mean the same kind of thing?                                        |
| 8   | Responsiveness           | At 360 px, do the sections stack into one even column with the same start edge, and does the phone menu cover the page opaquely?                 |

### Measurable checks

- **Tone sequence.** Write the page's tones in order (D, S, X for default, soft, dark). No `XX`;
  no run of three identical tones without a reason.
- **Padding audit.** List each section's top and bottom padding at 1280 and 360 px. Anything
  that is not `space.section` is a named exception.
- **Title sizes.** Every section title at the same rendered size; every eyebrow the same style.
- **Boundary audit.** List how each section separates its items (space, divider, hairline grid,
  card, shadow). More than three methods on one page is a finding.
- **Edge lines.** At 1280 px, the content of every section starts on the same x, except where a
  section's strong move deliberately breaks it.
- **Contrast.** Site styles reports no failing pair for the theme's own colours, in every tone.
- **Switch test.** Foundation to this theme and back on the long home page: every placement,
  item and owner style still there, nothing visibly broken in either.
- **Print.** Print the long home page: a readable handout, tabs and disclosures expanded.

### Before a theme ships

- Every component reviewed in this theme against DESIGN §7 (scored against its weakest theme).
- Every page above reviewed against the table, at all three widths.
- `npm test` green, `npm run build -- --only <id>` draws every thumbnail, and each thumbnail
  shows the theme at its best.
- For a paid theme: it builds and loads as an installed pack (`source: 'user'`), with no code
  of its own and a licence that allows it to be published in websites.
