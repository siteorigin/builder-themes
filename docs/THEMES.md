# The themes, side by side

A short ledger of every theme in this repository: who it is for, how it feels, its faces, how it builds a surface, and
the structural move it makes in each component family. A new theme is checked against it before its brief is
approved, so no two themes are the same theme in different colours (`/new-theme`, `.claude/skills/new-theme/`), and the
skill updates it twice: the brief's intent when the author approves the brief, and what was actually built when the
theme is handed over.

Keep each entry short: it is read whole, by a person and by Codex, every time a theme is planned. The detail belongs
in the theme's own `BRIEF.md` and its components.

The development fixture, `foundation-alt`, is not listed: it is Foundation's components with other tokens, kept only
so theme switching stays tested.

## Foundation (`foundation`)

Published, MIT-0, and one of the two releases committed to the Builder for its tests. The first theme; its tokens and classes are the theme contract (`shared/core-contract.ts`).

- **Audience:** service businesses, studios and personal sites; its kits are a small interior design studio
  (Business, Studio) and a blog-led Journal.
- **Mood:** calm and restrained. Precision structure (hairlines, one featured elevation, 6 to 22 px radii) under
  Editorial headings (a soft serif display, tight tracking, generous vertical space). No translucent surfaces: even
  the sticky header is opaque.
- **Fonts:** Fraunces for display, headings and figures; Inter for body, labels and buttons.
- **Colour:** warm paper (`#fbfaf7`) and near-black ink, a deep green brand, an amber accent used sparingly, a
  green-black dark ground.
- **Surface model:** space first, then one-pixel hairlines; white cards on paper only where content is a card; a soft
  layered shadow on the one featured surface; pill buttons; tones default, soft, dark and brand alternated down a page.
- **Motion:** sections lift in at the presets' standard pace.
- **Moves by family:**
  - `hero`: an editorial split, the heading beside a large picture (`hero.split`); a type-only introduction
    (`hero.centered`); a product shot in hairline window chrome under the copy (`hero.screenshot`).
  - `intro`: a compact title and description with a breadcrumb.
  - `features` and `content`: an asymmetric bento with a picture in the large cell; cards with links pinned to their
    feet; rows alternating picture sides; a framed picture beside copy; steps joined by one hairline.
  - `tabs`: a framed picture held in the tab panel at a fixed ratio.
  - `stats`: oversized display-face numerals with small muted labels below.
  - `testimonials`, `team`, `logos`: quotes set large, one spanning two columns; one portrait ratio with names flush
    below; monochrome marks at one optical size, or a slow ticker.
  - `pricing`: plans on shared rows (subgrid) with the recommended one lifted; a segmented billing switch; a menu with
    prices on one end edge.
  - `faq` and `data`: a heading in a start rail beside a dense hairline list; tables whose cells keep their headers.
  - `cta`: an inset panel on the brand colour (or soft, or dark), centred or start-aligned, with a primary action
    and an optional second.
  - `contact`: a hairline list of methods; a one-column form with labels above.
  - `blog`, `media`: the newest entry shown large; galleries and carousels on one ratio; players in a widescreen frame.
  - `site`: a search box whose results are links, each with a passage from its page.
  - `layout`: plain sections and two-area splits in set proportions, optionally parted by a hairline.
  - `shell`: a quiet bar with one primary action and compact dropdowns; a footer whose columns hang from one strong
    rule over a small-print row.
  - `block`: compact cards and lists for columns and slots, on the same hairlines.
  - `shop`: product cards on one picture ratio, details in a gallery-beside-options split.

## Broadsheet (`broadsheet`)

Published, MIT-0. Brief and the author's decisions: `themes/broadsheet/BRIEF.md`, `themes/broadsheet/REVIEW.md`.

- **Audience:** sites whose product is writing: an essay quarterly, a one-writer weekly newsletter, a small research
  group; its kits are The Lantern Review (the default), Fieldnotes and Harbour Policy Lab.
- **Mood:** edited and upright, ink on paper. Editorial pushed further than Foundation: headlines lead every section,
  bylines and datelines held close under them, almost no containers, flat (one faint shadow, on the desktop dropdown).
- **Fonts:** Newsreader (optical sizes) for headlines and text; Libre Franklin in tracked capitals for every label.
- **Colour:** cool off-white paper, cool ink, one masthead red for kickers, the current section and one mark at a time
  (a label that repeats is grey); an ink dark ground for the footer and the Late edition variation.
- **Surface model:** space first, then vertical column rules in the gutter between columns of text, a little nearer
  the text before them; horizontal hairlines only under the masthead navigation, in tables and between the rows of
  lists that open; no cards, no heavy rules; square buttons; pictures whole on a mat with a caption line under it; no
  motion. A few drawn sample pictures ship: the Review's shop and its issue covers.
- **Moves by family:**
  - `shell`: a two-tier masthead with the nameplate on its own line and the current section underlined in red; a dark
    colophon footer as reference matter on the grid, its columns headed, ending on a small-print row.
  - `hero`: a centred statement; a lead headline with standfirst and byline; a lead story in equal columns with a
    square picture; a centred title over the shot as a captioned plate.
  - `intro`: a section front: kicker, title, italic standfirst.
  - `features` and `content`: numbered text columns parted by rules; a labelled lead story beside its picture over two
    columns of briefs; dispatches with a grey department and a headline beside their text; an article on the reading
    measure with a drop cap, its heading centred over it; steps in ruled columns under small grey numbers; steps that
    open, parted by hairlines, beside a large picture; a picture beside a heading and checked points.
  - `tabs`, `stats`, `testimonials`, `team`: centred section tabs marked by the masthead's red line; large serif
    figures in ruled columns; letters to the editor in ruled columns or one column; a staff box.
  - `pricing`, `data`, `faq`: plans in ruled columns of one width (or square frames), red capitals on the recommended
    one; a comparison table under a full-ink line; a rate list with its prices on one edge; plain tables; questions
    parted by hairlines with no mark before them.
  - `blog`, `media`: Home as a magazine's front page (the lead essay beside the editor's note, the essays, the current
    issue's cover beside its contents); a blog page as one grid, newest first, the department over each headline and
    the writer under its standfirst; an index of rows with a dateline column; galleries and carousels showing every
    picture whole on its mat; players that load only on a click.
  - `cta`, `contact`, `site`, `layout`, `block`: a ruleless notice split headline-and-action; a contact page of desks
    over a form on a softer ground; search results as an index; splits with a title rail; sidebars without boxes.
  - `shop`: a bookshop read top to bottom on one edge: the heading, the shelves as a row of capitals (the current one
    red and underlined), then the covers at 4:5; product details opening with the book's facts.
