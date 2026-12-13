# Authoring a theme's content

A theme is more than its components. Beside them it ships **content**: page layouts, patterns, site kits, style
variations, collection layouts and the sample pictures they show. The Builder offers all of it in the editor:
Add page offers the layouts, Insert the patterns, New project the kits, Site styles the variations, and a new blog
starts on the entry layout. This file covers how to write it. `docs/SVELTE.md` covers the components themselves.

Foundation's content is the worked example: `themes/foundation/{layouts,patterns,kits,variations,collections,media}/`,
gathered in `themes/foundation/content.ts` and spread into its `createPack` meta in `pack.ts`.

## The pieces

| Kind | Folder | Builder type | Made with | Offered in |
| --- | --- | --- | --- | --- |
| Page layout | `layouts/` | `PageLayout` | `pageLayout(card, (b) => roots)` | Add page |
| Pattern | `patterns/` | `Pattern` | `pattern(card, (b) => roots)` | Insert, beside the components |
| Site kit | `kits/` | `SiteKit` | `siteKit(kit, { header, footer })` with `kitPage(...)` | New project, Redesign |
| Style variation | `variations/` | `StyleVariation` | `styleVariation({ ..., tokens })` | Site styles |
| Collection layout | `collections/` | `CollectionLayout` | `collectionLayout(card, (b) => roots)` | a collection's entries or index |
| Sample picture | `media/` | `PackMediaSource` | a plain record | wherever content shows it |

The builders come from `@catalogue/content-dsl`, the types from `@catalogue/content`. Every card has an `id`
(lowercase letters, digits and hyphens), a `name`, a `description` and `tags`, which the editor and its assistant
search. A page layout also has a `category` from `PAGE_LAYOUT_CATEGORIES` (home, about, services, contact, pricing,
faq, portfolio, team, landing, legal, blog, other); a pattern's `category` is one of the theme's component categories
(hero, content, conversion, social-proof, media, layout, ...), so it sits beside those components in Insert.

### Descriptions and tags for the theme finder

The Welcome screen's AI design finder searches themes and site kits by substring across **theme name, theme
description, theme tags, kit name, kit description, kit tags, `siteTypes`, page titles, font names, and style variation
names and descriptions**. Write these fields as factual, discriminating copy—not generic marketing:

- **Theme `description` (`pack.ts`)**: 1–2 sentences naming the visual character, typography/surface feel, and the
  kinds of sites it fits best. Avoid empty filler like *"modern, clean, responsive, versatile, great for any website"*.
- **Theme `tags` (`pack.ts`, once Builder's `tags` field lands)**: 4–8 lowercase aesthetic and structural tags that
  describe the whole theme (e.g. `editorial`, `serif`, `minimal`, `warm`, `storefront`, `dark`, `high-contrast`,
  `directory`, `magazine`).
- **Site kit `description` (`kits/*.ts`)**: 1–2 sentences stating who the kit is for, what pages/sections it leads
  with, and any built-in capabilities (blog/journal, menu, pricing, booking, shop/storefront, portfolio grid).
- **Site kit `tags` (`kits/*.ts`)**: 5–10 specific, lowercase niche and use-case tags people actually ask for (e.g.
  `bakery`, `cafe`, `restaurant`, `menu`, `wedding`, `photographer`, `architect`, `plumber`, `trades`, `saas`,
  `newsletter`, `podcast`, `nonprofit`, `shopify`, `storefront`). Keep tags concrete—no keyword stuffing.
- **Style variation `description` (`variations/*.ts`)**: Always write a concrete 1-sentence description naming the
  background polarity (`light` or `dark`), palette mood (e.g. warm cream, cool slate, monochrome, burnt-orange), and
  any font change (e.g. serif vs. sans-serif headings). The design finder reads and searches this directly.

The theme's `defaults` name the kit New project selects first (`siteKit`) and the layout a new blog's entries start
on (`entryLayout`). `switchFamily` names the family of themes a project can switch between in place; themes outside
it are a Redesign.

## Placing components

Inside a layout, pattern or kit page, `b.place(componentId, props, options)` places one of the theme's components and
returns its node ID; the function returns the root IDs in order.

```ts
pageLayout({ id: 'services', name: 'Services', description: '…', category: 'services', tags: ['services'] }, (b) => [
  b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '' }),
  b.place('features.grid'),
  b.place('content.text', {}, { variant: { tone: 'muted' } })
]);
```

- **Props are sparse.** Give only what differs from the component's own defaults. The sample copy stays the
  component's, so it improves in one place. Every prop given must exist in the component's manifest, and list
  items get new IDs when placed.
- **Variants** go by axis: `{ variant: { tone: 'muted', layout: 'media-end' } }`.
- **Buttons need somewhere to go.** A component starts with no label on a button it cannot link (only the site knows
  where "Book a consultation" goes), so content gives the label and its natural page together:
  `{ secondaryLabel: 'See our packages', secondaryLink: pageLink('pricing') }`. A site without that page gets neither.
  On a page of its own, point it at a section on the page (`{ type: 'anchor', target: 'plans' }` with
  `{ anchor: 'plans' }` on that section). A list's items are given whole: `defaultItems()` in
  `themes/foundation/defaults.ts` restates a component's own items with only some of their fields changed.
- **Slots** take the node IDs of other placements:
  `b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })`.
- Elements (`b.el`, `b.text`, `b.image`, `b.link`, `b.rich`) are for collection layouts, which bind to the entry
  (`{ $entry: 'title' }`). Pages and patterns are made of components.
- The shell components (`shell.header`, `shell.footer`) are placed only in a kit's `header` and `footer`.

## Placeholders

Content names things a project has not got yet, and the Builder fills them in when it places the content:

| Write | Becomes |
| --- | --- |
| `{siteName}` | the site's name |
| `{pageTitle}` | the new page's title (layouts) |
| `pageLink('contact')` | a link to the kit's page with that key; outside a kit, the project's page at `/contact/` (`home`: Home) |
| `collectionLink('journal')` | a link to the kit's collection with that key |
| `sampleImage('hero')` | the theme's sample picture, with its alternative text |
| `sampleRef('hero')` / `'@media:hero'` | the picture's asset ID, for a field that takes one (an entry's featured image) |
| `'@collection:journal'` | the collection's ID, for a field that takes one (a Posts section's source) |

A link to a page the project does not have becomes no link, and the label paired with it is cleared
(`actionLink` → `actionLabel`, `link` → `label`/`linkLabel`), so a button never goes nowhere. `{year}` in a footer's
copyright is the component's own and stays as written.

## Site kits

A kit is a whole starting website: its pages (each a `kitPage` with a `key`, `title`, `route` and either a `layout`
ID or its own sections), its site description, the shared header and footer, and optionally collections with entries
and a style variation.

```ts
siteKit(
  { id: 'studio', name: 'Studio', description: '…', tags: [...], sampleSiteName: 'Hollis & Wren',
    siteDescription: '{siteName} is a design studio.',
    pages: [kitPage({ key: 'home', title: 'Home', route: '/', layout: 'home-studio' }), ...] },
  { header: (b) => [b.place('shell.header', { siteName: '{siteName}' })], footer: (b) => [...] }
);
```

- `sampleSiteName` is the kit's invented business, drawn wherever the kit uses `{siteName}` in its covers, full-length
  captures and this repository's own captures. Every kit has one of its own, no two the same across the themes
  (`tests/sample-names.test.ts`), matching any name its copy and email addresses already use. It never reaches a site made
  from the kit, which takes the name its author types.
- The header's and footer's `links` are left out: the Builder fills them with the kit's pages, then the collections
  marked `inMenu`, in order.
- Routes must be valid site routes (`/`, `/about/`); the first page with route `/` is Home.
- A collection's `settings` and `entries` are read through the `collection.create` and `entry.create` operations:
  unknown fields are dropped and an invalid one fails, naming the field. New entries are drafts: set `draft: false`
  on sample entries. Without a `publishedAt` an entry is dated the day the project is made. An entry or setting may
  name only collections declared before it, or its own.
- A kit that shows sample pictures makes a library record for each one it uses; the editor imports the files when
  the project is created. Without sample pictures, those fields are left empty.

Foundation's Business kit is its default (`siteKit` in its `content.ts`). Change its copy only on purpose.

## Style variations

A variation gives other values for some of the theme's own tokens (any token the theme defines; nothing else). What
it leaves out keeps the theme's value. Every pair in the theme's `contrast.ts` must still read under it:
`tests/content.test.ts` checks each variation against them. A font token takes the stack of a font the theme ships
(`fonts.ts`), written exactly as that font's `stack`, so the published site has its files.

## Sample pictures

Pictures live in `media/` with an `index.ts` listing each one: `id`, `src` (the file's absolute path, from
`import.meta.url`), `name`, `alt` and `license`. Every theme's pictures are original, fictional and AI-generated, and
dedicated to the public domain: `license` is always `CC0-1.0`. The Builder refuses any other licence in a first-party
theme (a release SiteOrigin signs, as it signs every published theme, or one committed to the Builder), so one
public-domain notice (Foundation's `media/NOTICE.md`) covers them all. No picture of a real person or a real place, or of a real client's work presented as such. The build makes each one `media/<id>.webp`, at most 2400 pixels a side.

Fixtures (`components/<id>/fixtures.json`) show the same pictures as `"@media:<id>"`.

## No fabricated proof

Content ships into real websites. Testimonials, logos, figures and names in it are the components' clearly sample
defaults, or fictional people in a fictional business (the Business kit's studio). Never a real company's logo, a
real person's quote, an award or a statistic stated as fact.

## Checking it

Content is checked in two places. The Builder's pack loader refuses a pack whose content places a component, or uses
a page layout or sample picture, that the pack does not have; a kit that links to a page or collection it does not
make; and a picture whose licence does not allow publishing. Placing the content refuses a prop or variant the
component's manifest does not have.

`npm test` does both: it builds every theme into a release, loads it with the Builder's own loader, registers it, and
then uses every layout, pattern, variation and kit through the Builder's operations, generating each result
(`tests/content.test.ts`, each theme on its own content, with the checks in `tests/helpers/theme-checks.ts`; a theme
with no content yet has nothing to fail). Whatever it makes must keep no placeholder, link to no missing page or section, and leave no
button with a label and nowhere to go. To see a kit, `npm run capture -- --starter <kit>` photographs its pages (its
sections only, not a collection's entries); add `--shell` for the shared header and footer around each page, and
`--variation <id>` for one of the theme's style variations. `npm run showcase` builds the component showcase.
