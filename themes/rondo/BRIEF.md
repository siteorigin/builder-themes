# Rondo: brief

Rondo is the expressive, graphic theme: **large contemporary sans-serif type, deliberately stepped composition, solid colour fields and case-study storytelling**, for organisations whose customers buy judgement, taste and creative execution (branding and digital agencies, independent designers, film studios, event planners). The type and the composition must still say "Rondo" when every picture is replaced.

Traceability: this brief is the theme-level design intent from the supplied specification (working name "Studio", renamed Rondo, id `rondo`), recorded here. Gates A1 (brief), A2 (foundations) and B (showcase) were pre-authorised by that specification; they are recorded under Progress as approved by it.

## Audience

Small creative practices and the people who commission them. Visitors are deciding, in a few seconds, whether the practice has a point of view and whether the work is the right kind. The site has to show the work and the thinking, then make asking easy.

## Mood

Confident, graphic, a little playful, never loud for its own sake. Quiet paper, black ink, one violet action and one small lime mark; the drama is scale, steps and solid fields, not effects. Moods from DESIGN.md §2: **Editorial** (display type, asymmetric introductions) crossed with **Precision** (ruled lists, square corners); no Soft, no Material.

## Materials

- **Faces.** Display and headings: Space Grotesk 500, tight tracking (-0.03 to -0.045em), line height about 1. Text and controls: Inter 400/600 at 18px. Markers: JetBrains Mono 500, small, uppercase, tracked (eyebrows, index numbers, captions). Never more than these three; no serif anywhere.
- **Colour.** Paper `#F6F2E9`, ink `#161616`, white surface, a warm alternate paper `#ECE6D8`, muted `#57534F`. Action: violet `#5B2BE0` (strong `#4417B5`). Mark: lime `#D8F36A`, always with ink on it, never as text on paper. No more than two accents in one composition: a violet panel may carry one small lime index; the rest stays calm. No gradients, no blobs, no coloured card per paragraph.
- **Surfaces and shape.** Square: 0 on panels, pictures and large fields, 2px on buttons and inputs, 4px at most. Separation by space, then a 1px rule, then a solid field; shadows are almost absent (one hairline-plus-drop token for the rare floating thing). Heavy rules (2px ink) open and close lists.
- **Motion.** 160-240ms colour and offset changes; a restrained reveal on a few major sections; everything readable first; reduced motion removes translation and scale.
- **Imagery.** Art-directed stills of applied work (printed identity, packaging, process tables, film stills), 4:3 and 3:2 covers, occasional 1:1 detail; always an intentional crop. Pictures are a counterweight to type, never the only subject. Every section works with no picture at all.
- **Voice.** Plain, specific, a wink at most. "A clearer identity for your next chapter." No growth promises, no awards, no client logos, no invented figures.

## The signature (what must survive greyscale)

1. **A display line that spans the page.** The first screen's heading is 80-112px (40-52px on a phone), set across 8-11 of 12 columns, two to four lines.
2. **Stepping.** Content descends in steps across the 12-column grid: heading at columns 1-8, standfirst or picture at 6-12 or 7-12, alternating direction down the page, never the same offset twice in a row.
3. **Mono indices.** Items carry a `01`/`02` marker in the marker face; on a lime tile where a mark is wanted.
4. **One solid field.** Each page has a violet (or ink) panel with oversize type on it; the rest is paper.
5. **Ruled lists, not card grids.** Services, process, FAQ, contact and indexes are ruled rows with strong first columns.

## Structural move by family

| Family | Move |
| --- | --- |
| `shell` | Opaque paper header: wordmark in display type, links in Inter 600 with a small square under the current page (violet on the paper bar, lime on an ink one, since lime never sits on paper), one square violet action; the phone menu is a full-screen paper panel of large numbered links with the action kept at its foot. Footer: contact and links hung from a 2px ink rule, and the site name set huge across the foot. |
| `hero` | `hero.split`: the graphic statement: heading across the top, the picture left (on an offset solid field) and the copy right, one step lower; no picture: the copy steps in under the heading. `hero.centered`: a type-only statement (despite the ID, start-aligned) with an optional violet field. `hero.screenshot`: the work-first hero: heading over one wide selected-project picture with a caption strip (title, role, link). |
| `intro` | h1 at the left, the lead stepped to columns 7-12, a heavy rule beneath, mono breadcrumbs. |
| `features` | `features.grid`: the services statement: ruled rows (index, display title, description, arrow). `features.bento`: solid colour fields of different sizes, the featured one violet. `features.alternating`: pictures that step left and right with an index tile overlapping. |
| `content` | Stepped splits; steps as four columns of oversize numerals over a heavy rule; text in a rail beside the heading; schedule as a ruled mono timetable. |
| `stats` | Display-size figures under one 2px opening rule, separated by space (hairlines between rows on phones); labels small and mono. Empty items are hidden. |
| `testimonials`, `team`, `logos` | Quotes set in display type (never stars); team portraits on one ratio with every second item stepped down; logos as ruled names in the marker face, static. |
| `pricing` | Ruled columns, price in display type, no shadow, the featured plan on an ink field only when the author marks one. |
| `faq`, `data` | A start rail with the heading beside rows with display-size questions; tables under a 2px ink rule with mono headings. |
| `blog` | The selected-work grid, opened by a heavy rule: each tile its mono index (the first on the accent tile), labels and arrow on one line, its display title and premise, then its 4:3 cover, the covers alone stepping down a row at a time on alternate sides and a short last row composed rather than left with a hole, the featured entry large, and the `text` layout as a numbered, ruled project index with no thumbnails. |
| `media` | Reel poster with a labelled square play action and a credits strip; galleries on mixed ratios with mono captions. |
| `cta` | A large solid field with display-size heading and one action, with one lime index; start-aligned. |
| `contact` | Ruled list of methods with the email set large; a one-column form with square, strong-edged fields and labels above. |
| `layout`, `block`, `shop` | Same square, ruled, token-driven language, kept compact for columns and slots. |

## How Rondo differs from the others (checked against `docs/THEMES.md`)

- **Foundation:** serif display, pill buttons, calm editorial whitespace, bento with soft radii. Rondo: sans display at twice the scale, square corners, stepped columns and solid colour fields, mono markers.
- **Bramwell, Mullion (planned siblings):** Rondo does not use aligned corporate evidence panels, and does not let pictures lead with quiet captions: type, solid fields and case narrative carry equal or greater weight than imagery. Greyscale test: the first three sections keep a different rhythm, scale and graphic-to-photographic balance.

## Research (design queries, generic; adopted / rejected)

Gathered 11 December 2026 for each starter's niche.

- **Branding studios.** Adopted: oversized display type with tight tracking, mono structural markers, hybrid asymmetry, saturated colour fields against warm neutral chrome, case studies that open inside the client's world and document problem, thinking and application rather than logo mockups, visible "Start a project" action, descriptive 5-7 item navigation, a footer that is a last conversion point. Rejected: glassmorphism and heavy WebGL, blob shapes, mega logo walls, animated counters, large rounded colour containers (kept square), stark pure-white pages.
- **Digital marketing agencies.** Adopted: positioning in the first headline before case studies, concrete channel services not "digital marketing", a low-friction CTA by the second screen and a full intake form lower, expectations stated beside the call button, one page per service with a fixed structure (outcome, deliverables, process, evidence, CTA), qualitative before-and-after and activity evidence when numbers are not supplied. Rejected: fake dashboards, counters, partner badges and awards (cannot be invented), "full-service / innovative" copy.
- **Freelance designers.** Adopted: discipline and sector in the first line, availability as a plain, owner-controlled sentence beside a direct email, three or four deep projects not a thumbnail wall, a human About page that names client types and working style, short forms (under six fields) with a timeframe, email always shown. Rejected: poetic taglines, tool-logo lists, "process" cliches, multi-page questionnaires.
- **Video production.** Adopted: still poster with labelled play (no autoplay), one-line context beside the reel, a consistent project page (synopsis, format, role, credits, transcript link), stages with what the client provides at each gate, a short brief form without uploads and a stated reply time, captions/transcript access, 16:9 and 9:16 aware grids. Rejected: autoplaying hero loops, scroll-jacking.
- **Wedding planners.** Adopted: place, service and next step in live text in the first screen, plainly named packages with a "from" or pricing-approach line and what moves the price, a qualifying enquiry (date or range, location, guest count, service), an FAQ answering practical friction, warm architectural neutrals (apricot, plum, cream) with bold sans type and off-centre layouts. Rejected: script faces, florals as ornament, cinematic image-only heroes, countdown urgency.

## Trends research overlay (`.tmp/trends/`, 11 December 2026): decisions

Classified against the spec, which wins where they conflict. Evidence classes are the package's own: all of it is commentary, case studies or live examples, none measures conversion.

| Recommendation | Decision | What it became |
| --- | --- | --- |
| 2.1 Ownable typography and composition: one oversized statement, stepped alignment, a consistent way to introduce projects; keep Space Grotesk and Inter; allow long titles without manual breaks; enormous titles only for short propositions | **Adopt** | The signature in this brief. Headings use `text-wrap: balance` and `overflow-wrap`; the display token is a clamp that shrinks with the viewport; the wedding and freelance kits keep their service information and name in the first screen (no empty screens under a giant title). |
| 2.2 Signs of making (annotations, sketches, crop marks) in one controlled family | **Experiment, deferred out of the launch kits** | Rondo's one family is the mono index/marker and the square lime tile, which the owner can remove by not using eyebrows. No fake handwriting, no simulated paper damage. The process pictures (`fs-process`, `gm-board`, `ar-commonground-flow`) are fictional demonstration stills, labelled so. |
| 2.3 Case studies that explain judgement: premise, scope, two or three decisions, honest outcome when supplied, role and credits, optional modules that vanish | **Adopt** | Every kit's detail layout hides each fact row and section when its field is empty; seeded entries are written as premise, scope and decisions in prose; outcome text is optional (empty in Good Measure's three cases; the case layout then states that no figures are published). A concept-project state is covered by the entries with no outcome. |
| 2.4 Motion expressing the work: one simple reveal of the system, paused in the editor, static meaning intact | **Experiment, not shipped as a pattern** | Motion stays at the spec's 160-240ms control transitions; the shared `data-appear` lift is the only reveal and respects reduced motion. No loader, cursor replacement, hover-only labels or scroll-jacking. |
| 2.5 Practical creative-business structure: short expressive opening, next section helps choose a service or project, a contact close that is a large invitation with compact practical details | **Adopt** | Every kit's second section is selected work or services; `cta.banner` is a large solid field with one action; contact pages put the email and reply time (`contact.details`) beside a short form; the freelance kit works with one person, three projects and no testimonials. |
| 2.6 Controlled colour: keep paper/ink/violet, lime minor; coherent variations, not free decoration; a dark variation can suit a reel; a softer one a planner | **Adopt the discipline; accent already satisfied** | Three variations resolve every role (Signal, Mono, Warm). Warm softens the accent for the wedding kit. A darker reel variation is not shipped: the video kit puts the reel on one ink (`inverse`) band instead. |
| Cross-theme 3.3 staged information: summary leads to useful detail; disclosure only for secondary detail | **Adopt** | Service and project indexes lead to detail pages in every kit (collections); FAQs hold secondary detail only; prices, scope and next steps are on the page, not behind disclosure. |
| Cross-theme 3.6 spend effort on the second page and the decision point | **Adopt** | Each kit has entry layouts for its detail pages (project, case, celebration, service, sector) bound to the entry's own fields. |
| Cross-theme 5 baselines (contrast, reflow 320px, targets, no auto motion) | **Already satisfied / checked** | Contrast pairs for every variation (`contrast.ts`), 44px targets, captures at 360/390 and 1280, no autoplay. |
| Defer: custom page-transition engines, WebGL, specialised players, chat agents, simulated booking | **Defer** | None used. The video kit's reel is a poster with a note that it is unpublished in the demo, since no supported video asset exists. |
| Reject-for-this-theme | **Reject** | Hand-drawn texture across every section; a giant biography before work on the freelancer site; a wall of fictional client marks. |

Visual reference board (principle borrowed, and what is rejected): typography/composition: oversized sans statement with stepped standfirst (Koto's current site structure: distinct routes for work, services, team, contact; reject: its volume of clients and offices); process story: a project told as premise, decisions and application rather than six mockups (NN/g portfolio research; reject: fabricated outcomes); motion: layered forms expressing a process (Studio Dumbar's Meta Connect case; reject: an animated cursor and anything that hides content until a reveal).

## Kits

Five complete starters, each with its own sitemap and information architecture (`kits/`): `branding-agency` "Form & Signal"; `digital-marketing` "Good Measure"; `freelance-designer` "Alex Rowan"; `video-production` "Frame Current"; `wedding-planner` "Gathered Days". All businesses and people are fictional demonstration material; no testimonials, logos, awards, ratings or performance figures are invented. Route plans are in `.tmp/handoff/s1-report.md` and in each kit's file header.

## Fonts

Space Grotesk, Inter, JetBrains Mono (and DM Sans and Plus Jakarta Sans offered in Site styles), all bundled variable WOFF2 under SIL OFL 1.1 from the Fontsource packages already installed. No substitution from the specification (Space Grotesk and Inter were the preferred faces); JetBrains Mono is added for markers.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11. Tokens, base stylesheet, fonts, contrast pairs (all 40 pass in every variation) and the Signal, Mono and Warm variations are in place; `npm run foundations -- --theme rondo` read at 360 and 1280.
- Gate B (showcase and kits): pre-authorised by the supplied specification. Five kits written, captured at 390 and 1280 (and Mono and Warm), the showcase and the mixed `foundation,rondo` showcase built and photographed.
- Components: all 62 of Foundation's component IDs redesigned in Rondo's language (families `shell`, `hero`, `intro`, `features`, `content`, `stats`, `testimonials`, `team`, `logos`, `pricing`, `faq`, `data`, `cta`, `contact`, `blog`, `media`, `tabs`, `site`, `layout`, `block`, `shop`), default copy rewritten to a fictional brand-and-web studio, `lint:design` 0 errors (31 spacing-budget and literal-weight warnings, mostly the marker's `0.75em` gap), portability and sample-default tests passing.
- Content: ten page layouts, eighteen patterns, three variations, seventeen collection layouts (an article page any new collection starts with, and the five kits' entry and archive pages), five kits, 55 sample pictures (CC0, original, fictional; `media/NOTICE.md`).
- Not done here: `npm run builder:check` (no Builder checkout), editing exercises with a model, and the Builder's own redesign round trip; see `.tmp/handoff/s1-report.md`.
