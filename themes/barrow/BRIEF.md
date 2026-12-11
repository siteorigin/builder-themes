# Barrow: design brief

Gates A1 (brief), A2 (foundations) and B (showcase and kits) are **approved by supplied specification**.

## Intent

Barrow is the theme for a connected Shopify storefront. Its signature is merchandise-first browsing: the pictures, the
price, the options, availability and the purchase action come before the brand story, and the practical facts
(dimensions, ingredients, origin, care, delivery) sit beside the buy button. It is calm and neutral on purpose so that
any product, in any industry, looks like itself.

- **Audience:** small shops selling fashion and accessories, homeware, beauty and skin care, and coffee and packaged
  goods, through a connected Shopify store.
- **Mood:** clean, practical, current. A neutral canvas, brand green `#1c4c43`, one sans family.
- **Materials:** Inter only (weights 400, 500, 600), tabular figures for prices, flat surfaces, 4 to 8 px radii, soft
  shadows only on overlays.
- **The move in each family:**
  - Heroes: one edge-to-edge picture beside the copy, picture first on phones, one route into the shop. No carousel.
  - Product grids: 2 columns on phones, 3 from 768, 4 from 1100; uniform 4:5 pictures, name and price, stretched
    title link, text badges.
  - Product page: gallery with a visible thumbnail strip beside a sticky buy column; exposed option buttons; facts
    block in the details slot; accordions for delivery, returns and care.
  - Filters: hairline-separated groups with counts, in a sidebar from 768.
- **Differentiation from Foundation:** Foundation is a warm, serif, editorial theme. Barrow is sans-only, flat, cool-neutral,
  and leads with merchandise. Overlap check against Gallery (images lead to product decisions with visible price and
  options, not quiet captions), Launch (no software hero or plan rhythm), Haven (beauty is a goods store with
  ingredient lists, not appointments), Table (coffee centres on products and the cart, not menus or hours) and Vista
  (room imagery supports a purchase, no property listing).

## Kits

| Kit | Variation | Pages |
|---|---|---|
| Alder Thread (fashion) | neutral | Home, Shop, 3 collections, product, About, Size and care, Delivery and returns, Search, Contact |
| Form & Grain (homeware) | warm-goods | Home, Shop, 3 collections, 2 products (wide and tall, one unavailable), Rooms, Materials and care, About, Delivery, Search, Contact; Guides collection |
| Kindred Form (beauty) | neutral | Home, Shop, 3 collections, product, Routine, Ingredients, About, Delivery, Search, Contact; Guides collection |
| Ember Parcel Coffee (coffee) | warm-goods | Home, Shop, 3 collections, product, Brewing, About, Delivery, Search, Contact; Brew guides and Producers collections |

Variations: Neutral, Warm goods and Cool goods (every one keeps every contrast pair).

## Research: adopted and rejected

Ask Google research (generic queries only) and the supplied trends package (`.tmp/trends`).

| Finding | Decision |
|---|---|
| One static hero, one primary action; no carousels | Adopt |
| 4 to 7 plain navigation links, single-row header, Search as a visible action | Adopt; cart count not possible (builder gap) |
| Uniform 4:5 card crops, minimal metadata, 2 columns on phones | Adopt |
| Filters with counts, a recovery on zero results | Adopt (the runtime's) |
| Exposed size buttons, labelled swatches, struck/dashed sold-out options | Adopt |
| Thumbnail strip on desktop; swipe plus visible controls on phones | Adopt (native gallery) |
| Delivery and returns near the buy button, accordions not tabs | Adopt |
| Dimensions, material, ingredients, origin, roast and grind by brew method shown as plain text | Adopt (`block.facts` on each product page) |
| Expressive campaign near the opening, then a predictable grid (trends 2.1) | Adopt in moderation: one split campaign hero |
| Editorial leading to merchandise (trends 2.2) | Adopt: story then product grid patterns, guides collections |
| Product images as evidence, fictional demo media kept replaceable (trends 2.3) | Adopt: all pictures are fictional CC0 and say so in NOTICE.md |
| Honest category structure and removable filters (trends 2.6) | Adopt |
| Material, ingredient and use stories, no claims from mood (trends 2.7) | Adopt: no clinical claims, no certifications |
| Sticky add-to-cart bar | Defer: risk of hiding the option selector; no native support |
| Mega menus, infinite scroll | Reject |
| Subscriptions, AR try-on, quizzes, bundles, AI assistants, visual search | Defer or reject (no supported integration) |
| Fake urgency, countdowns, popups, invented ratings or counts | Reject |
| Mobile compact thumbnail row | Experiment: kept as the native gallery's behaviour; recorded as an assessment, not built |

## Progress

- Foundations, 62 components, shop skin, three variations: done.
- Four kits, layouts (6 required plus shop pages), 13 patterns, 12 assistant examples: done.
- 48 original fictional CC0 sample pictures: done (fork notes in the report).
- `builder:check`: skipped, no Builder checkout.
