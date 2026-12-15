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
| D1 | **Rhythm.** Items within a section `space.lg` to `space.2xl` apart; section to section `space.section` (64 px at 360 to 112 px at 1280); a ground change trims nothing, so a band has `space.section` on each side; the opening's picture meets the next section across `space.hero` plus a step | Seeded, inferred | None yet: DESIGN.md §3.3 | `tokens.ts` space tokens; the section components; `base.css.ts` | `measure.mjs` gaps on every kit page at 360, 768 and 1280. Now: three gaps are made of stacked paddings, not one rule (Journal home's form to footer 192 px at 1280, 144 px at 360; Business's lead to cta to footer 177 px; Studio's cta to footer 184 px) |
| D2 | **Measure.** Prose on `container.reading` (720 px); a lead 45 to 75 characters; section copy 40 to 65; the page on `container.content` (1200 px) inside `container.gutter` | Seeded, inferred | None yet: §3.1 defaults | `tokens.ts` container tokens; each component's max-width | `measure.mjs` widths at 360, 768 and 1280. Now: Business's opening lead is held to 826 px at 1280 (about 80 characters, over a lead's 75); Studio's 576 px (about 56) and Journal's 702 px (about 68) are inside |
| D3 | **Pairing.** A standfirst at least half its heading's measure, in an opening and a section's start | Seeded, inferred | None yet: foundations.md default | The hero and section-opening components | `measure.mjs` widths on every kit home at 1280 and 768 |
| D4 | **Type by role.** Body 17 px; lead 18 to 20.6 px; small 14 px; eyebrow 12 px; H3 23 px; H2, H1 and display on fluid steps (H1 38 to 62 px, display 42 to 78 px). Studio sets Fraunces lighter (460) and larger; Journal sets headings in Lora | Seeded, inferred | None yet: §3.1 | `tokens.ts` text tokens; each look's variation | `measure.mjs` type at 360 and 1280. Now: off-token sizes carry roles on every kit (Business's opening heading 84.5 px, prices 38.4 px, item names 34.6 px; the header name 30 px on all three; Journal's dates and notes at 19 to 24 px in Lora) |
| D5 | **Lines and edges.** Facts sit in ruled lists on the section's own ground (the brief's ledgers); an opening picture runs to the window's edge, unframed; header, sections and footer share `container.content`'s edges | Seeded from the brief | The brief | The ledger, hero and shell components | Review only |
| D6 | **Composition.** Each kit opens on its own idea (Business the card model under a one-line headline; Studio one corner at two hours under one line of title; Journal the open notebook), then runs on the section's own ground with dark bands for invitations; openings keep the start edge except the centred hero | Seeded from the brief | The brief | The kits (`kits/*.ts`) | Review only |
| D7 | **The header.** The bar is 76 px, the middle of one-row headers on comparable service and studio sites; the site name sits centered in it; its button is as tall as a menu link's box, and the menu marks a page one way, the short rule under the current page and under a link the pointer is on | Round 1, 1.1 to 1.3 | Synthesized from 5 one-row headers on interior, kitchen and studio sites at 1280: 70 to 100 px (median 76); header buttons 42 to 44 px | `components/shell.header/ShellHeader.svelte` | Review only |
| D8 | **An invitation's action.** The button follows the words it answers, under the lead on the same start edge, at every width, so the eye goes heading, lead, button | Round 1, 1.8 | 6 of 8 calls to action on service sites put the button under the copy; none set it at the band's far edge | `components/cta.banner/CtaBanner.svelte` (start layout); `components/hero.split/HeroSplit.svelte` (panorama) | `measure.mjs` gaps: lead to button `space.xl` |
| D9 | **The footer.** Reference matter under the page. It opens at `space.section`; the name is a sign-off at `text.h3`, smaller than the header's (23 px against 30); the tagline, links, headings and copyright are all `text.small`, the headings in full ink and the rest quieter; links are 44 px apart at every width; three quarters of the top room from the last link to the hairline, then `space.xl` above and below the copyright line. The Business fold takes its own height above all of it | Round 2, 2.1 to 2.4 | Broadsheet's D3 (its rounds 5 and 6: 12 footers and 16 unhurried sites at 1280, and the author's picks from drawn footers), on Foundation's tokens | `components/shell.footer/ShellFooter.svelte`; no kit sets the footer's padding or the name's size | Computed sizes and gaps on every kit and the showcase at 1920, 1280, 768 and 360 |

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
