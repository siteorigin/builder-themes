# Component design language

This is the design standard for SiteOrigin Builder themes. Read it while deciding what to build,
while reviewing a rendering and when two precedents disagree. The author's explicit decisions and the
shared contracts matter more than a preference inferred from a neighbouring theme.

- **Build.** Start with [a goal and one real journey](CREATION.md). Use [the playbook](PLAYBOOK.md)
  and [Svelte contract](SVELTE.md) for one component. Compare [the current designs](THEMES.md) and
  [the changes that made them work](research/README.md).
- **Review.** Load [theme-design](../.agents/skills/theme-design/SKILL.md) as specialist context for the
  global `/design-review`. Use §7 for local component judgement. Bring the standards and ranked questions
  into the global brief. The installed workflow owns its own scoring and stopping rules.
- **Rate a finished site kit or whole theme.** Use [RATING](RATING.md). The usefulness of a starting
  website depends on the path through it and the work involved in changing it.

### Theme-level and component-level rules

Each theme owns its components: their designs and their contracts (ID, properties, parts,
slots, variant axes, UI state). Two themes may each have a component for the same job, even
under the same ID, and their contracts may differ. Only themes in one switch family (a theme's
`switchFamily`, `docs/CONTENT.md`) keep the same contracts, so a project can switch between them
in place; `foundation-alt`, the development fixture, is Foundation's. What every component
shares is the theme contract (`AGENTS.md`): it relies only on core tokens and core classes (any
other `--so-*` property it reads with a fallback or sets itself), so a site can place it
whatever theme the site is on. So every rule below is one of two kinds, and
is marked:

- **[Theme]** rules are kept by a theme's `tokens.ts`, `contrast.ts`, `fonts.ts` and its
  stylesheet (`base.css.ts`).
  A component cannot fix them and must not try (no hex colours, no literal type sizes to dodge
  a token).
- **[Component]** rules are kept by the component's markup, its scoped styles, its variant
  classes and its state: structure, hierarchy, spacing choices, which token each element reads.

A component is judged in the theme that owns it, but its structure must not depend on that
theme's look: a structure that only works with its serif display face has failed the component
rules, because a site on another theme can place it.

---

## 1. What we are doing here

SiteOrigin Builder makes portable websites for people who are not designers: a bakery, a
clinic, a charity, a studio, a trade. They pick a theme, insert sections, type their own copy
and publish. What they cannot do on their own is make the page look like a designer made it.
The themes in this repository supply that, and a section that looks like the default render of
a page builder is a broken promise.

**The component is the product.** People choose a section from the Insert panel, and the
assistant chooses one from its catalogue. Neither sees the code. If the section is bland,
nothing else about the theme matters.

**The thumbnail is the pitch.** The Insert panel shows a thumbnail the build photographs of
each component with its default properties, once per variant option (`npm run build`). That
image has to make the case that the section was designed with care. The defaults are therefore
the component's best state, not its simplest.

**Restyling raises the bar rather than lowering it.** An author restyles a placement through
the parts a component exposes, and a theme restyles every component through its tokens. A
design that looks good only because of a lucky pile of literal values breaks on the first
change of theme. It has to be legible in the component's styles: a few deliberate space tokens,
one radius scale, every colour a token.

**A starting point for most kinds of site.** The clinic and the bakery should reach for the
same pricing or FAQ section and end up with something that looks designed _for that site_.
So the component takes its character from craft, not from a narrow look: a conventional
structure the visitor recognises, refined until it is clearly better than a generic builder's,
with every colour, surface and piece of copy replaceable. The test is the one the owner applies
at a glance: "that looks nice, and I can make it mine."

The bar, in one sentence: **a senior product designer at a company known for craft would look
at the section, in its theme and the rest of its switch family, and not find a change worth
making.** That is a 10 in
§7. Merely correct is a 6.

### What "placeholder" means here

A white card with a one-pixel border. A heading, a paragraph and a button. Everything centred,
everything the same weight, every gap the same token. Nothing wrong, nothing chosen. It looks
like the first render of the markup with the copy filled in, because that is what it is. §6 lists
the tells in full.

### Where the design happens

Test the compositional idea with real copy, a credible picture, no picture and a first owner edit.
Capture the weakest state in the actual page. Rank changes by what someone will notice or be able to do.
Change the layer responsible and revisit the same view, the next section and another consumer.
A reviewer who cannot name the improvement in the resulting page has no evidence for a higher score.

---

## 2. The aesthetic

### Quiet foundations, expressive moments

Where a theme sits on the axis from restrained to expressive, and on the axis from flat to
layered, is the theme's choice (see Moods below). Foundation's position, and the default for a
theme that has not chosen another, is centre-left on the first and mid-way on the second. In
that position the foundations are quiet: one neutral family, hairline boundaries, a
disciplined type scale, generous space. On top of that, each component makes **one strong,
structural move**: an oversized numeral, an editorial split, an asymmetric grid, a dark band, a
framed picture, a dense hairline list. Personality comes from layout, typography and rhythm,
not from colour, because colour belongs to the theme and then to the site owner's Site styles.

This is not 2020 flat minimalism and it is not effects everywhere. Deliberate scale, shape,
containment and motion make the important thing easier to find, provided the interaction stays
familiar; depth and translucency are allowed where a surface genuinely floats.

### Principles

1. **Hierarchy first.** Every state of every component has one thing the eye lands on first,
   and it is the thing that matters most. If two elements compete, one of them is wrong.
2. **One strong move.** Each component has a single compositional idea you can name in a
   sentence. A section without one is a placeholder. A section with three is noise.
3. **Structure over chroma.** The move is made with layout, scale, weight and rhythm. Colour
   is reserved for the brand colour's jobs and for meaning.
4. **Whitespace is material.** Space is the first tool for grouping and separation. Borders,
   dividers and cards come after it, and cards come last.
5. **Hairlines over shadows.** Boundaries are one-pixel hairlines. Elevation is rare and
   layered, and appears only on the one surface that genuinely floats or is featured.
6. **Type carries the personality.** Weight contrast, tight display tracking, a real scale and
   a bounded measure do more for a section than any decoration.
7. **Details are the design.** Nested radii that share a centre, optical alignment, tabular
   numerals, a pressed state, a focus ring that fits the shape. Thorough down to the last
   detail, in Rams' phrase.
8. **Honest content.** Defaults read like a real business. No fabricated proof, no hype, no
   lorem ipsum, no "John Doe".
9. **Portable, never bland.** The structure survives another theme's tokens, because a site
   on any theme can place it. In its own theme, the component is unmistakably designed.

### Moods

The **theme** chooses its mood [Theme] and carries it through its tokens, base stylesheet and component composition.
A theme may work in one of these moods, blend them, or choose a direction of its own. A component expresses its theme's mood in its structure and takes
its materials (faces, colours, radii, shadows) from tokens, so that on another theme's site it
still reads. The table is a vocabulary, not a menu every theme picks from.

| Mood          | Character                                                                         | In Foundation                       |
| ------------- | --------------------------------------------------------------------------------- | ----------------------------------- |
| **Precision** | restrained, typographic, hairlines, one featured elevation, 6 to 12 px radii      | its structure                       |
| **Editorial** | large display type, asymmetric introductions, fewer containers, generous vertical space | its serif headings               |
| **Soft**      | larger radii (16 to 24 px), roomier padding, gentle layered shadow on the featured surface | not used                          |
| **Material**  | translucent floating surface with blur and a luminous hairline                     | the sticky header only              |

"Glass" as a blanket treatment and full neumorphism are not moods. Low-contrast shadows may
never be the only thing marking a boundary or a state.

### House taste

These come from the owner watching design reviews live, and they outrank a reviewer's score.
Each one was learned by shipping the opposite and having it rejected.

- **Nice, generic, customisable.** Conventional structures, polished by craft. When a reviewer
  asks for a more distinctive _structure_ (a full-width sheet instead of a dropdown, an
  unusual grid), decline and improve type, spacing, states and copy instead. The full-width
  header sheet that scored higher was "ugly … I'm not using that".
  This is about novelty for its own sake: an independent theme's main sections still need a
  composition of their own within those familiar patterns (§4, "Made for this theme").
- **Keep presence.** Removing an element to raise a score reads as losing personality. Fix what
  is wrong with the eyebrow, badge or mark; do not delete it.
- **Open with air.** Do not tighten vertical space because a reviewer priced it. Heroes and
  section introductions keep their padding.
- **Quiet over heavy.** Faint layered shadows, soft selected edges and calm text tones over
  outlines, thick rules and borders on everything. Each new horizontal line is a cost: no
  resting underlines outside prose, no rules between things space already separates.
- **Hover only where a click lands**, keyed off the link itself or, on a linked card, the
  card's own hover (`:where(.card:hover) .card__title`), and proved with a real hover-and-click
  test, not by reading the styles.
- **Rows, not grey blocks.** A collection reads better as one bordered panel of aligned rows
  than as a grid of grey cards.
- **No stranded column.** A narrow column alone on the left of a wide frame reads as broken.
  Use a rail (a title, metadata or description column) beside a wide column instead.
- **Rows of values stay left-aligned** and near-equal in length; every item in an icon row
  carries a mark (including a trailing "N more").
- **Voice: a wink, not a comedy.** Plain and specific, allowed one light turn; headlines that
  are two parts with a turn beat flat statements.
- **Values come from real pages of the same kind and job.** Benchmark only pages that share the
  page's job and the brief's character (a quarterly review against unhurried magazines, not news
  fronts), compare ratios on one page (a band's edge against its own rows and the section gap),
  and place the theme where its brief sits in the range, not at the median. A pick that rested on
  the wrong kind of page chose the wrong value: Broadsheet's bands and footer were halved to a
  pool median drawn mostly from dense news fronts, against the owner's "too tight".
- **No change without a look.** Before and after, side by side, drawn on the real pages it
  touches with real copy; never decided from a list, a number or one screenshot.
- **An off-scale value is a question.** First ask whether the scale lacks a step; work that keeps
  reaching for one value is evidence for it. Broadsheet jumped from 14 px small print to 20 px
  body with nothing between, and its form labels took the body size.
- **The owner's words beat the reviewer's lists.** If a reviewer's "must not change" item
  contradicts something the owner said, the owner wins; record the override in a comment in
  the component's source so the next review does not file it as drift.

---

## 3. Foundations

The numbers below are the defaults, with Foundation's values as the worked example. A
component or theme departs from them only for a reason it can state, and the review will ask
for it. The core token IDs are the theme contract's (`CORE_TOKEN_IDS`, first defined by
Foundation's `themes/foundation/tokens.ts`); every theme defines them all with its own values,
so a component that reads a core token reads the right value on any site. A theme may add
tokens of its own, which its components read with a fallback (`AGENTS.md`).

### 3.1 Typography

**[Theme]** A theme ships its faces (`fonts.ts`) and sets the scale as text style tokens, each
carrying family, size, leading, weight, tracking and capitals. **[Component]** An element takes
its type from the text style tokens (`--so-text-h2-family`, `-size`, `-line-height`, `-weight`,
`-tracking`, `-transform`) and nothing else.

| Role             | Token          | At 1280 px  | Leading     | Tracking   |
| ---------------- | -------------- | ----------- | ----------- | ---------- |
| Display          | `text.display` | 48 to 72 px | 1.05 – 1.10 | −0.03 em   |
| Page title       | `text.h1`      | 40 to 60 px | 1.08 – 1.12 | −0.02 em   |
| Section title    | `text.h2`      | 30 to 44 px | 1.12 – 1.20 | −0.02 em   |
| Card / row title | `text.h3`      | 18 to 20 px | 1.3         | −0.015 em  |
| Subheading in text | `text.h4` | 1.05 em of its text, in its text's font and case | its text's | its text's |
| Lead             | `text.lead`    | 18 to 20 px | 1.5 – 1.6   | −0.01 em   |
| Body             | `text.body`    | 16 px       | 1.5 – 1.65  | 0          |
| Caption / meta   | `text.small`   | 13 to 14 px | 1.4 – 1.5   | 0          |
| Eyebrow          | `text.eyebrow` | 12 to 13 px, 500–600, caps | 1 – 1.4 | +0.06 to +0.12 em |
| Statistic        | `text.stat`    | 40 to 56 px | 1           | −0.03 em   |

Sizes above `text.body` are fluid (`clamp()`), stepping down so a 360 px phone keeps the
hierarchy without a display line of one word.
`text.h4` is Foundation's own, not a core token: the Heading 4 an author writes inside rich
text, sized in em so it stays a step above whatever text it sits in.

- **Weights [Theme, Component].** Skip adjacent weights. Body 400, interactive labels 500,
  titles 600; a variable display face may sit between (Foundation's 480). Never more than three
  weights in one component. A literal `font-weight` beside a text style adds a weight and
  needs a reason: questions at 550 beside `text.h3`'s 600, say.
- **Tracking tightens as size grows [Theme].** Tracking lives in the tokens, never in a
  component. A literal `letter-spacing` in a component escapes the theme's right-to-left reset
  of the tokens' tracking.
- **Measure, by role [Component].** Line length follows what a paragraph is for (its role,
  below), and barely the kind of site. On the median full line at 1280 px: prose 65 to 90
  characters (target 76), a lead 45 to 75 (target 60), section copy 40 to 65, card text 25 to
  50. At 390 px all running text sits at 35 to 50, set by the gutter and the size. These are the
  ranges to design to; §7 gives the wider limits a review fails. Count rendered lines, not the
  CSS value: faces differ in width (an average character runs from 0.39 em in a Garamond to
  0.49 em; serif median 0.44, sans 0.46), so the same count is about a quarter wider in the
  widest face than in the narrowest, and `ch` is the width of the "0" (`65ch` holds about 84
  average Inter characters, `68ch` about 88). A paragraph across a 1200 px container fails.
- **Measure roles [Component].** The four roles are prose (rich text read at length), a lead,
  section copy and card text. `npm run capture` decides each paragraph's role in this order,
  first match wins, and records how in `measurements.json` (`roleFrom`):
  1. `data-measure-role="prose|lead|section-copy|card-text"` on the paragraph or an ancestor:
     the component's own word, for text the rules below would read wrongly (Foundation's FAQ
     answers and alternating rows are section copy).
  2. Prose: inside `.so-rich`, wherever that sits.
  3. Card text: inside a repeated item of the component's own markup, an element with a sibling
     of the same tag and first class (`li.features__card` beside `li.features__card`). Layout
     does not count, so cards stacked at 390 px, or in one column, are still cards; a single
     item, a table's rows and a layout's columns are not.
  4. A lead: set by a rule whose `font-size` reads `--so-text-lead-size`, at that size.
  5. Section copy: everything else.

- **How a theme sets the measure [Theme, Component].** Prose and lead measures are the theme's
  own tokens in `em`: target characters × the face's average character width ÷ 0.95, the share
  of the box a median line fills. They are outside the core, so a component reads each with a
  usable `em` fallback (it still has a measure on a site whose theme lacks the token) and its
  manifest names only core tokens. The width is measured from the theme's own `text.body` in the browser, never taken
  from a table: the foundations sheet (`npm run foundations`) prints it, with the prose and lead
  measures it gives. Prose and leads are capped by that measure and sit free in the container;
  they take a grid span only when one lies within 5% of it. Section copy and card text take a
  grid span, and the span is checked against the role's range. Two worked estimates: Broadsheet
  sets Newsreader (about 0.40 em) at 20 px, so 76 characters is about 32 em, 640 px; Foundation's
  `30em` cap on `content.text` holds about 61 Inter characters on the median line, below the
  prose range of 65 to 90 (the shortest prose measure among the sites #102 benchmarked is 62).
- **Wrap [Theme].** The theme's stylesheet balances headings, sets paragraphs `text-wrap: pretty`
  and lets long words break (`overflow-wrap: anywhere`). Keep it.
- **Numbers [Component].** Prices, statistics, times and counts that sit in a column or are
  compared take tabular numerals: write `font-variant-numeric: tabular-nums` in the
  component's styles.
- **Eyebrows [Component].** `text.eyebrow`, small, uppercase, tracked, in `color.brand` (or
  `color.accent` on the dark tone). They introduce a title from directly above it, 6 to 8 px
  away, and are never a floating badge over a centred hero.
- **Other scripts [Theme].** Arabic and Hebrew join letters, so the theme's stylesheet resets the
  text tokens' tracking to 0 and their capitals to none under `:root:dir(rtl)`. CJK has no
  spaces: headings and paragraphs take `word-break: auto-phrase` under `:lang(ja)` and
  `keep-all` under `:lang(ko)`, and are checked for mid-word breaks. A component's part is to
  set none of this itself and to read type only from tokens.

### 3.2 Colour

Foundation's colour tokens: `color.background`, `color.surface`, `color.surface-alt`,
`color.text`, `color.muted`, `color.border`, `color.brand`, `color.brand-strong`,
`color.on-brand`, `color.accent`, `color.inverse`, `color.on-inverse` and `color.focus`.

- **One neutral family [Theme].** Background, surfaces, text, muted text and border come from
  one hue family, warm or cool, never mixed.
- **Two text tones, three at most [Theme, Component].** `color.text` and `color.muted`.
  Metadata is `text.small` in `color.muted`, not a paler grey. A third tone exists only as a
  token that the theme lists in its contrast pairs. Never make a tone with `opacity`: a text
  tone lightened with `opacity` is one no contrast pair checks.
- **The brand colour's jobs [Component].** `color.brand` is for the primary
  action, the selected or active state, links, check marks and eyebrows. It never washes a
  surface except as a deliberate brand tone (a `brand` hero, a Call to action panel), and never
  appears on secondary actions. `color.accent` is a second voice for small marks, chiefly where
  the brand colour would fail on `color.inverse`. Focus is `color.focus` [Theme].
- **Every colour through a token [Component].** `var(--so-color-brand)`, a token mixed with
  `transparent` for a tint (`color-mix(in srgb, var(--so-color-brand) 12%, transparent)`), or a
  `color-mix()` of token variables for a hover tone
  (`color-mix(in oklch, var(--so-color-brand) 88%, black)`). Never a hex value in a component.
- **Contrast pairs [Theme].** `contrast.ts` lists every pairing the theme sets, at rest and on
  hover, and Site styles warns the owner when one fails. A component that introduces a new
  pairing (text on a tinted pill, a badge on a card) adds it to every theme's pairs in
  the same pull request.
- **Meaning colours** are semantic, contrast-checked and always paired with text or an icon.
  Colour is never the only signal.
- **Dark bands [Component].** The `inverse` tone (`color.inverse` with `color.on-inverse`) is
  the one place a section goes bold without the brand colour. Inside it, parts that drew in
  the brand colour switch to the ground's ink, which the theme's stylesheet sets
  (`--so-surface-ink`); hairlines become `color-mix(in srgb, currentColor 14%, transparent)`.
- **Gradients** are quiet or absent: a few percent of lightness, no hue swings, no blurred blobs
  behind anything.
- **Dark palettes [Theme]** are a separate design, not an inversion, and a theme declares one
  only when every component has been reviewed in it.

### 3.3 Spacing and rhythm

Foundation's space tokens: `space.2xs` 4, `space.xs` 8, `space.sm` 12, `space.md` 16,
`space.lg` 24, `space.xl` 32, `space.2xl` 48, `space.3xl` 72 px, and `space.section`
(64 px on phones to 120 px on desktop).

- **A four-pixel grid [Theme], five values a component [Component].** Count the distinct space
  tokens and literal lengths used for padding, margin and gap inside the section, per size.
  `space.section` and `container.gutter` on the root are fixed by the theme and do not count.
  A sixth value is named and justified in the pull request.
- **Proximity is hierarchy [Component]**, at a ratio of at least 1:3. Eyebrow to title
  `space.xs`. Title to lead `space.sm` or `space.md`. Text block to action `space.lg` or
  `space.xl`. Heading group to content `space.2xl`. Label to input `space.xs`, field to field
  `space.lg`. Eyebrow, heading and lead stacked at one `space.md` is uniform stacking.
- **Every gap has one owner [Theme].** A gap is set in one place: siblings by their parent's gap,
  a one-off by the element's own top margin, sections by their own padding. Two owners stacked
  (a margin and a padding, or two paddings) is a defect.
- **A block's edge is larger than its inside [Theme].** Space inside an item is smaller than the
  space between items, and the space between a band's or footer's rows is smaller than the air at
  its edges. A box whose contents are spaced wider than its walls reads as stuffed.
- **Section padding [Theme]** is `space.section`. A component never sets its own except for a
  deliberately compact option (a logo strip, a page introduction), and never below 80 px on
  desktop for a section that stands alone. The padding is the same at top and bottom, and a section on
  another ground (a band) takes the same padding inside its edges: it is never trimmed because the
  neighbouring section has a different ground. Sections on one ground share one gap. The footer
  takes `space.section` at its top and ends on its small-print row at `space.xl`: the page's foot,
  not a section.
- **Containers [Theme].** `container.content` (1200 px in Foundation) for sections,
  `container.reading` (720 px in Foundation) for a reading column, `container.gutter` at the
  edges. Prose and lead measures follow §3.1. Every element inside a section starts
  on the same start edge.
- **Density.** Marketing controls are 44 to 48 px tall (the shared `.so-btn` is 46).

### 3.4 Shape

| Token         | Foundation | Use                                                    |
| ------------- | ---------- | ------------------------------------------------------ |
| `radius.sm`   | 6 px       | badges, tags, inputs, small media                      |
| `radius.md`   | 12 px      | panels, menus, cards, framed pictures                  |
| `radius.lg`   | 22 px      | featured surfaces and large media; Soft themes' cards  |
| `radius.pill` | 999 px     | buttons (Foundation), eyebrow pills, toggles, avatars  |

- **Nested radii share a centre [Component].** Inner radius equals outer radius minus the
  padding between them, with a 2 px floor. With tokens, write it so it holds in every theme:
  `border-radius: calc(var(--so-radius-lg) - var(--so-space-xs))`. Equal radii nested inside each
  other, or an inner radius larger than its container, fail.
- **One scale per component.** At most three radius tokens, never a literal.

### 3.5 Surfaces and depth

- **Hairlines** are one pixel: `border.default` (`color.border`) on known light grounds, or
  `color-mix(in srgb, currentColor 12–16%, transparent)` on parts that must read on every tone.
  Never two pixels, never a coloured strip down one edge of a card.
- **Order of separation [Component]:** whitespace, then a single divider, then a grid with
  hairline cell borders, and only then a bordered card. Most feature lists, FAQ lists and
  contact rows want dividers, not cards. Three identical bordered cards in a row is the single
  most recognisable placeholder pattern.
- **Elevation is rare [Component].** At most one resting elevation, on the one surface that is
  featured or floats: the recommended plan, the open menu, the dialog. Ordinary cards sit flat
  on their hairline.
- **Shadows are layered and lit from above [Theme].** The shadow tokens are each two layers
  with offsets pointing down. Featured card `shadow.md`; menu or popover `shadow.md`; dialog or
  drawer `shadow.lg` (the shared `.so-overlay`). On a dark ground black shadows vanish: use a
  ring and an inset highlight, `0 0 0 1px rgb(255 255 255 / .1), inset 0 1px 0 rgb(255 255 255 / .08)`.
  A component whose shadows disagree about the light source fails.
- **Raised fills** are one step: `color.surface` on `color.background`, or `color.surface-alt`.
  A raised fill and a hairline is the standard quiet container; a raised fill and a shadow is a
  featured object.
- **Material** (the sticky header only) is a token mixed with `transparent` under a
  `backdrop-filter: blur()`, and must stay legible where `backdrop-filter` is unsupported.

### 3.6 Motion

- Motion marks a change of state or place. Nothing moves at rest, and nothing moves because the
  page scrolled except an entrance preset an author chose.
- **[Component]** Durations: hover and focus 120 to 150 ms, press 80 ms, open 200 to 250 ms,
  close 150 to 180 ms. Never 500 ms on a hover. Easing `cubic-bezier(0.2, 0, 0, 1)` for state
  changes and `cubic-bezier(0.16, 1, 0.3, 1)` to enter, written directly in the component's
  styles. Never `linear`.
- **[Component]** The one exception to both rules is the Logo strip's Ticker layout, chosen by
  the author: a constant, `linear` drift of the row, slow enough to read every name, that moves
  only while the page runs and the logos overflow the strip, pauses on hover, on focus and from
  its own button, and is the wrapping row for reduced motion, in print and without scripts.
- **[Component]** Transition only the properties that change: `color` and `background-color`
  for a tone, `box-shadow` for an elevation. List several only when they really change
  together.
- **[Theme]** Reduced motion is handled for every component: the theme's stylesheet cuts
  transitions and animations under `prefers-reduced-motion: reduce`. A component's own movement,
  and the theme's, sits inside `prefers-reduced-motion: no-preference`.
- **Nothing moves the page when state changes [Component].** Switching a tab or a step, or
  opening an answer, must not push the content below more than the content itself requires.
  Give tab and step media a fixed aspect ratio so panels share one height whatever their copy.

### 3.7 Iconography

- Builder's icon set through `SoIcon`, drawn in `currentColor`, sized by the font size of the
  element it sits in (the shared `.so-icon` is 1.25em). Icon size matches or slightly exceeds
  its label's.
- Icons are never sat in a pastel rounded square as a card ornament. An icon earns its place by
  labelling something.
- Decorative icons have no accessible name; meaningful ones get an `aria-label`.

### 3.8 Controls

**Buttons [Theme].** A button is a link or button drawn with `SoLink` and an appearance
(`primary`, `secondary`, `light` or `text`; `plain` and `link` draw a link), styled by the
theme's `.so-btn` rules in its stylesheet: height, padding, weight, tone-change hover
(`color.brand-strong`, never an opacity fade), press, and the colours on dark and brand
grounds.

- **[Component]** One primary per action state. Secondary actions are `secondary` or `text`.
  A passage, index or passive illustration can have a clear focal point without any primary button.
- Touch targets are at least 24 px by WCAG 2.2 and 44 px wherever a coarse pointer is likely;
  links in running prose are the exception.

**Focus [Theme].** One rule for every focusable thing: a two-pixel outline in `color.focus`
(or the ground's ink on dark and brand grounds) with an offset, on `:focus-visible` only,
clearing 3:1 against everything it touches (the `focus-*` contrast pairs).

**Forms.** `contact.form` and `block.signup` style their fields in their own source. Labels
above, 6 to 8 px from the input; help and error 4 to 6 px below; input borders stronger than a
decorative hairline; the field and its button in a one-row signup are one shape on one
baseline.

**Hover [Component]** exists only where a click lands: on a link or button (`SoLink`), on an
element with a link, or on the parts of a linked card through the card's own hover. Hover on
a static card, a resting underline on a link outside prose, and rules that separate nothing are
findings.

### 3.9 Content

- **The defaults are the fixture.** A component's property defaults are what the Insert
  thumbnail shows and what a new placement starts with, so they read like a real business
  with a name, a concrete offer and specific numbers. Never "Card title", "Lorem ipsum",
  "Transform your workflow", "99.9% efficiency" or "10x output".
- **One house business per theme.** Each theme has a fictional business of its own, and its
  defaults read as that business, so its sections hang together as one site. Foundation's is a
  small interior design studio (fixed-fee consultations, site visits, six-to-ten-week
  projects); a new theme picks its own, suited to the sites it is for, and names it in its
  `pack.ts` AI guidance. Keep new defaults consistent with the facts the theme already ships so
  a reviewer can check every claim.
- **Sample vs ready-to-publish defaults.** Mark illustrative house-business copy, seeded sample
  rows and newly-added item stubs (`"Question?"`, `"Client name"`, `"Plan"`) with
  `"sampleDefault": true` in `component.json`, so Builder's sample-content audit can flag copy
  an author has not replaced yet. Leave generic UI labels and domain-neutral headings
  (`"Search this site"`, `"Send us a message"`, `"Latest articles"`, `"Monthly"`, standard form
  field labels) unmarked: a real site should be able to publish them without a warning.
- **Other kinds of site.** The component's `examples` and the theme's assistant examples
  (`ai-examples.ts`) carry other businesses: a trade, a garden service, a clinic, a charity.
  Every section is reviewed with at least one of them. If the layout only looks right with the
  house business's copy, that is a finding.
- **No fabricated proof.** Keep invented testimonials, ratings, customer counts, client logos, press
  quotes and scarcity out of defaults, examples and kits. Demonstrate work with a real process,
  an example deliverable or a useful detail. A field for provenance should accept the owner's own material.
- **Stress cases.** Every section has fixtures (its folder's `fixtures.json`) for
  long copy, one item, the list's maximum, a missing image and right-to-left text. Stress
  fixtures can be blunt; the defaults cannot.
- **Imagery.** Give the picture a job and decide what can be cropped before producing it. Keep titles
  and calls to action live. Try an ordinary replacement and an empty import. A meaningful alternative
  may be initials, a useful text arrangement or the complete removal of an optional panel.
  See [the image guide](IMAGES.md) and [Pavilion's two imports](research/README.md#the-same-site-without-pictures).

### 3.10 Where styles live

In order of preference:

1. **Tokens [Theme].** Anything that should change with the theme or with Site styles.
2. **The component's scoped styles [Component]**, each rule one class of the component's own
   with its context in `:where()` (`docs/SVELTE.md`, "Styles"): media queries for the sizes,
   container queries for a block in unknown columns, and states as pseudo-classes
   (`.faq__summary:where(:hover)`). Hover rules go inside `@media (hover: hover)`, so a tap
   never leaves one stuck. Anything CSS can say (subgrid, `mask`, `lh` units, `:dir(rtl)`) is
   written here directly.
3. **Variant classes [Component]** for the alternatives an author picks (tone, layout): a
   `<block>--<axis>-<option>` modifier on the root for each option of an axis the manifest
   declares. Each option is part of the contract.
4. **Parts [Component].** What a placement may restyle, and with which controls, declared in
   the manifest and hooked with `so_o`. A part is contract: adding or removing one changes
   the component's contract, and every theme in its switch family with it.
5. **The theme's stylesheet [Theme]** (`base.css.ts`) for primitives every component shares:
   buttons, links, rich text, focus, dialogs, carousels, filters, print, reduced motion, and the
   right-to-left and CJK resets. A rule for one component belongs in that component, never in
   the theme's stylesheet keyed on its class names.

Never: a hex colour or a literal type size in a component; a rule heavier than one class, or
`:global` where the component's own class would do; a workaround for something the editor
cannot do yet (`docs/PLAYBOOK.md`, "When the editor can't do something").

---

## 4. Composition

### The strong move

Every component has one [Component]. Before writing markup, the build names it in a sentence,
and the review checks that a viewer would name the same thing. The move is structural, from
this list or a better one:

| Device                                                                                      | Where it fits                                   |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Editorial split: short title at the start, explanatory paragraph beside it, at 3:2 or 2:1  | section introductions, feature stories          |
| Oversized numeral or price as the anchor                                                    | stats, pricing                                  |
| Asymmetric grid: one cell at 2/3 and one at 1/3, with a real picture in the large cell      | features, bento, overviews                      |
| Dark band on a light page (the `inverse` tone)                                              | call to action, signup, featured plan, footer   |
| Framed picture with hairline chrome                                                         | feature sections, tabs, product tours           |
| Dense hairline list with a strong first column                                              | FAQ, contact details, timetables, comparisons   |
| Numbered steps with a rule running through them                                             | how it works, processes                         |
| Offset media crossing a column boundary                                                     | editorial features, testimonials, team          |
| One wide control row treated as a single object                                             | search, signup                                  |
| Heading in a start rail beside a wide column                                                | FAQ, long lists, text sections                  |

A section that is "a heading, a paragraph and a card" has not made a move. A section with a
bento grid, a gradient, a marquee and a badge has made four and reads as noise.

### Made for this theme

A theme's main sections (heroes, features, showcases, calls to action, the sections that carry
its character) are composed for that theme [Component]. A section that keeps another independent
theme's composition (its layout, hierarchy and rhythm) and only swaps the materials (faces,
colours, radii, pictures) is a composition finding, however well it is made: a site owner
comparing two themes should not find the same page in a new coat. Copying a component from
another theme is allowed (AGENTS.md); shipping it unchanged in composition is not. Themes in one
switch family are the exception: `foundation-alt` adopts Foundation's components as they are,
because switching between them in place is the point.

Conventional primitives are the exception. A contact form, a footer, a FAQ list, a search field
and small blocks (a button group, a badge, a quote) may stay conventional and close to another
theme's, because a visitor should recognise them at once; they are judged on clarity,
alignment, spacing and states, not on novelty.

### Alignment

- Start-aligned by default. Centring is for a single short column: a hero with two lines, a
  call to action band, a confirmation. Never centre a three-line paragraph, a feature list, a
  form or a checklist.
- Every element in a section shares one start edge. Titles, paragraphs, fields and buttons
  start at the same x. Nothing is indented inside a sub-box to look nested.
- Optical, not mathematical: icons sit optically centred in their controls, a play glyph shifts
  towards the end.
- **Marks centre on the first line**, not on the text block: a check or icon beside text that
  may wrap sits in a box one line tall (`height: 1lh`), so it stays level with the first line.
- **Rows that compare line up across columns.** Cards or plans in one row share their internal
  rows (`grid-template-rows: subgrid`) so prices, lists and actions sit on the same lines
  whatever the copy length.

### Responsive behaviour

Builder's sizes are phone (below 768 px), tablet (768 to 1023 px) and desktop (1024 px and
up), and a component's media queries use those breakpoints. A block that lives in unknown
columns uses container queries instead, at below 480 px, 480 to 720 px and above 720 px.

- Reflow, don't scale. Three columns at 1280 px become two at 768 px and one at 360 px, and the
  spacing steps down with them. A layout that keeps desktop margins with tiny type at 360 px,
  or lets a grid squash, is capped at 6.
- At 360 px: no horizontal overflow with any content, buttons span the width when their labels
  are long, touch targets clear 44 px, the strong move survives in some form.
- At 1280 px: the median full line of every paragraph of three lines or more inside its role's
  limits (§7), no line past 100 characters, no control stretched to a width it does not need, the composition uses the width
  rather than centring a phone layout in it.

### Family notes

**Pricing:** a hairline grid or well-spaced cards with the recommended plan lifted by a dark
surface or the single elevation, prices set large in tabular numerals, the billing switch a
segmented control. **Features:** an asymmetric grid with a real picture in the large cell, or a
split with dividers, never three icon cards. **Signup and call to action bands:** a dark band or
a strong split, one control row as a single object, microcopy that says what happens next.
**Header:** a bar that stays quiet, one primary action, compact dropdowns with the popover
elevation (never a full-width sheet), and a phone menu that is opaque, because navigation text
over a blurred page fails contrast. **FAQ:** a hairline list with the question spanning the row
and a single glyph at the end. **Stats:** numerals at 48 px and above, labels small and muted
below. **Logos:** monochrome marks at one optical size, a static wrap; the Ticker layout an author chooses is the one
looping motion (section 3.6). **Team:** one aspect
ratio, names flush below. **Footer:** columns hung from a strong top rule, one small-print row.
**Testimonials:** structured for real provenance, quotes set large, never stars. **Forms:**
labels above, one column unless fields are genuinely paired, one primary action.

---

## 5. Judged inside each theme

A site can place a component from any installed theme. Each component has to sit well among another theme's
sections.

**Shared by every theme.** The theme contract (core tokens and core classes), and the craft in
§3 and §4: hierarchy, one strong move, proximity, bounded measure, one elevation, hover only
where a click lands.

**Shared within a switch family.** The component contracts. Themes with the same `switchFamily`
implement the same IDs, properties, parts, slots and variant options, so a site owner who
switches between them keeps every placement; Foundation and its development fixture are one
family (`tests/themes.test.ts`).

**A theme's own.** Its components' designs and contracts, its mood, its house business, and its
faces, colours, radii, shadows and movement. A component never names a theme's identity (no
"Fraunces" in a component, no hex colour), so it reads on another theme's site.

**What that means for a review.** Capture the source component on its own site, its switch family
and, for a full review, every published host. Test the reverse when changing a host's foundations.
If the same role fails across unrelated components, check the host token, surface or class first.
If only this structure loses balance in a different face, correct its own layout. A single misplaced
crop may belong to the kit. [Trace it before changing a default](CREATION.md#read-failures-back-to-their-source).

### Judging pages and site kits

1. **Start at gallery size.** Describe what this business offers from the opening, including the real
   name and navigation. Cover its photo. If the offer vanishes, find the fact that belongs in live text.
   [Cruet](research/places.md#cruet) gives food the stage while keeping the next visit practical.
2. **Read the joins.** Look at the bottom of the first screen and the top of the next. Two beautiful
   section captures can produce two competing headings, a double gap or an unbroken wall of callouts.
   Identify a change of pace between the opening, comparison, detail and end. Review the footer from
   a deep link as well as from Home.
3. **Test the relationship that matters.** Keep the right price with its item, time with its speaker,
   heading with its image and action with its consequence. Check at 360, 768 and 1280, then resize
   between them. Try a longer label, another language and an empty list.
4. **Leave the prepared path.** Land directly on an entry. Move to its archive, filter, choose another
   entry and go back. Inspect the unavailable service or missing image state. Try the same route with
   an ordinary owner's materials. [Barrow](research/products.md#barrow) has to remain useful even
   when no store is connected.

---

## 6. Anti-patterns: the placeholder look

Each of these is a finding in the review, and several together cap the score at 5.

1. **The surface card.** `color.surface`, `border.default` and `radius.lg` around a heading, a
   paragraph and a button, with nothing else chosen.
2. **The rule of three.** Three identical bordered cards in a row, each with an icon in a
   pastel rounded square, a two-line title and three lines of filler.
3. **Centred everything.** Paragraphs, lists, forms and checklists all centred.
4. **Uniform stacking.** Every gap the same token, so nothing groups with anything.
5. **Equal weight.** Bold title, semibold subtitle, bold button, bold badge. No hierarchy.
6. **Card in card in card.** A framed section holding framed cards holding framed rows.
7. **The floating badge.** A pill saying "Introducing…" centred above a centred hero.
8. **Gradient blobs.** Blurred saturated circles behind content, or a violet-to-cyan wash.
9. **Rainbow actions.** A green button, a purple badge and a blue link in one section.
10. **The single shadow.** The same shadow on every card, or a coloured glow.
11. **The accent strip.** A thick coloured border down the start of a card.
12. **Reverse nesting.** An inner element with a larger radius than its container.
13. **Unbounded measure.** Paragraphs running 120 characters across a wide container.
14. **Copy vacuum.** "Transform your workflow", "99.9% efficiency", "Card title", "John Doe".
15. **Fake proof.** Stars, invented testimonials, real companies' logos, counts or "only 3 left".
16. **Scaled, not reflowed.** A desktop layout squashed into 360 px.
17. **Placeholder imagery.** Stock photos, clay figures, grey boxes with a mountain icon.
18. **Decoration without a click.** Hover on static cards, underlines on navigation labels,
    rules between things already separated by space.
19. **Opacity hover.** A filled button that fades on hover instead of changing tone.
20. **Icons as ornaments.** Icons that label nothing, sat in boxes to fill a card.
21. **A theme in the component.** A hex colour, a literal font size or literal tracking that
    makes the component right in one theme and wrong in the others.

---

## 7. Measuring it: the review rubric

This section is written to be pasted into the design review's brief. The reviewer is
adversarial, sees real pixels at 360, 768 and 1280 px in the component's theme (and every other
theme of its switch family), and commits to a number.

### Dimensions

For a local component score give each of the eight dimensions 0 to 10. Average them equally and
apply the calibration rules below. When the global workflow supplies an overall score, keep it as
reported. Do not recompute it using this mean.

| #   | Dimension                  | The question                                                                                                                                         |
| --- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hierarchy and focus        | Blur the capture. Is exactly one thing dominant, and is it the right thing? Is there one primary where the state calls for action?                           |
| 2   | Composition and the move   | Can you name the one structural move in a sentence? Does it survive at 360 px, and with another theme's tokens? Does the layout use the width at 1280 px? Is it this theme's own (§4)? |
| 3   | Typography                 | Is every element's type from a text style, with weight contrast, tracking that tightens with size, bounded measure, balanced headings, tabular numerals? |
| 4   | Spacing and rhythm         | Five or fewer space values? Do gaps group by proximity at 1:3 or better? Does everything share one start edge?                                      |
| 5   | Colour, surfaces and depth | Every colour a token, two text tones, the brand colour only where §3.2 allows, hairlines not shadows, at most one elevation, lit from above?        |
| 6   | Detail and states          | Nested radii concentric, optical alignment, focus fits the shape, hover only where a click lands, every state designed, nothing jumps?             |
| 7   | Responsiveness             | Reflowed, not scaled. No overflow at 360 px. Buttons full width when labels are long. Touch targets clear 44 px.                                   |
| 8   | Content and honesty        | Defaults read like a real business, no fabricated proof, no copy vacuum, imagery per §3.9, the defaults are the best state?                         |

Accessibility and the contracts are **gates, not dimensions**. A contrast failure, a missing
name, a broken keyboard path, a component that relies on something outside the theme contract,
or a contract that differs between themes of one switch family is a finding the round does not
close without, and it does not trade against a beautiful composition. Contracts that differ
between independent themes are not a finding: each theme owns its own.

### Score bands

| Score | Meaning                                                                                                                                         |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–3   | Broken: hierarchy absent, contrast failing, spacing random, overflow at 360 px.                                                                 |
| 4–5   | Placeholder: works, but carries the §6 tells. Unopinionated. Could be any page builder's section.                                              |
| 6–7   | Competent: tokens respected, contrast fine, reflows cleanly, no technical flaw. No compositional idea, no typographic refinement, no optical adjustment. |
| 8–9   | Crafted: a clear strong move, refined type and rhythm, dialled-in details, reads well at every width and in every theme it is scored in. One or two nits remain. |
| 10    | A senior designer at Linear, Stripe or Apple could not name a change worth making. Every value chosen, zero visual noise.                       |

### Calibration rules

The reviewer applies these before writing the number.

1. **Correct is a 6.** No technical flaw, no accessibility flaw and no compositional idea
   scores at most 6.
2. **Conventional is not generic.** A familiar structure is the brief (§1), and fitting an
   unrelated business without friction is a strength. What caps at 6 is an _unrefined_
   default. Never recommend a less conventional structure to lift a score; recommend the
   craft that is missing (§2 House taste). When a main section repeats an independent theme's
   composition with new materials (§4, "Made for this theme"), recommend a change to its
   layout, hierarchy or rhythm within the same familiar pattern.
3. **Copy vacuum caps at 5.** Placeholder headlines, meaningless metrics or lorem ipsum in the
   defaults or examples cap the score at 5, regardless of the layout.
4. **Scaled, not reflowed, caps at 6.**
5. **Three §6 tells cap at 5**, counted in the defaults in any one theme.
6. **The weakest theme sets the score.** A component is captured in its own theme and the
   other themes of its switch family; one that is an 8 in one of them and a 5 in another scores 5, and the review says which theme dragged it down and whether the fix is
   the component's or the theme's.
7. **Sibling consistency is not a virtue.** Matching the other components earns nothing.
   Matching this document does.
8. **The one-change test for a 10.** Before awarding 10, the reviewer must try to name one
   change to a token choice, a border alpha, a size, a space value, a weight, a radius or the
   focal point that would improve it. If one can be named, the score is 9.
9. **Deltas must be earned by pixels.** A round that changed the component but not the
   rendered result does not move the score.

### Measurable checks

Each of these can be done to a capture or the component's source, so a claim can be checked
rather than believed. The builder runs them before the review, so the reviewer does not spend a
round rediscovering them. `npm run lint:design` reads the ones a component's source can answer
(spacing entropy, weight count, the literal scan, the shadow audit, the primaries written in the
source, and the hover and motion rules of §3.6 and §3.10). The author records each deliberate
exception in the component's styles with its reason, where the lint and the next review read it.
The rest, the primary count per state included, are read from the captures. `npm run capture`
writes `measurements.json` beside the captures: read it before claiming overflow, small targets
or a height change from a screenshot.

- **Squint test.** Blur the 1280 px default capture by 8 px. One element must remain dominant.
- **Primary count.** Inspect visible actions together per state, including buttons. Expect one
  primary in a decision and none in a passive section. Check the neighbours for competing actions.
- **Spacing entropy.** List every space token and literal length in padding, margin and gap
  inside the root. More than five distinct values, or a literal off the 4 px grid, is a finding.
- **Weight count.** The weights of the text tokens used, plus any literal `font-weight`. More
  than three, or adjacent weights paired, is a finding.
- **Literal scan.** Any hex colour, literal font size or literal `letter-spacing` in the
  component's styles is a finding (§6.21).
- **Measure.** Read each paragraph's lines in `measurements.json` (`paragraphs`: every
  paragraph of three lines or more, with its role, `lineChars`, `medianFullLine`, `longestLine`
  and width) rather than counting by eye, and judge its median full line by its role. At
  1280 px prose fails below 60 or above 95 characters (51 of the 59 prose sites #102 measured
  pass), a lead below 40 or above 80, section copy below 35 or above 70, card text below 20 or
  above 55. At 390 px any role fails below 30 or above 55. At 1280 px any line over 100 fails,
  whatever the role and however short the paragraph: `longestLine` for those recorded, the
  screen for paragraphs of one or two lines, which have no median and are not recorded.
- **Radius nesting.** For every element inside a rounded container, inner ≤ outer − padding.
- **Shadow audit.** Every shadow is a shadow token, or a literal with two or more layers whose
  offsets all point down.
- **Edge lines.** Draw a vertical line at the section's start content edge. Title, paragraph,
  field and button must all touch it.
- **Contrast.** Text under 18 px at 4.5:1, larger text and control boundaries at 3:1, focus at
  3:1 against everything adjacent, in every theme and tone; every pairing is in `contrast.ts`.
- **State completeness.** Rest, hover, focus and pressed on every link; every tab, step and
  disclosure open; every tone and layout option; long copy, one item, the maximum, a missing
  image, right-to-left.
- **Stability.** Measure the section's height before and after each state change. A change
  larger than the revealed content is a finding.
- **Copy scan.** Read the defaults and examples for the §6 phrases, stars, counts and invented
  testimonials.
- **Thumbnail check.** The Insert thumbnail (photographed at 1280 px by `npm run build`) shows
  the strong move in every option.
- **Overflow and targets.** Expect no document overflow at 360 px. Investigate every rectangle under
  44 px. Test the live label, corners and adjacent controls before concluding the hit area is small.
  Preserve evidence for a [verified exception](research/services.md#purlin).
- **Other business.** Render one of the component's examples from outside the house business.
  If the layout only works with the house business's copy, that is a composition finding.

### What the reviewer is told

Include the task, the component's strongest idea, what must survive, actual design decisions and
house taste. Bring the §6 failure modes, §7 criteria and calibration, the same cases on the relevant
hosts and one page showing the neighbours. Use existing work to teach a technique. It sets no ceiling.
Ask for the most consequential finding, the evidence, the likely owning layer and a change whose
effect can be seen. Apply the one-change test before awarding 10.

Follow [the specialist brief](../.agents/skills/theme-design/references/review-brief.md) for a global
review. Record which revision was scored and which was finally verified. Check the last changes with
fresh captures. A final unscored comparison can demonstrate a fix but cannot earn a new score.

---

## 8. A worked example

Foundation's `faq.list` as it shipped at 0.1.0, against this document, is a 6:

- Hierarchy: the heading dominates, and the plus glyphs give each row a clear end. Fine.
- Composition: no move beyond a list. The section is a 720 px reading column centred in the
  page, so at 1280 px the questions float in the middle of a wide band.
- Typography: questions at `text.h3` with a literal weight of 550 beside the token's 600; the
  answers, section copy, bounded at `68ch`, about 88 characters a line.
- Spacing: eyebrow, heading and lead all sit `space.md` apart, so the eyebrow does not belong to
  the heading any more than the lead does.
- Surfaces: hairline dividers between rows, the right separation. Good.
- Detail: on the dark tone the answers are lightened with opacity, which no contrast pair
  checks.
- Content: real questions a studio is asked, with specific answers. Good.

What an 8 or 9 looks like under the same contract: from 1024 px, the heading group in a start
rail and the questions in the wide column beside it, hung from one hairline; the eyebrow
`space.xs` above the heading; questions at the token's weight; answers at about 60 characters;
the open state growing only by the answer's own height; the dark tone using a muted ink token;
at 360 px the rail stacking above the list with every question's tap target at 44 px or more.
Same properties, same parts, same tokens. Different taste.
