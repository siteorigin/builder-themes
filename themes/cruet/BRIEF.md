# Cruet: brief

Cruet is a theme for food businesses: restaurants, cafés and bakeries, caterers and food trucks. It is a well-designed
printed menu translated into a usable website. A visitor learns what is served, senses the atmosphere, reads a real menu
and finds where, when and how to act (visit, reserve, enquire) without hunting through decoration.

Spec: the supplied Table specification (working name Table, id `table`); the real name is **Cruet**, id `cruet`. The
author gates below were pre-authorised by that specification and are recorded as approved by it.

## Audience

Independent food businesses and the people who find them on a phone: someone deciding where to eat tonight, a regular
checking today's hours, an office manager asking a caterer for a quote, a person looking for the truck. Owners are not
designers; they edit prices, hours and stops, and never need to touch layout.

## Mood

Welcoming, warm, a little tactile, quick to scan. Paper, ink and rust; the restraint of an editorial menu, not the
costume of a rustic restaurant. No chalkboards, wood, script faces, gold-on-black or filters.

## Materials

- **Faces.** Fraunces for the masthead, headings and menu type (weights 560/600, moderate; italics only for a short food
  or origin note); DM Sans for reading, labels and buttons. DM Sans stands in for Source Sans 3 (not bundled), as the
  package's fallback table and the specification both allow.
- **Colour.** Cream paper `#FBF3E6`, warm ink `#3E2B23`, rust brand `#9E3D24` (the only button colour), muted brown
  `#74584A`, paper-white panels `#FFFCF5`, tan alternate bands `#EFE1CE`, hairline tan `#D5BEA3`. A deep warm inverse
  `#2B1C16` for the footer and the Evening Service variation. Olive is an ornament, never an action: `color.olive`
  `#62744B` (a Cruet token, read with a fallback) for small marks, and a pale olive `color.accent` for labels on dark.
- **Surfaces.** Flat paper. Panels are `color.surface` with a one-pixel tan hairline and a 2 to 6 px corner. No grain,
  no texture, no shadow except on the one floating thing.
- **Rules.** The signature: a **masthead rule** (a 2 px ink line over a 1 px hairline, like a printed masthead) under
  the header and over the page's key heads only (the hero, a page title, the menu, the visiting facts, the week's
  stops, the footer; ordinary section heads go without, so the rule keeps its weight), and **dotted hairlines** between menu rows and list entries.
- **Shape.** Radii 2/4/6 px; buttons are modest rectangles (3 px), never pills. Type sets the personality.
- **Imagery.** Natural-light food and place, 3:2 atmosphere and 4:3 detail crops, a small paper "mat" (a 1 px inner
  border) rather than a frame. Never text over a busy dish; a solid backing when text must sit on a picture.
- **Motion.** 140 to 200 ms colour and fade transitions only. No parallax, no autoplay, no rotating offers, nothing
  animated on prices. Reduced motion and `so_editing` honoured.
- **Voice.** Specific and warm: "See the lunch menu", "Find us this week", "Tell us about your event". No awards, "best
  in town", dietary guarantees or invented customers.

## Research record (Ask Google, December 2026) and what was adopted

| Finding | Decision |
| --- | --- |
| Responsive HTML text menus are the standard; PDF-only menus are the commonest failure. | Menus are text (`pricing.menu`), headed by anchored category chips; no menu is ever a picture. |
| First screen answers what, where, when, how to act; a real food photo, a menu link and one reserve/order button. | Every kit's first screen has a menu route, one primary action and the visit facts (the visit strip). |
| Hours, address, click-to-call and directions belong at the top and in the footer, as text, with explicit "Closed". | `visit.strip` and the hours list carry address, today's supplied hours and a call or directions action as text; closed days are written out; no map is needed. |
| Static sites cannot show "open now"; omit it rather than serve it stale. | No live badge; the timezone and an update note sit beside hours and stops. |
| Designers are moving away from dotted leaders and right-aligned price columns (they invite price shopping). | The price follows the item name in the same row at the same size (a quiet end-aligned figure on a dotted hairline, no leader dots), and the item is read as one unit. |
| Dietary labels must be text, not colour or icon alone. | Badges are visible words from the owner's Badges field; seed labels are plainly illustrative and never inferred. |
| Sticky action bars must not hide content or focus (WCAG 2.4.11), targets 44 px. | No fixed bar. The header's one action and the strip's actions stay in flow; `scroll-margin` already clears the sticky header. |
| Warm neutral paper, terracotta and olive read contemporary when tonal and restrained; avoid gold-on-black and rustic textures. | Palette above; no textures; Evening Service is a warm brown, not black and gold. |
| Café and bakery: menu-board homepage, today's hours first, "baked today" realism, date-first advance-order enquiry with notice periods. | Café home leads with name, hours and a day's offer note; the enquiry form asks the pickup date first and states the notice period. |
| Caterers: dedicated event pages, live HTML sample menus with ranges not rigid price columns, a 3 to 4 step process, a single-column quote form of 6 to 8 grouped fields, defer contact fields. | Event types are a collection with their own pages; sample menus are text; process uses `content.steps`; the brief form is grouped, date and guests before contact. |
| Food trucks: where-today hero, plain-text list schedule beats a map, say so when closed, state weather and cancellation, hire enquiry asks event, date, location, guests up front. | The home page opens on the week itself (every usual stop, its time and its street, in the first screen); stops are a text schedule that becomes date and place cards on a phone; an empty schedule has a deliberate fallback with a way to ask. |

Rejected: video or carousel heroes, "open now" widgets, embedded Instagram walls, review stars and any proof the
owner has not supplied.

## How Cruet differs (the differentiation owner is Cruet)

- **Foundation** (Fraunces/Inter, split hero, bento, pills, large testimonial): Cruet uses a masthead-led hero over a
  visit strip, menu rows as its core pattern, near-square controls and denser menu reading; it has no bento rhythm and no
  oversized testimonial. Same display face, different structure and body face.
- **Gallery** (image-led, almost invisible interface): in Cruet the menu, hours and next action keep persistent
  prominence; pictures build appetite but never displace the practical information; the first two screens are never a
  photo grid.
- **Haven** (soft rectangles, practitioners, care, appointments): Cruet has stronger culinary display, small material
  details (rules, olive marks), physical food and place context and 2 to 6 px geometry; no portrait-led storytelling and no
  generic appointment call to action.

## Moves by family

- **shell**: a culinary masthead header: the business name in the display face, menu and visit links, one rust action,
  the masthead rule beneath; a dark footer whose columns hang from the same double rule over small print. Below desktop
  the menu button is three rules (named Menu for screen readers only): on a food site a worded "Menu" button reads as
  the way to the dishes. The action is outlined and marked current on its own page, and its page stays out of the
  menus, so the header never offers the same page twice.
- **hero**: `hero.split`, an unboxed masthead (one double rule across the composition, then eyebrow, display heading,
  lead and two actions on the paper) beside a 3:2 picture on a paper mat, copy first on a phone; `hero.centered`, the name and the day's offer centred between rules with a note in italic; `hero.screenshot`,
  re-imagined as a wide table picture under a centred masthead (no window chrome). Without a picture there is no
  picture side and no empty mat: `hero.split`'s masthead takes the whole width (the heading larger over a full-width
  double rule, the lead at the start, the actions and service note at the end), and `hero.screenshot`'s masthead
  stands alone and closes on a double rule, its plate line and caption left out with the picture. `hero.split`'s
  `masthead` layout is a restaurant's front page: the display heading across the whole width over the double rule, then
  the lead, actions, service note and practical links (hours, a call) at the start and the picture inset at the end, in
  the Copy width's columns; copy first on a phone.
- **visit** (new, `visit.strip`): address, hours and the next action in three columns divided by dotted rules, directly
  under the hero; a `stop` layout makes the date and place the headline for a truck.
- **intro**: a printed title: eyebrow, display title, double rule beneath, breadcrumb above.
- **features / content**: dishes and products as open columns on dotted verticals, no cards (in a pictured set, an
  entry without a picture keeps its place with a paper panel and an olive diamond); alternating rows with 4:3
  pictures on mats, which without a picture become a spread (heading and text at the start, the note, points and
  actions beside them across a dotted vertical) or one reading column; `content.media`'s `rail` layout sets a short
  passage without a picture with its heading in a rail and the text and link beside it; numbered process steps joined
  by a dotted line.
- **gallery**: pictures on paper mats with italic captions; with no pictures at all, a list of captions on dotted rules
  with olive diamonds, and in a pictured set, an entry without a picture is a paper panel with its caption over a
  printer's ornament. An entry without a picture opens nothing; a gallery with nothing in it draws nothing.
- **pricing**: `pricing.menu` is the menu: anchored category chips, category headings with a rule, item name, badges and
  price on one reading line, description beneath, two columns on wide screens; plans become set menus and packages.
  Its `excerpt` layout is the menu on a home page: a few dishes from each menu as the menu prices them, the links into
  each full menu between dotted hairlines under the head, the dishes at the reading measure and an optional 4:3 plate
  beside them (after them on a phone); without a plate, one centred card-width column.
- **content.schedule**: dated rows (day, time, place) that turn into date and place cards on a phone; hours as a list.
  Its `masthead` layout is a truck's opening: a display heading with its supporting text beside it, the masthead
  rule, then one line of the timetable per day (day, time, stop, street), tight enough that a usual week reads in one
  screen at 390 and 1280; on a phone each day keeps its stop and time on one line, the street under them. Both layouts
  follow the component's own width.
- **faq**: question list on dotted hairlines in a heading rail, under one ink hairline (the double rule is for key
  heads only).
- **contact**: a plain list of ways to reach us (address, phone, hours) and a one-column grouped form.
- **cta**: a rust or paper panel with one action, left aligned.
- **media**: galleries on one ratio with captions beneath; carousels without autoplay; players in a widescreen mat.
- **blog / team / testimonials / stats / logos / tabs**: quiet, ruled, never large quotes; proof areas collapse when empty.
- **block / shop / site / layout**: the same hairlines and rectangles.

## Kits

| Kit id | Name | Audience | Route plan |
| --- | --- | --- | --- |
| `juniper-table` | Juniper Table (restaurant) | independent restaurants | `/` Home; `/menus/`; `/about/`; `/private-dining/`; `/visit/` Location and hours; `/reservations/` |
| `morning-crumb` | Morning Crumb (café and bakery) | neighbourhood cafés and bakeries | `/` Home; `/menu/`; `/our-story/`; `/visit/` Locations and hours; `/orders/` Catering and advance orders |
| `gather-catering` | Gather Catering (caterer) | event and corporate caterers | `/` Home; `/events/` (the event types collection's archive, one detail page each); `/menus/`; `/gallery/`; `/process/`; `/quote/` Request a quote |
| `rolling-ember` | Rolling Ember (food truck) | mobile food businesses | `/` Home; `/menu/`; `/find-us/`; `/event-catering/`; `/about/`; `/contact/` |

Every kit also seeds: Juniper Table, two menus (a four-category dinner menu and a weekend lunch) of 16 dishes, one with a
very long name, one at a market price, one signature dish with no picture, 7 opening days and 6 questions; Morning Crumb,
4 menu categories of 14 items, one location, 2 seasonal notes (a collection at `/notes/` with its own pages) and 5
questions; Gather Catering, 4 event types (a structured collection listed at `/events/`), 3 sample menus, 3 service
formats, 3 gallery sets, 4 process steps and 6 questions; Rolling Ember, 10 menu items in 3 categories, 5 stops, 3 event
services, 5 pictures and 5 questions. Rolling Ember's home opens on its week (`content.schedule`, `masthead` layout),
and `content.schedule` says "Schedule to be announced", with a way to ask, when it has no stops; `visit.strip`'s
`stop` layout stays for a single next stop.

Every route is either a static kit page or a collection route, never both. No kit simulates a booking, order or
confirmation: reservations and orders go to a real destination the owner connects; the forms are enquiries.

## Variations

Terracotta Kitchen (default look), Evening Service (a warm deep-brown inverse for the whole shell and bands, ivory
content), Neighbourhood Bakery (lighter cream, olive actions, smaller warm accents). Each keeps the same hierarchy and
fonts and passes every contrast pair.

## Trends package (research overlay, December 2026)

Each recommendation of `.tmp/trends/theme-brief.md` and `cross-theme-trends.md`, classified for Cruet. The spec and the
one-way overlap contract still win where they conflict.

| Recommendation | Class | What Cruet does |
| --- | --- | --- |
| A complete culinary identity (masthead, rules, small marks) across the site | Adopt | The masthead rule, dotted hairlines, paper mats and small olive marks are one system; nothing decorative sits inside editable menu text or prices, and removing a mat or mark leaves a composed page. |
| An ingredient illustration or stamped label slot | Defer | Needs a new asset type and licensed art; the olive diamonds and rules carry the personality for now. |
| Text menus as designed content (long names, wrapping prices, owner dietary labels, no image viewer) | Adopt | `pricing.menu` with anchored category links, badges as words, a market-price row and a 90-character dish name in the kit seed and fixtures. |
| Experience cards with facts that change a decision, booking beside the choice | Adopt | Private dining, advance orders, event types and truck hire each carry a facts list (seats, service, notice, price basis, what we need) beside an honest enquiry; no "Reserve" where no provider flow exists. |
| A mobile practical action bar | Experiment, in-flow chosen | The visit strip and the header action stay in flow; a fixed bar was not adopted (it would need safe-area, focus-obscured and form-visibility handling, and no provider flow exists). |
| A culture-specific editorial voice, no invented provenance | Adopt | Kit copy is specific to the food; the assistant guidance asks for the owner's own details and forbids invented awards, histories and sourcing. |
| Sites organised around occasions and service modes | Adopt | Dining in, private events, advance orders, catering and truck hire are separate routes with plain labels; no mega-menu, no instant-quote slider, no shop hierarchy. |
| A dated, plain-text schedule as the main content for the truck | Adopt, adapted | The week opens the home page, as plain text with place and directions, every stop in the first screen. The demo shows a usual week by weekday, since a fixed date would read as stale; an owner types dates in the day field. Empty weeks say "Schedule to be announced". No "today", "open now" or live location. |
| Editable hours and closures | Adopt | Hours are a list the owner edits; closed days are written out; the visit strip has a holiday and timezone note. |
| A static page cannot be live | Reject-for-this-theme as a claim, adopt as a limit | The `archiveDates` filter runs at build time; the owner's routine is to edit the stops, then rebuild and publish (also in `.tmp/handoff/builder-gaps.md`). |
| A typographic masthead with one small animated accent | Defer | Behind menu, schedule and form quality; motion stays at 140 to 200 ms colour and fade changes. |
| A no-image state for each starter | Adopt | Every kit builds without sample pictures (checked by `tests/content.test.ts`), and a dish without a picture becomes a numbered typographic entry. |
| Menu and schedule at desktop and phone widths with long content, closed days and an empty week | Adopt | Fixtures for `pricing.menu`, `content.schedule`, `visit.strip` and `block.facts` cover them; captures at 360, 768 and 1280. |

## Components Cruet adds or changes in contract

- New: `visit.strip` (address, hours, one next step; `default` and `stop` layouts).
- New: `services.compare` (Comparison list): offers as rows, up to three facts as aligned columns under one set of
  column heads on a wide box, labelled lines on a phone; each name links to its own page when it has one, a link to the
  list of them all closes the head, and the small print and an outlined action close it. Gather Catering's home
  qualifies an event with it (guests, service, notice), its rows and the event entries made from one list.
- `pricing.menu`: a `showNav` property and `nav` part; layouts `default`, `columns`, `single`, `excerpt`; closing
  links `linkLabel`/`link` and `secondaryLinkLabel`/`secondaryLink` (under the head in the excerpt); an `image` shown
  in the excerpt.
- `hero.split`: a `links` list (practical links under the service note) and a `masthead` layout.
- `content.media`: a `rail` layout.
- `content.schedule`: per-stop `actionLabel` and `actionLink`; `emptyText` with its own `emptyActionLabel` and
  `emptyActionLink`; layouts `default` and `masthead` (the week as a page's opening).
- `contact.form`: a per-field `group` heading.
- `content.media`: a `note` property. `content.steps`: no icon. `logos.strip`: no ticker.
- `hero.screenshot`: layouts `centered` and `split`. `layout.section`: a `menu` width.
- Re-voiced as catering: `pricing.plans`, `pricing.compare`, `pricing.toggle`.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11; sheet in `.tmp/foundations/cruet/`.
- Gate B (showcase and kits): pre-authorised, 2026-12-11.
- Foundations committed 2026-12-11 (`feat(themes): scaffold Cruet with warm menu-paper foundations and brief`).
- Components, content, media and kits built 2026-12-11: 63 components, 20 page layouts, 17 patterns, 4 kits, 3 variations
  (Evening Service ships: all contrast pairs pass and the kit pages read in it), 27 original sample pictures
  (`media/NOTICE.md`).
- Gather Catering's home rebuilt around qualifying an event, 2026-12-11: the event types as a comparison
  (`services.compare`, the 64th component) and a sample set menu in full in place of a blurb.
- Rolling Ember's home rebuilt schedule-first, 2026-12-11: the week as the masthead (`content.schedule`'s `masthead`
  layout) in place of a single next stop, a short proposition beside a dish, the week typed once on Home.
- Juniper Table's home rebuilt around the menu, 2026-12-11: a masthead front page (`hero.split`'s `masthead` layout) with
  hours, address and a call link, then a priced excerpt of both menus (`pricing.menu`'s `excerpt` layout) in place of
  route cards and photo cards, the story in a rail, the visiting facts, the private room, questions and a paper
  closing panel. Morning Crumb's home menu uses the same excerpt.
- Audit cleanup (stage A2), 2026-12-11: no placeholder directions action on any contact list; maps find the place from
  the written address (no sample coordinates); the visit strip's column titles step up to Heading 2 under a page title
  (`labelLevel`) and open on one hairline there; collection entries open on Cruet's printed page title with a
  breadcrumb back to the index, and the kits' archives are ruled lists; closed days written into Rolling Ember's week;
  a phone and email beside every enquiry form; date fields draw their calendar in the field's own ink.
