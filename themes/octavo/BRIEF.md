# Octavo

Octavo is a publishing theme for discovery and sustained reading: independent magazines and blogs, newsletter writers,
authors and podcasters. A visitor finds a worthwhile article, edition, book or episode, sees who made it, reads it
comfortably and chooses a subscription or listening route. Its signature is **a compact masthead and topic navigation,
an editorial hierarchy that shows several stories at once, restrained sans headings, and generous serif typesetting for
long reading**. Every page is organised before it is decorated: what it is, who wrote it, when, under which topic.

Licence: MIT-0 (the scaffold's). Owner of the differentiation against Foundation, Bramwell (Ledger), Mullion (Gallery)
and Cruet (Table) (specification section 2).

## Audience

- The sites: a small specialist publication or blog; an independent newsletter writer; an author with books and
  appearances; an independent interview podcast.
- Their visitors: readers who arrive on an article from a link or a feed and decide in seconds whether the publication is
  for them; subscribers deciding whether to give an address; people looking for a book to buy, an event to attend, or
  an episode to hear and its show notes.
- What the owner types in: headlines and decks, long text with subheadings, lists and tables, bylines, dates, topics,
  episode notes and transcripts. Many have no pictures at all.

## Mood

Quiet, literate, well organised, a little warm. Restrained to expressive: restrained (centre-left of DESIGN.md section 2).
Flat to layered: flat. The mood is **Editorial, built on Precision**: thin rules, square corners, type doing the work.
Paper is conveyed by colour and typography, never by texture.

Admired: Works in Progress and Aeon (cream ground, serif reading, quiet navigation), Rest of World (a lead story with a
narrow latest rail), Delayed Gratification (whitespace as structure), Stripe Press (book-like article setting), Dense
Discovery (a newsletter that shows itself before asking for an address). Avoided: Foundation's airy serif hero with a
posts grid below, a service brochure, an image portfolio, restaurant-menu rules, distressed paper, rounded shadowed
cards, clickbait density.

## Research (Ask Google, December 2026) and what was adopted

| Finding | Adopted | Rejected |
|---|---|---|
| Independent magazines use asymmetric broadsheet grids (a lead plus a narrow latest column) rather than uniform card feeds | `blog.posts` Lead layout: one dominant story, two supporting, a ruled "latest" rail | Masonry feeds, equal-weight card grids as the default |
| Navigation is architectural: 5 to 7 items, themes/tags above content, search that is real | Compact masthead, `nav.topics` strip that wraps (never a hidden swipe rail), search only through the Builder's `site.search` | A fake search field |
| Warm cream grounds, flat sharp edges, serif for reading, sans or mono for metadata; rounded shadow cards, gradients and glass read as early-2020s | Paper `#fffdf7`, 1 to 2 px corners, 1 px rules, Inter metadata | Shadows, gradients, pills, blur |
| Reading: 60 to 75 characters, 18 to 21 px, line height 1.6 to 1.8, flush left, subheads in sans, one pull quote per 400 to 600 words, related reading after the article | Lora 19 px at 1.7; an entry page's whole column on one measure of about 68 characters (31 × the body size); sans subheads; related reading after the article | Sticky article header, sidebar over the text |
| Newsletter sites show the promise, cadence and a real sample edition before asking, one field, honest button copy, an archive that needs no email | `edition.preview` (a sample edition, open or framed), cadence stated in the promise, `block.signup` one field, archive route | Subscriber counts, reader quotes (no fabricated proof), pop-ups |
| Author sites: the book in the page body at trade proportion, excerpt, several retailers, an events list with date block and status, a living journal | `book.feature` (2:3 cover, facts list, retailer group), `content.schedule` as a date-block appearance list, an essays collection | Awards and review quotes (none supplied), a single store link, 3D covers |
| Podcast sites: latest episode first, per-episode pages with notes, chapters, guests, transcript, 3 to 6 episodes then archive; platforms prominent but not all of them | Episode pages with show notes, transcript and guests; listening links limited to RSS and two platforms | A play button without a source, a link-in-bio page |
| Metadata set small in muted sans with tabular figures, kickers as plain tracked text (no pills), bylines on one line with a separator, image-free cards held by rules and type | `text.small` / `text.eyebrow` tokens, byline `Name, date`, ruled story rows | Avatars in lists, coloured tag pills |

## Trend research (`.tmp/trends/`, 11 December 2026) and how each recommendation was classified

The package is design input; the specification and the one-way overlap contract win where they differ. None of it
changed Octavo's ownership against Foundation, Bramwell, Mullion or Cruet.

| Recommendation | Class | What Octavo did |
|---|---|---|
| 2.1 A clear editorial point of view (masthead, topic labels, a consistent lead-story presentation) | adopt | Compact masthead, `nav.topics`, `blog.posts` Lead layout. Expression stays in the type and one rust accent, with no fake window chrome. |
| 2.1 A bolder treatment for special issues or a featured series | experiment | Not built into the default. The Modern and Evening variations are the bounded colour experiments; a series treatment is left to a site that has a series. |
| 2.2 Homepage structure that matches the amount of content | adopt | Four different first screens: a lead group with topic strip (publication), promise, sample edition and ledger (newsletter), the featured book (author), the premise and latest episode (podcast). Every `blog.posts` layout is complete with 1 to 3 entries. |
| 2.3 Dense discovery on the home page, a quiet reading column on the article page | adopt | Discovery surfaces carry titles, decks, topics and dates; the article layout has no sidebar, no interruption and one reading measure from headline to last link. Related reading sits after the text. |
| 2.3 Keep the 19 to 21 px / 62 to 72 character reading target | already satisfied | Lora 19 px at 1.7 on a measure of 31 × the body size (about 68 characters). |
| 2.4 Authorship visible; a subscription promise in plain language | adopt | Bylines on every article, a contributors collection with real archives, a writer note and cadence in the newsletter promise. |
| 2.4 A useful sample before the signup request, an archive route, a real provider | adopt | `edition.preview` before `block.signup`; the archive needs no address; no signup claims success unless a provider is configured. |
| 2.4 No invented counts, endorsements or qualifications | already satisfied | Fictional names only; every sample is labelled as a sample; no counts, quotes or credentials. |
| 2.5 An episode as an addressable item with premise, date, notes and transcript | adopt | The episode layout shows topic, title, summary, date, length, artwork, notes and transcript, guests as archive links and more episodes. |
| 2.5 Do not imply hosted audio or a podcast-directory feed | adopt | No player is placed without an audio source. The Listen page says that the site's feed lists episode pages and carries no audio, and that platform links appear when the owner adds them. |
| 2.6 Books and archives as catalogues; no fake reviews or retailers | adopt | A books collection with cover, facts and a buy button that exists only when a link does; appearances are labelled examples; editions are browsed by issue, date and topic. |
| 2.7 Restraint in reading; personality on discovery surfaces | adopt | Paper, ink and one rust; kickers are plain tracked text, never coloured pills; no large rounded cards. |
| 2.7 Personalised feeds, compulsory dark mode, automatic summaries, "live" badges | defer | Evening exists only as an optional variation that was verified against every contrast pair. |
| Cross-theme 3.3 Staged information; 3.6 spend design effort on the detail page | adopt | Detail layouts for article, episode, edition, book, appearance and person; each shows a fact only while the entry has it. The reading pages (article, edition, episode) share one anatomy: kicker, headline, deck and a ruled line of facts; a cover on the same measure; the text ending on a square end mark; a colophon of people and topics; titled previous and next; more to read that repeats neither. An edition asks for the subscription after the sample, never inside it. |
| Cross-theme 3.5 Motion as a chosen part of a composition | already satisfied | None beyond a 120 to 180 ms tone change; reduced motion respected; no auto-cycling. |
| Cross-theme 5 baselines (contrast, 320 px reflow, 44 px targets, focus not obscured) | adopt | All 38 contrast pairs pass in each variation; the header is not sticky by default; tap targets are 44 px; every component is captured at 360 px with no overflow. |
| Advanced search, memberships, paywalls, automatic podcast distribution | defer | Separate capabilities; the Builder's `site.search` is used only where a site has search. |
| Reconcile bylines and profiles on a Redesign (author directory records are not carried) | defer (Builder) | Recorded in the Builder gaps: Octavo credits authors by name and models people as a tag grouping. |

## Materials

- **Faces:** Inter (the bundled stand-in for the preferred Source Sans 3) for the masthead, headlines, navigation,
  kickers and metadata; Lora (the bundled stand-in for Source Serif 4) for decks and all reading text. Headlines weigh 650
  to 700 with tracking tightening as size grows (display -0.028em to h3 -0.012em); lead headline 34 to 52 px at 1.1,
  secondary 24 to 30 px, list headlines 19 to 22 px. Body 19 px at 1.7. Metadata 14.4 px. Italics are synthesised until
  the Builder ships italic faces (docs/builder-gaps.md, #1006): italic is used only where an author writes it.
  Mapping: `font.display` is Inter and `font.body` is Lora, so text styles read the right face with no component
  naming a face.
- **Colour:** paper `#fffdf7`, white surface `#ffffff`, soft ground `#f6f2e8`, ink `#242424`, muted `#64605c`, rust brand
  `#913e2d` (links, subscribe, the selected topic), brand-strong `#6f2a1d`, accent clay `#e9a27e` (used on the dark
  band), rule `#d8d3ca`, inverse `#272522` with `#fffdf7` text. A page carries one colour: rust. All 38 contrast pairs
  pass. Prose links are rust and underlined, so colour is never the only cue.
- **Surfaces:** space, then a 1 px rule, then a soft ground for a sidebar or signup. No cards-in-cards, no resting
  shadows; `shadow.lg` only on dialogs and menus. Radii 1 and 2 px. The one heavy line is the masthead's strong rule.
- **Motion:** none beyond a 120 to 180 ms tone change on controls and links (reduced motion cuts them). No entrance
  presets, no parallax, no auto-cycling (`defaults.motion` is off).
- **Imagery:** 3:2 story covers, 1:1 portraits and episode artwork, 2:3 book covers; every layout is complete with no
  picture. Sample pictures are original, fictional, CC0 (see `media/NOTICE.md`).
- **Voice:** plain and specific. Headline: "What the bus shelter taught the town". Button: "Read the lead story".

## Moves by family

- `shell`: a compact masthead on the page's grid, closed by its one strong rule: the wordmark (30 to 42 px, weight 700)
  with search and the kit's one action (Subscribe, The books, Show notes) at the end of its line, then a Lora
  strapline in the 3/12 start rail with the routes starting on the column-4 seam, a collection's topics in a submenu
  under it. The action stays outside the phone Menu; a section's parent link is underlined on its pages, and only the
  exact page carries `aria-current`. The `nav.topics` strip and the colophon (identity in the rail, link columns from
  the seam, the small print split the same way) keep that seam, and a topic strip above a band that opens with a rule
  leaves its own hairline off, so every join is one line. Buttons answer by tone alone: nothing scales or moves.
- `hero`: there is no hero. Where a page opens with one it is an opening statement: a left-aligned sans headline over a
  serif deck, hung from a top rule (`hero.centered` is start-aligned despite its id; `hero.split` pairs it with a 3:2
  cover; `hero.screenshot` is a framed figure under the statement).
- `intro`: kicker, plain title and deck, with no rule of its own (a publication page header, not a banner); the first band's ruled rail is the page's one separator.
- `logos`: a quiet ruled line of names (for "as heard on" or "contributing to" only where the owner supplies real ones).
- `features`: ruled columns and numbered rows of short notes, never icon cards.
- `content`: a reading column with a sidebar-free layout; `content.text` is the long-form typesetting component.
- `tabs`, `stats`, `testimonials`, `team`: tabs as underlined sans labels; large figures with muted labels; quotes as a
  typeset pull quote with the source named; `team.grid` is the contributors list: square portrait, name, role, a line
  of biography.
- `pricing`, `data`, `faq`, `contact`, `cta`: hairline rows and tables with sans headers; FAQ as a ruled list; the call
  to action is a band on the section grid with a single action (or a one-field signup); contact is plain labelled fields.
- `blog`: the signature. `blog.posts` Lead (a dominant story, two supporting, a ruled latest rail), Rows (topic,
  title, byline and date, then deck, on ruled rows, useful with no image; landscape or square row pictures), Ledger
  (dated edition archive), Grid (3:2 covers), Text (headlines only). Any layout can end on a text link to where the
  rest are ("More in Streets", "All episodes"); a front page's lead headline can be its one Heading 1, with the
  supporting and rail stories a level below. `blog.featured` is one story set large.
- Collection archives are the same item system (`base.css.ts`): the heading in a ruled rail beside a full-width ruled
  list from desktop, one thumbnail track per list, a date column for text-only lists, and a preset per collection
  (articles and episodes as rows, editions, journal and events as ledgers, people as portrait rows, books as a 3:4
  cover grid).
- `media`: galleries and carousels on one ratio with editorial captions; audio is a labelled player that keeps the show
  notes beside it.
- `site`: a search field whose results are links with passages (the Builder's real search).
- `layout`, `block`: plain sections and compact ruled blocks.
- `shop`: product cards on one ratio with sans labels (kept plain; no shop in the four kits).

## Its own components

- `nav.topics`: a labelled, wrapping row of topic links with a selected state (text weight and underline, not colour
  alone); no component in the scaffold is a content-navigation strip.
- `book.feature`: a 2:3 cover, title, deck, description, a facts list (format, pages, imprint, date) and a retailer link
  group that is hidden when there are none; `content.media` has no facts or retailer group.
- `edition.preview`: a sample edition (issue number, date, title, deck, excerpt) with a link to the full edition, the
  newsletter's "show before ask" block: open on the page by default, its folio in the start rail, or framed as a sheet.

## Kits

All four are `siteTypes` publication or personal, scoped under Octavo (the Foundation theme also has a `journal` kit):

- `niche-publication` "Field Notes Quarterly": Home, Topic archives (category archives of the `articles` collection),
  Article detail, Contributors (`/contributors/`, record collection), Contributor detail, About, Contact.
- `newsletter-creator` "Useful on Fridays": Home, Archive (`/editions/`), Edition detail, About, Subscribe.
- `author` "Mara Linden": Home, Books (`/books/`), Book detail, About, Events (`/events/`), Event detail, Journal
  (`/journal/`), Article detail, Contact.
- `podcast` "The Open Notebook": Home, Episodes (`/episodes/`), Episode detail, About, Guests (`/guests/`), Guest detail,
  Listen (`/listen/`), Contact.

Route plan: each sitemap item is either a static kit page or a collection-owned route, never both. Relationships
(article to contributor, episode to guest) use reference fields with fixed entry IDs (see Builder gaps).

## How it differs

- **Foundation**: Foundation is a calm, airy serif-display business site with a split hero and green; Octavo has no hero,
  is sans-led in headlines with serif only for reading, is rust on cream, square and ruled, and starts with the
  masthead, topics and several stories on screen.
- **Bramwell (Ledger)**: its sans hierarchy exists to explain a service with evidence panels; Octavo's hierarchy is
  issue, topic, author and date around a story; swap Article for Service and Octavo's lead group still reads as stories.
- **Mullion (Gallery)**: pictures drive Gallery's sequencing and metadata is a whisper; in Octavo titles, decks and
  bylines are primary and every layout is complete with no picture.
- **Cruet (Table)**: Table is tactile and appetising with menu rules; Octavo uses ruled lists as an archive, no warm
  textures and no menu devices.

## Progress

Bar: 8. The author gates (A1 brief, A2 foundations, B showcase and kits) are pre-authorised by the supplied
specification and are recorded here as approved by it.

| Step | Status | Date | Commit |
| --- | --- | --- | --- |
| Gate A1: brief | approved by the specification | 2026-12-11 | |
| Scaffold | done | 2026-12-11 | |
| Gate A2: foundations | approved by the specification (38 of 38 contrast pairs pass) | 2026-12-11 | |
| Components | done: 62 scaffold components redesigned, plus `nav.topics`, `book.feature`, `edition.preview` | 2026-12-11 | see git log |
| Content | done: 4 kits, 14 layouts, 18 patterns, 7 entry layouts, 3 variations, 15 sample pictures | 2026-12-11 | see git log |
| Gate B: showcase and kits | approved by the specification; kit pages, entry pages and the Evening and Modern variations captured and read | 2026-12-11 | |
| Handover | done: `.tmp/handoff/` holds the report, the THEMES.md entry and the Builder gaps | 2026-12-11 | |

### Open notes

- `builder:check` was skipped: no Builder checkout was beside the worktrees.
- Kit entries cannot seed typed relationships, so people are tag archives (`/<collection>/tag/<person>/`).
- No archive layouts: the content DSL has no archive loop. Kits use the Builder's ready-made archive presets, restyled
  from `base.css.ts`; its words (the "Category" and "Tag" trail) and its card fields are the Builder's.
- Carousel buttons, the open phone menu and live error states were not exercised in captures.
- The shop family had a lighter-touch restyle than the editorial families.
