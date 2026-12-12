# Foundation: design brief

Foundation is the theme every site can start from: a general theme for small service businesses, practices and
publications. It is MIT-0 and self-contained, and its development fixture adopts its components.

## Intent

- **Audience:** a small business owner, a design practice or a writer who wants a finished, warm, credible site from
  their own photographs and a few plain sentences.
- **Mood:** calm, sunlit, well made. Interiors photographed in real daylight, set like framed prints.
- **Signature: the mat.** The most important picture of a page sits in a wide coloured surround with nested corners, as
  a print sits in its mount. The same surround holds the lead story, the tabs' pictures, the wide pictures of a gallery
  and the closing invitation. Each look gives it another material: honey sand, a botanical edge, white card, a black line.
- **Second move: ledgers.** Facts are ruled lists on the section's own ground (steps, the post index, contact methods,
  questions), never rows of boxed cards.
- **Faces:** Fraunces at its display cut for headings and Inter for text. Harbour sets headings in Lora, Mono in Inter.
- **Ground:** ivory `#f8f3ea`, sand `#efe5d4`, mat `#dfc59d`, mineral green `#174f43`, dark bands `#10332b`.

## Tokens of its own

`color.mat`, `color.mat-strong`, `space.mat`, `radius.frame`, `radius.picture`, `border.mat` and `shadow.frame` draw the
mat. Components read each with a fallback to a core token, so they render on any theme's site.

## The move in each family

- **Heroes:** split (words in five columns, a matted picture in seven; a sentence-long heading steps down a size),
  screenshot (title and words on one line over a picture as wide as the page), centred (type alone).
- **Features:** hairline columns with a small mark; photographs of one shape when the cards carry pictures; alternating
  rows with one matted and one bare picture.
- **Content:** picture and words on the page's columns, steps as a numbered ledger, reviews in an accordion whose open
  step has a fine edge.
- **Media:** galleries of unequal cells, the wide pictures matted.
- **Posts:** the lead story matted with a large title beside a ruled index with small square pictures. When the list
  opens a page, the story starts at the top and the page's title heads the index.
- **People:** large portraits from tablet up, a compact directory on a phone.
- **Contact:** one ruled list of methods beside the heading.
- **Invitations:** a matted panel in the brand colour, used once on a site's Home; quieter tones elsewhere in a dark look.
- **Shell:** a quiet header with one outlined action, and a footer that sets the name large, as a colophon.

## Kits

Three sites that no one should take for the same one.

| Kit | Look | Dominant colour | First screen | Type and edges | For |
|---|---|---|---|---|---|
| Business (default) | Foundation's own | Ivory and honey sand | Words left, green kitchen in a thick mat right | Fraunces 530, pill buttons, large round frame | A homeowner choosing a studio |
| Studio | `night` | Botanical green-black | Title over one panoramic room at dusk | Larger, lighter Fraunces, fine mint edge, tight corners | A client judging the work |
| Journal | `harbour` | Pale blue and navy | Navy bar, lead story on white, index of notes beside it | Lora, squared buttons, dense | A reader |

- **Business:** Home (services, selected rooms, how it runs, materials, invitation), About, Contact with questions.
- **Studio:** Home (rooms by the hour), Work (two projects in full, four more), Process (what the client reviews),
  About (how the practice works, no portraits), Contact (the first visit, a form).
- **Journal:** Home, About (why and who writes), Contact (letters and corrections), and the Journal collection.

`terracotta` (plaster pink and fired clay) and `mono` (white, ink, Inter, square black lines) are offered as further
looks and are no kit's default.

## Pictures

Original photographs in the public domain (`media/NOTICE.md`). Each kit leads with one nobody else leads with: the green
kitchen, the table under its lamp, the cobalt chair. A picture does not repeat within a page.

## Rules

- No invented testimonials, ratings, client names or counts in a kit.
- A page opens once: where the first section has a good heading, it is the page's title, with no introduction above it.
- Captions say something about the room, its light or its use, not only its name.
- The mat is for the main picture of a section. If everything is matted, nothing is.
