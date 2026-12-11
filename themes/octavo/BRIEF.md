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
| Reading: 60 to 75 characters, 18 to 21 px, line height 1.6 to 1.8, flush left, subheads in sans, one pull quote per 400 to 600 words, related reading after the article | Lora 19 px at 1.7 on a 720 px column; sans subheads; related reading after the article | Sticky article header, sidebar over the text |
| Newsletter sites show the promise, cadence and a real sample edition before asking, one field, honest button copy, an archive that needs no email | `edition.preview` (a framed sample edition), cadence stated in the promise, `block.signup` one field, archive route | Subscriber counts, reader quotes (no fabricated proof), pop-ups |
| Author sites: the book in the page body at trade proportion, excerpt, several retailers, an events list with date block and status, a living journal | `book.feature` (2:3 cover, facts list, retailer group), `content.schedule` as a date-block appearance list, an essays collection | Awards and review quotes (none supplied), a single store link, 3D covers |
| Podcast sites: latest episode first, per-episode pages with notes, chapters, guests, transcript, 3 to 6 episodes then archive; platforms prominent but not all of them | Episode pages with show notes, transcript and guests; listening links limited to RSS and two platforms | A play button without a source, a link-in-bio page |
| Metadata set small in muted sans with tabular figures, kickers as plain tracked text (no pills), bylines on one line with a separator, image-free cards held by rules and type | `text.small` / `text.eyebrow` tokens, byline `Name, date`, ruled story rows | Avatars in lists, coloured tag pills |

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

- `shell`: a compact masthead (wordmark 30 to 42 px, weight 700) with its primary routes on one line under a strong
  rule, one optional subscribe action; a colophon footer hung from a strong rule with topic and publication columns.
- `hero`: there is no hero. Where a page opens with one it is an opening statement: a left-aligned sans headline over a
  serif deck, hung from a top rule (`hero.centered` is start-aligned despite its id; `hero.split` pairs it with a 3:2
  cover; `hero.screenshot` is a framed figure under the statement).
- `intro`: kicker, plain title, deck and a ruled meta line (a publication page header, not a banner).
- `logos`: a quiet ruled line of names (for "as heard on" or "contributing to" only where the owner supplies real ones).
- `features`: ruled columns and numbered rows of short notes, never icon cards.
- `content`: a reading column with a sidebar-free layout; `content.text` is the long-form typesetting component.
- `tabs`, `stats`, `testimonials`, `team`: tabs as underlined sans labels; large figures with muted labels; quotes as a
  typeset pull quote with the source named; `team.grid` is the contributors list: square portrait, name, role, a line
  of biography.
- `pricing`, `data`, `faq`, `contact`, `cta`: hairline rows and tables with sans headers; FAQ as a ruled list; the call
  to action is a ruled panel with a single action (or a one-field signup); contact is plain labelled fields.
- `blog`: the signature. `blog.posts` Lead (a dominant story, two supporting, a ruled latest rail), Rows (title, deck,
  byline and date on ruled rows, useful with no image), Ledger (dated edition archive), Grid (3:2 covers), Text
  (headlines only). `blog.featured` is one story set large.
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
- `edition.preview`: a framed sample edition (issue number, date, title, deck, excerpt) with a link to the full edition,
  the newsletter's "show before ask" block.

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
| Components | in progress | | |
| Content | in progress | | |
| Gate B: showcase and kits | approved by the specification | | |
| Handover | pending | | |
