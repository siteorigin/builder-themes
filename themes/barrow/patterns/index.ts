/**
 * Barrow's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults. None
 * names a price, a stock level or a delivery time: those come from the store.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { brewSheet, careNotes, defaultItems, sizeChart } from '../defaults';

const muted = { variant: { tone: 'muted' } };

export const BARROW_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'campaign-opening', name: 'Campaign opening', description: 'One headline on a campaign picture, joined to a shelf of six priced products.', category: 'hero', tags: ['hero', 'campaign', 'shop', 'shelf', 'products'] }, (b) => [
    b.place('hero.split', { primaryLabel: 'Shop now', primaryLink: pageLink('shop'), secondaryLabel: '', image: sampleImage('alder-hero') }, { variant: { tone: 'inverse', layout: 'stage' }, overrides: { media: { base: { objectPosition: '50% 11%' } } } }),
    b.place('shop.product-grid', { heading: '', lead: '', linkLabel: '', source: 'manual', pageSize: 6, showBadge: true }, { variant: { layout: 'shelf' } })
  ]),
  pattern({ id: 'shop-the-room', name: 'Shop the room', description: 'An uncropped picture with three numbered pieces. Choose a product for each or keep the short descriptions and link them to a page.', category: 'commerce', tags: ['home', 'lookbook', 'pins', 'shop'] }, (b) => [
    b.place('shop.lookbook', {
      eyebrow: 'The sitting room', heading: 'Start low', lead: 'One broad table, one reading light and a vase with room for a branch.',
      image: sampleImage('form-room'),
      products: [
        { name: 'Oak coffee table', x: 35, y: 78, note: '120 cm across', image: sampleImage('form-table') },
        { name: 'Floor lamp', x: 75, y: 13, note: '155 cm high', image: sampleImage('form-lamp') },
        { name: 'Stoneware vase', x: 51, y: 53, note: '34 cm high', image: sampleImage('form-vase') }
      ]
    })
  ]),
  pattern({ id: 'compare-sizes', name: 'Pieces to scale', description: 'Four pieces on one floor with their measurements below. Set the true width of each and the pictures keep their relative sizes.', category: 'commerce', tags: ['home', 'size', 'measurements', 'comparison'] }, (b) => [
    b.place('shop.lineup', {
      heading: 'How tall is the table?',
      lead: 'Low enough to sit below the seat of the stool. Here are all four pieces at the same scale.',
      items: [
        { name: 'Oak coffee table', image: sampleImage('form-piece-table'), width: 120, size: '32 cm high' },
        { name: 'Tall shelving', image: sampleImage('form-piece-shelf'), width: 40, size: '190 cm high' },
        { name: 'Oak stool', image: sampleImage('form-piece-stool'), width: 35, size: '46 cm high' },
        { name: 'Floor lamp', image: sampleImage('form-piece-lamp'), width: 38, size: '155 cm high' }
      ]
    }, { variant: { key: 'shown' } })
  ]),
  pattern({ id: 'compare-grinds', name: 'Compare two grinds', description: 'A sliding comparison of two pictures at the same scale, with a name for each and a shared caption.', category: 'hero', tags: ['comparison', 'slider', 'grind', 'coffee', 'details'] }, (b) => [
    b.place('hero.screenshot', {
      eyebrow: 'Grind guide', heading: 'From coarse to fine', lead: 'The plunger takes the larger pieces. Use the finer grind for an espresso machine.',
      image: sampleImage('ember-grind-coarse'), secondImage: sampleImage('ember-grind-fine'), firstLabel: 'Plunger', secondLabel: 'Espresso',
      compareLabel: 'Compare coffee grinds', caption: 'The same coffee at two settings, shown at the same scale.'
    }, { variant: { view: 'compare', layout: 'centered' } })
  ]),
  pattern({ id: 'between-pictures', name: 'Collection between two pictures', description: 'Show two ways to wear one piece, with a heading between them and four products underneath.', category: 'hero', tags: ['hero', 'collection', 'shirts', 'pictures', 'shelf'] }, (b) => [
    b.place('hero.centered', {
      eyebrow: 'The field shirt', heading: 'Buttoned up or worn open', lead: '', first: sampleImage('alder-buttoned'), last: sampleImage('alder-open'),
      primaryLabel: 'Shop shirts', primaryLink: pageLink('shop')
    }, {
      variant: { tone: 'muted', height: 'band' },
      slots: { products: [b.place('shop.product-grid', { heading: '', lead: '', linkLabel: '', source: 'manual', pageSize: 4, showBadge: true }, { variant: { layout: 'shelf' } })] }
    })
  ]),
  pattern({ id: 'opening-with-new-in', name: 'Opening with new products', description: 'A split opening, then the newest products in a four-column grid.', category: 'hero', tags: ['hero', 'products', 'new in'] }, (b) => [
    b.place('hero.split', { eyebrow: 'For the home', heading: 'Oak furniture and stoneware for everyday rooms', lead: 'A coffee table, a floor lamp and the pieces that go with them, each listed with its size, finish and care.', primaryLabel: 'Shop now', primaryLink: pageLink('shop'), secondaryLabel: '', image: sampleImage('form-room') }, { variant: { tone: 'muted', layout: 'media-start' } }),
    b.place('shop.product-grid', { heading: 'From the shop', linkLabel: 'Shop all', link: pageLink('shop'), pageSize: 4, fullRows: true })
  ]),

  // Content.
  pattern({ id: 'material-samples', name: 'Material samples', description: 'Three textures at close quarters beside the workroom photograph.', category: 'content', tags: ['details', 'swatches', 'materials', 'fabric'] }, (b) => [
    b.place('content.media', {
      eyebrow: 'In the workroom', heading: 'Three materials for autumn',
      body: 'Follow the thread from the cuff of a sweater to the stitching on the belt.',
      image: sampleImage('alder-story'),
      points: [
        { label: 'Twill', text: 'Cotton with a fine diagonal rib.', image: sampleImage('alder-twill') },
        { label: 'Merino', text: 'Wool in a close knit.', image: sampleImage('alder-knit') },
        { label: 'Leather', text: 'A single strip for the belt.', image: sampleImage('alder-leather') }
      ],
      linkLabel: 'Looking after each piece', link: pageLink('size-and-care')
    }, { variant: { layout: 'media-end', width: 'edge', points: 'rows' } })
  ]),
  pattern({ id: 'story-to-products', name: 'Story that leads to products', description: 'A short story beside a picture with a link to the shop, then a preview of the shop in whole rows, so the story ends at something to buy.', category: 'content', tags: ['story', 'editorial', 'shop the story', 'products'] }, (b) => [
    b.place('content.media', { eyebrow: 'Made for work', image: sampleImage('alder-fabric'), phoneOrder: 'image', actionLabel: 'See the shop', actionLink: pageLink('shop'), linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('shop.product-grid', { heading: 'From the shop', linkLabel: 'Shop all', link: pageLink('shop'), pageSize: 4, fullRows: true }, muted)
  ]),
  pattern({ id: 'featured-product', name: 'Featured product', description: 'One product large, with its picture, price and a link to its page.', category: 'content', tags: ['product', 'feature', 'spotlight'] }, (b) => [b.place('shop.product-card', {}, { variant: { layout: 'featured' } })]),
  pattern({ id: 'shop-counter', name: 'At the counter', description: 'Three illustrated cards for fitting, repairs and returns. Each can be moved or replaced on its own.', category: 'content', tags: ['counter', 'service', 'clothing', 'repairs', 'help'] }, (b) => [
    b.place('layout.section', {}, { variant: { layout: 'grid', spacing: 'compact' }, slots: { content: [
      b.place('block.feature', { headingLevel: 'h2', image: sampleImage('alder-measure'), icon: 'ruler', title: 'Find your size', badge: 'Fit', description: 'Lay a shirt flat and compare its measurements to the chart.', linkLabel: 'Size guide', link: pageLink('size-and-care') }, { variant: { shape: 'wide' } }),
      b.place('block.feature', { headingLevel: 'h2', image: sampleImage('alder-mend'), title: 'Bring in a repair', badge: 'Care', description: 'Send us a close-up of the seam or fastening before you visit.', linkLabel: 'Ask the shop', link: pageLink('contact') }, { variant: { shape: 'wide' } }),
      b.place('block.feature', { headingLevel: 'h2', image: sampleImage('alder-back'), icon: 'package', title: 'Send it back', badge: 'Orders', description: 'Keep the packaging and have your order number to hand.', linkLabel: 'Delivery and returns', link: pageLink('delivery-and-returns') }, { variant: { shape: 'wide' } })
    ] } })
  ]),
  pattern({ id: 'size-and-care-guide', name: 'Size and care guide', description: 'A size chart in centimetres and inches, then care by material.', category: 'content', tags: ['size', 'fit', 'care', 'materials'] }, (b) => [
    b.place('data.table', sizeChart(), { variant: { layout: 'run' } }),
    b.place('features.grid', careNotes(), { variant: { cards: 'pictures', tone: 'muted' } })
  ]),
  pattern({ id: 'tasting-weekend', name: 'Tasting weekend', description: 'A two-day programme with a link to each day and a place to ask about a session.', category: 'content', tags: ['events', 'shop', 'tasting', 'schedule', 'classes'] }, (b) => [
    b.place('content.schedule', {
      eyebrow: 'At the roastery', dayLinks: true,
      actionLabel: 'Ask about a tasting', actionLink: pageLink('contact')
    }, { variant: { layout: 'counter', tone: 'muted' } })
  ]),
  pattern({ id: 'care-by-material', name: 'Care by material', description: 'Fabric samples open a close-up and washing instructions. All three print together.', category: 'content', tags: ['fabric', 'tabs', 'swatches', 'care', 'clothing'] }, (b) => [
    b.place('tabs.showcase', {
      tabs: defaultItems('tabs.showcase', 'tabs', (_, i) => ({
        image: sampleImage(['alder-twill', 'alder-knit', 'alder-leather'][i])
      }))
    }, { variant: { layout: 'picture-first', navigation: 'swatches' } })
  ]),
  pattern({ id: 'illustrated-method', name: 'Illustrated method', description: 'Demonstrate a product in four steps. Follow one picture at a time or print the whole guide.', category: 'content', tags: ['how to', 'steps', 'recipe', 'guide', 'instructions'] }, (b) => [
    b.place('content.steps-media', {
      steps: defaultItems('content.steps-media', 'steps', (_, i) => ({
        image: sampleImage(['ember-dripper', 'ember-grind-medium', 'ember-bloom', 'ember-last-drop'][i])
      }))
    }, { variant: { frame: 'square', tone: 'muted' } })
  ]),
  pattern({ id: 'brew-by-weight', name: 'Brew by weight', description: 'A recipe scale for filter coffee, press and espresso. Enter either weight to find the other, then print all three recipes together.', category: 'content', tags: ['coffee', 'brew', 'weight', 'recipe', 'scale', 'calculator'] }, (b) => [
    b.place('content.ratio', { eyebrow: 'Brewing by weight' }, muted)
  ]),
  pattern({ id: 'steps-and-comparison', name: 'Steps and comparison', description: 'The steps of a routine or a recipe, then a table comparing the products or methods.', category: 'content', tags: ['guide', 'routine', 'steps', 'compare', 'preparation'] }, (b) => [
    b.place('content.steps', {}, muted),
    b.place('data.table', brewSheet())
  ]),
  pattern({ id: 'product-detail-views', name: 'One product, three views', description: 'A large photograph with two details. Open each picture at full size.', category: 'media', tags: ['gallery', 'clothing', 'product', 'detail'] }, (b) => [
    b.place('media.gallery', {
      heading: 'The field overshirt',
      images: [
        { image: sampleImage('alder-worn'), caption: 'Open over a knit', action: 'image' },
        { image: sampleImage('alder-twill'), caption: 'Cotton twill and a felled seam', action: 'image' },
        { image: sampleImage('alder-behind'), caption: 'Room across the shoulders', action: 'image' }
      ]
    }, { variant: { layout: 'window' } })
  ]),
  pattern({ id: 'care-slides', name: 'Care by material', description: 'A strip of close-ups, with the care instructions linked from each material.', category: 'media', tags: ['carousel', 'care', 'fabric', 'materials'] }, (b) => [
    b.place('media.carousel', {
      heading: 'Care by material',
      slides: [
        ['twill', 'Cotton twill', 'Wash cotton'],
        ['knit', 'Merino knit', 'Dry wool'],
        ['leather', 'Belt leather', 'Clean leather']
      ].map(([id, caption, linkLabel]) => ({ image: sampleImage(`alder-${id}`), caption, linkLabel, action: 'link', link: pageLink('size-and-care') }))
    }, { variant: { layout: 'two-columns', shape: 'square', tone: 'muted' } })
  ]),
  pattern({ id: 'guides-strip', name: 'Guides', description: 'The latest guides from an editorial collection side by side on a picture shelf.', category: 'content', tags: ['guides', 'articles', 'journal', 'blog'] }, (b) => [b.place('blog.posts', { heading: 'Guides', count: 3, showReadMore: true, readMoreLabel: 'Read the guide' }, { variant: { layout: 'shelf' } })]),
  pattern({ id: 'workshop-membership', name: 'Workshop memberships', description: 'Two billing periods for a service, with a way to enquire. Replace the sample fees and included work before publishing.', category: 'pricing', tags: ['pricing', 'membership', 'workshop', 'service'] }, (b) => [
    b.place('pricing.toggle', {
      plans: defaultItems('pricing.toggle', 'plans', (_, i) => ({
        image: sampleImage(['alder-twill', 'alder-measure', 'alder-story'][i]),
        actionLabel: ['Ask about home membership', 'Visit the workshop', 'Meet a maker'][i],
        actionLink: pageLink('contact')
      }))
    }, { variant: { layout: 'rows', tone: 'muted' } })
  ]),
  pattern({ id: 'questions-and-contact', name: 'Questions and a way to ask more', description: 'The questions people ask, then a banner to write to you.', category: 'content', tags: ['faq', 'questions', 'contact'] }, (b) => [
    b.place('faq.list', { heading: 'Before you order', searchLabel: 'Find an answer', exclusive: true }, { variant: { layout: 'directory', spacing: 'compact' } }),
    b.place('cta.banner', { eyebrow: '', heading: 'Another question?', lead: 'Include the product name or order number so we can look it up.', primaryLabel: 'Contact the shop', primaryLink: pageLink('contact') }, { variant: { tone: 'muted', layout: 'line' } })
  ]),

  // Conversion.
  pattern({ id: 'ask-about-fit', name: 'Help with fit', description: 'Show where to measure and offer help by email beside the size chart.', category: 'conversion', tags: ['sizing', 'support', 'measurement', 'shirts'] }, (b) => [
    b.place('cta.banner', {
      eyebrow: 'Fit advice', heading: 'Between sizes?', lead: 'Tell us the width of a shirt that fits you. We’ll compare it with ours.',
      primaryLabel: 'Ask for help', primaryLink: pageLink('contact'), secondaryLabel: 'Size and care', secondaryLink: pageLink('size-and-care'),
      image: sampleImage('alder-measure'), pictureSide: 'end'
    }, { variant: { layout: 'start', width: 'full' } })
  ]),
  pattern({ id: 'delivery-summary', name: 'Delivery and returns summary', description: 'How delivery and returns work, with the store supplying the figures.', category: 'conversion', tags: ['delivery', 'returns', 'policy', 'help'] }, (b) => [
    b.place('content.text', {
      eyebrow: '',
      heading: 'Delivery and returns',
      body: 'See delivery options at checkout. To send something back, contact us with your order number.',
      linkLabel: 'Ask about an order', link: pageLink('contact')
    }, { variant: { layout: 'notice', tone: 'muted' } })
  ]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to get in touch, then a contact form on a soft background.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, (b) => [
    b.place('contact.details'),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { endpoint: '', accessKey: '' }, muted)
  ]),
  pattern({ id: 'closing-call', name: 'Closing call to action', description: 'A call to action on a dark band, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, (b) => [
    b.place('cta.banner', { eyebrow: 'From the shop', heading: 'See the full collection', lead: '', primaryLabel: 'Shop all', primaryLink: pageLink('shop') }, { variant: { tone: 'inverse', layout: 'start', width: 'full' } })
  ]),

  // Layouts with blocks in them.
  pattern({ id: 'product-facts', name: 'Product facts beside a callout', description: 'Two columns: the key facts on one side, a callout with a link on the other.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns', 'specifications'] }, (b) => {
    const facts = b.place('block.facts');
    const callout = b.place('block.callout', { actionLabel: 'Size and care', actionLink: pageLink('size-and-care') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  }),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up form as a quiet band across the page, the offer beside the email field, just above the footer.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', { endpoint: '', accessKey: '', headingLevel: 'h2' }, { variant: { tone: 'muted' }, overrides: { inner: { base: { paddingBlock: '0px', paddingInline: '0px' } } } });
    return [b.place('layout.section', {}, { variant: { spacing: 'compact', tone: 'muted' }, slots: { content: [signup] } })];
  })
];
