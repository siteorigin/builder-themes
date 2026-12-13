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
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  railListing,
  messageForm,
  email,
  para,
  collectionRoute,
  muted,
  productBody,
  sampleProductPages,
  productRoute,
  searchKitPage,
  signupBand,
  bays,
  shopFooter,
  shopHeader,
  table
} from './shared';
import type { ProductLook } from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });
const GUIDES = '@collection:guides';
const ROOM = sampleImage('form-room', 'The wide, low oak coffee table with a stoneware vase on it, and the oak floor lamp beside it');

/** What every listing and Search end on: the pieces standing together in a room. */
const HELP = (b: ContentBuilder) =>
  b.place('content.media', {
    eyebrow: '',
    heading: 'See the pieces in a room',
    body: ['Start with the table, the bench or a lamp. Walk through three rooms and see what sits well beside each one.'],
    phoneOrder: 'image',
    points: [],
    image: ROOM,
    actionLabel: 'See the rooms',
    actionLink: pageLink('rooms'),
    linkLabel: 'Materials and care',
    link: pageLink('materials-and-care')
  }, { variant: { layout: 'media-end', tone: 'muted', width: 'edge' } });

/** Every piece in the shop as it stands on the floor, in centimetres, the tall half and the low half. */
interface Standing { handle: string; title: string; picture: string; wide: number; size: string }
const STANDING: Standing[][] = [
  [
    { handle: 'oak-coffee-table', title: 'Oak coffee table', picture: 'table', wide: 120, size: '32\u00a0cm high' },
    { handle: 'tall-shelving', title: 'Tall shelving unit', picture: 'shelf', wide: 40, size: '190\u00a0cm high' },
    { handle: 'oak-stool', title: 'Oak stool', picture: 'stool', wide: 35, size: '46\u00a0cm high' },
    { handle: 'floor-lamp', title: 'Floor lamp', picture: 'lamp', wide: 38, size: '155\u00a0cm high' }
  ],
  [
    { handle: 'linen-cushion', title: 'Linen cushion', picture: 'cushion', wide: 50, size: '50\u00a0cm square' },
    { handle: 'stoneware-vase', title: 'Stoneware vase', picture: 'vase', wide: 16, size: 'about 34\u00a0cm high' },
    { handle: 'round-mirror', title: 'Round mirror', picture: 'mirror', wide: 60, size: '60\u00a0cm across' },
    { handle: 'serving-bowl', title: 'Serving bowl', picture: 'bowl', wide: 32, size: '32\u00a0cm across' },
    { handle: 'wool-throw', title: 'Wool throw', picture: 'throw', wide: 45, size: '45\u00a0cm wide, folded' },
    { handle: 'oak-tray', title: 'Oak tray', picture: 'tray', wide: 45, size: '45\u00a0cm long' }
  ]
];
/** How many centimetres of floor each half shows, so both are at one scale. */
const FLOOR = 310;

/** The whole shop on one floor at one scale, each piece the way to its own page: all of it in full, or only the piece named. */
const floor = (b: ContentBuilder, only?: string) => {
  const half = (pieces: Standing[], i: number) =>
    b.el(`floor-${i}`, 'div', { name: i ? 'Low pieces' : 'Tall pieces', styles: { base: { layout: 'row', customCss: 'align-items: flex-end; justify-content: space-between; flex-wrap: nowrap; border-style: solid; border-width: 0 0 2px 0' }, desktop: { customCss: i ? 'padding-inline-start: 3%' : 'padding-inline-end: 3%' } } }, pieces.map((piece) => {
      const self = piece.handle === only;
      const faint = only !== undefined && !self;
      const picture = b.image(`stands-${piece.picture}`, sampleImage(`form-piece-${piece.picture}`, self ? `${piece.title}, ${piece.size}` : piece.title), { name: piece.title, styles: { base: { width: 'fill', customCss: 'height: auto' } } });
      const states = faint ? { 'base:hover': { opacity: '1' }, 'base:focus': { opacity: '1' } } : only === undefined ? { 'base:hover': { opacity: '0.72' } } : {};
      const styles = { base: { layout: 'block', customCss: `flex: 0 0 ${((piece.wide / FLOOR) * 100).toFixed(2)}%`, ...(faint ? { opacity: '0.42' } : {}) }, ...states } as never;
      return b.el(`piece-${piece.picture}`, 'div', { name: piece.title, styles, ...(self ? {} : { link: productRoute(piece.handle) as never, ariaLabel: `${piece.title}, ${piece.size}` }) }, [picture]);
    }));
  return b.el('floor', 'div', { name: 'The floor', styles: { base: { layout: 'grid', customCss: 'grid-template-columns: minmax(0, 1fr); gap: 2rem 0px; align-items: end' }, desktop: { customCss: 'grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)' } } }, STANDING.map(half));
};

/** The floor as a section: its heading, the pieces, and what is said under them. */
const floorSection = (b: ContentBuilder, what: { heading: string; only?: string; foot: string[] }) =>
  b.el('standing', 'section', { name: what.heading, styles: { base: { background: tok('color.surface-alt'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('standing-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('standing-heading', 'h2', what.heading, { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
      floor(b, what.only),
      b.el('standing-foot', 'div', { name: 'Under the floor', styles: { base: { layout: 'row', wrap: true, width: 'fill', justify: 'space-between', columnGap: tok('space.xl'), rowGap: tok('space.sm') } } }, what.foot)
    ])
  ]);
const footText = (b: ContentBuilder, text: string) => b.text('standing-size', 'p', text, { name: 'Its size', styles: { textStyle: tok('text.lead'), maxWidth: '34rem' } });

/**
 * How big is it? The piece the page sells in full and the rest of the shop faint beside it; then the piece that comes
 * next along the floor.
 */
const standing = (b: ContentBuilder, handle: string): string[] => {
  const all = STANDING.flat();
  const at = all.findIndex((piece) => piece.handle === handle);
  const here = all[at];
  const next = all[(at + 1) % all.length];
  if (!here) return [];
  return [
    floorSection(b, {
      heading: 'How big is it?',
      only: handle,
      foot: [
        footText(b, `${here.title}: ${here.size}, beside everything else we sell at the same scale.`),
        b.link('standing-next', productRoute(next.handle) as never, `Next along: ${next.title}`, 'text', { name: 'Next piece', icon: 'arrow-right', iconPosition: 'end' })
      ]
    })
  ];
};

/** Words that stand on a picture whose ground stays pale in every look: dark there, the page's own ink under it on a phone. */
/** The same on a picture that stays dim. */
const ON_DIM = { base: { color: '#ffffff' }, phone: { color: tok('color.text') } };
const ON_PALE = { base: { color: '#2a1710' }, phone: { color: tok('color.text') } };

/** Its product pages: how wide the gallery stands, and how the other categories are offered. */
const LOOK: ProductLook = { layout: 'bay', after: standing };

export const FORM_AND_GRAIN_SHOP = {
  collections: [
    { handle: 'furniture', title: 'Furniture', description: 'Tables, stools, shelving and lamps in solid oak.', image: img('form-stool', 'A round oak stool with turned legs'), products: ['oak-coffee-table', 'oak-stool', 'tall-shelving', 'floor-lamp'] },
    { handle: 'decor', title: 'Decor', description: 'Stoneware, mirrors and trays for shelves and tables.', image: img('form-vase', 'A tall matt stoneware vase'), products: ['stoneware-vase', 'serving-bowl', 'oak-tray', 'round-mirror'] },
    { handle: 'textiles', title: 'Textiles', description: 'Wool and linen for sofas and beds.', image: img('form-throw', 'An oat wool throw, folded'), products: ['wool-throw', 'linen-cushion'] }
  ],
  products: [
    { handle: 'tall-shelving', title: 'Tall shelving unit', vendor: 'Form & Grain', price: '520.00', description: 'A narrow, tall oak shelving unit for books and ceramics. It takes up very little floor.', images: [img('form-shelf', 'A tall narrow oak shelving unit holding a few ceramics')] },
    { handle: 'oak-stool', title: 'Oak stool', vendor: 'Form & Grain', price: '180.00', description: 'A round stool with turned legs, for a hallway, a bathroom or a spare seat at the table.', images: [img('form-stool', 'A round oak stool with turned legs')], options: [{ name: 'Finish', values: ['Natural oak', 'Smoked oak'] }] },
    { handle: 'floor-lamp', title: 'Floor lamp', vendor: 'Form & Grain', price: '260.00', description: 'A slim oak stem with a linen shade that gives a soft, even light.', images: [img('form-lamp', 'A tall slim oak and linen floor lamp')], options: [{ name: 'Shade', values: ['Oat linen', 'Chalk linen'] }] },
    { handle: 'stoneware-vase', title: 'Stoneware vase', vendor: 'Form & Grain', price: '72.00', description: 'A tall, hand-thrown vase with a matt speckled glaze. Watertight, but made for stems and branches.', images: [img('form-vase', 'A tall matt stoneware vase with a speckled pale glaze')] },
    { handle: 'oak-coffee-table', title: 'Oak coffee table', vendor: 'Form & Grain', price: '640.00', description: 'A low, wide coffee table in solid oak with deep square legs and a hand-finished top.\n\nSolid oak, oiled by hand. Expect the grain and small knots to vary from table to table.', images: [img('form-table', 'A wide low oak coffee table, seen at an angle'), img('form-material', 'Oak grain beside a stoneware glaze and linen weave')], options: [{ name: 'Finish', values: ['Natural oak', 'Smoked oak'] }] },
    { handle: 'linen-cushion', title: 'Linen cushion', vendor: 'Form & Grain', price: '48.00', description: 'Washed linen over a feather insert, with a hidden zip so the cover comes off to wash.', images: [img('form-cushion', 'A square linen cushion in sage green')], options: [{ name: 'Colour', values: ['Sage', 'Chalk', 'Clay'] }] },
    { handle: 'round-mirror', title: 'Round mirror', vendor: 'Form & Grain', price: '190.00', description: 'A round mirror in a slim oak frame, made to lean or to hang.', images: [img('form-mirror', 'A round mirror with a slim oak frame leaning on a wall')], options: [{ name: 'Diameter', values: ['60 cm', '80 cm'] }] },
    { handle: 'serving-bowl', title: 'Serving bowl', vendor: 'Form & Grain', price: '58.00', description: 'A wide, shallow stoneware bowl for salads, fruit or a table centre.', images: [img('form-bowl', 'A wide shallow stoneware serving bowl')] },
    { handle: 'wool-throw', title: 'Wool throw', vendor: 'Form & Grain', price: '110.00', description: 'A heavy woven wool throw for the sofa or the foot of a bed.', images: [img('form-throw', 'An oat wool throw folded in a stack')], options: [{ name: 'Colour', values: ['Oat', 'Stone', 'Moss'] }] },
    { handle: 'oak-tray', title: 'Oak tray', vendor: 'Form & Grain', price: '64.00', description: 'A rectangular oak tray with a brass handle detail, for breakfast or for tidying a table.', available: false, images: [img('form-tray', 'A rectangular oak serving tray with a brass handle detail')] }
  ]
};

/** The shop window: the first three pieces on one floor, against one wall, in one light. */
const WINDOW = sampleImage('form-window', 'The tall oak shelving, the turned oak stool with a stoneware bowl on it and the floor lamp standing together on one pale floor, against a burnt-orange wall');

/** What each piece in a room is called and how large it stands, the first thing to know before it goes in one. */
const PIECES = {
  'oak-coffee-table': { title: 'Oak coffee table', link: 'See the table', size: '120\u00a0cm wide, 32\u00a0cm high', image: sampleImage('form-table', 'A wide low oak coffee table, seen at an angle') },
  'floor-lamp': { title: 'Floor lamp', link: 'See the lamp', size: '155\u00a0cm high', image: sampleImage('form-lamp', 'A tall slim oak and linen floor lamp') },
  'stoneware-vase': { title: 'Tall vase', link: 'See the vase', size: 'About 34\u00a0cm high', image: sampleImage('form-vase', 'A tall matt stoneware vase with a speckled pale glaze') },
  'wool-throw': { title: 'Wool throw', link: 'See the throw', size: '130\u00a0×\u00a0180\u00a0cm', image: sampleImage('form-throw', 'An oat wool throw folded in a stack') },
  'linen-cushion': { title: 'Linen cushion', link: 'See the cushion', size: '50\u00a0×\u00a050\u00a0cm', image: sampleImage('form-cushion', 'A square linen cushion in sage green') },
  'oak-stool': { title: 'Oak stool', link: 'See the stool', size: '35\u00a0cm across, 46\u00a0cm high', image: sampleImage('form-stool', 'A round oak stool with turned legs') },
  'round-mirror': { title: 'Round mirror', link: 'See the mirror', size: '60 or 80\u00a0cm across', image: sampleImage('form-mirror', 'A round mirror with a slim oak frame leaning on a wall') }
};

/** One room: the picture the width of the page, then the very pieces standing in it, taken out and laid side by side. */
const room = (b: ContentBuilder, what: { level?: 'h1' | 'h2'; heading: string; lead: string; image: typeof ROOM; position: string; pieces: Array<keyof typeof PIECES> }): string[] => [
  b.place('intro.page', { eyebrow: '', heading: what.heading, headingLevel: what.level ?? 'h2', lead: what.lead, image: what.image }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '5/3' } }, media: { base: { objectPosition: what.position } } } }),
  b.place('features.grid', {
    eyebrow: '',
    heading: '',
    headingLevel: 'h3',
    lead: '',
    items: what.pieces.map((handle) => ({ image: PIECES[handle].image, title: PIECES[handle].title, description: PIECES[handle].size, linkLabel: PIECES[handle].link, link: productRoute(handle) }))
  }, { variant: { cards: 'frames', layout: what.pieces.length === 2 ? 'two-columns' : 'default' }, overrides: { cardFrame: { base: { aspectRatio: what.pieces.length === 2 ? '1/1' : '4/5' } }, grid: { phone: { columns: what.pieces.length } } } })
];

export const FORM_AND_GRAIN_KIT: SiteKit = siteKit(
  {
    id: 'form-and-grain',
    name: 'Form & Grain',
    description: 'A homeware and furniture shop: a shop window of three priced pieces first, then the range at one scale, dimensions on every product, room ideas, a materials and care page and a guides blog, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['homeware', 'furniture', 'home decor', 'interiors', 'ceramics', 'textiles', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: furniture, ceramics and textiles for the home, in oak, stoneware and linen.',
    variation: 'warm-goods',
    shopSamples: FORM_AND_GRAIN_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Furniture, ceramics and textiles for the home, from {siteName}.' }, (b) => [
        // The title across the page, then the shop window: three pieces in one room, each with its name and price under it.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Furniture with good posture',
          lead: 'Solid oak shelving, stools and lamps.',
          primaryLabel: 'Shop furniture',
          primaryLink: collectionRoute('furniture'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: WINDOW
        }, { variant: { tone: 'muted', layout: 'bays' }, slots: { products: [bays(b, { image: WINDOW, product: 'tall-shelving, oak-stool, floor-lamp', position: '50% 55%' })] } }),
        // The sizes, seen: the whole shop standing on one floor, each piece the way to its own page.
        floorSection(b, {
          heading: 'All ten, at one scale',
          foot: [
            footText(b, 'The shelving is 190\u00a0cm high and the table is 32. Every size is on the piece’s own page.'),
            b.link('standing-care', pageLink('materials-and-care') as never, 'Materials and care', 'text', { name: 'Materials and care', icon: 'arrow-right', iconPosition: 'end' })
          ]
        }),
        // The way into the rooms: the table is real and the rest of the room is still tape on the floor.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Start from the table',
          headingLevel: 'h2',
          lead: 'Tape the rest on the floor first. The sofa, the lamp and the stool all take their place from it.',
          primaryLabel: 'See three rooms',
          primaryLink: pageLink('rooms'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('form-taped', 'An oak coffee table on bare boards seen from above, with a sofa, a lamp and a stool marked out around it in orange tape')
        }, {
          variant: { tone: 'default', layout: 'stage', height: 'story' },
          overrides: {
            container: { base: { minHeight: '34rem' }, desktop: { align: 'start', minHeight: 'clamp(38rem, 62vw, 74rem)' }, phone: { minHeight: 'auto' } },
            content: { base: { paddingBlock: tok('space.2xl'), maxWidth: '26rem' }, phone: { paddingBlock: tok('space.md') } },
            heading: ON_PALE,
            lead: ON_PALE,
            figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '3/2' } },
            media: { base: { objectPosition: '60% 25%' } }
          }
        }),
        b.place('shop.product-grid', { heading: 'From the workshop', lead: '', linkLabel: 'All ten pieces', link: SHOP_LINK, source: 'manual', pageSize: 8, showBadge: true }, { variant: { layout: 'default', tone: 'muted' } }),
        signupBand(b, { heading: 'Notes from the workshop', lead: 'A short email when something new is made. Nothing else.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => railListing(b, { title: 'Everything', lead: 'Furniture, ceramics and textiles. Dimensions are on every page.', all: true, after: HELP })),
      collectionKitPage('furniture', 'Furniture', 'Furniture from {siteName}.', (b) => railListing(b, { title: 'Furniture', lead: 'Tables, stools, shelving and lamps in solid oak, with the dimensions on every page.', hero: { image: sampleImage('form-lead-table', 'The low oak coffee table alone on bare boards, a shaft of daylight on the clay wall behind it'), product: 'oak-coffee-table' }, after: HELP })),
      collectionKitPage('decor', 'Decor', 'Decor from {siteName}.', (b) => railListing(b, { title: 'Decor', lead: 'Stoneware, mirrors and trays: the pieces that finish a shelf or a table.', hero: { image: sampleImage('form-lead-vase', 'The tall speckled stoneware vase on bare boards with one crooked branch reaching across a clay wall'), product: 'stoneware-vase' }, after: HELP })),
      collectionKitPage('textiles', 'Textiles', 'Textiles from {siteName}.', (b) => railListing(b, { title: 'Textiles', lead: 'Wool and linen for sofas and beds, in colours that sit quietly with oak.', hero: { image: sampleImage('form-lead-throw', 'The oat wool throw spilling over an oak bench in front of a clay wall'), product: 'wool-throw' }, after: HELP })),
      kitPage({ key: 'product-oak-coffee-table', title: 'Oak coffee table', route: '/products/oak-coffee-table/', description: 'The oak coffee table from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          product: FORM_AND_GRAIN_SHOP.products.find((p) => p.handle === 'oak-coffee-table')!,
          category: { title: 'Furniture', handle: 'furniture' },
          statement: '32 cm', statementNote: 'high. It stands 120\u00a0cm wide and 60\u00a0cm deep.',
          choice: { note: 'Natural oak shows the grain; smoked oak is deeper and hides marks better.', linkLabel: 'Oak and its care', link: pageLink('materials-and-care') },
          facts: [
            { label: 'Dimensions', value: '120\u00a0cm wide, 60\u00a0cm deep, 32\u00a0cm high' },
            { label: 'Material', value: 'Solid oak, hand-oiled' },
            { label: 'Finish', value: 'Natural or smoked oak' },
            { label: 'Assembly', value: 'Arrives assembled' },
            { label: 'Care', value: 'Looking after oiled oak', link: pageLink('materials-and-care') }
          ],
          care: 'Wipe with a damp cloth and dry it. Re-oil once a year to keep the grain protected; see Materials and care.',
          moreHeading: 'Keep browsing',
          look: LOOK
        })
      ),
      kitPage({ key: 'product-tall-shelving', title: 'Tall shelving unit', route: '/products/tall-shelving/', description: 'The tall shelving unit from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          product: FORM_AND_GRAIN_SHOP.products.find((p) => p.handle === 'tall-shelving')!,
          category: { title: 'Furniture', handle: 'furniture' },
          statement: '190 cm', statementNote: 'high, on 40 by 30\u00a0cm of floor.',
          choice: { note: 'Comes with a wall fixing for safety.' },
          facts: [
            { label: 'Dimensions', value: '40\u00a0cm wide, 30\u00a0cm deep, 190\u00a0cm high' },
            { label: 'Material', value: 'Solid oak, hand-oiled' },
            { label: 'Shelves', value: 'Five, fixed' }
          ],
          care: 'Dust with a dry cloth. Keep heavier books on the lower shelves.',
          moreHeading: 'Keep browsing',
          look: LOOK
        })
      ),
      kitPage({ key: 'rooms', title: 'Rooms', route: '/rooms/', description: 'The pieces from {siteName} in use.' }, (b) => [
        ...room(b, { level: 'h1', heading: 'A room starts low', lead: 'Choose the table first. The lamp stands a little behind it, and one tall vase is enough on top.', image: ROOM, position: '50% 45%', pieces: ['oak-coffee-table', 'floor-lamp', 'stoneware-vase'] }),
        ...room(b, { heading: 'Something to fold, something to lean on', lead: 'A heavy throw at the foot of the bed and one cushion in a colour. The bedroom needs nothing else.', image: sampleImage('form-bedroom', 'An oat wool throw and a sage linen cushion on a low oak bench at the foot of a bed'), position: '50% 80%', pieces: ['wool-throw', 'linen-cushion'] }),
        ...room(b, { heading: 'Somewhere to stop on the way out', lead: 'A stool to tie your shoes on and a mirror at eye height. The hallway keeps its floor.', image: sampleImage('form-hallway', 'A narrow hallway: a round oak mirror on a limewashed wall, a turned oak stool and a tall stoneware vase under it'), position: '50% 60%', pieces: ['oak-stool', 'round-mirror'] })
      ]),
      // Three materials, each with its picture, then one sheet of how to look after them.
      kitPage({ key: 'materials-and-care', title: 'Materials and care', route: '/materials-and-care/', description: 'Materials and care at {siteName}.' }, (b) => [
        // Care starts where two materials touch: the foot of a bowl, a mat, oiled oak.
        b.place('intro.page', { eyebrow: '', heading: 'Put a mat under it', lead: 'Stoneware has a rough foot and oiled oak marks. A mat between them looks after both.', image: sampleImage('form-contact', 'The foot of a speckled stoneware bowl on a thin linen mat, on an oiled oak table top') }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } } } }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Oak, stoneware, linen and wool',
          lead: '',
          caption: 'Materials, finishes and their care',
          table: table(['Material', 'Finish', 'Care'], [['Solid oak', 'Natural or smoked, hand-oiled', 'Wipe damp, dry; re-oil once a year'], ['Stoneware', 'Speckled glaze', 'Hand wash, or dishwasher for tableware'], ['Linen', 'Stone-washed', 'Machine wash cool; dry flat or tumble low'], ['Wool', 'Heavy woven', 'Spot clean; dry clean when needed']]),
          rowHeaders: true
        }),
        b.place('intro.page', { eyebrow: '', heading: 'Re-oil along the grain, once a year', headingLevel: 'h2', lead: 'Rub in a thin coat of hard-wax oil, leave it for twenty minutes and wipe off what is left. Oak darkens gently with light, and wipes clean if you are quick.', image: sampleImage('form-grain', 'Bare oak seen close, half of it darkened by fresh oil, with a small pool of oil on the dry side') }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } } } }),
        b.place('shop.collection-grid', { heading: 'See what they are made into', lead: '' }, { variant: { layout: 'board' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The workshop behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Fewer things, made properly', lead: '{siteName} is a workshop. We design furniture and decor in a few honest materials, and make them to last.', image: sampleImage('form-story', 'A woodworking bench with oak boards, a hand plane and shavings') }, { variant: { layout: 'wide', tone: 'default' }, overrides: { container: { base: { 'var:copyShare': 5 } } } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Drawn for the way rooms are used',
          body: ['How high a table should be, how deep a shelf needs to be, where the light falls: every piece starts with those three questions.', 'Each one is drawn, built and finished by the same few people, and we keep the range short enough that we can stand behind all of it.']
        }),
        // The workshop's argument in one object: the piece it is known for, with its price.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'A stool for any room',
          headingLevel: 'h2',
          lead: 'Turned legs, a solid seat, and a height that suits a table or a hallway.',
          primaryLabel: 'See the oak stool',
          primaryLink: productRoute('oak-stool'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('form-hero', 'A turned oak stool seen close, a low speckled stoneware bowl on its seat, against a burnt-orange wall with a shaft of late light across it')
        }, { variant: { tone: 'muted', layout: 'media-start', height: 'story' }, overrides: { media: { base: { objectPosition: '80% 50%' } }, container: { base: { 'var:copyShare': 4 } } } })
      ]),
      // Two kinds of parcel, so the page answers for each.
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) => [
        // The one thing to settle before a table is ordered, done on the floor with paper the size of it.
        b.place('intro.page', { eyebrow: 'Delivery and returns', heading: 'Will it go round the corner?', lead: 'Cut paper to the size of the table, 120\u00a0cm by 60\u00a0cm, and walk it in from the door.', image: sampleImage('form-pattern', 'Two people turning a sheet of brown paper, cut to the size of the coffee table, round the corner of a narrow hallway, seen from above') }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '3/2' } }, media: { base: { objectPosition: '45% 55%' } } } }),
        // The three large pieces drawn at one scale against one doorway.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Against the same doorway',
          headingLevel: 'h2',
          lead: 'The door drawn here is 76\u00a0cm wide and 198\u00a0cm high. Measure yours, and the turn of the stairs.',
          items: [
            { image: sampleImage('form-door-table', 'A line drawing of the low oak coffee table standing in front of a doorway'), title: 'Oak coffee table', description: '120 × 60 × 32\u00a0cm high', linkLabel: 'See the table', link: productRoute('oak-coffee-table') },
            { image: sampleImage('form-door-shelf', 'A line drawing of the tall, narrow oak shelving standing in front of a doorway, a little lower than it'), title: 'Tall shelving', description: '40 × 30 × 190\u00a0cm high', linkLabel: 'See the shelving', link: productRoute('tall-shelving') },
            { image: sampleImage('form-door-lamp', 'A line drawing of the oak floor lamp standing in front of a doorway'), title: 'Floor lamp', description: '155\u00a0cm high, with a 38\u00a0cm shade', linkLabel: 'See the lamp', link: productRoute('floor-lamp') }
          ]
        }, { variant: { cards: 'frames' }, overrides: { grid: { phone: { columns: 3 } } } }),
        b.place('layout.section', {}, { variant: { tone: 'muted' }, slots: { content: [b.place('block.facts', {
          heading: '',
          items: [
            { label: 'Small pieces', value: 'By parcel. The store emails you the tracking link.', link: NO_LINK },
            { label: 'Furniture', value: 'Its own delivery options, for your address. Have two people and a clear way in.', link: NO_LINK },
            { label: 'What it costs', value: 'Shown at checkout, before you pay.', link: NO_LINK }
          ]
        }, { overrides: { label: { base: { textStyle: { token: 'text.h2' }, color: { token: 'color.text' } } }, value: { base: { textStyle: { token: 'text.lead' } } }, row: { base: { gridTemplate: '7fr 5fr', paddingBlock: { token: 'space.xl' } }, phone: { gridTemplate: '1fr', paddingBlock: { token: 'space.lg' }, gap: { token: 'space.xs' } } } } })] } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'If it has to go back',
          lead: '', initial: 'first',
          items: [
            { question: 'Can I return furniture?', answer: para('Yes. Email us with your order number. Our returns policy, shown at checkout, gives the window and any conditions for furniture.') },
            { question: 'What if something arrives damaged?', answer: para('Photograph the packaging and the damage and email us, and we will reply with what to do next.') }
          ]
        }, { variant: { layout: 'default' } })
      ]),
      ...sampleProductPages(FORM_AND_GRAIN_SHOP, ['oak-coffee-table', 'tall-shelving'], {
        'oak-stool': {
          statement: '46 cm', statementNote: 'high, the height of a dining chair’s seat.',
          note: 'Hand-oiled, in natural or smoked oak.',
          facts: [
            { label: 'Dimensions', value: '35\u00a0cm across the seat, 46\u00a0cm high' },
            { label: 'Material', value: 'Solid oak, turned legs with stretchers' },
            { label: 'Finish', value: 'Hand-oiled, natural or smoked', link: pageLink('materials-and-care') },
            { label: 'Assembly', value: 'Arrives assembled' }
          ],
          care: 'Wipe with a damp cloth and dry at once. Re-oil along the grain once a year, or when the wood looks dry.'
        },
        'stoneware-vase': {
          statement: '34 cm', statementNote: 'high, more or less: each one is thrown by hand.',
          note: '',
          facts: [
            { label: 'Dimensions', value: 'About 34\u00a0cm high, 16\u00a0cm at its widest' },
            { label: 'Material', value: 'Stoneware with a speckled glaze' },
            { label: 'Holds water', value: 'Yes' }
          ],
          care: 'Wash by hand in warm water with a soft brush. Stand it on a mat on oiled wood.'
        },
        'floor-lamp': {
          statement: '155 cm', statementNote: 'high, under a shade 38\u00a0cm across.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '155\u00a0cm high, 28\u00a0cm across the base' },
            { label: 'Material', value: 'Oak stem and base, linen shade' },
            { label: 'Shade', value: 'Oat or chalk linen, 38\u00a0cm across' }
          ],
          care: 'Dust the shade with a soft brush. Wipe the stem with a dry cloth.'
        },
        'linen-cushion': {
          statement: '50 cm', statementNote: 'square, with the insert.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '50\u00a0×\u00a050\u00a0cm' },
            { label: 'Material', value: 'Washed linen cover, feather insert' },
            { label: 'Closure', value: 'Hidden zip' }
          ],
          care: 'Remove the insert and machine wash the cover cool. Dry flat.'
        },
        'round-mirror': {
          statement: '60 cm', statementNote: 'across, or 80\u00a0cm. To lean or to hang.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '60 or 80\u00a0cm across, 3\u00a0cm deep' },
            { label: 'Material', value: 'Oak frame, clear mirror glass' },
            { label: 'Fixing', value: 'Hangs from one wall hook' }
          ],
          care: 'Wipe the glass with a dry microfibre cloth and keep water off the oak.'
        },
        'serving-bowl': {
          statement: '32 cm', statementNote: 'across and 8\u00a0cm deep.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '32\u00a0cm across, 8\u00a0cm deep' },
            { label: 'Material', value: 'Stoneware with a speckled glaze' },
            { label: 'Use', value: 'Safe for food' }
          ],
          care: 'Hand wash, or use the dishwasher.'
        },
        'wool-throw': {
          statement: '180 cm', statementNote: 'long and 130\u00a0cm wide, for a sofa or the foot of a bed.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '130\u00a0×\u00a0180\u00a0cm' },
            { label: 'Material', value: 'Heavy woven wool' }
          ],
          care: 'Spot clean, and dry clean when it needs it. Air it between seasons.'
        },
        'oak-tray': {
          soldOut: { note: 'On a table meanwhile, the serving bowl: 32\u00a0cm across and 8\u00a0cm deep.', label: 'See the serving bowl', link: productRoute('serving-bowl'), picture: sampleImage('form-bowl', 'A wide shallow stoneware serving bowl') },
          statement: '45 cm', statementNote: 'long and 30\u00a0cm wide.',
          note: '',
          facts: [
            { label: 'Dimensions', value: '45\u00a0×\u00a030\u00a0cm, 5\u00a0cm deep' },
            { label: 'Material', value: 'Solid oak with brass handles' },
            { label: 'Finish', value: 'Hand-oiled', link: pageLink('materials-and-care') }
          ],
          care: 'Wipe with a damp cloth and dry at once. Never soak it.'
        }
      }, LOOK),
      searchKitPage('Search {siteName}.', { heading: 'Find a piece', nothing: 'We don’t make that one.', lead: 'Search by its name, such as lamp or stool.', search: { arrangement: 'rail' }, browse: { tone: 'campaign' }, across: 5, pageSize: 10 }),
      // Furniture is asked about before it is bought: the form asks about the room, beside the workshop's own lines.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Ask the workshop', lead: 'Tell us the piece and the space it has to fit, and we will say whether it will.' }, {
          variant: { layout: 'rail', tone: 'campaign' },
          overrides: { container: { base: { 'var:copyShare': 5 } } },
          slots: {
            under: [b.place('contact.details', { eyebrow: '', heading: '', lead: '', items: [{ icon: 'map-pin', label: 'See a piece', value: 'Book a workshop visit', link: email('hello@formandgrain.example') }, { icon: 'ruler', label: 'Check it fits', value: 'Sizes of every piece', link: SHOP_LINK }, { icon: 'truck', label: 'Get it home', value: 'Delivery for furniture', link: pageLink('delivery-and-returns') }], actionLabel: '', actionLink: NO_LINK }, { variant: { layout: 'rows' } })],
            beside: [messageForm(b, { direct: 'hello@formandgrain.example', heading: '', lead: '', topic: { label: 'What is it about?', options: ['A piece and its size', 'A finish or a material', 'An order', 'A visit'] }, message: 'The piece, the space, and your question' })]
          }
        }),
        // What to send with the question, inside the doorway it has to pass: the tape is the line across the page.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Measure the narrowest door',
          headingLevel: 'h2',
          lead: 'Then the space itself, and the gap around it. A coffee table wants about 40\u00a0cm to the sofa, and a lamp wants a socket within reach.',
          primaryLabel: 'How to choose a coffee table',
          primaryLink: collectionLink('guides'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('form-doorway', 'Two hands holding a yellow steel tape measure tight across an old painted doorway')
        }, {
          variant: { tone: 'default', layout: 'stage', height: 'story' },
          overrides: {
            container: { base: { minHeight: '34rem' }, desktop: { align: 'end', minHeight: 'clamp(36rem, 50vw, 58rem)' }, phone: { minHeight: 'auto' } },
            content: { base: { paddingBlock: tok('space.2xl'), marginInline: 'auto', maxWidth: '40rem', textAlign: 'center' }, phone: { paddingBlock: tok('space.md'), textAlign: 'start' } },
            heading: ON_DIM,
            lead: ON_DIM,
            actions: { base: { justify: 'center' }, phone: { justify: 'flex-start' } },
            figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '3/2' } },
            media: { base: { objectPosition: '50% 30%' } }
          }
        })
      ])
    ],
    collections: [
      {
        key: 'guides',
        settings: { name: 'Guides', singularName: 'Guide', route: '/guides/', kind: 'editorial' },
        entryLayout: 'guide-room',
        archiveLayout: 'windows',
        inMenu: true,
        entries: [
          {
            title: 'How to choose a coffee table',
            publishedAt: '2026-10-08',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'Height, length and the gap to the sofa: three measurements settle most of it.',
            featuredImage: sampleRef('form-gap'),
            body: ['A coffee table should sit a little lower than the seat of your sofa, so cups are within easy reach.', '- **40\u00a0cm** between the table and the sofa, or close to it, for legs.\n- **Two thirds** of the length of the sofa, roughly.\n- **10\u00a0cm** below the seat at the most.', '## Then the finish', 'Natural oak shows the grain and lightens a room; smoked oak is deeper and hides marks better.', 'The [oak coffee table](/products/oak-coffee-table/) is 120\u00a0cm long, 60\u00a0cm deep and 32\u00a0cm high.'].join('\n\n')
          },
          {
            title: 'Looking after oiled oak',
            publishedAt: '2026-09-12',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'A yearly coat of oil and a damp cloth is nearly all it needs.',
            featuredImage: sampleRef('form-oiling'),
            body: ['Oiled oak is a living surface. It is easy to care for and easy to repair.', '## Day to day', 'Wipe with a damp cloth and dry it. Use coasters for hot or wet things.', '## Once a year', '- **A thin coat** of hard-wax oil, rubbed in along the grain.\n- **Twenty minutes** to soak in.\n- **A dry cloth** to wipe off what is left.', 'The coffee table and the shelving unit are solid oak, hand-oiled: see the [oak furniture](/collections/furniture/).'].join('\n\n')
          },
          {
            title: 'Lighting a living room',
            publishedAt: '2026-08-20',
            draft: false,
            authors: [{ credit: 'Form & Grain' }],
            excerpt: 'Two or three low lights beat one bright one.',
            featuredImage: sampleRef('form-reading'),
            body: ['A single ceiling light flattens a room. Layer your light instead.', '- **Beside the sofa** a floor lamp, for an even, warm evening light.\n- **On a shelf** a small lamp, to fill the far side of the room.\n- **Behind your shoulder** a shaded lamp that reaches the page without glare.', 'The floor lamp has an oak stem and a linen shade; it is in [Furniture](/collections/furniture/).'].join('\n\n')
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
      ], { surface: 'campaign', navPosition: 'end', menu: { scale: 220, fill: 100, weight: 500, tracking: '-0.03em' } }),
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
      }, 'campaign')
  }
);
