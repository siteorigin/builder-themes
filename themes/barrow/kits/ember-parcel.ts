/**
 * Ember Parcel Coffee: a fictional small coffee roaster, the kit for specialty food and packaged goods. Each coffee
 * is described by what you decide with (origin, process, roast, tasting notes, grind by brew method), and the producers
 * and brewing guides are local editorial collections. It sells single purchases only: no subscriptions.
 *
 * Route plan (every path appears once; shop, collection, product and search pages stand at the addresses the Builder
 * gives its own storefront pages, so they take those pages' place until a store is connected):
 *   /                                   Home
 *   /shop/                              Shop: every category, then the filtered catalogue
 *   /collections/single-origin|blends-and-decaf|brewing-gear/   Collection pages: the sample categories
 *   /products/lantern-honey/            Product: origin, process, roast, notes, grind by brew method
 *   /brewing/                           Preparation guide: grind sizes and an adjustable recipe by method
 *   /brew-guides/                       Local editorial collection "Brew guides" (index); /brew-guides/<slug>/ its three entries
 *   /producers/                         Local editorial collection "Producers" (index); /producers/<slug>/ its two entries
 *   /about/                             The roastery
 *   /delivery-and-returns/  /contact/  /search/
 * The cart is a storefront page that needs a connected store, so the kit leaves it out.
 */
import { defaultItems } from '../defaults';
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  toolListing,
  wallListing,
  messageForm,
  email,
  DELIVERY_COST,
  collectionRoute,
  muted,
  para,
  productBody,
  sampleProductPages,
  productRoute,
  searchKitPage,
  signupBand,
  shelf,
  shopFooter,
  shopHeader
} from './shared';
import type { ProductLook } from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });
const BREW_GUIDES = '@collection:brew-guides';
const GRINDS = ['Whole bean', 'Espresso machine', 'Moka pot', 'Pour-over', 'French press'];
const SIZE = { name: 'Size', values: ['250 g', '1 kg'] };
const GRIND = { name: 'Grind', values: GRINDS };

const STORE = 'Store in the bag, sealed, away from light and heat, and grind just before brewing. The roast date is printed on the bag.';

/** What every listing and Search end on: how to brew what is on the shelf. */
const HELP = (b: ContentBuilder) => b.place('blog.posts', { collection: BREW_GUIDES, eyebrow: '', heading: 'Then brew it well', lead: '', count: 3, showDate: false, showAuthor: false });

/** Its product pages: how wide the gallery stands, and how the other categories are offered. */
/** The coffees in stock by what they taste of, for whoever is choosing the next one. */
const TASTES: Array<[taste: string, name: string, handle: string]> = [
  ['Lemon, black tea, jasmine', 'Ridge, washed', 'ridge-washed'],
  ['Red apple, caramel, almond', 'Lantern, honey process', 'lantern-honey'],
  ['Red berries, honey, citrus', 'House filter', 'house-filter'],
  ['Chocolate, hazelnut, dried fig', 'Harbour, natural', 'harbour-natural'],
  ['Cocoa, toffee, almond', 'House espresso', 'house-espresso']
];
const FOR_ESPRESSO = ['harbour-natural', 'house-espresso', 'hand-grinder'];

/** Words on the orange paper stay dark in every look; on a phone they stand under the picture, on the shop's own ground. */
const ON_PAPER = '#2b140b';

/** Under every product: the recipe, with its dose on the scale, then the shelf as a list of tastes. */
const recipe = (b: ContentBuilder, handle: string): string[] => {
  const espresso = FOR_ESPRESSO.includes(handle);
  return [
    b.place('hero.split', {
      eyebrow: '',
      heading: espresso ? '18\u00a0g in, 36\u00a0g\u00a0out' : '15\u00a0g of coffee, 240\u00a0g of water',
      headingLevel: 'h2',
      lead: espresso ? 'Grind very fine. Aim for 25 to 30 seconds, adjusting the grind while you keep both weights steady.' : handle === 'stoneware-mug' ? 'Ground medium, poured over in three minutes. It fills the mug and leaves room for milk.' : 'Ground medium, poured over in three minutes. That is one good mug.',
      primaryLabel: espresso ? 'Brewing by method' : 'Pour-over and the rest',
      primaryLink: pageLink('brewing'),
      secondaryLabel: '',
      secondaryLink: NO_LINK,
      image: espresso
        ? sampleImage('ember-dose-espresso', 'A basket of finely ground coffee on a pocket scale that reads 18.0 grams, with a steel tamper beside it, on orange paper')
        : sampleImage('ember-dose-filter', 'A dish of medium ground coffee on a pocket scale that reads 15.0 grams, with a paper filter beside it, on orange paper')
    }, {
      variant: { tone: 'muted', layout: 'stage', height: 'story' },
      overrides: {
        container: { base: { minHeight: '30rem' }, desktop: { minHeight: 'clamp(36rem, 48vw, 56rem)' }, phone: { minHeight: 'auto' } },
        heading: { base: { textStyle: tok('text.display'), maxWidth: '7em', color: ON_PAPER, customCss: 'line-height: 1.04' }, phone: { color: tok('color.text') } },
        lead: { base: { maxWidth: '24rem', color: ON_PAPER }, phone: { color: tok('color.text') } },
        figure: { base: { 'var:stageInset': 0, 'var:stageFade': 0 }, phone: { aspectRatio: '1/1' } },
        media: { base: { objectPosition: '100% 50%' } }
      }
    }),
    b.el('tastes', 'section', { name: 'Coffees by taste', styles: { base: { background: tok('color.background'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
      b.el('tastes-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.text('tastes-heading', 'h2', 'What would you like to taste next?', { name: 'Heading', styles: { textStyle: tok('text.lead') } }),
        b.el('tastes-list', 'div', { name: 'Tastes', styles: { base: { layout: 'stack', width: 'fill', gap: tok('space.md') } } }, TASTES.filter(([, , other]) => other !== handle).map(([taste, name, other]) =>
          b.el(`taste-${other}`, 'div', { name, link: productRoute(other) as never, styles: { base: { layout: 'row', wrap: true, width: 'fill', align: 'baseline', justify: 'space-between', columnGap: tok('space.lg'), rowGap: '0.25rem' }, 'base:hover': { color: tok('color.brand') } } }, [
            b.text(`taste-${other}-notes`, 'span', taste, { name: 'Notes', styles: { textStyle: tok('text.h1'), color: 'inherit' } }),
            b.text(`taste-${other}-name`, 'span', name, { name: 'Coffee', styles: { textStyle: tok('text.lead'), color: 'inherit' } })
          ])))
      ])
    ])
  ];
};

const LOOK: ProductLook = { layout: 'counter', after: recipe };

export const EMBER_PARCEL_SHOP = {
  collections: [
    { handle: 'single-origin', title: 'Single origin', description: 'One farm or region, roasted to show it.', image: img('ember-lantern', 'A terracotta coffee bag with a rising sun on its label'), products: ['ridge-washed', 'lantern-honey', 'harbour-natural'] },
    { handle: 'blends-and-decaf', title: 'Blends and decaf', description: 'Everyday coffees for the espresso machine and the filter.', image: img('ember-espresso', 'A cream coffee bag with a cup on its label'), products: ['house-espresso', 'house-filter', 'night-decaf'] },
    { handle: 'brewing-gear', title: 'Brewing gear', description: 'A pour-over dripper, a hand grinder and a stoneware mug.', image: img('ember-dripper', 'A white ceramic pour-over dripper on a glass server'), products: ['ceramic-dripper', 'stoneware-mug', 'hand-grinder'] }
  ],
  products: [
    { handle: 'ridge-washed', title: 'Ridge, washed', vendor: 'Ember Parcel', price: '16.00', description: 'A light-roasted washed coffee from Ethiopia, bright and tea-like.\n\nRoast date is printed on every bag. Best brewed as a filter coffee.', images: [img('ember-ridge', 'A kraft coffee bag with a mountain and sun on its label')], options: [SIZE, GRIND] },
    { handle: 'lantern-honey', title: 'Lantern, honey process', vendor: 'Ember Parcel', price: '15.00', description: 'A medium-roasted honey-processed coffee from Colombia. Sweet, round and easy to like.\n\nRoast date is printed on every bag.', images: [img('ember-lantern', 'A terracotta coffee bag with a rising sun on its label'), img('ember-farm', 'Sloping shaded coffee terraces with green hills and low cloud')], options: [SIZE, GRIND] },
    { handle: 'harbour-natural', title: 'Harbour, natural', vendor: 'Ember Parcel', price: '14.00', description: 'A medium-dark natural-process coffee from Brazil. Chocolatey and low in acidity, good for espresso and for milk.', images: [img('ember-harbour', 'A sage-green coffee bag with waves on its label')], options: [SIZE, GRIND] },
    { handle: 'house-espresso', title: 'House espresso', vendor: 'Ember Parcel', price: '14.00', description: 'Our everyday espresso blend, roasted medium-dark. Balanced, sweet and forgiving.', images: [img('ember-espresso', 'A cream coffee bag with a cup on its label')], options: [SIZE, GRIND] },
    { handle: 'house-filter', title: 'House filter', vendor: 'Ember Parcel', price: '13.00', description: 'Our everyday filter blend, roasted light to medium. Clean and fruity.', images: [img('ember-filter', 'An oat-coloured coffee bag with a filter cone on its label')], options: [SIZE, GRIND] },
    { handle: 'night-decaf', title: 'Night, decaf', vendor: 'Ember Parcel', price: '15.00', description: 'A dark-roasted decaffeinated coffee for the evening. Dark chocolate and cherry.', available: false, images: [img('ember-night', 'A charcoal coffee bag with a crescent moon on its label')], options: [SIZE, GRIND] },
    { handle: 'ceramic-dripper', title: 'Ceramic dripper', vendor: 'Ember Parcel', price: '38.00', description: 'A white ceramic pour-over dripper with a single large hole, for papers sold in any shop.', images: [img('ember-dripper', 'A white ceramic pour-over dripper on a glass server')] },
    { handle: 'stoneware-mug', title: 'Stoneware mug', vendor: 'Ember Parcel', price: '24.00', description: 'A speckled stoneware mug in sand, 300\u00a0ml.', images: [img('ember-mug', 'A speckled stoneware mug with a matt sand glaze')] },
    { handle: 'hand-grinder', title: 'Hand grinder', vendor: 'Ember Parcel', price: '79.00', description: 'A compact hand grinder in brushed steel and walnut, with adjustable burrs, for filter and espresso.', images: [img('ember-grinder', 'A compact hand coffee grinder in brushed steel and walnut')] }
  ]
};

export const EMBER_PARCEL_KIT: SiteKit = siteKit(
  {
    id: 'ember-parcel',
    name: 'Ember Parcel Coffee',
    description: 'A coffee roaster’s online shop: a wall of priced coffees first, then tasting notes and origin on every coffee, brewing gear, a brew ratios page, and brew guides and producer stories as blogs, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['coffee', 'coffee roaster', 'specialty coffee', 'food and drink', 'packaged goods', 'brewing', 'online store', 'ecommerce', 'shopify'],
    sampleSiteName: 'Ember Parcel Coffee',
    siteDescription: '{siteName}: small-batch coffee, roasted to order, with its origin on every page.',
    variation: 'bright-goods',
    shopSamples: EMBER_PARCEL_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Small-batch coffee from {siteName}.' }, (b) => [
        // The shelf itself is the picture: six coffees with their prices, beside the shop's one promise.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Coffee for how you brew',
          phoneOrder: 'products',
          lead: 'Choose by origin, roast and tasting notes. Whole bean, or ground for your brewer.',
          primaryLabel: 'Shop single origins',
          primaryLink: collectionRoute('single-origin'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ember-hero', 'Coffee dripping from a fluted ceramic dripper into a glass server, with an orange coffee bag behind it in the dark')
        }, { variant: { tone: 'muted', layout: 'wall', height: 'screen' }, overrides: { container: { base: { 'var:copyShare': 5 } }, media: { base: { objectPosition: '50% 60%' } } }, slots: { products: [shelf(b, 3, 6, { showBadge: true })] } }),
        // Shopping starts from how you brew: each method is a picture and a route to the coffee for it.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'How do you brew?',
          lead: '',
          wholeCard: true,
          items: [
            { icon: 'coffee', image: sampleImage('ember-dripper', 'A white ceramic pour-over dripper on a glass server'), title: 'Pour-over and filter', description: 'Single origins such as Ridge and Lantern, roasted to show where they grew.', linkLabel: 'Single origins', link: collectionRoute('single-origin') },
            { icon: 'flame', image: sampleImage('ember-pull', 'Two streams of espresso falling into a speckled stoneware cup'), title: 'Espresso and moka pot', description: 'House espresso, roasted for the machine and for milk.', linkLabel: 'Blends and decaf', link: collectionRoute('blends-and-decaf') },
            { icon: 'timer', image: sampleImage('ember-grinder-wide', 'A compact hand coffee grinder in brushed steel and walnut'), title: 'What to brew it with', description: 'A dripper, a hand grinder and a mug worth having on the counter.', linkLabel: 'Brewing gear', link: collectionRoute('brewing-gear') }
          ]
        }, { variant: { cards: 'pictures' } }),
        // Provenance last, tied to a coffee on the shelf: the beans themselves, drying the way the words say.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Dried with the fruit on',
          headingLevel: 'h2',
          lead: 'Lantern is honey processed in Huila, Colombia. Some of the cherry stays on while the beans dry, for a rounder, sweeter cup than a washed coffee.',
          primaryLabel: 'Shop Lantern',
          primaryLink: productRoute('lantern-honey'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ember-drying', 'Two hands turning amber coffee beans that are drying with some of their fruit still on them')
        }, {
          variant: { tone: 'inverse', layout: 'stage', height: 'story' },
          overrides: {
            container: { desktop: { minHeight: 'clamp(34rem, 46vw, 54rem)' } },
            content: { base: { maxWidth: '30rem' } },
            figure: { base: { 'var:stageInset': 0 }, phone: { aspectRatio: '3/2' } },
            media: { base: { objectPosition: '70% 50%' } }
          }
        }),
        signupBand(b, { heading: 'New coffees, by email', lead: 'A short note when a new coffee is on the shelf.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every coffee and tool at {siteName}.' }, (b) => wallListing(b, { title: 'The whole shelf', lead: 'Six coffees, and the three things to brew them with.', all: true, after: HELP })),
      collectionKitPage('single-origin', 'Single origin', 'Single-origin coffee from {siteName}.', (b) => wallListing(b, { title: 'Single origin', lead: 'One farm or region, roasted to show it. Origin, process and notes are on every page.', after: HELP })),
      collectionKitPage('blends-and-decaf', 'Blends and decaf', 'Blends and decaf from {siteName}.', (b) => wallListing(b, { title: 'Blends and decaf', lead: 'Everyday coffees for the espresso machine and the filter, and one for the evening.', after: HELP })),
      // The gear on the counter first, then the same tools in a working recipe.
      collectionKitPage('brewing-gear', 'Brewing gear', 'Brewing gear from {siteName}.', (b) => [
        ...toolListing(b, {
          title: 'Brewing gear', lead: 'A dripper, a grinder and a mug for the morning pour.',
          image: sampleImage('ember-grind', 'Two hands turning a steel and walnut coffee grinder against burnt orange')
        }),
        b.place('content.steps-media', {
          eyebrow: 'At the counter',
          steps: defaultItems('content.steps-media', 'steps', (_, i) => ({
            image: sampleImage(['ember-dripper', 'ember-grind-medium', 'ember-bloom', 'ember-last-drop'][i]),
            linkLabel: ['Ceramic dripper', 'Hand grinder', 'Choose a coffee', 'Stoneware mug'][i],
            link: [productRoute('ceramic-dripper'), productRoute('hand-grinder'), collectionRoute('single-origin'), productRoute('stoneware-mug')][i]
          }))
        }, { variant: { layout: 'media-first', frame: 'square', tone: 'muted' } }),
        HELP(b)
      ]),
      kitPage({ key: 'product-lantern-honey', title: 'Lantern, honey process', route: '/products/lantern-honey/', description: 'Lantern, a Colombian honey-process coffee from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          product: EMBER_PARCEL_SHOP.products.find((p) => p.handle === 'lantern-honey')!,
          category: { title: 'Single origin', handle: 'single-origin' },
          statement: 'Red apple, caramel, almond',
          choice: { note: 'Best for pour-over, moka pot and espresso.', linkLabel: 'Brewing guide', link: pageLink('brewing') },
          facts: [
            { label: 'Origin', value: 'Colombia, Huila' },
            { label: 'Process', value: 'Honey' },
            { label: 'Roast', value: 'Medium' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage',
          moreHeading: 'Keep browsing',
          look: LOOK
        })
      ),
      kitPage({ key: 'brewing', title: 'Brewing', route: '/brewing/', description: 'How to brew coffee at home, from {siteName}.' }, (b) => [
        // What each method needs, seen before it is read: the same coffee at four settings, coarse to powder, on one sheet.
        b.place('intro.page', { eyebrow: '', heading: 'Start with the grind', lead: 'Coarse for a French press, close to powder for espresso. Match the grind to the brewer, then weigh out a recipe.' }, { variant: { layout: 'wide' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          headingLevel: 'h2',
          lead: '',
          items: [
            { image: sampleImage('ember-grind-coarse', 'Coarsely ground coffee, in chunky flakes, on orange paper'), title: 'French press', description: 'Coarse. 1\u00a0:\u00a015, coffee to water. 4\u00a0minutes.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('ember-grind-medium', 'Medium ground coffee, like coarse sand, on orange paper'), title: 'Pour-over', description: 'Medium. 1\u00a0:\u00a016, coffee to water. 3\u00a0minutes.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('ember-grind-fine', 'Finely ground coffee, like table salt, on orange paper'), title: 'Moka pot', description: 'Fine. Fill the basket, do not press it. 4\u00a0minutes.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('ember-grind-powder', 'Very finely ground coffee, close to powder, on orange paper'), title: 'Espresso', description: 'Very fine. 1\u00a0:\u00a02, coffee to espresso. 25\u00a0to\u00a030\u00a0seconds.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'inverse', cards: 'frames', layout: 'four-columns' }, overrides: { cardFrame: { base: { aspectRatio: '1/1' } }, cardTitle: { base: { textStyle: { token: 'text.h2' } } } } }),
        b.place('content.ratio', {
          eyebrow: 'Brewing by weight',
          heading: 'How much coffee?',
          instructions: 'Set either weight to adjust the other. Use the weight in the cup for espresso.',
          methods: defaultItems('content.ratio', 'methods', (method) => {
            if (method.name === 'Espresso') return { actionLabel: 'House espresso', actionLink: productRoute('house-espresso') };
            if (method.name === 'French press') return { actionLabel: 'Lantern, honey process', actionLink: productRoute('lantern-honey') };
            return { actionLabel: 'House filter', actionLink: productRoute('house-filter') };
          })
        }),
        b.place('content.guide', {
          heading: 'Change one thing at a time',
          headingLevel: 'h2',
          lead: 'Keep the weights the same and taste again.',
          image: { assetId: null, alt: '' },
          body: [{ type: 'ul', items: [
            [{ text: 'Fast, thin or sharp? Grind ' }, { text: 'finer', strong: true }, { text: '.' }],
            [{ text: 'Slow, heavy or bitter? Grind ' }, { text: 'coarser', strong: true }, { text: '.' }]
          ] }]
        }, { variant: { layout: 'counter' } }),
        b.place('stats.row', {
          eyebrow: 'Filter coffee',
          heading: 'How many pots in a bag?',
          lead: 'Our pour-over recipe uses 20 g of coffee and 320 g of water.',
          items: [
            { value: '12', unit: 'pots', label: '250 g bag', context: 'With 10 g left for the next pot.' },
            { value: '50', unit: 'pots', label: '1 kg bag', context: 'Fifty measures of 20 g.' }
          ],
          note: 'These are full pots. Allow a little extra if you’re adjusting your grinder.',
          sourceLabel: 'Choose a coffee',
          sourceLink: collectionRoute('single-origin')
        }, { variant: { layout: 'split', mark: 'bar', tone: 'muted' } }),
        HELP(b)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The roastery behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'We taste it before you do', lead: 'At {siteName} every batch goes on the table before it goes in a bag.', image: sampleImage('ember-cupping', 'Cups of dark coffee in a row on a tasting table, with a spoon and roasted beans') }, { variant: { tone: 'inverse', layout: 'default', size: 'tall' }, overrides: { heading: { base: { textStyle: { token: 'text.display' } } } } }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Green to brown, a batch at a time',
          lead: '',
          steps: [
            { icon: 'map-pin', title: 'Buy', description: 'A few single origins each season, from producers we can name on the page.', linkLabel: 'Producers', link: collectionLink('producers') },
            { icon: 'flame', title: 'Roast', description: 'In a drum roaster, for how the coffee will be brewed.' },
            { icon: 'coffee', title: 'Taste', description: 'Side by side, in the same white cups. What we note is what the product page says.' },
            { icon: 'package', title: 'Bag', description: 'With the roast date printed on it.' }
          ],
          actionLabel: ''
        }, { variant: { marker: 'icons' } }),
        b.place('team.grid', {
          eyebrow: '',
          heading: 'At the tasting table',
          lead: '',
          people: [
            { name: 'Nia Moss', role: 'Green coffee buyer', portrait: sampleImage('ember-buyer'), bio: 'Nia tastes the first samples of each harvest and chooses the lots we buy.', linkLabel: 'Meet the producers', link: collectionLink('producers') },
            { name: 'Tomás Lopes', role: 'Roaster', portrait: sampleImage('ember-roaster'), bio: 'Tomás keeps a notebook by the drum. Ask him which coffee came out of it this morning.', linkLabel: 'This season’s shelf', link: SHOP_LINK },
            { name: 'Jo Lin', role: 'Brewer', portrait: sampleImage('ember-brewer'), bio: 'Jo writes each recipe, then takes it home to try it with a kettle from the kitchen.', linkLabel: 'Brew with Jo', link: pageLink('brewing') }
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place('hero.split', {
          eyebrow: '',
          heading: 'A short list, kept fresh',
          headingLevel: 'h2',
          lead: 'Three single origins, two blends and a decaf, so every coffee on the shelf is one we can talk about.',
          primaryLabel: 'Shop coffee',
          primaryLink: SHOP_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ember-story', 'A small roastery bench with jute sacks of green coffee, a hand scoop and a sample roaster')
        }, { variant: { tone: 'muted', layout: 'default', height: 'story' } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Roasted, packed, posted', lead: 'How coffee arrives, and what to do if it is not right.', image: sampleImage('ember-parcel', 'Three coffee bags packed in an open kraft box on an orange table') }, { variant: { layout: 'wide' }, overrides: { heading: { base: { textStyle: { token: 'text.display' } } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Delivery and returns',
          lead: '', searchLabel: 'Search delivery and returns', exclusive: true,
          items: [
            DELIVERY_COST,
            { question: 'How is coffee delivered?', answer: para('Choose a delivery option at checkout. The roast date is printed on each bag.') },
            { question: 'Can I return coffee?', answer: para('Coffee is food, so our returns policy, shown at checkout, says what we can take back. If something is wrong with your order, email us and we will reply with what to do.') },
            { question: 'What if my bag arrives damaged?', answer: para('Email us a photograph and your order number, and we will reply with what to do next.') }
          ]
        }, { variant: { layout: 'directory' } })
      ]),
      ...sampleProductPages(EMBER_PARCEL_SHOP, ['lantern-honey'], {
        'ridge-washed': {
          statement: 'Lemon, black tea, jasmine',
          note: 'Best for pour-over and filter.',
          facts: [
            { label: 'Origin', value: 'Ethiopia' },
            { label: 'Process', value: 'Washed' },
            { label: 'Roast', value: 'Light' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'harbour-natural': {
          statement: 'Chocolate, hazelnut, dried fig',
          note: 'Best for espresso, moka pot and milk.',
          facts: [
            { label: 'Origin', value: 'Brazil' },
            { label: 'Process', value: 'Natural' },
            { label: 'Roast', value: 'Medium-dark' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'house-espresso': {
          statement: 'Cocoa, toffee, almond',
          note: 'Best for espresso and moka pot.',
          facts: [
            { label: 'Origin', value: 'Brazil and Colombia' },
            { label: 'Process', value: 'Natural and washed' },
            { label: 'Roast', value: 'Medium-dark' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'house-filter': {
          statement: 'Red berries, honey, citrus',
          note: 'Best for pour-over and French press.',
          facts: [
            { label: 'Origin', value: 'Ethiopia and Colombia' },
            { label: 'Process', value: 'Washed' },
            { label: 'Roast', value: 'Light to medium' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'night-decaf': {
          soldOut: { note: 'House espresso has the cocoa. It also has the caffeine.', label: 'See House espresso', link: productRoute('house-espresso'), picture: sampleImage('ember-espresso', 'A cream coffee bag with a cup on its label') },
          statement: 'Dark chocolate, cherry',
          note: 'Good by any method.',
          facts: [
            { label: 'Origin', value: 'Colombia' },
            { label: 'Process', value: 'Washed, then decaffeinated' },
            { label: 'Roast', value: 'Dark' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'ceramic-dripper': {
          statement: 'One cup, or two',
          note: 'Fits standard cone papers. The server in the picture is not included.',
          facts: [
            { label: 'Material', value: 'Glazed ceramic' },
            { label: 'Brewing', value: 'Pour-over, step by step', link: pageLink('brewing') }
          ],
          care: 'Rinse after each use. Safe in the dishwasher.'
        },
        'stoneware-mug': {
          statement: '300\u00a0ml of coffee',
          note: '',
          facts: [
            { label: 'Material', value: 'Stoneware with a matt sand glaze' }
          ],
          care: 'Hand wash, or use the dishwasher.'
        },
        'hand-grinder': {
          statement: 'Espresso to French press',
          note: '',
          facts: [
            { label: 'Material', value: 'Brushed steel and walnut' },
            { label: 'Burrs', value: 'Conical, adjustable' },
            { label: 'Grind settings', value: 'By brewing method', link: pageLink('brewing') }
          ],
          care: 'Brush the burrs out every few weeks. Keep the grinder dry.'
        }
      }, LOOK),
      searchKitPage('Search {siteName}.', { heading: 'Search the shelf', nothing: 'We don’t roast that.', lead: 'By coffee or by brewer.', search: { tone: 'campaign', arrangement: 'wide' }, browse: { tone: 'default' }, across: 4, pageSize: 8 }),
      // What a roaster asks first, over the end of a cup; the form is for an order that went wrong.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'How did the last cup taste?',
          headingLevel: 'h1',
          lead: 'Tell us the coffee, how you brewed it and what you noticed first. We reply on working days.',
          image: sampleImage('ember-last-drop', 'A stoneware cup from above, one dark crescent of coffee left in it, beside the wet ring it made on orange paper')
        }, {
          variant: { tone: 'campaign', size: 'tall', layout: 'default' },
          overrides: { heading: { base: { maxWidth: '7em' } }, lead: { base: { maxWidth: '26rem' } }, figure: { tablet: { aspectRatio: '4/3' }, phone: { aspectRatio: '1/1' } } },
          slots: {
            under: [
              b.el('contact-ways', 'div', { name: 'Ways to ask', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start', paddingBlock: tok('space.sm') } } }, [
                b.link('contact-email', email('hello@emberparcel.example') as never, 'hello@emberparcel.example', 'plain', { name: 'Email', styles: { textStyle: tok('text.h3'), color: 'inherit', minHeight: '44px', customCss: 'display: inline-block; align-content: center; max-width: 100%; overflow-wrap: anywhere; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.22em' } }),
                b.link('contact-ratio', pageLink('brewing') as never, 'Not sure of the ratio? Start here', 'text', { name: 'Ratio link', icon: 'arrow-right', iconPosition: 'end', styles: { color: 'inherit' } })
              ])
            ]
          }
        }),
        messageForm(b, { direct: 'hello@emberparcel.example', heading: 'About an order', lead: 'Give us the order number and tell us what happened.' }, { tone: 'default' })
      ])
    ],
    collections: [
      {
        key: 'brew-guides',
        settings: { name: 'Brew guides', singularName: 'Guide', route: '/brew-guides/', kind: 'editorial' },
        entryLayout: 'guide-counter',
        archiveLayout: 'column',
        inMenu: true,
        entries: [
          {
            title: 'Pour-over, step by step',
            publishedAt: '2026-10-20',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Twenty grams, three hundred and twenty of water and about three minutes.',
            featuredImage: sampleRef('ember-bloom'),
            body: ['A dripper, a paper filter, a scale and a kettle. It is the simplest way to taste a coffee clearly.', '1. Rinse the paper, then add **20\u00a0g of coffee**, ground medium.\n2. Bloom with **40\u00a0g of water** for **30 seconds**.\n3. Pour to **320\u00a0g** in slow circles.\n4. It should finish around **three minutes**.', 'The [ceramic dripper and hand grinder](/collections/brewing-gear/) are in Brewing gear; for a first pour-over, try a [single origin](/collections/single-origin/).'].join('\n\n')
          },
          {
            title: 'Brewing espresso at home',
            publishedAt: '2026-09-18',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Weigh the dose, weigh the shot and change only the grind.',
            featuredImage: sampleRef('ember-pull'),
            body: ['A good home espresso comes from repeating one recipe.', '- **18\u00a0g** of ground coffee in.\n- **36\u00a0g** of espresso out.\n- All of it in **25 to 30 seconds**.', '## Then adjust', '- Fast and sharp? Grind **finer**.\n- Slow and bitter? Grind **coarser**.', 'Change one thing at a time. The [house espresso](/collections/blends-and-decaf/) is roasted for this recipe.'].join('\n\n')
          },
          {
            title: 'Choosing a grind',
            publishedAt: '2026-08-25',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Grind is named by how you brew, so you pick the method and we do the rest.',
            featuredImage: sampleRef('ember-grinder-wide'),
            body: ['Grind size controls how fast water moves through the coffee. Whole bean is best if you own a grinder.', '- Espresso: **very fine**\n- Moka pot: **fine**\n- Pour-over: **medium**\n- French press: **coarse**', '## If it tastes off', '- Sour and thin is usually **too coarse**.\n- Bitter and heavy, **too fine**.', 'Each coffee is sold whole or ground for your method: choose the grind on its page, as on [Lantern, honey process](/products/lantern-honey/).'].join('\n\n')
          }
        ]
      },
      {
        // Sample producers: a merchant replaces them with the real farms and stations behind each coffee, and claims no
        // certification, premium or impact it cannot document.
        key: 'producers',
        settings: { name: 'Producers', singularName: 'Producer', route: '/producers/', kind: 'editorial' },
        entryLayout: 'guide-landscape',
        archiveLayout: 'stories',
        inMenu: true,
        entries: [
          {
            title: 'Finca La Aurora, Huila',
            publishedAt: '2026-10-01',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'A family farm on the slopes of southern Colombia, the home of Lantern.',
            featuredImage: sampleRef('ember-farm'),
            body: ['Lantern comes from Finca La Aurora, a family farm on the slopes of Huila, in southern Colombia, where the coffee grows on steep terraces under shade trees.', '## The process', 'Lantern is honey processed: the cherries are pulped and the beans dried with some of the sticky fruit still on them, which gives a rounder, sweeter cup than a washed coffee.', '## On the bag', 'The farm, the region, the process and the roast date are printed on every bag.', '## The coffee', '[Lantern, honey process](/products/lantern-honey/), roasted to order.'].join('\n\n')
          },
          {
            title: 'Cooperativa Alto Vale, Ethiopia',
            publishedAt: '2026-08-12',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'A washing station in the Ethiopian highlands and the small farms around it, the home of Ridge.',
            featuredImage: sampleRef('ember-station'),
            body: ['Ridge comes from Cooperativa Alto Vale, a washing station in the Ethiopian highlands that takes in the cherries of the small farms around it.', '## The process', 'Ridge is washed: the cherries are sorted and pulped, and the beans soaked and rinsed clean of fruit before they dry on raised beds. That is where its bright, tea-like cup comes from.', '## Here', 'It reaches us as green coffee in jute sacks, and we roast it light, in small batches, to keep that brightness. The roast date is printed on every bag.', '## The coffee', 'Ridge, washed, is in [Single origin](/collections/single-origin/), roasted to order.'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) =>
      shopHeader(b, [
        { label: 'Shop', link: SHOP_LINK },
        { label: 'Single origin', link: collectionRoute('single-origin') },
        { label: 'Blends and decaf', link: collectionRoute('blends-and-decaf') },
        { label: 'Brewing gear', link: collectionRoute('brewing-gear') },
        { label: 'Brewing', link: pageLink('brewing') },
        { label: 'Producers', link: collectionLink('producers') }
      ], { surface: 'campaign', menu: { scale: 230, fill: 100, weight: 700, tracking: '-0.04em' } }),
    footer: (b) =>
      shopFooter(b, {
        tagline: 'Small-batch coffee, roasted to order, with its origin on every page.',
        shop: [
          { label: 'All products', link: SHOP_LINK },
          { label: 'Single origin', link: collectionRoute('single-origin') },
          { label: 'Blends and decaf', link: collectionRoute('blends-and-decaf') },
          { label: 'Brewing gear', link: collectionRoute('brewing-gear') }
        ],
        help: [
          { label: 'Ratios by method', link: pageLink('brewing') },
          { label: 'Brew guides', link: collectionLink('brew-guides') },
          { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        about: [{ label: 'About', link: pageLink('about') }, { label: 'Producers', link: collectionLink('producers') }],
        contactEmail: 'hello@emberparcel.example'
      }, 'default', sampleImage('ember-roast-line', 'Fourteen coffee beans in a row, each roasted a little further than the one before, from raw green to very dark brown'))
  }
);
