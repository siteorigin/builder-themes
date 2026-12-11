# Mullion

Mullion is a theme for people whose work is the thing being sold: photographers, architects, interior designers and
artists. The pictures lead, the interface steps back, and a visitor leaves having looked at the work for a minute
before reading a word. The name is the bar between panes of a window: a thin, structural line that holds a view in
place without competing with it. Mullion is that line, in the page.

Licence: MIT-0.

## Audience

- The sites: a portrait and commercial photographer's studio; a small residential architecture practice; an interior
  design studio; an illustrator or artist who takes commissions and sells originals and prints.
- Their visitors: prospective clients deciding in a minute whether this person's eye is theirs (a family planning a
  session, a homeowner commissioning a house or a room, an editor or gallery looking for an artist), then looking for
  how to start a conversation.
- What the owner types in: a handful of projects or series, each with a title, a place and a year, five to twenty
  pictures and a short note; a few services; a profile; a contact address. Nothing long, nothing technical.

## Mood

Quiet, exact, image-led, matte, warm. It sits at the restrained end of DESIGN.md's restrained-to-expressive axis and
flat on flat-to-layered: Precision structure (hairlines, square corners, a 12-column grid) with an Editorial reading
voice set in one humanist sans rather than a serif. The page is a gallery wall: wide margins, a few large pictures,
small captions beneath them, rules where an architect would draw a line.

Admired: monograph and gallery-catalogue layouts; the project pages of small architecture practices; the captioning
of museum websites; tombstone labels; a printed contact sheet. Avoided: the big-serif proposition with a rounded
framed picture beside it (Foundation), the brochure of professional services with cards and testimonials (Ledger),
carousel hero sliders, parallax, hover-only information, glass and gradients, uppercase-tracked eyebrows over every
section.

## Materials

- **Faces:** Plus Jakarta Sans for everything (display, headings, body, buttons): a clear humanist sans with enough
  character at weight 500 to carry headings without a second face. Headings are medium (500), tight (-0.01 to
  -0.02em), never bold; body is 400 at 17px with 1.65 leading; captions are small (13.5px) in the muted ink. DM Sans,
  Inter and Lora are bundled for variations and for pages that want a quote in a serif.
- **Colour:** gallery-wall paper (`#faf9f6`), near-black green ink (`#212321`), a deep olive-black brand (`#383f35`)
  for the one filled button, a stone accent (`#9b8b70`) used for rules and small marks, never for text, a dark ground
  (`#1c211c`) for the occasional inverse band. A page is neutral; the pictures carry all the colour.
- **Surfaces:** space first, then a one-pixel hairline in the border colour. No cards: an item is a picture with a
  caption under it. The single alternate ground is `surface-alt` (`#f0f0eb`), used for contained artwork and for a
  quiet band. No shadows on anything but the lightbox and dialogs.
- **Shape:** 2px radius on buttons, inputs and pictures; pills only for filter chips' focus state. Pictures are
  cropped to a fixed aspect-ratio slot (`3/2`, `4/5`, `1/1`, `3/1`) with `object-fit: cover`, or shown whole (`contain`
  on `surface-alt`) for artwork and plans.
- **Motion:** opacity and a 12px lift on entrance (`defaults.motion: fade`); image hover is a tone change under
  `@media (hover: hover)`, nothing moves on press; everything honours reduced motion.
- **Imagery:** original fictional pictures, CC0, generated for this theme (see `media/NOTICE.md`): documentary
  portraits and still lifes, architectural visualisations, interior photographs, gouache and linocut illustrations.
  Landscape 3:2 leads; tall 4:5 and panoramic 3:1 are first-class.
- **Voice:** plain and specific. "Houses and extensions in brick and timber." "Enquire about a session." Captions say
  what, where, when, in that order, with no adjectives.

## Moves by family

- `shell`: a static one-line masthead: a small wordmark at the start, a flat visible list of three to five links, a
  single plain text link as the call to action; no hamburger on desktop, a clean full-screen menu on phones. The
  footer is a ruled one-row footer with the studio line, the same few links and one conversion prompt.
- `hero`: the work opens the page. `hero.split` is a featured-project opener: a dominant picture (about two thirds of
  the width, `3/2`) with a compact title and a one-line positioning statement set in the margin beside it, with a
  caption; `hero.centered` is a quiet type-only opener left-aligned on the grid, not centred; `hero.screenshot` places a
  wide picture under the heading with a caption, with no window chrome.
- `intro`: a compact page title in the first column with the description in the second, over a hairline; breadcrumb
  in small muted text.
- `features` and `content`: lists, not boxes. `features.grid` is ruled rows of a title and one line; `features.bento`
  becomes an asymmetric picture mosaic; `content.media` is a large picture with a caption and narrow text in the margin;
  `content.steps` is numbered rows hung from one hairline.
- `media`: the gallery is the signature. `media.gallery` has two axes: layout (`grid`, `sequence`, `staggered`) and fit
  (`crop`, `contain`), each picture followed by its caption, with a dialog lightbox. `media.carousel` is a
  scroll-snapped strip of one ratio with a counter and visible caption.
- `blog`: `blog.posts` is the work index (and the journal): a grid of captioned pictures, the title as the link, the
  place and year as the caption, no excerpts unless asked. Its Sequence layout sets a home page's selected work as a
  monograph spread: a large plate set in from one edge, then an unequal pair, each picture at its own proportions with
  its caption under it, the title carrying the arrow, and an "All projects" link after them. Its Masonry layout keeps
  each picture's proportions in rows that read left to right (the order the keyboard follows), the pictures of a row
  on one line and the captions under them; a row of a few is a contact sheet at one height. Entry titles are headings.
  `blog.featured` is one large entry with its details beside it.
- `team`: portraits on one ratio with names and roles in a plain caption; no cards.
- `pricing`: service rows rather than plan cards: a name, what is included and a price or a "from" line on one rule.
- `faq` and `data`: a short heading in a start rail beside a hairline list; tables with ruled rows.
- `stats`, `testimonials`: small by design. Figures are set in the sans at medium weight, in a row with hairlines;
  a testimonial only exists where the owner supplies one, set plainly with the attribution beneath.
- `cta`: a ruled band, not a panel: a line, a short sentence and one action, on the page ground.
- `contact`: a ruled list of ways to get in touch and a one-column enquiry form with labels above and room for the
  project type, place and timing.
- `blog`, `site`, `shop`, `layout`, `block`: the same hairlines and square corners; `shop` is product cards without
  card chrome (a picture, a name, a price).

## Its own components

None. The work index is `blog.posts` fed from a Projects collection, and the gallery's extra layouts and the `contain`
fit are axes of `media.gallery`; no job needs a new ID.

## Kits

All four kits are fictional businesses with fictional work, sample pictures generated for the theme, and no invented
awards, clients, testimonials, ratings or counts. Each is for the `portfolio` site type.

- `mullion-photographer`: **Mira Field Photography**. Home, Work (the Projects archive), Project detail, Services (with
  the FAQ), About, Contact. Six projects in three categories; three services; six questions.
- `mullion-architect`: **Fieldline Architecture**. Home, Projects, Project detail, Practice, Services, Process, Journal,
  Article detail, Contact. Six explicitly fictional concept projects; two people; four process stages; three articles.
- `mullion-interiors`: **Stillform Interiors**. Home, Projects, Project detail, Services, Service detail, Approach,
  About, Contact. Five concept interiors in three categories (one with three pictures); three services; a four-step
  approach.
- `mullion-artist`: **Rowan Vale Studio**. Home, Work, Work detail, Commissions, About, Contact. Eight concept works
  in three series; one profile; commission process; the Work index has filters with a recovery state.

## How it differs

- **Foundation:** Foundation leads with a serif proposition beside a rounded, framed picture, and organises a page as
  services in cards. Mullion leads with the project's picture at full measure, uses one sans at modest sizes, square
  corners, no frames, and organises by projects in sequence.
- **Ledger (Bramwell):** Ledger is a professional-services brochure. In Mullion the work is the navigation surface;
  explanation lives on the project and service pages, and the home page is a sequence of pictures with captions, not
  a list of offers.

## Design-trends package: decisions

Input: `.tmp/trends/theme-brief.md` and `cross-theme-trends.md` (research cut-off 2026-12-11). Where it conflicts with
the specification or the one-way overlap contract, those win. It is directional, not measured.

| Recommendation | Decision | What was done |
| --- | --- | --- |
| Editorial rhythm instead of one repeated image size (portrait-led openings, paired spreads, clearer project boundaries) | Adopt | `media.gallery` has `sequence` and `staggered` layouts; the portrait-led project (Chapter Two) opens on its portrait; the gap between projects is larger than between pictures |
| Quiet material presence; no global colour wash or grain | Adopt restraint; defer material accents | Chrome stays neutral and the pictures carry the colour; no overlay, texture or wash anywhere |
| Routes by commissioning audience (category links, filters, returning to all work) | Adopt | Each Projects or Work archive is filterable by category (series and availability for the artist); archives with few entries need no filters |
| Context beside the work (premise, role, credits, discipline facts), visible without hover | Adopt | Every project page has a one-line premise, a ruled facts block (place, type, year, status, role or credits) and a caption under each picture; optional facts collapse when empty; concept work is labelled as concept |
| Distinct portfolio and sales destinations (commission vs shop) | Adopt | The artist's Commissions page separates a commission from an available work; availability is a field on each work; no commerce primitives were added |
| Accessible, stable images (alt text, reserved dimensions, responsive sources) | Adopt | Every sample picture has alt text; image slots reserve their ratio; the Builder's responsive pipeline is used |
| Subtle interaction, optional exhibition moments | Experiment | The dark `inverse` tone on the gallery is the exhibition variation; the quiet default stays. No scroll-jacking, sideways tours or custom pointer |
| Custom interaction systems (transitions, WebGL, compulsory horizontal tours) | Defer | Recorded, not built |
| Three-project and single-series states must work | Already satisfied | Interiors has a three-picture project; the artist's Small Weather series has two works |

## Research adopted and rejected

Adopted: a warm-white canvas with a restrained sans hierarchy; two or three signature frames above the fold and one
primary action; a project page that opens with a context line (title, place, type, status or year, role); a flat
visible navigation of three to five links; a minimal ruled footer with one prompt; captions under images (never
hover-only), 13px or larger; fixed-ratio image slots so nothing shifts as pictures load; `contain` for artwork and
plans; a native dialog lightbox with a labelled close control; enquiry forms that ask for project type, scope and
timing; for architects, built and unbuilt labelled as such; for interiors, detail shots and a material note; for
artists, a tombstone caption (title, year, medium, dimensions), series, a commission workflow and an available or
enquiry-only status.

Rejected: autoplay showreels, parallax and scroll-jacking, hidden desktop hamburger navigation, mega-menus, vague
taglines, lightbox-only galleries with no context, 100-picture dumps, glass and WebGL, bloated multi-column SEO
footers, decorative or script display faces, overlay captions without a scrim, centred text over a hero picture.

## Progress

Bar: 8

| Step | Status | Date | Commit |
| --- | --- | --- | --- |
| Gate A1: brief | approved (supplied specification) | 2026-12-11 | |
| Scaffold | done | 2026-12-11 | |
| Gate A2: foundations | approved (supplied specification) | 2026-12-11 | |
| Content | done: 4 kits, 12 collection views, 10 patterns, 16 layouts, 3 variations | 2026-12-11 | see git log |
| Gate B: showcase and kits | captured and reviewed at 1280 and 390; builder:check skipped (no Builder checkout) | 2026-12-11 | see git log |
| Handover | done: `.tmp/handoff/` report, gaps, THEMES entry | 2026-12-11 | see git log |
| Audit cleanup (A2) | done: audit findings fixed or declined, finder metadata | 2026-12-11 | see git log |
