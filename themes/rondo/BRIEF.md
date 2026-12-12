# Rondo: brief

Rondo is the expressive, graphic theme: **large contemporary sans-serif type, deliberately stepped composition, solid colour fields and case-study storytelling**, for organisations whose customers buy judgement, taste and creative execution (branding and digital agencies, independent designers, film studios, event planners). The type and the composition must still say "Rondo" when every picture is replaced.

Traceability: this brief is the theme-level design intent from the supplied specification (working name "Studio", renamed Rondo, id `rondo`), recorded here. Gates A1 (brief), A2 (foundations) and B (showcase) were pre-authorised by that specification; they are recorded under Progress as approved by it.

## Audience

Small creative practices and the people who commission them. Visitors are deciding, in a few seconds, whether the practice has a point of view and whether the work is the right kind. The site has to show the work and the thinking, then make asking easy.

## Mood

Confident, graphic and exact. The drama is scale, a stair and flat colour running off the page; everything around it stays plain. Moods from DESIGN.md §2: **Editorial** (display type, asymmetric openings) crossed with **Precision** (ruled lists, square corners); no Soft, no Material.

## The signature: a stair

Every opening descends. A heading runs across the page at 96-132px; under it the copy stands on a solid field on the high step, and the picture stands one step lower on the same field, each running off its own side of the page. The stair comes back, smaller, all the way down: inner page titles sit on a band whose foot drops a step under the lead, pictures beside text stand on a low step of the field colour, process steps and portraits alternate their height, and the closing invitation is a full-width field with its first step cut from the corner, standing directly on the footer. The footer carries the site's name as large as the page allows.

What must survive in greyscale: the scale of the heading, the two heights of the field, the notched bands and the name at the foot.

1. **One step per look.** `space.step` sets how far a step drops: 24px in Mono, 72px in Warm.
2. **Fields run off the page.** A field touches at least one edge of the window; it is never a floating card. What stands on it keeps the page's columns.
3. **Mono indices.** Items carry `01`, `02` in the marker face, on an accent tile where a mark is wanted.
4. **Ruled lists, not card grids.** Services, process, questions, contact and indexes are rows under a strong rule (`space.rule`).

## Materials

- **Faces.** Space Grotesk for display and headings (400 to 700 by look), DM Sans at 18px for text and controls, JetBrains Mono for small markers. Warm brings Bricolage Grotesque for its headings. No serif anywhere. Statements are balanced so a short line never ends on one word.
- **Colour.** Each look is one ground, one field and one accent. The field is flat and large; the accent is small and never text on paper. No gradients, no blobs.
- **Surfaces and shape.** Square: 0 on panels, pictures and fields, 2px on buttons and inputs. Separation by space, then a rule, then a solid field; shadows are almost absent.
- **Motion.** 160-240ms colour and offset changes; everything readable first; reduced motion removes translation and scale.
- **Imagery.** Finished work and real situations in strong light, never only a desk seen from above: a poster on a wall, a lit wheelhouse, a laid table. Every section works with no picture at all.
- **Voice.** Plain, specific, a wink at most. No growth promises, no awards, no client logos, no invented figures.

## The looks

Each is its own site, set entirely by tokens (`variations/index.ts`): ground, opening, header, footer, field, the action on it, step, rule weight, section spacing, and the size, weight and tracking of every heading.

| Look | Ground and field | Type | Rhythm |
| --- | --- | --- | --- |
| Rondo (base) | Bone paper `#F6F2E9`, violet field `#5222CA`, lime mark | Space Grotesk 500 | 48px step, 2px rules |
| `signal` | Violet header and opening, white type, lime action, pale lilac pages | Space Grotesk 550, tall and open | 60px step, 2px rules, the deepest climb into a picture |
| `volt` | Lime header, opening field and closing, black ink, cobalt bands, white pages | Space Grotesk 700, the largest | 32px step, 4px rules, the shallowest climb |
| `mono` | Black page, white ink, stone field, no colour but the pictures' | Space Grotesk 650, compact | 24px step, hairlines, the closest spacing |
| `proof` | White page, vermilion field, black bands | Space Grotesk 400, calmer sizes | 64px step, hairlines, the most air |
| `warm` | Apricot page, plum field, dark plum bands | Bricolage Grotesque 550 | 72px step, hairlines |

## Structural move by family

| Family | Move |
| --- | --- |
| `shell` | Opaque paper header: wordmark in display type, links in DM Sans 600 with a small square under the current page, one square action; its colours are the look's own (`color.header`); the phone menu is a full-screen paper panel of large numbered links with the action kept at its foot. Footer: contact and links hung from a strong rule, and the site name set as large as the foot allows. |
| `hero` | `hero.split`: the stair, with the picture on either side, hung above the statement (`cover`) or standing down the page's edge (`column`). Flooded (`brand`), the copy stands on a block of the dark ground and the picture drops out of the colour. `hero.centered`: a type-only statement (despite the ID, start-aligned); on the solid field its ask stands on a dark block at the foot. `hero.screenshot`: the work-first hero: a heading over one wide picture on the field, or (`full`) the picture edge to edge with the page stepping up into it. |
| `intro` | h1 at the left, the lead stepped to columns 7-12; on a ground of its own the band's foot drops a step under the lead, on the page's ground a strong rule closes it; mono breadcrumbs. |
| `features` | `features.grid`: the services statement: ruled rows (index, display title, description, arrow). `features.bento`: solid colour fields of different sizes, the featured one violet. `features.alternating`: pictures that step left and right with an index tile overlapping. |
| `content` | Stepped splits; steps as four columns of oversize numerals over a heavy rule; text in a rail beside the heading; schedule as a ruled mono timetable. |
| `stats` | Display-size figures under one 2px opening rule, separated by space (hairlines between rows on phones); labels small and mono. Empty items are hidden. |
| `testimonials`, `team`, `logos` | Quotes set in display type (never stars); team portraits on one ratio with every second item stepped down; logos as ruled names in the marker face, static. |
| `pricing` | Ruled columns, price in display type, no shadow, the featured plan on an ink field only when the author marks one. |
| `faq`, `data` | A start rail with the heading beside rows with display-size questions; tables under a 2px ink rule with mono headings. |
| `blog` | The selected-work grid, opened by a heavy rule: each tile its mono index (the first on the accent tile), labels and arrow on one line, its display title and premise, then its 4:3 cover, the covers alone stepping down a row at a time on alternate sides and a short last row composed rather than left with a hole, the featured entry large, `alternating` as wide spreads (the picture eight columns, its words four, sides changing, a bar of the field colour stepping off its foot), and the `text` layout as a numbered, ruled project index with no thumbnails. |
| `media` | Reel poster with a labelled square play action and a credits strip; galleries on mixed ratios with mono captions. |
| `cta` | A full-width solid field with its first step cut from the top corner, standing on the footer; display-size heading and one action, start-aligned. |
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
| 2.1 Ownable typography and composition: one oversized statement, stepped alignment, a consistent way to introduce projects; keep Space Grotesk; allow long titles without manual breaks; enormous titles only for short propositions | **Adopt** | The signature in this brief. Headings use `text-wrap: balance` and `overflow-wrap`; the display token is a clamp that shrinks with the viewport; the wedding and freelance kits keep their service information and name in the first screen (no empty screens under a giant title). |
| 2.2 Signs of making (annotations, sketches, crop marks) in one controlled family | **Experiment, deferred out of the launch kits** | Rondo's one family is the mono index/marker and the square lime tile, which the owner can remove by not using eyebrows. No fake handwriting, no simulated paper damage. The process pictures (`fs-process`, `gm-board`, `ar-commonground-flow`) are fictional demonstration stills, labelled so. |
| 2.3 Case studies that explain judgement: premise, scope, two or three decisions, honest outcome when supplied, role and credits, optional modules that vanish | **Adopt** | Every kit's detail layout hides each fact row and section when its field is empty; seeded entries are written as premise, scope and decisions in prose; outcome text is optional (empty in Good Measure's three cases; the case layout then states that no figures are published). A concept-project state is covered by the entries with no outcome. |
| 2.4 Motion expressing the work: one simple reveal of the system, paused in the editor, static meaning intact | **Experiment, not shipped as a pattern** | Motion stays at the spec's 160-240ms control transitions; the shared `data-appear` lift is the only reveal and respects reduced motion. No loader, cursor replacement, hover-only labels or scroll-jacking. |
| 2.5 Practical creative-business structure: short expressive opening, next section helps choose a service or project, a contact close that is a large invitation with compact practical details | **Adopt** | Every kit's second section is selected work or services; `cta.banner` is a large solid field with one action; contact pages put the email and reply time (`contact.details`) beside a short form; the freelance kit works with one person, three projects and no testimonials. |
| 2.6 Controlled colour: keep paper/ink/violet, lime minor; coherent variations, not free decoration; a dark variation can suit a reel; a softer one a planner | **Adopt the discipline; accent already satisfied** | Five variations resolve every role, and each kit ships in a look of its own (above). |
| Cross-theme 3.3 staged information: summary leads to useful detail; disclosure only for secondary detail | **Adopt** | Service and project indexes lead to detail pages in every kit (collections); FAQs hold secondary detail only; prices, scope and next steps are on the page, not behind disclosure. |
| Cross-theme 3.6 spend effort on the second page and the decision point | **Adopt** | Each kit has entry layouts for its detail pages (project, case, celebration, service, sector) bound to the entry's own fields. |
| Cross-theme 5 baselines (contrast, reflow 320px, targets, no auto motion) | **Already satisfied / checked** | Contrast pairs for every variation (`contrast.ts`), 44px targets, captures at 360/390 and 1280, no autoplay. |
| Defer: custom page-transition engines, WebGL, specialised players, chat agents, simulated booking | **Defer** | None used. The video kit's reel is a poster with a note that it is unpublished in the demo, since no supported video asset exists. |
| Reject-for-this-theme | **Reject** | Hand-drawn texture across every section; a giant biography before work on the freelancer site; a wall of fictional client marks. |


## Kits

Five complete sites, each in its own look with an opening of its own, so that side by side they read as five businesses. All businesses and people are fictional demonstration material; no testimonials, logos, awards, ratings or performance figures are invented.

| Kit | For, and what the visitor came to do | Look | The first screen |
| --- | --- | --- | --- |
| `branding-agency` "Form & Signal" | An organisation choosing an identity studio; to judge its judgement | Base | The stair itself: the violet field climbs beside the statement, widens under it, and the work stands one step lower |
| `digital-marketing` "Good Measure" | An owner who wants results explained plainly; to book a call | `volt` | The proposition on a flood of lime, the ask on a cobalt block, and a street campaign running off the page and out of the flood |
| `freelance-designer` "Alex Rowan" | Someone with one project; to see finish and write | `proof` | White and light type, one finished design standing the whole height of the page's edge |
| `video-production` "Frame Current" | A producer; to see footage and send a brief | `mono` | A film still from edge to edge, the black page stepping up into it |
| `wedding-planner` "Gathered Days" | A couple; to feel the day and ask about a date | `warm` | The laid table hung from the header beside a plum field, the statement beneath |

## Fonts

Space Grotesk, DM Sans, JetBrains Mono and Bricolage Grotesque, with Inter and Plus Jakarta Sans offered in Site styles: all bundled variable WOFF2 under SIL OFL 1.1.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11. Tokens, base stylesheet, fonts, contrast pairs (all pass in every variation) and the variations are in place; `npm run foundations -- --theme rondo` read at 360 and 1280.
- Gate B (showcase and kits): pre-authorised by the supplied specification. Five kits written, captured at 390 and 1280 (and Mono and Warm), the showcase and the mixed `foundation,rondo` showcase built and photographed.
- Components: all 62 of Foundation's component IDs redesigned in Rondo's language (families `shell`, `hero`, `intro`, `features`, `content`, `stats`, `testimonials`, `team`, `logos`, `pricing`, `faq`, `data`, `cta`, `contact`, `blog`, `media`, `tabs`, `site`, `layout`, `block`, `shop`), default copy rewritten to a fictional brand-and-web studio, `lint:design` 0 errors (31 spacing-budget and literal-weight warnings, mostly the marker's `0.75em` gap), portability and sample-default tests passing.
- Content: ten page layouts, eighteen patterns, five variations, seventeen collection layouts (an article page any new collection starts with, and the five kits' entry and archive pages), five kits, 59 sample pictures (CC0, original, fictional; `media/NOTICE.md`).
- Not done here: `npm run builder:check` (no Builder checkout), editing exercises with a model, and the Builder's own redesign round trip; see `.tmp/handoff/s1-report.md`.
