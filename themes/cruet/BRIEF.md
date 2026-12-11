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
  the header and over key section heads, and **dotted hairlines** between menu rows and list entries.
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
| Food trucks: where-today hero, plain-text list schedule beats a map, say so when closed, state weather and cancellation, hire enquiry asks event, date, location, guests up front. | The home page opens on the next stop; stops are a text schedule that becomes date and place cards on a phone; an empty schedule has a deliberate fallback. |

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
  the masthead rule beneath; a dark footer whose columns hang from the same double rule over small print.
- **hero**: `hero.split`, a masthead card (eyebrow, display heading, lead, two actions) on paper beside a 3:2 picture on a
  paper mat; `hero.centered`, the name and the day's offer centred between rules with a note in italic; `hero.screenshot`,
  re-imagined as a wide table picture under a centred masthead (no window chrome).
- **visit** (new, `visit.strip`): address, hours and the next action in three columns divided by dotted rules, directly
  under the hero; a `stop` layout makes the date and place the headline for a truck.
- **intro**: a printed title: eyebrow, display title, double rule beneath, breadcrumb above.
- **features / content**: dishes and products as open columns on dotted verticals, no cards; alternating rows with 4:3
  pictures on mats; numbered process steps joined by a dotted line.
- **pricing**: `pricing.menu` is the menu: anchored category chips, category headings with a rule, item name, badges and
  price on one reading line, description beneath, two columns on wide screens; plans become set menus and packages.
- **content.schedule**: dated rows (day, time, place) that turn into date and place cards on a phone; hours as a list.
- **faq**: question list on dotted hairlines in a heading rail.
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

Every route is either a static kit page or a collection route, never both. No kit simulates a booking, order or
confirmation: reservations and orders go to a real destination the owner connects; the forms are enquiries.

## Variations

Terracotta Kitchen (default look), Evening Service (a warm deep-brown inverse for the whole shell and bands, ivory
content), Neighbourhood Bakery (lighter cream, olive actions, smaller warm accents). Each keeps the same hierarchy and
fonts and passes every contrast pair.

## Progress

- Gate A1 (brief): approved by the supplied specification, 2026-12-11.
- Gate A2 (foundations): approved by the supplied specification, 2026-12-11; sheet in `.tmp/foundations/cruet/`.
- Gate B (showcase and kits): pre-authorised, 2026-12-11.
