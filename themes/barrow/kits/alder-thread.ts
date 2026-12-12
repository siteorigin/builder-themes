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
 *   /delivery-and-returns/         Delivery and returns: how it works; the store's own policy supplies the figures
 *   /contact/                      Contact
 *   /search/                       Search: the product search, at the storefront's own address for it
 * The cart (/cart/) is the Builder's storefront page: a link to it needs a connected store, so the kit leaves it out
 * until the merchant connects one.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  productBody,
  sampleProductPages,
  collectionRoute,
  productRoute,
  signupBand,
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
    description: 'A clothing and accessories shop for a small fashion label: category routes and new arrivals first, then a size chart, a washing guide for each fibre and a delivery and returns page, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['clothing', 'fashion', 'apparel', 'accessories', 'boutique', 'size guide', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: everyday clothes and accessories in natural fibres, cut for use.',
    variation: 'neutral',
    shopSamples: ALDER_THREAD_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Everyday clothes in natural fibres, from {siteName}.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Autumn',
          heading: 'Everyday clothes in natural fibres',
          lead: 'A cotton-twill overshirt, merino and lambswool knits, and the things that go with them.',
          primaryLabel: 'Shop workwear',
          primaryLink: collectionRoute('workwear'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('alder-hero', 'A folded olive field overshirt on oat and olive knitwear, stacked on a pale oak bench by a window')
        }, { variant: { tone: 'muted' }, overrides: { container: { base: { 'var:copyShare': 4 }, desktop: { align: 'end' } }, media: { base: { objectPosition: '50% 45%' } } } }),
        b.place('shop.collection-grid', { heading: 'Shop by category', lead: '' }),
        b.place('shop.product-grid', { heading: 'From the shop', lead: '', linkLabel: 'Shop all', link: SHOP_LINK, pageSize: 4, fullRows: true, showBadge: true }),
        // Buying help on the catalogue's ground, straight after the products: the two questions a clothes shop is
        // asked before an order, each a route to its answer.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Before you order',
          lead: '',
          items: [
            { icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Size and care', description: 'Chest, length and sleeve for every size of the overshirt and shirts, and how to wash cotton, linen and wool.', linkLabel: 'Size and care guide', link: pageLink('size-and-care') },
            { icon: 'truck', image: { assetId: null, alt: '' }, title: 'Delivery and returns', description: 'How delivery works, and how to send back something that does not fit.', linkLabel: 'How it works', link: pageLink('delivery-and-returns') }
          ]
        }, { variant: { layout: 'routes', tone: 'muted' } }),
        // The cloth, at the size of a swatch: a square close-up beside the facts, leading back to the clothes made from it.
        b.place('content.media', {
          eyebrow: 'The cloth',
          heading: 'Cotton twill, merino and lambswool',
          body: ['The field overshirt is cut from a washed cotton twill with a real weight to it, and the knitwear from merino and lambswool that keep their shape.'],
          points: [{ text: 'Washed cotton twill for the overshirt' }, { text: 'Merino and lambswool for the knitwear' }, { text: 'Washing guidance for each fibre in the size and care guide' }],
          image: sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit'),
          actionLabel: 'Shop knitwear',
          actionLink: collectionRoute('knitwear'),
          linkLabel: 'See the field overshirt',
          link: productRoute('field-overshirt')
        }, { overrides: { container: { base: { 'var:pictureShare': 5 } }, media: { base: { aspectRatio: '1/1' }, tablet: { aspectRatio: '16/9' }, phone: { aspectRatio: '4/3' } } } }),
        signupBand(b, { heading: 'New arrivals, by email', lead: 'A short note when something new is in the shop. No more than that.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Shop', lead: 'Workwear, knitwear and accessories.' }),
        b.place('shop.collection-grid', { heading: '', lead: '' }),
        b.place('shop.product-grid', { heading: 'Products', lead: '', pageSize: 12, showBadge: true }, { slots: { filters: [b.place('shop.collection-filters')] } })
      ]),
      collectionKitPage('workwear', 'Workwear', 'Shirts, trousers and tees for working in. Cotton and linen, cut with room to move.', 'Workwear from {siteName}.'),
      collectionKitPage('knitwear', 'Knitwear', 'Merino and lambswool, knitted to layer and made to be worn for years.', 'Knitwear from {siteName}.'),
      collectionKitPage('accessories', 'Accessories', 'A tote, a belt, a scarf and a hat: the small things that finish an outfit.', 'Accessories from {siteName}.'),
      kitPage({ key: 'product-field-overshirt', title: 'Field overshirt', route: '/products/field-overshirt/', description: 'The field overshirt from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          category: { title: 'Workwear', handle: 'workwear' },
          choice: { note: 'A relaxed fit, cut to layer over a knit.', linkLabel: 'Size guide', link: pageLink('size-and-care'), before: true },
          facts: [
            { label: 'Fabric', value: 'Cotton twill with a washed finish' },
            { label: 'Fit', value: 'Relaxed through the body, made to layer over a knit' },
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
            { question: 'Can I send back something that does not fit?', answer: para('Yes. Email us with your order number, and we will reply with how to send it back. Our returns policy, shown at checkout, says how long you have.') }
          ]
        })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) =>
        deliveryPage(b, {
          intro: 'What happens after you order, and how to send something back.',
          items: [
            { question: 'Where do you deliver?', answer: 'Every place we deliver to is listed at checkout: enter your address there to see the options and what they cost.' },
            { question: 'How do I track my order?', answer: 'When an order ships, the store sends a confirmation email with the carrier’s tracking link.' },
            { question: 'How do I return something?', answer: 'Email us with your order number and what you would like to send back, and we will reply with what to do next.' },
            { question: 'Who pays for returns?', answer: 'Our returns policy says, and it is shown at checkout. If you are unsure, ask us before you send anything.' }
          ]
        })
      ),
      ...sampleProductPages(ALDER_THREAD_SHOP, ['field-overshirt']),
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
          { label: 'Shop', link: SHOP_LINK },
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
