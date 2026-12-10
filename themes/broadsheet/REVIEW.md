# Broadsheet: review

The theme's design decisions and the author's notes, gate by gate, with what the run made of them
(`.claude/skills/new-theme/references/owner-review.md`). The Decisions section is pasted into every design review's
brief for this theme.

## Decisions

An index: each decision lives in the code it governs (a token, a comment beside the component or stylesheet) and in
its check. The first come from the usage map at Gate A2, later ones from the author's notes. Each keeps its ID for
good; a changed decision is edited in place with the round that changed it.

D1 to D17 were approved at Gates A1 and A2 (reopened 2026-12-08 by rounds 1 to 4, approved again the same day, 004888d)
and applied to the whole theme in step 6 (below). D18 and D8's 18 px on phones were added in step 6, after that
approval (D8's sizes are the author's pick from page slices); neither has been before the author at a gate. Round 5
reopens others, named in its findings, and its design-loop re-score reopens D3 (the footer's 44 px touch rows below
1024 px or on any coarse pointer: DESIGN.md's touch targets, which the 24 px reading had missed). D1 to D10, D17 and D18 are the usage map (A2; D18 added in step 6, 2026-12-08, for the site grid); D11 is
the map's Composition line and changes the brief (A1 and A2); D12 to D16 change the brief (A1), with their values in
the map. Ranges come from reference synthesis (`owner-review.md`, step 4) on a **pool of 33 sites chosen for their fit
to this brief** (the product is writing; type-led; serif text; a publication's shell; paper surfaces; one colour),
each probed live and scored, 21 publications and 12 one-writer sites, found by name and checked by eye, not by
library search. Each value was measured on the page in those sites that carries the role, at 1280 and 390, after
fonts load. Counts below are of pool sites only; six structure-only sites (near misses on face or colour) are named
apart where they add a layout, and never counted in a value. Every value is decided by that synthesis, or by the brief where the brief's character puts it outside the range (D2's
one hairline), with the reason given. An earlier sample chosen by page type alone is superseded. Pages, addresses and images stay in the run's
working notes. Every check below runs at 360, 768 and 1280.

| ID | Decision: role, value, what the reader gains | From | Synthesis (the pool) | Where it lives | Check |
|---|---|---|---|---|---|
| D1 | **Rhythm, two tiers and the edges between grounds.** Entries within a section are `space.2xl` apart; a section's heading sits closer to its first entry than the entries sit to each other (`space.xl`), so the heading reads as the entries' own; section to section is `space.section`, after the page's lead as after any section, so the page has one section gap. A change of ground trims nothing: the section before a band ends at `space.section` and the band opens at `space.section` (D3), and only sections on one ground share one gap. Each gap is made by one of these and measured from the type | A2 (approved 2026-12-07, brief); round 5, 5.8 (the major break and the doubled ground gap withdrawn; heading to entry under entry to entry); round 6, 6.2, 6.4, 6.6 (the author: bands cramped; the trimmed ground edges withdrawn) | 20 pool fronts at 1280, 12 at 390, by glyphs: section gap 3 to 12 × body at 1280 (median 5.25; ours 5.3), 2.9 to 9.6 at 390; entry to entry 0.62 of it (ours 0.60); heading to first entry median 0.48 of it, smaller than entry to entry on 7 of 14, equal on 3 (ours 0.69, larger); after the lead median 1.0 (13 of 16 no larger; ours 1.46); across a ground change median about 1.07 (ours 1.92, only 2 pool sites reach 2). Round 6 sets that last range aside as the author's decision: the pool mixed news fronts with magazines, and the brief is an unhurried review | `tokens.ts` space tokens; `BRIEF.md` Alignment and rhythm; `base.css.ts` ground joins; the section components | `measure.mjs` (box) on every kit page and the showcase at 360, 768 and 1280: every gap made by one rule; the run's glyph profile (`r5/round5/rhythm/`, until a repo script) on every kit home at 360 and 1280: heading to first entry under entry to entry, after the lead within 10% of the section gap, across a ground change `space.section` on each side of the edge |
| D2 | **Rhythm, the masthead.** One hairline under the section row (the brief's character: no second line above the row), with `space.2xl` above the nameplate's glyphs and from them to the row's, and `space.xl` from the row's glyphs to the hairline, so the masthead is unhurried; while only the row is pinned it keeps `space.lg` above and below its glyphs, a third less and one step down the scale, and the page under it does not move; and the row reads as a line of its own between the name and the rule, not one seated on the rule; on a phone and a tablet the name has `space.lg` above and below its line | round 1, 1.1; round 5, 5.4; round 6, 6.13 (the author: too crammed; picked from drawn mastheads) and 6.15 (the pinned row a fraction tighter; picked from 1/8 to 1/2 off, drawn) | 9 pool rows, 1280, by glyphs: row to rule 0.83 to 2.27 of the row's cap height (median 1.36); every row that close to its rule (ours 1.15) has a second rule above it at the same distance, a framed band (7 of 9). With one rule below and open space above, lrb sets the row 2.1 cap heights off it (drift, structure-only, 1.5). Name to row 14 to 99 (median about 37). Round 6, the pool's unhurried sites: 0 to 48 px above the first row (n 14) and 7 to 84 between rows (n 8), the review nearest the brief at 32 and 84; the author's direction places ours above the middle | `ShellHeader.svelte` | `npm test` (`content.test.ts`, "Broadsheet's masthead"); `profile.mjs header` on every kit and the showcase at 768 and 1280: name to row and row to rule within 3 px of their tokens, from the baseline and the cap height (a descender is not counted) |
| D3 | **Rhythm, bands and the footer.** A band of another ground has the same space on both sides of its words, `space.section` inside each edge like any section (D1), larger than the gaps between its own rows, so it reads as one even block and never as stuffed. The footer is reference matter under the page: it opens at `space.section`, and its index is one size a step below body (`text.small` in the label face for links, in the footer's quieter ink with the tagline and the small print; headings in the links' face, sentence case, a step over them at `text.label` in full ink, `space.xl` above their first link), the name a sign-off smaller than the masthead's (the display face at `text.lead`'s size: 23 px against 42 at 1280, 19 against 20 on a phone) and the tagline `space.lg` under it smaller again (the reading face in italic at `text.label`'s 16 px and line height, about the links' x-height), the index's links 44 px from one to the next at every width (DESIGN.md's touch targets), its columns on the site grid across the whole container (D18: four equal spans of three columns, the name and tagline in the first, an index group in each of the others; a kit with fewer groups leaves the last spans empty), the copyright its last row, in an even strip of its own under one hairline: three quarters of the footer's top padding (0.75 of `space.section`) from the columns' glyphs to the hairline, then `space.xl`, about half of that, from the hairline to the copyright's and from the copyright's to the page's end | round 1, 1.13; round 2, 2.2; round 5, 5.5 (the author: clumsy, cheap, not premium); round 6, 6.4 to 6.6 (bands and footer cramped) and 6.9 to 6.12 and 6.16 to 6.18 (the author's picks from drawn footers) | 12 pool footers at 1280: links 0.64 to 1.0 of body (median 0.78, in a smaller face; ours 1.0 in the text serif); names 0.29 to 0.84 of the masthead's or 1.48 to 2.6 as a graphic (ours exactly 1.0); headings at or above their links' size on the footers that read as premium, smaller on some others (ours below); columns on an even grid across the container, at 219 to 400 px pitch (gutters 34 to 262 px; 170 to 260 on the footers that read as premium) (ours three columns in the right half at 108 and 181 px pitch); the hairline to the copyright over the columns to the hairline 0.42 to 0.86, the hairline to the copyright 15 to 35 px (ours 0.42 and 23 px; the decision's 24 over 36 is 0.67). Vertical padding is not short: ours 1.03 of the section gap against a median 0.58. Link pitch 1.53 to 3.81 of the link size (median 1.88; 14 px links at the 44 px touch rows the first pass gave are 3.1). Taglines on 5 of 12, 16 to 35 px (0.8 to 1.94 of body), no pattern. Round 6, 16 of the pool's unhurried sites at 1280: headings 0.8 to 1.0 of the links' size on the 6 with headed link groups (1.0 on 5), heading to first link over link to link 1.0 to 2.0 by glyphs (median 1.35; ours was 0.89, now 1.06; the author's own footers 0.81); link pitch 1.39 to 2.75 of the link size on 10 (median 2.15; ours was 2.0, now 3.1, between the pool and the author's own 3.8); a short description 0.8 to 1.0 of the links' size at a line height of 1.3 to 1.5 on 4 (ours was 1.43 and 1.6; now 0.92 by x-height, and 1.45). The author's own five footers in another theme, the reference for 6.16: links 53 px apart on desktop and 44 on a phone (ours 44 at both: at 56 the author found them too far apart), headings 16 px over 14 px links in a quieter ink, heading to first link 35 px by glyphs on desktop (ours 36), index to copyright 80 to 96 px (ours 110 with its hairline between); none rules off its copyright, and ours keeps its hairline because the brief gives the masthead and the footer one each (D9). The copyright's even strip is the author's pick over a full section edge under it, drawn side by side. Bands: the pool sets about 70 px above a ground edge and 44 below (13 fronts) | `IntroPage.svelte`, `CtaBanner.svelte`, every toned section; `ShellFooter.svelte` | `band.mjs` on every toned band at 768 and 1280: above over below 0.9 to 1.1 by glyphs; `profile.mjs footer` on every kit and the showcase at 360 and 1280: the three glyph gaps within 3 px of their tokens; `npm test` (`content.test.ts`, "Broadsheet's footer"): its edges, strip, tagline and headings on their tokens; computed styles: every link at `text.small`'s size and every heading at `text.label`'s, the name's size under the masthead nameplate's; the column edges on the grid's spans; review of the footer beside the pool sheet |
| D4 | **Measure, by role.** One reading measure, `container.reading` 40rem (640 px), holds running text that stands alone: article prose (about 76 characters on a median line of `text.body` at 20 px, with D8; on a phone, at 18 px, about 45), a standfirst or section lead (about 60 of `text.lead`), a form and an FAQ's answers. It is 0.54 of the container at 1280, inside the 0.44 to 0.74 of pool sites whose article column sits in a wider container. A heading in an opening follows D5. Text in a grid (a feature's copy, a bio, an index entry) takes its column; a title in a list runs 14 to 50 characters a line there; a caption takes its figure's width at `text.small`, except `content.media`'s rail caption, which takes the rail (the brief's move: apparatus beside a wide figure). No component sets a narrower cap of its own, so the page does not step wide, narrow, wide, narrow. On a phone each fills the column less the gutter. DESIGN.md caps paragraphs at 70 characters; Broadsheet departs for article prose because 21 of 27 pool sites set it longer and the median is 75 (siteorigin/builder-themes#102 proposes the rule by role) | round 1, 1.2, 1.5, 1.6, 1.7 | 27 pool articles, 1280: a median line holds 61 to 97 characters (median 75; 70 or under on 6: inference 61, knight 64, openphil 68, newsprint 69, practical and semafor 70); column 563 to 895 px (median 664); body 16 to 24 px (median 20). On 17 the column sits in a wider container at 0.44 to 0.74 of it (median 0.61), shared with the headline and figures, centred or pushed over by a rail; on 6 the page is one column and the container is the column (0.94 to 1.31); on 4 (fence, larb, lrb, thefp) the container was not read. Newsreader is narrow: 76 characters at 18 px is 578 px (0.48), so the body goes to 20 px (D8). 390: 37 to 56 characters (median 46), gutter 10 to 28 (median 18), and lawliberty's 40. Standfirsts 36 to 104 characters (median 59). Sign-up forms 310 to 770 px, and niemanlab's 1144, a band the container's width (median 515 of 15); FAQ 680 to 703 (2 sites). Index titles 14 to 50 (median 28). Captions 9 to 18 px (median 14) | `tokens.ts` `container.reading`; every component's text cap | `measure.mjs` widths at 360, 768 and 1280 on every kit page and the showcase: standalone running text at `container.reading`, grid text at its column, no narrower cap. Characters on a median line held by review at Gate B with the run's `span.mjs` count on a sample of each role, until a repo check counts them |
| D5 | **Pairing.** In a stacked opening, where the standfirst sits under the heading on one axis (`hero.centered`, `hero.screenshot`'s opening column, `intro.page`, a section's opening), the heading is no wider than 1.2 times the standfirst's measure (48rem over a 40rem standfirst), so the eye drops from the heading straight into the text under it. `hero.split` is not a stacked opening when it has no picture: its headline spans the page, and the rule does not apply | round 1, 1.2 | 10 pool heroes with a standfirst, 1280: heading over standfirst width 0.53 to 1.19 (median 0.89); the two near one width on 8. The cap, 1.2, is the pool's widest | `HeroCentered.svelte`, `HeroScreenshot.svelte`, `IntroPage.svelte`, every section opening | `measure.mjs` widths at 768 and 1280 on every kit home and the showcase's stacked openings: heading over standfirst at most 1.2 |
| D6 | **Type, the display size.** `text.display` tops out at 72 px at 1280, so a statement headline leads without filling the frame | round 1, 1.2, 1.3 | pool statement heroes 28 to 80 px (median 41, 6 sites), lead stories 30 to 72 (median 40, 14); DESIGN.md §3.1 48 to 72. 72 is the brief's "largest display size" for a statement, inside the range | `tokens.ts` `text.display` | `measure.mjs` type at 1280: display at most 72 |
| D7 | **Type, labels.** `text.eyebrow` owns the editorial labels in tracked capitals: kickers, categories, bylines and datelines, a stat's unit (a form's field label is D20). It is 14 px. In an opening (a section front, an article head, a section's one label) the heading stands 3 (`text.h2`) to 4.3 (`text.h1`) times its label, so the label reads at a glance. A byline is set in its headline's ink and its date a step quieter, in the ground's muted ink (`color.muted` on paper and the toned grounds; on the dark ground the muted ink its small print uses), lower in contrast than the byline, so the name reads first and the date after it. DESIGN.md §3.1 says 12 to 13: Broadsheet departs because the pool sits higher | round 1, 1.3, 1.9; round 5, 5.7 (the byline's ink, kept) | 23 pool article heads, 1280: labels 10.8 to 22 px (median 14), heading over label 1.6 to 5.3 (median 2.9); index-item labels 10 to 16 (median 13). Bylines on 20 pool sites: in the headline's ink on 12, grey on 6 (16 to 40 L* lighter), coloured on 2; three set the date a step lighter beside a headline-ink byline, as ours does | `tokens.ts` `text.eyebrow`; `BlogPosts.svelte`, `BlogFeatured.svelte` | `measure.mjs` type: every editorial label 14 px; in each opening, heading over its label 2.3 to 4.9; computed colour on every ground: each byline equals its headline's, each date in its ground's muted ink and lower in contrast against the ground than its byline; review |
| D8 | **Type, running sentences.** `text.body` is 20 px Newsreader on desktop and 18 px on a phone, rising with the viewport between (the author's pick from page slices, 2026-12-08), so a phone line keeps about 46 characters instead of falling to 40. A sentence the reader reads (an article, a card's excerpt, a feature's copy, a bio, a stat's context) is `text.body`, and a standfirst or section lead `text.lead`, each in the ground's primary reading ink: `color.text` on paper and the toned grounds, `color.on-inverse` on the dark ground; `text.small` in `color.muted` is for the small print: roles, captions, source notes, the copyright. Dates and bylines are labels (D7). So the reading face reads at the size and in the ink comparable publications set it | round 1, 1.4, 1.8, 1.9; round 2, 2.3; round 5, 5.10 (standfirsts out of the grey) | pool article body 16 to 24 px (median 20); teasers in the title's colour on 10 of 16. Standfirsts on 14 pool sites: the body's own ink on 9; the 5 lighter ones by 5 to 38 L*, only one (a rail quote) as far as ours (29 L*, 5.9:1 on `color.surface-alt`); the pool keeps 4.8 to 6.5:1 for captions, dates and notes | `tokens.ts` `text.body`; every component setting a standfirst or lead (`IntroPage`, `CtaBanner`, `HeroCentered`, `HeroSplit`, `HeroScreenshot`, `BlogFeatured`, `ContactForm`, `BlockSignup`, …) and those listed before | `measure.mjs` type: body 20 px at 1280 and 18 px at 360; no sentence over 40 characters in `text.small`; computed colour of every standfirst and lead on every kit page equals its ground's primary ink; review |
| D9 | **Lines and edges.** The masthead, every section and the footer share `container.content`'s two edges and its gutter, so the page has one frame. Hairlines are drawn in four places: under the masthead, under a table's head, between rows of a compact index without standfirsts, and over the footer's small print. A column rule parts two columns of running text. An underline is for links in prose and the section row's current, hovered and pressed link; a heading that is a link answers the pointer in the brand red alone, never an underline, so a headline stays a headline | A2 (brief); round 2, 2.1 (the author's decision) | the author's decision; House taste | `base.css.ts`; each heading link; `container.content` in every section | the masthead's, each section's and the footer's `container.content` box at 768 and 1280 read in the browser (held by review until a repo check reads them): one pair of edges; hover every heading link on every kit page and the showcase: no underline |
| D10 | **Edges, a field and its button.** A field and its button in one row are one object with one edge: the button a solid fill flush against or inside the field's edge, the two one height, never a fainter edge meeting a stronger one. A form not connected yet keeps that shape and says so in words above it | round 4, 4.3 | 19 pool forms, 1280: a row with a 3 to 20 px gap on 10, joined flush on 5, stacked on 3; filled buttons on 13; no filled button beside a heavier field; one height on 12. Joined is the brief's "one object"; at 390 joined forms stay joined | `BlockSignup.svelte`, `SiteSearch.svelte`, `base.css.ts` form hooks | review on every kit's sign-up and search at 360 and 1280, at rest, focused and not connected |
| D11 | **Composition, a front page** (A1 and A2). Read top to bottom: the masthead, then the page's one lead, then the next section at the ordinary section gap (D1). The lead is one of three: a statement hero (centred, no kicker), after which the section is an index whose newest entry is no larger than the section's heading (`text.h3` entries under a `text.h2` heading) and carries its category in its meta line; a lead story as the first section, carrying its section label, with more stories after it on the same ground; or, on a newsletter, the sign-up as the hero (the title, the standfirst and the field, one opening), followed by the issues as a dated index (the author's decision: the Builder's collection list keeps it current, where a whole issue on Home would need pasting by hand each week). Each later section opens once, with one line (a label or a heading), centred on the masthead's axis, and its entries start on their columns' edges. A section front (`intro.page`'s kicker, title and standfirst) is an inner page's lead, not a section's opening, and keeps its three parts. Runs of entries stay on the page's ground; the soft ground marks one section of another kind (how the work is done, a closing notice or sign-up); the dark ground is the footer's. On a phone, one start edge under a centred hero (D26) or title band (D29) | round 3, 3.2; round 4, 4.1 | 30 pool fronts at 1280 (one per site; a site can show two kinds): story-led 22, statement-led 6, a sign-up lead on 3 (craigmod, on his home and his newsletter page; tangle; benkuhn, inline in his statement), and burkeman's sign-up is his second section. After a lead story, more stories with no section opening on 12 of 16. One line per opening on all 22 fronts that have openings; no kicker over a section heading anywhere. Openings centred on 7, start 12, mixed 3; under a centred nameplate centred 6, start 4, mixed 2. The ground changes for a section of another kind on 11. After a sign-up lead, an index or archive of entries on 3 of 4 pages (craigmod's newsletter page, tangle, benkuhn; craigmod's home follows with a book), and after burkeman's a list of selected posts; the whole latest issue on none; one structure-only newsletter does the same | `BRIEF.md` "How a front page is built"; `BlogPosts.svelte`, every section opening; the kits' home pages | read every kit home top to bottom as ground, alignment and heading size at 360, 768 and 1280, against this line |
| D12 | **A statement hero carries no kicker**, nor does any hero that opens a Home: the masthead already names the publication, so the headline leads alone. A lead story, an article head and a section front keep their label. An inner page's front labels it with the page's own name as the menu gives it, so the reader knows where they are, and its heading says what the page offers ("Issues" over "The issues, and what is in them"); a label that names anything else is dropped | round 1, 1.3; round 5, 5.9 ("why Archive?": the label named the page differently from the menu); round 6, 6.1 ("Essay" over the front page's hero, from `hero.split`'s default) | pool: statement heroes, a kicker on 0 of 6; lead stories, a section label on 7 of 10 | `BRIEF.md` hero move; the kits' home heroes; the heroes' default eyebrows, all empty | `npm test` (`content.test.ts`): every kit's Home, every home layout and every hero's default; review |
| D13 | **The masthead's nameplate row is balanced and ranked** (A1, its composition; A2, its styling): the nameplate centred, a start side and an end side on the container's edges, each centred on the nameplate's height and of matched extent. Start: search as a magnifier icon about twice the neighbouring cap height, named for screen readers, and at most one utility link. End: at most one utility link, then the action as the outlined button (`so-btn--secondary`), so it reads as the masthead's one action without outweighing the nameplate. A utility link is set apart from the section row by case and weight together (sentence case, `text.small` at the label face's regular weight, against the row's tracked capitals at 650), and serves a task the row does not (search, the current issue, the newsletter or subscription, the feed, support), never a second door to a section the row already offers. On a phone the row keeps the nameplate, the menu button and the action | round 1, 1.12; round 3, 3.1; round 5, 5.1, 5.2, 5.3, 5.12 | 17 pool mastheads: search an icon on 8, icon and the word on 3, a word link alone on none. Utility links differ from the section row on 6 of 7, by case and weight together on 4. Filled actions 0.21 to 1.5 of the nameplate's cap height (median 0.85) and in a hue other than the darkest ink on 7 of 8, or an outlined pill (larb) or a coloured text link (thefp; nearly every phone masthead); ours, filled ink at 1.6 of the cap, is above every one. A utility link repeats a row destination on 1 of 7 (lamp's Subscribe); ours on 6 of 9. D17 keeps the core buttons, so the action changes style, not size | `BRIEF.md` shell move; `ShellHeader.svelte`; the kits' header props | a pixel profile of each side at 1280: extents within 20%, both centred on the nameplate within 3 px; computed styles on every kit: search an icon with an accessible name and no visible phrase, utility links sentence case at `text.small` and weight 400, the action `so-btn--secondary`; no utility link's destination in the section row (`tests/content.test.ts`); review |
| D14 | **Names without logos are a list**: one name a line, in columns, upright in the body face, grouped under a small heading where they group, so each reads as one place, not a run of marks | round 1, 1.10 | one pool site has a stockist list: two columns of plain names and towns at body size under italic region heads (fewer than 8; the earlier sample also set them as lists) | `BRIEF.md` logos move; `LogosStrip.svelte` | review at 360 and 1280 |
| D15 | **A quote in an article stays in its column.** A quotation in the text (`content.text`'s blockquote) is an extract: `text.body`, indented `space.lg` from the start edge, one body line above and below. A pull quote (`content.pullquote`) is `text.h3` in italic, its hanging mark may sit in the margin, its words do not. The margin note is withdrawn: the Builder's rich text has no aside, so a margin note is always a quote moved out of its text | round 1, 1.11 | 5 pool articles with quotes (fewer than 8): in the column on 5 of 5, none in the margin; extracts at 0.9 to 1.0 of the body, indented 22 to 27 px (one at 50), 24 to 32 above and below; the one pull quote 1.5× the body (1.38 at 390). Two structure-only sites agree. Ours: `text.h3` over 20 px body is 1.16×, under the one pull quote; Newsreader italic at 23.2 carries it, and Gate B looks at it on the essay | `BRIEF.md` content moves and review kit; `ContentText.svelte`, `ContentPullquote.svelte` | `measure.mjs` on the review kit's essay at 768 and 1280: quotes inside the column, extract size and indent on the tokens |
| D16 | **An item in a column of type carries one mark, its number**; the item's icon is not drawn, so a number is not doubled by a picture of the same item | round 4, 4.2 | pool: numbered runs on 6 sites, all numerals alone; no number with an icon anywhere | `BRIEF.md` features move; `FeaturesGrid.svelte` | review |
| D17 | **The buttons stay as they are**: the core buttons keep their shape, size and type (`text.button`, tracked capitals) | round 1, 1.15 | the author's decision | `base.css.ts` `.so-btn` | none: retained |
| D18 | **The site grid.** Sections lay out on `grid.columns` 12 with `grid.gutter` at `space.2xl` (56 px): twelve divides every grid the theme draws (2:1, two, three and four columns), and the gutter is the item tier (D1) across as well as down, so entries sit as far apart side by side as one above another. Where a column rule parts two columns, it sits in the gutter's middle | the Builder's site grid (siteorigin/builder#4894), new to the contract at 2026-12-08 | 20 pool fronts at 1280, the blank between side-by-side text columns: 20 to 112 px (median 42.5, middle half 24 to 73); 13 fronts have no side-by-side text columns. 56 sits in the middle half, on the upper side as the brief's unhurried rhythm asks (D1) | `tokens.ts` `grid.columns`, `grid.gutter` | `npm test` (`site-grid.test.ts`) writes both on the site root; review of a two- and three-column section at 1280 |
| D19 | **The parts of an opening.** In any opening (a section front, a page intro, an article head, a band with an action) the gaps stay even or open up going down, so each part reads as the next step: by box, label to heading `space.lg`, heading to standfirst `space.md`, standfirst to its action (a button or a field) `space.xl`; by glyphs that gives label to heading about 30 px (at least 1 × body, about 0.8 of the next gap), heading to standfirst 30 to 50 px, and the action at least as far below the standfirst as the standfirst below its heading, never closer. D19 spaces the parts an opening has; which parts it has stays with D11 and D12 | round 5, 5.6, 5.9 | 19 pool sites, by glyphs: label to heading 19 to 56 px (median 31, 1.6 × body; never under 1 × body; ours 15, under every site); heading to standfirst 18 to 58 (median 34.5); the action at least as far below the standfirst as the standfirst below the heading; ours in the subscription band shrink, 61 then 36 | every opening component (`IntroPage`, `CtaBanner`, `HeroCentered`, `HeroSplit`, `HeroScreenshot`, `BlogFeatured`, `BlockSignup`, `ContactForm`, section openings) | `measure.mjs` gaps (box): each of the three by its token; the run's glyph profile (`r5/round5/rhythm/`, until a repo script) on every opening of every kit and the showcase at 360 and 1280: label to heading 20 to 36 px and at least 1 × body, heading to standfirst 30 to 50, standfirst to action no smaller than heading to standfirst |
| D20 | **Type, a form label.** A field's label is `text.label`: the label face at 16 px and 600, sentence case, whose x-height (8.5 px) matches the 20 px reading face typed in the field, so the reader reads the question at the size of the answer, a step below the section's heading and above the small print; hints, notes and errors are `text.small`. Matching the input by px set the label face at 20 px, a quarter larger than the answer by x-height and half the section heading's size | round 5, 5.11; round 6, 6.7 (the author: the 20 px label is far too large beside the heading) | 13 labelled pool forms on 12 sites, 1280: label over input by x-height 0.75 to 1.39 (median 1.00; 1.12 at most but for one sentence-label in another face); labels 12 to 20 px, largest x-height 9.94 px. Ours at 20 px: 1.24 and 10.6 px, above every pool label; at 16 px, 8.48 against the input's 8.58. 22 of 22 pool article pages have a size at 0.72 to 0.95 of body, 13 at about 0.8 (16 on 20) | `tokens.ts` `text.label`; `ContactForm.svelte`, `BlockSignup.svelte`, `SiteSearch.svelte`, `ShopSearch.svelte`, `ShopCollectionFilters.svelte` | `npm test` (`content.test.ts`, "Broadsheet's form labels"): the token at 1rem and 600, every label rule on it; `measure.mjs` type: every form label 16 px; review |
| D21 | **Lines, an underline marks the words.** A link's underline, at rest or on hover and press, runs under its words and stops at the last letter. The arrow after them stands out of the flow in room kept for it, so it is never underlined and never wraps to a line of its own | round 6, 6.3 | an editorial site in the pool and two public design systems keep the line off the arrow. An inline-block arrow, the usual fix, stood alone on its own line at 40 of 211 widths tried on a label that wraps; out of the flow, at none | `base.css.ts` `.so-btn--text`; `BlockEmbed.svelte`, `BlockFacts.svelte`, `BlockMap.svelte`, `BlogPosts.svelte`, `MediaEmbed.svelte`, `MediaMap.svelte` | `npm test` (`content.test.ts`, "Broadsheet's arrow links"); review |
| D22 | **Colour, a red link under the pointer.** On a light ground a link already in the red at rest turns the deeper red (`color.brand-strong`) on hover, its words and underline together, wherever it stands: in prose, in a list, beside a button, in a block. A link in the ink (a headline, a menu link, a contact detail) turns the red (D9). On the dark and brand grounds links keep those grounds' own inks | round 6, 6.19 (the author's pick from a drawn hover: a link beside a button darkened, one in a list kept its red) | the author's decision | `base.css.ts` `.so-link`, `.so-rich a`, `.so-btn--text`; `BlockFacts.svelte`, `BlockMap.svelte`, `BlockEmbed.svelte`, `BlogPosts.svelte` | `npm test` (`content.test.ts`, "Broadsheet's red links"); hover every link on the showcase and the kits |
| D23 | **Alignment, a list and its filter.** A list's heading, its filter buttons and its entries share one start edge at every width; section names take a rail on that edge (11rem, as the issues list gives its dates), never one set towards the middle of the page. The filter is a control, so its buttons are in the label face (`text.small` at 500), their labels centred; the entries start `space.2xl` under it | round 6, 6.20, 6.21 (the author: the serif in the buttons, and a left-aligned opening over a centred list) | the author's decision. Measured on 47 showcase and kit pages at 1280: the contents list was the only section with a start-aligned opening over a list on another edge (142 px in); the rest are two columns side by side | `base.css.ts` `.so-filter__pill`; `ContentPages.svelte` | `npm test` (`content.test.ts`, "Broadsheet's contents list"); review |
| D24 | **Type, a pull quote's source.** A plain sentence in the label face at `text.label`'s 16 px, regular, in the ground's own ink. The tracked capitals are for a kicker of a few words; a credit names a person, their work and the piece, and runs over two lines | round 6, 6.23 (the author: its colour and weight; picked from a drawn quote) | 9 magazine and news sites whose pull quotes name a source, at 1280: sentence case on 8, regular or medium weight on 7, full ink on 6, 12 to 32 px (median 14). Ours was 14 px capitals at 650 in grey | `ContentPullquote.svelte` | `npm test` (`content.test.ts`, "Broadsheet's pull quote"); review |
| D25 | **Type, where a kicker stands.** A kicker is always tracked capitals (`text.eyebrow`, 14 px) and only over a heading at least twice its size at every width: `text.h2` (3.0 at 1280, 2.3 on a phone) and up. `text.h3` (1.7 and 1.4) takes none. A label that says something there goes after the heading in small print: the recommended plan's badge beside its name (under its price in the comparison table, where the columns are narrow), a role under its name, a row's label over its copy. The blocks have no kicker at all. Not a section name or date in a story list (D23): it takes a rail beside its title on a wide screen and keeps its capitals where it stacks; nor a label that heads a group of rows (`pricing.menu`, `pricing.compare`) | round 6, 6.24, 6.25 (the author: the heading gets bigger or the kicker goes, and no mix of capitals and sentence case; picked the second of two drawn) | Newspaper teaching sets a kicker at half its headline. 37 sites at 1280, 18 magazine or news and 19 software or business, each site's median, heading over capitals kicker: about 4 at 40 px and up, 2.5 at 28 to 40, 1.8 under 28. Over headings under 28 px, 11 of the 18 magazines set one, mostly a 10 to 12 px category on a story list, and 4 of 18 business sites. None of 15 magazines changes a kicker's case with its heading's size | `block.audio`, `block.callout`, `block.download` (its heading is `text.h3` in ink over names at the text's size), `block.feature`, `block.signup`; `pricing.compare`, `pricing.plans`, `pricing.toggle`; `team.grid`; `features.alternating` | `npm test` (`content.test.ts`, "Broadsheet's kickers"); review |
| D26 | **Alignment, a centred hero on a phone.** `hero.centered`'s Centred layout stays centred at every width, its headline, standfirst and note in balanced lines. Two actions share a row where both fit and stack at full width where they don't; one alone keeps its own width. What follows it starts on the page's start edge (D11) | round 6, 6.26 (benchmarked component by component; the author passed the drawn version) | 13 live sites with a centred headline over a line of text, 390: the hero stays centred on 12, under a logo on the start edge on most. After it, section headings mostly centred and items on the start edge. At 1280 the hero already sat in their range and is unchanged: headline 72 px (theirs 44 to 96, median 70), headline to standfirst 22 (10 to 25), standfirst to action 42 (27 to 138, median 43), button 46 (median 46) | `HeroCentered.svelte`; `BRIEF.md` | at 360 and 390 on the institute's Home and the showcase's Heroes: every line centred within 1 px, no overflow |
| D27 | **Composition, a hero with a picture.** From desktop `hero.split` is two equal columns on the grid's gutter: the kicker, headline (`text.h1`), standfirst and actions as one group beside a square picture, each centred on the taller one's height, so no column has a hole under it. With no picture the headline spans the page at `text.display`. On a phone and tablet the picture follows the copy, as before | round 6, 6.27 (benchmarked component by component; the author passed the drawn version) | 60 magazine, news and foundation fronts opened at 1280, about 40 readable: on 11 the lead's words stand beside its picture, the picture 504 to 659 px wide on ten of them, its headline 30 to 59 px; most others stack the picture and the headline in one column. None sets the headline across the page over a small picture in a corner. Ours: picture 368 px, with 320 px of empty column under the action | `HeroSplit.svelte`; `BRIEF.md`; `docs/THEMES.md` | at 1024 and 1280 with a picture, for a short, the default and a long headline: the columns equal, the space above and below the shorter one equal within 1 px, no overflow |
| D28 | **Composition, a hero with a screenshot.** `hero.screenshot` starts Centred: the headline, standfirst and actions over the shot, its plate the full width of the page's content (1193 px at 1280), so the shot can be read. Split, with the plate in a narrow end column, stays as a choice. On a phone Centred follows D26 | round 6, 6.28 (benchmarked component by component; the author passed the drawn version) | 55 software and reading-service pages at 1280: where the hero shows the product's screen, it stands under the words on about 24 and beside them on 4; under them it is 720 to 1258 px wide on the 14 measured, median 1088. Ours started at 460 | `HeroScreenshot.svelte`, its `component.json`; `BRIEF.md`; `docs/THEMES.md` | at 1280 the plate is as wide as the container; at 360 and 390 every line centred, no overflow |
| D29 | **Alignment, a page's title band on a phone.** `intro.page` is centred at every width: the trail, kicker, title and standfirst as one stack, the standfirst in balanced lines. What follows it starts on the page's start edge (D11) | round 6, 6.29 (benchmarked component by component; the author passed the drawn version) | 16 section fronts and about pages on 12 live sites whose title is centred at 1280: at 390 it stays centred on 15. At 1280 ours is unchanged: title 60 px, theirs 32 to 80, median 50 | `IntroPage.svelte`; `BRIEF.md` | at 360 and 390 every line centred, no overflow, on every page of the three kits that opens with it |
| D30 | **Type, an item in a column of type.** In `features.grid` the title stands on its own line in `text.h3` (23 px at 1280), `space.xs` over its text, so the titles can be picked out. The number and the column rules stay (D16, D18) | round 6, 6.30 (benchmarked component by component; the author passed the drawn version) | 14 live sites with three or four columns of short text: the title has its own line on 13 and runs into the text on 1; title to text 0 to 16 px, median 8 | `FeaturesGrid.svelte`; `BRIEF.md`; `docs/THEMES.md` | every title ends above its text's first line at 360, 390, 768, 1024 and 1280, no overflow |

## Round 1: Gate B, 2026-12-08, 04a6fb3

Seen on the component showcase and the three kits (review, newsletter, institute) at desktop width.

### Notes

- **1.1** The gap between the masthead's section links and the hairline under them looks out of place in the page's
  rhythm. Where does it come from? (institute, showcase)
- **1.2** The hero heading runs about three quarters of the content width while the standfirst under it is held to
  464 px. The author has not seen a wide heading over a narrow standfirst on well-made sites. (every kit, showcase)
- **1.3** The hero's 12 px label sits over an 84 px heading: the step between them needs checking. What does a label do
  above a heading that size? If one is kept, it should be larger. (showcase, newsletter, institute)
- **1.4** The body copy in the feature cards ("Most riders after midnight…") reads too small. (institute)
- **1.5** Content held to 464 px (the email sign-up, the issues list, feature copy) alternates with wide blocks down the
  page: wide, narrow, wide, narrow. How was 464 chosen? (institute, review)
- **1.6** The FAQ's width, raised in an earlier round, is still wrong. (showcase)
- **1.7** How were the widths of the masthead section's heading and the text under it set? (showcase)
- **1.8** The team bios, 14 px in Libre Franklin, read as too small. (showcase)
- **1.9** In the stats, "by the numbers", "Four a year since the autumn of 2023" and "Issue 15" under it are too
  small. (showcase)
- **1.10** The stockists, bookshop names in italics across a wide space, read as a list forced into a quote. (showcase)
- **1.11** In issue 118, the right-aligned "Mine is the corner of the compost bins" sits all the way on the right. A
  quote set like that is strange. (newsletter)
- **1.12** A button in a centred masthead is unusual; how do other sites build it? (institute)
- **1.13** The footer's spacing is wrong apart from its top padding: the space above and below the copyright line is
  cramped against the rest of the page's rhythm. The showcase's footer is the worst; the review's is better, though
  the space above and below its copyright is still in question. (every kit, showcase)
- **1.14** The feature cards use the same icon every time. Fine as long as users are never shown it. (showcase)
- **1.15** The buttons are fine.

The author also asked where notes like these belong in the process and how they reach the design as structured,
token-level decisions: this document and `owner-review.md` are the answer.

### Findings

Measured at `04a6fb3` at 1280 with `measure.mjs` (element boxes; the run's `m-*-1280.txt` and `home-*-1280.txt`) and
`profile.mjs` (the run's `evidence/profile-*-1280.txt`), which reports each gap three ways: between element boxes,
between line boxes (a Range over the text) and between inked glyphs (a pixel scan). "From the type" means glyphs.
Kits: review, newsletter, institute; the showcase is Broadsheet's component showcase. "Change" is what each decision
will do once approved; nothing is applied yet.

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 1.1 | Gap under the masthead's links | name to links: glyphs 48, line boxes 20, boxes 0; links to hairline: glyphs 21 to 23, line boxes 5, boxes 1 (every kit; the showcase 14 by glyphs, its current link's underline) | `.so-header__brand` padding-end `space.md`, `.so-header__list` padding `space.2xs`, and each link's 44 px touch box; no rhythm role sets either gap | Rhythm | A2 | D2 | name to links `space.xl`, links to hairline `space.sm`, by glyphs | 48, 21 to 23 → 36, 12 (applied in step 6, measured below) |
| 1.2 | Wide heading over a narrow standfirst | standfirst 464 px at 23.2 px under the heading at 84 px: newsletter and institute (centred) 1193 px, 0.39; showcase (`start` layout) 1193 px, 0.39; review (centred, one word, "Crossings") 368 px, standfirst wider | centred `.hero__heading` max-width 22em (1848 px), `start` layout 20em (1680 px), neither binding at 1280, so the container (1193) sets it; `.hero__lead` `min(container.reading, 54ch)`, 464 | Measure, Pairing | A2 | D4, D5, D6 | `container.reading` 40rem; hero heading at most 1.2 times the standfirst; display at most 72 px | heading over standfirst 2.6 → at most 1.2 (applied in step 6, measured below) |
| 1.3 | 12 px label over an 84 px heading | `text.eyebrow` 12 px over `text.display` 84 px: 7 to 1 (every kit's hero) | `.hero__eyebrow` uses `text.eyebrow`; the kits fill it | Type, Purpose | A1, A2 | D7, D12 | no kicker on a front page's hero; labels 14 px elsewhere | 7 to 1 → no label; 3 to 4.3 to 1 where labels stay (applied in step 6, measured below) |
| 1.4 | Feature card copy too small | 18 px Newsreader in `color.muted`, 6.6 to 1 against the page, where body text runs at 16 to 1 (institute home, showcase) | `.features__text`, `.posts__text` and other body-size sentences use `color.muted` | Type | A2 | D8 | body-size sentences in `color.text`; `text.body` 20 px | 6.6 → 16 to 1; 18 → 20 px (applied in step 6, measured below) |
| 1.5 | Wide, narrow, wide, narrow | `container.reading` 464 px holds the hero standfirst, section leads (41 to 51 characters at 23.2 px), feature copy, forms and prose (61 characters on a median line at 18 px, 67 at most) under headings 749 to 1193 px wide | `tokens.ts` `container.reading` 29rem, and component caps narrower still (`.so-form__heading` 464, `.so-form__lead` 455) | Measure | A2 | D4 | one reading measure, taken whole | 464 → 640 px (applied in step 6, measured below) |
| 1.6 | FAQ width | answers 464 px inside a 492 px cap, questions at 23.2 px, in a 1193 px container (showcase pricing) | `.faq__answer` `min(container.reading, 34em)` plus the hanging Q | Measure | A2 | D4 | the FAQ's column follows the reading measure | 464 → 640 px (applied in step 6, measured below) |
| 1.7 | Masthead section widths | heading 749 px at 41.6 px, lead 464 px (showcase proof) | `.team__heading` max-width 18em (749 px at `text.h2`); `.team__lead` `container.reading` | Measure, Pairing | A2 | D4, D5 | the lead on the reading measure | 0.62 → 0.85 (applied in step 6, measured below) |
| 1.8 | Team bios too small | 14 px Libre Franklin 400 (showcase proof) | `.team__bio` uses `text.small` for running text | Type | A2 | D8 | `text.body` | 14 px sans → 20 px serif (applied in step 6, measured below) |
| 1.9 | Stats text too small | "by the numbers" 12 px tracked capitals; "Four a year…" 18 px Newsreader in `color.text`; "Issue 15…" 14 px Libre Franklin in `color.muted`; the figures 41.6 px, `text.h2` (showcase proof) | `.stats__eyebrow` and `.stats__unit` `text.eyebrow`; `.stats__label` `text.body`; `.stats__context` and `.stats__note` `text.small` | Type | A2 | D7, D8 | the eyebrow and unit 14 px; the sentence label and the context `text.body` 20 px in `color.text`; the source note stays small print | eyebrow and unit 12 → 14; label 18 → 20; context 14 sans → 20 serif (applied in step 6, measured below) |
| 1.10 | Stockists set as a quote | names as 18 px italic wordmarks run across the strip (showcase proof) | `logos.strip` draws a client without a logo as an italic wordmark | Purpose | A1 | D14 | a list in columns | italic run → columns of names (applied in step 6, measured below) |
| 1.11 | Aside stranded at the far right | a quote set as a margin note in 14 px sans, right of the column, its end on the container's (newsletter home) | `content.text` moves each rich-text blockquote to the margin | Purpose, Structure | A1 | D15 | quotes stay in the column | margin note → in the column (applied in step 6, measured below) |
| 1.12 | Button in a centred masthead | an outlined 12.8 px button level with the nameplate at the end (institute "Read the reports") | `shell.header` puts the call to action in the end ear on desktop | Structure | A1 | D13 | a balanced nameplate row: search and a quiet link at the start, a quiet link and the filled action at the end | a lone outlined button → balanced sides (applied in step 6, measured below) |
| 1.13 | Footer spacing around the copyright | columns to hairline: glyphs 70 to 74, boxes 56; hairline to copyright: glyphs 20, boxes 16; copyright to the page's end: glyphs 26 to 29, boxes 24 (every kit and the showcase) | `.footer__imprint` margin-start `space.2xl`, padding-start `space.md`; the footer's padding-end `space.lg`; none measured from the type | Rhythm | A2 | D3 | by glyphs, `space.2xl`, `space.lg`, `space.2xl` | 70 to 74, 20, 26 to 29 → 56, 24, 56 (applied in step 6, measured below) |
| 1.14 | One icon repeated | the showcase's feature cards draw one icon for every item | `features.grid` fixtures | none: the author accepts it while users never see it; 4.2 removes the icon beside a number | | D16 | | |
| 1.15 | Buttons | | | none: retained | A2 | D17 | none | |

## Round 2: Gate B, 2026-12-08, round 1's patches (now `park/broadsheet-rounds-1-3`)

Seen on the institute kit at desktop width, on round 1's component patches, since parked. Traced again at `04a6fb3`.

### Notes

- **2.1** On the home page, the lead story's headline ("Rents near the port, 2016 to 2026") is underlined under the
  pointer. A heading should not be underlined on hover, and no heading in the theme should be. (institute home)
- **2.2** On the People page, the first band has less space below its text than above it; the two should be equal.
  (institute, People)
- **2.3** The cards are acceptable. (institute)

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 2.1 | Heading links underlined on hover | the same at `04a6fb3`: every plain link underlines under the pointer, headline links included | `base.css.ts` `.so-plain-link:hover` and `a.so-plain-link:active` | Lines | A2 | D9 | heading links answer in red alone | underline → none (applied in step 6, measured below) |
| 2.2 | People page's first band uneven | glyphs 101 above, 62 below (0.61); line boxes 98, 62; boxes 98, 56 (institute People, 1280; `evidence/band-institute-people-1280.txt`) | `.intro` padding-block `space.section space.2xl` on its own ground | Rhythm | A2 | D3 | `space.section` below as above | 0.61 → 1 (applied in step 6, measured below) |
| 2.3 | Cards acceptable | on the patch that set card copy in `color.text` | | none: supports D8 | | D8 | | |

## Round 3: Gate B, 2026-12-08, rounds 1 and 2's patches (parked)

Seen on the institute kit's home page at desktop width.

### Notes

- **3.1** The masthead's action ("Read the reports", then a link in the section row) is poor: under the pointer its
  highlight has no space at its left and right, and the author disagrees with the underline it carries at rest.
  (institute)
- **3.2** The home page's composition does not work: a centred hero, then straight into a centred section opening
  ("Reports", "Recently published"), then another centred heading under that, all on the same white ground. The author
  has not seen well-made sites run a centred hero into a centred heading and another centred heading on one ground.
  (institute home)

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 3.1 | The action's hover has no room; underlined at rest | on the patch: underlined at rest; under the pointer the secondary button's fill, tight to the letters | the patch set the action's padding to 0 and an underline; the fill is `base.css.ts` `.so-btn--secondary:hover` | Structure, Lines | A1 (its place), A2 (its styling), B (checked on the kits) | D13 | the action leaves the section row for the nameplate row's end side, a filled button beside a quiet link | (applied in step 6, measured below) |
| 3.2 | Centred hero, centred section opening, centred lead headline, one ground | at `04a6fb3`: hero kicker 12 and heading 84 centred (1193 wide); section kicker 12 and heading 41.6 centred; the lead's kicker 12 and headline 60 centred; all on the page's ground (institute home, 1280) | `BRIEF.md` centres "section openings … and the lead essay"; the institute home places `blog.posts` in its `featured` layout under a statement hero, and the lead entry is `text.h1` | Structure, Type | A1, A2 | D11 | one opening per section; one lead per page; entries no larger than the section heading | three openings → one, then the index (applied in step 6, measured below) |

## Round 4: Gate B, 2026-12-08, rounds 1 to 3's patches (parked)

Seen on the institute kit's home page at desktop width, after round 3's patch put the section and the lead on the start
edge.

### Notes

- **4.1** The hero still runs into headings with no change of ground to set them apart. Why is the section now on the
  start edge? Why are there two labels and two headings one after the other ("Reports", "Recently published",
  "Housing", "Rents near the port")? (institute home)
- **4.2** Every item in "Every figure can be checked" has a tiny icon beside its number. Why pair a number with an icon?
  The author knows of no site that does. (institute home)
- **4.3** The newsletter sign-up's field has a hard border and the button beside it a faint one, and the two borders
  meet. (institute home)

### Findings

| # | Observation | Measured (page, width) | Source | Question | Gate | Decision | Change | Before → after |
|---|---|---|---|---|---|---|---|---|
| 4.1 | Two openings stacked under the hero, no ground change; start edge questioned | at `04a6fb3`: as 3.2. The patch moved them to the start edge and kept both | as 3.2; aligning was the wrong fix: the stack of openings is the cause | Structure | A1, A2 | D11 | as 3.2; openings centred on the masthead's axis, one line each (the pool: centred is ordinary under a centred nameplate) | (applied in step 6, measured below) |
| 4.2 | A number and an icon on every item | `.features__mark`: the number in red labels and a 1.125rem icon on one line (institute home, showcase) | `FeaturesGrid.svelte` draws `item.icon` beside the number; the institute kit fills the icons | Purpose | A1 | D16 | the number alone | number and icon → number (applied in step 6, measured below) |
| 4.3 | Hard field edge meets a faint button edge | field edge `color.text` at 64%; the not-connected button fill `color.text` at 7%, edge at 14%; the two flush in one row (institute home; every kit's sign-up, none connected) | `BlockSignup.svelte` `.so-form__control` and `.so-form__send:where(:disabled)` | Lines and edges | A2, then B | D10 | one edge; the button keeps its fill when not connected, and the notice says why | 64% edge beside a 14% edge → one edge (applied in step 6, measured below) |

## Round 5: Gate B, 2026-12-08, `a5ba5b8` (step 6 applied)

Seen on the review kit, live, at desktop width: the home page, Issues and Letters.

### Notes

- **5.1** "Search this site" is set as a text link. Why would search be a text link? (every page, masthead)
- **5.2** The masthead's quiet links ("Search this site", "Issue 14", "Write a letter") have the same weight and style
  as the section links in the menu row; they need to differ. (every page, masthead)
- **5.3** The full-weight Subscribe button is too heavy for the masthead; it should be an outlined button or another
  style from the theme's kit. (every page, masthead)
- **5.4** The masthead's hairline sits right on top of the menu links. (every page, masthead)
- **5.5** The footer is clumsy and not elegant. The nameplate is large, perhaps the masthead's size; the copyright
  sits hard against the hairline above it; the text is large throughout. Its internal rhythm may be part of it. The
  author is not sure how to fix it, only that something is wrong. (every page, footer)
  After the intake: the footer's overall spacing needs looking at. It looks cheap, not premium, perhaps because
  everything is too tight. Benchmark it against reference footers.
- **5.6** In "Every essay online, and the paperbacks if you want them", why is the text under the heading ("Online
  from $6 a month…") associated with the button? There is a gap under the heading, then the text, then the button
  close under it. The three should be evenly spaced, or the button set a little further from the text. (review home,
  the subscription band)
- **5.7** Under Essays, the author's name is the same colour as the heading. (review home, Essays)
- **5.8** The rhythm between sections is inconsistent: the space under a section heading, the space between "What the
  river keeps" and Essays, and the space before Dispatches and Reviews all differ. (review home)
- **5.9** On the Issues page, why the "Archive" label? It sits hard on the heading under it. Labels in general sit
  tight on the heading below them, and the heading on the text below it. Look at all of them. (Issues; every opening)
- **5.10** The line under the Issues heading ("Four issues a year since autumn…"): is its colour right on that ground?
  More broadly, is body text dark enough on the light toned grounds? (Issues; every toned band)
- **5.11** The "Send a letter" form's labels look like 14 px, too small: what is the next size up in the tokens? The
  disabled send button is probably fine. (Letters)
- **5.12** "Write a letter" in the masthead goes to the same page as "Letters" in the menu; the two links should
  differ. (every page, masthead)

### Findings

Traced on the review kit at `a5ba5b8`, 1280 unless named; the masthead's glyph gaps from step 6's capture inspection, box gaps from
`measure.mjs`. Reach beyond the review kit is inferred from the shared components and the kits' sources. The questions,
in order, are below the table.

| # | Observation | Measured (page, width) | Source | Question | Gate |
|---|---|---|---|---|---|
| 5.1 | Search as a text link | "Search this site": 14 px, 650, tracked capitals, `color.text`, the same as the quiet link beside it (every kit) | `ShellHeader.svelte` `.so-header__search`; D13 start side "search and one quiet text link" | Purpose, Structure | A1 (D13) |
| 5.2 | Quiet links styled as the section links | `.so-header__search`, the start and end quiet links and `.so-header__link`: all 14 px, 650, uppercase, 0.09em, `color.text` (every kit) | `ShellHeader.svelte:729`: one label style for both rows (`text.small` size; `text.eyebrow` family, weight, tracking, capitals) | Type, Structure | A2 (D13 styling) |
| 5.3 | A filled button too heavy in the masthead | `.so-header__cta` `so-btn--primary`, `color.text` fill, 46 px high (every kit) | D13 "the primary action as a filled button"; `ShellHeader.svelte` `ctaStyle` default `primary` (no kit sets it); fill and height `base.css.ts:287`. Another existing button style does not reopen D17 | Structure | A1, A2 (D13) |
| 5.4 | Hairline on top of the menu links | the rule is under the row (`.so-header__inner::after`); section-row glyphs to the rule 12 px (`space.sm`), nameplate to the row 35, from step 6's inspection of isolated captures (`codex-11`; the saved profiles are contaminated) | D2 "space.sm from the row's glyphs to the hairline"; `ShellHeader.svelte:650`, 955 to 984. Moving the rule would change D9 | Rhythm | A2 (D2) |
| 5.5 | The footer clumsy | nameplate 41.6 px (`text.h2`), the masthead's at 1280 (32.8 against 20 px at 360); links 20 px `text.body`; tagline `text.h3` size at body weight (23.2 px; 20 at 360); the hairline to the copyright's glyphs 23 (`.footer__imprint` padding 7 px plus the copyright row's own padded, trimmed box); columns to hairline 55 | `ShellFooter.svelte` 185, 196, 233, 255, 316, 366; D3 footer values; no decision for the footer's type hierarchy | Type, Rhythm | A2 (D3; a missing footer hierarchy), B |
| 5.6 | Heading, lead and button unevenly spaced | heading to lead 36 (`space.xl`), lead to button 24 (`space.lg`); the markup groups lead and button in `.cta__aside` | `CtaBanner.svelte:56`, 90, 185 | Rhythm | A2 (no decision for an opening's parts), B |
| 5.7 | Byline in the heading's colour | `.posts__credit` `color.text` 650, beside the date in `color.muted`; entry heading `color.text` | `BlogPosts.svelte:150`, 297, 311: the credit inherits ink from `.posts` and 650 from `.posts__meta`; D7 sets the type of a byline, no colour | Type | A2 (D7) |
| 5.8 | Vertical rhythm between sections uneven | section heading to its first entry 56 (`space.2xl`; 56 at 360); entries 56 apart; lead to Essays 147 (D1 major break; 132 at 360); Essays to Dispatches and Dispatches to Reviews 98 (`space.section`; 88 at 360); across a ground change 196.5 (176 at 360): Reviews to the band, the band to the footer. Box gaps | D1 three tiers; `BlogFeatured.svelte:122`; `BlogPosts.svelte` padding and the same-tone join, `base.css.ts:478`; D3's closed bands | Rhythm | A2 (D1 with D3) |
| 5.R1 | (reviewer, not the author's) The width jumps between sections | Essays a grid across the container (1193); Dispatches and Reviews a list of 176 + 24 + 640 = 840 px with a date rail | `BlogPosts.svelte:458` | Lines and edges | B; A2 if the list's measure (D4) changes |
| 5.9 | Labels tight on their headings | `.intro__eyebrow` to `.intro__heading` 8 px (`space.xs`); heading to lead 24 (`space.lg`); the lead story's issue line to its kicker 24, kicker to title 8 | `IntroPage.svelte:141`, 169; `BlogFeatured.svelte:136`, 225; no decision for the parts of an opening | Rhythm | A2 |
| 5.10 | Text colour on the toned ground | `.intro__lead`, `.cta__lead`, the form's lead in `color.muted` #54575b on `color.surface-alt` #e8e8e4: 5.9:1, passes, but the author's question is how dark it reads | the components paint the ground and set the ink: `IntroPage.svelte` 77, 178; `CtaBanner.svelte` 81, 159; `ContactForm.svelte` 685, 730. D8 names `color.muted` for small print; standfirsts use it with no decision | Type (colour) | A2 (D8) |
| 5.11 | Form labels 14 px | Letters places `contact.form`: labels 14 px (`text.small` size and family) at 600; the note under the form 14 px `color.muted`. `block.signup`'s labels are 14 px at 400. Next text size up: `text.body`, 20 (18 on a phone); none between | `kits/review.ts:171`; `ContactForm.svelte:763`; `BlockSignup.svelte:856`; no decision for a form label | Type | A2 (a missing form-label role) |
| 5.12 | Two links to Letters | end quiet link "Write a letter" `/letters/` and the menu's "Letters" `/letters/`. The other kits do the same: Newsletter "Past letters" and Archive, "Sponsor a letter" and Sponsor; Institute "Data and sources" and Data, "Write to us" and Contact, "Read the reports" and Reports | `kits/review.ts:306`, 317; `kits/newsletter.ts:228`; `kits/institute.ts:259` | Purpose (content) | B (A1 if D13's side roles change) |

### Questions, in order

Ordered by what the author sees on every page, then by what breaks an approved decision. Each is settled by reference
synthesis on the pool (at least five comparable pages, 1280 and 390, relationships within each page) before anything
changes, and applied wherever it reaches: every kit, the layouts, the patterns and the showcase.

1. **The masthead's hierarchy** (5.1, 5.2, 5.3): one type style serves the utility links and the section links, and a
   filled button outweighs both. Changes D13's representation and styling (A1, A2). Measure: search affordances,
   utility against menu type, the action's fill, edge and size.
2. **The section row and its rule** (5.4): D2 sets the row close above the rule on purpose. Changes D2 (A2). Measure:
   nameplate to row to rule, by glyphs, and their ratio.
3. **The footer's scale and rhythm** (5.5): a masthead-size name, large supporting text, spacing chosen part by part.
   Changes D3 and adds a footer type hierarchy (A2, B). Measure: the footer name against the masthead's, each text
   role's size, the internal gaps and D3's three distances; the author asks whether it is too tight overall, so the
   synthesis benchmarks whole footers from the pool, not single gaps.
4. **What each masthead link is for** (5.12): every kit's masthead repeats a menu destination under another label.
   Which distinct reader task each utility link serves, inside D13 (B; A1 if the side roles change). Measure: a destination and task
   matrix per kit, and how mastheads part utility links from navigation.
5. **The page's rhythm tiers** (5.8): D1's three distances read as uneven. Reassess D1 with D3 and D11 (A2).
   Measure: opening to entry, entry to entry, section to section and lead to next section, by glyphs, across grounds.
   5.R1 (the width jump) is held apart as the reviewer's finding.
6. **The parts of an opening** (5.6, 5.9): label, heading, standfirst and action spaced by each component alone. A new
   decision beside D1 and D5 (A2, B), keeping which parts exist (D11, D12); dropping the "Archive" label would reopen A1
   separately. Measure: label to heading to lead to action, and what groups visually.
7. **Muted ink on toned grounds** (5.10): standfirsts use `color.muted` with no decision for them. Clarifies D8 (A2).
   Measure: each role's ink and ground, by eye and hierarchy, not by contrast alone.
8. **A form label's size** (5.11): labels borrow small print. A new form-label role (A2). Measure: label against input
   text, hints and errors, on phones too.
9. **A byline's emphasis** (5.7): the byline inherits the headline's ink. Extends D7 (A2). Measure: byline, headline,
   date and category on one entry, on each ground.

### Applied, 2026-12-09 (`0c41ab4`)

Measured on the live kits by glyphs unless named; review home at 1280 unless named. Reviewed: codex-23 (revise, 8
findings), codex-24 (land).

| Note | Decision | Before → after |
|---|---|---|
| 5.1 | D13 | search "SEARCH THIS SITE" in 14/650 capitals → a magnifier about twice the neighbouring cap height, named "Search" |
| 5.2 | D13 | utility links 14/650 tracked capitals, as the row → 14/400 sentence case |
| 5.3 | D13 | the action filled ink, 46 px → outlined (`so-btn--secondary`), 46 px (D17); sides 134/120, 185/161, 194/212 px, centred within 0.3 px |
| 5.4 | D2 | section row to the hairline 12 → 24 px; name to row 36 |
| 5.5 | D3 | footer name 41.6 → 23.2 px (19.2 at 360); links 20 px serif → 14 px label face, row 28 px; columns crowded in the right half → four spans of three on the grid; columns to hairline 56 → 36, hairline to copyright 25 → 24 (box), copyright to end 56; top padding a section gap → `space.2xl` |
| 5.6 | D19 | subscription band heading to standfirst 56 then standfirst to button 36 (shrinking) → 36 then 48 (growing) |
| 5.7 | D7 | byline kept in its headline's ink, date muted (the pool's majority); the same now in articles, issues and audio |
| 5.8 | D1 | lead to Essays 156 → 107 (one section gap); heading to first entry 74 → 54 (under entries' 64); across a ground change 205 → 121 |
| 5.9 | D19, D12 | label to heading 15 → 31 px; Issues' label "The archive" → "Issues", the page's own name; every inner page's label matches its menu |
| 5.10 | D8 | standfirsts `color.muted` (5.9:1 on `surface-alt`) → `color.text` on every ground's reading ink |
| 5.11 | D20 | form labels 14 px → 20 px (18 at 360), label face, 600, sentence case |
| 5.12 | D13 | utility links repeating a menu page: 6 of 9 → 0; Review keeps "Issue 14"; the newsletter's Sponsor and the institute's Data move from the row to the utility side |

## Round 6: Gate B, 2026-12-09, `0c41ab4` (round 5 applied)

### Notes

- **6.1** The main hero carries an eyebrow; main heroes take none. (showcase home)
- **6.2** Spacing between some sections looks too small. (showcase home)
- **6.3** A text link's hover underline runs under its arrow; it belongs under the words only. (every page)
- **6.4** Two toned rows have too little space at the top and bottom. (showcase home)
- **6.5** The footer lacks breathing room and rhythm. (every page)
- **6.6** The closing band's top and bottom padding is wrong. (review home)
- **6.7** The "Email" label is far too large against what surrounds it. (institute home)
- **6.8** The type scale has no step between 14 and 20 px.
- **6.9** The footer's tagline: its line spacing, and its distance from the name, are wrong. (every page, footer)
- **6.10** The footer's tagline is the wrong size. (every page, footer)
- **6.11** The footer's small group headings are the wrong size. (every page, footer)
- **6.12** The footer's list items are too close together; the footer is still cramped. (every page, footer)
- **6.13** The header is too crammed; it could breathe more internally. (every page, header)
- **6.14** The utility link "Issue 14" on hover: its background looks cut off, exactly behind the words. (review, header)
- **6.15** While pinned, the section row keeps too much space above and below; take a known fraction off. (every page, header)
- **6.16** The footer's spacing is still not right; compare the author's own earlier footers. (every page, footer)
- **6.17** The footer's lists are now too far apart; take a factor off. (every page, footer, desktop)
- **6.18** The line over the copyright needs a little more space, as a ratio of the top padding. (every page, footer)
- **6.19** On hover a text link beside a button darkens, words and underline, while a link in a list's third point darkens only its underline. (showcase home)
- **6.20** A list's filter buttons are set in the serif. ("In this issue", showcase blog)
- **6.21** The list's heading and filters start at the page's edge and its entries stand towards the middle. ("In this issue", showcase blog)
- **6.22** The Blocks page is broken: its blocks touch the window's edge and each other. (showcase)
- **6.23** A pull quote's source: its colour and its weight are wrong; compare how others set one. (pull quote)
- **6.24** A kicker of that size is odd over a heading of that size. (the feature block, showcase blocks)
- **6.25** Capitals links beside sentence-case kickers, and kickers mixed across the site: the heading gets bigger or the
  kicker goes. (after 6.24's first fix)
- **6.26** The centred hero moves to the start edge on a phone. (found by benchmark, showcase heroes)
- **6.27** The hero with a picture: a small picture low in a corner, and a hole under the button. (found by benchmark, showcase heroes)
- **6.28** The hero with a screenshot: the shot is too small to read. (found by benchmark, showcase heroes)
- **6.29** The page intro: centred on a desktop, it jumps to the left on a phone. (found by benchmark, review issues)
- **6.30** The features grid: each title runs into its text, so the titles are hard to pick out. (found by benchmark, showcase features)

### Findings

| Notes | Decision | Before → after (1280) | State |
| --- | --- | --- | --- |
| 6.2, 6.4, 6.6 | D1, D3 | a band's edges 56 → 98, the section outside it 56 → 98 | applied; reopens A2 |
| 6.2 | D1 | the logo strip's padding 56 → 98 (88 on a phone), as any section's | applied; reopens A2 |
| 6.5 | D3 | footer top 56 → 98; index to hairline 36 → 56; hairline to copyright 24 → 36; copyright to end 56 → 36 | applied; reopens A2 |
| 6.7, 6.8 | D20 | label 20 → 16 px, `text.label` added | applied (`40c81dd`) |
| 6.9, 6.10 | D3 | tagline 20 px on 32 → 16 px on 23; 16 → 24 under the name | applied; reopens A2 |
| 6.11 | D3 | headings tracked capitals at 650, 14 px → sentence case at 600, 16 px; 16 → 36 above the first link | applied; reopens A2 |
| 6.12, 6.16, 6.17 | D3 | links 28 → 44 px apart, by way of 36 and 56 (44 on a phone, as before), in the quieter ink; wrapped groups 36 → 56 | applied; reopens A2 |
| 6.18 | D3 | index to hairline 56 → 74 (66 on a phone), 0.75 of the top padding | applied; reopens A2 |
| 6.13 | D2 | above the name 36 → 56, name to row 36 → 56, row to hairline 24 → 36; phone and tablet name 16 → 24 above and below | applied; reopens A2 |
| 6.14 | none yet | no background in any state at 864 or 1280 px: the words turn red on hover and press; the keyboard's focus ring stands 3 px off the words at the sides and 17 above and below | not reproduced; open |
| 6.15 | D2 | pinned row 36 → 24 above and below its glyphs | applied; reopens A2 |
| 6.1 | D12 | the default eyebrow "Essay" → none | applied |
| 6.3 | D21 (new) | the arrow outside the underline, in the text button and six components | applied; reopens A2 |
| 6.19 | D22 (new) | a red link's words on hover: deeper red beside a button, unchanged in text → deeper red everywhere | applied; reopens A2 |
| 6.20 | D23 (new) | filter buttons in the reading face → the label face at 500; "All" centred in its button on a phone | applied; reopens A2 |
| 6.21 | D23 (new) | section names 142 px in from the heading → on its edge; filter to first entry 24 → 56 | applied |
| 6.22 | none (the showcase, not the theme) | blocks placed bare on the page → each in a section, as an owner places them | applied, for every theme's showcase |
| 6.23 | D24 (new) | source 14 px tracked capitals at 650, grey → 16 px sentence case at 400, ink | applied |
| 6.24 | D25 (new) | nine kickers over `text.h3`: first set in sentence case (d4ba4d3), replaced by 6.25 | replaced |
| 6.25 | D25 (rewritten) | five blocks: kicker gone, with the mark beside it; three pricing badges: over the name → beside it at 14 px, 400 (under the price in the comparison table); team role: over the name → under it; alternating rows on a phone: label over the title → over the copy | applied; `block.callout` and `block.signup` lose `eyebrow`, `block.feature` loses `badge` |
| 6.26 | D26 (new) | phone only: every line on the start edge, two actions stacked → centred, the actions in one row where they fit | applied; reopens A1 and A2 (D11's one start edge on a phone) |
| 6.27 | D27 (new) | headline across the page over a 2:1 grid, picture 368 × 460 → equal columns, picture 568 × 568, headline 72 → 60 beside it | applied; reopens A1 (the brief's hero move) |
| 6.28 | D28 (new) | starts Split, the plate 460 px → starts Centred, the plate 1193 px; Split unchanged | applied; reopens A1 (the brief's hero move) |
| 6.29 | D29 (new) | phone only: every line on the start edge → centred; desktop and tablet unchanged | applied; reopens A1 and A2 (D11's one start edge on a phone) |
| 6.30 | D30 (new) | title at body size on the text's first line → `text.h3` on its own line, 8 px over the text | applied; reopens A1 (the brief's features move) |

## Step 6: the map applied, 2026-12-08

Applied to the whole theme in 7c9799a, 7428e3d, 25543a3, bdcb1c2, 9fa62df and 21d9f49; reviewed three times by an
independent reviewer against D1 to D18 (REVISE, REVISE, LAND). Measured on every kit's Home and its inner pages:

| Decision | Before (`04a6fb3`) | After (1280; 768; 360) |
| --- | --- | --- |
| D1 major break after the lead | statement hero only | 147 px on all three Homes; 132 at 768 and 360 |
| D2 masthead, by glyphs | name to row 48, row to rule 21 to 23 | 35 and 12 |
| D3 footer, by glyphs | 70 to 74, 20, 26 to 29 | 55, 23, 53 (56 on the newsletter without its descender) |
| D3 toned intro, above over below | 0.61 | 0.99; 0.98 |
| D4 article prose, median line | 61 characters at 18 px on 464 px | 77; 79; 41 characters at 20; 19; 18 px on 640 px |
| D4 FAQ answers, median line | 464 px | 78; 81; 38 characters on 640 px |
| D5 heading over standfirst | 2.6 | at most 1.2 (768 over 640) |
| D6 display | 84 px | 72 px |
| D7 heading over label, openings | 7 | 4.3 (article heads); 3.4; 2.6 |
| D8 body | 18 px | 20; 19; 18 px |
| D10 field and button | 64% edge beside 14% | one edge, joined at 360 |
| D13 the nameplate row's sides | one outlined button | extents 257/293, 306/359, 349/324 px; centred within 1 px |
| D18 ruled columns | 48 to 88 px | the grid gutter, 56 px, the rule in its middle |

Left for the author at Gate B: the Review's Essays section no longer lists the lead essay, because the lead is filed
under a department of its own (the Builder's post list has no offset); `home-front` puts `features.bento` first with
no heading, so that layout has no h1.

