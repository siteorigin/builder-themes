/**
 * Alder Thread: a fictional small label for everyday clothes in natural fibres, the kit for fashion and accessories.
 *
 * Route plan (every path appears once; the shop, collection and product pages stand at the addresses the Builder gives
 * its own storefront pages, so they take those pages' place until a store is connected):
 *   /                              Home: opening, categories, new arrivals, the material, size and care, newsletter
 *   /shop/                         Shop: every category, then the filtered catalogue (the storefront's shop page)
 *   /collections/workwear/         Collection: the sample category page (other handles come from the store's template)
 *   /products/field-overshirt/     Product: the sample product page (other handles come from the store's template)
 *   /about/                        The label: how the clothes are made and what they are made of
 *   /size-and-care/                Size and care: the size chart, then how to look after each fibre
 *   /delivery-and-returns/         Delivery and returns: how it works; the store's own policy supplies the figures
 *   /contact/                      Contact
 * The cart (/cart/) and search (/search/) are the Builder's storefront pages: a link to them needs a connected store, so
 * the kit leaves them out until the merchant connects one.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  productBody,
  collectionRoute,
  contactPage,
  deliveryPage,
  muted,
  para,
  shopFooter,
  searchKitPage,
  shopHeader,
  table
} from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });

/** The sample catalogue the shop sections show until a store is connected (editor only, never exported). */
export const ALDER_THREAD_SHOP = {
  collections: [
    { handle: 'workwear', title: 'Workwear', description: 'Shirts, trousers and tees for working in.', image: img('alder-overshirt', 'An olive cotton-twill field overshirt'), products: ['field-overshirt', 'linen-shirt', 'straight-chino', 'heavyweight-tee'] },
    { handle: 'knitwear', title: 'Knitwear', description: 'Merino and lambswool, made to layer.', image: img('alder-sweater', 'An oat merino crew-neck sweater'), products: ['merino-crew', 'lambswool-scarf', 'ribbed-beanie'] },
    { handle: 'accessories', title: 'Accessories', description: 'Bags, belts and the small things.', image: img('alder-tote', 'A natural canvas tote bag with leather handles'), products: ['canvas-tote', 'leather-belt', 'lambswool-scarf', 'ribbed-beanie'] }
  ],
  products: [
    { handle: 'field-overshirt', title: 'Field overshirt', vendor: 'Alder Thread', price: '148.00', description: 'A cotton-twill overshirt with a washed finish and four flap pockets. Cut to layer over a knit.\n\nMade from heavyweight cotton that softens with each wash.', images: [img('alder-overshirt', 'An olive cotton-twill field overshirt with four flap pockets, laid flat'), img('alder-fabric', 'Close view of olive herringbone cotton twill')], options: [{ name: 'Size', values: ['XS', 'S', 'M', 'L', 'XL'] }, { name: 'Colour', values: ['Olive', 'Sand'] }] },
    { handle: 'linen-shirt', title: 'Linen shirt', vendor: 'Alder Thread', price: '98.00', description: 'A pale linen shirt that is cool in summer and layers well in autumn.', images: [img('alder-shirt', 'A pale blue-grey linen shirt, laid flat')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'straight-chino', title: 'Straight chino', vendor: 'Alder Thread', price: '112.00', description: 'Straight-leg cotton chinos in sand, with a mid rise and room through the thigh.', images: [img('alder-chino', 'Sand cotton straight-leg chino trousers, folded')], options: [{ name: 'Waist', values: ['28', '30', '32', '34', '36'] }] },
    { handle: 'heavyweight-tee', title: 'Heavyweight tee', vendor: 'Alder Thread', price: '42.00', description: 'A dense cotton tee that keeps its shape wash after wash.', images: [img('alder-tee', 'A plain heavyweight off-white cotton t-shirt, laid flat')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'merino-crew', title: 'Merino crew sweater', vendor: 'Alder Thread', price: '96.00', compareAtPrice: '128.00', description: 'A fine merino crew-neck in oat. Warm without bulk, and easy to layer.', images: [img('alder-sweater', 'An oat merino wool crew-neck sweater, neatly folded')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'lambswool-scarf', title: 'Lambswool scarf', vendor: 'Alder Thread', price: '68.00', description: 'A soft lambswool scarf in rust, wide enough to wrap twice.', images: [img('alder-scarf', 'A rust-coloured lambswool scarf, loosely folded')] },
    { handle: 'ribbed-beanie', title: 'Ribbed beanie', vendor: 'Alder Thread', price: '38.00', description: 'A ribbed wool beanie in charcoal with a deep cuff.', images: [img('alder-beanie', 'A charcoal ribbed wool beanie with a folded cuff')] },
    { handle: 'canvas-tote', title: 'Canvas tote', vendor: 'Alder Thread', price: '54.00', description: 'A heavy natural canvas tote with leather handles, big enough for a laptop and a lunch.', images: [img('alder-tote', 'A natural canvas tote bag with two tan leather handles, standing upright')] },
    { handle: 'leather-belt', title: 'Leather belt', vendor: 'Alder Thread', price: '72.00', description: 'A plain leather belt with a brushed-metal buckle.', available: false, images: [img('alder-belt', 'A brown leather belt coiled beside its plain brushed-metal buckle')], options: [{ name: 'Size', values: ['S', 'M', 'L'] }] }
  ]
};

export const ALDER_THREAD_KIT: SiteKit = siteKit(
  {
    id: 'alder-thread',
    name: 'Alder Thread',
    description: 'A clothing and accessories shop: a clear opening, category routes, new arrivals, the cloth behind them, and size and care guidance before the first purchase.',
    siteTypes: ['shop', 'business'],
    tags: ['fashion', 'apparel', 'accessories', 'retail', 'clothing', 'shopify'],
    siteDescription: '{siteName}: everyday clothes and accessories in natural fibres, cut for use.',
    variation: 'neutral',
    shopSamples: ALDER_THREAD_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Everyday clothes in natural fibres, from {siteName}.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Autumn',
          heading: 'Everyday clothes in natural fibres',
          lead: 'Overshirts, knits and accessories cut for use: wool, cotton and linen, in colours that go together.',
          primaryLabel: 'Shop new arrivals',
          primaryLink: SHOP_LINK,
          secondaryLabel: 'Shop knitwear',
          secondaryLink: collectionRoute('knitwear'),
          image: sampleImage('alder-hero', 'A folded olive field overshirt on oat and olive knitwear, stacked on a pale oak bench by a window')
        }, { variant: { tone: 'muted' } }),
        b.place('shop.collection-grid', { heading: 'Shop by category', lead: '', count: 3 }, { variant: { layout: 'three-columns' } }),
        b.place('shop.product-grid', { heading: 'New this season', lead: '', pageSize: 4, showBadge: true }, { variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'The cloth',
          heading: 'Plain fibres, chosen to last',
          body: [
            'Everything here starts with the cloth: cotton twill with a real weight to it, merino that keeps its shape, linen that softens with every wash.',
            'We keep the range small so each piece can be made well and worn often.'
          ],
          points: [{ text: 'Cotton twill, merino, lambswool and linen' }, { text: 'Cut for layering, in colours that work together' }, { text: 'Washing and mending guidance on every product' }],
          image: sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'About the label',
          link: pageLink('about')
        }, { variant: { layout: 'media-end' } }),
        b.place('features.grid', {
          eyebrow: 'Before you buy',
          heading: 'Fit and care, answered first',
          lead: '',
          items: [
            { icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Find your size', description: 'Measurements for every cut, and how each one is meant to fit.', linkLabel: 'Size guide', link: pageLink('size-and-care') },
            { icon: 'droplet', image: { assetId: null, alt: '' }, title: 'Look after it', description: 'How to wash, dry and store wool, cotton and linen so they last.', linkLabel: 'Care guide', link: pageLink('size-and-care') },
            { icon: 'truck', image: { assetId: null, alt: '' }, title: 'Delivery and returns', description: 'How delivery works, and how to send something back.', linkLabel: 'How it works', link: pageLink('delivery-and-returns') }
          ]
        }, { variant: { layout: 'default' } }),
        b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [b.place('block.signup', { eyebrow: '', heading: 'New arrivals, by email', lead: 'A short note when something new is in the shop. No more than that.', endpoint: '', accessKey: '', submitLabel: 'Subscribe' })] } })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Shop', lead: 'Workwear, knitwear and accessories.' }),
        b.place('shop.collection-grid', { heading: '', lead: '', count: 3 }, { variant: { layout: 'three-columns' } }),
        b.place('shop.product-grid', { heading: 'All products', lead: '', pageSize: 12, showBadge: true }, { slots: { filters: [b.place('shop.collection-filters')] } })
      ]),
      collectionKitPage('workwear', 'Workwear', 'Shirts, trousers and tees for working in. Cotton and linen, cut with room to move.', 'Workwear from {siteName}.'),
      collectionKitPage('knitwear', 'Knitwear', 'Merino and lambswool, knitted to layer and made to be worn for years.', 'Knitwear from {siteName}.'),
      collectionKitPage('accessories', 'Accessories', 'A tote, a belt, a scarf and a hat: the small things that finish an outfit.', 'Accessories from {siteName}.'),
      kitPage({ key: 'product-field-overshirt', title: 'Field overshirt', route: '/products/field-overshirt/', description: 'The field overshirt from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          facts: [
            { label: 'Fabric', value: 'Cotton twill with a washed finish' },
            { label: 'Fit', value: 'Relaxed through the body, made to layer over a knit' },
            { label: 'Size', value: 'Measurements for every size', link: pageLink('size-and-care') },
            { label: 'Pockets and buttons', value: 'Four flap pockets, horn-effect buttons' }
          ],
          care: 'Machine wash cool, then dry flat or tumble on low. Wash with similar colours; the twill softens with each wash.',
          moreHeading: 'Keep browsing'
        })
      ),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} makes its clothes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small label that makes few things', lead: '{siteName} designs clothes for working days and weekends, and makes them in small runs.' }),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'We start with the cloth and work out',
          body: [
            'Each piece begins as a roll of cloth on the cutting table. We choose it for how it wears and how it washes, then draw the garment around it.',
            'Because we make in small runs, we can fix a pocket or a cuff between one run and the next.'
          ],
          points: [{ text: 'Designed and fitted in one small studio' }, { text: 'Natural fibres: cotton, wool, linen and leather' }, { text: 'Few pieces, made again when they sell out' }],
          image: sampleImage('alder-story', 'A tidy cutting table with wool cloth, shears, chalk, pins and spools of thread'),
          actionLabel: 'See the clothes',
          actionLink: SHOP_LINK,
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('features.grid', {
          eyebrow: 'What we care about',
          heading: 'Three habits',
          lead: '',
          items: [
            { icon: 'scissors', image: { assetId: null, alt: '' }, title: 'Cut for use', description: 'Pockets where hands go, seams where they last, nothing that gets in the way.', linkLabel: '', link: NO_LINK },
            { icon: 'leaf', image: { assetId: null, alt: '' }, title: 'Natural fibres', description: 'Wool, cotton, linen and leather, which age well and can be repaired.', linkLabel: '', link: NO_LINK },
            { icon: 'refresh-cw', image: { assetId: null, alt: '' }, title: 'Made again', description: 'We repeat what works instead of chasing the next shape.', linkLabel: '', link: NO_LINK }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'See what is in the shop', lead: '', primaryLabel: 'Shop all', primaryLink: SHOP_LINK, secondaryLabel: '' })
      ]),
      kitPage({ key: 'size-and-care', title: 'Size and care', route: '/size-and-care/', description: 'Sizing and care for {siteName} clothes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Help', heading: 'Size and care', lead: 'Measure a garment you already like, compare it with the chart, and wash everything the way it asks.' }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Overshirts and shirts, in centimetres',
          lead: 'Measured flat across the garment. If you are between sizes, take the larger for layering.',
          caption: 'Chest and length by size',
          table: table(['Size', 'Chest', 'Length', 'Sleeve'], [['XS', '56', '70', '60'], ['S', '58', '71', '61'], ['M', '61', '73', '62'], ['L', '64', '75', '63'], ['XL', '67', '77', '64']], [1, 2, 3]),
          rowHeaders: true
        }),
        b.place('features.grid', {
          eyebrow: 'Care',
          heading: 'Washing, by fibre',
          lead: 'Washing less, and gently, is the best thing for all of it.',
          items: [
            { icon: 'droplet', image: { assetId: null, alt: '' }, title: 'Cotton and linen', description: 'Machine wash cool with similar colours. Dry flat or tumble on low; iron damp for a crisp finish.', linkLabel: '', link: NO_LINK },
            { icon: 'layers', image: { assetId: null, alt: '' }, title: 'Wool', description: 'Hand wash or use a wool cycle with a wool wash. Reshape wet and dry flat, away from heat.', linkLabel: '', link: NO_LINK },
            { icon: 'tag', image: { assetId: null, alt: '' }, title: 'Leather', description: 'Wipe with a soft cloth and keep it dry. Let it dry slowly if it gets wet.', linkLabel: '', link: NO_LINK }
          ]
        }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Fit questions',
          lead: '',
          items: [
            { question: 'Does the overshirt shrink?', answer: para('Wash it cool and dry it flat the first time to keep the fit as measured. Tumble drying can tighten twill slightly.') },
            { question: 'Which size should I take?', answer: para('Measure a similar garment laid flat and compare it with the chart. The overshirt is cut to layer, so most people stay with their usual size.') },
            { question: 'Can I send back something that does not fit?', answer: para('Yes. Follow the steps on the Delivery and returns page, using the window set in the store’s policy.') }
          ]
        })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) =>
        deliveryPage(b, {
          intro: 'What happens after you order, and how to send something back.',
          items: [
            { question: 'Where do you deliver?', answer: 'The destinations you can order to are listed at checkout from the store’s shipping settings.' },
            { question: 'How do I track my order?', answer: 'When an order ships, the store sends a confirmation email with the carrier’s tracking link.' },
            { question: 'How do I return something?', answer: 'Email us with your order number and what you would like to send back, and we will reply with what to do next.' },
            { question: 'Who pays for returns?', answer: 'This is set by the store’s returns policy. It is shown with the policy at checkout and on your order confirmation.' }
          ]
        })
      ),
      searchKitPage('Search {siteName}.'),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) =>
        contactPage(b, { lead: 'Questions about fit, an order or a repair? Write to us and we will reply by email.', email: 'hello@alderthread.example', extra: [{ icon: 'clock', label: 'Replies', value: 'By email, on working days' }] })
      )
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
      ]),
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
          { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        about: [{ label: 'About', link: pageLink('about') }],
        contactEmail: 'hello@alderthread.example'
      })
  }
);
