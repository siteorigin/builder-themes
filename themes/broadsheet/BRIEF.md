# Broadsheet

A theme for sites whose product is writing: small publications, newsletters, essayists and research groups. It sets a
page the way a good newspaper sets a broadsheet: a confident serif headline, a standfirst under it, small-caps
bylines and datelines, columns of type parted by thin vertical rules, and no boxes. A visitor leaves feeling they read
something edited, not scrolled past a feed.

Free (bundled, MIT-0). Licence: MIT-0.

## Audience

- The sites: an independent quarterly of long essays, a weekly email newsletter by one writer, a small policy or
  research group publishing reports, a local news collective, a literary magazine's web edition.
- Their visitors come to read: an essay or a report start to finish, the latest issue, the archive. Then to subscribe,
  pledge, or write a letter. The default workflow the theme is built around is publishing numbered issues of long
  pieces and turning readers into subscribers.
- What the owner types in: long headlines and longer standfirsts, author names and dates, issue numbers, section
  names (Essays, Reports, Letters), a subscription with two or three rates, and few pictures, most of them optional
  (a cover, a portrait, a chart). Many sites will run for months with no pictures at all.

## Mood

Edited, upright, plain-spoken, ink on paper.

Editorial in DESIGN.md §2's terms, pushed further than Foundation: large display type, asymmetric introductions,
almost no containers. Restrained on the first axis (colour is ink and paper, with one red), and flat on the second:
one faint shadow on the desktop dropdown, the only surface that floats, and none anywhere else. Structure comes from
type scale, vertical column rules and the grid. Where Foundation is a calm studio, Broadsheet is a front page: a large
headline with its byline and dateline held close under it, then generous space before the next story or section.

Admired: the Financial Times weekend edition's essay pages, the Guardian's 2005 Berliner redesign, Monocle's print
columns, Edward Tufte's books (marginal notes, plain tables), the London Review of Books contents page.
Avoided: a retro "olde newspaper" pastiche (blackletter, aged-paper texture, fake halftones); a Medium-style single
grey column with nothing to look at; a news portal's clutter of boxes, tickers and badges; rules on everything.

## Materials

- **Faces:** Newsreader (Fontsource, OFL, variable with an optical-size axis) for display, headings, body text and
  figures: the display optical size at large sizes gives the high stroke contrast of a headline face, the text size
  reads well at length. Libre Franklin (Fontsource, OFL, variable) for everything that labels: kickers, bylines,
  datelines, navigation, buttons, form labels, table heads, captions. Kickers and datelines are Libre Franklin
  semibold in small caps (`font-variant-caps: all-small-caps`) with +0.06em tracking. Headlines Newsreader 620 with
  tight tracking, the lead story's at `text.headline` (68 px at most) and a pair of stories at `text.story`; each look
  sets its own headline weight, and Newsprint its own headline face (Source Serif 4); standfirsts Newsreader 400 italic one step below the heading. Body 20 px at
  desktop on a 1.6 line height, about 76 characters a line (`REVIEW.md` D4, D8; decided at Gate A2 by the pool's median, was 18 px). Both are new to the Builder: they go into `fonts.ts` as pack
  font sources with their packages in `package.json`.
- **Colour:** a cool off-white paper ground (`#f4f4f1`, never pure white, and cooler than Foundation's warm paper), ink
  text (`#17181a`, slightly cool), one brand red (`#b4231a`, a masthead red) for the label that opens a section (a category
  that repeats down its rows is grey, `REVIEW.md` D32), the active section, links
  in prose and the primary button's pressed and focus states, nothing else. No accent hue: the accent token is a
  darker ink. The soft tone is a neutral grey paper (`#e8e8e4`); the dark ground is ink (`#141518`) with paper text,
  used for the footer and one band per page at most. A page is at least 95 per cent ink and paper.
- **Surfaces:** space first, then vertical rules. A vertical column rule (one pixel, ink at 20 per cent) parts two
  columns of running text, 8 px nearer the text before it than the gutter's middle (`REVIEW.md` D44); that is the theme's signature boundary, and it appears only where text sits beside text.
  Horizontal rules are rare and always hairlines: one under the masthead's navigation, one under a table's head, between its rows and over its total (`REVIEW.md` D38), one
  between rows of a compact index that has no standfirsts, one between steps that open (`REVIEW.md` D34). Space separates everything else. No heavy rules, no
  cards (the plans' Boxes layout apart, D47), no tinted boxes. The desktop dropdown is the one floating surface and carries the one faint layered shadow;
  the phone menu is opaque and in flow.
- **Alignment and rhythm:** a newspaper front: the masthead, the hero, a section front and each section's one-line
  opening are centred on the page's axis, and a section's entries start on their columns' edges; the footer sits
  start-aligned on the same container edges; on a phone everything shares one start edge, except a centred hero and a page's title band, which stay centred (`REVIEW.md` D26, D29). Vertical space comes in two tiers: `space.2xl` between items (a section's
  heading a step closer to its first entry), and `space.section` between sections (never under 5.5rem), after the lead
  as after any section; a band of another ground sits about one section gap from the words either side (`REVIEW.md` D1,
  D3, D19 for the parts of an opening).
- **Shape:** square. Radii are 0 for buttons, fields, pictures and panels; `radius.pill` stays a true pill so other
  themes' components still draw. Buttons are rectangles: primary is solid ink with a paper label in Libre Franklin
  small caps; secondary is an ink outline; a text link button is the label with an arrow. Pictures are cropped
  square-cornered at 3:2 or 4:5 and always carry a caption line under them in Libre Franklin.
- **Motion:** almost none. Sections appear without a lift (`defaults.motion` off); hover turns a link to the brand
  red; press moves nothing.
- **Imagery:** covers, author portraits, charts and the odd photograph, at 3:2 for landscape and 4:5 for portraits and
  covers, never full-bleed behind text. The only sample pictures that ship are drawn ones: the sample shop's product pictures (typographic covers
  of a made-up quarterly, a gift card and a tote, in the theme's faces; REVIEW.md D59) and the current issue's cover
  on the Review kit's Home (D60), its Letters page (the stamp on the postcard readers write on), the
  end of every essay and, with the two before
  it, its Subscribe page (the shelf the next issue joins), and the three covers alone in the gallery's first review case, the one the showcase
  shows (D62), and the Newsletter kit's four sun prints: plants, leaves and a trowel as ivory silhouettes on navy, and the Institute kit's drawings: one over each report, counting its finding (the N9 night bus with 69 percent of its window lit, the harbor with both ways across at one dot a minute, an apartment block with a window for every ten dollars, a terminal with a container for every hour of notice), and five things on hooks for its staff. The Review's six essays each open on a plate of their own between the title and the text, in the issue's one red on the page's paper, counted from what the essay says. Its Issues page opens on all fourteen issues by their spines, on a shelf with room for the next. Its About opens on one plain line saying what the magazine is, with one word struck out. The Newsletter's masthead stands on the navy of its sun prints, so Home, About, the Archive and each letter open as one sheet of the same paper. Where
  a picture is "printed" (`block.signup`, `hero.split`) it takes the look's own dark ground and ink, so a print has no
  edge on a dark band and follows every look; in a list it stays a square of blue paper. Every other component reads complete with its picture empty. On the published site an optional picture left empty closes and its headline and standfirst reflow;
  in the editor it shows as a quiet grey-paper frame with a caption-style label, so the author has something to fill.
- **Voice:** like a good editor: plain, specific, a little dry. Headline: "Long reads, short weeks". Button:
  "Subscribe for $6 a month" (the price in the label when there is one).

## How a front page is built

A front page has one lead, and every section opens once. Read top to bottom (`REVIEW.md` D11):

- **The masthead, then the lead.** One of three: a statement hero (`hero.centered`: the headline, its standfirst and
  the actions, centred on the page's ground, with no kicker, since the masthead already names the publication); no
  hero, and the lead story itself as the first section, carrying its section label (`features.bento`,
  `blog.featured`); or, on a newsletter, the sign-up as the hero, its title, standfirst and field one opening.
- **After the lead, the next section at the ordinary section gap, then what the lead promises.** Under a statement hero, an index of the latest
  entries: the hero is the page's lead, so no entry there is set larger than the section's heading, and the newest
  entry is not a second lead with its own kicker and headline. Under a lead story, more stories on the same ground.
  Under a newsletter's sign-up, the issues as a dated index, which the collection keeps current.
- **One opening per section.** A section opens with one line, a label or a heading, centred on the masthead's axis. An
  entry's category sits in its meta line with the byline and date, never as a second kicker under the section's
  opening. A section front (`intro.page`: kicker, title, standfirst) is an inner page's lead, not a section's opening,
  and keeps its three parts.
- **Grounds.** Runs of entries stay on the page's paper. The soft grey paper marks one section of another kind (how
  the work is done, a closing notice or sign-up); the dark ground is the footer's. On a phone, one start edge under a centred hero or title band.

## Moves by family

- `shell`: a masthead. The header centres the site's name in Newsreader on its own line between two balanced sides,
  search as an icon and at most one utility link at the start, at most one utility link and the action as an
  outlined button at the end, each utility link for a task the section row does not offer, and
  centres the section navigation in small caps on a row beneath (`REVIEW.md` D13); one hairline
  under the whole masthead is its only rule. Current, hovered and pressed links share one underline; the name has no
  hover treatment. On scroll it collapses to one quiet bar. The footer is a colophon on the dark ground, start-aligned
  on the page's container edges and the site grid: four equal spans of the
  site grid, a small name over the tagline in the first and an index group in each of the others, the index in one
  small size, and the small print last under the footer's one hairline (`REVIEW.md` D3). Space separates
  everything else: no column rules. Foundation's header is one quiet row and its footer hangs columns from a strong
  rule; Broadsheet's header is a two-tier centred nameplate, and its footer is ruled only once.
- `hero`: the front page. `hero.centered` is a centred lead headline (start-aligned in its `start` layout) at the largest display size, held to a
  balanced block over its standfirst rather than the full measure, an italic standfirst and a small-caps byline and
  dateline close below, no picture; on a front page it carries no kicker (`REVIEW.md` D5, D12). Its `banner` layout sets
  the headline in a start column and the standfirst and actions level with it.
  `hero.split` is a lead story beside its picture: the headline, standfirst and action as one group, centred on a large
  square picture in an equal column (`REVIEW.md` D27). With no picture the headline spans the page at display size.
  `hero.screenshot` centres the title, standfirst and actions over the product shot, a hairline plate as wide as the
  page with "Fig. 1" and the caption under it (`REVIEW.md` D28); a spread with the plate in a narrow end column is its
  other layout. Foundation's heroes put a soft serif beside a large picture too, with rounded corners and an upright
  lead, or a framed shot under the copy, with no caption, byline or rail.
- `intro`: a section front: the kicker (section name), the page title, an italic standfirst and the dateline, centred
  at every width (`REVIEW.md` D29), closed by generous space, no rule. It stands on the soft band or the page's own
  ground, and its `brief` layout sets the description as upright reading text before tables or names. Foundation's is a compact title with a breadcrumb.
- `logos`: a "Stocked at" list: a small-caps label centred over the marks, at one optical size in one centred row that
  wraps; names without logos are a list, one name a line, upright in the body face (`REVIEW.md` D14), centred in one
  column up to six names and in columns after that (`REVIEW.md` D39).
  Foundation's marks float free with no label.
- `features`: columns of type. `features.grid` is three or four text columns parted by column rules, each a number,
  a title on its own line and a paragraph (`REVIEW.md` D30); the number is the item's one mark, and its icon is not drawn
  (`REVIEW.md` D16). `features.bento` is a front page: a
  red label, then the lead story's headline and standfirst beside its picture in equal columns, or across the page with
  no picture (`REVIEW.md` D31), then the other items as briefs in two columns parted by a column rule, each with an
  optional small picture at its head. `features.alternating` is a series of dispatches under a
  centred opening: each row a grey category, a section-sized headline and its text beside a large picture in equal
  columns, the picture's side changing from row to row; with no picture, the headline beside its text (`REVIEW.md` D32).
  Foundation's are an asymmetric bento with a picture in the large cell, cards with pinned links, and rows alternating
  picture sides in framed, unequal columns.
- `content`: the article. `content.text` is a long-form column on the reading measure with a drop cap on the first
  paragraph, its heading centred over it or in a wide column beside it (`REVIEW.md` D37); a quote in the text stays in the column, and nothing moves into the margin (`REVIEW.md` D15). `content.steps` is a centred
  opening over columns of type parted by column rules, each step opening with a small grey "Step 1" over its title
  (`REVIEW.md` D35). `content.steps-media` is a list of titles that open, parted
  by hairlines, with no numbers, under its opening in one column beside a large picture (`REVIEW.md` D34). `content.media` is a
  heading, its text and a short list of key points with check marks, in one column beside a large picture
  (`REVIEW.md` D36). `content.pages` is a
  contents list: entry titles in rows with the section name in small caps at the start, on the heading's own edge
  (`REVIEW.md` D23). Foundation's steps are joined
  by one hairline; its media is a framed picture beside copy.
- `tabs`: section tabs: the labels are small-caps section names on one row, centred under the opening; the selected one
  is in full ink over a red line, as the masthead marks its current section, the others muted, with a separate focus
  ring. The panel is a large picture beside text, with no caption, since the tab names it (`REVIEW.md` D33).
  Foundation frames a picture in the panel.
- `stats`: "By the numbers": large figures in Newsreader side by side in ruled columns, each over its unit in small
  caps and a sentence of body text that explains it (`REVIEW.md` D40). Its heading-beside layout is a ledger of rows, the
  figure in a start column and its sentence in the wide one. Foundation sets oversized numerals with small muted labels
  below them, and no rules.
- `testimonials`: letters. Each quote is set as a letter to the editor: the text in serif, the sign-off below it
  (the name in small caps, the town and the essay in small print), letters in equal columns parted by column rules
  (`REVIEW.md` D41), or one under another on the reading measure for a full letters page (D42). Foundation sets quotes large with one spanning two
  columns.
- `team`: the staff box: names in serif with the role under each in small print (`REVIEW.md` D25), grouped in columns like a masthead's staff list,
  portraits optional, 4:5 plates beside the words, with two people across instead of three (D43). Foundation's is a portrait grid with names below.
- `pricing`: the rates box. `pricing.plans` sets plans as equal columns parted by column rules (`REVIEW.md` D45), each price in Newsreader at
  heading size; the recommended plan is marked in red capitals beside its name (`REVIEW.md` D46), never lifted. `pricing.plans` and `pricing.toggle` can also set the plans in boxes, the theme's one exception to "no
  cards": thin square frames with no tint and no shadow, the recommended plan's in full ink with its label on the top line (D47).
  `pricing.toggle`'s switch is one compact segmented control in small caps with a quiet selected fill.
  `pricing.compare` is a table like `data.table`: a full-ink line under the plan names, hairlines between the rows, groups
  marked by extra space and a small-caps group label, and under the last line the small print beside the buttons (D48). `pricing.menu` is a list of rates grouped by kind, each name with its terms beneath and its price in a
  column of its own, every price starting on one edge (D49). Foundation lifts the recommended plan and keeps prices on an end
  edge.
- `data`: `data.table` is a plain newspaper table: full-ink lines under the head and over the total, hairlines between the
  rows (`REVIEW.md` D38), groups marked by extra space and a label,
  figures in tabular Libre Franklin, the source line under it after a space, or with the heading in the margin; its last column can be stressed. `data.bars` draws a few
  amounts as solid bars, the chief one printed at poster size. Foundation's table uses cell hairlines.
- `faq`: questions in Newsreader semibold with no mark before them, parted by hairlines (`REVIEW.md` D50), the answer in
  text size beneath. Foundation puts the heading in a rail beside a
  dense hairline list.
- `blog`: the issue and the index. `blog.featured` is the front page's spread and the theme's signature: the issue
  number in red, the lead story's headline, standfirst and byline in the wide column, a full-height column rule, and the
  editor's note beside it opening on a large drop initial. `blog.posts` is an index: a dateline column, then headline, standfirst and byline,
  rows separated by space (hairlines only in its compact layout without standfirsts). Foundation shows the newest
  entry large over cards.
- `media`: captioned figures. `media.gallery` shows every picture whole on a mat of one shape, its caption under it,
  as a gallery shows works (`REVIEW.md` D51);
  `media.carousel`, one at a time, shows every picture whole at one height with the next one showing at the end
  (`REVIEW.md` D52), with a caption row and a "3 of 8" counter; `media.video` and
  `media.audio` set the player as a figure with a title, running time and caption, the video's poster undimmed under
  a small square Play mark (`REVIEW.md` D53), and the recording played from the same square at 44 px with its times
  and a hairline on one line (D54); `media.map` and `media.embed` are
  captioned figures. Foundation's galleries and players are frames without captions.
- `cta`: the notice. No panel and no rules: a large start-aligned headline in the wide column and the action with its
  one-line microcopy in the narrow one, parted by a generous gutter, generous space above and below. Foundation's is an
  inset panel on the brand colour.
- `contact`: letters to the editor. `contact.details` is a short colophon-style list (Letters, Tips, Advertising) with
  the method in small caps at the start; `contact.form` stays a conventional one-column form with labels above,
  square fields and the theme's button.
- `site`: `site.search` is the field and button as one object; results are an index: section in small caps, headline,
  the matching passage in italics.
- `shop`: the bookshop. Product cards are covers at 4:5 with the title in serif and the price in small caps beneath;
  `shop.product-details` opens with the title, author and publication facts (format, pages, published) across the
  full measure, then the captioned cover spread, then a compact order row (format, price, purchase). Foundation's shop
  is a picture-ratio card and a gallery-beside-options split.
- `layout`: `layout.section` takes an optional kicker. `layout.split` gives its narrow start column a defined role, the
  section's title or metadata rail, and sets the wide column on the article measure; a column rule parts them only
  when both hold running text. Foundation's splits are set proportions with an optional hairline.
- `block`: sidebars without boxes: a heading grouped with its content by space, with no kicker over it (`REVIEW.md` D25). `block.callout` is
  an editor's note in italic; `block.signup` is the field and button as one object, and as a page's lead it can stand beside its heading, the
  writer's invitation over the field, with the writer's name signed large under the heading; `block.facts` is a
  two-column fact list; `block.stat` is the figure and its sentence on one line.

## Its own components

- `content.pullquote`: a pull quote lifted from the piece. It sits in the article's column, larger than the text and
  in italic, its quotation mark hanging into the start margin and the source in the label face, sentence case, on the
  article's start edge (`REVIEW.md` D15, D24). No existing ID does this job:
  testimonials are a customer's words with provenance, and `block.testimonial` sits in a column. Closest:
  Foundation's `testimonials.grid` featured quote and `block.testimonial`.
- `blog.issues`: a newsletter or journal's issue archive: each issue's number and date in a start column, its title,
  and its contents as a short list of the pieces inside. `blog.posts` lists single entries and cannot group them by
  issue. Closest: Foundation's `blog.posts` and `content.pages`.

## Looks

The base and three style variations, each a publication of its own: its ground, headline weight and tracking, and the
strength of its column rules (`border.column`); Ink only also rules between sections (`border.section`, `space.join`). The masthead, spacing, measures and display size never change.

- **Base:** cool off-white paper, ink, masthead red, Newsreader 620.
- **Late edition:** charcoal, warm white type, coral labels, lighter and more open headlines, pale rules.
- **Newsprint:** buff paper printed in one navy ink, text and all, with heavy Source Serif 4 headlines.
- **Ink only:** pure white and black, set like a poster: Libre Franklin 800 headlines, 3 px rules between columns and
  across the page between sections, no second ground, no red.

## Kits

The Review, the Newsletter and the Institute each ship in a look of their own, and each opens on a first screen of its own composition, its
loudest mark its own: the Review on its issue's cover, the lead story as its line over five spans of the
bridge, a sculler under the widest, and their reflection in the river, whole in the first screen, the
Newsletter on a navy letter ("Dear gardener") signed at its foot, a tall field the color of its paper under it and a sun print of fennel opposite, or under the field on a phone (the field takes that side with no picture), the Institute on its city as rings round the
terminal, drawn to scale on the brand color, the dearest rent in the one solid ring. Inside, a page opens on its own business instead of a title band:

- Review: About is a spread (title beside the editor's letter), Issues the issue numbers as giant numerals, Subscribe the
  rates as headlines over the questions as a printed notice, Letters the form as a postcard with its postscript.
- Newsletter: About a navy head with its own print over the letter, whose first sentence is as large as a headline, Sponsor the Fridays themselves as the rates, after a sample of the
  paragraph sold, Questions the readers and the writer answering each other across the page.
- Institute: People five things on five hooks along one rail, each over a person's sentence, Data ten years of rents as four lines that cross, the cheapest streets now the dearest,
  each with its rent, over the tables with their sources in the margin and the newest year large,
  Contact a correction to finish as a sentence, then its desks.

The Weekly is the quiet option: Broadsheet as it was first published, on the base look it shares with the Review and
with none of the Review's marks. Its Home opens on the week's front-page story in type at a page title's size, beside a
short note from the desk across a column rule (`blog.featured`'s Text only, quiet layout: no drop initial, the note's
heading at `text.h3`), then section after section on the paper with space between them, a soft band for the sign-up and
another for the closing notice. Nothing is drawn and no picture ships. Its inner pages open on their business in the
same plain type: About on the paper's own story over the reading column, Support on the rates, Tips on the form.

The Review's search page has the issue's index by subject under the field, and the Newsletter's lists its letters by their
weather; the Review's Essays are a contents page by page number, the Newsletter's Archive one
sheet of its sun prints, edge to edge across the page, a week without one a plain sheet of the same blue with its headline on it and a brighter one after the last, and the Institute's Reports a list of what they found, each drawn the width of the page over its figure and the report it comes from. The Review's Home is the
current issue's cover opened out: its red, its bridge and the lead essay as the cover line. Each site's footer closes on
a sentence of its own: the Review's four months, the Newsletter's "Until Friday," and signature, the Institute's "Free to reuse with credit." Until a sign-up form is connected, it offers an email address that works.

- `review` (base): The Lantern Review, a fictional quarterly of long essays about cities. Pages: home (the current issue's
  lead essay as the page's lead, then the rest of the issue's contents grouped by department, then a subscription
  notice), Essays (a collection, with an entry page using a drop cap and pull quotes), Issues, About (the staff box), Subscribe (rates box and FAQ), Letters
  (contact). Collection: essays.
- `newsletter` (Newsprint): Fieldnotes, a fictional weekly email newsletter by one writer on gardening and weather. Pages: home (a
  sign-up as its lead, then the issues as a dated index), Archive (numbered issues, a collection), About, Sponsor (rates and the
  arrangement in numbers), FAQ. Collection: issues.
- `institute` (Late edition): Harbour Policy Lab, a fictional five-person research group. Pages: home (the city as rings round the terminal, each with its rent, then
  recent reports as an index, how the work is done on the soft paper, and a sign-up), Reports (collection, an entry with tables and figures), People (staff box), Data (tables with sources),
  Contact. Collection: reports.
- `weekly` (base, no pictures): The Ashgrove Bulletin, a fictional reader-funded weekly paper for one town, the quiet,
  minimal option. Pages: home (the newest front-page story in type beside the desk's note, the newest two from around
  town, the last two printed editions with their contents, the Monday email on the soft paper, the Notebook, and the
  membership notice), Stories (a collection filed by section and by edition, on the Article and Index layouts), About
  (the paper's story, the newsroom, how a correction is made), Support (rates and questions), Tips (the form and the
  desks), Search. Home's three lists are held to this week's edition by its tag, so each Thursday an editor files the new
  edition's stories under its tag (the lead under Front page), then moves the issue line and the desk's note, Home's
  tag, the two edition rows, and the masthead's and footer's This week on together.
  Collection: stories.

## How it differs

**Foundation.** Seen side by side, Foundation is a calm service-business site: a soft serif beside large pictures, pill
buttons, white cards on warm paper, one soft shadow on its featured surface, sections that lift in, pictures leading
its heroes and features. Broadsheet is a publication: a nameplate masthead, square buttons, headlines that lead every
section with pictures optional and captioned, columns of type parted by vertical rules, bylines and datelines, no
cards and no motion. Its paper is a cool off-white against Foundation's warm one, and its serif is a high-contrast
headline face with a sans for every label.

Overlap check (2026-12-07, second pass): `distinct`. Taken from it: the screenshot hero became a spread with the plate
in an end column, product details open with the book's facts instead of a gallery split, the call to action lost its
column rule, tables mark groups with space and a label, and Lantern's home groups the issue by department. Declined:
moving the footer onto the page's paper, because DESIGN.md §4 names the footer as a place for the dark band.

First pass: `revise`, with three high overlaps. Changed because of it: the bento now opens
with a full-width lead row over two columns of briefs, and the alternating features became a start rail of numbered
dispatches (both had kept Foundation's composition); the call to action lost its two heavy rules. Also taken: the
split and screenshot heroes, `content.media`, the pull quote, `pricing.menu`, `blog.featured` and `layout.split`
moves; the cooler paper; and every heavy rule in the brief replaced by space or a hairline (house taste).

## Progress

Bar: 8

| Step | Status | Date | Commit |
| --- | --- | --- | --- |
| Gate A1: brief | approved; reopened 2026-12-08 by Gate B rounds 1 to 4 (`REVIEW.md` D11 to D16); approved again 2026-12-08 | 2026-12-07 | fe263cd |
| Scaffold | done: 61 IDs, build and portability green; 9 contracts drift from Foundation on develop (see ledger) | 2026-12-07 | 4c68c76 |
| Gate A2: foundations | approved (Codex 8; small caps as tracked capitals, light red accent, red focus); reopened 2026-12-08 by Gate B rounds 1 to 4 (the usage map, `REVIEW.md` D1 to D11 and D17); approved again 2026-12-08 | 2026-12-07 | 5a3cbb5 |
| Content | done: three kits with layouts, patterns, variations and collections (row recorded late) | 2026-12-08 | 55b7600 |
| Owner review step 6 | the map applied to every component, kit, layout and pattern; D18 (the site grid) and the 20/18 px body added to the map after A2's approval, not yet before the author at a gate; measured at 360/768/1280 (`REVIEW.md`, Step 6); review landed on its third pass; re-scored with round 5 below | 2026-12-08 | 7c9799a to 90ba72f |
| Gate B: showcase and kits | Change, round 5 (`REVIEW.md`): nine questions, reopening A1 (D13) and A2 (D1, D2, D3, D7, D8, D13; new roles for an opening's parts, a form label, the footer's type); next: synthesis, apply, design-loop re-score, back to Gate B | 2026-12-08 | a5ba5b8 shown; intake fa98617 |
| Round 5 applied and re-scored | decisions from the pool (0c41ab4); design-loop re-score of the whole theme, 8.6 → 8.8 at the bar of 8 (Theme review, below), reopening D3 (44 px footer rows for touch); next: back to Gate B | 2026-12-09 | 0c41ab4; re-score in the next commit |
| Gate B, round 6 | the author through every showcase page, each part benchmarked and approved before it was built (`REVIEW.md` D21 to D61; Round 6); then the whole-theme re-score at 86467bc (with the other author's commits 798d007 to 86467bc), 8.6 → 8.8, its fixes chosen by the author (D62) | 2026-12-09 to 2026-12-11 | 0c41ab4 to ee572fe |
| Gate B: showcase and kits | **approved** (D50 to D60 reopened A1's family moves; shown in each page's decision as it was made) | 2026-12-11 | ee572fe |
| Handover | published (`PUBLISHED_THEMES`); `docs/THEMES.md` as built; the Builder's release checks met (an item's class on each list's own items, a row gap where the columns keep the gutter, no gap on a root that lays nothing out); typecheck and tests green; `npm run build`, `npm run sopack -- --reproducible` (the same bytes twice, test key) and `npm run builder:check -- broadsheet --variations all` on the Builder's develop (45ff6a0): every kit in every look and the showcase exported, 0 errors | 2026-12-11 | this commit |

| Family | Status | Score | Rounds | Send-backs | Distinctness | Commit | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shell | done | 8.5 | 3 (5.0, 8.0, 8.5) | 0 | distinct (header, footer) | 66ee234 | Foundation the weakest host; nameplate focus ring in captures is a harness artifact |
| hero | done | 8.0 | 3 (7.2, 7.7, 8.0) | 1 (hero.centered: restyle, then distinct) | distinct (centered, split, screenshot) | 1f0de50, ec0c77e, 8676f73 | Captures show the no-picture layouts; hero.screenshot outline is the shared contract |
| intro | done | 8.0 | 3, with hero | 0 | distinct | 1f0de50 | Section front with a start rail |
| logos | done | 8.0 | 3 with batch 2 (5.0, 7.6, 8.0) | 0 | distinct (strip) | ab1620d, ee79c83 | Stockist rail; reviewer asked to frame stockists as fictional: refused (house decision) |
| features | done | 8.3 | 3 (6.9, 7.8, 8.3) | 0 | distinct (grid, bento, alternating) | dc23ae7 | |
| content | done | 8.6 | 6 (7.1, 7.8, 8.0, 8.3, 8.5, 8.6) | 1 (content.pages: restyle, default moved to a contents list, then distinct) | distinct (text, pullquote, steps, steps-media, media, pages) | e2e938c, 4e62879 | content.pullquote is new; content.pages keeps the fixed "Three columns" label for its contents-list default; script-driven states checked in Chromium |
| tabs | done | 8.0 | 3 with batch 2 | 0 | distinct (showcase) | ab1620d, ee79c83 | Two-column phone tabs from four tabs |
| stats | done | 8.0 | 3 with batch 2 | 0 | distinct (row) | ab1620d, ee79c83 | Ledger |
| testimonials | done | 8.0 | 3 with batch 2 | 0 | distinct (grid) | ab1620d, ee79c83 | Letters; fictional framing refused (house decision) |
| team | done | 8.2 | 4 with batch 3 (7.5, 7.9, 8.0, 8.2) | 0 | distinct (grid) | 7f768e5 | Role-first staff masthead with optional 4:5 portraits |
| pricing | done | 8.2 | 4 with batch 3 (7.5, 7.9, 8.0, 8.2) | 1 (pricing.plans: restyle to rate-first with a wide recommended plan, then distinct) | distinct (plans, toggle, compare, menu) | 7f768e5 | Long annual toggle label wraps to three lines (tracked capitals in a 44 px segment) |
| data | done | 8.2 | 4 with batch 3 (7.5, 7.9, 8.0, 8.2) | 0 | distinct (table) | 7f768e5 | Row groups have no programmatic association: SoTable has no row-group hooks (Builder runtime gap, Foundation shares it) |
| faq | done | 8.2 | 4 with batch 3 (7.5, 7.9, 8.0, 8.2) | 0 | distinct (list) | 7f768e5 | Interview column with hanging Q markers |
| blog | done (in the theme review) | 8.5 | 4 with the theme review (7.5, 8.3, 8.5, 8.5) | 0 | distinct (posts, featured, issues) | see Theme review | Reviewed through the kits, the only place a collection shows entries; blog.featured placed on the Review's Issues page; an undated index (dates off) checked in source |
| media | done | 8.2 | 6 (6.9, 7.5, 7.8, 8.0, 8.1, 8.2) | 1 (media.gallery: restyle to a picture-essay opener, then distinct) | distinct (gallery, carousel, map, embed, video, audio) | 23cdb60, a32c83d, b762b7a | Video and audio fixtures point at example.com media the capture host does not serve (accepted allowance); the library Download link and the player error state are checked in source |
| cta | done | 8.0 | 3 with batch 2 | 1 (cta.banner: restyle, default moved to the start-aligned notice, then distinct) | distinct (banner) | ab1620d, ee79c83 | Default action links to an email address so it renders without a site page |
| contact | done | 8.9 | 11 with batch 4 (5.0, 7.8, 8.0, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9) | 0 | distinct (details, form) | 4000019, 0d14d8e | Colophon list with a shared label track; blank contact methods are filtered on publish but the frozen outline cannot hide them in Edit (contract limitation); the script-required notice is hidden in captures (scripts on) and checked in source |
| site | done | 8.9 | 11 with batch 4 | 0 | distinct (search) | 4000019, 0d14d8e | Search results need page scripts; checked in source |
| shop | done | 8.7 | 21 in two halves (cards, grid, collections, filters, search: 6.6, 7.4, 7.8, 8.0, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, plus one void round from mismatched captures; details, gallery, price, purchase, options: 6.9, 7.2, 7.6, 7.8, 8.1, 8.2, 8.4, 8.5, 8.7) | 3 (product-card: two-track bookshop caption; product-gallery: captioned cover plate; purchase: one order row; then distinct) | distinct (all ten) | 08680b9, 4d2a795, a93b0b4, b25e84b, a49b4c0, 3b8533f, e91ff2b, 4d8058e | Runtime limits: control edge and gallery ratio hooks, sample artwork and collections fixed by the runtime, no option names or option-free products from fixtures; missing visitor-text keys for a product or collection label and for a malformed price; captures do not hydrate, so search results, price errors and caption updates were checked in source |
| layout | done | 8.9 | 11 with batch 4 | 0 | distinct (section, split) | 4000019, 0d14d8e | Split rule sits centred in the authored gutter; prose capped at min(reading, 47ch, 29rem) because ch measures the fallback face before the web font loads |
| block | done | 8.4 | 15 in two halves (callout, stat, feature, facts, testimonial, download: 7.4, 7.8, 8.1, 8.3, 8.4; audio, video, map, embed, table, signup: 6.2, 6.6, 7.0, 7.3, 7.6, 7.8, 8.0, 8.1, 8.3, 8.4) | 4 (facts: kicker rail; testimonial: signature rail; audio: listening sidebar; signup: one reading column; then distinct) | distinct (all twelve) | e37ea46, 9218433, b4dc224, 116c76c | Audio carries its own "Listen" translations (no visitor-text key); focus rings checked in source; example.com media not served in captures; long posterless video titles sit slightly off centre (CSS cannot shrink-wrap a wrapped title) |

### Theme review

2026-12-11, after round 6, at the bar of 8: 8.6 (diagnosis at 86467bc, max effort; two gates in source: shelf targets,
the current shelf by colour alone), 8.8 (confirming re-score at 6492998; two gates in source: the audio players' focus
on dark, fixed in ee572fe and checked in source). Every kit page at the bar in both looks.

```
theme broadsheet                 8.6 → 8.8   (the author chose each fix: D62)
├── kit review       home 9.3, about 9.0, issues 8.9, letters 9.0, search 8.8, subscribe 9.0 (late edition the same, home 9.2)
├── kit newsletter   home 9.0, about 8.9, questions 8.9, search 8.8, sponsor 8.9 (late edition the same)
├── kit institute    home 9.1, contact 8.9, data 9.2, people 8.9, search 8.8 (late edition within 0.1)
├── showcase         home 9.2, shop 9.2, contact 9.1, blog 9.1, content 8.9, features 8.8, proof 8.7, pricing 8.6,
│                    heroes 8.5, blocks 8.3, more 8.0; under the bar: media 7.8 (the carousel's first case has no
│                    pictures; the author left it)
├── foreign:foundation 8.5, thumbnails 7.6 (the Builder's Insert crop of the product card; blank source tiles)
└── blog.posts 9.0, blog.featured 9.2
```

Before round 6:

2026-12-09, after round 5, one outer pass at the bar of 8: 8.6 (diagnosis, max effort), 8.7 (re-score), 8.8 (final
re-score, one touch-target gate in source), 8.8 (regression re-score, final; one more touch-target gate in source,
fixed and checked in source). Every kit page at the bar in both looks.

```
theme broadsheet                 8.6 → 8.8   pass 1 of 2 (no second pass: at the bar, no finding of 0.3 left)
├── kit review       home 9.1, about 8.9, issues 8.9, letters 8.8, search 8.8, subscribe 8.9 (late edition the same)
├── kit newsletter   home 8.9, about 8.9, questions 8.8, search 8.8, sponsor 8.6 (late edition the same)
├── kit institute    home 8.8, contact 8.7, data 9.0, people 8.9, search 8.8 (late edition the same)
├── showcase         home 8.7, heroes 8.8, features 8.7, content 8.7, contact 8.7, blog 8.8, pricing 8.4, proof 8.2,
│                    media 8.0; under the bar: blocks 6.0 (the showcase tool places blocks bare; deferred, as before)
├── foreign:foundation 8.4, thumbnails 7.8 (product card's caption cropped by the Insert framing; blank source tiles)
└── blog.posts 8.9, blog.featured 9.0
```

Earlier, 2026-12-08 (before step 6 and round 5), one outer pass at the bar of 8: 7.5 (diagnosis), 8.0 (re-score), 8.3 (final re-score), 8.4 (re-score of
four regression fixes, final; nothing left, no gate failing).

```
theme broadsheet                 7.5 → 8.4   pass 1 of 2 (no second pass: at the bar, no finding of 0.3 left)
├── kit review       home 7.4 → 8.6, issues 7.2 → 8.5, about 8.3 → 8.5, letters 7.9 → 8.3, subscribe 8.0 → 8.6
│                    (late edition 8.3 to 8.5)
├── kit newsletter   home 7.6 → 8.7, about 8.2 → 8.5, questions 7.6 → 8.3, sponsor 7.7 → 8.5 (late edition 8.3 to 8.6)
├── kit institute    home 7.8 → 8.6, contact 8.0 → 8.3, data 8.5 → 8.7, people 8.1 → 8.4 (late edition 8.3 to 8.6)
├── showcase         home 8.3, heroes 8.2, features 8.3, content 8.2, contact 8.2, blog 8.2
│                    under the bar: blocks 6.0, media 7.3, proof 7.8, pricing 7.8 (see below)
├── foreign:foundation 8.0 → 8.2, thumbnails 6.3 → 7.4
└── children
    ├── blog.posts      7.3 → 8.5   at bar (child loop, 4 reviews)
    ├── blog.featured   6.9 → 8.4   at bar (same loop; 8.6 in its own final)
    ├── media.gallery   declined: empty plates are the settled Insert state (no sample pictures)
    └── media.carousel  declined: same decision
```

Under the bar, left for a person: showcase/blocks (the showcase tooling, scripts/showcase-state.ts, stacks bare blocks
at the page root; no kit places a block outside a section), showcase/media (empty plates, declined above), showcase/proof
(stockists and letters read as proof; framing them as fictional was refused as a house decision), showcase/pricing (the
shop sections are blank without a catalogue in captures, a runtime limitation), thumbnails (blank media and slot
tiles). Declined: Fieldnotes' header keeps Subscribe free to its sign-up (the form waits for a mailing service);
research data is not labelled illustrative (no visible sample labels); block.embed cannot group its Open link with
its title (runtime markup); block.facts keeps its ruled kicker rail (the theme's move). Theme files changed:
base.css.ts only (the join before a same-tone notice, and a pressed state for plain links).
