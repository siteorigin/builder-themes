# The featured order

`featured.json` is the catalogue's choice of the designs Studio leads with (#305). Each first place shows a different
thing an owner can do with a site, from a different theme, so the first few cards say how wide the catalogue is
rather than offering three kits of one theme.

| # | Design | What it shows |
| --- | --- | --- |
| 1 | Purlin, Westside Workshop | A local service: a garage taking bookings, with hours and prices up front |
| 2 | Rondo, Form & Signal | Creative work: a branding studio's case studies |
| 3 | Cruet, Juniper Table | Food: a restaurant's menu, hours and table requests |
| 4 | Barrow, Form & Grain | Products: a furniture shop at catalogue scale |
| 5 | Foundation, Millbrook Interiors | Foundation's own business site, the free MIT-0 starting point |
| 6 | Octavo, Field Notes Quarterly | A publication: issues, sections and a subscription |
| 7 | Pavilion, Clear Path Learning | Teaching: a tutor's programmes and lessons |
| 8 | Tenure, Ashby Estates & Trusts | Professional services: a wills and estates practice |

## Why this order

Studio's first run shows as many featured designs as its grid has room for, in this order, before choosing the rest
for range (`acrossThemes`): one row of two to four on a short window, two rows of two, three or four on most screens
(four, six or eight cards), and three rows of four on a large monitor, where the last four come from themes not
featured. Each card is labelled with the first of its kinds of site no card before it has said, else its first.

- **The first three** (one row on a short window) are three themes and three kinds of site (business, portfolio,
  hospitality, as Welcome labels them), and three looks: a bold red trade site, a pale studio with one strong colour, a warm editorial menu.
- **The fourth** adds a shop, so no row of up to four labels two cards alike, and fills a two-by-two grid.
- **Millbrook Interiors stays in the first six**, so every common first run still shows Foundation's own site, but no
  longer as three Foundation kits in a row.
- **Six to eight** add a publication, teaching and a professional practice, each of a different colour from its
  neighbours in both a three- and a four-column grid.

Compared at card size from the live catalogue's covers, desktop and phone: the trade, studio and restaurant covers
read at a glance on both, where Foundation's Studio and Journal kits are quieter and look alike beside Millbrook.

## How Studio uses it

- **Browsing** (Hot, the gallery's default): these eight first, then every other design by its theme's rating, lifted
  for a few weeks after launch. A theme's other kits come with its place, not with its featured kit's.
- **Top picks** orders by rating alone and doesn't lead with this list. **A search** in Hot or Top picks orders by how
  well a design matches, then by that order without this list; Newest and Name keep their own order and use this list
  only to settle ties, searching or not.
- A publish stops on a design no listed release offers; a renewal leaves it out and says so. Ratings, launch dates
  (`editorial.json`) and each theme's default kit are separate, and this file changes none of them.

`tests/catalogue.test.ts` builds an index from this file with test releases of every published theme, and checks the
gallery's Hot order and each first-run grid against it with Studio's own code.
