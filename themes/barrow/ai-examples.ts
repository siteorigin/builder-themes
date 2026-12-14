/**
 * Barrow's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are for shops of every kind, with no invented proof: no ratings, no counts, no urgency, and
 * no price, stock level or delivery time, which belong to the store.
 */
import { sizeChart } from './defaults';
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const BARROW_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-shop',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'shop', 'store', 'opening', 'campaign', 'collection', 'new'],
    description: 'Shop opening: one headline and one route on a wide, dark picture of what the shop sells. A Product grid in its Shelf layout follows, with no heading',
    variants: { layout: 'stage', tone: 'inverse' },
    props: { eyebrow: '', heading: 'Pans for everyday cooking', lead: 'Pots, pans and the lids that go with them.', primaryLabel: 'Shop all cookware', primaryLink: '/shop/', secondaryLabel: '', secondaryLink: '', image: NO_IMAGE }
  },
  {
    id: 'collections-by-category',
    componentId: 'shop.collection-grid',
    keywords: ['categories', 'collections', 'shop by', 'browse', 'departments', 'shop'],
    description: 'The categories of a shop as a directory: a small picture, the name and what is in each',
    props: { heading: 'Shop by category', lead: '' }
  },
  {
    id: 'collection-category-links',
    componentId: 'shop.collection-grid',
    keywords: ['category links', 'sibling categories', 'other categories', 'collection page', 'category page', 'subnav'],
    description: 'Under a category page’s title, on the same soft ground: every category as a link, the one shown marked as current',
    variants: { layout: 'links', tone: 'muted' },
    props: { heading: '', lead: '', navLabel: 'Categories' }
  },
  {
    id: 'products-new-in',
    componentId: 'shop.product-grid',
    keywords: ['products', 'new in', 'latest', 'featured', 'bestsellers', 'grid', 'shop'],
    description: 'A home page preview: four products from the store in whole rows, with Shop all beside the heading and no Show more',
    props: { heading: 'From the shop', lead: '', linkLabel: 'Shop all', link: '/shop/', pageSize: 4, fullRows: true, showBadge: true }
  },
  {
    id: 'products-shelf-chosen',
    componentId: 'shop.product-grid',
    keywords: ['shelf', 'reorder', 'order', 'chosen', 'campaign', 'picture', 'window', 'home'],
    description: 'A home page shelf under the campaign: the products the owner chooses, edge to edge in the order chosen, with no heading. A campaign picture belongs to one product, named by the last part of its address in Product it shows, and stands beside that product wherever it is placed among the ones shown (the first five here); reorder the chosen products rather than the picture, and leave prices and links to the store',
    variants: { layout: 'shelf' },
    props: { heading: '', lead: '', linkLabel: '', source: 'manual', pageSize: 5, showBadge: true, picture: NO_IMAGE, pictureProduct: '' }
  },
  {
    id: 'collection-page-products',
    componentId: 'shop.product-grid',
    keywords: ['collection', 'category', 'filters', 'sort', 'catalogue', 'all products'],
    description: 'A category page body: sorting and filters in a toolbar above the products, the applied filters and a count under it',
    props: { heading: '', lead: '', pageSize: 12, showBadge: true }
  },
  {
    id: 'product-details-page',
    componentId: 'shop.product-details',
    keywords: ['product', 'product page', 'details', 'buy', 'options', 'size', 'colour', 'add to cart'],
    description: 'A product page: a breadcrumb back to the category, gallery, price, the options with the fact that decides them right under them, the buy button with one delivery line, then the description, the facts and delivery, returns and care as rows that open. Never invent delivery times or costs',
    props: {
      trail: [{ label: 'Shop', link: '/shop/' }, { label: 'Workwear', link: '/collections/workwear/' }],
      choiceNote: 'A relaxed fit, cut to layer over a knit.',
      choiceLinkLabel: 'Size guide',
      choiceLink: '/size-and-care/',
      buyNote: 'Delivery options and costs are shown at checkout.',
      buyLinkLabel: 'Delivery and returns',
      buyLink: '/delivery-and-returns/',
      soldOutLabel: 'Browse the rest of Workwear',
      notes: [
        { title: 'Delivery', body: 'Delivery options, costs and times for your address are shown at checkout.' },
        { title: 'Returns', body: 'How to start a return, and how long you have, are on the Delivery and returns page.' },
        { title: 'Care', body: 'Machine wash cool, then dry flat or tumble on low.' }
      ]
    }
  },
  {
    id: 'delivery-returns-faq',
    componentId: 'faq.list',
    keywords: ['delivery', 'shipping', 'returns', 'refunds', 'faq', 'help', 'policy'],
    description: 'Questions about delivery and returns, answered with what checkout shows, with no figures invented',
    props: {
      eyebrow: 'Help',
      heading: 'Delivery and returns',
      initial: 'first',
      items: [
        { question: 'How much is delivery?', answer: [{ type: 'p', spans: [{ text: 'Delivery options and prices for your address are shown at checkout.' }] }] },
        { question: 'How do I return something?', answer: [{ type: 'p', spans: [{ text: 'Email us with your order number. Our returns policy, shown at checkout, says how long you have.' }] }] }
      ]
    }
  },
  {
    id: 'size-table',
    componentId: 'data.table',
    keywords: ['size', 'size chart', 'fit', 'measurements', 'table', 'compare', 'dimensions'],
    description: 'A shirt size chart with row headings and a switch to read centimetres in inches',
    variants: { layout: 'run' },
    props: sizeChart()
  },
  {
    id: 'steps-routine',
    componentId: 'content.steps',
    keywords: ['routine', 'steps', 'how to', 'guide', 'preparation', 'brew', 'use', 'care'],
    description: 'An ordered routine with an icon for each product',
    variants: { marker: 'icons' },
    props: { eyebrow: 'How to use', heading: 'Three steps', lead: '', steps: [{ icon: 'droplet', title: 'Cleanse', description: 'Massage onto damp skin and rinse.' }, { icon: 'sparkles', title: 'Treat', description: 'Press a few drops into clean skin.' }, { icon: 'sun', title: 'Moisturise', description: 'Finish with a layer of cream.' }], actionLabel: '', actionLink: { type: 'none', target: '' } }
  },
  {
    id: 'story-media',
    componentId: 'content.media',
    keywords: ['about', 'story', 'brand', 'materials', 'craft', 'process', 'picture', 'image'],
    description: 'A short brand or material story beside a picture, ending at the products; the body says what it is made of, where and how, in plain words',
    variant: 'media-end',
    props: { eyebrow: 'The materials', heading: 'Two cloths for summer', body: ['We cut the same relaxed shirt in two cloths.'], points: [{ label: 'Cotton', text: 'Smooth, with a close weave.' }, { label: 'Linen', text: 'A little texture, with more room for air.' }], image: NO_IMAGE, actionLabel: 'See the shop', actionLink: '/shop/', linkLabel: '' }
  },
  {
    id: 'cta-contact-shop',
    componentId: 'cta.banner',
    keywords: ['cta', 'banner', 'contact', 'question', 'help', 'closing'],
    description: 'A closing banner inviting a question about a product or an order',
    variant: 'inverse',
    props: { eyebrow: 'Choosing a size', heading: 'Between sizes?', lead: 'Tell us which piece you’re considering and how you want it to fit.', primaryLabel: 'Ask the shop', primaryLink: '/contact/' }
  }
];
