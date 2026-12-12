# Foundation: design brief

Foundation is the theme every site can start from: a general theme for small service businesses, practices and
publications. It is MIT-0 and self-contained, and its development fixture adopts its components.

## Intent

- **Audience:** a small business owner, a design practice or a writer who wants a finished, warm, credible site from
  their own photographs and a few plain sentences.
- **Mood:** calm, sunlit, well made. Interiors photographed in real daylight, set like framed prints.
- **Signature: the picture is its side of the page.** Where a page opens with words beside a picture, the picture runs
  from the header to the section's foot and out to the window's edge. Nothing frames it, and the halves are never equal.
- **Two views crossing.** Business lifts a second picture of the same room over the edge of the first: the finished
  kitchen and the card model it began as. It is the one overlap in the theme, belongs to that opening alone, and is
  gone when either picture is.
- **The surround.** The other looks may hold a section's main picture in a surround with nested corners: a botanical edge
  in Night, white card in Harbour, warm paper in Terracotta, concrete in Mono. Foundation's own look has none.
- **Second move: ledgers.** Facts are ruled lists on the section's own ground (steps, the post index, contact methods,
  questions), never rows of boxed cards.
- **Faces:** Fraunces at its display cut for headings and Inter for text. Harbour sets headings in Lora, Mono in Inter.
- **Ground:** ivory `#f8f3ea`, sand `#efe5d4`, deep sand `#dfc59d`, mineral green `#174f43`, dark bands `#10332b`.

## Tokens of its own

`color.mat`, `color.mat-soft` (on a soft section), `color.mat-strong`, `space.mat`, `space.hero`, `ratio.hero`, `radius.frame`, `radius.picture`, `border.mat` and `shadow.frame` draw the
surround and size an opening. `color.sheet-rule` and `space.sheet-margin` draw the notebook page: its ruled lines, its margin and how far its
picture tilts. Components read each with a fallback to a core token, so they render on any theme's site.

## The move in each family

- **Heroes:** split (words in four or five columns, the picture over the rest, out to the window; a sentence-long heading steps down a size),
  screenshot (title and words on one line over a picture as wide as the page), centred (type alone).
- **Features:** hairline columns with a small mark; photographs of one shape when the cards carry pictures; alternating
  rows with one picture in the surround, where the look has one, and one bare.
- **Content:** picture and words on the page's columns, steps as a numbered ledger, reviews in an accordion whose open
  step has a fine edge.
- **Media:** galleries of unequal cells, the wide pictures in the surround where the look has one.
- **Posts:** a large lead story beside a ruled index with small square pictures. When the list opens a page, the story is
  a notebook page (the date first, the title, the photograph pasted in a little askew, the words on the rules) and the
  others are a loose list of words under the page's title.
- **People:** large portraits from tablet up, a compact directory on a phone.
- **Contact:** one ruled list of methods beside the heading.
- **Invitations:** a panel in the brand colour, or the surround's colour from edge to edge with nothing boxed in (Business).
- **Forms:** one quiet line by the button says when a form cannot send yet.
- **Shell:** a quiet header with one outlined action, and a footer that says one thing only that business would:
  Business's is a turned-over piece of card, Studio's a lamp left low in the corner, Journal's a centred colophon.
  The open phone menu sets its links as headings.

## Kits

Three sites that no one should take for the same one.

| Kit | Look | Dominant colour | First screen | Type and edges | For |
|---|---|---|---|---|---|
| Business (default) | Foundation's own | Ivory, sand and deep green | The card model as wide as the window, with the headline on one line under it | Fraunces 530, pill buttons, square openings | A homeowner choosing a studio |
| Studio | `dusk` | Dusk blue and lamplight | Title over one panoramic room at dusk | Larger, lighter Fraunces, fine lamplight edge, tight corners | A client judging the work |
| Journal | `harbour` | Pale blue and navy | Navy bar, a ruled notebook page with a tilted photograph, a loose list of notes beside it | Lora, italic dates, squared buttons | A reader |

Each kit carries its opening through its own pages:

- **Business, try it small first:** the Home opens on the card model as wide as the window, standing in the kitchen it
  became, then follows one corner of it: in the way, cut round with scissors, and built at full size. Its prices are a
  large ruled list. About is the table: where it began, what it taught them, and the three at work round the model. Contact turns
  the opening to sand with the shopfront, the hours and the phone number first, then what to bring and the first questions.
- **Studio, a dark stage and the hour:** Home opens on one corner twice, at breakfast and after dark, edge to edge, then
  asks three large questions about the visitor's own day. Work is one house through a day, and the page goes dark as it
  does: pale at seven, black under the last lamp, each picture narrower than the one before. Process is one
  room at four hours with a stage under each, then the plan unrolled on that room's floor for the visitor to draw on, then
  the last evening as one passage of things to try in the dark.
  About is a statement on full mint, then the practice at its table. Contact is the site's question with the phone and
  email under it and the lit door, beside the form.
- **Journal, a notebook kept in public:** Home is the notebook lying open: the newest note's drawing and its first thought crossed
  out on one page, what came of it on the other, and earlier notes along the foot; then the table it was written at, with
  each thing on it named in the margin. About is a letter beside its writers, Contact a letter to write beside the
  addresses. The journal's index is ruled rows of date, words and picture, each row one link, and an article opens as the
  lead story does. Its footer gives the editors' addresses.

The page layouts are drawn for any site, and stand on type and colour, since they arrive with no photographs. Home has a
front page in columns, a visitor's own troubles to choose from, and an order sheet with a tear-off stub. Landing keeps
its price and button beside the reader. Services runs its prices down the side, Pricing hangs its packages longer the
more is in them, Team gives each person a band of colour, About turns on an ampersand or is a letter to the reader,
Contact is one large sentence, an address at the size of a poster or a letter to write, and Portfolio's covers take
their shapes from the rooms.

The patterns have the same hand: a sunrise over the words, services that dovetail into the invitation under them, stages
on a folded sheet, packages one inside another, a speaker by the door, bookends, a letter slot, and a closing line whose
full stop is the button. Search fills its box with one ink and marks each word it finds in the same. The plain index
hangs its titles from the page's edge.

`night` (botanical green-black and mint), `terracotta` (plaster pink and fired clay) and `mono` (white, ink, concrete, Inter, square black lines) are offered as further
looks and are no kit's default.

## Pictures

Original photographs in the public domain (`media/NOTICE.md`). Each kit leads with one nobody else leads with: the card
model, the breakfast corner at two hours, the cobalt chair. The inner pages have their own: the shopfront for
Business, the card corner before and after, the finished green kitchen and the team round the model; the midday bench,
the round table, the window seat at four hours, the breakfast corner by day and by night, the plan on the floor and the
lamp left on for Studio; the desk for Journal. Business and Studio share no
picture, and a picture does not repeat within a page.

## Rules

- No invented testimonials, ratings, client names or counts in a kit.
- A page opens once: where the first section has a good heading, it is the page's title, with no introduction above it.
- Captions say something about the room, its light or its use, not only its name.
- A surround is for the main picture of a section. If everything has one, nothing does.
- A site with its pictures taken out still looks finished. The editor keeps an empty frame to fill; the site leaves it
  out, and the words take its place: an opening fills with the surround's colour, a gallery becomes a ruled list of what
  its captions say, a row beside a picture becomes a ruled entry.
- Example words are a real business's, never instructions to the author, except where only the author can have them (a
  client's own words, a client's name).
