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
  shelf,
  campaign,
  shopPage,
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
    { handle: 'lambswool-scarf', title: 'Lambswool scarf', vendor: 'Alder Thread', price: '68.00', description: 'A soft lambswool scarf in rust, wide enough to wrap twice.', images: [img('alder-scarf', 'A rust-coloured lambswool scarf, loosely folded')] },
    { handle: 'merino-crew', title: 'Merino crew sweater', vendor: 'Alder Thread', price: '96.00', compareAtPrice: '128.00', description: 'A fine merino crew-neck in oat. Warm without bulk, and easy to layer.', images: [img('alder-sweater', 'An oat merino wool crew-neck sweater, neatly folded')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
    { handle: 'ribbed-beanie', title: 'Ribbed beanie', vendor: 'Alder Thread', price: '38.00', description: 'A ribbed wool beanie in charcoal with a deep cuff.', images: [img('alder-beanie', 'A charcoal ribbed wool beanie with a folded cuff')] },
    { handle: 'straight-chino', title: 'Straight chino', vendor: 'Alder Thread', price: '112.00', description: 'Straight-leg cotton chinos in sand, with a mid rise and room through the thigh.', images: [img('alder-chino', 'Sand cotton straight-leg chino trousers, folded')], options: [{ name: 'Waist', values: ['28', '30', '32', '34', '36'] }] },
    { handle: 'canvas-tote', title: 'Canvas tote', vendor: 'Alder Thread', price: '54.00', description: 'A heavy natural canvas tote with leather handles, big enough for a laptop and a lunch.', images: [img('alder-tote', 'A natural canvas tote bag with two tan leather handles, standing upright')] },
    { handle: 'heavyweight-tee', title: 'Heavyweight tee', vendor: 'Alder Thread', price: '42.00', description: 'A dense cotton tee that keeps its shape wash after wash.', images: [img('alder-tee', 'A plain heavyweight off-white cotton t-shirt, laid flat')], options: [{ name: 'Size', values: ['S', 'M', 'L', 'XL'] }] },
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
          image: sampleImage('alder-hero', 'An olive cotton-twill field overshirt worn open over an oat merino crew neck, against a charcoal wall')
        }, { variant: { tone: 'inverse', layout: 'stage' }, overrides: { media: { base: { objectPosition: '50% 24%' }, phone: { objectPosition: '50% 22%' } } } }),
        shelf(b, 6),
        b.place('shop.collection-grid', { heading: 'Departments', lead: '' }, { variant: { layout: 'board' } }),
        // The cloth, close enough to see the weave, edge to edge: the shop's second campaign.
        b.place('hero.split', {
          eyebrow: 'The cloth',
          heading: 'Twill with a real weight to it',
          headingLevel: 'h2',
          lead: 'The field overshirt is cut from a washed cotton twill that softens with each wash, and the knitwear from merino and lambswool that keep their shape.',
          primaryLabel: 'See the field overshirt',
          primaryLink: productRoute('field-overshirt'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit')
        }, { variant: { tone: 'muted', layout: 'media-start', height: 'story' }, overrides: { container: { base: { 'var:copyShare': 5 } } } }),
        // Buying help on the page's ground, before the sign-up: the two questions a clothes shop is
        // asked before an order, each a route to its answer.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Before you order',
          lead: '',
          items: [
            { icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Size and care', description: 'Chest, length and sleeve for every size of the overshirt and shirts, and how to wash cotton, linen and wool.', linkLabel: 'Size and care guide', link: pageLink('size-and-care') },
            { icon: 'truck', image: { assetId: null, alt: '' }, title: 'Delivery and returns', description: 'How delivery works, and how to send back something that does not fit.', linkLabel: 'How it works', link: pageLink('delivery-and-returns') }
          ]
        }, { variant: { layout: 'routes' } }),
        signupBand(b, { heading: 'New arrivals, by email', lead: 'A short note when something new is in the shop. No more than that.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every category at {siteName}.' }, (b) => shopPage(b, { lead: 'Workwear, knitwear and accessories.', layout: 'three-columns' })),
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
        b.place('intro.page', { eyebrow: 'About', heading: 'A small label that makes few things', lead: '{siteName} designs clothes for working days and weekends, and makes them in small runs.', image: sampleImage('alder-story', 'A tidy cutting table with wool cloth, shears, chalk, pins and spools of thread') }, campaign),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'We start with the cloth and work out',
          body: [
            'Each piece begins as a roll of cloth on the cutting table. We choose it for how it wears and how it washes, then draw the garment around it.',
            'Because we make in small runs, we can fix a pocket or a cuff between one run and the next.'
          ],
          points: [{ text: 'Designed and fitted in one small studio' }, { text: 'Natural fibres: cotton, wool, linen and leather' }, { text: 'Few pieces, made again when they sell out' }],
          image: sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit'),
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
        b.place('intro.page', { eyebrow: 'Help', heading: 'Size and care', lead: 'Measure a garment you already like, compare it with the chart, and wash everything the way it asks.', image: sampleImage('alder-fabric', 'Close view of olive herringbone cotton twill beside oat merino knit') }, campaign),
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
            { question: 'Where do you deliver?', answer: 'Every place we deliver to is listed at checkout: enter your address there to see the options.' },
            { question: 'How do I track my order?', answer: 'When an order ships, the store sends a confirmation email with the carrier’s tracking link.' },
            { question: 'How do I return something?', answer: 'Email us with your order number and what you would like to send back, and we will reply with what to do next.' },
            { question: 'Who pays for returns?', answer: 'Our returns policy says, and it is shown at checkout. If you are unsure, ask us before you send anything.' }
          ]
        })
      ),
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
          care: 'Machine wash warm, inside out. Hang to dry.'
        },
        'canvas-tote': {
          note: 'Big enough for a laptop and a lunch.',
          facts: [
            { label: 'Body', value: 'Heavy natural cotton canvas' },
            { label: 'Handles', value: 'Tan leather, stitched and riveted' }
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
          note: 'Measure a belt you wear, from the buckle to the hole you use.',
          facts: [
            { label: 'Strap', value: 'Plain brown leather' },
            { label: 'Buckle', value: 'Brushed metal' }
          ],
          care: 'Wipe with a dry cloth. Feed the leather once or twice a year.'
        }
      }),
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
