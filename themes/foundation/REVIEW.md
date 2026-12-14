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
