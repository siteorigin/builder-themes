/**
 * Alder Thread: a fictional small label for everyday clothes in natural fibres, the kit for fashion and accessories.
 *
 * Route plan (every path appears once; the shop, collection and product pages stand at the addresses the Builder gives
 * its own storefront pages, so they take those pages' place until a store is connected):
 *   /                              Home: opening, categories, new arrivals, the material, size and care, newsletter
 *   /shop/                         Shop: every category, then the filtered catalogue (the storefront's shop page)
 *   /collections/workwear/         Collections: the three sample categories (Workwear, Knitwear, Accessories); other
 *   /collections/knitwear/         handles come from the store's template
 *   /collections/accessories/
 *   /products/field-overshirt/     Product: the sample product page (other handles come from the store's template)
 *   /about/                        The label: how the clothes are made and what they are made of
 *   /size-and-care/                Size and care: the size chart, then how to look after each fibre
 *   /repairs/                    Repairs: what to photograph or measure before writing to the workshop
 *   /delivery-and-returns/         Delivery and returns: how it works; the store's own policy supplies the figures
 *   /contact/                      Contact
 *   /search/                       Search: the product search, at the storefront's own address for it
 * The cart (/cart/) is the Builder's storefront page: a link to it needs a connected store, so the kit leaves it out
 * until the merchant connects one.
 */
import type { SiteKit } from '@catalogue/content';
import type { LinkValue } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  coverListing,
  messageForm,
  email,
  productBody,
  sampleProductPages,
  collectionRoute,
  productRoute,
  signupBand,
  muted,
  para,
  shelf,
  shopFooter,
  searchKitPage,
  shopHeader
} from './shared';
import { sizeChart } from '../defaults';
import type { ProductLook } from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });

const HERO = sampleImage('alder-hero', 'A dark-haired person turned away, fastening the cuff of an olive field overshirt worn over an oat merino crew neck, against a charcoal wall');
const LAYERS = sampleImage('alder-layers', 'A rust lambswool scarf wrapped over an oat merino crew neck, against a charcoal wall');
const FABRIC = sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit');

/** The sample catalogue the shop sections show until a store is connected (editor only, never exported). */
/** What each listing ends on: the one thing worth knowing about what it sells, shown, and where the rest of it is. */
const worthKnowing = (what: { heading: string; lead: string; image: ReturnType<typeof sampleImage>; linkLabel: string; link: LinkValue }) => (b: ContentBuilder) =>
  b.place('intro.page', { eyebrow: '', heading: what.heading, headingLevel: 'h2', lead: what.lead, image: what.image }, {
    variant: { layout: 'cover', size: 'tall' },
    overrides: { heading: { base: { textStyle: { token: 'text.display' }, maxWidth: '8em' } }, lead: { base: { maxWidth: '19rem' }, phone: { maxWidth: 'none' } }, media: { base: { objectPosition: '100% 50%' }, phone: { objectPosition: '78% 50%' } } },
    slots: { under: [b.link('worth-knowing-link', what.link as never, what.linkLabel, 'text', { name: what.linkLabel, icon: 'arrow-right', iconPosition: 'end', styles: { color: 'inherit' } })] }
  });

/** Its product pages: how wide the gallery stands, and how the other categories are offered. */
const TUCKED = ['alder-tucked', 'An off-white tee tucked into sand chinos with a brown leather belt, against a rust wall'] as const;
const SHOULDER = ['alder-tote-worn', 'A person in a pale blue linen shirt seen from behind, a canvas tote on one shoulder, against an olive green wall'] as const;
/** Words on a pale wall stay dark in every look; on a phone they stand under the picture, on the page's own ground. */
const ON_PALE = { base: { color: '#1c211e' }, phone: { color: tok('color.text') } };
const PULLED = ['alder-beanie-worn', 'A laughing person pulling a charcoal beanie down over their eyes, a rust scarf wrapped twice round their neck'] as const;
type Other = [label: string, handle: string];

/** Each piece as somebody wears it, and the two other pieces in the picture. */
const WORN: Record<string, { picture: readonly [string, string]; heading: string; lead: string; others: [Other, Other] }> = {
  'heavyweight-tee': { picture: TUCKED, heading: 'Thick enough to tuck in', lead: 'Worn with the straight chino and the leather belt.', others: [['See the chino', 'straight-chino'], ['See the belt', 'leather-belt']] },
  'straight-chino': { picture: TUCKED, heading: 'Straight, with room to sit', lead: 'Worn with the heavyweight tee and the leather belt.', others: [['See the tee', 'heavyweight-tee'], ['See the belt', 'leather-belt']] },
  'leather-belt': { picture: TUCKED, heading: 'Plain, so it goes with all of it', lead: 'Worn with the heavyweight tee and the straight chino.', others: [['See the tee', 'heavyweight-tee'], ['See the chino', 'straight-chino']] },
  'linen-shirt': { picture: SHOULDER, heading: 'Untucked, on the way home', lead: 'Worn with the straight chino, and the canvas tote.', others: [['See the chino', 'straight-chino'], ['See the tote', 'canvas-tote']] },
  'canvas-tote': { picture: SHOULDER, heading: 'Laptop, lunch, out', lead: 'Carried with the linen shirt and the straight chino.', others: [['See the shirt', 'linen-shirt'], ['See the chino', 'straight-chino']] },
  'ribbed-beanie': { picture: PULLED, heading: 'It pulls right down', lead: 'Worn with the lambswool scarf and the merino crew.', others: [['See the scarf', 'lambswool-scarf'], ['See the sweater', 'merino-crew']] },
  'lambswool-scarf': { picture: PULLED, heading: 'Wrapped twice, ends out', lead: 'Worn with the ribbed beanie and the merino crew.', others: [['See the beanie', 'ribbed-beanie'], ['See the sweater', 'merino-crew']] },
  'merino-crew': { picture: PULLED, heading: 'Fine enough to wear under', lead: 'Here it is under the lambswool scarf, with the ribbed beanie.', others: [['See the scarf', 'lambswool-scarf'], ['See the beanie', 'ribbed-beanie']] }
};

/** The overshirt tried on: buttoned, from behind and open, side by side on a screen and one after another under a thumb. */
const triedOn = (b: ContentBuilder): string[] => [
  b.el('tried-on', 'section', { name: 'Tried on', styles: { base: { background: tok('color.background'), customCss: 'padding-block-start: var(--so-space-section)' } } }, [
    b.el('tried-on-top', 'div', { name: 'Words', styles: { base: { maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))', marginInline: 'auto', layout: 'row', wrap: true, width: 'fill', align: 'end', justify: 'space-between', columnGap: tok('space.xl'), rowGap: tok('space.md'), paddingInline: tok('container.gutter'), customCss: 'padding-block-end: 2rem' } } }, [
      b.text('tried-on-heading', 'h2', 'Buttoned up, reaching, open', { name: 'Heading', styles: { textStyle: tok('text.h1'), maxWidth: '9em' } }),
      b.el('tried-on-more', 'div', { name: 'What is with it', styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start', maxWidth: '24rem' } } }, [
        b.text('tried-on-fit', 'p', 'Room across the shoulders to move, and through the body for a knit.', { name: 'The fit', styles: { textStyle: tok('text.lead') } }),
        b.el('tried-on-links', 'div', { name: 'Links', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.xs') } } }, [
          b.link('tried-on-knit', productRoute('merino-crew') as never, 'The knit underneath', 'text', { name: 'The knit', icon: 'arrow-right', iconPosition: 'end' }),
          b.link('tried-on-chino', productRoute('straight-chino') as never, 'The chino', 'text', { name: 'The chino', icon: 'arrow-right', iconPosition: 'end' })
        ])
      ])
    ]),
    b.el('tried-on-row', 'div', { name: 'Three pictures', styles: { base: { layout: 'row', gap: '0px', customCss: 'flex-wrap: nowrap' }, phone: { customCss: 'overflow-x: auto' } } }, ([
      ['buttoned', 'The olive field overshirt buttoned to the collar over sand chinos, from the front'],
      ['behind', 'The olive field overshirt from behind, both arms reaching forward'],
      ['open', 'The olive field overshirt worn open over an oat merino crew, one hand in a chino pocket']
    ] as const).map(([id, alt]) => b.image(`tried-${id}`, sampleImage(`alder-${id}`, alt), { name: alt, styles: { base: { aspectRatio: '1/2', objectFit: 'cover', objectPosition: '50% 0%', customCss: 'flex: 1 1 0%; min-width: 0; max-height: 60rem' }, phone: { customCss: 'flex: 0 0 68%' } } })))
  ])
];

/** Under every product: the piece on somebody, and what they have on with it. */
const worn = (b: ContentBuilder, handle: string): string[] => {
  const what = WORN[handle];
  if (!what) return triedOn(b);
  const [first, second] = what.others;
  const light = what.picture === PULLED;
  return [
    b.place('hero.split', {
      eyebrow: '', heading: what.heading, headingLevel: 'h2', lead: what.lead,
      primaryLabel: first[0], primaryLink: productRoute(first[1]), secondaryLabel: second[0], secondaryLink: productRoute(second[1]),
      image: sampleImage(what.picture[0], what.picture[1])
    }, {
      variant: { tone: light ? 'default' : 'inverse', layout: 'stage', height: 'story' },
      overrides: {
        container: { base: { minHeight: '30rem' }, desktop: { minHeight: 'clamp(38rem, 56vw, 64rem)' }, phone: { minHeight: 'auto' } },
        heading: { base: { maxWidth: '7em', ...(light ? ON_PALE.base : {}) }, desktop: { textStyle: tok('text.display') }, ...(light ? { phone: ON_PALE.phone } : {}) },
        lead: { base: { maxWidth: '22rem', ...(light ? ON_PALE.base : {}) }, ...(light ? { phone: ON_PALE.phone } : {}) },
        ...(light ? { secondaryAction: ON_PALE } : {}),
        content: { tablet: { maxWidth: '17rem' } },
        figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '1/1' } },
        media: { base: { objectPosition: light ? '100% 30%' : '100% 40%' } }
      }
    })
  ];
};

const LOOK: ProductLook = { layout: 'order', after: worn };

export const ALDER_THREAD_SHOP = {
  collections: [
    { handle: 'workwear', title: 'Workwear', description: 'Shirts, trousers and tees for working in.', image: img('alder-overshirt', 'An olive cotton-twill field overshirt'), products: ['field-overshirt', 'linen-shirt', 'straight-chino', 'heavyweight-tee'] },
    { handle: 'knitwear', title: 'Knitwear', description: 'Merino and lambswool, made to layer.', image: img('alder-sweater', 'An oat merino crew-neck sweater'), products: ['merino-crew', 'lambswool-scarf', 'ribbed-beanie'] },
    { handle: 'accessories', title: 'Accessories', description: 'Bags, belts and the small things.', image: img('alder-tote', 'A natural canvas tote bag with leather handles'), products: ['canvas-tote', 'leather-belt', 'lambswool-scarf', 'ribbed-beanie'] }
  ],
  // What the person in the opening is wearing comes first, so the first row of the shelf is that outfit, piece by piece.
  products: [
    { handle: 'lambswool-scarf', title: 'Lambswool scarf', vendor: 'Alder Thread', price: '68.00', description: 'A soft lambswool scarf in rust, wide enough to wrap twice.', images: [img('alder-scarf', 'A rust-coloured lambswool scarf, looped with its fringed ends hanging')] },
    { handle: 'field-overshirt', title: 'Field overshirt', vendor: 'Alder Thread', price: '148.00', description: 'A cotton-twill overshirt with a washed finish and four flap pockets. Cut to layer over a knit.\n\nMade from heavyweight cotton that softens with each wash.', images: [img('alder-overshirt', 'An olive cotton-twill field overshirt with four flap pockets, laid flat'), img('alder-worn', 'The olive field overshirt worn open over an oat merino crew neck'), img('alder-fabric', 'Close view of olive herringbone cotton twill')], options: [{ name: 'Size', values: ['XS', 'S', 'M', 'L', 'XL'] }, { name: 'Colour', values: ['Olive', 'Sand'] }] },
    { handle: 'ribbed-beanie', title: 'Ribbed beanie', vendor: 'Alder Thread', price: '38.00', description: 'A ribbed wool beanie in charcoal with a deep cuff.', images: [img('alder-beanie', 'A charcoal ribbed wool beanie with a folded cuff')] },
    { handle: 'merino-crew', title: 'Merino crew sweater', vendor: 'Alder Thread', price: '96.00', compareAtPrice: '128.00', description: 'A fine merino crew-neck in oat. Warm without bulk, and easy to layer.', images: [img('alder-sweater', 'An oat merino wool crew-neck sweater, neatly folded')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'straight-chino', title: 'Straight chino', vendor: 'Alder Thread', price: '112.00', description: 'Straight-leg cotton chinos in sand, with a mid rise and room through the thigh.', images: [img('alder-chino', 'Sand cotton straight-leg chino trousers, folded')], options: [{ name: 'Waist', values: ['28', '30', '32', '34', '36'] }] },
    { handle: 'linen-shirt', title: 'Linen shirt', vendor: 'Alder Thread', price: '98.00', description: 'A pale linen shirt that is cool in summer and layers well in autumn.', images: [img('alder-shirt', 'A pale blue-grey linen shirt, laid flat')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'heavyweight-tee', title: 'Heavyweight tee', vendor: 'Alder Thread', price: '42.00', description: 'A dense cotton tee that keeps its shape wash after wash.', images: [img('alder-tee', 'A heavyweight off-white cotton t-shirt, laid flat')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'canvas-tote', title: 'Canvas tote', vendor: 'Alder Thread', price: '54.00', description: 'A heavy natural canvas tote with leather handles, cross-stitched where they take the weight.', images: [img('alder-tote', 'A natural canvas tote bag with two tan leather handles, standing upright')] },
    { handle: 'leather-belt', title: 'Leather belt', vendor: 'Alder Thread', price: '72.00', description: 'A leather belt with a brushed-metal buckle.', available: false, images: [img('alder-belt', 'A brown leather belt coiled beside its brushed-metal buckle')], options: [{ name: 'Size', values: ['S', 'M', 'L'] }] }
  ]
};

export const ALDER_THREAD_KIT: SiteKit = siteKit(
  {
    id: 'alder-thread',
    name: 'Alder Thread',
    description: 'A clothing and accessories shop for a small fashion label: a campaign over a shelf of priced clothes, then departments, a size chart, care for each fibre and a delivery and returns page, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['clothing', 'fashion', 'apparel', 'accessories', 'boutique', 'size guide', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: everyday clothes and accessories in natural fibres, cut for use.',
    variation: 'neutral',
    shopSamples: ALDER_THREAD_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Everyday clothes in natural fibres, from {siteName}.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Everyday clothes in natural fibres',
          lead: 'Cotton twill, linen, merino and lambswool.',
          primaryLabel: 'Shop all clothes',
          primaryLink: SHOP_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('alder-wind', 'A person in an olive field overshirt and charcoal beanie walking into the wind, a rust lambswool scarf streaming straight out behind them across a charcoal ground')
        }, {
          // The scarf crosses the whole band, so the picture starts at the edge with no fade, and the words stand under it.
          variant: { tone: 'inverse', layout: 'stage' },
          overrides: {
            container: { base: { minHeight: '30rem' }, desktop: { align: 'end', minHeight: 'clamp(38rem, 50vw, 54rem)' }, phone: { minHeight: 'auto' } },
            content: { base: { paddingBlock: tok('space.xl') }, tablet: { paddingBlock: '14.5rem 1.5rem' }, phone: { paddingBlock: tok('space.md') } },
            lead: { base: { maxWidth: 'none' } },
            figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '5/4' } },
            media: { base: { objectPosition: '100% 30%' } }
          }
        }),
        // The outfit above, piece by piece, then the rest: the linen shirt worn, at twice the width, leads the second row.
        shelf(b, 5, 9, { showBadge: true, picture: { image: sampleImage('alder-shirt-worn', 'The pale blue linen shirt worn with its sleeves rolled, tucked into sand chinos, against an olive green wall'), product: 'linen-shirt', position: '70% 30%' } }),
        // What the cloth weighs, shown and not said: the overshirt against a T-shirt, on a wall the words share.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Twill with a real weight to it',
          headingLevel: 'h2',
          lead: 'The field overshirt, against our heavyweight tee.',
          primaryLabel: 'See the field overshirt',
          primaryLink: productRoute('field-overshirt'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('alder-weight', 'A wooden pole hung from a rope at its middle, tipped low by an olive field overshirt at one end and high with a white T-shirt at the other')
        }, {
          variant: { tone: 'default', layout: 'stage', height: 'story' },
          overrides: {
            container: { base: { minHeight: '36rem' }, desktop: { align: 'start', minHeight: 'clamp(38rem, 50vw, 58rem)' }, phone: { minHeight: 'auto' } },
            content: { base: { paddingBlock: tok('space.xl') }, tablet: { paddingBlock: '1.25rem 20rem' }, phone: { paddingBlock: tok('space.md') } },
            heading: { base: ON_PALE.base, tablet: { textStyle: tok('text.h3') }, phone: ON_PALE.phone },
            lead: ON_PALE,
            figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '5/3' } },
            media: { base: { objectPosition: '50% 50%' } }
          }
        }),
        b.place('shop.collection-grid', { heading: 'Departments', lead: '' }, { variant: { layout: 'board' } }),
        // The one question that stops an order of clothes, with the answer a shopper already owns.
        b.el('fit', 'section', { name: 'Will it fit?', styles: { base: { background: tok('color.background'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
          b.el('fit-columns', 'div', { name: 'Columns', styles: { base: { layout: 'grid', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'grid-template-columns: minmax(0, 1fr); align-items: end' }, desktop: { customCss: 'grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); align-items: end' } } }, [
            b.text('fit-question', 'h2', 'Will it fit?', { name: 'Question', styles: { textStyle: tok('text.display'), customCss: 'font-size: clamp(3.25rem, 9vw, 9rem); line-height: 0.95' } }),
            b.el('fit-answer', 'div', { name: 'Answer', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start' } } }, [
              b.text('fit-how', 'p', 'Lay a shirt you already like out flat and measure across the chest. Then find that number in our chart. If we get it wrong, send it back.', { name: 'How to check', styles: { textStyle: tok('text.lead') } }),
              b.link('fit-chart', pageLink('size-and-care') as never, 'Find your size', 'text', { name: 'Size chart link', icon: 'arrow-right', iconPosition: 'end' }),
              b.link('fit-returns', pageLink('delivery-and-returns') as never, 'How returns work', 'text', { name: 'Returns link', icon: 'arrow-right', iconPosition: 'end' })
            ])
          ])
        ]),
        signupBand(b, { heading: 'New arrivals, by email', lead: 'A short note when something new is in the shop. No more than that.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => coverListing(b, { title: 'All clothes', lead: 'Workwear, knitwear and the things that go with them.', all: true })),
      collectionKitPage('workwear', 'Workwear', 'Workwear from {siteName}.', (b) => coverListing(b, { title: 'Workwear', lead: 'Shirts, trousers and tees in cotton and linen, cut with room to move.', image: HERO, position: '70% 14%', after: worthKnowing({ heading: 'Softer every wash', lead: 'Wash twill cool, with similar colours. Hang it up, or dry it flat.', image: sampleImage('alder-line', 'The olive field overshirt drying on a wooden hanger hooked over a rope line, a hedge in shade behind it'), linkLabel: 'How to wash it', link: pageLink('size-and-care') }) })),
      collectionKitPage('knitwear', 'Knitwear', 'Knitwear from {siteName}.', (b) => coverListing(b, { title: 'Knitwear', lead: 'Merino and lambswool, knitted to layer.', image: FABRIC, position: '50% 60%', after: worthKnowing({ heading: 'Dry it flat', lead: 'Wash it cool, reshape it wet and keep it away from heat.', image: sampleImage('alder-flat', 'Two hands smoothing the sleeve of an oat merino sweater laid flat on a grey towel'), linkLabel: 'Washing wool', link: pageLink('size-and-care') }) })),
      collectionKitPage('accessories', 'Accessories', 'Accessories from {siteName}.', (b) => coverListing(b, { title: 'Accessories', lead: 'A tote, a belt, a scarf and a hat: the small things that finish an outfit.', image: LAYERS, position: '50% 30%', after: worthKnowing({ heading: 'Measure to the hole you use', lead: 'Take a belt you wear, and measure from the buckle to that hole.', image: sampleImage('alder-belt-hole', 'The end of a tan leather belt with five holes, the third stretched by use, beside a cloth tape'), linkLabel: 'The leather belt', link: productRoute('leather-belt') }) })),
      kitPage({ key: 'product-field-overshirt', title: 'Field overshirt', route: '/products/field-overshirt/', description: 'The field overshirt from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          product: ALDER_THREAD_SHOP.products.find((p) => p.handle === 'field-overshirt')!,
          category: { title: 'Workwear', handle: 'workwear' },
          choice: { note: 'A relaxed fit, cut to layer over a knit.', linkLabel: 'Size guide', link: pageLink('size-and-care'), before: true },
          facts: [
            { label: 'Fabric', value: 'Cotton twill with a washed finish' },
            { label: 'Fit', value: 'Relaxed through the body, made to layer over a knit' },
            { label: 'Pockets and buttons', value: 'Four flap pockets, horn-effect buttons' }
          ],
          care: 'Machine wash cool, then dry flat or tumble on low. Wash with similar colours; the twill softens with each wash.',
          moreHeading: 'Keep browsing',
          look: LOOK
        })
      ),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} makes its clothes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'Few clothes, worn often', lead: '{siteName} designs clothes for working days and weekends, and makes them in small runs.', image: sampleImage('alder-story', 'A tidy cutting table with wool cloth, shears, chalk, pins and spools of thread') }, { variant: { layout: 'cover', size: 'tall' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'We start with the cloth and work out',
          body: [
            'Each piece begins as a roll of cloth on the cutting table. We choose it for how it wears and how it washes, then draw the garment around it.',
            'Because we make in small runs, we can fix a pocket or a cuff between one run and the next. The next run keeps the changes that wear well.'
          ]
        }),
        // What the label makes, in its own words: the clothes themselves, edge to edge.
        shelf(b, 6)
      ]),
      kitPage({ key: 'size-and-care', title: 'Size and care', route: '/size-and-care/', description: 'Sizing and care for {siteName} clothes.' }, (b) => [
        // The chart is the page: the sizes stand across it as its largest type, each with its own measurements under it.
        b.place('data.table', { ...sizeChart(), heading: 'Size and care', headingLevel: 'h1' }, { variant: { layout: 'run' } }),
        // How the first row is taken, on the overshirt itself.
        b.place('intro.page', { eyebrow: '', heading: 'Measure one you already like', headingLevel: 'h2', lead: 'Button it, lay it flat and pull the tape straight across under the arms. Between sizes, take the larger for layering.', image: sampleImage('alder-measure', 'Two hands holding a cloth measuring tape straight across the chest of an olive overshirt laid flat') }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } }, media: { base: { objectPosition: '50% 42%' } } } }),
        // Care, by the cloth in your hands: each up close, edge to edge.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Wash less, and gently',
          lead: '',
          items: [
            { image: sampleImage('alder-twill', 'Olive cotton twill seen close, with a felled seam and a dark button'), title: 'Cotton and linen', description: 'Machine wash cool with similar colours. Hang or dry flat, or tumble cotton on low; iron damp for a crisp finish.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('alder-knit', 'The folded cuff of an oat merino sweater seen close'), title: 'Wool', description: 'Hand wash or use a wool cycle with a wool wash. Reshape wet and dry flat, away from heat.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('alder-leather', 'Brown belt leather seen close, with an edge and a row of stitching'), title: 'Leather', description: 'Wipe with a soft cloth and keep it dry. Let it dry slowly if it gets wet.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'inverse', cards: 'frames' }, overrides: { grid: { phone: { columns: 1 } }, cardFrame: { phone: { aspectRatio: '16/9' } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Fit questions',
          lead: '', initial: 'first',
          items: [
            { question: 'Does the overshirt shrink?', answer: para('Wash it cool and dry it flat the first time to keep the fit as measured. Tumble drying can tighten twill slightly.') },
            { question: 'Which size should I take?', answer: para('Measure a similar garment laid flat and compare it with the chart. The overshirt is cut to layer, so most people stay with their usual size.') },
            { question: 'Can I send back something that does not fit?', answer: para('Yes. Email us with your order number, and we will reply with how to send it back. Our returns policy, shown at checkout, says how long you have.') }
          ]
        }, { variant: { layout: 'default', spacing: 'compact' } })
      ]),
      kitPage({ key: 'repairs', title: 'Repairs', route: '/repairs/', description: 'How to ask {siteName} about mending a pocket, replacing a button or altering a shirt.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Repairs and alterations', heading: 'Another season in it',
          lead: 'A worn pocket, a loose button or a cuff that sits too low. Show us where the trouble is before you send anything in.',
          image: sampleImage('alder-twill'), backLabel: 'Size and care', backLink: pageLink('size-and-care')
        }, { variant: { layout: 'media-start', tone: 'campaign' } }),
        b.place('pricing.menu', {
          heading: 'What to show us', lead: 'Start with a photo of the whole piece. Then take a close-up in daylight.',
          items: [
            { category: 'Mending', name: 'Missing button', price: 'Send a photo', description: 'Include the buttonhole and one of the remaining buttons. Check the care label for a spare.', image: sampleImage('alder-mend') },
            { category: 'Mending', name: 'Worn pocket', price: 'Send a photo', description: 'Turn it inside out so we can see the seam. Tell us if you’d like the patch to show.', image: sampleImage('alder-overshirt') },
            { category: 'Mending', name: 'Hole in a knit', price: 'Send a photo', description: 'Lay the knit flat without stretching it. Put a ruler beside the hole for scale.', image: sampleImage('alder-knit') },
            { category: 'Alterations', name: 'Shorten a sleeve', price: 'Take a measurement', description: 'Fold the cuff up to the length you want. Measure from the shoulder seam to the fold.', image: sampleImage('alder-shirt') },
            { category: 'Alterations', name: 'Raise a hem', price: 'Take a measurement', description: 'Try the trousers on with your usual shoes. Turn up one leg and measure the depth of the fold.', image: sampleImage('alder-chino') }
          ],
          note: 'We’ll reply with the options, a quote and where to send the piece. Wait for that reply before posting it.'
        }, { variant: { layout: 'default', leader: 'line' } }),
        b.place('cta.banner', {
          eyebrow: 'At the cutting table', heading: 'Send the photos',
          lead: 'Attach both views and include the name of the garment. If you have the order number, add that too.',
          primaryLabel: 'Email the workshop', primaryLink: email('hello@alderthread.example'),
          secondaryLabel: 'Another question?', secondaryLink: pageLink('contact')
        }, { variant: { layout: 'line', tone: 'inverse', width: 'full' } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) => [
        // One overshirt, followed from the rail to the door and back: the shop's own edge-to-edge shelf, telling a story.
        b.place('intro.page', { eyebrow: '', heading: 'Delivery and returns', lead: 'One overshirt, from our rail to your door, and back again if it does not fit.' }, { variant: { layout: 'wide', tone: 'inverse' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { icon: 'shopping-bag', image: sampleImage('alder-overshirt', 'An olive field overshirt laid flat'), title: 'You order', description: 'Delivery options and their cost for your address are shown at checkout, before you pay.', linkLabel: '', link: NO_LINK },
            { icon: 'layers', image: sampleImage('alder-folded', 'The overshirt folded on a sheet of white tissue'), title: 'We fold it', description: 'In tissue, in a box you can use again for a return.', linkLabel: '', link: NO_LINK },
            { icon: 'package', image: sampleImage('alder-boxed', 'A closed kraft box, taped, with a blank label'), title: 'It travels', description: 'The store emails you the carrier’s tracking link when the order ships.', linkLabel: '', link: NO_LINK },
            { icon: 'refresh-cw', image: sampleImage('alder-back', 'The overshirt back in its open box beside a roll of paper tape'), title: 'It comes back', description: 'Only if it must. Email us your order number and we will reply with how.', linkLabel: 'Start a return', link: pageLink('contact') }
          ]
        }, { variant: { layout: 'four-columns', cards: 'frames' }, overrides: { cardTitle: { base: { textStyle: { token: 'text.h2' } }, tablet: { textStyle: { token: 'text.h3' } }, phone: { textStyle: { token: 'text.h2' } } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you send it back',
          lead: '', exclusive: true,
          items: [
            { question: 'Where do you deliver?', answer: para('Enter your address at checkout to see the delivery options for your area.') },
            { question: 'Can I swap it for another size?', answer: para('Ask us first, with the size you want. The size guide shows how to measure a garment you already like.') },
            { question: 'Who pays for returns?', answer: para('Check the returns policy at checkout. If you are unsure about the cost of sending something back, ask us before you post it.') }
          ]
        }, { variant: { tone: 'muted', layout: 'default' } })
      ]),
      ...sampleProductPages(ALDER_THREAD_SHOP, ['field-overshirt'], {
        'linen-shirt': {
          note: 'Cut straight, to wear open or buttoned.',
          facts: [
            { label: 'Fabric', value: 'Washed linen' },
            { label: 'Fit', value: 'Straight through the body' },
            { label: 'Sizes', value: 'Chest, length and sleeve in the size guide', link: pageLink('size-and-care') }
          ],
          care: 'Machine wash cool with similar colours and hang to dry. Iron while slightly damp, or leave the creases.'
        },
        'lambswool-scarf': {
          note: 'One size, wide enough to wrap twice.',
          facts: [
            { label: 'Fabric', value: 'Lambswool, with fringed ends' },
            { label: 'Colour', value: 'Rust' }
          ],
          care: 'Hand wash cool in wool soap, reshape and dry flat. Store it folded.'
        },
        'merino-crew': {
          note: 'Close enough to sit under the overshirt.',
          facts: [
            { label: 'Fabric', value: 'Fine merino wool' },
            { label: 'Fit', value: 'Regular, with ribbed cuffs and hem' },
            { label: 'Sizes', value: 'How to measure a garment you own', link: pageLink('size-and-care') }
          ],
          care: 'Wash on a wool cycle or by hand, reshape and dry flat.'
        },
        'ribbed-beanie': {
          note: 'One size, in a rib that stretches.',
          facts: [
            { label: 'Fabric', value: 'Ribbed wool' },
            { label: 'Cuff', value: 'Deep, to wear turned up or down' }
          ],
          care: 'Hand wash cool and dry flat.'
        },
        'straight-chino': {
          note: 'Waist sizes in inches.',
          facts: [
            { label: 'Fabric', value: 'Cotton twill' },
            { label: 'Fit', value: 'Straight leg, mid rise, room through the thigh' }
          ],
          care: 'Machine wash cool, inside out. Dry flat or tumble on low.'
        },
        'canvas-tote': {
          note: 'Big enough for a laptop and a lunch.',
          facts: [
            { label: 'Body', value: 'Heavy natural cotton canvas' },
            { label: 'Handles', value: 'Tan leather, cross-stitched where they join' }
          ],
          care: 'Spot clean the canvas with cold water. Wipe the leather with a dry cloth.'
        },
        'heavyweight-tee': {
          note: 'A straight, boxy cut.',
          facts: [
            { label: 'Fabric', value: 'Dense cotton jersey' },
            { label: 'Fit', value: 'Straight, with a close ribbed neck' }
          ],
          care: 'Machine wash with similar colours. Tumble on low, or hang to dry.'
        },
        'leather-belt': {
          soldOut: { note: 'The nearest leather we have is on the handles of the tote.', label: 'See the canvas tote', link: productRoute('canvas-tote'), picture: sampleImage('alder-tote', 'A natural canvas tote bag with two tan leather handles') },
          note: 'Measure a belt you wear, from the buckle to the hole you use.',
          facts: [
            { label: 'Strap', value: 'Plain brown leather' },
            { label: 'Buckle', value: 'Brushed metal' }
          ],
          care: 'Wipe with a dry cloth. Feed the leather once or twice a year.'
        }
      }, LOOK),
      searchKitPage('Search {siteName}.', { heading: 'Looking for something?', nothing: 'Not on our rail.', lead: 'Search by garment, such as shirt or scarf.', browse: { tone: 'inverse' }, across: 4, pageSize: 8 }),
      // A clothes shop is written to about a size, an order or a repair: the answers come first, then the form.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // A repair at full width, then the three questions on the same dark ground, so they read as one opening.
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Wrong size? Loose button?', lead: 'Start here. Most answers are one click away, and a person reads everything else.', image: sampleImage('alder-mend', 'Hands sewing a button back onto the pocket of an olive overshirt') }, { variant: { layout: 'cover', size: 'tall' }, overrides: { heading: { base: { textStyle: { token: 'text.display' }, maxWidth: '10em' } } } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Which size am I?', description: 'Chest, length and sleeve for each size, and how to measure.', linkLabel: 'Size guide', link: pageLink('size-and-care') },
            { icon: 'refresh-cw', image: { assetId: null, alt: '' }, title: 'It does not fit', description: 'How to send something back, step by step.', linkLabel: 'Delivery and returns', link: pageLink('delivery-and-returns') },
            { icon: 'scissors', image: { assetId: null, alt: '' }, title: 'It needs a repair', description: 'What to photograph before you send a piece back to the workshop.', linkLabel: 'Ask about a repair', link: pageLink('repairs') }
          ]
        }, { variant: { layout: 'routes', tone: 'inverse' }, overrides: { root: { base: { paddingBlock: { token: 'space.lg' } } } } }),
        messageForm(b, { direct: 'hello@alderthread.example', heading: 'Something else?', lead: 'Write to us and we will reply by email, on working days.' }, { tone: 'muted' })
      ])
    ]
  },
  {
    header: (b) =>
      shopHeader(b, [
        { label: 'Shop', link: SHOP_LINK },
        { label: 'Workwear', link: collectionRoute('workwear') },
        { label: 'Knitwear', link: collectionRoute('knitwear') },
        { label: 'Accessories', link: collectionRoute('accessories') },
        { label: 'About', link: pageLink('about') }
      ], { menu: { scale: 210, weight: 600, tracking: '-0.03em' } }),
    footer: (b) =>
      shopFooter(b, {
        tagline: 'Everyday clothes in natural fibres.',
        shop: [
          { label: 'All products', link: SHOP_LINK },
          { label: 'Workwear', link: collectionRoute('workwear') },
          { label: 'Knitwear', link: collectionRoute('knitwear') },
          { label: 'Accessories', link: collectionRoute('accessories') }
        ],
        help: [
          { label: 'Size and care', link: pageLink('size-and-care') },
          { label: 'Repairs', link: pageLink('repairs') },
          { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        about: [{ label: 'About', link: pageLink('about') }],
        contactEmail: 'hello@alderthread.example'
      })
  }
);
