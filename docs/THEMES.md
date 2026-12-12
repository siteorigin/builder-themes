# The themes, side by side

A short ledger of every theme in this repository: who it is for, how it feels, its signature, its faces, how it builds
a surface, its site kits and the look each ships in, and the structural move it makes in each component family. A new
theme is checked against it before its brief is approved, so no two themes are the same theme in different colours
(`/new-theme`, `.claude/skills/new-theme/`), and the skill updates it twice: the brief's intent when the author
approves the brief, and what was actually built when the theme is handed over.

Keep each entry short: it is read whole every time a theme is planned. The detail belongs in the theme's own
`BRIEF.md` and its components.

A **look** is the theme's own token values or one of its style variations. Each kit ships in one, and any kit can be
switched to any other. A family an entry leaves out follows the theme's surface model with no move of its own.

The development fixture, `foundation-alt`, is not listed: it is Foundation's components with other tokens, kept only
so theme switching stays tested.

## Foundation (`foundation`)

Published, MIT-0, and one of the two releases committed to the Builder for its tests. The first theme; its tokens and
classes are the theme contract (`shared/core-contract.ts`). Brief: `themes/foundation/BRIEF.md`.

- **Audience:** small service businesses, design practices and writers with photographs of their own and a few plain
  sentences.
- **Mood:** calm, sunlit and well made: rooms photographed in real daylight.
- **Signature:** the picture is its side of the page. Where a page opens with words beside a picture, the picture runs
  from the header to the section's foot and out to the window's edge, with nothing framing it, and the halves are
  never equal. Ruled ledgers follow: steps, posts, prices, questions and contact methods.
- **Fonts:** Fraunces for display and headings; Inter for text, labels and buttons. Harbour sets headings in Lora and
  Monochrome in Inter.
- **Colour:** ivory (`#f8f3ea`), two sands, mineral green for actions, a green-black dark ground.
- **Surface model:** space, then hairlines; facts as ruled ledgers on the section's own ground, not rows of boxed
  cards; small corners on pictures and pill buttons, squared in some looks. The other looks may hold a section's main
  picture in a **surround** with nested corners; Foundation's own has none.
- **Motion:** sections lift in at the presets' standard pace.
- **Kits:**
  - Business (the default; the theme's own look): words in a third, a green kitchen over the rest, and the card model
    it began as crossing the line between them, the theme's one overlap.
  - Studio (Night): a title over one panoramic room at dusk; Work tells one house through a day.
  - Journal (Harbour): the newest post as a ruled notebook page, its photograph pasted in a little askew, beside a
    loose list of the rest.
- **Looks:** its own; Night (botanical green-black, mint edges); Terracotta (plaster pink, fired clay); Monochrome
  (white, ink and concrete, square, no shadows); Harbour (pale blue and navy, white card and ruled lines). Terracotta
  and Monochrome are no kit's.
- **Layouts worth knowing:** Contact: visit us, Contact: a letter and About: a letter; a ruled Index for a collection.
- **Moves by family:**
  - `hero`: the half page (`hero.split`); title and words on one line over a picture as wide as the page
    (`hero.screenshot`); type alone (`hero.centered`).
  - `features` and `content`: hairline columns with a small mark; alternating rows; a picture beside words; steps as a
    numbered ledger.
  - `media`: galleries of unequal cells, the wide pictures in the surround where the look has one.
  - `blog`: a large lead story beside a ruled index with small square pictures; opening a page, the story is a
    notebook page.
  - `team`, `contact`: large portraits that become a compact directory on a phone; one ruled list of methods.
  - `cta`: a panel in the brand colour, or the surround's colour from edge to edge with nothing boxed in.
  - `shell`: a quiet header with one outlined action; a footer that sets the name large, as a colophon.

## Broadsheet (`broadsheet`)

Published, MIT-0. Brief and the author's decisions: `themes/broadsheet/BRIEF.md`, `themes/broadsheet/REVIEW.md`.

- **Audience:** sites whose product is writing: an essay quarterly, a one-writer weekly newsletter, a small research
  group.
- **Mood:** edited and upright, ink on paper. Headlines lead, bylines and datelines are held close under them, and
  there are almost no containers.
- **Signature:** a newspaper's front page under a two-tier masthead, its columns of type parted by thin vertical
  rules, with one typographic mark to each front: a tall red initial, a signature, a single figure.
- **Fonts:** Newsreader (optical sizes) for headlines and text; Libre Franklin in tracked capitals for every label.
  Newsprint sets headlines in Source Serif 4 and Ink only in Libre Franklin.
- **Colour:** cool off-white paper, cool ink, one masthead red for kickers, the current section and one mark at a time
  (a label that repeats is grey); an ink dark ground for the footer.
- **Surface model:** space first, then vertical column rules in the gutter between columns of text, a little nearer
  the text before them; horizontal hairlines under the masthead navigation, in tables and between the rows of lists;
  no cards; square buttons; pictures whole on a mat with a caption line under it.
- **Motion:** none.
- **Kits:**
  - Review (the default; the theme's own look): the lead story beside the issue's title and the editor's note, which
    opens on a tall red initial.
  - Newsletter (Newsprint): a signed letter and its sign-up beside a sun print of fennel on navy; the letters carry
    prints of their own.
  - Institute (Late edition): one headline across the page over a single rent, set very large, and the bar figure it
    comes from.
- **Looks:** its own; Late edition (near-black, coral); Newsprint (buff paper, one navy ink); Ink only (black on
  white, heavy sans headlines, thick rules), which is no kit's.
- **Its own components:** `data.bars` (a few amounts as solid bars, with their source), `blog.issues` (back issues, as
  covers or large numerals), `content.pullquote`.
- **Layouts worth knowing:** Letter with a print and Index with pictures, for collections; People as a ruled
  directory, table notes in the margin, an index of figures, and contact addresses as large as headlines.
- **Moves by family:**
  - `shell`: a masthead with the nameplate on its own line and the current section underlined in red; a dark colophon
    footer as reference matter on the grid.
  - `hero`: a centred statement; one headline across the page with its words and actions under it; a lead headline
    with standfirst and picture; a title over a captioned plate.
  - `intro`: a section front: kicker, title, italic standfirst.
  - `features` and `content`: numbered text columns parted by rules; dispatches with a grey department and a headline
    beside their text; an article on the reading measure with a drop cap; steps in ruled columns.
  - `tabs`, `stats`, `testimonials`, `team`: centred section tabs marked by the masthead's red line; large serif
    figures; letters to the editor in ruled columns; a staff box.
  - `pricing`, `data`, `faq`: plans in ruled columns of one width; a rate sheet with its prices on one edge; plain
    tables; questions parted by hairlines, their heading over or beside them.
  - `blog`, `media`: the lead story with the editor's note; an index of rows with a dateline column; galleries showing
    every picture whole on its mat; players that load only on a click.
  - `cta`, `contact`, `block`: a ruleless notice split headline and action; desks over a form on a softer ground; a
    sign-up that can carry a picture printed in the look's own two inks.
  - `shop`: a bookshop read top to bottom on one edge, the shelves as a row of capitals over covers at 4:5.

## Octavo (`octavo`)

Published, MIT-0. Brief: `themes/octavo/BRIEF.md`.

- **Audience:** independent magazines and blogs, newsletter writers, authors with books and readings, interview
  podcasts.
- **Mood:** bold on the cover, calm in the text: flat, square and printed.
- **Signature:** the illustrated lead and the reading rail. A cut-paper illustration runs off the page against a flat
  field of ink with a heavy headline on it, beside a rail that already shows what else there is to read.
- **Fonts:** Source Sans 3 at its heaviest for headlines and labels; Source Serif 4 for everything read. Paper sets
  labels in Libre Franklin and its headings in the reading serif; Modern sets headlines in Sora.
- **Colour:** ivory and charcoal, with three **cover inks** (vermilion, petrol, marigold) as the printed fields behind
  openings, the recommended plan and one closing call, never behind reading text.
- **Surface model:** space, then a 1 px rule, then a ground; square corners, no resting shadows; the masthead's rule
  is the strongest line on any page.
- **Motion:** a tone change on controls and links, nothing else.
- **Kits:**
  - Field Notes Quarterly (`niche-publication`, the default; the theme's own look): an illustrated cover over a
    vermilion headline field, with a dense rail.
  - Useful on Fridays (`newsletter-creator`, Modern): the promise in very large type, an envelope drawn on the same
    cobalt, and a passage from a real edition before the sign-up.
  - Mara Linden (`author`, Paper): the new book standing on a burgundy field, its title in a very large light serif.
  - The Open Notebook (`podcast`, Evening): the newest episode with its artwork, numeral and drawn waveform, earlier
    episodes in a row under it.
- **Looks:** its own; Paper (salmon and burgundy); Modern (pale blue and cobalt); Evening (aubergine-black, apricot
  links).
- **Its own components:** `nav.topics` (a row of topic links with a selected state), `book.feature` (a cover with its
  facts and retailers), `edition.preview` (a sample edition shown before the ask).
- **Layouts worth knowing:** entry layouts for an episode (a programme sheet with its facts in the margin), an
  edition, a book, an event and a person.
- **Moves by family:**
  - `shell`: one line of name, strapline, routes and one action, closed by the masthead's rule; a compact directory
    foot.
  - `hero`, `intro`: a statement beside a picture on a shared rule; on a cover ink the gaps close and the picture runs
    off the edge.
  - `blog`: the signature: Lead, Feature and rail (at the start, the end or across), Rows, Ledger, Grid and Headlines
    only.
  - `content`: long-form text, a large typeset passage, a letter on cover ink; pictures as posters off the edge.
  - `features`, `pricing`: ruled columns, numbered rows and a ruled mosaic, never icon cards; the recommended plan
    printed on cover ink.
  - `team`, `contact`, `faq`: small portraits beside their words, or large ones; a ruled list, an invitation or
    departments; open answers beside a drawing.
  - `cta`: a ruled band; on a cover ink, the ask at the first heading's size.

## Cruet (`cruet`)

Published, MIT-0. Brief: `themes/cruet/BRIEF.md`.

- **Audience:** independent restaurants, cafés and bakeries, caterers and food trucks, and people looking them up on a
  phone.
- **Mood:** appetising, confident and quick to scan: a good menu's restraint, with no chalkboard, wood or script.
- **Signature:** the opening and its strip. A home page opens on a full ground of the look's colour with one display
  heading and one large picture (a truck opens on its timetable), and closes on a ruled **service strip** with the
  hours, the address and the next step. Names run to their prices on **dotted leaders**.
- **Fonts:** Source Sans 3 for reading and labels in every look. The display face belongs to the look: Fraunces
  (Terracotta Kitchen, and heavier in Neighbourhood Bakery), EB Garamond (Evening Service, Garden Party) or Bricolage
  Grotesque (Street Corner).
- **Colour:** paper and warm ink, with one opening colour, one strip colour and one action colour to a look.
- **Surface model:** flat paper; a double masthead rule over key heads only, dotted hairlines between rows; a keyline
  just inside a panel's edge; corners from square to a few pixels, never pills.
- **Motion:** colour and fade changes only, and nothing animated on a price.
- **Kits:**
  - Juniper Table (restaurant, the default; Terracotta Kitchen): a three-line heading and a priced dish beside a
    matted plate, over a tomato strip.
  - Morning Crumb (café and bakery; Neighbourhood Bakery): a centred heading on gold over bread across the whole
    width.
  - Gather Catering (caterer; Garden Party): a shared lunch on linen, the words on the cloth's bare part and the menus
    to follow.
  - Rolling Ember (food truck; Street Corner): the week's stops and times on chilli red, over a mustard strip.
- **Looks:** Terracotta Kitchen (cream and tomato, the theme's own values); Evening Service (espresso and oxblood, no
  kit's); Neighbourhood Bakery (gold and deep olive); Garden Party (garden green and plum); Street Corner (chilli red
  and mustard).
- **Its own components:** `visit.strip` (address, hours and the next action), `services.compare` (kinds of event or
  service compared line by line).
- **Moves by family:**
  - `shell`: the name in the display face, a menu and visit route and one action, the masthead rule beneath; a footer
    hung from the same rule, centred, as a letterhead or with the name across the page.
  - `hero`: a large heading beside a full-height picture; a picture to the edge with the links as menu lines; words on
    the bare cloth of one wide picture; a wide picture under or over a centred heading.
  - `intro`: eight openings, among them a ruled title, a title page, a title stepped into a wide picture, a poster and
    a counter board with its facts.
  - `pricing`: the menu itself: category links, name and price on one line, descriptions beneath; an excerpt on a
    keylined sheet for a Home, set menus side by side, plans as packages.
  - `content`: a timetable of day, time, stop and street, also as a truck's opening or a street poster; pictures on
    mats; stories and steps joined by dotted lines.
  - `media`, `features`: pictures in even rows or behind one large one; dishes as open columns on dotted verticals.
  - `cta`, `contact`: a keylined panel, an invitation under a rule, or a band across the window; plain lists; a form
    as a reservation slip, an order pad, an event brief or a poster.

## Tenure (`tenure`)

Published, MIT-0. Brief: `themes/tenure/BRIEF.md`.

- **Audience:** private-client firms: financial planners, wealth managers and family offices, insurance brokers, wills
  and estate practices.
- **Mood:** established, warm and unhurried, like a well-kept private office.
- **Signature:** the plaque. A solid panel, deep or pale, stands on a photograph of a place or a moment and says the
  first words. The same material names the advisers on their portraits, closes each page and becomes the footer.
- **Fonts:** EB Garamond for every heading, name and figure, large and in sentence case; Source Sans 3 for reading and
  labels. Spruce speaks in Newsreader and Graphite in Source Serif 4. Italic appears only when a person is speaking.
- **Colour:** ivory and linen, warm ink, oxblood for actions and a deeper oxblood for the plaque and the footer. No
  navy.
- **Surface model:** paper and linen in turn, with no boxes; a ledger of facts under one ink rule, hairlines between
  its rows; 2 px corners; shadows only on what floats.
- **Motion:** none, but an optional crossfade of the opening's photographs with a visible pause button, which no kit
  uses.
- **Kits:**
  - Financial planner (the default; Claret): a garnet plaque beside the founder in a sunlit room.
  - Private office (Graphite): a tall brass-edged plaque beside two principals at work.
  - Insurance broker (Spruce): a pale plaque listing the situations people arrive with, over a green hallway; the
    claim call comes straight after it.
  - Wills and estates practice (Oxford ink): one sentence over two large routes, planning ahead or after a death,
    beside a wisteria-hung door. Each route has a page of its own.
- **Looks:** its own (oxblood); Claret (garnet on cream); Spruce (grey-green and sage); Graphite (dark, with brass);
  Oxford ink (lilac-grey and aubergine). The theme's own is no kit's.
- **Its own components:** `content.cycle` (a year that comes round again), `team.directory` and `team.profile`
  (advisers filtered by focus, and one adviser's page), `block.disclosure` and `block.registration` (notices and
  registration wording beside what they qualify).
- **Layouts worth knowing:** collection layouts for principals, for a service (on its photograph, on a light sheet,
  beside its picture or as a statement), for services as a ledger, and for an article as a letter.
- **Moves by family:**
  - `shell`: an information row over the practice's name set large; a deep footer whose first words are the
    disclosure.
  - `hero`, `intro`: the plaque in five stances (standing, a column, a low band, under a statement, two doors); inner
    pages open in type, on a plaque or beside a picture.
  - `stats`: serif figures on hairlines, each leading to the page that explains it.
  - `team`: principals large with a nameplate, colleagues as a ruled roster.
  - `features`, `content`: a service ledger naming who advises on each; steps led by when they happen, without
    numerals.
  - `pricing`, `data`: a ruled fee schedule with a worked bill, never plan cards.
  - `cta`, `contact`: a closing plaque standing on the footer, or a signed letter; a form beside a plaque or across
    the page.

## Bramwell (`bramwell`)

Published, MIT-0. Brief: `themes/bramwell/BRIEF.md`.

- **Audience:** professional and business-to-business firms: consultants, accountants, law firms, recruiters,
  engineers, financial advisers and IT providers.
- **Mood:** capable, precise and sure of itself: Swiss in its grid and numbered rows, bold in its grounds.
- **Signature:** the rail and the field. A narrow rail says who is speaking; a wide field beside it, running to the
  window's edge on an opening, holds the evidence: an index, a record, two doors, a comparison or a plan in stages.
- **Fonts:** IBM Plex Sans for everything, its weight set by the look and its headings narrowed in Signal. Figures are
  tabular.
- **Colour:** each look is a set of large grounds (the field, a plate, a door, an inner page's opening and the closing
  band). The theme's own is mineral grey and petroleum with a small gold mark.
- **Surface model:** one strong rule to a section, hairlines between numbered rows, square 2 px controls, no cards and
  no resting shadow. Evergreen softens its corners.
- **Motion:** a fade on entrance; colour and underline changes after that.
- **Kits:**
  - Consultant (the default; the theme's own look): one piece of work, before and after, along the foot of the
    opening.
  - Accountant (Ledger): services as a full-height yellow index.
  - Law firm (Paper): three principals with their practices.
  - Recruitment (Signal): two doors that fill the opening, one for each side of a hire.
  - Engineering (Charcoal): a machined impeller behind the words, over a short specification record.
  - Financial adviser (Evergreen): an example plan in stepped stages.
  - IT services (Slate): a wall of cables running into a numbered index.
- **Looks:** its own; Paper (stone and walnut); Slate (ice blue and navy); Charcoal (graphite and silver); Ledger
  (white and legal-pad yellow); Signal (persimmon and near-black); Evergreen (bottle green to mint).
- **Layouts worth knowing:** thirty-one collection layouts: an article, and an entry and an archive for each kit's
  services, cases, people, vacancies, capabilities, projects and resources.
- **Moves by family:**
  - `shell`: a compact bar with one square enquiry button; a dark footer hung from a strong rule.
  - `hero`, `intro`: the evidence field, its full height, along the foot, under a panorama, beside a picture, over one
    or joined to it; an inner page opens as a title band, a statement, a plate over a picture or beside an upright
    one.
  - `features`: numbered service rows, the whole row a link, hung from the rail.
  - `content`: numbered steps in the rail, side by side with large numerals, or as full-width stages; long text set in
    ruled rows, columns, stages or under large headings.
  - `team`, `faq`: portraits beside the heading, across the page or one to a row; questions as a ruled list or large
    on the strong field.
  - `data`, `pricing`: ruled tables that read whole on a phone; one featured plan on the dark ground.
  - `contact`: a form beside its heading, after the ways to call, as a letter, as a guided choice or as a
    specification sheet.
  - `cta`: a coloured closing band with a headline as large as a page title.

## Rondo (`rondo`)

Published, MIT-0. Brief: `themes/rondo/BRIEF.md`.

- **Audience:** creative businesses that sell judgement and craft: branding and marketing agencies, freelance
  designers, film studios, wedding planners.
- **Mood:** confident, graphic and exact: the drama is scale, a stair and flat colour; everything around it stays
  plain.
- **Signature:** a stair. A very large statement runs across the page; the copy stands on a solid field on the high
  step and the work on the low one, each running off its own side. The stair returns in pictures, process steps and
  the closing field, and the site's name ends every page as large as the page allows.
- **Fonts:** Space Grotesk for headings, light to heavy by look; DM Sans for text. Warm sets headings in Fraunces
  italic.
- **Colour:** one ground, one field and one small accent to a look: bone, violet and lime in the theme's own.
- **Surface model:** square panels, pictures and fields; a field always touches an edge of the window; ruled lists in
  place of card grids; almost no shadow.
- **Motion:** sections lift in at the standard pace.
- **Kits:**
  - Form & Signal (`branding-agency`, the default; the theme's own look): the stair itself, in violet, with the work
    one step lower.
  - Good Measure (`digital-marketing`, Volt): the proposition flooded in lime, the ask on a block, and a campaign
    picture dropping out of the colour.
  - Alex Rowan (`freelance-designer`, Proof): light type on white, one finished design down the page's edge.
  - Frame Current (`video-production`, Mono): a film still from edge to edge, the black page stepping up into it.
  - Gathered Days (`wedding-planner`, Warm): the couple over an italic statement, beside an emerald field.
- **Looks:** its own; Signal (violet opening, lilac paper, no kit's); Volt (lime and cobalt on white); Mono (black and
  white); Proof (white and vermilion); Warm (rose, emerald and coral).
- **Layouts worth knowing:** seventeen collection layouts: an article, and entry and index pages for each kit's work,
  services, cases, sectors, films and celebrations.
- **Moves by family:**
  - `shell`: links from half way along the bar and the action as a block filling its corner; the name across the foot.
  - `hero`, `intro`: the stair with its picture at either side, above the statement or down the edge; six inner
    openings.
  - `features`: ruled rows, large titles alone or descending blocks of colour; solid fields of different sizes;
    pictures that step left and right, or plates with large numbers.
  - `content`: steps as a drawn stair, each tread lower than the last.
  - `blog`: selected work with its covers stepping down a row, as wide spreads, one wide over two, or as a numbered
    index.
  - `stats`, `testimonials`, `team`: figures and quotes at display size; every second portrait stepped down.
  - `cta`: a stepped field, a flat band, a block, a compact strip, a plain line of large words, the address at display
    size, or the field climbing into a wide picture. Each kit mostly keeps to a close of its own.
  - `contact`: the email set large; the form as a sheet, on a panel, first or after the direct routes.

## Barrow (`barrow`)

Published, MIT-0. Brief: `themes/barrow/BRIEF.md`.

- **Audience:** small shops with a connected Shopify store: clothing, homeware, skin care, coffee and packaged goods.
- **Mood:** direct, confident and current: large photographs, and a flat, quiet interface around them.
- **Signature:** the campaign and the shelf. One photograph is joined, edge to edge, to priced products in the first
  screen, and it shows something the shelf sells. The story comes after.
- **Fonts:** Manrope for everything, its weight set by the look. Warm goods is set in DM Sans and Cool goods in
  Archivo capitals. Prices are tabular.
- **Colour:** a white shop floor, a campaign ground of its own and one deep action colour: mineral green in Neutral.
- **Surface model:** flat; product pictures at 4:5 that meet on a shelf; square to softly rounded pictures by look; no
  resting shadows. Only Cool goods sets its products on tiles.
- **Motion:** none on entrance.
- **Kits:**
  - Alder Thread (clothing, the default; Neutral): an overshirt being fastened, on a charcoal stage over a shelf of
    garments.
  - Form & Grain (homeware; Warm goods): the title across the page over three tall, unequal bays, each a priced piece.
  - Kindred Form (skin care; Fresh goods): a close still life in one half, the copy over a priced counter in the
    other.
  - Ember Parcel Coffee (Bright goods): orange over a dark brewing picture, beside a wall of bags.
- **Looks:** Neutral (the theme's own values); Warm goods (sand and walnut); Fresh goods (mineral blue, pill buttons);
  Bright goods (ember orange, square); Cool goods (dark denim and ice blue, no kit's).
- **Layouts worth knowing:** four more category pages (its title on a picture, in a column beside its products, beside
  a picture, or over a wall of products); Stories and Titles for the index of a collection.
- **Moves by family:**
  - `hero`: one opening with an area for products: beside the picture, on it, around a product wall or over tall bays,
    at a band's, a screen's or a story's height.
  - `shop`: products in columns, as a shelf, a wall, bays or a pair on the picture; categories as tabs, a ruled index
    or a store board of large names; the options, facts and delivery beside the buy button. A page whose store is not
    connected yet says so and keeps the rest.
  - `intro`: a title beside a picture, on it, over a panorama, across the page or in a side column, its categories
    under it.
  - `contact`: an answer before a form; cards, ruled lines or the first address as a sign.
  - `data`, `block`: sizes, materials, ratios and ingredients as plain sheets that fit a phone.
  - `shell`: the categories and a search box that looks like one; a footer that leads with the name, then help with
    orders.

## Stator (`stator`)

Published, MIT-0. Brief: `themes/stator/BRIEF.md`.

- **Audience:** software product sites: SaaS apps, AI tools, mobile apps and developer tools.
- **Mood:** confident, current and exact: the product is the picture, and everything else is quiet.
- **Signature:** the product stage. The working product, large enough to read, is raised on one saturated field of
  colour; the recommended plan and the closing band stand on the same field. The product is an interface, a phone, a
  labelled example or a command's output, never a stock photograph.
- **Fonts:** Sora for headings, Inter for text and JetBrains Mono for commands, versions and labels. Marker and Clear
  set headings in Inter, Field in DM Sans, Neutral in IBM Plex Sans and Console in JetBrains Mono.
- **Colour:** periwinkle pages, electric blue as both stage and action, navy ink, a restrained mint.
- **Surface model:** a hairline first; the product frame is the one raised surface; plans and features as joined cells
  on shared rules; corners from square (Marker, Console) to pills (Field).
- **Motion:** short state changes on controls; the theme sets no entrance of its own.
- **Kits:**
  - SaaS product (the default; the theme's own look): a working board the width of the page, stepping off the blue
    stage.
  - AI product (Marker): the claim over one white sheet on yellow, the line the draft added marked across it.
  - Mobile app (Field): two large phones on forest green, cut by the fold.
  - Developer tool (Console): an install command and its printed verdict, with no picture.
- **Looks:** its own; Clear (white and sharp); Midnight (spacious navy); Neutral (a dense fog-grey manual); Marker
  (white and highlighter yellow); Field (forest green and trail orange); Console (near-black and mint). Clear,
  Midnight and Neutral are no kit's.
- **Its own components:** `hero.install`, `hero.device`, `demo.example` (a static example that says it is one),
  `code.block` and `block.stores` (buttons to the app stores).
- **Layouts worth knowing:** entry layouts for a feature, a guide, a release and an example, and a dated list for a
  collection.
- **Moves by family:**
  - `shell`: a short bar with a filled mark and one action, on the page or the stage; a technical directory at the
    foot.
  - `intro`: a title on a quiet ground or the stage, or marked with a highlighter.
  - `features`, `tabs`: hairline cells, rows that alternate frame and copy, colour panels for phone screens; tabs
    beside a picture or in a row over a wide one.
  - `pricing`: plans as one joined panel with the recommended one on the stage; a switch that changes the amounts; one
    comparison at every width.
  - `content`, `faq`: steps on one rail with mono numbers; questions beside a heading, against the stage or as open
    cards.
  - `blog`: the changelog, a version and a date column over ruled rows.
  - `media`: screens as rows that wrap or one strip that scrolls.
  - `contact`, `cta`: a form beside the stage or centred; large addresses; one wide closing stage.

## Mullion (`mullion`)

Published, MIT-0. Brief: `themes/mullion/BRIEF.md`.

- **Audience:** people whose work is what is sold: photographers, architects, interior designers, artists and
  illustrators.
- **Mood:** quiet, exact, matte and direct: the pictures lead and the interface steps back.
- **Signature:** a photographic monograph. One large, uncrowded picture opens the page, its caption starting at its
  own edge, with a short title and one action hung beside it like a wall label. Below, work is hung by the shape of
  each picture.
- **Fonts:** Plus Jakarta Sans for everything, at modest sizes; Bright is set in Manrope.
- **Colour:** almost none of the interface's own. The ground changes with the exhibition: warm grey, white, umber or a
  painted wall.
- **Surface model:** square, unframed pictures with no shadow and no text over them; three columns of words to nine of
  picture; rows on hairlines, never boxes. Paper and Ochre give the work a mount or a mat.
- **Motion:** a fade on entrance; a picture's tone lowers under a pointer.
- **Kits:**
  - Photographer (the default; the theme's own look): one photograph filling the window, the title on a corner of the
    page cut out of it.
  - Architect (Bright): one line of large type over a house from edge to edge; projects as a sequence of plates.
  - Interior designer (Clay): a room and a closer view of it, two unequal uprights on one line.
  - Artist or illustrator (Ochre): one print in a cream mat, centred on the wall, its label beside it.
- **Looks:** its own (warm grey, charcoal green); Paper (mounting board, every picture in a window mount, no kit's);
  Bright (pure white); Clay (deep umber, ivory and apricot); Ochre (painted ochre, midnight ink).
- **Layouts worth knowing:** ten collection layouts, entries for a project, an artwork, a room, a service and an
  article, and an index for each but the service that hangs the way its work does.
- **Moves by family:**
  - `shell`: one near-invisible line with the enquiry as a text link; a footer signed like a print.
  - `hero`: the opening, at either side, centred on the wall, to the window's edge or filling the window, with an
    optional second picture; one wide picture; type alone.
  - `blog`: the work index: Sequence hangs pictures by shape, Masonry stands a row at one height, Text is a ruled
    list.
  - `media`: a project's pictures as plates and pairs, staggered or in a grid, cropped or whole; a strip at one
    height.
  - `content`, `features`: a picture with its words standing on its foot; lists as ruled rows; stages along one
    measured line.
  - `testimonials`, `stats`: proof hung like work, with its speaker as the label.
  - `pricing`, `faq`: services as ruled rows or hung under upright pictures; questions that open row by row, or open
    answers in columns or on cards like wall labels.
  - `contact`: a title in a rail, two columns of fields, beside a picture, or a sheet on the wall.

## Solway (`solway`)

Published, MIT-0. Brief: `themes/solway/BRIEF.md`.

- **Audience:** appointment-led care and wellbeing: counsellors, physiotherapy and dental practices, yoga and Pilates
  studios, personal trainers, hair salons.
- **Mood:** human, calm, capable and welcoming; never a spa, never a medical portal.
- **Signature:** the practical facts and the first step, in the first screen. Place, length, fee or format stand
  beside an approachable picture on a large coloured ground, set each practice's own way; the theme's mark is the
  **visit card**, one sheet of paper that holds them and crosses the picture's edge. It returns on services, profiles
  and the closing invitation.
- **Fonts:** Lora for headings, Source Sans 3 for reading. Clear Clinic and Morning Light set headings in Source Serif
  4; Track Day and Charcoal Room in heavy Source Sans 3.
- **Colour:** one opening ground to a look, then a light page: sage, ivory and deep green in Sage Practice.
- **Surface model:** soft panels and pictures, corners set by the look, buttons rounded but never pills; the visit
  card is the one raised object.
- **Motion:** a short, brisk lift on entrance.
- **Kits:**
  - Willow Counselling (therapist, the default; Sage Practice): words first, the portrait hung from the header, the
    facts on the visit card.
  - Move Well Practice (physiotherapist; Morning Light): the picture first, cut to one large curve on marigold, the
    facts stepping along it.
  - Parkside Dental (Clear Clinic): a full-height picture on aqua, the facts as a ruled list.
  - Open Form Studio (yoga and Pilates; First Light): one figure off centre with room around it, on lilac, the facts
    as a caption.
  - Steady Strength (personal trainer; Track Day): a heavy headline across the page, an outdoor picture cut on a slant
    and the facts in heavy type.
  - Kindred Salon (Warm Studio): the words on the card itself, over a wide picture.
- **Looks:** Sage Practice (the theme's own values), Clear Clinic, Warm Studio (burnt sienna), Morning Light, First
  Light, Track Day (flamingo pink) and Charcoal Room (charcoal and coral), which is no kit's.
- **Layouts worth knowing:** the service and the person have entry and index layouts in each opening's arrangement:
  card on colour, picture first, centred and headline entries; lists, cards, wide rows, rosters, round and tall
  portraits.
- **Moves by family:**
  - `shell`: a telephone route and one action, which hangs from the page's top as a small card; a dark practice
    directory.
  - `hero`, `intro`: eight arrangements of words and picture, and five ways to set the facts besides the card; inner
    pages echo their Home at a quieter scale.
  - `features`: the service guide: what it is, who it suits, how long it takes and its format.
  - `content`: first-visit steps on a timeline with what to prepare; a weekly timetable that becomes a list on a
    phone.
  - `team`: practitioners as cards, a roster read across, tall portraits at different heights or round ones.
  - `pricing`: fees and a service menu on dotted leaders, the unit kept beside the price; passes as plain panels.
  - `cta`, `contact`: the coloured panel, with the card across its foot or the details on the panel itself; hours on
    the card, a form on it or beside it.

## Pavilion (`pavilion`)

Published, MIT-0. Brief: `themes/pavilion/BRIEF.md`.

- **Audience:** organisations that run things people come to: charities, community and faith groups, tutors,
  preschools, small conferences.
- **Mood:** warm, direct and confident: a well-run hall on a busy Saturday.
- **Signature:** one joined board. The title and its actions, a photograph of people taking part, the next date and
  the practical details are cells of one composition, edge against edge. The date, large on the highlight colour,
  appears only for a real date.
- **Fonts:** Nunito Sans for headings over Source Sans 3. Learning sets headings in Plus Jakarta Sans and Quiet in
  Source Sans 3.
- **Colour:** whole cells and whole grounds: mist, white and marine, with lime for dates alone.
- **Surface model:** a board with hairlines between its cells and one outer corner, then open ground with ruled rows,
  in turn down the page; no shadows but an open menu's.
- **Motion:** sections lift in at the standard pace.
- **Kits:**
  - Open Hands Initiative (charity, the default; the theme's own look): the next garden day on the board, beside its
    people.
  - Cedar Community (community and faith; Gather): the Sunday invitation on brick, beside two people under a tall arch
    with the weekly date over its foot.
  - Clear Path Learning (tutor; Quiet): a learner's sentence and a sum, set very large and corrected by hand.
  - Little Oaks Early Learning (preschool; Learning): painted blocks and toys across the top, the details under it.
  - Common Ground Forum (conference; Civic): the dates set very large over a wide picture of the hall.
- **Looks:** its own; Civic (deep blue and lime); Gather (cream, brick and apricot, pill buttons); Learning (golden
  yellow and teal, the roundest corners); Quiet (lavender and indigo, ruled lists in place of panels).
- **Its own components:** `routes.audience` (routes for different visitors, as cells, rows, pictures or a week),
  `info.panel` (who, where, when, cost and what to bring), `hero.marked` (a piece of work with its correction).
- **Layouts worth knowing:** twenty-one collection layouts, entries and indexes for programmes, stories, roles,
  gatherings, groups, events, age groups, sessions and speakers.
- **Moves by family:**
  - `shell`: full-height link cells and a filled action that closes the bar; a footer led by the name and contact
    facts.
  - `hero`: eight arrangements of the board, one with its picture under an arch, and a smaller size for inner pages;
    or marked work in place of a picture.
  - `content`: a staircase of joined steps; a schedule with a brand bar to each day, days side by side.
  - `blog`: cards with pictures to their edges, date rows with a chip, and a featured story with no box.
  - The steps, schedule, questions, people, routes, posts and contact sections can each open a page themselves, with
    its title.
  - `cta`, `contact`: a board of the copy and its action, or a full-width closing band; a form joined to a brand
    panel.

## Purlin (`purlin`)

Published, MIT-0. Brief: `themes/purlin/BRIEF.md`.

- **Audience:** local trades and home services: plumbers, electricians, heating and cooling, builders, gardeners,
  cleaners, garages, groomers.
- **Mood:** plain, sturdy and quick: something fixed to a wall or a van rather than a web page.
- **Signature:** a service sign above a job sheet. A full-width board of colour names the trade and the place in heavy
  lettering, joined to a photograph of the work and closed by one ruled row of services. The phone number is part of
  the sign in every header.
- **Fonts:** Archivo for lettering, its width and weight part of each look, from extra-condensed capitals to wide;
  Source Sans 3 for reading. Neighbourhood sets headlines in Libre Franklin.
- **Colour:** one sign, one mark and one call colour to a look: evergreen and amber in the theme's own.
- **Surface model:** ruled rows with a square marker at the start and the action at the end; square to slightly soft
  corners; no shadows on sections.
- **Motion:** colour changes on controls; the theme sets no entrance of its own.
- **Kits**, each with its own arrangement of the sign:
  - Harbour Plumbing (the default; the theme's own look): the photograph at the end, the call as the filled action.
  - Circuit & Co (electrician; Workshop): the services beside the copy.
  - Northwind Heating & Cooling (Blue Service): the sign fixed on the photograph.
  - Oakline Build (builder; Site Board): a wide project photograph under the sign.
  - Fieldline Gardens (Hedgerow): the photograph first, over the sign.
  - Clear Day Cleaning (Daylight): a framed photograph.
  - Westside Workshop (garage; Forecourt): the photograph at the start, then the address, hours and key drop.
  - Paw & Comb (groomer; Neighbourhood): a centred title over one photograph.
- **Looks:** its own; Workshop (ink and amber, dark); Blue Service; Neighbourhood (sandstone and brick); Site Board
  (concrete and orange); Hedgerow (leaf green); Daylight (lemon and deep blue); Forecourt (signal red and black).
- **Its own components:** `content.routes` (a choice of two or more ways in), `content.scope` (what the work covers),
  `contact.areas` (the places served).
- **Layouts worth knowing:** collection layouts for a service (three: plain, with its steps beside, or booking first),
  a project and a note, an index of work and an index of notes in rows.
- **Moves by family:**
  - `shell`: six headers, each with the number where a trade would put it: on a tab above or below the bar, as a block
    at its end, on a plate with the name, under the name or beside it; the number first again in the footer.
  - `hero`, `intro`: nine arrangements of the sign; inner pages open as their Home does, or on the areas, stages,
    people or prices themselves.
  - `features`, `blog`, `content`, `faq`: one line of the job sheet everywhere.
  - `contact`: the phone number as a sign across the page; the brief or the address first, by trade.
  - `cta`: a full-width quotation board standing on the footer.

## Waypost (`waypost`)

Published, MIT-0. Brief: `themes/waypost/BRIEF.md`.

- **Audience:** places people stay in, tour or buy: boutique hotels, holiday cottages, tour operators, estate agents,
  property developments.
- **Mood:** composed, spacious, practical and architectural.
- **Signature:** the panorama and the title panel. A wide picture of the place meets a solid title surface that steps
  over its edge, never text on the photograph, with the facts that decide a visit joined to it.
- **Fonts:** Playfair Display for headings and figures; Inter for facts, labels and text, in every look.
- **Colour:** limestone canvas and panel with a deep green action; each look colours the header, the panel and the key
  column as large areas.
- **Surface model:** space and hairlines; a 3:2 picture over a ruled ledger instead of a boxed card; near-square
  corners; no shadows.
- **Motion:** sections fade in at the standard pace.
- **Kits:**
  - Alder House (hotel, the default; Countryside): the whole house in an evening panorama, the title under it.
  - Seaward Cottage (holiday cottage; Coastal): a tall picture beside a full-height sea-glass panel of what it sleeps.
  - Open Trail Experiences (tours; Headland): the tours as a lichen key column beside the coast.
  - Harbour & Hill Property (estate agent; City Residence): one house for sale pictured large, the title and an index
    of other homes with their prices beside it.
  - Stonewater Residences (development; Slate): the facts ruled beside a labelled rendering, the title at its foot.
- **Looks:** its own (limestone, no kit's); Coastal; Countryside (linen and olive); Headland (white, pine and lichen);
  City Residence (navy over mineral white); Slate (dark, with limestone lettering).
- **Its own components:** `hero.panorama`, `facts.band`, `listing.cards`, `trip.itinerary`, `place.arrival`,
  `area.guide`, `floorplan.sheet`, `notice.status` (who supplied the information) and `booking.panel` (one action and
  an honest note).
- **Layouts worth knowing:** entry layouts for a stay, a rental, a tour, a property, a unit and an update; a Progress
  log with the newest update large and the earlier ones as dated rows.
- **Moves by family:**
  - `shell`: a header in the look's own colour with one full-height action; a dark footer hung from one rule.
  - `hero`, `intro`: eight arrangements of panorama, panel and facts; an inner title with its summary beside it, on a
    key column or in a ruled line.
  - `listing`: rooms, tours and homes compared on up to four labelled facts in fixed columns, with status in words and
    a price with its basis.
  - `trip`, `area`, `floorplan`: an itinerary on a time rail; nearby places with their distances; plans at their
    natural ratio.
  - `media`: a large first picture over a ruled mosaic, or beside its heading on a panel of colour.
  - `contact`, `booking`: an enquiry beside a panel of colour, with a key column, after the direct routes or as three
    ruled columns; a closing band that says a request is not a booking.
