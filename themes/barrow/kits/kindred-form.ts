/**
 * Kindred Form: a fictional small skin and body care label, the kit for beauty and cosmetics. It is typographic and
 * plain on purpose: full ingredient lists, sizes, a routine and comparison tables, and no clinical claims.
 *
 * Route plan (every path appears once; shop, collection, product and search pages stand at the addresses the Builder
 * gives its own storefront pages, so they take those pages' place until a store is connected):
 *   /                                   Home
 *   /shop/                              Shop: every category, then the filtered catalogue
 *   /collections/cleanse-and-tone|treat-and-moisturise|body-and-lips/   Collection pages: the sample categories
 *   /products/daily-serum/              Product: sizes, ingredients, how to use
 *   /routine/                           Routine guide: morning and evening steps, and a comparison of the products
 *   /ingredients/                       Ingredients: how to read a list, and the sample lists
 *   /guides/                            Local editorial collection "Guides" (index); /guides/<slug>/ its three entries
 *   /about/                             The label
 *   /delivery-and-returns/  /contact/  /search/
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
  shelf,
  campaign,
  shopPage,
  shopFooter,
  shopHeader,
  table
} from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });
const GUIDES = '@collection:guides';

const KEEP = 'Keep it closed and away from direct sunlight. Patch test a new product on a small area first.';

export const KINDRED_FORM_SHOP = {
  collections: [
    { handle: 'cleanse-and-tone', title: 'Cleanse and tone', description: 'A gel cleanser, a water-based toner and a weekly clay mask.', image: img('kindred-cleanser', 'A pump bottle of gel cleanser in pale green frosted glass'), products: ['gel-cleanser', 'balancing-toner', 'clay-mask'] },
    { handle: 'treat-and-moisturise', title: 'Treat and moisturise', description: 'A daily serum and a daily moisturiser.', image: img('kindred-serum', 'An amber glass dropper bottle'), products: ['daily-serum', 'daily-moisturiser'] },
    { handle: 'body-and-lips', title: 'Body and lips', description: 'Oil, balm and a lip balm for the rest.', image: img('kindred-balm', 'A brushed aluminium tin of hand balm'), products: ['body-oil', 'hand-balm', 'lip-balm'] }
  ],
  products: [
    { handle: 'gel-cleanser', title: 'Gel cleanser', vendor: 'Kindred Form', price: '24.00', description: 'A light gel cleanser that rinses clean and leaves skin comfortable.\n\nUse morning and evening on damp skin, then rinse with water.', images: [img('kindred-cleanser', 'A pump bottle of gel cleanser in pale green frosted glass')], options: [{ name: 'Size', values: ['100 ml', '200 ml'] }] },
    { handle: 'daily-serum', title: 'Daily serum', vendor: 'Kindred Form', price: '38.00', description: 'A light daily serum in an amber glass dropper bottle.\n\nApply a few drops to clean skin before moisturiser.', images: [img('kindred-serum', 'An amber glass dropper bottle with a blank label')], options: [{ name: 'Size', values: ['15 ml', '30 ml'] }] },
    { handle: 'daily-moisturiser', title: 'Daily moisturiser', vendor: 'Kindred Form', price: '34.00', description: 'A soft, unscented cream in a ceramic-look jar, for morning and night.', images: [img('kindred-moisturiser', 'A wide cream jar with a matte off-white finish')], options: [{ name: 'Size', values: ['50 ml', '100 ml'] }] },
    { handle: 'balancing-toner', title: 'Balancing toner', vendor: 'Kindred Form', price: '22.00', description: 'A water-based toner to use after cleansing, applied with clean hands or a cotton pad.', images: [img('kindred-toner', 'A clear glass bottle with a simple cap')], options: [{ name: 'Size', values: ['100 ml', '200 ml'] }] },
    { handle: 'clay-mask', title: 'Clay mask', vendor: 'Kindred Form', price: '28.00', description: 'A clay mask for once a week. Leave on for ten minutes and rinse.', images: [img('kindred-mask', 'A short terracotta-toned jar of clay mask')], options: [{ name: 'Size', values: ['75 ml'] }] },
    { handle: 'body-oil', title: 'Body oil', vendor: 'Kindred Form', price: '32.00', description: 'A light body oil in an amber glass bottle with a pump.', images: [img('kindred-oil', 'A body oil in an amber glass bottle with a pump')], options: [{ name: 'Size', values: ['100 ml'] }] },
    { handle: 'hand-balm', title: 'Hand balm', vendor: 'Kindred Form', price: '18.00', description: 'A rich balm in a pocket-size aluminium tin.', images: [img('kindred-balm', 'A squat aluminium tin of hand balm')], options: [{ name: 'Size', values: ['50 ml'] }] },
    { handle: 'lip-balm', title: 'Lip balm', vendor: 'Kindred Form', price: '9.00', description: 'A plain lip balm in a flat tube.', available: false, images: [img('kindred-lip', 'A lip balm tube lying flat')] }
  ]
};

export const KINDRED_FORM_KIT: SiteKit = siteKit(
  {
    id: 'kindred-form',
    name: 'Kindred Form',
    description: 'A skin and body care shop for a small beauty label: products by routine step, the full ingredient list on every product, an ingredients glossary, a routine guide and a guides blog, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['skincare', 'beauty', 'cosmetics', 'body care', 'ingredients', 'routine', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: simple skin and body care, with every ingredient listed.',
    variation: 'fresh-goods',
    shopSamples: KINDRED_FORM_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Simple skin and body care, from {siteName}.' }, (b) => [
        // The containers close up, and the three-step routine itself on a counter under the copy.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Skin care in three plain steps',
          lead: 'A cleanser, serum and moisturiser, with full ingredient lists.',
          primaryLabel: 'Shop skin care',
          primaryLink: SHOP_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('kindred-hero', 'An amber serum bottle, a cream jar and a pale green pump bottle of cleanser on a wet glass shelf against a pale blue wall')
        }, { variant: { tone: 'muted', layout: 'media-start', height: 'screen' }, overrides: { container: { base: { 'var:copyShare': 6 } }, figure: { phone: { aspectRatio: '5/4' } }, media: { base: { objectPosition: '50% 70%' }, phone: { objectPosition: '50% 12%' } } }, slots: { products: [shelf(b, 3, 3, { tone: 'plain' })] } }),
        // The routine is the way through the shop: each step leads to what it uses, and the serum's page shows the full
        // ingredient list and both sizes beside the price.
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Morning and evening',
          lead: 'Cleanse, add the serum if you use one, then moisturise.',
          steps: [
            { icon: 'droplet', title: 'Cleanse', description: 'Massage a small amount of gel cleanser onto damp skin and rinse with water.', linkLabel: 'Cleanse and tone', link: collectionRoute('cleanse-and-tone') },
            { icon: 'sparkle', title: 'Treat (optional)', description: 'Press a few drops of the daily serum into clean skin. In 15 ml or 30 ml.', linkLabel: 'See the daily serum', link: productRoute('daily-serum') },
            { icon: 'sun', title: 'Moisturise', description: 'Finish with a layer of the unscented daily cream, morning and night.', linkLabel: 'Treat and moisturise', link: collectionRoute('treat-and-moisturise') }
          ],
          actionLabel: 'The full routine guide',
          actionLink: pageLink('routine')
        }),
        b.place('shop.product-grid', { heading: 'Everything we make', lead: '', linkLabel: 'Shop all', link: SHOP_LINK, source: 'manual', pageSize: 8, showBadge: true }, { variant: { tone: 'muted' } }),
        b.place('blog.posts', { collection: GUIDES, eyebrow: 'Guides', heading: 'Notes on using it well', lead: 'Reading a label, building a routine and trying something new.', count: 3, showDate: false, showAuthor: false }, { variant: { layout: 'grid' } }),
        signupBand(b, { heading: 'New products, by email', lead: 'A short email when something new is made.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every product at {siteName}.' }, (b) => shopPage(b, { lead: 'Skin care, body care and lips.' })),
      collectionKitPage('cleanse-and-tone', 'Cleanse and tone', 'A gel cleanser and a water-based toner for every day, and a clay mask for once a week.', 'Cleansers, toners and masks from {siteName}.'),
      collectionKitPage('treat-and-moisturise', 'Treat and moisturise', 'A daily serum and a daily cream, after cleansing, morning and evening.', 'Serums and moisturisers from {siteName}.'),
      collectionKitPage('body-and-lips', 'Body and lips', 'A body oil, a hand balm and a lip balm.', 'Body care from {siteName}.'),
      kitPage({ key: 'product-daily-serum', title: 'Daily serum', route: '/products/daily-serum/', description: 'The daily serum from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          category: { title: 'Treat and moisturise', handle: 'treat-and-moisturise' },
          choice: { note: 'The same serum in both sizes, with no fragrance added. The full ingredient list is in Details.', linkLabel: 'Ingredient guide', link: pageLink('ingredients') },
          facts: [
            { label: 'Size', value: '15 ml or 30 ml, in amber glass with a dropper' },
            { label: 'How to use', value: 'A few drops on clean skin, before moisturiser, morning and evening' },
            { label: 'Ingredients (INCI)', value: 'Aqua, Glycerin, Propanediol, Niacinamide, Sodium Hyaluronate, Panthenol, Xanthan Gum, Citric Acid, Phenoxyethanol' },
            { label: 'Fragrance', value: 'None added' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: 'Keep the cap on and store it away from direct sunlight. Patch test a new product on a small area first.',
          careTitle: 'Storage and use',
          moreHeading: 'Keep browsing'
        })
      ),
      kitPage({ key: 'routine', title: 'Routine', route: '/routine/', description: 'A simple skin care routine from {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Guide', heading: 'A simple routine', lead: 'Cleanse and moisturise, morning and evening, with a serum between them if you want one. A toner after cleansing is optional too, and the clay mask once a week.' }, campaign),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'In order',
          lead: '',
          steps: [
            { icon: 'droplet', title: 'Cleanse', description: 'Gel cleanser on damp skin. Massage, then rinse with water. If you use toner, a little now, with clean hands or a cotton pad.' },
            { icon: 'sparkles', title: 'Treat', description: 'Optional: a few drops of serum, pressed in.' },
            { icon: 'sun', title: 'Moisturise', description: 'A layer of daily moisturiser to finish.' }
          ],
          actionLabel: 'Shop the routine',
          actionLink: collectionRoute('treat-and-moisturise')
          // On the page's own ground, so the tinted title band above it ends where the steps begin.
        }),
        // The three products the steps name, to buy where they are read about.
        shelf(b, 3, 3),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Compare the products',
          lead: 'What each one is, how big it comes and when to use it.',
          caption: 'Products compared by step, size and use',
          table: table(['Product', 'Step', 'Sizes', 'Use'], [['Gel cleanser', 'Cleanse', '100 ml, 200 ml', 'Morning and evening'], ['Balancing toner', 'Cleanse (optional)', '100 ml, 200 ml', 'After cleansing'], ['Daily serum', 'Treat (optional)', '15 ml, 30 ml', 'Before moisturiser'], ['Daily moisturiser', 'Moisturise', '50 ml, 100 ml', 'Morning and evening'], ['Clay mask', 'Weekly', '75 ml', 'Ten minutes, then rinse']]),
          rowHeaders: true
        }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Using the routine',
          lead: '',
          items: [
            { question: 'Do I need every step?', answer: para('No. Start with a cleanser and a moisturiser, and add the others when you want to.') },
            { question: 'Can I use these on sensitive skin?', answer: para('Each product page lists every ingredient. Check the list against anything you know bothers your skin, and patch test first. For specific concerns, speak to a doctor or pharmacist.') }
          ]
        })
      ]),
      kitPage({ key: 'ingredients', title: 'Ingredients', route: '/ingredients/', description: 'How to read an ingredient list, and the lists at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Transparency', heading: 'Ingredients', lead: 'Every product page lists all of its ingredients, in the order the label does: the most first, the least last.', image: sampleImage('kindred-texture', 'A cream swatch and a clear gel swatch on a clay tile') }, campaign),
        // The product lists in the sample catalogue are sample text: a merchant replaces each with the exact list printed on
        // the real product's label.
        b.place('content.text', {
          eyebrow: '',
          heading: 'How to read a list',
          body: ['Ingredients appear in descending order of amount, down to one per cent. Below that, they can appear in any order.', 'Names are in INCI, the international naming system, so Aqua is water and Glycerin is glycerine.', 'If a list here ever differs from the label on the product you receive, go by the label, and tell us so we can correct the page.']
        }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'What common ingredients do',
          lead: 'Their job in the formula, in the terms used on labels.',
          caption: 'Ingredient, INCI name and function in the formula',
          table: table(['Ingredient', 'INCI name', 'Function'], [['Water', 'Aqua', 'Solvent'], ['Glycerine', 'Glycerin', 'Humectant'], ['Vitamin B3', 'Niacinamide', 'Skin conditioning'], ['Hyaluronic acid salt', 'Sodium Hyaluronate', 'Humectant'], ['Pro-vitamin B5', 'Panthenol', 'Skin conditioning'], ['Phenoxyethanol', 'Phenoxyethanol', 'Preservative']]),
          rowHeaders: false
        }, muted)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The label behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small label that says what is in it', lead: '{siteName} makes a few skin and body care products and describes them plainly.', image: sampleImage('kindred-story', 'A bright workroom bench with glass jars, wooden spoons and drying herbs') }, campaign),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'Few products, used well',
          body: ['We would rather make a few products we use ourselves than a long range. Each one is made in small batches and tested for how it feels before it is sold.', 'We write the label first, then the web page, and the two always match.'],
          points: [{ text: 'Small batches, short range' }, { text: 'Full ingredient lists everywhere' }, { text: 'Glass and aluminium packaging' }],
          image: sampleImage('kindred-texture', 'A cream swatch and a clear gel swatch on a clay tile'),
          actionLabel: 'See the shop',
          actionLink: SHOP_LINK,
          linkLabel: ''
        }, { variant: { layout: 'media-end' } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) =>
        deliveryPage(b, {
          intro: 'How orders arrive, and what to do if something is not right.',
          items: [
            { question: 'Can I return a product I have opened?', answer: 'Our returns policy, shown at checkout, says whether opened skin care can come back. If something does not suit you, email us and we will help.' },
            { question: 'What if something arrives damaged?', answer: 'Email us a photograph and your order number and we will reply with what to do next.' }
          ]
        })
      ),
      ...sampleProductPages(KINDRED_FORM_SHOP, ['daily-serum'], {
        'gel-cleanser': {
          note: 'Rinses clean and suits morning and evening.',
          facts: [
            { label: 'How to use', value: 'Massage onto damp skin, then rinse with water' },
            { label: 'Ingredients (INCI)', value: 'Aqua, Glycerin, Decyl Glucoside, Coco-Glucoside, Xanthan Gum, Panthenol, Citric Acid, Phenoxyethanol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'balancing-toner': {
          note: 'Optional, after cleansing and before serum.',
          facts: [
            { label: 'How to use', value: 'Press onto clean skin with hands or a cotton pad' },
            { label: 'Ingredients (INCI)', value: 'Aqua, Glycerin, Propanediol, Panthenol, Allantoin, Citric Acid, Phenoxyethanol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'daily-moisturiser': {
          note: 'The same cream in both sizes, with no fragrance added.',
          facts: [
            { label: 'How to use', value: 'Smooth over face and neck, morning and night' },
            { label: 'Ingredients (INCI)', value: 'Aqua, Glycerin, Caprylic/Capric Triglyceride, Butyrospermum Parkii Butter, Cetearyl Alcohol, Glyceryl Stearate, Tocopherol, Phenoxyethanol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'clay-mask': {
          note: 'For once a week.',
          facts: [
            { label: 'How to use', value: 'Leave on for ten minutes, then rinse' },
            { label: 'Ingredients (INCI)', value: 'Aqua, Kaolin, Glycerin, Illite, Xanthan Gum, Panthenol, Phenoxyethanol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'body-oil': {
          note: 'A little goes a long way on damp skin.',
          facts: [
            { label: 'How to use', value: 'Smooth over damp skin after a shower' },
            { label: 'Ingredients (INCI)', value: 'Helianthus Annuus Seed Oil, Simmondsia Chinensis Seed Oil, Squalane, Tocopherol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'hand-balm': {
          note: 'Pocket size, with no fragrance added.',
          facts: [
            { label: 'How to use', value: 'Warm a little between the palms' },
            { label: 'Ingredients (INCI)', value: 'Butyrospermum Parkii Butter, Helianthus Annuus Seed Oil, Cera Alba, Tocopherol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'lip-balm': {
          note: 'Pocket size, with no fragrance added.',
          facts: [
            { label: 'How to use', value: 'Apply as often as you like' },
            { label: 'Ingredients (INCI)', value: 'Ricinus Communis Seed Oil, Cera Alba, Butyrospermum Parkii Butter, Tocopherol' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        }
      }),
      searchKitPage('Search {siteName}.'),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) =>
        contactPage(b, { lead: 'Questions about an ingredient, a size or an order? Write to us and we will reply by email.', email: 'hello@kindredform.example', extra: [{ icon: 'clock', label: 'Replies', value: 'By email, on working days' }] })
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
            title: 'How to read an ingredient list',
            publishedAt: '2026-10-14',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Order matters, names are in Latin and English, and the first few lines tell you most.',
            featuredImage: sampleRef('kindred-texture'),
            body: ['A list is written from the greatest amount to the least. The first five or so ingredients make up most of a product.', '## Names', 'Water is Aqua. Glycerin is glycerine. Plant oils are listed by their Latin names, often with a common name in brackets.', '## Using the list', 'Look for anything you already know does not suit you, and patch test a new product before using it all over.', 'The [daily serum](/products/daily-serum/) lists all of its ingredients on its page, in the label’s order.'].join('\n\n')
          },
          {
            title: 'Building a simple routine',
            publishedAt: '2026-09-22',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Start with a cleanser and a moisturiser. Add only when you miss something.',
            featuredImage: sampleRef('kindred-story'),
            body: ['A routine you can keep is better than a long one you cannot.', '## Start small', 'Cleanse and moisturise, morning and evening, for a few weeks.', '## Then add one thing at a time', 'Introduce a serum or a mask on its own, so you can tell how your skin gets on with it.', 'Start with the [gel cleanser and toner](/collections/cleanse-and-tone/), then the [serum and moisturiser](/collections/treat-and-moisturise/).'].join('\n\n')
          },
          {
            title: 'Patch testing a new product',
            publishedAt: '2026-08-30',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Try a little on the inside of your forearm and wait a day before it goes on your face.',
            featuredImage: sampleRef('kindred-moisturiser'),
            body: ['Before a new product goes on your face, try a little where the skin is less visible.', '## How', 'Apply a small amount to the inside of your forearm, leave it for a day and watch for redness or itching. If anything bothers you, rinse it off and stop using it.', 'If a reaction is severe, speak to a doctor or pharmacist.', 'The unscented daily moisturiser and the rest of [Treat and moisturise](/collections/treat-and-moisturise/) can be tried this way.'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) =>
      shopHeader(b, [
        { label: 'Shop', link: SHOP_LINK },
        { label: 'Cleanse', link: collectionRoute('cleanse-and-tone') },
        { label: 'Treat', link: collectionRoute('treat-and-moisturise') },
        { label: 'Body', link: collectionRoute('body-and-lips') },
        { label: 'Ingredients', link: pageLink('ingredients') }
      ], { navPosition: 'centred' }),
    footer: (b) =>
      shopFooter(b, {
        tagline: 'Simple skin and body care, with every ingredient listed.',
        shop: [
          { label: 'All products', link: SHOP_LINK },
          { label: 'Cleanse and tone', link: collectionRoute('cleanse-and-tone') },
          { label: 'Treat and moisturise', link: collectionRoute('treat-and-moisturise') },
          { label: 'Body and lips', link: collectionRoute('body-and-lips') }
        ],
        help: [
          { label: 'Routine guide', link: pageLink('routine') },
          { label: 'Ingredients', link: pageLink('ingredients') },
          { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        about: [{ label: 'About', link: pageLink('about') }, { label: 'Guides', link: collectionLink('guides') }],
        contactEmail: 'hello@kindredform.example'
      })
  }
);
