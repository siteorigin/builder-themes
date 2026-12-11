# Waypost: review

The theme's design decisions, gate by gate. The Decisions section is pasted into every design review's brief for this
theme. Gate A2 (the usage map) is recorded as approved by the supplied specification; the author was not asked.

## Decisions

| ID | Decision: role, value, what the reader gains | From | Synthesis | Where it lives | Check |
|---|---|---|---|---|---|
| D1 | Rhythm: items within a section sit at `space.md` to `space.lg`; section to section at `space.section` (56 to 108 px), 44 to 56 px on City Residence; the one major break is the fact band lifted onto the panorama, with no gap above it. A reader meets the place, then its facts, as one block | A2 | spec: section spacing 88 to 112 desktop, 48 to 64 mobile | tokens.ts `space.section`; HeroPanorama.svelte, FactsBand.svelte | captures of every kit's home at 1280 and 360 |
| D2 | Measure: prose 60 to 70 characters in `container.reading` (720 px); a lead in a side rail at about 45 characters; fact values wrap, never truncate. A guest reads a room description without losing the line | A2 | spec: reading width 720 px | tokens.ts `container.reading`; ContentText.svelte | review only |
| D3 | Pairing: a title panel's lead is a third of its width beside the heading, from 1024 px; below that it stacks under it. The eye drops from the name of a place to what it offers | A2 | spec: panel beside the title | HeroPanorama.svelte | captures at 1280, 768, 360 |
| D4 | Type by role: display 40 to 84 px Playfair 500, H2 30 to 46, card heading 22 to 28, body 17 px Inter, facts and labels 12 to 16 px Inter. Titles carry character; facts stay legible at small sizes | A2 | spec type scale | tokens.ts `text.*` | foundations sheet |
| D5 | Lines and edges: a hairline closes a row or opens a rail, never boxes a card; the header, sections and footer share the 1280 px content edge. The page reads as ruled, not boxed | A2 | spec: hairlines over shadows | base.css.ts; every component | `lint:design` |
| D6 | Composition: pages open with a panorama (start-aligned panel, never text on the photograph), then facts, then the index, then practical detail, then one dark closing band; tones alternate default and muted, inverse only for the closing band and the footer | A2 | brief: overview to detail to enquiry | kits; collections/index.ts | captures of each kit |
| D7 | Honesty: every action says what it does ("Request availability"), a form never says a stay or property is reserved, renderings are labelled beside the image, and no proof is invented. A visitor is never misled about what a button commits to | A2 | spec: no fabricated proof | kits; booking.panel, notice.status | review only |
