Collection layouts: the entry and archive layouts a site's collections start with.

# Solway's collection layouts and the fields they read

Kits name them on a collection: `entryLayout: '<id>'` and `archiveLayout: '<id>'`. Every field below is optional; a
layout hides whatever an entry leaves empty (each block has a `when`, each wrapper collapses). Field names are the
collection's own `fields` keys: a layout reads `field.<name>`.

An entry layout also hides a field the collection does not declare, but an **archive** layout does not: inside the
archive's loop the Builder drops a condition on a field the collection lacks, so the block shows with its label and no
value. A collection using `service-archive` or `person-archive` declares every field that archive's card reads (listed
below), even one it leaves empty.

The entry layouts open with the theme's `intro.page` in one of its layouts, its breadcrumb on, so a detail page leads back to its collection's index (Home / Treatments / Fillings).

| Layout id | Target | Use it for |
| --- | --- | --- |
| `service-entry` | entry | an area of support, service, treatment, class or programme |
| `service-entry-framed`, `service-entry-picture-first`, `service-entry-centered`, `service-entry-headline` | entry | the same page with another opening and its own way to set the practical facts: a raised hand and what is left to the patient, then a ruled record beside the words, a first visit and each one after drawn to their length, down the middle under one large sentence, or the week written as a set on a dark band (`service-entry` sets them along one line). Each ends on the collection's other entries |
| `service-archive` | archive | the index of those, rows on one long card |
| `service-list` | archive | the same card, words first: large titles and who each suits, for services that share their length and fee |
| `service-cards`, `service-centered`, `service-rows` | archive | the same index as cards two across, centred cards, or wide rows with a slanted picture |
| `person-entry` | entry | a practitioner, instructor, stylist or trainer |
| `person-entry-picture-first`, `person-entry-framed`, `person-entry-centered` | entry | the same page with the portrait leading, framed by the opening ground, or round and centred |
| `person-archive` | archive | the index of people, as cards |
| `person-roster`, `person-roster-everyday`, `person-centered`, `person-portraits` | archive | the same index as a directory, a directory under three drawings of everyday things, round portraits, or tall portraits |
| `article` | entry | a blog or news post (`kind: 'editorial'`); it is the theme's default entry layout |
| `journal` | archive | A dated reading list for an editorial collection. A missing picture leaves the words at reading width. |

## Built-in entry fields they read

`title`, `excerpt` (the one-line summary: use `excerpt`, there is no `summary` field), `featuredImage`, `body`
(rich text: the longer explanation or biography), `categories`, and for `article` and `journal` also `publishedAt`, `author`.
`article` also reads `readingTime`, `tags.links`, `prevEntry`, `nextEntry`, `entryNavLabel`.

Each layout shows only fields its collections have, so a new site starts with nothing to put right. `service-entry`
leaves out Level, With and the fees link; `service-entry-framed` and `service-entry-picture-first` leave out Level;
`service-entry-picture-first` shows its visits from the six visit fields rather than How long, Format and Fee;
`service-entry-headline` leaves out With; `service-entry-centered` shows every field, and Reassurance. Of the person layouts only
`person-entry` shows Languages and Where they work. A kit whose collection adds one of these fields takes a layout that
shows it, or adds it to the layout's look (`without`, `full`).

## Custom fields: service layouts (`service-entry`, `service-archive`)

| Field | Type | Shown as |
| --- | --- | --- |
| `field.duration` | string | "How long": "50 minutes" |
| `field.firstMinutes`, `field.firstFee`, `field.firstNote` | string | the first visit, drawn to its length: "45", "£65", "In the clinic, with Helen Marsh." (`service-entry-picture-first`) |
| `field.nextMinutes`, `field.nextFee`, `field.nextNote` | string | each visit after it, beside the first |
| `field.sets`, `field.setLength`, `field.setWords` | string | the week as a set: "2 or 3" × "60 min", "A week, for twelve weeks" (`service-entry-headline`; without them, How long stands in their place) |
| `field.choice` | string | the line under the raised hand: "Your dentist explains the materials, and you decide together." (`service-entry-framed`) |
| `field.reassurance` | string | one large sentence before the facts: "There is no need to join in with everything." (`service-entry-centered`) |
| `field.format` | string | "Format": "In person or online" |
| `field.location` | string | "Where" |
| `field.level` | string | "Level" (classes, programmes): "All levels" |
| `field.suits` | string | "Who it suits" |
| `field.practitioner` | reference to the people collection (several allowed) | "With": the names, linked to their pages |
| `field.fee` | string | "Fee": owner-supplied text such as "From 65 per session" (never seeded as a claim) |
| `field.feeNote` | string | the qualifier beside the fee: "Paid at the end of the session" |
| `field.feeLink` / `field.feeLinkLabel` | link / string | a text link under the fee to where the fees are listed ("See the fees list"); shown only with its words |
| `field.bookingLink` | link | the one next step. Absent: a link to the kit's Contact page |
| `field.bookingLabel` | string | its words (only shown with `bookingLink`): "Book this class", "Request an appointment" |

Every service index shows `featuredImage`, `title` (the row's one link), `excerpt`, `field.suits`, `field.duration`,
`field.format` and `field.fee`: declare all four of those fields.

## Custom fields: person layouts (`person-entry`, `person-archive`)

| Field | Type | Shown as |
| --- | --- | --- |
| `field.role` | string | the line under the name: "Physiotherapist" |
| `field.credentials` | string | "Qualifications": owner-supplied, absent by default |
| `field.specialisms` | string | "Areas of focus" |
| `field.days` | string | "Days": "Monday to Thursday" |
| `field.languages` | string | "Languages" |
| `field.location` | string | "Where they work" |
| `field.bookingLink` / `field.bookingLabel` | link / string | the one next step. Absent: a link to the kit's Contact page |

`featuredImage` is the 4:5 portrait. `body` is the biography. Every people index shows `featuredImage`, `title` (the
card's one link), `field.role`, `excerpt`, `field.specialisms` and `field.days`: declare all four of those fields. The person page also lists the services that name them
in `field.practitioner` only when the kit shows that with its own query; the layout itself does not query.

## Article

Blog posts use the built-in fields only: `title`, `categories`, `excerpt`, `publishedAt`, `author`, `readingTime`,
`featuredImage`, `body`, `tags.links`, `prevEntry`, `nextEntry`, `entryNavLabel`.
