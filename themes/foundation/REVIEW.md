# Foundation: review

The theme's design decisions and the author's notes, gate by gate, with what the run made of them
(`.agents/skills/new-theme/references/owner-review.md`). The Decisions section is pasted into every design review's
brief for this theme.

## Decisions

An index: each decision lives in the code it governs (a token, a comment beside the component or stylesheet) and in
its check. The first come from the usage map at Gate A2, later ones from the author's notes. Each keeps its ID for
good; a changed decision is edited in place with the round that changed it.

Foundation was published before owner review existed, so it has no dated Gate A1 or A2 record. A1 is `BRIEF.md` as
published. D1 to D6 are the usage map **seeded from the theme as it ships** (2026-12-14, `a2ee6c1`), not approved:
each says what the pages do now, measured by `scripts/measure.mjs` on the three kit homes at 1280 and 360 after fonts
load. None has been before the author. A round of notes that touches one makes it a question: it is settled by
synthesis where DESIGN.md gives no range, and the map, the foundations sheet and a real page go to the author at A2.
Measures in characters are estimated at 0.5 em a character.

| ID | Decision: role, value, what the reader gains | From | Synthesis | Where it lives | Check |
|---|---|---|---|---|---|
| D1 | **Rhythm.** Items within a section `space.lg` to `space.2xl` apart; section to section `space.section` (64 px at 360 to 112 px at 1280); a ground change trims nothing, so a band has `space.section` on each side; the opening's picture meets the next section across `space.hero` plus a step; an opening on the header's own ground starts `space.hero` below it, and its lead sits `space.lg` under its heading | Seeded, inferred | None yet: DESIGN.md §3.3 | `tokens.ts` space tokens; the section components; `base.css.ts` | `measure.mjs` gaps on every kit page at 360, 768 and 1280. Now: three gaps are made of stacked paddings, not one rule (Journal home's form to footer 192 px at 1280, 144 px at 360; Business's lead to cta to footer 177 px; Studio's cta to footer 184 px) |
| D2 | **Measure.** Prose on `container.reading` (720 px); a lead 45 to 75 characters; section copy 40 to 65; the page on `container.content` (1200 px) inside `container.gutter` | Seeded, inferred | None yet: §3.1 defaults | `tokens.ts` container tokens; each component's max-width | `measure.mjs` widths at 360, 768 and 1280. Now: Business's opening lead is held to 826 px at 1280 (about 80 characters, over a lead's 75); Studio's 576 px (about 56) and Journal's 702 px (about 68) are inside |
| D3 | **Pairing.** A standfirst at least half its heading's measure, in an opening and a section's start | Seeded, inferred | None yet: foundations.md default | The hero and section-opening components | `measure.mjs` widths on every kit home at 1280 and 768 |
| D4 | **Type by role.** Home has one opening at `text.display` (72 px from 1280, 40 at 360) and every section heading under it at `text.h2` (48, 30): two thirds of the opening, the factor the footer steps by (D9), so no section competes with the opening and the order holds at every width. `text.h1` (58, 36) is the step between, and opens every page under Home. Names in a list `text.h3` (23); lead 18 to 21; body 17; small 14; eyebrow 14, the smallest size the theme reads at. A heading takes its size from its role, never a size of its own | Round 5 | 17 comparable home pages at 1440: openings 24 to 100 px (median 48), section headings mostly 30 to 56; the author's rule that a size is a ratio of what the theme already uses | `tokens.ts` text tokens; `kits/business.ts`. Studio and Journal set their own scales, not yet reviewed. Contact's shop sign (128 px at 1280) is lettering across the window, not a heading size | `measure.mjs` type on every Business page at 360 and 1280: one size at `text.display`, the rest at `text.h2` |
| D5 | **Lines and edges.** Facts sit in ruled lists on the section's own ground (the brief's ledgers); an opening picture runs to the window's edge, unframed; header, sections and footer share `container.content`'s edges | Seeded from the brief | The brief | The ledger, hero and shell components | Review only |
| D6 | **Composition.** Each kit opens on its own idea (Business the card model under a one-line headline; Studio one corner at two hours under one line of title; Journal the open notebook), then runs on the section's own ground with dark bands for invitations; openings keep the start edge except the centred hero | Seeded from the brief | The brief | The kits (`kits/*.ts`) | Review only |
| D7 | **The header.** The bar is 76 px, the middle of one-row headers on comparable service and studio sites; the site name sits centered in it; its button is as tall as a menu link's box, and the menu marks a page one way, the short rule under the current page and under a link the pointer is on | Round 1, 1.1 to 1.3 | Synthesized from 5 one-row headers on interior, kitchen and studio sites at 1280: 70 to 100 px (median 76); header buttons 42 to 44 px | `components/shell.header/ShellHeader.svelte` | Review only |
| D8 | **An invitation's action.** The button follows the words it answers, under the lead on the same start edge, at every width, so the eye goes heading, lead, button. Studio's home left it in round 25 and its Work page in round 28; both follow it again since rounds 26 and 29 | Round 1, 1.8; round 25 | 6 of 8 calls to action on service sites put the button under the copy; none set it at the band's far edge | `components/cta.banner/CtaBanner.svelte` (start layout); `components/hero.split/HeroSplit.svelte` (panorama) | `measure.mjs` gaps: lead to button `space.xl` |
| D9 | **The footer.** Reference matter under the page, stepped down from the page's rhythm by one factor, two thirds, each step a token. Space: a section's 105 px at 1280, the footer's top `space.3xl` (72), the links to the hairline `space.2xl` (48), one link to the next `space.xl` (32), then `space.lg` (24) above and below the copyright line. Below 1024 px the first two start one step lower (48 and 32), and a link's row is a 44 px touch target. Type: the name at the header's size (30 px), the tagline `text.body` (17), as the price list sets its text under its names, links, headings and copyright `text.small` (14). No link is marked as the current page; the header does that. The Business fold takes its own height above all of it | Rounds 2 and 3 | The author's notes on two drawn versions; the theme's own scale. Live footers only as a check: link pitch 23 to 48 px on 13 interiors and design sites | `components/shell.footer/ShellFooter.svelte`; only Business's fold sets the footer's top padding in a kit | Computed sizes and gaps on every kit and the showcase at 1920, 1280, 768 and 360 |
| D10 | **Numbers on a picture.** The numbers are never the only way in: every title is listed beside the picture with the same number, and either one opens the note. A number is one circle, the same size, text and outline on the picture and beside its title: 36 px in a wide section and 32 in a narrow one, inside a 44 px target, with no ring on the picture alone. Place it where the picture is not the brand color. The line and handle between two pictures follow the same rule: one fill, one thin outline, no ring. The open one is filled with the brand color; the one under the pointer takes a light tint of it, in both places, and no underline | Round 7 | Known as image hotspots. Published guidance pairs the markers with a numbered or expanding list and keeps them few; a live section with three steps keeps every title listed beside its picture and opens one | `components/media.guide/MediaGuide.svelte` | Choose by number, by title and by keyboard; print and no scripts show every note |
| D11 | **Facts side by side.** Two facts on one line are written as one phrase: "One room from $1,900", "First Thursday with Hannah". An eyebrow is a short phrase with no punctuation in it. Where the second is a link, space and the link's own arrow set it apart | Round 10 | The author: a dot between facts reads as machine-written, and the words need no punctuation between them. The home pages of 40 live sites: 13 had eyebrows, about two words each, none joining two facts by a dot or a comma | Kit copy, component defaults and fixtures; `components/shell.header/ShellHeader.svelte` | Every page of the four previews: no dot in the text |
| D12 | **A heading that answers the pointer.** A title that opens something or leads somewhere takes the link color, the accent on a dark section, and no underline, so it stays a heading. Underlines are for links in text. The arrow or plus beside a title is the title's own color, at rest and under the pointer, never the small print's gray | Round 14 | The author: "we don't usually underline headings on hover". Broadsheet's review had settled both the same way (its D9 and D34); there 7 of 8 magazines, publishers and museums with a list that opens set the icon in the title's color | `content.steps-media`, `faq.list`, `team.grid`, `blog.posts`, `blog.featured`, the shop cards and collections; `kits/journal.ts`. Two large lines in the kits that are links or buttons, not headings, keep theirs (`layouts/homes.ts`, `patterns/drawn.ts`) | `tests/foundation-headings.test.ts`; every heading link on the four previews hovered |
| D13 | **Steps beside a picture.** With a picture for every step, the opening stands over the steps in one column and the picture is beside both, level with the opening. In one column, on a phone or with a picture missing, the opening stays above the steps | Round 15 | Picked by the author from the old and new layouts drawn on the real page. Broadsheet's D34 has it too; there 3 of 11 product pages with a list beside a picture put the heading in the list's own column | `content.steps-media` | The opening's top level with the picture's at 800, 1280 and 1920; no overflow in any case at 360 and 1280 |
| D14 | **Tables.** Ruled as the price list is: one hairline for each row and the same one under the column names, which are small labels in the link color. A short row name (a week, a day, a size) is set as a list's names are, `text.h3`, smaller in a phone's column so a long day fits on one line. Where the last column is the answer, the values before it are muted. A total keeps its heavier line | Round 15 | Picked by the author from three versions. 23 process and table sections on other sites: 9 columns side by side, 5 ruled rows led by a large number, time or title, 3 tables on a white card, 3 steps down a line, 3 plain tables, all on software sites | `data.table`, `block.table`; `layouts/guides.ts` | `tests/foundation-headings.test.ts`; every case of both at 360 and 1280 |
| D15 | **One line shade.** Every line that divides rows or sections is 1 px of the ground's own text color at 14%, so it is as light on cream as on sand, and shows on the dark grounds. Card edges, controls, dotted price leaders, a table's total, a summary's strong rules and the page header's accent rule are other things and keep their own | Round 18 | Picked by the author from five live versions: 10, 14, 18, 22 and 30% | Every component with a ruled list; `collections/article.ts` | `tests/foundation-headings.test.ts`, "draws every dividing line in one shade" |
| D16 | **Work is the portfolio.** It lists the projects, a large picture each, two to a row, and ends on one invitation across the window. A project has a page under it, with the split window Work had in round 29. The list is the Projects collection, so a new project appears in it | Round 31 | The Work page of 17 residential studios: 15 open on many projects | `kits/studio.ts`, `kits/studio-projects.ts`, `collections/rooms.ts` | `tests/content.test.ts`, "the Studio kit" |
| D17 | **One gap under the header.** A page that does not open with a picture or a scene running up to the header starts `space.hero` below it: 66 px at 1280, 46 at 768 and 32 at 360. It counts to the box of the first words, picture or sheet | Round 32 | The gap Foundation already used most, on the pages that open with `hero.split`. Eleven residential studios' portfolio pages start between 35 and 110 px under their menu | `media.compare`, `media.guide`, `contact.form`, `hero.screenshot`, `intro.page`, `blog.posts`, `base.css.ts`, the kits and the page layouts | `tests/foundation-headings.test.ts`, "start the same distance under the header" |
| D18 | **Where a title stands.** Over one picture as wide as the page, the title and its lead are centered on it. The lead's box is 36em, 743 px at 1280. It stands 24 px under the title and 48 px over the picture, 16 and 32 on a phone. A heading over a grid of pictures below a centered title is centered too (About's "Meet the team", Lighting's "How we light each room"); over a list or beside a picture it starts at the left | Round 34, the author's note | Six of ten interior and lighting designers center the title of their service or process page | `kits/studio.ts`: Lighting and Process | Measured at eleven widths from 320 to 1920 |

## Round 1: Gate B, 2026-12-15, `61945dd2`

The author looked at the Business kit's home at the pane's width (about 800 px) and at 1280 and 1920 px.

### Notes

- The site name is not evenly spaced within the header bar.
- The menu marks things two ways: a pill fill on hover and an underline on the current page. Broadsheet had the same. Pick one for this theme.
- The "Get in touch" button is too big for the header.
- The button beside the opening's "Try the room before we build it" sits oddly on the right; benchmark how calls to action place their button at large widths. The bottom call to action has the same problem: the button's size, place and distance from its text are wrong.
- The vertical rhythm is off: the opening's copy is tight against its picture above but has full padding below, and the row under it is the same.
- The space under "Then, at full size" is wrong: is it there to tie the heading to the picture?
- The price list draws too many lines: a rule above each item, then a dotted line to the price. Its type sizes are questionable; benchmark the pattern.
- The price list section's top and bottom padding look different.
- The footer has little room at the top and too much at the bottom, under the copyright line.
- Process: each fix should record its gate, and whether it changes the review process itself.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 1.1 | Site name in the header | Home, 1280: ink 26 above, 27 below, 40 to its left | `ShellHeader.svelte` bar `min-height: 76px`, `container.gutter` | Rhythm | B | D7 | None to the name; the author found it even once the button was smaller. Header height benchmarked | Unchanged |
| 1.2 | Two menu markers | Home, 1280: pill fill on hover, 2 px rule on the current page | `ShellHeader.svelte` hover fill | Lines and edges | B | D7 | Hover shows the current page's rule; the fill stays only on the menu buttons | Pill → rule |
| 1.3 | Header button too big | Home, 1280: 46 px in a 76 px bar; links 36.5 px | `.so-header__cta` `min-height: 46px`, 0.7em padding | Type | B | D7 | Padding `space.xs`, the links' size and line | 46 → 38.5 px |
| 1.4 | Opening copy tight to its picture | Home, 1280: picture to heading 12, lead to end 66 | Panorama media-start: copy padding `0 hero-room`; kit row-gap `space.sm` | Rhythm | A2 | D1 | Copy padding `hero-room` both sides; no gap added | 12 / 66 → 66 / 66 (32 / 32 at 360) |
| 1.5 | The row below as tight | Home, 1280: corner section 72 above and below; next section's top padding removed | Kit: `paddingBlock: space.3xl` | Rhythm | A2 | D1 | Corner section `space.section`; the two share one section space | 72 → 105 |
| 1.6 | Footer room | Home, 1920: fold strip 28 px inside 72 px top padding, about 38 px clear; 74 under the copyright | Kit footer `paddingBlock: space.3xl` with the fold in its background | Rhythm | A2 | D1 | Fold takes its own height; `space.2xl` under it and under the copyright | 38 / 74 → 48 / 48 |
| 1.7 | Gap under "Then, at full size" | Home, 1280: heading to picture 32 | `HeroScreenshot.svelte` edge frame `row-gap: space.xl`, no reason recorded | Rhythm | B | D1 | Removed: the component's own `space.2xl` | 32 → 48 |
| 1.8 | Call-to-action button stranded | Home, 1920: bottom button 461 px from its text, centered on the block; opening's 212 px | `CtaBanner.svelte` start layout `row` + `space-between`; `HeroSplit.svelte` panorama lead/actions grid | Structure | A2 | D8 | Button under the lead on its edge, every width | 461 px beside → 32 px under |
| 1.9 | Price list padding uneven | Home, 1920: 112 above the heading, 136 under the last item | The ledger arrangement gives every item `space.lg` below, the last too | Rhythm | B | D1 | Last item's padding-end 0 | 136 → 112 |
| 1.10 | Two lines per item | Home: a rule above each item and a dotted leader | `PricingMenu.svelte` ledger plus default leader | Lines and edges | B | D5 | The ledger draws its rules only | Two lines → one |
| 1.11 | Item type sizes | Home, 1280: names 34.6 px, prices 38.4 px, both off-token, under a 48 px heading | Display style: `text.h2 × 0.72` and `× 0.8` from 30rem | Type | A2 | D4 | Names and prices `text.h3` at every width | 34.6 / 38.4 → 23 / 23 |
| 1.12 | Process | None | None | Process | None | None | Each finding now names its gate; a change to the review process itself becomes an issue in this repository | None |

## Round 2: Gate B, 2026-12-15, `dc4fc0a9`

The author looked at the footer of the Business kit's home again.

### Notes

- The footer's top padding needs another look.
- The site name in the footer is far too big.
- Everything under Explore and Contact is the size of body text, which is too big for a footer.
- These are the changes already made to Broadsheet's footer; apply the same ones.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 2.1 | Top padding | Home, 1280: 48 under the fold, less than half a section's room; round 1's 1.6 had evened it with the bottom instead | Kit footer `paddingBlock: space.2xl` | Rhythm | A2 | D9 | `space.section` in the component; the kits' paddings removed | 48 → 105 (64 at 360) |
| 2.2 | Footer name larger than the header's | Home, 1280: 61.9 px against 30; Journal 43.2 | `.footer__name` at `text.h1`; Journal's `text.h2` override | Type | A2 | D9 | `text.h3` on every kit | 61.9 → 23 px |
| 2.3 | Links at body size | Every kit: links 17 px, 39 apart (51 on a phone); tagline 20.6 to 23 px | `.footer__list` at `text.body`, `.footer__tagline` at `text.lead`; kit overrides at `text.h3` | Type | A2 | D9 | `text.small`, 44 px rows | 17 → 14 px; 39 → 44 apart |
| 2.4 | The copyright's strip | Home, 1280: 48 to the hairline, 33 over the copyright, 48 under | Round 1's 1.6 | Rhythm | A2 | D9 | 0.75 of the top room, then `space.xl` twice; the line runs to 44em before it wraps | 48, 33, 48 → 79, 33, 32 |

Studio keeps its tagline at `text.h1`: there it is the page's closing line rather than a description under the name. The author has not yet seen it.

## Round 3: Gate B, 2026-12-15, `3aa320ec`

The author looked at round 2's footer.

### Notes

- Remove the current-page mark from the footer's menu, here and in Broadsheet.
- The footer is close, but its spacing is overdone.
- The name and the line under it are now too small.
- Broadsheet's footer does not look to have been copied exactly.
- If 44 px between links is too much, derive the new value from the theme's vertical rhythm, as a ratio of what it already uses, rather than from other sites.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 3.1 | Current page marked in the footer | Every kit: 2 px underline; Broadsheet: heavier weight and full ink | Both themes' `ShellFooter.svelte` | Lines and edges | A2 | D9 | Both rules removed; `aria-current` stays | Marked → unmarked |
| 3.2 | Spacing overdone | Home, 1280: top 105 under the fold; links 44 apart, a touch target and not a step of the scale; footer 585 px tall | Round 2's copy of Broadsheet's D3 | Rhythm | A2 | D9 | Two-thirds steps: 72, 48, 32, then 24 | 585 → 447 px tall |
| 3.3 | Name and tagline too small | Home, 1280: 23 and 14 px | Round 2: `text.h3`, `text.small` | Type | A2 | D9 | The header's name size; `text.lead` | 23 → 30 px; 14 → 20.6 px |
| 3.4 | Not an exact copy | Broadsheet: tagline and headings 16 px, four even columns; round 2: both 14 px, the brand in a wide first column | Foundation has no 16 px step | Type | None | D9 | Superseded by 3.2 and 3.3 | None |

## Round 4: Gate B, 2026-12-15, `631428dd`

### Notes

- The footer's tagline is now too big.
- The green strip over the footer: does a square edge belong where so much else is rounded? Keep it, and explain what it is.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 4.1 | Tagline too big | Home, 1280: 20.6 px, the size of a section's lead, under a 30 px name | Round 3: `text.lead` | Type | A2 | D9 | `text.body` | 20.6 → 17 px |
| 4.2 | The strip over the footer | Home: 28 px tall, edge to edge, a 28 px corner cut at its far end; the page's pictures and sections are square, only its buttons are rounded | `kits/business.ts`, `FOLD` | Purpose | B | D6 | Kept by the author's decision | Unchanged |

## Round 5: Gate B, 2026-12-15, `eb2c0cda`

### Notes

- The page needs a typography pass: the scale of everything, the headings above all, and whether their largest sizes are right.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 5.1 | Largest sizes | Home, 1920: opening 88, a size of its own over the 84 px token | Kit `fontSize` on MODEL_FIRST; `text.display` | Type | A2 | D4 | The kit's size removed; the token's largest lowered | 88 → 72 px |
| 5.2 | Section headings in three sizes | Home, 1280: 78, 61.9, 48 and 78 | Kit overrides at `text.display` and `text.h1` | Type | A2 | D4 | `text.h2` for every section heading, on every Business page | 78, 61.9, 48, 78 → 48 |
| 5.3 | The order flips on smaller windows | Home: opening 50.7 against the last heading's 57.9 at 768; 36 against 42 at 360 | The kit's own size and its phone step | Type | A2 | D4 | Both headings on the token steps | 50.7 / 57.9 → 54 / 38; 36 / 42 → 40 / 30 |
| 5.4 | About's opening at section size on a phone | About, 360: 32, the section headings' size | `HeroScreenshot.svelte`, narrow step at `text.h2` | Type | B | D4 | The narrow step at `text.h1` | 32 → 36 px |

## Round 6: Gate B, 2026-12-15, `e66a0e4a`

### Notes

- First visit: check the vertical rhythm, and the font sizes of its headings and the text under them.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 6.1 | A note's title is the size of a section heading | First visit, 1280: "A rough plan" 48 px, beside "Questions about the visit" at 48 | `MediaGuide.svelte`, `.guide__title` at `text.h2` | Type | B | D4 | `text.h3`, as a name in a list; Studio's lamp page follows | 48 → 23 px; 30 → 23 at 360 |
| 6.2 | More room over the opening than Home gives its words | First visit, 1280: 105 px under a header on the same ground; Home's words have 66 | `space.section` on the guide | Rhythm | B | D1 | `space.hero` in the kit | 105 → 66 px; 64 → 32 at 360 |
| 6.3 | The line under the opening heading sits closer than Home's | First visit and One room, 1280: 16 px; Home 24 | The components' `space.xs` gap and margin | Rhythm | B | D1 | One `OPENING_LEAD` in the kit, on both pages | 16 → 24 px |
| 6.4 | The note floats beside the photograph and moves when another is chosen | First visit, 1280: its line 120 px under the photograph's top, 94 for the second note | `.guide__spread`, centered | Alignment | B | D5 | The note starts level with the photograph | 120 / 94 → 0 px |
| 6.5 | The two columns line up at neither end | First visit, 1280: tops 14 px apart, headings 11, bottoms 15 | `visitList`, centered | Alignment | B | D5 | Columns the same height, headings on one line | 14 / 11 / 15 → 0 px |
| 6.6 | Extra room under the note on a phone | First visit, 360: 88 px before the ground changes, other sections 64 | The note's own end padding on top of the section's | Rhythm | B | D1 | No end padding on a note with none after it | 88 → 64 px |

Already right, and left alone: the opening heading (72 px), the line under it (20.6), section headings (48), body (17) and the checklist's notes (14); 105 px on each side of every section, and 48 from a heading to what it introduces.

## Round 7: Gate B, 2026-12-15, `cd30e654`

### Notes

- First visit's vertical rhythm is much better.
- The opening is 72 px, and the typography is still not right.
- The numbers on the photograph should not be underlined on hover; perhaps a lighter version of the chosen color. Benchmark the whole component: what it is called, whether there is another way between 1, 2 and 3, whether the numbers are easy to see, and whether the text is large enough.
- The space between "Before the doorbell rings" and "At home with you" is far too small.
- "Clear checks" should be smaller than the status beside it.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 7.1 | A page under Home opens as loudly as Home | First visit, One room, Whole house and About, 1280: 72 px | `text.display` in the kit and the floor plan; the hero's own size on About | Type | A2 | D4 | `text.h1` on all four | 72 → 58 px; 40 → 36 at 360 |
| 7.2 | Only the numbers lead to the other notes | First visit: one title of three showing | `MediaGuide.svelte` | Composition | B | D10 | Every title listed, numbered, and a button; one note open | 1 → 3 titles |
| 7.3 | A number is underlined on hover | First visit and Studio's lamp page | `.guide__pin:hover` | States | B | D10 | A 22% tint of the brand color, on the number and its title's number | Underline → tint |
| 7.4 | Numbers small on a wide picture and large on a phone | First visit: 14 px in a 44 px disc at both widths | `.guide__pin` | Type | B | D10 | 17 px in 40 at 1280; 14 in 32 at 360 | 14 / 44 → 17 / 40 |
| 7.5 | The checklist and the facts too close | First visit, 1280: 24 px | The grid's gutter | Rhythm | B | D1 | `space.2xl`, as between the photograph and its notes; two equal columns, on the questions' edges below | 24 → 48 px; 32 on a tablet |
| 7.6 | "Clear checks" as large as the status | First visit: 17 px both | `.checklist__reset` inherits | Type | B | D4 | `text.small`, on the status's baseline | 17 → 14 px |

The note text stays at `text.body` (17) under `text.h3` titles (23), the pair the price list uses.

## Round 8: Gate B, 2026-12-15, `afd6ad89`

### Notes

- Is a 12 px eyebrow the right ratio to the 58 px heading?
- The circles on the photograph do not match the circles beside it, because of the inner border.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 8.1 | The eyebrow is too small for what it opens | First visit, 1280: 12 px over 58, and under the 14 px notes lower down. Of the 13 other themes here, 12 set it larger (13 to 17 px) | `text.eyebrow` | Type | A2 | D4 | 14 px, the theme's small size; the larger step for Chinese, Japanese and Korean goes, since it was 13 | 12 → 14 px on every page |
| 8.2 | A file's format breaks in two at the new size | Showcase, 1280: "DOCX" on a 44 px tile | `BlockDownload.svelte` | Type | A2 | D4 | Lettering on the drawn page keeps 12 px | 2 lines → 1 |
| 8.3 | The same number is drawn two ways | First visit, 1280: 40 px with a pale ring outside its line on the photograph, 32 with no ring beside the title | `.guide__pin .guide__number` | Consistency | B | D10 | One circle in both places | 40 / 32 → 36 / 36 px; 32 / 32 at 360 |
| 8.4 | The open number is lost on dark green cloth once the ring goes | First visit, third note | Its place in `kits/business.ts` | Contrast | B | D10 | On the lampshade, which the note is about | 81, 56 → 78, 40 |

## Round 9: Gate B, 2026-12-15, `929e7053`

### Notes

- First visit is good. One room is next: the same spacing and type checks, before the author looks at it.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 9.1 | The table and the questions under it start on different edges | One room, 1280: 472 and 488 px; the same 16 px at 1440 and 1024 | The questions' column gap, `space.3xl` beside the table's `space.2xl` | Alignment | B | D5 | `space.2xl` in both | 16 → 0 px |
| 9.2 | Column headings in a size the theme does not have | One room: 15.6 px between 14 and 17 | The table's own 0.92em | Type | B | D4 | `text.small` | 15.6 → 14 px |
| 9.3 | A vertical line crosses a table of three columns | One room, every width | The edge the values scroll under, on a table that never scrolls | Composition | B | D6 | No edge at three columns or fewer with short row headings | 1 → 0 lines |
| 9.4 | The handle between the two pictures has a double outline, and its line has five strips | One room, Studio's light study, Journal's at home | `MediaCompare.svelte` | Consistency | B | D10 | One thin outline on both; the three kits color the line as the handle. The setting still starts at the accent, which a new theme's plain slider needs | 2 → 1 outlines |
| 9.5 | Questions open by an arrow on one page and a plus on the next | First visit; One room, Whole house and Contact | `marker` | Consistency | B | D6 | The arrow on all four, as approved on First visit | 2 → 1 markers |

Already right, and left alone: the opening heading (58 px), section headings (48), the line under each (20.6) and 105 px on each side of every section; 64 at 360.

## Round 10: Gate B, 2026-12-15, `f1f228fa`

### Notes

- One room is fine. The dot between "One room" and "From $1,900" is used too heavily and reads as machine-written.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 10.1 | Facts joined by a middle dot | First visit and One room's eyebrows, Studio's evening choices, the sample window title, the header's notice | Kit copy, defaults, fixtures and the assistant's examples; a dot drawn by the header | Copy | B | D11 | One phrase, with no punctuation in an eyebrow; space before the notice's link | 6 → 0 in the previews' text |

The dot in a browser tab's title comes from the app, between the page and the site name, and is not the theme's.

`static-html.json` is brought up to date for the nine sections changed since round 1. Their scripts are unchanged; each has the same size and text with JavaScript on and off, on every page of the four previews at 1280 and 360 px.

## Round 11: Gate B, 2026-12-15, `2e4401dd`

### Notes

- Whole house is next: the same spacing and type checks, before the author looks at it.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 11.1 | More room over the opening than First visit gives its words | Whole house, 1280: 105 px under a header on the same ground | `layout.split` at `space.section`, in `patterns/floor-plan.ts` | Rhythm | B | D1 | `space.hero` | 105 → 66 px; 64 → 32 at 360 |
| 11.2 | The opening's words sit at one even distance | Whole house, 1280: eyebrow to heading 24 px, 8 on every other heading; lead to button 24, 32 under the closing lead | One `space.lg` gap for all four | Rhythm | B | D1, D8 | The distances the other sections use | 24 → 8 px; 24 → 32 |
| 11.3 | The opening's lead is darker than First visit's | Whole house: the page's ink, not the muted color | No color set | Type | B | D4 | `color.muted` | Ink → muted |
| 11.4 | The arrow of an open step points at a corner | Every site with this section: turned 225 degrees | The base stylesheet turns an icon in an open summary 45 degrees, for a plus | States | B | None | The arrow opts out; the base rule weighs one class, so it can. `tests/open-arrow.test.ts` | 225 → 180 degrees |
| 11.5 | The steps are numbered, but nothing refers to the numbers | Whole house: 01 to 03 beside titles that already run through the day; they also push the titles 1 to 2 px out of line | `numbered` in the kit | Composition | B | D10 | No numbers; numbers stay for places on a picture | 3 → 0 |
| 11.6 | One picture on the page with round corners | Whole house: 10 px; 0 on Home, First visit and One room | `radius.picture` | Lines and edges | B | D5 | Square, as a setting in the kit | 10 → 0 px |
| 11.7 | The floor plan has hairlines between furniture and walls, and its mat runs through the front door | Whole house, every width | Edges that only met, on a turned plan; the mat started before the door | Composition | B | D6 | Pieces run into the wall; the mat lies inside the doorway | None left at 1280 and 360, at twice the pixels |
| 11.8 | The plan is close under the button on a phone | Whole house, 360: 24 px | `space.xl` between the stacked columns | Rhythm | B | D1 | `space.2xl` | 24 → 40 px |

Already right, and left alone: the opening heading (58 px), section headings (48), the line under each (20.6) and 105 px on each side of every other section; 64 at 360. The questions start on the same edge as One room's (472 px).

## Round 12: Gate B, 2026-12-15, `73564cc4`

### Notes

- "Tell us where you live" is creepy.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 12.1 | The closing heading asks for the visitor's address | Whole house | Kit copy, and the line under it starts with the neighborhood | Copy | B | None | Both ask about the house | "Tell us where you live" → "Tell us about the house" |

## Round 13: Gate B, 2026-12-15, `ec3343c6`

### Notes

- Compare the checklist card on First visit with the open step on Whole house. Are those two styles for something that should match?

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 13.1 | The open step is a card, but not drawn like the others | Whole house, 1280: a green line and a shadow; 16 px at the sides and 12 over the title. Every other card has the tan line, no shadow and at least 24 px | `content.steps-media`'s own outline, shadow and padding | Lines and edges | B | D5 | `border.default`, no shadow, `space.lg` inside; closed rows keep the same inset, so the titles stay in line | 16 and 12 → 24 px; 360: 12 → 24 px |

## Round 14: Gate B, 2026-12-16, `7ded6c63`

### Notes

- The opening of Whole house's steps is messy at first glance. The space under the heading is probably right. Find out what's wrong and report back.
- We don't usually underline headings on hover, as "Breakfast at the counter" does.
- Check whether Broadsheet's accordion arrows take the text color or the heading color, and match it here.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 14.1 | The words sit on the photo as if they belong to it, and the right half over the steps is empty | Whole house, 1280: the heading ends 8 px past the photo's edge (624 and 616); words over the photo for 184 px with nothing beside them | `content.steps-media` sets the opening over both columns | Composition | B | D13 (new) | Drawn with the words over the steps and the photo beside both, as Broadsheet's D34 has it | Built in round 15 |
| 14.2 | Headings are underlined under the pointer | The steps' titles, post titles, people's names, product and collection names | Each component's own hover | States | B | D12 (new) | The link color, no underline | 8 components and the Journal home's earlier notes |
| 14.3 | The question list's arrow is gray and the steps' arrow is ink | Whole house: rgb(86, 90, 80) and rgb(27, 36, 32) beside titles in ink | `faq.list`'s `color.muted` | Type | B | D12 (new) | The question's own color | Gray → ink |

## Round 15: Gate B, 2026-12-16, `ce5cb2c1`

### Notes

- One room's table, "Your part in the design", could be closer to the theme's own style. Benchmark it.
- Build both: the steps with the words over them, and table version A.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 15.1 | The steps' opening sits over the photo, not over the steps (14.1) | Whole house, 1280: the opening from 40 px, the steps from 664 | `content.steps-media` | Composition | B | D13 (new) | One column for the opening and steps; the photo square, 4:3 on a phone | Opening 40 → 664 px; section 826 → 786 px tall |
| 15.2 | The table uses none of the theme's serif or green, and has the page's only heavy black line | One room, 1280: 2 px under the column names; row names 17 px in the text font | The shared table's own look | Type | B | D14 (new) | Ruled like the price list; weeks in `text.h3`; labels in the link color; "We bring" muted | Line 2 → 1 px; weeks 17 → 23 px, 19 at 360 |
| 15.3 | The table has a second title under the section's own | One room: "Your part in the design" beside "Three weeks, three decisions" | Kit copy | Composition | B | None | The section's heading names the table, for screen readers too | 2 → 1 |

## Round 16: Gate B, 2026-12-16, `9249f4a2`

About, read against the decisions the first four pages settled.

### Notes

- Yes, start About.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 16.1 | The opening starts higher than the other pages' | About, 1280 and 360: 48 px above it at both, where First visit and Whole house have 66 and 32 | Kit styles | Rhythm | B | D1 | `space.hero` | 48 → 66 px; 48 → 32 at 360 |
| 16.2 | "So we cut another one." is as large as the page's heading | 1280: 58 px both. 360: 28 px, a size nothing else has | Kit styles | Type | B | D4 | `text.h2` | 58 → 48 px; 28 → 30 at 360 |
| 16.3 | "Our first table" is set in a size of its own | 1280: 24 px | Kit styles | Type | B | D4 | `text.lead` | 24 → 20.6 px |
| 16.4 | The two photos of the model have rounded corners; every other photo in the kit is square | 10 px at every width | The gallery's default | Shape | B | None | Square | 10 → 0 px |
| 16.5 | The invitation is drawn by hand, not with the one the other pages end on | 1280: 72 px above and below, where they have 105; lead 16 px under its heading, where they have 24 | Kit | Rhythm | B | D1, D8 | The shared invitation | 72 → 105 px; 16 → 24 |
| 16.6 | Two sections sit closer together on a phone than the rest | 360: 48 px, where every other section has 64 | Kit styles | Rhythm | B | D1 | `space.section` | 48 → 64 px |
| 16.7 | Below the widest screens the three people run together as one paragraph | 768 and 360: the second name starts mid-line | Kit | Composition | B | None | Each person starts a line, `space.sm` apart | Names that start a line at 360: 1 → 3 of 3 |

## Round 17: Gate B, 2026-12-16, `9d05a54c`

### Notes

- About's layout does not work. Go with version A.
- Report the color of the horizontal lines, such as those in "How we work".

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 17.1 | About never says who the studio is, sets its three people in one large sentence and leaves out their portraits | 14 studios' About pages, mostly interior designers: all say who they are in the first words or under the first picture, 11 show portraits with names, none names its team in a sentence | Kit | Composition | B | Picked by the author from two versions | Words beside the team's photo, three portraits, how they work as a ruled list, the shared invitation | 5 sections → 4 |
| 17.2 | In words beside a picture, square corners set on the picture do not show | `content.media`, every width: 0 px set, 10 px drawn | The wrapper round the picture had corners of its own | Shape | B | None | The wrapper has none | 10 → 0 px |
| 17.3 | Lines of the same kind come in different shades | 1280, contrast with the ground: questions and facts 1.32, "How we work" and tables 1.56, price list 1.55, the numbered photo's list 1.88 | Each section's own mix | Lines | B | D15 | Round 18 | See 18.1 |

## Round 18: Gate B, 2026-12-16, `73ef0f92`

### Notes

- Pick one line shade for the whole theme. Version 2 of five.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 18.1 | Dividing lines come in different shades | 12 to 30% of the text color between sections; `How we work` 22%, questions 14%, the numbered photo's list 30% | Each section's own mix | Lines | B | D15 (new) | One shade | 12 to 30 → 14% |
| 18.2 | Two dividing lines are in the full text color | The line under a price list's category in the reading layout, and the one over the first call in the studio home layout | `pricing.menu`, `layouts/homes.ts` | Lines | B | D15 | The same shade | 100 → 14% |

## Round 19: Gate B, 2026-12-16, `c0865a1e`

### Notes

- Contact: go with version A of three.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 19.1 | Contact opens on a line that does not say what the page is, and the form starts below the first screen | 1280: heading 128 px, form heading at 1061 px. 14 interior studios' contact pages: most are one or two screens, with a plain heading and the details or the form near the top | Kit | Composition | B | Picked by the author from three versions | "Get in touch", the details and the form side by side; the door to look for is in the line under the heading | Heading 128 → 58 px; form at 1061 → 142 px |
| 19.2 | The form's question and the worktop drawn beside it need working out, and First visit's photograph and list are repeated | Contact, every width | Kit | Composition | B | 19.1 | Left out | 6 sections → 3 |

## Round 20: Gate B, 2026-12-16, `8e830352`

### Notes

- What is the drawing on the missing page?

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 20.1 | The missing page opens on a plan of a door in a wall, which does not read as one, and the heading starts below it | `/sdfsd/` in all three kits, 1280: heading at 396 px; 360: 278 px | `base.css.ts`, `.so-not-found` | Composition | B | D1 | No drawing; the heading opens where Contact's does | 396 → 142 px; 278 → 108 px |

## Round 21: Gate B, 2026-12-16, `7f3da02a`

### Notes

- Studio's home: go with version A of two for the questions.
- The opening is not a pattern I know: a heading under the header on the same color, then the two photos, then a button beneath with less space above it than below.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 21.1 | Home opens on a heading, with the photos under it and the button under those | 15 interior studios' home pages: 14 open on a photo straight under the menu, none on a heading | Kit | Composition | B | The author's note | Photos first, then one row with the heading, who the studio is and the button, with the same space above and below | The whole opening fits a 1280 × 800 screen |
| 21.2 | Home does not say it is an interior design studio until the copyright line | Home, every width | Kit | Copy | B | None | "We are interior designers" opens the line beside the heading | Footer → first screen |
| 21.3 | Four headings in a row are the same size as the page's | 1280: 86 px | Kit styles | Type | B | D4 | `text.h1` for the page's, `text.h2` for the sections', `text.h3` for the questions | 86 → 67, 52 and 23 px |
| 21.4 | The questions have no heading, and their photos come in three shapes | Home, 1280 | Kit | Composition | B | Picked by the author from two versions | "What we ask first" over three photos of one shape, on a dark ground | 3 shapes → 1 |
| 21.5 | The yellow invitation has rounded corners; every photo in the kit is square | Home, every width | The banner's default | Shape | B | None | Square, then a band in round 22 | Rounded → 0 px |
| 21.6 | The footer's line, "Tell us when you are usually home. We will come then.", reads wrongly, and is as large as a page heading | Every Studio page | Kit | Copy, type | B | D4 | "Rooms planned around the time of day you use them.", `text.lead` | 67 → 21 px |

## Round 22: Gate B, 2026-12-16, `cb8f8e3e`

### Notes

- Studio's home: the line beside the heading is poor English.
- The three columns under "What we ask first" should be the same length.
- The link at the bottom left is lost. Try it at the top right.
- Not keen on "Which hour is yours?", with everything at the left of a wide panel. Does anyone else do it?

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 22.1 | The line beside the heading is two flat sentences | Home | Kit | Copy | B | None | "We design interiors around the hours you keep, from breakfast in the sun to supper by lamplight." | 2 sentences → 1 |
| 22.2 | The three questions and their answers run to different lengths | Home, 1280: questions 1, 2 and 1 lines, answers 3, 3 and 2 | Kit | Copy | B | None | Each question on one line, each answer the same number of lines | 1280: 1 and 3 lines in every column |
| 22.3 | The link to Process sits alone under the first column | Home, 1280 | Kit | Composition | B | The author's note | Level with the heading, at the right edge; under the heading on a phone | Bottom left → top right |
| 22.4 | The invitation's words sit at the left of a wide box | Home, 1280. 17 sites' calls to action: 12 centre their words, 3 start at the left with something at the right, 2 (Stripe and Robot.com) start at the left with the rest empty | `cta.banner` in a panel | Composition | B | D8 | The edge to edge band that Business ends on, so the words share the page's left edge | Words 72 px in from the edge → on it |
| 22.5 | "Which hour is yours?" needs working out | Home | Kit | Copy | B | None | "Which room shall we start with?" | |

## Round 23: Gate B, 2026-12-16, `4184b02b`

### Notes

- Studio's footer has two columns under one heading. Do others do that? Then: one column.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 23.1 | The footer's links split into two columns under one heading, with nothing above the second | Studio, 1280: seven links, split four and three; Business and Journal have six and do not split. 31 sites' footers: 28 keep one column under each heading, 2 (Giga and Heron AI) split one as ours did | `shell.footer`, which split a list of seven or more from desktop up | Composition | B | D9 | The rule removed: one column under each heading from tablet up, however many links. A phone still sets them two to a row | Studio's footer at 1280: 355 → 451 px tall |

## Round 24: Gate B, 2026-12-16, `648f02df`

### Notes

- The line and the button at the right of Studio's opening are jammed in, with dead space at the left. See what other interior studios do.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 24.1 | Under the photos, the heading is one line and the line and button beside it are four, so the left of the row is empty | Home, 1280: heading 71 px tall, the words beside it 170. 7 interior studios set words alone under their opening photo: 5 center them (Studio McGee, deVOL, Plain English, Studio Raymond, Nicole Hollis), 1 starts at the left (Landed), 1 sets two columns (Studio Peake, whose heading is four lines, as tall as its text) | Kit | Composition | B | D8 | Heading, line and button centered, in that order, at every width | 99 px empty under the heading → none |
| 24.2 | Stacked, the words push the button off a small laptop's first screen | Home, 1280 × 800: button's foot at 845 px | Kit | Rhythm | B | None | Photos at most 54% of the window's height, where they had 62% | 845 → 781 px |

## Round 25: Gate B, 2026-12-16, after round 24

### Notes

- The alignment has no rhythm down the page: the menu runs left to right, the opening is centered, the questions run left to right, the invitation sits at the left.
- The link to Process at the top right does not work. Center "What we ask first", with the link centered under the three questions.
- Both invitations as a usual call to action: heading, the line under it, the button at the right. Bottom or middle, whichever the benchmark favors.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 25.1 | Each section is set on its own, with no order from one to the next | Home, 1280: four alignments in five sections | Kit, rounds 22 to 24 | Composition | B | The author's note | Left to right, centered, left to right: the questions are the one centered section, between two invitations set alike | 4 alignments → 2 |
| 25.2 | The two invitations share nothing | Home. 6 sites set the button beside the words (ClassPass, Norma, Lattice, Duolingo, Teak, Sunday): all 6 level with the middle, none at the bottom | Kit | Composition | B | D8, with an exception | Heading, line and button at the right in both; stacked on a phone, buttons full width | At nine widths, 1920 to 360: the same left edge, right edge and 24 px under the heading |
| 25.3 | The link to Process sits at the top right, away from what it follows | Home, 1280 | Kit, 22.3 | Composition | B | The author's note | Centered under the questions; heading, questions and answers centered with it | Top right → under the three |
| 25.4 | The compact call to action sets its button beside the words on desktop only | `cta.banner`, 768: stacked, with the right half empty | `cta.banner` compact layout | Composition | B | None | Beside them from tablet up, and under them where they do not fit | 1024 → 768 px |
| 25.5 | One row under the photos leaves them room to grow | Home, 1280 × 800 | Kit, 24.2 | Rhythm | B | None | Photos at most 58% of the window's height | 54 → 58%; the opening still ends on the first screen |

## Round 26: Gate B, 2026-12-16, `86706fd0`

### Notes

- Studio's home was fixed one section at a time and never came together. Design the whole page around one idea, in two versions, and pick one.
- "After dark" picked, over a page that pinned its title beside six rooms from 7am to 11pm.
- Its vertical rhythm makes no sense: why does the button stand where it does from the hero's end?

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 26.1 | Five sections, each with its own layout, and the invitation's heading too large | Home, 1280: closing heading 52 px in a band of its own | Kit, rounds 21 to 25 | Composition | B | The author's pick | A new page: the open door with the title on it, the corner at two hours, the house, the last lamp. One line five twelfths in, shared by every block | 2 alignments → 1 line |
| 26.2 | The hero's button stands an arbitrary distance from the hero's end | Home, 1280: 48 px above the edge, 113 below it | Kit | Rhythm | B | The author's note | One section on both sides of the edge; the title also leaves the lit steps for the dark wall | 48 → 112 px |
| 26.3 | Distances between groups inside a block follow no rule | Home, 1280: 84 px from the link to the morning picture, 32 from the stair to its heading, 32 and 24 above the two buttons | Kit | Rhythm | B | None | Four steps: a section between blocks, 2xl between groups, lg above a button, md from a picture to its caption | 84 and 32 → 48; 32 → 24 |
| 26.4 | The last block stands further from the footer than from the block before it | Home, 1280: 112 px above it, 184 to the footer's first line | Kit and `shell.footer` | Rhythm | B | None | The section less the space the footer already holds | 184 → 112 px |
| 26.5 | The two corner pictures end at different heights on a tablet | Home, 768: one caption takes three lines, the other two | Kit | Alignment | B | None | Both captions hold three lines | 27 px apart → level |
| 26.6 | On a phone the statement stands as close to the hero as to its own picture | Home, 360: 48 px on both sides | Kit | Rhythm | B | None | One section after the hero | 48 → 68 px |

## Round 27: Gate B, 2026-12-16, `d59c783f`

### Notes

- Reconcile the space under "One house, from the stair at seven in the morning" with the space above the footer.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 27.1 | The house's heading ends well above the words beside it, so the space over the lamp looks far larger than the space under it | Home, 1280: 198 px from the heading to the lamp, 112 from the lamp to the footer's first line | Kit, 26.4 | Rhythm | B | None | The link stands under its heading, so both columns end together, and the empty part of its tap area is not counted | Letters to lamp and lamp to the footer's letters: level at six widths, 1920 to 360 |

## Round 28: Gate B, 2026-12-17, `effb2034`

### Notes

- Studio's home is done; Work next, the whole page before its spacing.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 28.1 | The same centered stack four times, sharing nothing with Home | Work, 1280: four sections, one layout | Kit | Composition | B | Round 26's line | Words then picture at every hour, on Home's line: wide at seven and after dark, split at noon and dusk | 1 layout four times → 2, as a pair inside a pair |
| 28.2 | The pictures shrink down the page, so the widest photograph is shown the smallest | Work, 1280: the dining table 410 px wide | Kit | Composition | B | None | Across the window, as the stair is | 410 → 1280 px |
| 28.3 | The grounds fade into each other behind the pictures, and the mix is muddy | Work: sand into blue | Kit | Color | B | None | One flat ground to each hour | 3 fades → none |
| 28.4 | Nothing says what Ashford is | Work: the first line is about the sun | Kit | Copy | B | None | "One family house, planned by the hour." opens the page; the headings name the hour and the thing | No mention → first line |
| 28.5 | The closing asks for two things | Work: a button and a link to the light study | Kit | Composition | B | D8, with an exception | The link stands with the lamp it is about; the closing is a heading, a line and one button | 2 → 1 |
| 28.6 | Distances differ from Home's | Work, 1280: 72 px between blocks | Kit | Rhythm | B | Round 26's four steps | A section between blocks and on both sides of a ground's edge, 2xl from words to a wide picture | 72 → 112 px |

## Round 29: Gate B, 2026-12-17, `8783a391`

### Notes

- Has anyone seen a page open like this: a solid masthead, a gap, then the heading? It looks like a flyer with a masthead put on top.
- Work is not different enough from Home.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 29.1 | A dark masthead, an empty pale band, then the heading over the picture | Work, 1280: 112 px of empty ground under the masthead. 11 studios' project pages: 7 open on a picture across the window (Studio McGee, Studio Peake, Nicole Hollis, Ashe Leandro, Olson Kundig, Kelly Wearstler, Studioilse), 2 on one set in under the menu (Plain English, deVOL), 1 on a picture beside words (Rose Uniacke), 1 on a small centered title (Roman and Williams). None opens on a band | Round 28 | Composition | B | None | The picture beside the words, from the masthead to the foot of the window. Not across it, which is how Home opens | 112 → 0 px |
| 29.2 | Work shares Home's line, two of its pictures and its dark grounds | Work and Home, 1280 | Round 28 | Composition | B | Replaces round 28's layout | Split down the middle, sides changing at each hour; daylight grounds until the last picture; the living room at four in place of the front door. The stair stays on both, as Home's way to this house | 2 shared pictures → 1 |
| 29.3 | The closing is a strip of its own under another strip | Work, 1280 | Round 28 | Composition | B | D8 | Beside the last hour's words, on the same middle line, the button under its line | 2 strips → 1 |
| 29.4 | On a tablet the opening runs nearly the whole height of the screen | Work, 768: 948 px tall | This round | Rhythm | B | None | Three quarters of the window's width | 948 → 576 px |

## Round 30: Gate B, 2026-12-17, `86f44569`

### Notes

- The footer: is the ratio between the site's title and the text below it correct?
- "After dark, one lamp" runs at the size of a heading with a row to itself.

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 30.1 | Studio's tagline is larger than the other kits' | Footer, 1280: title 30 px over 20.6, 1.5 to 1; Business and Journal 30 over 17, 1.8 to 1 | A Studio override kept from round 21, against the round 4 decision | Type | A2 | D9 | Override removed, size and color both | 20.6 → 17 px |
| 30.2 | The site's title is set in two weights on one page | Studio: 460 in the header, 500 in the footer | `shell.footer` takes `text.h3`'s weight, the header `text.h2`'s | Type | A2 | D9 | The header's weight and tracking in every kit | 500 → 460; Business 560 → 530 |
| 30.3 | Two headings share a row at the size of one | Work, 1280: 52 px, as "At four, the living room" | Round 29 | Type | B | None | A step down for both, with body text under them | 52 → 40 px; 20.6 → 17 |
| 30.4 | "At noon, the / window seat" breaks inside the phrase | Work, 12 widths | Round 29 | Type | B | None | The line breaks after the comma, in both headings of the kind | After "the" → after the comma |

## Round 31: Gate A, 2026-12-17, `7b7dce77`

### Notes

- Is Work a portfolio page? What is it for, who is it for, and what would count as success?
- One call to action, at the bottom right.
- What was benchmarked?

### What the page is for

Hollis & Wren is a small practice that designs homes and small workplaces. Work is where a homeowner decides whether to trust it: has it done a place like mine, is it my taste, and can it do it more than once? It succeeds when they open a project and then get in touch.

### Benchmark

Rounds 28 and 29 compared how eleven studios open a single project, which is not this page. This round followed the Work, Projects, Portfolio or Interiors link on 17 residential studios' own sites.

| | Found |
|---|---|
| What it opens | 15 many projects, 1 a slideshow (Ashe Leandro), 1 a single project (Disc Interiors) |
| Columns, of the 15 | 8 three, 5 two, 1 picture and words in turn, 1 full-width pictures |
| Words on each | A name or a place. Elizabeth Roberts adds a sentence, Landed the style and the city |
| Opening | Straight into the pictures, with a small title or none |
| Invitation in the page | 3: Studio McGee two thirds down, Zoë Feldman and Elizabeth Roberts near the end |

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 31.1 | Work shows one house | Projects on the page: 1, against 4 to 34 in the benchmark | BRIEF.md planned it as one house through a day | Structure | A1 | D16 | Six projects, two to a row, in a collection of their own | 1 → 6 |
| 31.2 | A visitor with a workplace sees nothing for them | Workplaces: 0, though the footer names them | No picture of one | Structure | A1 | D16 | Harbor Yard, a workroom in a boat shed. Fifteen new photographs for five projects | 0 → 1 |
| 31.3 | The page's one invitation sits in the last row's right half | Work, 1280 | Round 29 | Structure | A1 | D16 | Across the whole window, after the last project and at the end of each project's page | Half → full width |
| 31.4 | The menu does not say where a project's page is | Every page under another, in the three kits | `shell.header` marked the exact page alone | Component | A2 | None | The section's link is marked on the pages under it | None → "Work" |

## Round 32: plain words on Work, and one gap under the header

Base `71d6e200`. The author's notes on Work: the opening line repeats itself and is not clear, "Show us your room" does not say what for, and the theme has no decided gap under the header for a page without a large picture.

### Benchmark

Fifteen residential studios' portfolio and contact pages, read for their wording.

| | Found |
|---|---|
| Line under the title | Most have none. Zoë Feldman and Rose Uniacke have one sentence |
| Names | The house or street, then what it is or where: "Kensington Townhouse", "Surrey, Hillside Edwardian, San Francisco" |
| What was done | Elizabeth Roberts says it in one sentence: a restoration, a gut renovation, a new house |
| Invitation | Always "project": "Have a project in mind?" (Studio Peake), "Start your project" (Katie Hodges), "Project inquiries" |

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 32.1 | The gap under the header differs from page to page | First words, picture or sheet, 1280: 24 to 105 px in the three kits | Each section and page set its own | Spacing | A2 | D17 | Every page, the index and the page layouts take `space.hero` | 24 to 105 → 66 |
| 32.2 | Work's opening line says "around" twice and not what the page is | Work | Round 31 | Copy | A1 | None | "We design homes and small workplaces in and near Millbrook. Here are some of our recent projects." A first version said "from one kitchen to a whole house", which the author turned down: most homes have one kitchen | Rewritten |
| 32.3 | The invitation does not say what it is for | Work and the six projects | Round 31 | Copy | A1 | None | "Have a project in mind?", then what to tell us and when we reply | Rewritten |
| 32.4 | A project's text describes a mood before the work | The six projects | Round 31 | Copy | A1 | None | Each gives the kind of place and where, who uses it and what was done | Rewritten |

Business's Whole house opens on a floor plan drawn in code, which starts at the same 66 px. The page layouts were checked by the test and not looked at in a browser.

## Round 33: Light study becomes Lighting, the studio's lighting service

Base `667dbce1`. Studio's Light study page, taken up after Work was agreed.

### What the page is for

A homeowner who is planning work wants to know whether the studio looks after the lighting, what they would get and when to ask. It succeeds when they get in touch before the electrician starts. The old page had a poetic title, a reading lamp, a checklist to try at home and a link to an evening at the studio. It never said what the studio does.

### Benchmark

Service pages of five companies that plan lighting for homes: John Cullen Lighting, Brilliant Lighting, David Village Lighting, Urban Lighting and Visual Comfort.

| | Found |
|---|---|
| Title | The service itself: "Lighting design", "Residential lighting design", "Lighting design service" |
| When to ask | Early, before the wiring: John Cullen, Brilliant, and David Village ("4-6 weeks before the electrical first fix") |
| What is included | A marked-up plan, a list of fittings and help on site: Urban Lighting, John Cullen and Visual Comfort |
| Examples | Room by room or project by project: Brilliant, John Cullen, David Village and Urban |
| Last thing | A request for a consultation or the project's details |

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 33.1 | The page does not say what is offered | Light study: sentences about the service, 0 | BRIEF.md had no job for it | Structure | A1 | None | Title, lead, rooms, "What you get" and an invitation. Page renamed Lighting, at `/lighting/` | 0 → a service page |
| 33.2 | It opens on the two pictures Home opens with | Home and Light study | Kit | Differentiation | A1 | None | A dining room by day and in the evening, taken from one position, the full width of the page | Shared → its own |
| 33.3 | Its one action is an evening at the studio | Light study | Kit | Structure | A1 | None | "Start a project", after a reason to ask early | Open studio → Contact |
| 33.4 | Nothing fills the right half beside a tall picture | Light study, 1280: about 400 px empty under three closed notes | `media.guide` | Composition | A2 | None | Three pictures of one height with the words under each | Removed |

Checked at eleven widths from 320 to 1920 for overflow, broken pictures, short last lines and small targets, with scripts off, and with the arrow keys on the slider.

## Round 34: Process says what happens, how long it takes and what it costs

Base `384b6c73`. Studio's Process page, taken up after Lighting was agreed.

### What the page is for

A homeowner who likes the work wants to know how a project runs before they get in touch: the stages, the time, the cost and who does what. It succeeds when they book the first visit. The old page named its stages after times of day, gave no length for the project, and spent its last screen on things to try in the dark.

### Benchmark

Process pages of five interior designers: Studio Sanders, Liz Levin Interiors, BGD, Studio McGee and TLC Interiors.

| | Found |
|---|---|
| Stage names | The work itself on four of the five: consultation, concept, design development, procurement, installation |
| Time and cost | Liz Levin gives the hourly rate and the usual number of hours; TLC gives the length of the first visit; Studio Sanders says two rounds of revisions are in the design fee |
| Questions | Studio McGee answers them on the same page, cost and length included |
| Last thing | A way to book the first conversation |

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 34.1 | The stages are called First light, Noon, Four o'clock and After dark | Process | Kit | Clarity | A1 | None | First visit, Design, Building work and Handover, each with its time under the name | 4 times of day → 4 stages |
| 34.2 | Nothing says how long a project takes | Process | Kit | Structure | A1 | None | Three to six months in the opening line, and a length for each stage | 0 → 5 lengths |
| 34.3 | The stages start below the first screen | Process, 1280 by 900: 797 px down | `hero.screenshot` at 5/2 | Composition | A2 | None | The picture is 3/1 from tablet up | 797 → 752 px |
| 34.4 | The first stage starts 8 px left of the heading | Process, 1280: 32 and 40 px | Kit | Alignment | A2 | None | Each stage starts one page gutter in | 32 → 40 px |
| 34.5 | The lead sits beside the heading and higher than it, unlike Work and Lighting | Process, 1280 | `hero.screenshot` | Consistency | A2 | None | Under the heading | Beside → under |
| 34.6 | The last screen is a set of instructions in two colors | Process, 1280 | Kit | Clarity | A1 | None | Four common questions, then "Book your first visit" | Removed |

Checked at eleven widths from 320 to 1920 for overflow, broken pictures, short last lines and small targets.

### The author's note after the round

The titles of Lighting and Process do not work on the left. Ten studios' service and process pages: six center the title (Jo Hamilton, TLC Interiors, BGD, FCI London, Light + Form, David Village Lighting), four set it left (Studio McGee, Brilliant Lighting, John Cullen Lighting, Studio Burntwood). Both titles are short and stand over a picture as wide as the page, so they are now centered on it, and so is "Change anything on the plan" (D18). Work keeps its title on the left, over its grid.

The leads were too narrow: balanced into two even lines, their text ran 583 px wide on Lighting and 489 on Process. Two pages lay theirs out as ours are, across the page under the title, in boxes 704 px (Brilliant Lighting) and 799 px wide (BGD). Ours is now 743 px and fills its first line. Three narrower ones do not compare: two stand in a column beside something else and one is set at 14 px.

The block was cramped too. From the title's baseline to the top of the lead's capitals, five pages leave 24, 43, 51, 58 and 80 px; ours left 35. Under the lead, Brilliant Lighting, the closest layout, leaves 89 px to its picture; ours left 41. Three spacings were compared on both pages. The middle one was chosen, 43 and 57 px: the looser one pulled the title and lead apart and pushed Process's stages down the first screen.

## Round 35: About says who the studio is and shows the three people

Base `32773e73`. Studio's About page, taken up after Lighting and Process were agreed.

### What the page is for

Someone who likes the work and is deciding whether to let the studio into their home wants to know who they would be dealing with. It succeeds when they trust the people enough to get in touch. The old page was a drawn lamp over a riddle, "We set the lamp when you are sitting down", with three names round a photograph of a table and no faces.

### Benchmark

Round 17's fourteen About pages, mostly interior designers: all say who they are in the first words or under the first picture, eleven show portraits with names. Studio pages listed on ArchiPro, 1stDibs and HGTV word it the same way: "We are a small and friendly team" with the founders named (Smyth & Smyth), "Meet the Team" with names and roles (Britt Design Group), the year and founder (Daf&Co).

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 35.1 | The page never says who the studio is | About | Kit | Clarity | A1 | None | "About Hollis & Wren", then "We are a small interior design studio in Millbrook" | 0 → first line |
| 35.2 | The three people have no faces and no roles | About | Kit | Structure | A1 | Round 17 | A portrait, name, role and what each does | 0 → 3 portraits |
| 35.3 | The opening is a drawing of a lamp | About, 1280: 860 px of drawn shade and light | Kit | Composition | A1 | The author's note on drawings | A photograph of the three at the studio table in the evening, made for this page | Drawing → photograph |
| 35.4 | The closing asks for two things in a band of its own | About | Kit | Structure | A1 | D8 | The studio and its evenings have a section of their own; the page ends on the shared invitation | 2 actions → 1 |
| 35.5 | The link to the evenings is pale orange on cream | About, 1280 | The link's default color | Contrast | A2 | None | The ground's own ink | Unreadable → dark |

New photograph: `team-evening.jpg`, the three people from the portraits at the round table under its lamp. Checked at eleven widths from 320 to 1920 for overflow, broken pictures, short last lines and small targets.

### The author's note after the round

Does the centered title mean "Meet the team" is centered too? Thirteen About pages, nine of which loaded: where the title above is centered, the team heading is centered too on Chrissy & Co, Studio Duggan and Jo Hamilton, and on Rebecca Winter below its centered statement. The one left heading under a centered title, Burntwood's, stands beside a photograph rather than over a grid. Where the title is on the left, the team heading is on the left as well (Up Studio, Nicola Harding). "Meet the team" is now centered over its portraits; the names and words under each stay at the left. Lighting's "How we light each room", over three photographs under a centered title, is centered for the same reason.

### Title leading

The author asked about the line height of "A seat at our table". Two attempts, a looser base leading and tighter titles in Studio, were both put back: the titles keep 1.04 and 1.06, and Studio's 1.045.

The six openings that use the gap under the header now carry its value as a fallback, so a site that hasn't set it still gets it.

## Round 36: Open studio, and Contact asks what a designer needs to know

### Open studio

- The three lists on the page (the evenings, the two pages to read first, the hours) had 16, 24 and 16 px above and below each row, from each component's default. All are 24 px.
- The page links in the list underlined on hover, where post and project titles change colour (D12). The list's titles now change colour as theirs do, in every kit.
- The form's fields were a faint fill with a line under each. Of twenty-seven forms on dark grounds (One Page Love, Mobbin, Landingfolio), eleven fill the field with no border, seven draw only a line, six outline a box and three set a white card. On a coloured ground Runner, Nike and Rox fill the field a step darker than it. The fields are now the page's darker blue, with no line; the edge shows on hover, focus or a mistake.
- The visit column set the address, its access note and the evenings' heading 28 px apart and all in one ink, so the note belonged to neither. The note now sits 8 px under the address in the muted ink, the evenings start 48 px below under a small label, and their notes are muted too.
- "Each evening stands on its own" became "You can come to one evening, or to all three."

### Contact

Every "Start a project" button leads here. The page asked "Which hour is yours?" over the four-window picture, with the hour of light as the first answer. Sixteen designers' contact pages, nine of which loaded with a form: all ask for a name, an email and a message; four ask what the work covers (one room to a whole house), four where the house is, three when the work should start, three for a phone, two for a budget. The page is now "Start a project", says what happens next (a reply in two working days, a first visit of two hours for a fixed $350), and asks how much of the house, where it is, when, and the rooms in the owner's words, then name, email and an optional phone. The fields match Open studio's. The phone and email under the form came down from a section heading's size to an item heading's. The gap between the opening words and the form went from 22 to 54 px, so the form no longer reads as part of the lead.

Contact, second pass: the centred title ran straight into full-size questions on the left. Of 30 contact sections on Mobbin and One Page Love, 13 put the title and intro beside the form (Savor, Oevra, Trawelt, Traced, Fiasco, Maxima, YLLW), 3 put the form in a card under a centred title (Hex, Aave, Ethiack), 4 keep a narrow form with small labels (Zendesk, Duna, UGLYCASH, NEON), and 4 stack everything on the left. None leads a centred intro into full-size questions. Contact now has the title, the visit, and the phone and email in one column and the questions in the other, on one ground that runs edge to edge; below desktop the questions go under the words. The separate "Prefer to talk it through" band is gone.
