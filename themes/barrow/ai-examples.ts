/**
 * Barrow's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are for shops of every kind, with no invented proof: no ratings, no counts, no urgency, and
 * no price, stock level or delivery time, which belong to the store.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const BARROW_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-shop',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'shop', 'store', 'opening', 'campaign', 'collection', 'new'],
    description: 'Shop opening: a picture beside one headline and one route into a category, short enough that the categories show below it',
    variant: 'muted',
    props: { eyebrow: 'Autumn', heading: 'Everyday clothes in natural fibres', lead: 'A cotton-twill overshirt, merino and lambswool knits, and the things that go with them.', primaryLabel: 'Shop workwear', primaryLink: '/collections/workwear/', secondaryLabel: '', secondaryLink: '', image: NO_IMAGE }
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
    id: 'product-facts',
    componentId: 'block.facts',
    keywords: ['facts', 'specifications', 'dimensions', 'materials', 'ingredients', 'origin', 'details', 'size'],
    description: 'The facts a buyer needs, each on its own row: dimensions and material for homeware, ingredients and size for skin care, origin and roast for coffee',
    props: { heading: 'Details', items: [{ label: 'Material', value: 'Solid oak, oiled', link: { type: 'none', target: '' } }, { label: 'Dimensions', value: '120 cm wide, 60 cm deep, 40 cm high', link: { type: 'none', target: '' } }, { label: 'Care', value: 'Wipe with a damp cloth; re-oil once a year', link: { type: 'none', target: '' } }] }
  },
  {
    id: 'delivery-returns-faq',
    componentId: 'faq.list',
    keywords: ['delivery', 'shipping', 'returns', 'refunds', 'faq', 'help', 'policy'],
    description: 'Questions about delivery and returns, answered from the store’s settings, with no figures invented',
    props: {
      eyebrow: 'Help',
      heading: 'Delivery and returns',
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
    description: 'A size or comparison table with row headings',
    props: { eyebrow: '', heading: 'Sizes', lead: 'Measurements in centimetres, taken flat.', caption: 'Chest and length by size', rowHeaders: true }
  },
  {
    id: 'steps-routine',
    componentId: 'content.steps',
    keywords: ['routine', 'steps', 'how to', 'guide', 'preparation', 'brew', 'use', 'care'],
    description: 'Steps for using a product, in order',
    props: { eyebrow: 'How to use', heading: 'Three steps', lead: '', steps: [{ icon: 'droplet', title: 'Cleanse', description: 'Massage onto damp skin and rinse.' }, { icon: 'sparkles', title: 'Treat', description: 'Press a few drops into clean skin.' }, { icon: 'sun', title: 'Moisturise', description: 'Finish with a layer of cream.' }], actionLabel: '', actionLink: { type: 'none', target: '' } }
  },
  {
    id: 'story-media',
    componentId: 'content.media',
    keywords: ['about', 'story', 'brand', 'materials', 'craft', 'process', 'picture', 'image'],
    description: 'A short brand or material story beside a picture, ending at the products',
    variant: 'media-end',
    props: { eyebrow: 'The materials', heading: 'Made from what lasts', body: ['Say what it is made of, where, and how, in plain words you can stand behind.'], points: [{ text: 'Where it is made' }, { text: 'What it is made of' }], image: NO_IMAGE, actionLabel: 'See the shop', actionLink: '/shop/', linkLabel: '' }
  },
  {
    id: 'signup-newsletter',
    componentId: 'block.signup',
    keywords: ['newsletter', 'signup', 'subscribe', 'email', 'updates', 'list'],
    description: 'A newsletter sign-up, not connected to a form service until the author connects it',
    props: { eyebrow: '', heading: 'New products, by email', lead: 'A short note when something new arrives.', endpoint: '', accessKey: '', submitLabel: 'Subscribe' }
  },
  {
    id: 'cta-contact-shop',
    componentId: 'cta.banner',
    keywords: ['cta', 'banner', 'contact', 'question', 'help', 'closing'],
    description: 'A closing banner inviting a question about a product or an order',
    variant: 'inverse',
    props: { heading: 'A question before you order?', lead: 'Write to us and we will reply by email.', primaryLabel: 'Contact us', primaryLink: '/contact/', secondaryLabel: '' }
  }
];
