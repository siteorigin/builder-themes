# Vantage: review

The theme's design decisions and the author's notes, gate by gate, with what the run made of them
(`.agents/skills/new-theme/references/owner-review.md`). The Decisions section is pasted into every design review's
brief for this theme.

## Decisions

An index: each decision lives in the code it governs (a token, a comment beside the component or stylesheet) and in
its check. D1 to D10 are the usage map, written for Gate A2 from the brief, DESIGN.md §3 and an independent review of
the foundations sheet (Codex, gpt-6.3-astra, 7/10, no restyle; its gate finding on control edges fixed). The author
asked for the first version to be built unattended; A1, A2 and B have not been before the author, and the author has since
settled the two businesses in R36. Broader gate decisions remain open. Ranges without a pool are DESIGN.md's defaults, which the brief does not ask to leave.

| ID | Decision: role, value, what the reader gains | From | Synthesis | Where it lives | Check |
|---|---|---|---|---|---|
| D1 | **Rhythm, three tiers.** Items within a section `space.lg` to `space.xl` apart; a section's heading `space.2xl` above its first item; section to section `space.section` (60 to 104 px); the one major break is the horizon's edge, where the detail circle takes the place of a gap. A band of mist or charcoal has `space.section` inside both edges, so it reads as one even block | Brief, DESIGN §3.3 | DESIGN defaults | `tokens.ts` space tokens; every section | `node scripts/measure.mjs` on every kit Home at 360 and 1280: each gap made by one token |
| D2 | **Measure, by role.** Prose and forms on `container.reading` 640 px (about 80 characters of DM Sans at 17 px; 45 on a phone); a lead or standfirst up to 60 characters; a directory row's explanation 40 to 65 characters in its white column; a name in the mist column 14 to 30 characters | Brief (68 to 76 target); Astra review | DESIGN §3.1 prose 65 to 90, lead 45 to 75 | `tokens.ts` `container.reading`; `FeaturesGrid.svelte`; `IntroPage.svelte` | measure.mjs at 1280 and 360; review |
| D3 | **Pairing, the two-weight headline.** A display or page heading is light (Libre Franklin 350 to 400) and its turn bold (`text.turn`, 750), on two lines where it is two sentences, so the eye reads the turn as the point. The standfirst under it is at least half the heading's measure | Brief; original Vantage slide | — | `tokens.ts` `text.*`, `text.turn`; `base.css.ts` heading turn; heroes and `intro.page` | review on every Home and inner opening at 360 and 1280 |
| D4 | **Type by role.** Body 17 px (DM Sans 400) at every width; small print 15 px for captions, dates and notes; labels (`text.eyebrow`) 14 px semibold, sentence case, never tracked capitals; buttons 16 px semibold; prices, times and dates compared in columns in `font.figures` (Inter) with tabular figures | Brief; Astra review (tabular figures) | DESIGN §3.1 | `tokens.ts` | computed styles on the showcase at 1280 and 360 |
| D5 | **The detail circle.** A true circle centred on the edge between two grounds, half on each, with a 6 px ring of page colour (`space.detail-ring`). Large (`space.detail`, 132 to 300 px) once in an opening; small (`space.detail-sm`, 72 to 88 px) in a list. With no picture it is an ink disc (`color.disc`) with a short fact, or the action's arrow; with neither it is left out and its space closes. Never on prose, tables, forms or plain buttons | Brief | — | `tokens.ts` `space.detail*`, `color.disc`; `HeroSplit`, `FeaturesGrid`, `IntroPage`, `PricingPlans`, `BlogPosts`, `TeamGrid` | review: every circle sits on a real boundary at 360, 768 and 1280; no empty frame |
| D6 | **Grounds and edges.** White page, mist (`color.surface-alt`) for bands and a directory's name column (one continuous ground the list's height, never boxed cells), charcoal for the navigation band, footer and at most one dark section a page. Hairlines only under the header's identity row on a phone, between table rows and between directory rows on white. No resting shadows | Brief; Astra overlap check (Pavilion) | House taste | `tokens.ts`; components | review on every kit Home |
| D7 | **The header.** Identity row 76 px on desktop (name flush with the first menu link below, practical line, one action at the far edge) over a 52 px charcoal band; the current page is a white tab joining the page; only the band is pinned. On a phone one 64 px charcoal bar with the name and Menu | Brief; original Vantage; overlap check (Broadsheet) | — | `ShellHeader.svelte` | capture every kit with `--shell` at 360, 768 and 1280; open the drawer |
| D8 | **Actions.** One primary action a section, filled action blue, 4 px corners, 48 px tall; a secondary outlined at 1.5 px; a text action with an arrow. On charcoal the primary is light blue with charcoal text. Focus 2 px at 2 px offset in action blue, light blue on charcoal | Brief; Astra review | DESIGN §3.8 | `base.css.ts`; `tokens.ts` | focus captures in `.tmp/foundations/vantage/` |
| D9 | **Shapes.** Photographs square-cornered; controls, filters and carousel steps 4 px; checks in 3 px squares. Circles only for the detail and fact discs, so the circle keeps its meaning | Astra review | — | `base.css.ts`; `tokens.ts` radii | review |
| D10 | **Motion.** No entrance animation; 140 to 150 ms tone changes; 220 ms menu opening; reduced motion removes all | Brief | DESIGN §3.6 | `content.ts` `defaults.motion`; `base.css.ts`; `ShellHeader.svelte` | review with reduced motion on |

## Delegated refinements, repair-01 (2026-12-14)

Made unattended in the repair pass after the fifth design review (7.0/10, findings R5-01 to R5-08), on the delegation
for A1 and A2 refinements that strengthen the stated identity. None is the author's approval; each is open at Gate B.
Revision: the repair-01 commits on `theme/vantage` after `ef35d04aa`.

| ID | Refinement and scope | Rationale | Alternative considered |
|---|---|---|---|
| R1 | **The opening is one screen.** `hero.split` Horizon: the picture runs to the page's edges at 14 to 20 rem, the detail circle on its lower edge at the content's end, the two-weight headline and the action under it, in 1280×800 and 360×844, the same composition at every width (no tablet cliff) | R5-02: the identity was split across two screens | Keep the beside format below the horizon; it made the opening a picture first and the point second |
| R2 | **Without a picture the silhouette holds.** The Words format and a horizon with no picture set the headline on a mist field the width of the page, with the fact disc crossing the field's lower edge; each kit's fact names what the visitor decides by (Foldwell "Books from 25 copies", Morrow "Rides every Saturday", Saturday "Ages 5 to adult", Kestrel "Crew included") | R5-03: Kestrel and the no-picture case read as another theme | An empty frame or a stock pattern; rejected as a false picture |
| R3 | **Kestrel opens on the horizon** with a lamp on the truss in the circle, instead of the faders beside the headline. New CC0 close-ups for Kestrel, Morrow and Saturday, and the Foldwell and Morrow horizons mirrored so their subject sits clear of the circle (`media/`) | R5-03: a circle must enlarge something in the scene | Recrop the existing faders; no crop showed the scene's subject |
| R4 | **Inner arrivals turn and answer.** `intro.page` is a compact muted band (2xl padding) with the light-to-bold turn, and its second line is the page's answer (an address, a lead time, a fee basis); the current page is no longer repeated in the breadcrumb | R5-05: inner pages could belong to any theme | Keep the section-height band; it pushed the answer below the fold on phones |
| R5 | **A form that cannot send offers the phone and email first.** `contact.form` `direct` (the kit's own channels only): large and bold before the fields while not connected, a quiet line once it is | R5-06: a disconnected form was a dead end | A separate contact section after the form; Kestrel had one, and it came after the dead end |
| R6 | **Fewer circles.** A list's circle carries a close-up or a deciding fact (A1/B1, 6 kW, 1 copy); echoes of a name or note are gone; steps are plain figures on their rule; an event without a picture has its date set large in the column, no disc; a row's mark is 85% of `space.detail-sm`; the name column a shade deeper; a row's destination sits under its description | R5-07: the dots were the strongest rhythm on the page | Shrink every disc; it kept the noise and lost the legible prices |
| R7 | **Directory to detail and back.** Foldwell's Guides use a Directory index (date column, small circle, title link) and are in the menu; an entry's picture is the opening's circle; Saturday's and Kestrel's Home rows lead to their Classes and Hire pages, where each row carries time, place, fee or basis and the way to book | R5-08: the index fell back to framed tiles | A collection per kit; would have replaced pages with thin entries |
| R8 | **After hours: three grounds in the header.** `color.menubar` #2A343E so the name row, the band and the current tab differ | The prep check: the band and the tab merged | Lighter tab; it broke the tab's join with the page |
| R9 | **Tablet stacks split introductions** (`intro.page` split, `features.grid` introduction) below 1024 px | R5-07: a long lead rose above a short heading at 768 | Start-align at 768; the sentence still outran the heading |

## Delegated refinements, repair-01b (2026-12-14)

Made unattended on the instructions that followed repair-01, within the brief's scope. None is the author's approval;
each is open at Gate B. Revision: the repair-01b commits on `theme/vantage` after `0e2667969`.

| ID | Refinement and scope | Rationale | Alternative considered |
|---|---|---|---|
| R10 | **One collection per directory** (supersedes R7's alternative). Foldwell `services` (`/services/…`), Kestrel `hire` (`/hire/…`), Morrow `services` (`/workshop/…`), Saturday `classes` (`/classes/…`), Common Tongue `courses` (`/courses/…`): entries with pages under the directory page and no index of their own (the directory page is the index, and the trail leads back to it), in the collection's own order. The rows on Home and the directory page, and Morrow's two price menus, are connected to it; the authored rows stay for a disconnected list. Foldwell's three detail sections move onto their trades' pages; entry text says only what the kit said, trimmed so the lead and body don't repeat | BRIEF Journeys: entry pages from a connected collection, and one edit reaches both | Keep separate sections per offer (Foldwell's), which repeated each offer's text and left the other kits' rows going nowhere |
| R11 | **Service and course entry layouts.** `service`: name with price in the turn, note over it, picture (else fact) in the circle, description, the next step. `course`: name with when in the turn, level in the circle when there is no picture, then level, where, how long, fee and tutor as a short list (a field left empty drops its row), description, the next step. They replace the unused `offer` layout | The inner page keeps the theme's arrival (R4) and answers with the facts a visitor decides by | A shared offer layout with every field; it showed empty facts for services |
| R12 | **A connected row links its name.** In `features.grid` and `pricing.menu`, a row with a destination and no link words of its own (as a connected row is) makes its name the link, underlined; rows with link words and every row in the editor are unchanged | Rows read from a collection carry the entry's page and no words for it | A fixed "More" label on every row; a vague link repeated four to six times |
| R13 | **The directory circle reads a close view field.** Services and courses have a `closeUp` image for the row's circle; the entry's own picture fills its page's circle. Only the close views of repair-01 fill rows (Foldwell's spine, Kestrel's staging and faders, Saturday's thumbprint) | R6: a list's circle carries a close-up or a deciding fact | Read the entry's featured image in the row; every row got a circle of a wide scene |
| R14 | **An empty directory says so where its rows would be.** Studio's one-line message (`listSources.empty`, "Nothing is listed here yet. Ask us on the Contact page what we can do.") sits under the section's heading at reading size, on the band's ground when the band is mist or charcoal; a directory with no introduction and no rows hides itself | BRIEF empty states | Leave Studio's default placement: the line fell after a full section's room, on the wrong ground |
| R15 | **The band's focus ring.** The header's ring colour and offset tied with the base stylesheet's focus rule, which comes later, so the band's ring was action blue (2.2:1 on charcoal) and the selected tab's ring fell outside the tab, on the band (1.8 to 2.2:1). The band now sets its ground's ink and the base rule reads `--so-focus-offset`, so each ring sits inside its tab: 7.2 to 10.6:1 on the band, 6.5 to 10.1:1 on the selected tab, in all five looks | Capture gap from repair-01: focus with the selected tab, without colour | Give the header's own rule more weight; DESIGN keeps one class of specificity |

**D1, measured (correcting repair-01).** repair-01 reported that two same-ground sections were separated by both
paddings. That was wrong: the theme's base stylesheet already joins a section to a neighbour on the same tone (and a
call-to-action band to a default section before it), keyed on the components' own classes, so every kit and any
section an owner inserts follows it. Measured on every page of the five kits at 360 and 1280, 74 renders at
`0e2667969` and 118 now (`.tmp/new-theme/vantage/repair-01b/pace-all-*.json`): every same-ground join is one
`space.section` (60 px at 360, 103 at 1280) before and after this pass; different grounds keep both edges' room (120/206), a compact introduction band
then a section 108/151, and a statement band on the tone before it one interval (60/103), so bands, the statement band
and a compact band after a detailed introduction still read as separate grounds. Homes are shorter because connected
rows link their names instead of carrying a link line: Foldwell 3,797 → 3,679 px at 1280 and 5,258 → 5,050 at 360.

**Open after repair-01b.**

- Studio gap: `listSources.empty` is plain text, so an empty directory names the Contact page but cannot link to it.
- After Hours: the selected tab (the page's ink ground) differs from the band by 1.4:1 in luminance; in greyscale it
  reads as a notch joined to the page, not a clear tab. R8's three grounds hold in colour.
- Morrow's workshop entries have no picture, fact or body: each page is the arrival band and the booking button. They
  say what the menu says and nothing is invented to fill them.

## Delegated refinements, repair-02 (2026-12-14)

Made unattended on the instructions that followed the second design round, within the brief's scope. None is the
author's approval; each is open at Gate B. Revision: the repair-02 commits on `theme/vantage` after `26b813224`.

| ID | Refinement and scope | Rationale | Alternative considered |
|---|---|---|---|
| R16 | **A linked name is a 44 px target.** In `features.grid` and `pricing.menu` the name link reaches 44 px each way into the room around its line (padding and an equal negative margin, so the row keeps its rhythm), its focus ring round the whole target | Design round two R6-03: the names gave a finger only a line of type | Give the whole name cell a minimum height, which would loosen every row |
| R17 | **The current tab is edged.** The current page's tab is edged on three sides in the band's ink (11.1:1 against After Hours' band), in every look, resting and pinned; the phone rail and the inset focus ring are unchanged | R6-04: in a dark look the tab's ground differs from the band by 1.4:1 | A lighter tab surface with its own ink in dark looks, which breaks the tab's join to the page |
| R18 | **A circle holds a code, a phrase is a line.** A row's fact or an opening's disc fact of up to seven characters and two words (A1, 1 copy, 6 kW) stands in the circle; anything longer is a line under the name or title in its own ink, never cut or shrunk. A course's level or ages is its opening's eyebrow, once, and the facts list no longer repeats it | R6-07 | Shrink the words to fit the disc, which the review ruled out |
| R19 | **An offer's facts live on its entry alone.** Saturday's directory row reads each class's day and time and its ages (one comparison), and the Home timetable is gone; Common Tongue's weekly schedule and course pairs are gone, its fees and teachers' notes name no course; fee rules name no class. Booking, enrolment, workshop and quote forms ask for the class, course or work in words beside a stable choice (a free session or the term, one course or two) | R6-01: one edit gave two answers. Studio copies a kit's list connections but not a form's choice connections, so a select cannot follow the collection from a kit | A select of today's names, which goes on offering a renamed or withdrawn class |
| R20 | **Book printing's price matches its minimum.** "From 25 copies" over "$9 a copy at 25"; the break prices stay in the Services table alone, and the entry says where | R6-02 | "$4 each at 500 copies", which leads with a price a short-run buyer cannot have |
| R21 | **Each kit's empty list names its own way to ask** (Check a date, Enrol, Get a quote, Visit, Book a place), with room above and below; an empty directory archive loses its lone rule | R6-06 | One shared line, which named a Contact page four kits lack |
| R22 | **Workshop entries add what the menu leaves out** (how long, what to bring, how parts are agreed); Wheel build says to name the build when booking, and the booking field takes any work in words. The previous and next links stand under the reading column | R6-09 | Leave the entries as the menu's sentence |
| R23 | **The opening hands straight to a directory.** A directory with no introduction of its own after an opening on the same ground starts one smaller step under the opening's action. Foldwell's Home drops the directory's repeated introduction and the hero's second link and keeps its promise to one line, so Book printing is in the first screen at 1280 by 800. On a phone a row with no circle closes round its words | R6-10 | Force the opening's height, which the review ruled out |
| R24 | **Morrow's close-up is replaced** by a spoke key on a nipple at the rim, the other hand on the tyre. Hero split's guidance says how the picture is cropped and to change or clear the detail with it | R6-08 | Keep the old inset, whose tool hung mid-spoke |
| R25 | **Every inserted section is a printer's example.** Manifest defaults are one small printer's coherent section from Foldwell's facts, the instructions moved into field descriptions; each family's first fixture is its best case. Testimonials quote the workshop's own people on how the work is done (never an invented client); the logo strip names materials; figures are service terms. Fields a page or an import may leave out (an introduction's turn and fact, a call to action's and media section's fact) stay empty | R6-05, DESIGN §7 | Empty defaults, which insert a blank section |

**Open after repair-02.**

- Studio gaps: a kit cannot connect a form's choices to a collection (`choiceSources` is not copied by kit placement),
  so the forms take the class or work in words; `listSources.empty` is plain text, so the empty line names the page
  but cannot link to it; a theme's archive layout shows nothing of its own when no entry is published.
- A blank page introduction has no turn and no disc (an import fills only its title); its two weights show in the kits.
- The workshop's own staff quoted in the testimonials defaults is a delegated choice the author may prefer otherwise.
- Foundation's own split hero and testimonials overlap on a mixed host (design round two R6-11): Foundation's, not
  Vantage's, recorded for the author.

## Delegated refinements, repair-03 (2026-12-14)

Made unattended on the instructions that followed the in-app review (App 01, findings A1-01 to A1-17), within the
brief's scope. None is the author's approval; each is open at Gate B. Revision: the repair-03 commits on
`theme/vantage` after `c98c56b8f`. The author settled A1-07 in repair-04 below.

| ID | Refinement and scope | Rationale | Alternative considered |
|---|---|---|---|
| R26 | **Each fact is said once, by what sells it.** A price, time, fee, run size or delivery term lives on the entry or the page that sells it; other pages send people there with a short decision. Morrow's dated rides are on Rides alone (Home's calendar is gone, its row says where the times are) and a week that runs as usual is not listed again; Kestrel's packages, their prices and delivery terms are on Packages alone (Home has a band to compare them, Hire's question links there); each course's and class's fee is on its entry alone; Book printing's run sizes and prices are the Services table alone; entry bodies no longer repeat their own price; the header's practical line is a place, never hours; reply times are on the form's page | App 01 A1-01 to A1-04: one ordinary edit, saved and exported, left a second, stale price or time on another page in every kit | Bind both copies to one source (an events or packages collection connected in two places): more for an owner to learn, and a plan's inclusions and a calendar's exceptions do not map onto a collection's fields |
| R27 | **A rename reaches every page.** The footer's name is the site's name exactly and the footer sets the sign-off's full stop itself (none after a name that ends in one); the search page's heading and every page and site description no longer write the name in as text | A1-05: Studio follows a label that is the name; `{siteName}.` and expanded copy kept the old name | Leave the stop in the name and ask Studio to strip punctuation, a change to Studio's rule for every theme |
| R28 | **An arrival carries its next step.** `intro.page` has an optional button beside its description. Service and course pages use the split arrival: name and price or time on the left, summary and the entry's next step on the right, in the first screen on a phone; the step no longer waits after the prose. Each directory page's arrival carries the kit's action, so an empty list sits under a working button. The page each header action leads to (quote, enrol, book) leaves the menu, so a phone's menu does not offer it twice | A1-12, A1-13, A1-17 | A next-step band after the list: still below the fold on a phone, and still a second introduction |
| R29 | **Kestrel is hired by the day,** as the brief says (packages, sound and lighting); Sound states its room sizes (up to 100, or 200 seated) and its row says "Up to 200 guests"; the date form asks how many guests and takes the package or items in words | A1-08 and BRIEF Journeys ("Hire rates are per day") | Keep evening rates beside daily power and staging, which the review found inconsistent with the brief |
| R30 | **Morrow times each job and asks, never books.** Each workshop entry's fact is its time (While you wait, Same day, Two days, About a week), shown beside its price in both menus and under its name on its page; the workshop's arrival no longer promises same-day work for everything; every action is "Arrange a service" to the request form, which says nothing is booked until the shop confirms | A1-09; BRIEF: "A request is never called a booking" | A footnote of exceptions under the menu, which a visitor reads after the promise |
| R31 | **Fee pages are policy.** Common Tongue's and The Saturday School's Fees list what every fee covers, how two combine ($40 off the second course; $30 off a second class on the same morning, the same totals as before) and free places or the open evening, as directory rows with the figure in the circle | A1-03: "Make fee policy describe inclusions, concessions and combinations" | A table of current fees by course, which repeats every entry's fee |
| R32 | **A row with no excerpt reads as finished.** A directory row with nothing for its white column (a new entry without an excerpt) shows its note there; the note field's help names the Excerpt | A1-11 | Collapse the row's white column, which broke the continuous mist column |
| R33 | **An upright opening picture stands beside the words.** A portrait picture in the Horizon format takes the beside layout, where its height has room; the Detail's label says it is a close-up of the picture, and its help says to change or remove it with the picture | A1-14 | Keep the horizon crop and rely on the warning, which left a fifth of the picture |
| R34 | **Patterns for a second business:** Course comparison, Service menu with times, Hire by room size and Fee policy, each made of Vantage's directory, menu and statement band | A1-15: Insert taught only a printer | Rewrite the manifest defaults for a school, which would swap one business for another |
| R35 | **Empty is honest.** A price menu with nothing listed drops its note; Saturday's Home band asks who the class is for rather than inviting a trial of classes that may not be listed | A1-10 | Hide whole sections when a list is empty: Studio gives a component no reliable signal that its list is connected and empty |

**Open after repair-03.**

- A1-16: `--shop-samples` on the showcase fails for any theme whose default kit has no sample shop (Foundation fails the
  same way; Barrow, whose kit declares one, passes): the shared showcase links sample products and collections that only
  a kit's sample shop gives pages. Foldwell has no `/shop` although the brief names one.
- Studio gaps carried over: a kit cannot connect a form's choices to a collection; an empty list's line cannot link.
- The showcase's embed fixtures name made-up cal.com accounts; they load only when a visitor presses Show.

## Repair-04, 14 December 2026

**R36. Author decision on App 01 A1-07 at `73552259a`.** Restore the businesses in Journeys. Common Tongue
translates documents and interprets meetings. The Saturday School offers local adult short courses across disciplines.
Keep Copybook without pictures and Orchard with the thumbprint. This supersedes the tuition and children’s class
decisions in R2, R7, R10, R19, R31 and R35. The decision covers the two businesses. Gate B remains open.

**R37. Common Tongue, implemented in `89ed675d2`.** The two weights give the greeting and its translation. The disc
shows the direction of that example. Home and Languages and services share one collection. Add a pair as a service,
put its direction in Short note and the kind of work in Excerpt. Interpreting takes a date request. Written work leads
to Rates and an email quote. The form takes languages in words so a new pair needs no second edit. The owner test
added English and British Sign Language and removed an imported picture. The greeting and disc survived export.

**R38. The Saturday School, implemented in `908e125b1` and `e3d7f3442`.** Each course owns its date, prerequisites,
outcome and materials in the excerpt, fee, practice text and one tutor reference. A profile reads back the courses
linking to it. A separate hand-maintained timetable or tutor roster would give the owner a second list to reconcile.
The sheet sits beside the facts on desktop and follows them on a phone. Its text file comes from the same words.
Adding Drawing in ink and moving Wheel-throwing from Eve Ford to Nora Bell changed the corresponding lists on export.

The existing mixed-age scene would suggest a children’s class. The opening pairs hands shaping a pinch pot with the
marks on its rim. The wheel lesson stays in type until a picture of someone throwing on a wheel is available.

## Repair-05, 14 December 2026 (delegated, pending independent review)

**R39. The book decision belongs to the work.** Supersedes R20 and the print exception in R26. The Services
collection uses Work and materials. Price, the two further runs and their basis live together on Book printing.
The full picture stays beside the process, including on a portfolio entry with no price. Choose a featured picture
for the whole piece and reserve Close-up for an index detail. The index and Home read the collection. Withdrawing
the trade removes its terms too. The permanent file check on Guides and news still leads to a quote with zero posts.

**R40. Ask about the selected work.** An entry can pass its title to the form. Packages can do the same with a
plan name. On the receiving form, choose the short text field for the enquiry. Keep it editable and leave it blank
on direct arrival. Never hard-code an example from a changing directory. Sound carries its seating limit beside
the action. Standard service qualifies same-day work by weekday and asks Saturday visitors to arrange pickup.
Morrow’s opening hours remain on Visit. The prompts still make sense with an empty list.

**R41. Replacing the horizon.** Use the Media group in Split hero. Automatic keeps a portrait or a picture wider
than 2∶1 whole and uses the fact. Change Picture crop and Circle independently for a matched pair. Compare Desktop
and Phone, including the lettering at both ends of a sign. An ordinary landscape can still need a new detail.
With no picture the old detail cannot stand for it. Keep the fact short. No circle is an explicit choice.

**R42. Sparse rows and new pages.** Supersedes R25 for Page introduction. Insert it for a title alone, then add
a turn, explanation or destination if needed. Where a directory entry has no excerpt, put its note in the explanation
column in Edit and on the site. With neither, let the name span the row. Keep the longer story on the entry.
The phone menu draws its open mark in a square so both diagonals have room.

**R43. Compare before opening.** Common Tongue offers a direct choice between speech and documents. The school
shows duration and fee beside the date, level and outcome in connected rows. When, fee and sheet text on the entry
use native text bindings. The download reads the same sheet without printing a second copy. The form leaves
confirmation to the runtime so the hidden reply cannot supply a search result.

**R44. Limits to take to Studio.** In development exports the search index can omit visible component-only words,
including plans, events and a rate inside a directory. Direct visitors to the owning page. Duplicating every term
in a hidden field would defeat R26. The development profile with a second Foundation pack can also fail in Insert.
The shared sample shop routes in A1-16 remain open. These need separate central verification before handover.

### Repair after App 03 · 14 December 2026

**R45. Course resources are optional.** In Orchard, read the date down a ruled list, then compare duration,
fee, prerequisites and what the fee covers. Follow the tutor’s name to see their other courses. The reference
belongs to the session. A blank Take-home sheet removes both the instructions and the download. Clearing the
last exercise needs no change to Courses. Ask shows the session date from the link as a reminder. The visitor
can still suggest another day. A shared link carries the date at the time it was copied. Check the current
course before confirming a place.

**R46. Keep the choice through the next step.** Underline a parent section in the bar and keep the current
page treatment for the exact address. In Copybook, set the two service headings over the language pairs.
Leave Service heading blank on a pair. Pass a spoken pair to Request an interpreter, send written work to
Rates and use the second route for a pair with both. In Spoke, the short selection leads to the full labour
menu. Choose Workshop and its Arrange a service section for a new repair. The page’s own jump also keeps
a name passed to the top of Workshop. A fresh visit starts with a blank field.

**R47. Show terms at the decision.** The complete stitch picture belongs with the binding choice and the
inside-margin check on the printed proof. Repeat the same enquiry after it using the work’s own name,
destination and label. Keep the preparation checklist available without posts. In After Hours, edit the
included delivery distance once in the Packages introduction to the price list. The endpoint is included.
Hire and the date request point there. Setup follows guest arrival time.

**R48. Pair the pictures deliberately.** Automatic compares the lead with the reference file for the detail.
A different file uses the fact, or leaves the edge clear. The reference is an editing aid and never another
visible picture. Keep the original square pottery composition. Check both crops after replacing art, especially
if replacing the contents of the same file. Choose Use detail to keep a deliberate pair. Use Show whole
picture for work whose edges matter.

**R49. Start a commission site from blank.** Create Commission, Moonlit garden and Round mirror first so the
patterns can resolve their links. Insert Framing comparison on Home, Framing project on each work page and
Framing enquiry on Commission. Change the names, destinations and pictures together. The project title becomes
an editable suggestion. Connect the form service before publishing. The pattern supplies no recipient or price.

**R50. Shared work remains.** Keep the actual Foldwell destination. In the shared showcase, a missing Guides
page can redirect file preparation to Pricing. The sample shop routes, development Insert with a second
Foundation pack and incomplete development search extraction also need central verification. These decisions
do not settle Gate B or assign a new grade.

### Repair after App 04 · 15 December 2026

**R51. Keep the visitor’s answer.** A fresh enquiry link suggests the selected name once. The form
leaves history returns and reloads to the browser and Studio’s draft keeper. A cleared field stays
empty. The site never puts the visitor’s correction into the link. Check a changed answer, a blank,
a direct arrival and a second choice on each kit, including a framing commission on another host.

**R52. Match the invitation to the rows.** On Spoke, link the three short choices by name. Keep the
Home price list connected to all published jobs. Set Items in a preview to four and point Full list
destination to Workshop. The link appears only when another row exists. Without the link the menu
shows everything it receives. At zero, offer a quote and directions to the shop. The standard service
distinguishes weekday turnaround from Saturday pickup. Ask for the collection time with the repair.

**R53. Put the two services first.** In Copybook a Service heading marks a starting choice. Home
explains these choices. Languages shows the same destinations as short links before the pairs. Put a
new pair’s direction in Short note, its work in Excerpt and leave Service heading empty. This keeps
the spoken and written routes ahead of even the newest pair. Use the full list view for an ordinary
directory that follows collection order.

**R54. Check the inside edge.** In Foldwell the directory keeps the stitch detail. The work page
shows two open sample books beside the run prices and proof check. At phone width read the price
basis, see both spreads together and then check where the line ends. The text explains the difference
without a photograph. The new sample illustrates binding behaviour and makes no customer claim.

**R55. Distinguish the two pottery classes.** Keep the thumbprint on the Orchard opening. The glazed
bowl belongs to Wheel. Each course’s featured picture now supplies its opening, both listings and
the tutor’s list. Check the small circle when replacing it. Removing it leaves the outcome, time and
fee in words. Ask names the date in the link and puts current courses beside it. The preferred date
stays open to a different request. A copied date says nothing about availability.

**R56. Give a search miss a next step.** On After Hours, a search without results offers the Packages
page. Owners edit the plan there once. Development search extraction still needs a shared fix. Keep
R50 open for the browser showcase and Studio. These delegated changes await independent verification
and the author’s Gate B review, including both new sample pictures.

## Repair-08, 15 December 2026 · delegated before Gate B

**R57. Order the timetable by the session itself.** In Courses use When for the local date and
start time. Home, Courses and each tutor’s list use the earliest start first, even if the newest
entry is the last class. Before moving a session, read the note under When. Check the tutor and the room
against other sessions for the full duration, then check the order. Studio sorts the lists. The
owner checks for overlaps. A class can still be discussed through Ask when no date is listed.
R55 still governs the bowl, exercise and date in a copied link.

**R58. Only the directory names a language pair.** This revises the example in R37. “One message.
Two languages.” and the A → B disc describe the work without tying Home to a pair that the owner
may withdraw. The compact Meetings and Documents choices come before the first pair on a phone.
The closing band gives both enquiries even when the directory is empty. Keep direction in Short
note and work in Excerpt as in R53.

**R59. Put the workshop first.** Keep the horizon and wheel close-up, with one service action.
A row of three short titles starts with Workshop and gives Saturday rides one place. The first
comparison gives the price and turnaround. Workshop retains the full grouped descriptions.
The preview and the four-row rule in R52 still read the jobs. Extra copy on a shortcut restores
the card layout. Visit and a blank repair request remain available at zero.

These changes await the author’s review. The independent App 05 marks apply to the preceding
revision. R50’s shared cases remain open.
