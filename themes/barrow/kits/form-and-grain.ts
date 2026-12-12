/**
 * Form & Grain: a fictional small homeware shop (timber, ceramic, linen), the kit for furniture, decor and interiors.
 *
 * Route plan (every path appears once; shop, collection, product and search pages stand at the addresses the Builder
 * gives its own storefront pages, so they take those pages' place until a store is connected):
 *   /                                   Home: room opening, categories, selected pieces, materials, rooms, guides, newsletter
 *   /shop/                              Shop by category: every category, then the filtered catalogue
 *   /collections/furniture|decor|textiles/   Collection pages: the sample categories
 *   /products/oak-coffee-table/         Product (a wide object); /products/tall-shelving/ Product (a tall, unavailable one)
 *   /rooms/                             Room inspiration: the pieces in use
 *   /guides/                            Local editorial collection "Guides" (index); /guides/<slug>/ its three entries
 *   /materials-and-care/                Materials and care: the woods, glazes and fabrics, and how to look after them
 *   /about/                             The workshop
 *   /delivery-and-returns/              Delivery and returns
 *   /contact/                           Contact
 *   /search/                            Product search
 * The cart is a storefront page that needs a connected store, so the kit leaves it out.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  collectionRoute,
  contactPage,
  deliveryPage,
  muted,
  para,
  productBody,
  sampleProductPages,
  productRoute,
  searchKitPage,
  signupBand,
  priceTag,
  campaign,
  shopPage,
  shopFooter,
  shopHeader,
  table
} from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });
const GUIDES = '@collection:guides';

export const FORM_AND_GRAIN_SHOP = {
  collections: [
    { handle: 'furniture', title: 'Furniture', description: 'Tables, stools, shelving and lamps in solid oak.', image: img('form-stool', 'A round oak stool with turned legs'), products: ['oak-coffee-table', 'oak-stool', 'tall-shelving', 'floor-lamp'] },
    { handle: 'decor', title: 'Decor', description: 'Stoneware, mirrors and trays for shelves and tables.', image: img('form-vase', 'A tall matt stoneware vase'), products: ['stoneware-vase', 'serving-bowl', 'oak-tray', 'round-mirror'] },
    { handle: 'textiles', title: 'Textiles', description: 'Wool and linen for sofas and beds.', image: img('form-throw', 'An oat wool throw, folded'), products: ['wool-throw', 'linen-cushion'] }
  ],
  products: [
    { handle: 'oak-stool', title: 'Oak stool', vendor: 'Form & Grain', price: '180.00', description: 'A round stool with turned legs, for a hallway, a bathroom or a spare seat at the table.', images: [img('form-stool', 'A round oak stool with turned legs')], options: [{ name: 'Finish', values: ['Natural oak', 'Smoked oak'] }] },
    { handle: 'stoneware-vase', title: 'Stoneware vase', vendor: 'Form & Grain', price: '72.00', description: 'A tall, hand-thrown vase with a matt speckled glaze. Watertight, but made for stems and branches.', images: [img('form-vase', 'A tall matt stoneware vase with a speckled pale glaze')] },
    { handle: 'oak-coffee-table', title: 'Oak coffee table', vendor: 'Form & Grain', price: '640.00', description: 'A low, wide coffee table in solid oak with deep square legs and a hand-finished top.\n\nSolid oak, oiled by hand. Expect the grain and small knots to vary from table to table.', images: [img('form-table', 'A wide low oak coffee table, seen at an angle'), img('form-material', 'Oak grain beside a stoneware glaze and linen weave')], options: [{ name: 'Finish', values: ['Natural oak', 'Smoked oak'] }] },
    { handle: 'floor-lamp', title: 'Floor lamp', vendor: 'Form & Grain', price: '260.00', description: 'A slim oak stem with a linen shade that gives a soft, even light.', images: [img('form-lamp', 'A tall slim oak and linen floor lamp')], options: [{ name: 'Shade', values: ['Oat linen', 'Chalk linen'] }] },
    { handle: 'linen-cushion', title: 'Linen cushion', vendor: 'Form & Grain', price: '48.00', description: 'A square washed-linen cushion cover with a feather insert.', images: [img('form-cushion', 'A square linen cushion in sage green')], options: [{ name: 'Colour', values: ['Sage', 'Chalk', 'Clay'] }] },
    { handle: 'round-mirror', title: 'Round mirror', vendor: 'Form & Grain', price: '190.00', description: 'A round mirror in a slim oak frame, made to lean or to hang.', images: [img('form-mirror', 'A round mirror with a slim oak frame leaning on a wall')], options: [{ name: 'Diameter', values: ['60 cm', '80 cm'] }] },
    { handle: 'serving-bowl', title: 'Serving bowl', vendor: 'Form & Grain', price: '58.00', description: 'A wide, shallow stoneware bowl for salads, fruit or a table centre.', images: [img('form-bowl', 'A wide shallow stoneware serving bowl')] },
    { handle: 'wool-throw', title: 'Wool throw', vendor: 'Form & Grain', price: '110.00', description: 'A heavy woven wool throw for the sofa or the foot of a bed.', images: [img('form-throw', 'An oat wool throw folded in a stack')], options: [{ name: 'Colour', values: ['Oat', 'Stone', 'Moss'] }] },
    { handle: 'oak-tray', title: 'Oak tray', vendor: 'Form & Grain', price: '64.00', description: 'A rectangular oak tray with a brass handle detail, for breakfast or for tidying a table.', images: [img('form-tray', 'A rectangular oak serving tray with a brass handle detail')] },
    { handle: 'tall-shelving', title: 'Tall shelving unit', vendor: 'Form & Grain', price: '520.00', description: 'A narrow, tall oak shelving unit for books and ceramics. It takes up very little floor.', available: false, images: [img('form-shelf', 'A tall narrow oak shelving unit holding a few ceramics')] }
  ]
};

export const FORM_AND_GRAIN_KIT: SiteKit = siteKit(
  {
    id: 'form-and-grain',
    name: 'Form & Grain',
    description: 'A homeware and furniture shop: categories and selected pieces first, dimensions and materials beside every product, room ideas, a materials and care page and a guides blog, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['homeware', 'furniture', 'home decor', 'interiors', 'ceramics', 'textiles', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: furniture, ceramics and textiles for the home, in oak, stoneware and linen.',
    variation: 'warm-goods',
    shopSamples: FORM_AND_GRAIN_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Furniture, ceramics and textiles for the home, from {siteName}.' }, (b) => [
        // One piece, in a composed room, filling the first screen, with its own price on a tag.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'One good stool changes a room',
          lead: 'Solid oak with turned legs, for a hallway, a bathroom or a spare seat at the table.',
          primaryLabel: 'Shop furniture',
          primaryLink: collectionRoute('furniture'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('form-hero', 'A turned oak stool with a tall speckled stoneware vase on it, in front of a burnt-orange panel on a pale wall')
        }, { variant: { tone: 'muted', layout: 'stage', height: 'screen' }, overrides: { figure: { phone: { aspectRatio: '5/4' } }, media: { base: { objectPosition: '50% 100%' }, phone: { objectPosition: '86% 50%' } } }, slots: { products: [priceTag(b, 2)] } }),
        b.place('shop.product-grid', { heading: 'Pieces for every room', lead: '', linkLabel: 'Shop all', link: SHOP_LINK, source: 'manual', pageSize: 6, showBadge: true }, { variant: { layout: 'three-columns' } }),
        // A reference to plan a room with: the sizes and materials a homeware shop is asked about, each row a route to
        // the piece or category it describes, first on a phone, with the materials photograph beside it.
        b.place('layout.split', {}, {
          variant: { tone: 'muted', divider: 'none', sticky: 'flow', side: 'start' },
          overrides: { container: { base: { 'var:primaryShare': 7 } } },
          slots: {
            primary: [
              b.place('block.facts', {
                heading: 'Sizes and materials',
                headingLevel: 'h2',
                items: [
                  { label: 'Oak stool', value: '35 cm across, 46 cm high', link: productRoute('oak-stool') },
                  { label: 'Oak coffee table', value: '120 cm wide, 60 cm deep, 32 cm high', link: productRoute('oak-coffee-table') },
                  { label: 'Tall shelving unit', value: '40 cm wide, 30 cm deep, 190 cm high', link: productRoute('tall-shelving') },
                  { label: 'Oak', value: 'Solid and hand-oiled, natural or smoked', link: collectionRoute('furniture') },
                  { label: 'Stoneware', value: 'Hand-thrown, with a matt glaze', link: collectionRoute('decor') },
                  { label: 'Linen and wool', value: 'Washed soft, for sofas and beds', link: collectionRoute('textiles') }
                ]
              }, { overrides: { heading: { base: { textStyle: { token: 'text.h2' } } } } })
            ],
            secondary: [
              b.place('block.feature', {
                icon: 'layers',
                image: sampleImage('form-material', 'Oak grain, a speckled stoneware tile and a linen weave swatch arranged together on a pale surface'),
                title: 'Oak, stoneware and linen',
                headingLevel: 'h3',
                badge: '',
                description: 'How to clean, oil and wash each of them.',
                linkLabel: 'Materials and care',
                link: pageLink('materials-and-care')
              }, { overrides: { image: { base: { aspectRatio: '16/9' } } } })
            ]
          }
        }),
        b.place('blog.posts', { collection: GUIDES, eyebrow: 'Guides', heading: 'Choosing well', lead: 'Short guides to sizing, finishes and care.', count: 3, showDate: false, showAuthor: false }, { variant: { layout: 'grid' } }),
        signupBand(b, { heading: 'Notes from the workshop', lead: 'A short email when something new is made. Nothing else.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => shopPage(b, { lead: 'Furniture, decor and textiles.' })),
      collectionKitPage('furniture', 'Furniture', 'Tables, stools, shelving and lamps in solid oak, with the dimensions on every page.', 'Furniture from {siteName}.'),
      collectionKitPage('decor', 'Decor', 'Stoneware, mirrors and trays: the pieces that finish a shelf or a table.', 'Decor from {siteName}.'),
      collectionKitPage('textiles', 'Textiles', 'Wool and linen for sofas and beds, in colours that sit quietly with oak.', 'Textiles from {siteName}.'),
      kitPage({ key: 'product-oak-coffee-table', title: 'Oak coffee table', route: '/products/oak-coffee-table/', description: 'The oak coffee table from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          category: { title: 'Furniture', handle: 'furniture' },
          choice: { note: '120 cm wide, 60 cm deep, 32 cm high. Natural oak shows the grain; smoked oak is deeper and hides marks better.', linkLabel: 'Oak and its care', link: pageLink('materials-and-care') },
          facts: [
            { label: 'Dimensions', value: '120 cm wide, 60 cm deep, 32 cm high' },
            { label: 'Material', value: 'Solid oak, hand-oiled' },
            { label: 'Finish', value: 'Natural or smoked oak' },
            { label: 'Assembly', value: 'Arrives assembled' },
            { label: 'Care', value: 'Looking after oiled oak', link: pageLink('materials-and-care') }
          ],
          care: 'Wipe with a damp cloth and dry it. Re-oil once a year to keep the grain protected; see Materials and care.',
          moreHeading: 'Keep browsing'
        })
      ),
      kitPage({ key: 'product-tall-shelving', title: 'Tall shelving unit', route: '/products/tall-shelving/', description: 'The tall shelving unit from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          category: { title: 'Furniture', handle: 'furniture' },
          choice: { note: '40 cm wide, 30 cm deep, 190 cm high, with a wall fixing for safety.' },
          facts: [
            { label: 'Dimensions', value: '40 cm wide, 30 cm deep, 190 cm high' },
            { label: 'Material', value: 'Solid oak, hand-oiled' },
            { label: 'Shelves', value: 'Five, fixed' },
            { label: 'Fixing', value: 'Comes with a wall fixing for safety' }
          ],
          care: 'Dust with a dry cloth. Keep heavier books on the lower shelves.',
          moreHeading: 'Keep browsing'
        })
      ),
      kitPage({ key: 'rooms', title: 'Rooms', route: '/rooms/', description: 'The pieces from {siteName} in use.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Inspiration', heading: 'Rooms', lead: 'How the pieces sit together, and what to start with in each room.' }, campaign),
        b.place('features.alternating', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { eyebrow: 'Living room', title: 'Start with a low table', text: 'A coffee table sets the proportions of the room. Choose it first, then add a lamp for the evenings and a throw for the sofa.', image: sampleImage('form-room', 'The wide, low oak coffee table with a stoneware vase on it, and the oak floor lamp beside it'), side: 'end', linkLabel: 'See the coffee table', link: productRoute('oak-coffee-table') },
            { eyebrow: 'Hallway and bedroom', title: 'Small pieces that earn their place', text: 'A stool, a vase and a round mirror give a hall or a bedroom somewhere to put things down and a place to look up.', image: sampleImage('form-hero', 'A turned oak stool with a tall speckled stoneware vase on it'), side: 'start', linkLabel: 'See the oak stool', link: productRoute('oak-stool') }
          ]
        }),
        b.place('cta.banner', { eyebrow: 'Dimensions', heading: 'Plan it with the sizes in front of you', lead: 'Every product lists its dimensions. Measure the space, then choose.', primaryLabel: 'Shop furniture', primaryLink: collectionRoute('furniture'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'materials-and-care', title: 'Materials and care', route: '/materials-and-care/', description: 'Materials and care at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Help', heading: 'Materials and care', lead: 'What each piece is made from, and how to keep it looking right.', image: sampleImage('form-material', 'Oak grain, a speckled stoneware tile and a linen weave swatch arranged together on a pale surface') }, campaign),
        b.place('data.table', {
          eyebrow: '',
          heading: 'What we use',
          lead: '',
          caption: 'Materials, finishes and their care',
          table: table(['Material', 'Finish', 'Care'], [['Solid oak', 'Natural or smoked, hand-oiled', 'Wipe damp, dry; re-oil once a year'], ['Stoneware', 'Matt speckled glaze', 'Hand wash, or dishwasher for tableware'], ['Linen', 'Stone-washed', 'Machine wash cool; dry flat or tumble low'], ['Wool', 'Heavy woven', 'Spot clean; dry clean when needed']]),
          rowHeaders: true
        }),
        b.place('content.media', {
          eyebrow: 'Oak',
          heading: 'Looking after oiled oak',
          body: ['Oiled oak darkens gently with light and shows marks, which is part of its character. Wipe up spills at once and use a coaster for hot or wet things.', 'Once a year, rub a thin coat of hard-wax oil along the grain with a soft cloth, leave it for twenty minutes, then wipe off the excess.'],
          points: [{ text: 'Use a coaster under hot cups' }, { text: 'Wipe up spills, then dry' }, { text: 'Re-oil along the grain once a year' }],
          image: sampleImage('form-story', 'A woodworking bench with oak boards, a hand plane and shavings'),
          actionLabel: 'Shop oak furniture',
          actionLink: collectionRoute('furniture'),
          linkLabel: ''
        }, { variant: { tone: 'muted', layout: 'media-end' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The workshop behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small workshop for the home', lead: '{siteName} designs furniture and decor in a few honest materials, and makes them to last.', image: sampleImage('form-story', 'A woodworking bench with oak boards, a hand plane and shavings') }, campaign),
        b.place('content.media', {
          eyebrow: 'The workshop',
          heading: 'Fewer things, made properly',
          body: ['We design for the way rooms are used: how high a table should be, how deep a shelf needs to be, where the light falls.', 'Each piece is drawn, built and finished by a small team, and we keep the range short enough that we can stand behind all of it.'],
          points: [{ text: 'Designed for real rooms' }, { text: 'Built in solid timber and stoneware' }, { text: 'Repairable and refinishable' }],
          image: sampleImage('form-material', 'Oak grain, a speckled stoneware tile and a linen weave swatch arranged together on a pale surface'),
          actionLabel: 'See the pieces',
          actionLink: SHOP_LINK,
          linkLabel: ''
        }, { variant: { layout: 'media-end' } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) =>
        deliveryPage(b, {
          intro: 'How large and small orders arrive, and how to send something back.',
          items: [
            { question: 'How do larger pieces arrive?', answer: 'Larger pieces have their own delivery options, including any room-of-choice or assembly service we offer, shown at checkout with their cost once you enter your address.' },
            { question: 'Can I return furniture?', answer: 'Yes: email us with your order number. Our returns policy, shown at checkout, gives the window and any conditions for furniture.' },
            { question: 'What if something arrives damaged?', answer: 'Photograph the packaging and the damage and email us, and we will reply with what to do next.' }
          ]
        })
      ),
      ...sampleProductPages(FORM_AND_GRAIN_SHOP, ['oak-coffee-table', 'tall-shelving'], {
        'oak-stool': {
          note: '35 cm across and 46 cm high, the height of a dining chair’s seat.',
          facts: [
            { label: 'Dimensions', value: '35 cm across the seat, 46 cm high' },
            { label: 'Material', value: 'Solid oak, turned legs with stretchers' },
            { label: 'Finish', value: 'Hand-oiled, natural or smoked', link: pageLink('materials-and-care') },
            { label: 'Assembly', value: 'Arrives assembled' }
          ],
          care: 'Wipe with a damp cloth and dry at once. Re-oil along the grain once a year, or when the wood looks dry.'
        },
        'stoneware-vase': {
          note: 'Each vase is thrown by hand, so the glaze and height vary a little.',
          facts: [
            { label: 'Dimensions', value: 'About 34 cm high, 16 cm at its widest' },
            { label: 'Material', value: 'Stoneware with a matt speckled glaze' },
            { label: 'Holds water', value: 'Yes' }
          ],
          care: 'Wash by hand in warm water with a soft brush. Stand it on a mat on oiled wood.'
        },
        'floor-lamp': {
          note: '155 cm high, with a 38 cm shade.',
          facts: [
            { label: 'Dimensions', value: '155 cm high, 28 cm across the base' },
            { label: 'Material', value: 'Oak stem and base, linen shade' },
            { label: 'Shade', value: 'Oat or chalk linen, 38 cm across' }
          ],
          care: 'Dust the shade with a soft brush. Wipe the stem with a dry cloth.'
        },
        'linen-cushion': {
          note: '50 cm square, with the insert.',
          facts: [
            { label: 'Dimensions', value: '50 × 50 cm' },
            { label: 'Material', value: 'Washed linen cover, feather insert' },
            { label: 'Closure', value: 'Hidden zip' }
          ],
          care: 'Remove the insert and machine wash the cover cool. Dry flat.'
        },
        'round-mirror': {
          note: '60 cm or 80 cm across, to lean or to hang.',
          facts: [
            { label: 'Dimensions', value: '60 or 80 cm across, 3 cm deep' },
            { label: 'Material', value: 'Oak frame, clear mirror glass' },
            { label: 'Fixing', value: 'Hangs from one wall hook' }
          ],
          care: 'Wipe the glass with a dry microfibre cloth and keep water off the oak.'
        },
        'serving-bowl': {
          note: '32 cm across and 8 cm deep.',
          facts: [
            { label: 'Dimensions', value: '32 cm across, 8 cm deep' },
            { label: 'Material', value: 'Stoneware with a matt speckled glaze' },
            { label: 'Use', value: 'Safe for food' }
          ],
          care: 'Hand wash, or use the dishwasher.'
        },
        'wool-throw': {
          note: '130 × 180 cm, for a sofa or the foot of a bed.',
          facts: [
            { label: 'Dimensions', value: '130 × 180 cm' },
            { label: 'Material', value: 'Heavy woven wool' }
          ],
          care: 'Spot clean, and dry clean when it needs it. Air it between seasons.'
        },
        'oak-tray': {
          note: '45 cm long and 30 cm wide.',
          facts: [
            { label: 'Dimensions', value: '45 × 30 cm, 5 cm deep' },
            { label: 'Material', value: 'Solid oak with brass handles' },
            { label: 'Finish', value: 'Hand-oiled', link: pageLink('materials-and-care') }
          ],
          care: 'Wipe with a damp cloth and dry at once. Never soak it.'
        }
      }),
      searchKitPage('Search {siteName}.'),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) =>
        contactPage(b, { lead: 'Questions about sizes, finishes or an order? Write to us and we will reply by email.', email: 'hello@formandgrain.example', extra: [{ icon: 'map-pin', label: 'Workshop', value: 'Visits by appointment' }] })
      )
    ],
    collections: [
      {
        key: 'guides',
        settings: { name: 'Guides', singularName: 'Guide', route: '/guides/', kind: 'editorial' },
        entryLayout: 'article',
        inMenu: true,
        entries: [
          {
            title: 'How to choose a coffee table',
            publishedAt: '2026-10-08',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'Height, length and the gap to the sofa: three measurements settle most of it.',
            featuredImage: sampleRef('form-table'),
            body: ['A coffee table should sit a little lower than the seat of your sofa, so cups are within easy reach.', '## Three measurements', 'Leave about 40 cm between the table and the sofa for legs. Choose a length around two thirds of the sofa. Pick a height within 5 cm of the seat.', '## Then the finish', 'Natural oak shows the grain and lightens a room; smoked oak is deeper and hides marks better.', 'The [oak coffee table](/products/oak-coffee-table/) is 120 cm long, 60 cm deep and 32 cm high.'].join('\n\n')
          },
          {
            title: 'Looking after oiled oak',
            publishedAt: '2026-09-12',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'A yearly coat of oil and a damp cloth is nearly all it needs.',
            featuredImage: sampleRef('form-story'),
            body: ['Oiled oak is a living surface. It is easy to care for and easy to repair.', '## Day to day', 'Wipe with a damp cloth and dry it. Use coasters for hot or wet things.', '## Once a year', 'Rub in a thin coat of hard-wax oil along the grain, leave it for twenty minutes and wipe off what is left.', 'The coffee table and the shelving unit are solid oak, hand-oiled: see the [oak furniture](/collections/furniture/).'].join('\n\n')
          },
          {
            title: 'Lighting a living room',
            publishedAt: '2026-08-20',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'Two or three low lights beat one bright one.',
            featuredImage: sampleRef('form-room'),
            body: ['A single ceiling light flattens a room. Layer your light instead.', '## Low and warm', 'A floor lamp beside the sofa and a small lamp on a shelf give an even, warm evening light.', '## Keep one task light', 'A reading corner needs a lamp that reaches the page without glare: shade it, and put it behind your shoulder.', 'The floor lamp has an oak stem and a linen shade; it is in [Furniture](/collections/furniture/).'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) =>
      shopHeader(b, [
        { label: 'Shop', link: SHOP_LINK },
        { label: 'Furniture', link: collectionRoute('furniture') },
        { label: 'Decor', link: collectionRoute('decor') },
        { label: 'Textiles', link: collectionRoute('textiles') },
        { label: 'Rooms', link: pageLink('rooms') },
        { label: 'Guides', link: collectionLink('guides') }
      ], { surface: 'campaign', navPosition: 'end' }),
    footer: (b) =>
      shopFooter(b, {
        tagline: 'Furniture, ceramics and textiles for the home.',
        shop: [
          { label: 'All products', link: SHOP_LINK },
          { label: 'Furniture', link: collectionRoute('furniture') },
          { label: 'Decor', link: collectionRoute('decor') },
          { label: 'Textiles', link: collectionRoute('textiles') }
        ],
        help: [
          { label: 'Materials and care', link: pageLink('materials-and-care') },
          { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        about: [{ label: 'About', link: pageLink('about') }, { label: 'Guides', link: collectionLink('guides') }],
        contactEmail: 'hello@formandgrain.example'
      })
  }
);
