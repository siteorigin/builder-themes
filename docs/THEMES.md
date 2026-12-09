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
