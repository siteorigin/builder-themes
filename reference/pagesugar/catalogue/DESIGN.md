# PageSugar component design language

This is the standard every catalogue component is built to and scored against. It answers
three questions: what we are doing here, what a PageSugar component should look like, and how
that fits the PageSugar brand. The last two sections turn it into a rubric the design review
can measure.

It is read in three places:

- **Before a component is built.** `/work-component` reads it before scaffolding and holds the
  build to it. The build gets a component to _good_; it does not have to get it to excellent.
- **During the design review.** `/design-review` receives this document as the standard. Its
  brief is written from §7, its reviewer scores against §7, and its consistency survey compares
  the component to this document, never merely to whatever components happen to be published.
  The review is where a component goes from good to excellent, with Codex doing the heavy
  lifting.
- **When two rules collide.** This document outranks sibling precedent. If the four components
  published before it disagree with a rule here, the rule wins and the siblings are the ones
  that get refined.

The export contract in `content/docs/component-contract.md` and the process in
`catalogue/AUTHORING.md` still apply. This document is about what the component looks like,
not how it is packaged.

---

## 1. What we are doing here

PageSugar's promise, from its own hero, is: **"Your agent builds fast. Now give it good
taste."** A coding agent can produce a working pricing grid in a minute. What it cannot do on
its own is make that pricing grid look like a designer made it. PageSugar exists to supply the
taste. Every component in the catalogue is a piece of that promise, and a component that looks
like the agent could have produced it unaided is a broken promise.

Three things follow from that.

**The component is the product.** People and agents do not use PageSugar for the website. They
copy the source of one component into their own project and ship it. The site, the MCP server
and the docs are delivery. If the component is bland, nothing else matters.

**The thumbnail is the pitch.** An agent choosing between components sees a 1100 px capture of
the default fixture. A developer browsing sees the same thumbnail in a grid. That single image
has to make the case that this component was designed with care. The default fixture is
therefore the component's best state, not its simplest.

**Source-first raises the bar rather than lowering it.** Because a consumer will read and edit
the source, the design has to be legible in the code as well as on screen: a small number of
deliberate spacing values, one radius scale, tokens with names that say what they do. A
component that looks good only because of a lucky pile of utilities will be broken by the
first edit.

**A starting point for most kinds of site.** An agent building a clinic's booking page, a
restaurant, a charity, a course or a SaaS landing page should be able to reach for the same
pricing grid or FAQ and end up with something that looks designed _for that site_. So the
component takes its character from craft, not from a narrow look that only suits one kind of
product: a conventional structure the consumer recognises, refined until it is clearly better
than what the agent would write unaided, with every colour, surface and piece of copy
replaceable through props and tokens. The test is the one the owner applies at a glance: "that
looks nice, and I can make it mine." A component that only works for developer tools, or that
has to be restructured before it suits another kind of site, has missed the brief.

The bar, in one sentence: **a senior product designer at a company known for craft would look
at the component and not find a change worth making.** That is the definition of a 10 in §7,
and it is what every run is aiming at. Merely correct is a 6.

### What "placeholder" means here

The failure mode this document exists to stop has a recognisable shape. A neutral card with a
one-pixel ring. A heading, a paragraph, a control. Everything centred, everything the same
weight, every gap the same size. Nothing wrong, nothing chosen. It looks like the scaffold's
first render with the copy filled in, because that is what it is. §6 lists the tells in full.
The newsletter signup at version 1.1.0 is the reference example of it: functionally complete,
accessible, and indistinguishable from a template.

### Where the design happens

The build produces a component that meets the contract, uses this document's foundations and
has a compositional idea. The design review then runs rounds of capture, adversarial review
against §7, fix and re-score until the score stops moving. That loop is where the magic is
expected to happen, and it is run with Codex at maximum effort. Nobody should expect a
first-pass build to be excellent, and nobody should let a review end while it is merely fine.

---

## 2. The aesthetic

### Quiet foundations, expressive moments

The position is centre-left on the axis from restrained to expressive, and mid-way on the axis
from flat to layered. The foundations are quiet: one neutral ramp, hairline boundaries, a
disciplined type scale, generous space. On top of that, each component makes **one strong,
structural move**: an oversized numeral, an editorial split, an asymmetric grid, a dark band, a
framed product surface, a dense hairline list. Personality comes from layout, typography and
rhythm, not from colour, because a component's colour belongs to whoever copies it.

This is not 2020 flat minimalism and it is not effects everywhere. Google's Material 3
Expressive research is the reason to believe the middle position: deliberate use of scale,
shape, containment and motion makes the important thing easier to find, provided the
interaction model stays familiar. Apple's material direction is the reason to allow depth,
translucency and layered surfaces where a surface genuinely floats. Neither is a template to
copy. They are the two ends we sit between.

### Principles

1. **Hierarchy first.** Every state of every component has one thing the eye lands on first,
   and it is the thing that matters most. If two elements compete, one of them is wrong.
2. **One strong move.** Each component has a single compositional idea you can name in a
   sentence. A section without one is a placeholder. A section with three is noise.
3. **Structure over chroma.** The move is made with layout, scale, weight and rhythm. Colour
   is reserved for the consumer's accent and for meaning (success, error, selected).
4. **Whitespace is material.** Space is the first tool for grouping and separation. Borders,
   dividers and cards come after it, and cards come last.
5. **Hairlines over shadows.** Boundaries are one-pixel alpha hairlines. Elevation is rare and
   layered, and appears only on the one surface in a component that genuinely floats or is
   featured.
6. **Type carries the personality.** Weight contrast, tight display tracking, a real scale and
   a bounded measure do more for a section than any decoration.
7. **Details are the design.** Nested radii that share a centre, optical alignment, tabular
   numerals, a pressed state, a focus ring that fits the shape. Thorough down to the last
   detail, in Rams' phrase.
8. **Honest content.** Fixtures read like a real product. No fabricated proof, no hype, no
   lorem ipsum, no "John Doe".
9. **Brand-neutral, never bland.** The neutral ramp and one accent are a contract with the
   consumer. Within it, the component is unmistakably designed.

### Moods

Most components sit in the default mood. A component may lean into one of the others when its
category calls for it; it never mixes them.

| Mood                    | Character                                                                                     | Used for                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Precision** (default) | restrained, typographic, hairlines, one featured elevation, 6 to 12 px radii                  | app UI, forms, tables, settings, navigation, most sections        |
| **Editorial**           | large display type, asymmetric split introductions, fewer containers, generous vertical space | marketing heroes, feature stories, stats, pricing, CTA bands      |
| **Soft**                | larger radii (16 to 24 px), roomier padding, gentle layered shadow on the featured surface    | consumer-facing sections, hospitality, courses, community, donate |
| **Material**            | translucent floating surface with blur and a luminous hairline                                | floating navigation, command surfaces, media controls, only there |

"Glass" as a blanket treatment and full neumorphism are not moods. Low-contrast shadows may
never be the only thing marking a boundary or a state.

### House taste

These come from the owner watching design reviews live, and they outrank a reviewer's score.
Each one was learned by shipping the opposite and having it rejected.

- **Nice, generic, customisable.** Conventional structures, polished by craft. When a reviewer
  asks for a more distinctive _structure_ (a full-width sheet instead of a dropdown, an
  unusual grid), decline and improve type, spacing, states and copy instead. The full-width
  header sheet that scored higher was "ugly … I'm not using that".
- **Keep presence.** Removing an element to raise a score reads as losing personality. Fix what
  is wrong with the eyebrow, badge or mark; do not delete it.
- **Open with air.** Do not tighten vertical space because a reviewer priced it. Heroes and
  section introductions keep their padding.
- **Quiet over heavy.** Faint layered shadows, soft selected edges and three calm text tones
  over outlines, thick rules and borders on everything. Each new horizontal line is a cost:
  no resting underlines outside prose, no rules between things space already separates.
- **Hover only where a click lands**, keyed off the anchor or `:has(a:hover)`, and proved
  with a real hover-and-click test, not by reading the CSS.
- **Rows, not grey blocks.** A collection or settings group reads better as one bordered panel
  of aligned rows than as a grid of grey cards.
- **No stranded column.** A narrow column alone on the left of a wide frame reads as broken.
  Use a rail (a title, metadata or description column) beside a wide column instead.
- **Rows of values stay left-aligned** and near-equal in length; every item in an icon row
  carries a mark (including a trailing "N more").
- **Voice: a wink, not a comedy.** Plain and specific, allowed one light turn; headlines that
  are two parts with a turn beat flat statements.
- **The owner's words beat the reviewer's lists.** If a reviewer's "must not change" item
  contradicts something the owner said, the owner wins; record the override in the source
  so the next review does not file it as drift.

---

## 3. Foundations

The numbers below are the defaults. A component departs from them only for a reason it can
state, and the design review will ask for it.

### 3.1 Typography

Components inherit the consumer's `font-sans` and `font-mono`. They never import a font. The
catalogue preview renders them in Inter with optical sizing on, which is what the thumbnails
show, so design for a neo-grotesque with a real display cut.

**Scale.** Two scales, one per context. Marketing sections use the left column; app UI uses
the right.

| Role             | Sections             | App UI           | Leading     | Tracking  |
| ---------------- | -------------------- | ---------------- | ----------- | --------- |
| Display          | 48 to 72 px          | not used         | 1.05 – 1.10 | −0.03 em  |
| Section title    | 30 to 36 px          | 24 px            | 1.15 – 1.20 | −0.02 em  |
| Card / row title | 18 to 20 px          | 16 px            | 1.3         | −0.015 em |
| Lead             | 18 px                | 16 px            | 1.5         | −0.01 em  |
| Body             | 16 px                | 14 px            | 1.5 – 1.6   | −0.01 / 0 |
| Caption / meta   | 12 to 13 px          | 12 px            | 1.35        | 0         |
| Eyebrow          | 12 px, 500–600, caps | 11 px, 500, caps | 1           | +0.06 em  |

- **Weights.** Skip adjacent weights. Body 400, interactive labels 500, titles 600. Never pair
  400 body with 500 titles, never put 700 next to 600, and never use more than three weights in
  one component. Display type at 48 px and above may use 600 or 500, not 700.
- **Tracking tightens as size grows.** For Inter, −0.022 em at 48 px and above, −0.02 em at
  24 to 36 px, −0.011 em at 16 px, 0 at 12 px, positive on uppercase eyebrows. Tailwind's
  `tracking-tight` is right for section titles and `tracking-tighter` is too much below 60 px.
- **Measure.** Body paragraphs sit inside 45 to 70 characters: `max-w-xl` for an 18 to 20 px
  lead, about `30em` for 14 to 16 px text. `max-w-prose` is not a 65-character measure: `ch` is
  the width of the "0", so `65ch` holds about 84 average Inter characters. Count rendered lines,
  not class names. Section descriptions cap at `max-w-2xl`. A paragraph that runs the full width of a 1280 px
  container fails the review.
- **Wrap.** `text-balance` on headings and eyebrows, `text-pretty` on paragraphs. Long single
  words break with `break-words`.
- **Numbers.** `tabular-nums` on anything numeric that sits in a column, changes, or is compared:
  prices, stats, times, counts.
- **Eyebrows** are small, uppercase, tracked and muted, or a hairline pill. They introduce a
  section title from directly above it, 6 to 8 px away, and are never a floating badge over a
  centred hero.
- **Other scripts.** Tracking is tuned for Latin. Arabic and Hebrew join or shape letters, so
  every negative or positive letter-spacing resets to `0` under `:dir(rtl)`, and uppercase
  eyebrows lose their caps treatment there (no case). CJK text has no spaces: headings that
  rely on `text-balance` or word-by-word effects need `word-break: keep-all` or
  `line-break: strict` and a check that lines do not break mid-word. Japanese breaks cleanly at
  phrase boundaries with `word-break: auto-phrase` (Chromium 119 and later), which belongs on
  paragraphs and notes as well as headings; `keep-all` suits Korean, which spaces its words. Every component with
  text ships an `rtl` fixture; type-heavy components (headings, reveals, quotes) also ship a
  CJK one. Six of our first seven components spent a review round on this; do it before review.

### 3.2 Colour

- **One neutral ramp.** Zinc, from 50 to 950. Never mix zinc with slate, gray, neutral or stone
  inside one component.
- **Three text tones, no more.** Primary `zinc-900` or `zinc-950`. Secondary `zinc-600`.
  Tertiary `zinc-500`, used only for metadata and placeholders, and only where it still clears
  4.5:1. `zinc-400` is not a text colour on white.
- **One accent, through tokens.** Every colour the consumer might want to change goes through a
  public variable with a private fallback (`--_accent: var(--<slug>-accent, #18181b)`), and
  the neutral default is near-black, so the fallback render is monochrome. The accent appears
  on the primary action, the selected or active state, the focus ring and status marks. It
  never washes a surface, never tints a whole card, and never appears on secondary actions.
- **The standard token set.** Every component exposes at least `accent`, `on-accent`, `ink`,
  `muted` and `hairline` (as `--<slug>-accent` and so on, with the slug's trailing number
  dropped), plus `surface` whenever it paints its own background. Those five are what lets
  one component sit on a white SaaS page, a cream bakery page or a dark band without editing
  a class, so the customisation guide includes one worked retone for a dark or tinted page.
  The scaffold emits them; do not rename them per component. An inline text primitive
  (a heading, a price) that paints no accent fill and no boundary drops `on-accent` and
  `hairline` rather than declaring variables that change nothing, and says so in its PR.
- **Meaning colours** (success, error, warning) are semantic, contrast-checked, and always
  paired with text or an icon. Colour is never the only signal.
- **Dark surfaces inside a light component** (a dark pricing tier, a dark CTA band) use
  `zinc-950` or `zinc-900` with `zinc-50` text and `white/10` hairlines. They are the one place
  a component may go bold without the consumer's accent.
- **Gradients** are quiet or absent: a stop difference of at most a few percent in lightness,
  no hue swings, no blurred blobs behind anything. A soft top-to-bottom luminance gradient on a
  dark surface is fine. A purple-to-cyan mesh is not.
- **Dark mode** is declared in `styling.modes` only when it is implemented and tested across
  every fixture and palette. It is a separate design, not an inversion: canvas `zinc-950`,
  raised surfaces `zinc-900`, hairlines `white/10`, body text stepped up to `zinc-300` or
  `zinc-400`, imagery slightly dimmed, an inset top highlight on raised surfaces.

### 3.3 Spacing and rhythm

- **A four-pixel grid**, and within a component no more than five distinct spacing values.
  Count them in the review; spatial entropy is the fastest tell of an unconsidered layout.
- **Proximity is hierarchy.** Related things sit close, unrelated things sit far, at a ratio
  of at least 1:3. Eyebrow to title 6 to 8 px. Title to description 12 to 16 px. Text block to
  action 24 to 32 px. Text block to the next group 48 to 64 px. Label to input 6 to 8 px, field
  to field 20 to 24 px.
- **Section padding** for marketing sections is 64 px on phones and 96 to 128 px on desktop
  (`py-16 sm:py-24 lg:py-32`). Never below 80 px on desktop for a section that stands alone.
  App panels use 16 to 24 px.
- **What the five-value budget counts.** Section padding and page gutters (the root's `py-*`
  and `px-*` and their breakpoint steps) are fixed by this document and do not count. Count
  everything inside the section, per breakpoint. A component that needs a sixth value names
  it and says why in its PR. `npm run catalogue:lint` does the count.
- **Containers.** Marketing sections constrain to 1152 or 1280 px (`max-w-6xl`, `max-w-7xl`)
  with a 16 px gutter on phones and 24 to 32 px above. App layouts constrain to 1024 px or fill
  their parent. Every element inside a section starts on the same left edge.
- **Density.** App controls are 32 to 36 px tall; marketing controls are 40 to 48 px. Do not
  put marketing-sized buttons in a settings panel or app-sized inputs in a hero.

### 3.4 Shape

| Token     | Value       | Use                                           |
| --------- | ----------- | --------------------------------------------- |
| `sm`      | 4 to 6 px   | badges, tags, checkboxes, table chips         |
| `control` | 6 to 8 px   | buttons, inputs, selects                      |
| `panel`   | 12 px       | popovers, menus, nested containers, app cards |
| `card`    | 16 px       | section cards, dialogs, featured surfaces     |
| `soft`    | 20 to 24 px | Soft mood containers only                     |
| `pill`    | 9999 px     | eyebrow pills, toggles, avatars               |

- **Nested radii share a centre.** Inner radius equals outer radius minus the padding between
  them, with a 2 px floor. A 16 px card with 8 px padding holds 8 px controls. Equal radii
  nested inside each other, or an inner radius larger than its container, fail the review.
- **One scale per component.** A component uses at most three radii from the table, and never
  an arbitrary value.

### 3.5 Surfaces and depth

- **Hairlines** are one pixel of alpha black on light (`black/8` to `black/12`, or `zinc-200`
  when the surface is known to be white) and alpha white on dark (`white/8` to `white/12`).
  Never two pixels, never a coloured strip along one edge of a card.
- **Order of separation:** whitespace, then a single hairline divider, then a grid with
  hairline cell borders, and only then a bordered card. Most feature lists, FAQ lists and
  settings rows want dividers, not cards. Three identical bordered cards in a row is the single
  most recognisable placeholder pattern.
- **Elevation is rare.** A component has at most one resting elevation, on the one surface that
  is featured or genuinely floats: the recommended tier, the open menu, the dialog. Ordinary
  cards sit flat on their hairline.
- **Shadows are layered**, never a single Tailwind `shadow-md`:

  | Surface             | Light                                                                                                      |
  | ------------------- | ---------------------------------------------------------------------------------------------------------- |
  | featured card       | `0 1px 2px rgb(0 0 0 / .05), 0 12px 40px rgb(0 0 0 / .08)`                                                 |
  | popover / menu      | `0 0 0 1px rgb(0 0 0 / .05), 0 4px 6px -1px rgb(0 0 0 / .07), 0 10px 15px -3px rgb(0 0 0 / .05)`           |
  | dialog / drawer     | `0 0 0 1px rgb(0 0 0 / .06), 0 10px 15px -3px rgb(0 0 0 / .08), 0 25px 50px -12px rgb(0 0 0 / .18)`        |
  | any surface on dark | `0 0 0 1px rgb(255 255 255 / .1)` plus `inset 0 1px 0 rgb(255 255 255 / .08)`, black shadows are invisible |

  Light comes from above in every shadow in a component. A component whose shadows disagree
  about the light source fails the review.

- **Raised fills** are one step: `zinc-50` on white, `zinc-900` on `zinc-950`. A raised fill and
  a hairline together is the standard quiet container. A raised fill and a shadow together is
  a featured object.
- **Material** surfaces (the Material mood only) are `bg-white/80` or `bg-zinc-950/80` with
  `backdrop-blur-md` and a `white/10` or `black/8` hairline, and they must remain legible when
  `backdrop-filter` is unsupported.

### 3.6 Motion

- Motion marks a change of state or place. Nothing moves at rest, and nothing moves because
  the page scrolled unless the component's purpose is that effect.
- Durations: hover and focus 120 to 150 ms, press 80 ms, open 200 to 250 ms, close 150 to
  180 ms, page-level emphasis 300 to 400 ms. Never 500 ms on a hover.
- Easing: enter `cubic-bezier(.16, 1, .3, 1)`, exit `cubic-bezier(.4, 0, 1, 1)`, state change
  `cubic-bezier(.2, 0, 0, 1)`. Never linear.
- Transition only `color`, `background-color`, `border-color`, `opacity`, `transform` and
  `box-shadow`. Never `all`.
- Under `prefers-reduced-motion: reduce`, movement becomes an opacity change or disappears.
  This is part of the component, not a note in the docs. That includes the pressed
  `scale`/`translate`: pair every `active:scale-*` with `motion-reduce:active:scale-100`.
- **Nothing moves the page when state changes.** Switching a tab, opening feedback, showing a
  pending label or finishing a reveal must not change the component's outer height or push
  the content below it. Reserve the space (panels share one height via a grid stack, feedback
  regions reserve their lines, pending labels hold width, reveals lay out their final text
  from the first frame). The capture harness measures the root before and after each state.

### 3.7 Iconography

- Inline SVG, `currentColor`, 16 px in controls and dense rows, 20 px in navigation and
  lists, 24 px only as an illustration. Stroke 1.75 at 16 px, 1.5 at 20 and 24 px, round caps
  and joins, drawn on whole pixels.
- Icon size matches or slightly exceeds the label's font size: 14 px label, 16 px icon.
- Icons are never sat in a pastel rounded square as a feature-card ornament. An icon earns its
  place by labelling something.
- Decorative icons are `aria-hidden`; meaningful ones have a text alternative.

### 3.8 Controls

**Buttons**

| Size | Height | Text  | Padding x | Icon | Gap   | Where                  |
| ---- | ------ | ----- | --------- | ---- | ----- | ---------------------- |
| sm   | 32 px  | 13 px | 10–12 px  | 14   | 6 px  | dense app rows, tables |
| md   | 36 px  | 14 px | 14–16 px  | 16   | 8 px  | app UI default         |
| lg   | 40 px  | 14–15 | 18 px     | 18   | 8 px  | marketing forms, cards |
| xl   | 44–48  | 16 px | 20–24 px  | 20   | 10 px | heroes, CTA bands      |

- Exactly one primary button per state. Secondary actions are outline or ghost, in neutrals.
- Filled primary: accent fill, on-accent text, 500 or 600 weight. Hover darkens or lightens the
  fill by one step; it does not fade the button with opacity. Pressed: `active:scale-[.98]` or
  a one-pixel translate. Disabled: reduced opacity, `cursor-not-allowed`, never removed from
  the tab order while it is the only way to learn why.
- Pending: the label is replaced, the width holds, and the control stays focusable
  (`aria-disabled`, not `disabled`).
- Touch targets are at least 24 px by WCAG 2.2 and 44 px wherever a coarse pointer is likely.
  Links inside running prose are the exception, as in WCAG 2.5.8: their size is the line's, and
  padding them out to 44 px would overlap the lines above and below.

**Inputs**

- Heights match buttons in the same row. Padding 10 to 12 px. Border `zinc-300` at rest
  (input boundaries need more than a decorative hairline), `zinc-950` or the accent on focus.
- Label above, 13 to 14 px, weight 500, 6 to 8 px gap. Help or error text 12 to 13 px, 4 to
  6 px below. Placeholder is `zinc-500`, never the label.
- Focus: a two-pixel ring in the accent with a two-pixel offset, or a two-pixel border change
  plus ring, applied on `:focus-visible` only. The ring follows the control's radius and
  clears 3:1 against everything it touches.
- Error: border and message in the error colour, message text present, `aria-describedby`
  wired. Success confirmations are polite live regions that do not remove the form.
- Where an input and its button form one unit (a newsletter field), treat them as one shape:
  shared outer border or matched heights and radii on the same baseline, not two unrelated
  boxes beside each other.

**Native controls on a dark surface.** A checkbox, radio, select, date picker, caret or
autofill fill is painted by the browser, not by the component. Such a control takes neither
`background-color` nor `border-radius` from CSS, so declaring them says something untrue
about what the component controls, and on a dark surface under the default light scheme the
browser draws its own white — an unchecked checkbox then reads as already ticked. A component
that puts a native control on a dark fill therefore **declares `color-scheme`**, and declares
it through a public variable, because a consumer retoning the surface to a pale one has to be
able to move the scheme with it. Autofill is pinned to the component's own field and ink
tokens on top of that, since Blink and WebKit paint a fill of their own regardless. Where a
field runs flush to a container whose boundary is an inset shadow, that boundary paints
beneath the field: give the field the matching radius and redraw the boundary above the fill,
or the autofilled state loses the only thing identifying the control.

**Hover** only exists where a click lands. Hover on a non-interactive card, a resting
underline on a link that is not inline prose, and decorative rules that separate nothing are
each a review finding.

### 3.9 Content

- Fixtures read like a real product with a name, a concrete offer and specific numbers.
  "Halcyon", "$29 per seat per month", "p99 latency 14 ms", "Region: fra1". Never "Card
  title", "Lorem ipsum", "Transform your workflow", "99.9% efficiency" or "10x output".
- **One house product.** Default fixtures use **Halcyon**, a planning and roadmap tool for
  teams (boards, timelines, guest access, per-seat plans), so the catalogue reads as one
  product and a reviewer can check every claim against the same facts. Keep its details
  consistent with the published components (`site-header-01`'s roadmap board,
  `pricing-grid-01`'s Starter free for three people / Team $12 / Business $24 per seat).
- **One fixture from another kind of site.** Because the component has to suit most sites,
  every section also ships at least one fixture whose content comes from outside software (a
  dental clinic, a bakery, a community pool, a course, a charity) with realistic copy. If the
  layout only looks right with SaaS copy, that is a finding.
- **The preview is part of the design.** The default fixture, and the `Preview.svelte` scene
  around it when there is one, is what the thumbnail captures and what the review scores. Its
  copy obeys every rule here, it never promises something the fixture does not show, it
  holds no test-shaped strings ("Long title that wraps…"), and it shows the component in the
  context it is used in (a header on a real page, a burst beside the control that fires it).
  Stress fixtures can be blunt; the default cannot.
- No fabricated proof: no invented testimonials, ratings, logos, customer counts, press
  quotes or scarcity. A testimonial component's fixture is clearly illustrative and structured
  so real provenance fits; a logo cloud's fixture uses abstract wordmarks, not real companies.
- No personal data, no real people's photographs, fixed dates.
- Every fixture set has a default that shows the component at its best, plus the stress cases:
  long copy, a single item, an empty list, many items, missing media, RTL where direction
  matters. The default is what the thumbnail captures.
- Imagery is framed product surfaces, abstract diagrams, monochrome marks or plain colour
  fields. Never stock photography, never blurred gradient blobs, never clay 3D figures.

### 3.10 Where styles live

Components are Tailwind first. Someone who copies one reads the markup first, so nearly all
of the styling is there as utilities, and a short scoped `<style>` block holds what classes
cannot say well. Tailwind's own guidance, shadcn-style copy-paste libraries and the Svelte
docs all draw the line in roughly this place; this section fixes exactly where it falls for
us, so two components never solve the same problem two ways.

**Utilities in the markup** are the default for anything about one element that a stock
utility or one short arbitrary value can express:

- Layout, sizing, spacing, type (size, leading, weight, tracking, wrap), radius, borders,
  fills and text colours.
- The element's own states and conditions, through stock variants: `hover:`,
  `focus-visible:`, `active:`, `disabled:`, `aria-*:`, `data-[state=open]:`, `group-*:`,
  `peer-*:`, `has-checked:`, breakpoints, container sizes (`@container`, `@md:`), `rtl:`,
  `motion-reduce:`, `forced-colors:`.
- Its transition, with the reduced-motion override beside it:
  `transition-[color,background-color] duration-150 ease-(--_ease) motion-reduce:transition-none`.
- Token reads use the Tailwind 4 shorthand `bg-(--_accent)`, `text-(--_ink)`,
  `ring-(--_hairline)`, never `bg-[var(--_accent)]`. Both compile to the same CSS; the
  shorthand is the form the Tailwind docs use. Add a type hint only when the utility is
  ambiguous and the value is not a colour: `text-(length:--_size)`.
- An arbitrary value used three or more times in one component becomes a private variable
  in the root rule (`--_ease: cubic-bezier(0.2, 0, 0, 1)`) and is read with the shorthand.

**The scoped `<style>` block** is for the six things utilities say badly, and nothing else:

1. **Token declarations.** Required, on the root selector:
   `--_accent: var(--pricing-grid-accent, #18181b)`. The build rewrites exactly these lines
   when it materialises a palette (`content/docs/customization.md`).
2. **Formulas.** Layered shadows (§3.5), `color-mix()` tints and `calc()` radii. Declare each
   once as a private variable beside the tokens (`--_shadow-featured`, `--_fill-hover`) and
   read it with a utility on the element that uses it: `shadow-(--_shadow-featured)`,
   `hover:bg-(--_fill-hover)`.
3. **Other languages.** `:lang()` has no stock variant, so CJK breaking and per-language
   tracking live here. A direction reset on its own stays a utility (`rtl:tracking-normal
rtl:normal-case`). When the same element also needs a `:lang()` rule, its `:dir(rtl)` reset
   joins that rule, so all of the element's handling for other scripts is in one place.
4. **Relations between elements** that `group-*`, `peer-*` or `has-*` cannot express in one
   short variant. An arbitrary selector variant such as `[&_svg]:` or `[&:has(>a:hover)]:` is
   the sign that the rule belongs here.
5. **What has no utility spelling at a readable length:** `::before`/`::after` boxes with more
   than two properties, `@keyframes`, `@supports`, container queries that rearrange several
   elements at once, and forced-colours repairs that touch several elements.
6. **Content the component does not render**, such as snippet children and consumer markup:
   `:global(:where(...))` rules inside `@layer components`, so any utility the consumer puts
   on their own markup still wins. The layer only works when Tailwind's layer order is
   declared first, which `content/docs/tailwind-prerequisites.md` tells consumers how to
   guarantee. A rule that has to beat the component's own utilities, or whose loss to a
   consumer's class would change the design (media filling its frame), stays unlayered and
   says why.

**Rules for the block.**

- **One home per state.** An element's transition, the hover or press values it animates and
  its reduced-motion override all live in the same place: all utilities, or one group of CSS
  rules. Never a CSS transition with a `motion-reduce:` utility override, or the reverse.
  Splitting them is how presses kept moving under reduced motion: Tailwind 4's `scale-*` and
  `translate-*` set the separate `scale` and `translate` properties, which a CSS
  `transform: none` (or `motion-reduce:transform-none`) does not reset. A utility press is
  cancelled by `motion-reduce:active:scale-100` or `motion-reduce:active:translate-y-0`.
- **Hover sits inside `@media (hover: hover)`**, as Tailwind 4's `hover:` variant does, so a
  tap on a phone does not leave a sticky hover behind. That includes `:has(:hover)`.
- **Class names start with the component.** The root is `.<slug without -NN>`
  (`.pricing-grid`), parts are `__part` and modifiers `--modifier` (`.pricing-grid__plan`,
  `.card-shell--elevated`). No bare names such as `.track` or `.cta`, and no bare element
  selectors: these names show up in the consumer's DOM and devtools, and token `targets`
  point at them.
- **Nothing a consumer would override with a class.** Scoped CSS sits outside every cascade
  layer, so it beats every utility, including one passed in through a `class` prop. Layout,
  spacing and type on an element that accepts `class` stay in its utilities.
- **No `@apply`, no `@reference`.** A copied component has no Tailwind entry file to
  reference, and utilities re-bundled into a stylesheet are the abstraction Tailwind
  exists to avoid.
- **Comment each group** with the reason it is CSS rather than a utility. When the block
  starts restating what utilities could say, the style is in the wrong place.

`Preview.svelte` scenes are the exception: they style themselves entirely in a scoped block,
because the preview stylesheet only compiles utilities it finds in the export (PLAYBOOK step 1).

---

## 4. Composition

### The strong move

Every component has one. Before writing markup, the build names it in a sentence, and the
design review checks that a viewer would name the same thing. The move is structural, from
this list or a better one:

| Device                                                                                      | Where it fits                                   |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Editorial split: short title left, explanatory paragraph right, at 3:2 or 2:1               | section introductions, feature stories          |
| Oversized numeral or price as the anchor                                                    | stats, pricing, progress, metrics               |
| Asymmetric grid: one cell at 2/3 and one at 1/3, with an internal surface in the large cell | features, bento, product overviews              |
| Dark band on a light page                                                                   | CTA, newsletter, featured tier, footer          |
| Framed product surface with hairline chrome                                                 | feature sections, integrations, demos           |
| Dense hairline list with a strong first column                                              | FAQ, changelog, feature comparison, settings    |
| Numbered steps with a rule running through them                                             | onboarding, how-it-works, checkout progress     |
| Offset media crossing a column boundary                                                     | editorial features, testimonials, team          |
| One wide control row treated as a single object                                             | search, newsletter, command bars                |
| Hairline grid or dot texture as a quiet field                                               | visual-effects, backgrounds, heroes (sparingly) |

A section that is "a heading, a paragraph and a card" has not made a move. A section with a
bento grid, a gradient, a marquee and a badge has made four and reads as noise.

### Alignment

- Left-aligned by default. Centring is for a single short column: a hero with two lines, a
  CTA band, an empty state, a confirmation. Never centre a three-line paragraph, a feature
  list, a form or a checklist.
- Every element in a section shares one left edge. Titles, paragraphs, input boxes and buttons
  start at the same x. Nothing is indented inside a sub-box to look nested.
- Optical, not mathematical: icons and caps sit optically centred in their controls, a
  play glyph shifts right, a small-caps label sits on the baseline it belongs to.
- **Marks centre on the first line**, not on the text block. A check, bullet or icon beside
  text that may wrap sits in a box one line tall (`h-lh` or `height: 1lh`, then centre inside
  it), so it stays level with the first line however many lines follow.
- **Rows that compare line up across columns.** Cards or tiers in one row share their
  internal rows (a subgrid, or `grid-rows` on the parent) so prices, lists and actions sit on
  the same lines whatever the copy length. Subgrid trap: a nested level that declares
  `row-gap: 0` replaces the parent's gap; use `row-gap: normal` and measure in the browser.

### Responsive behaviour

- Reflow, don't scale. Three columns at 1280 px become two at 768 px and one at 360 px, and
  the spacing tokens step down with them. A layout that keeps desktop margins with tiny type
  at 360 px, or simply lets a grid squash, is capped at 6 in the review.
- At 360 px: no horizontal overflow in any fixture, controls span the full width when their
  labels are long, touch targets clear 44 px, the strong move survives in some form.
- At 1280 px: no paragraph past 70 characters, no control stretched to fill a width it does not
  need, the composition uses the width rather than centring a phone layout in it.
- Prefer container queries where a component will live inside an unknown column.

### Family notes

**Marketing sections.** Pricing: a hairline grid or well-spaced cards with the recommended
tier lifted by a dark surface or the single elevation, prices set large in tabular numerals,
billing toggle as a segmented control. Features: an asymmetric grid with a real internal
surface in the large cell, or an editorial split with dividers, never three icon cards.
Newsletter and CTA bands: a dark band or a strong split, one wide control row as a single
object, microcopy that says what happens next. Header: a bar that stays quiet, one primary
action, compact dropdowns with the popover elevation (never a full-width sheet), and a mobile
drawer that is opaque, because navigation text over a blurred page fails contrast.
FAQ: a hairline list with the question spanning the row and a single glyph on the right.
Stats: numerals at 48 px and above, labels small and muted below. Logos: monochrome marks at
one height, a static grid or a slow marquee. Team: one aspect ratio, names flush below.
Footer: columns with a strong top rule, one status line, one small print row. Testimonials:
structured for real provenance, quotes set large, never stars.

**App UI.** Settings: a two-column split with the section description on the left and a
contained surface of hairline-divided rows on the right, actions in a flush footer. Forms:
labels above, one column unless fields are genuinely paired, help text present, one primary
action. Tables: flush, muted uppercase headers, right-aligned tabular numbers, a row hover
only if rows are clickable. Empty states: a dashed frame or none, one icon, one sentence,
one action. Dialogs: the dialog elevation, a title, a description, actions right-aligned
with the primary last. Navigation: 36 px rows, the active item marked by fill and weight, not
only colour.

**Visual effects.** The component's purpose is motion or texture, so §3.6's rest rule is
relaxed for the effect itself and nothing else. It must be quiet enough to sit behind real
content, degrade to a still under reduced motion, and never be the only thing carrying a
message.

---

## 5. How this fits the PageSugar brand

The PageSugar site is the reference implementation of this language. It is set in Inter with
optical sizing and JetBrains Mono, near-black on white, muted text that clears 4.5:1 on every
fill, hairline boundaries, a small named radius scale, one featured elevation, hover only
where a click lands, no resting underlines and no rules that separate nothing. Its own rule
for a spec block is the rule for every component: it should look _set_, not _dropped_.

Components share that discipline and not that identity.

**Shared.** The craft rules in §3 and §4 are the site's rules. A component in the catalogue
should feel like it was made by the same hands as the page it sits on: the same restraint, the
same attention to the last detail, the same preference for structure over decoration. The
fixtures use the PageSugar voice: plain, specific, no hype, no exclamation marks.

**Not shared.** A component never imports site CSS, never uses `--site-*` tokens, never shows
the PageSugar mark or wordmark, and never carries a PageSugar colour. It is brand-neutral by
contract so that it can become the consumer's. Its neutral default is monochrome; its accent
is a token the consumer sets. The strong move is structural precisely so that it survives a
change of colour.

**The site frames, the component performs.** On a component page the site's chrome is quiet
by design so that the preview is the loudest thing on the page. That only works if the preview
has something to say. A component that is quieter than the frame around it has failed the
brand, because the whole site is arranged to show it off.

**Taste is the differentiator, so taste is measured.** The site's headline promises good
taste. §7 is how the catalogue proves it, one component at a time, with a score on every pull
request.

---

## 6. Anti-patterns: the placeholder look

Each of these is a finding in the review, and several together cap the score at 5.

1. **The zinc card.** A `bg-zinc-50 ring-1 ring-zinc-200 rounded-2xl` box holding a heading,
   a paragraph and a control, with nothing else chosen. The newsletter at 1.1.0.
2. **The rule of three.** Three identical bordered cards in a row, each with an icon in a
   pastel rounded square, a two-line title and three lines of filler.
3. **Centred everything.** Paragraphs, lists, forms and checkboxes all `text-center`.
4. **Uniform stacking.** Every gap the same `space-y-6`, so nothing groups with anything.
5. **Equal weight.** Bold title, semibold subtitle, bold button, bold badge. No hierarchy.
6. **Card in card in card.** A framed section holding framed cards holding framed rows.
7. **The floating badge.** A pill saying "Introducing…" centred above a centred hero.
8. **Gradient blobs.** Blurred saturated circles behind content, or a violet-to-cyan wash.
9. **Rainbow actions.** A green button, a purple badge and a blue link on one panel.
10. **The single shadow.** `shadow-lg` on every card, or a coloured glow.
11. **The accent strip.** A 3 px coloured border down the left of a card.
12. **Reverse nesting.** An inner element with a larger radius than its container.
13. **Unbounded measure.** Paragraphs running 120 characters across a wide container.
14. **Copy vacuum.** "Transform your workflow", "99.9% efficiency", "Card title", "John Doe".
15. **Fake proof.** Stars, testimonials, logos, counts or "only 3 left".
16. **Scaled, not reflowed.** A desktop layout squashed into 360 px.
17. **Placeholder imagery.** Stock photos, clay figures, grey boxes with a mountain icon.
18. **Decoration without a click.** Hover effects on static cards, underlines on nav labels,
    rules between things that are already separated by space.
19. **Opacity hover.** A filled button that fades on hover instead of changing tone.
20. **Icons as ornaments.** Icons that label nothing, sat in boxes to fill a card.

---

## 7. Measuring it: the review rubric

This section is written to be pasted into the design review's brief. The reviewer is
adversarial, sees real pixels at 360, 768 and 1280 px for every fixture and palette, and
commits to a number.

### Dimensions

Eight dimensions, each scored 0 to 10, averaged into the round score. The first five carry
most of the weight in practice because they are where placeholders fail.

| #   | Dimension                  | The question                                                                                                                                         |
| --- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hierarchy and focus        | Blur the capture. Is exactly one thing dominant, and is it the right thing? Is there exactly one primary action per state?                           |
| 2   | Composition and the move   | Can you name the component's one structural move in a sentence? Does it survive at 360 px? Is the layout using the width at 1280 px?                 |
| 3   | Typography                 | Is the scale from §3.1, with weight contrast, tracking that tightens with size, bounded measure, balanced headings, tabular numerals?                |
| 4   | Spacing and rhythm         | Count the distinct spacing values. Five or fewer? Do gaps group by proximity at 1:3 or better? Does everything share one left edge?                  |
| 5   | Colour, surfaces and depth | One neutral ramp, three text tones, accent only where §3.2 allows, hairlines not shadows, at most one elevation, shadows layered and lit from above? |
| 6   | Detail and states          | Nested radii concentric, optical alignment, focus ring fits the shape, hover only where a click lands, pending holds width, every state designed?    |
| 7   | Responsiveness             | Reflowed, not scaled. No overflow at 360 px. Controls full width when labels are long. Touch targets clear 44 px.                                    |
| 8   | Content and honesty        | Fixtures read like a real product, no fabricated proof, no copy vacuum, imagery per §3.9, default fixture is the best state?                         |

Accessibility and the export contract are **gates, not dimensions**. A contrast failure, a
missing label, a broken keyboard path or a `$app/*` import is a fix-bucket finding that the
round does not close without, and it does not trade against a beautiful composition.

### Score bands

| Score | Meaning                                                                                                                                                  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–3   | Broken: hierarchy absent, contrast failing, spacing random, overflow at 360 px.                                                                          |
| 4–5   | Placeholder: works, but carries the §6 tells. Unopinionated. Could be any template.                                                                      |
| 6–7   | Competent: tokens respected, contrast fine, reflows cleanly, no technical flaw. No compositional idea, no typographic refinement, no optical adjustment. |
| 8–9   | Crafted: a clear strong move, refined type and rhythm, dialled-in details, reads well at every width. One or two marginal nits remain.                   |
| 10    | A senior designer at Linear, Stripe or Apple could not name a change worth making. Every value chosen, zero visual noise.                                |

### Calibration rules

The reviewer applies these before writing the number.

1. **Correct is a 6.** A component with no technical flaw, no accessibility flaw and no
   compositional idea scores at most 6. Correctness is the floor, not the achievement.
2. **Conventional is not generic.** A familiar structure is the brief (§1: a starting point
   for most kinds of site), and fitting an unrelated site without friction is a strength. What
   caps at 6 is an _unrefined_ default: the scaffold's first render with the copy filled in,
   no typographic decisions, no designed states, the §6 tells. Never recommend a less
   conventional structure to lift a score; recommend the craft that is missing (§2 House
   taste).
3. **Copy vacuum caps at 5.** Placeholder headlines, meaningless metrics or lorem ipsum in
   any fixture cap the score at 5, regardless of the layout.
4. **Scaled, not reflowed, caps at 6.** A desktop layout that merely shrinks caps at 6.
5. **Three §6 tells cap at 5.** Three or more anti-patterns present in the default fixture.
6. **Sibling consistency is not a virtue.** Matching the other published components earns
   nothing. Matching this document does. If a sibling and this document disagree, the
   component is scored against this document and the sibling is noted for refinement.
7. **The one-change test for a 10.** Before awarding 10, the reviewer must try to name one
   change to a colour step, a border alpha, a size, a spacing value, a weight, a radius or the
   focal point that would improve it. If one can be named, the score is 9.
8. **Deltas must be earned by pixels.** A round that changed code but not the rendered
   result does not move the score.

### Measurable checks

Each of these is something the reviewer or the verifier can actually do to a screenshot or the
source, so a claim can be checked rather than believed.

- **Squint test.** Blur the 1280 px default capture by 8 px. One element must remain dominant.
  Two or more of equal mass is a hierarchy failure.
- **Primary count.** Count filled accent buttons per state. The answer is one.
- **Spacing entropy.** List every padding, margin and gap value in the source. More than five
  distinct values, or any value off the 4 px grid, is a finding.
- **Weight count.** List font weights in use. More than three, or adjacent weights paired, is a
  finding.
- **Measure.** Measure the longest paragraph line at 1280 px in characters. Over 70 fails.
- **Tracking.** Display and section titles must carry negative tracking; eyebrows positive.
- **Radius nesting.** For every element inside a rounded container, inner ≤ outer − padding.
- **Shadow audit.** Every shadow in the source is multi-layer, and every offset points down.
- **Edge lines.** Draw a vertical line at the section's left content edge. Title, paragraph,
  input and button must all touch it.
- **Contrast.** Text under 18 px at 4.5:1, larger text and control boundaries at 3:1, focus
  ring at 3:1 against everything adjacent.
- **State completeness.** Every state the sidecar or issue names has a fixture and a capture:
  rest, hover, focus, active, pending, success, error, empty, long, many, RTL where relevant.
- **Copy scan.** Grep fixtures for the §6 phrases and for stars, counts and testimonials.
- **Thumbnail check.** The default fixture at 1100 px is the component's best state and shows
  the strong move.
- **Lint first.** `npm run catalogue:lint -- --component <slug>` reports opacity hovers,
  `transition-all`, single shadows, thick boundaries, physical-direction classes, off-palette
  text tones, tracking with no RTL reset, presses with no reduced-motion override, token names
  and the spacing budget. Its warnings are findings the build should have fixed; the reviewer
  does not spend a round rediscovering them.
- **Measurements.** The capture harness writes `measurements.json`: horizontal overflow per
  fixture at 360 px, interactive targets under 44 px, and root height before and after each
  state change. Read it before claiming any of those from a screenshot; a cropped capture
  once produced a false "cards touch the edge" finding.
- **Cross-site fixture.** Look at the non-software fixture. If the layout only works with
  SaaS copy, that is a composition finding.

### What the reviewer is told

The brief always includes: this document as the standard; the component's stated strong move;
the issue's requirements as commitments rather than the rubric; the §6 list as a checklist;
the calibration rules above; and the instruction that the existing published components are
not the reference and that consistency with them is not scored. It is told to rank findings by
what they would move the score, to write each finding as a change with a predicted delta, and
to run the one-change test before awarding a 10.

It also receives §2 House taste as constraints it prices around rather than against, the
`catalogue:lint` output and `measurements.json` for the round, and the component's cross-site
fixture. The run's last round of fixes is always re-scored: a review that ends with changes
nobody scored has not ended.

---

## 8. A worked example

The newsletter signup at 1.1.0 scored 9.4 in a review that measured feedback states,
accessibility and family consistency. Against this document it is a 5 to 6:

- Hierarchy: the heading dominates, but nothing else is chosen. Blur it and it is a grey box.
- Composition: no move. It is a heading, a paragraph, a field and a button in a card. The
  input and button are two unrelated boxes rather than one control row.
- Typography: `text-2xl` heading in a `max-w-xl` card, no eyebrow, no tracking decision,
  description at the same measure as the heading.
- Spacing: `mt-3` everywhere, so the label, the checkbox, the note and the message all sit at
  the same distance from whatever is above them.
- Surfaces: `bg-zinc-50 ring-1 ring-zinc-200 rounded-2xl`, the definition of §6.1.
- Detail: a filled button that fades on hover; a checkbox aligned mathematically rather than
  to the label's x-height.
- Content: "Get product updates" and "an example product". Copy vacuum.

What an 8 or 9 looks like for the same component, under the same contract: a dark band or a
strong editorial split at section scale with a real product name and a specific promise; the
title at 30 to 36 px with tight tracking and an eyebrow above it; the field and button as one
shape on one baseline with a shared hairline; the consent line and note set small and muted at
distances that group them with the field; a success state that replaces nothing and reads as a
confirmation rather than a status line; every one of those choices surviving at 360 px. Same
props, same tokens, same accessibility. Different taste.
