Collection layouts: the entry and archive layouts a site's collections start with.

# Solway's collection layouts and the fields they read

Kits name them on a collection: `entryLayout: '<id>'` and `archiveLayout: '<id>'`. Every field below is optional; a
layout hides whatever an entry leaves empty (each block has a `when`, each wrapper collapses), so a kit declares only
the fields it fills. Field names are the collection's own `fields` keys: a layout reads `field.<name>`.

| Layout id | Target | Use it for |
| --- | --- | --- |
| `service-entry` | entry | an area of support, service, treatment, class or programme |
| `service-archive` | archive | the index of those |
| `person-entry` | entry | a practitioner, instructor, stylist or trainer |
| `person-archive` | archive | the index of people |
| `article` | entry | a blog or news post (`kind: 'editorial'`); it is the theme's default entry layout |

## Built-in entry fields they read

`title`, `excerpt` (the one-line summary: use `excerpt`, there is no `summary` field), `featuredImage`, `body`
(rich text: the longer explanation or biography), `categories`, and for `article` also `publishedAt`, `author`,
`readingTime`, `tags.links`, `prevEntry`, `nextEntry`, `entryNavLabel`.

## Custom fields: service layouts (`service-entry`, `service-archive`)

| Field | Type | Shown as |
| --- | --- | --- |
| `field.duration` | string | "How long": "50 minutes" |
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

The archive card shows `title`, `excerpt`, `featuredImage`, `field.duration`, `field.format`, `field.fee` and the
entry's own link.

## Custom fields: person layouts (`person-entry`, `person-archive`)

| Field | Type | Shown as |
| --- | --- | --- |
| `field.role` | string | the line under the name: "Physiotherapist" |
| `field.credentials` | string | "Qualifications": owner-supplied, absent by default |
| `field.specialisms` | string | "Areas of focus" |
| `field.languages` | string | "Languages" |
| `field.location` | string | "Where they work" |
| `field.bookingLink` / `field.bookingLabel` | link / string | the one next step. Absent: a link to the kit's Contact page |

`featuredImage` is the 4:5 portrait. `body` is the biography. The person page also lists the services that name them
in `field.practitioner` only when the kit shows that with its own query; the layout itself does not query.

## Article

Blog posts use the built-in fields only: `title`, `categories`, `excerpt`, `publishedAt`, `author`, `readingTime`,
`featuredImage`, `body`, `tags.links`, `prevEntry`, `nextEntry`.
