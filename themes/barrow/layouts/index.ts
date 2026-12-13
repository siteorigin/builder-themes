/**
 * Barrow's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 * The rest are the pages a shop adds: a shop front, a category, a product, delivery and returns, size and care, guides.
 * None names a price, a stock level or a delivery time: those belong to the store.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { brewSheet, careNotes, defaultItems, sizeChart } from '../defaults';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props }, campaign);

const muted = { variant: { tone: 'muted' } };
/** The campaign panel heads a shop's own pages, as it does in the kits. */
const campaign = { variant: { tone: 'campaign' } };

/** The other categories, as links that belong to a category page's title, and the category's own products. */
const categories = (b: ContentBuilder, layout: 'links' | 'list') => b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Categories' }, { variant: { layout, tone: 'plain' } });
const listing = (b: ContentBuilder, variant: Record<string, string>) => b.place('shop.product-grid', { heading: '', pageSize: 12 }, { variant, slots: { filters: [b.place('shop.collection-filters')] } });

const ctaLinks = { primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: { type: 'none', target: '' } };
const question = (question: string, text: string) => ({ question, answer: [{ type: 'p', spans: [{ text }] }] });

/** Plans here describe work done at the counter, with a route to request a quote. */
const repairs = () => defaultItems('pricing.plans', 'plans', (_, i) => ({
  image: sampleImage(['alder-twill', 'alder-measure', 'alder-story'][i]),
  actionLabel: ['Ask about a mend', 'Book a fitting', 'Discuss a rework'][i],
  actionLink: pageLink('contact')
}));

export const BARROW_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, a grid of what you offer beside the products, and a passage of text on a soft background.', category: 'services', tags: ['services', 'what we do', 'offer'] }, (b) => [
    intro(b),
    b.place('features.grid'),
    b.place('content.text', {
      eyebrow: 'At the counter', heading: 'Bring a piece in', body: 'Send a picture of the loose seam or broken fastening first. We’ll tell you what to bring.',
      linkLabel: 'Ask about a repair', link: pageLink('contact')
    }, { variant: { layout: 'notice', tone: 'muted' } })
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture, and what you care about.', category: 'about', tags: ['about', 'story', 'who we are', 'brand'] }, (b) => [
    intro(b),
    b.place('content.media', {
      eyebrow: 'Our story', heading: 'At the cutting table',
      body: 'We start with a roll of cloth. Before we cut a run of shirts, we make one and wear it around the workroom.',
      points: [], image: sampleImage('alder-story'), caption: 'Threads and cloth for the next run.',
      linkLabel: 'See the collection', link: pageLink('shop')
    }, { variant: { layout: 'media-end', width: 'edge' } }),
    b.place('team.grid', { heading: 'On the shop floor', lead: 'The people who fit, finish and pack your order.' }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch, and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'Repair, fitting and rework options with pictures, a route to a quote and answers to common questions.', category: 'pricing', tags: ['pricing', 'plans', 'prices', 'packages'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { plans: repairs() }),
    b.place('faq.list', {
      heading: 'Questions about pricing',
      items: [
        question('What goes into a quote?', 'We look at the fabric, any fastenings that need replacing and how much of the piece has to come apart to get to the repair.'),
        question('Can I combine two jobs?', 'Yes. Show us both when you bring the garment in so we can plan the work together.')
      ]
    }, { variant: { layout: 'stacked', tone: 'muted' } })
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'A help desk with a search box for the questions and their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    intro(b),
    b.place('faq.list', { heading: 'Before you order', searchLabel: 'Search questions and answers', exclusive: true }, { variant: { layout: 'directory', spacing: 'compact' } }),
    b.place('cta.banner', { heading: 'Still looking?', eyebrow: '', lead: 'Send us your question and the name of the item.', primaryLabel: 'Contact the shop', primaryLink: pageLink('contact') }, { variant: { layout: 'line', width: 'full' } })
  ]),

  // Shop pages.
  pageLayout({ id: 'shop-home', name: 'Home: shop', description: 'A campaign joined to a shelf of products, the departments, a short story and a newsletter.', category: 'home', tags: ['home', 'shop', 'store', 'retail', 'ecommerce'] }, (b) => [
    b.place('hero.split', { primaryLabel: 'Shop now', primaryLink: pageLink('shop'), secondaryLabel: '', secondaryLink: { type: 'none', target: '' }, image: sampleImage('alder-hero') }, { variant: { tone: 'inverse', layout: 'stage' }, overrides: { media: { base: { objectPosition: '50% 11%' } } } }),
    b.place('shop.product-grid', { heading: '', lead: '', linkLabel: '', source: 'manual', pageSize: 6, showBadge: true }, { variant: { layout: 'shelf' } }),
    b.place('shop.collection-grid', { heading: 'Departments', lead: '' }, { variant: { layout: 'board' } }),
    b.place('content.media', { eyebrow: 'Inside the weave', image: sampleImage('alder-fabric'), phoneOrder: 'image', actionLabel: 'Shop now', actionLink: pageLink('shop'), linkLabel: 'About us', link: pageLink('about') }),
    b.place('layout.section', {}, { variant: { spacing: 'compact', tone: 'muted' }, slots: { content: [b.place('block.signup', { endpoint: '', accessKey: '', headingLevel: 'h2' }, { variant: { tone: 'muted' }, overrides: { inner: { base: { paddingBlock: '0px', paddingInline: '0px' } } } })] } })
  ]),
  pageLayout({ id: 'shop-all', name: 'Shop: all products', description: 'The categories, then every product with sorting and filters.', category: 'other', tags: ['shop', 'catalogue', 'products', 'all products'] }, (b) => [
    intro(b, { heading: 'Shop' }),
    b.place('shop.collection-grid', { heading: '' }),
    b.place('shop.product-grid', { heading: 'All products', pageSize: 12 }, { slots: { filters: [b.place('shop.collection-filters')] } })
  ]),
  pageLayout({ id: 'shop-collection', name: 'Shop: category', description: 'A category page: the title, then filters and sorting in a row above the products. Place it at /collections/<handle>/ to show that collection.', category: 'other', tags: ['collection', 'category', 'products', 'filters'] }, (b) => [
    b.place('intro.page', { eyebrow: 'Collection', heading: '{pageTitle}', lead: '', showBreadcrumbs: true }, campaign),
    b.place('shop.product-grid', { heading: '', pageSize: 12 }, { slots: { filters: [b.place('shop.collection-filters')] } })
  ]),
  pageLayout({ id: 'shop-collection-cover', name: 'Shop: category on a picture', description: 'A category page whose title stands on a picture across the page, with the other categories under it and four products to a row. Place it at /collections/<handle>/ to show that collection.', category: 'other', tags: ['collection', 'category', 'campaign', 'fashion'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', showBreadcrumbs: true, image: sampleImage('alder-layers') }, { variant: { layout: 'cover' }, slots: { under: [categories(b, 'links')] } }),
    listing(b, { layout: 'default' })
  ]),
  pageLayout({ id: 'shop-collection-column', name: 'Shop: category beside its products', description: 'A category page with the title and the categories in a column that stays in view, beside two large products to a row. Place it at /collections/<handle>/ to show that collection.', category: 'other', tags: ['collection', 'category', 'furniture', 'large pictures'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', showBreadcrumbs: true }, { variant: { layout: 'rail', tone: 'default' }, overrides: { container: { base: { 'var:copyShare': 3 } } }, slots: { under: [categories(b, 'list')], beside: [listing(b, { layout: 'two-columns', tone: 'plain' })] } })
  ]),
  pageLayout({ id: 'shop-collection-halves', name: 'Shop: category beside a picture', description: 'A category page that opens with a picture beside the title and the other categories. Place it at /collections/<handle>/ to show that collection.', category: 'other', tags: ['collection', 'category', 'beauty', 'picture'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', showBreadcrumbs: true, image: sampleImage('kindred-drop') }, { variant: { layout: 'media-start' }, slots: { under: [categories(b, 'list')] } }),
    listing(b, { layout: 'default' })
  ]),
  pageLayout({ id: 'shop-collection-wall', name: 'Shop: category as a wall', description: 'A category page with its title across the page over products that run edge to edge. Place it at /collections/<handle>/ to show that collection.', category: 'other', tags: ['collection', 'category', 'bold', 'edge to edge'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', showBreadcrumbs: true }, { variant: { layout: 'wide' }, slots: { under: [categories(b, 'links')] } }),
    listing(b, { layout: 'wall' })
  ]),
  pageLayout({ id: 'shop-product', name: 'Shop: product', description: 'A product page: gallery, price, options and purchase with the delivery line under it, the facts, delivery and returns as rows that open, and the categories to keep browsing. Place it at /products/<handle>/ to show that product.', category: 'other', tags: ['product', 'details', 'purchase', 'buy'] }, (b) => {
    const facts = b.place('block.facts', { heading: 'Details', headingLevel: 'h2' });
    return [
      b.place('shop.product-details', { trail: [{ id: 'step-shop', label: 'Shop', link: pageLink('shop') }], buyLinkLabel: 'Delivery and returns', buyLink: pageLink('delivery-and-returns'), soldOutLabel: 'Browse the shop',
        notes: [
          { id: 'note-delivery', title: 'Delivery', body: 'You choose how your order is delivered at checkout, where the options and their cost for your address are shown before you pay.', linkLabel: '', link: { type: 'none', target: '' } },
          { id: 'note-returns', title: 'Returns', body: 'Email us with your order number to start a return. Our returns policy, shown at checkout, says how long you have.', linkLabel: 'Delivery and returns', link: pageLink('delivery-and-returns') }
        ] }, { slots: { details: [facts] } }),
      b.place('shop.collection-grid', { heading: 'Keep browsing', lead: '' })
    ];
  }),
  pageLayout({ id: 'shop-search', name: 'Shop: search', description: 'Product search with suggestions and results. Place it at /search/.', category: 'other', tags: ['search', 'find', 'products'] }, (b) => [
    b.place('shop.search', { heading: 'Search the shop', headingLevel: 'h1' }),
    b.place('shop.collection-grid', { heading: 'Or browse by category', lead: '' }, muted)
  ]),
  pageLayout({ id: 'help-index', name: 'Find a page', description: 'Search the words on the site and offer direct links to shop policies and help. Use Shop search for products and prices.', category: 'other', tags: ['search', 'help', 'pages', 'support'] }, (b) => [
    b.place('site.search', {
      eyebrow: 'Help', heading: '{pageTitle}', headingLevel: 'h1', lead: 'Look up a page by its title or a few words from it.',
      label: 'Search pages and guides', shortcutLabel: 'Quick links',
      shortcuts: [
        { label: 'Delivery and returns', link: pageLink('delivery') },
        { label: 'Size and care', link: pageLink('size-and-care') },
        { label: 'Contact us', link: pageLink('contact') }
      ]
    }, { variant: { layout: 'counter' } })
  ]),
  pageLayout({ id: 'delivery', name: 'Delivery and returns', description: 'How delivery and returns work, as questions and answers, with a place to say who to contact. The figures come from the store, never from this page.', category: 'other', tags: ['delivery', 'shipping', 'returns', 'policy', 'help'] }, (b) => [
    intro(b, { eyebrow: 'Help', heading: 'Delivery and returns' }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How it works',
      linkLabel: 'Ask about an order', link: pageLink('contact'),
      body: [
        'Delivery options and prices for your address are shown at checkout, before you pay, so the cost you see there is the one that applies to your order.',
        'To send something back, email us with your order number. Our returns policy, shown at checkout, says how long you have.'
      ]
    }),
    b.place('faq.list', {
      heading: 'Delivery, returns and orders', initial: 'first',
      items: [
        question('Where do you deliver?', 'Enter your address at checkout. If you don’t see a delivery option, ask us about the destination.'),
        question('What if I gave the wrong address?', 'Send us your order number and the correction straight away. We’ll check whether the parcel has left.'),
        question('What if something is missing?', 'Let us know which items you received. Keep the packaging until we’ve checked your order.')
      ]
    }, muted),
    b.place('cta.banner', { eyebrow: 'Order help', heading: 'Still have a question?', lead: 'If you’ve already ordered, include the order number in your message.', primaryLabel: 'Ask the shop', primaryLink: pageLink('contact') }, { variant: { layout: 'line', width: 'full' } })
  ]),
  pageLayout({ id: 'size-and-care', name: 'Size and care', description: 'A size or specification table, care by material, and the fit questions people ask.', category: 'other', tags: ['size', 'fit', 'care', 'materials', 'dimensions'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: 'Size and care', lead: '' }, { variant: { layout: 'rail', tone: 'default' }, slots: { beside: [b.place('data.table', sizeChart(), { variant: { layout: 'run' } })] } }),
    b.place('features.grid', careNotes(), { variant: { cards: 'pictures', tone: 'muted' } }),
    b.place('faq.list', {
      heading: 'Fit questions',
      items: [
        question('Should I measure myself or the garment?', 'For flat measurements, button a similar garment and lay it on a table. Measure from seam to seam.'),
        question('What if I’m between sizes?', 'Compare the chest and sleeve measurements with an item you wear. Allow room for any layers underneath.')
      ]
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'guide', name: 'Guide', description: 'A how-to page: the title beside a picture, the steps and a comparison table, ending with the products it uses.', category: 'other', tags: ['guide', 'how to', 'steps', 'routine', 'brewing'] }, (b) => [
    b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', image: sampleImage('ember-bloom') }, { variant: { layout: 'media-start' } }),
    b.place('content.steps', {}, muted),
    b.place('data.table', brewSheet()),
    b.place('shop.product-grid', { heading: 'What you need', pageSize: 4 }, muted)
  ]),
  pageLayout({ id: 'guides', name: 'Guides', description: 'An introduction, then the latest guides from the site’s editorial collection in a grid.', category: 'blog', tags: ['guides', 'journal', 'articles', 'stories', 'blog'] }, (b) => [
    intro(b),
    b.place('blog.posts', { heading: '', count: 6 }, { variant: { layout: 'grid' } })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How we use your information',
      linkLabel: 'Contact the shop', link: pageLink('contact'),
      body: [
        '### Who we are',
        '{siteName} runs this shop and decides how the information you give it is used. Write to us through the contact page about anything here.',
        '### What we collect',
        'The details an order needs: your name, your address, your email and what you bought. If you send a message through the site, we keep the message and the address to answer it.',
        '### How long we keep it',
        'Order records are kept for as long as tax and consumer law asks. Messages are deleted once the question is settled. You can ask for a copy of what we hold, or for it to be removed.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'landing', name: 'Landing page', description: 'A focused page for one product or offer: an opening, the steps, the products, questions and one call to action. No shared menu.', category: 'landing', tags: ['landing', 'campaign', 'offer', 'launch'], showHeader: false }, (b) => [
    b.place('hero.split', { primaryLabel: 'See the products', primaryLink: { type: 'anchor', target: 'products' }, secondaryLabel: '', image: sampleImage('alder-hero') }, { variant: { tone: 'inverse', layout: 'stage' }, overrides: { media: { base: { objectPosition: '50% 11%' } } } }),
    b.place('content.steps', {
      heading: 'Check the fit', lead: 'Use a similar shirt you like. Button it, lay it flat and tick off each measurement.',
      steps: [
        { title: 'Chest', description: 'Take the tape across the front, just below the sleeves.' },
        { title: 'Length', description: 'Measure down the back from the collar seam to the hem.' },
        { title: 'Sleeve', description: 'Measure from the shoulder seam to the end of the cuff.' }
      ],
      actionLabel: 'See the size chart', actionLink: pageLink('size-and-care')
    }, { variant: { marker: 'checklist' } }),
    b.place('shop.product-grid', { heading: 'The products', pageSize: 4 }, { anchor: 'products' }),
    b.place('faq.list', { initial: 'first' }, { variant: { tone: 'muted', spacing: 'compact' } }),
    b.place('cta.banner', { eyebrow: '', heading: 'Take another look', lead: '', primaryLabel: 'Back to the products', primaryLink: { type: 'anchor', target: 'products' } }, { variant: { tone: 'inverse', layout: 'line', width: 'full' } })
  ])
];
