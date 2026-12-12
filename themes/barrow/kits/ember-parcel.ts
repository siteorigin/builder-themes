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
 *   /brewing/                           Preparation guide: ratios and steps by method
 *   /brew-guides/                       Local editorial collection "Brew guides" (index); /brew-guides/<slug>/ its three entries
 *   /producers/                         Local editorial collection "Producers" (index); /producers/<slug>/ its two entries
 *   /about/                             The roastery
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
const BREW_GUIDES = '@collection:brew-guides';
const GRINDS = ['Whole bean', 'Espresso machine', 'Moka pot', 'Pour-over', 'French press'];
const SIZE = { name: 'Size', values: ['250 g', '1 kg'] };
const GRIND = { name: 'Grind', values: GRINDS };

const STORE = 'Store in the bag, sealed, away from light and heat, and grind just before brewing. The roast date is printed on the bag.';

export const EMBER_PARCEL_SHOP = {
  collections: [
    { handle: 'single-origin', title: 'Single origin', description: 'One farm or region, roasted to show it.', image: img('ember-lantern', 'A matte terracotta coffee bag with a blank label, standing upright'), products: ['ridge-washed', 'lantern-honey', 'harbour-natural'] },
    { handle: 'blends-and-decaf', title: 'Blends and decaf', description: 'Everyday coffees for the espresso machine and the filter.', image: img('ember-espresso', 'A cream coffee bag with a thin caramel band'), products: ['house-espresso', 'house-filter', 'night-decaf'] },
    { handle: 'brewing-gear', title: 'Brewing gear', description: 'A pour-over dripper, a hand grinder and a stoneware mug.', image: img('ember-dripper', 'A white ceramic pour-over dripper on a glass server'), products: ['ceramic-dripper', 'stoneware-mug', 'hand-grinder'] }
  ],
  products: [
    { handle: 'ridge-washed', title: 'Ridge, washed', vendor: 'Ember Parcel', price: '16.00', description: 'A light-roasted washed coffee from Ethiopia, bright and tea-like.\n\nRoast date is printed on every bag. Best brewed as a filter coffee.', images: [img('ember-ridge', 'A kraft coffee bag with a plain label, standing upright'), img('ember-hero', 'Coffee dripping from a ceramic dripper into a glass server')], options: [SIZE, GRIND] },
    { handle: 'lantern-honey', title: 'Lantern, honey process', vendor: 'Ember Parcel', price: '15.00', description: 'A medium-roasted honey-processed coffee from Colombia. Sweet, round and easy to like.\n\nRoast date is printed on every bag.', images: [img('ember-lantern', 'A matte terracotta coffee bag with a blank label, standing upright'), img('ember-farm', 'Sloping shaded coffee terraces with green hills and low cloud')], options: [SIZE, GRIND] },
    { handle: 'harbour-natural', title: 'Harbour, natural', vendor: 'Ember Parcel', price: '14.00', description: 'A medium-dark natural-process coffee from Brazil. Chocolatey and low in acidity, good for espresso and for milk.', images: [img('ember-harbour', 'A sage-green coffee bag with a blank label, standing upright')], options: [SIZE, GRIND] },
    { handle: 'house-espresso', title: 'House espresso', vendor: 'Ember Parcel', price: '14.00', description: 'Our everyday espresso blend, roasted medium-dark. Balanced, sweet and forgiving.', images: [img('ember-espresso', 'A cream coffee bag with a thin caramel band')], options: [SIZE, GRIND] },
    { handle: 'house-filter', title: 'House filter', vendor: 'Ember Parcel', price: '13.00', description: 'Our everyday filter blend, roasted light to medium. Clean and fruity.', images: [img('ember-filter', 'An oat-coloured coffee bag with a blank label')], options: [SIZE, GRIND] },
    { handle: 'night-decaf', title: 'Night, decaf', vendor: 'Ember Parcel', price: '15.00', description: 'A dark-roasted decaffeinated coffee for the evening. Dark chocolate and cherry.', available: false, images: [img('ember-night', 'A charcoal coffee bag, dark roast')], options: [SIZE, GRIND] },
    { handle: 'ceramic-dripper', title: 'Ceramic dripper', vendor: 'Ember Parcel', price: '38.00', description: 'A white ceramic pour-over dripper with a single large hole, for papers sold in any shop.', images: [img('ember-dripper', 'A white ceramic pour-over dripper on a glass server')] },
    { handle: 'stoneware-mug', title: 'Stoneware mug', vendor: 'Ember Parcel', price: '24.00', description: 'A speckled stoneware mug in sand, 300 ml.', images: [img('ember-mug', 'A speckled stoneware mug with a matt sand glaze')] },
    { handle: 'hand-grinder', title: 'Hand grinder', vendor: 'Ember Parcel', price: '79.00', description: 'A compact hand grinder in brushed steel and walnut, with adjustable burrs, for filter and espresso.', images: [img('ember-grinder', 'A compact hand coffee grinder in brushed steel and walnut')] }
  ]
};

export const EMBER_PARCEL_KIT: SiteKit = siteKit(
  {
    id: 'ember-parcel',
    name: 'Ember Parcel Coffee',
    description: 'A coffee roaster’s online shop: origin, process, roast and grind by brew method on every bag, brewing gear, a brew ratios page, and brew guides and producer stories as blogs, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['coffee', 'coffee roaster', 'specialty coffee', 'food and drink', 'packaged goods', 'brewing', 'online store', 'ecommerce', 'shopify'],
    siteDescription: '{siteName}: small-batch coffee, roasted to order and described plainly.',
    variation: 'bright-goods',
    shopSamples: EMBER_PARCEL_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Small-batch coffee from {siteName}.' }, (b) => [
        // The shelf itself is the picture: six coffees with their prices, beside the shop's one promise.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Coffee for how you brew',
          lead: 'Choose by origin, roast and tasting notes. Whole bean, or ground for your brewer.',
          primaryLabel: 'Shop single origins',
          primaryLink: collectionRoute('single-origin'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ember-hero', 'Coffee dripping from a fluted ceramic dripper into a glass server, with an orange coffee bag behind it in the dark')
        }, { variant: { tone: 'muted', layout: 'wall', height: 'screen' }, overrides: { container: { base: { 'var:copyShare': 5 } }, media: { base: { objectPosition: '50% 60%' } } }, slots: { products: [shelf(b, 3, 6, { showBadge: true })] } }),
        // Shopping starts from how you brew: each method is a route to the coffee and kit for it, and the grind is
        // chosen on each coffee's own page, beside its price.
        b.place('features.grid', {
          eyebrow: 'Brewing',
          heading: 'Shop by how you brew',
          lead: '',
          items: [
            { icon: 'coffee', image: { assetId: null, alt: '' }, title: 'Pour-over and filter', description: 'The single origins, roasted to show where they grew. Start with the lightest.', linkLabel: 'Single origins', link: collectionRoute('single-origin') },
            { icon: 'flame', image: { assetId: null, alt: '' }, title: 'Espresso and moka pot', description: 'The house espresso and the darker blends, roasted for the machine and for milk.', linkLabel: 'Blends and decaf', link: collectionRoute('blends-and-decaf') },
            { icon: 'timer', image: { assetId: null, alt: '' }, title: 'What to brew it with', description: 'A ceramic dripper, a hand grinder and a mug: the few things worth having on the counter.', linkLabel: 'Brewing gear', link: collectionRoute('brewing-gear') }
          ]
        }, { variant: { layout: 'routes' } }),
        b.place('blog.posts', { collection: BREW_GUIDES, eyebrow: 'Guides', heading: 'Brew guides', lead: 'Pour-over, espresso and grind, step by step.', count: 3, imageShape: '4/3', showDate: false, showAuthor: false }, { variant: { layout: 'grid' } }),
        // Provenance last, tied to a coffee on the shelf: the farm photograph is Lantern's own second picture.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Where Lantern grows',
          headingLevel: 'h2',
          lead: 'Huila, in Colombia. It is honey processed: the beans dry with some of the fruit still on them, for a rounder, sweeter cup than a washed coffee.',
          primaryLabel: 'Shop Lantern',
          primaryLink: productRoute('lantern-honey'),
          secondaryLabel: 'Producer stories',
          secondaryLink: collectionLink('producers'),
          image: sampleImage('ember-farm', 'Sloping shaded coffee terraces with green hills and low cloud')
        }, { variant: { tone: 'inverse', height: 'story' }, overrides: { container: { base: { 'var:copyShare': 5 } } } }),
        signupBand(b, { heading: 'New coffees, by email', lead: 'A short note when a new coffee is on the shelf.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every coffee and tool at {siteName}.' }, (b) => shopPage(b, { lead: 'Single origins, blends and brewing gear.', layout: 'three-columns' })),
      collectionKitPage('single-origin', 'Single origin', 'One farm or region, roasted to show it. Origin, process and notes are on every page.', 'Single-origin coffee from {siteName}.'),
      collectionKitPage('blends-and-decaf', 'Blends and decaf', 'Everyday coffees for the espresso machine and the filter, and one for the evening.', 'Blends and decaf from {siteName}.'),
      collectionKitPage('brewing-gear', 'Brewing gear', 'A dripper, a grinder and a mug: the few things worth having.', 'Brewing gear from {siteName}.'),
      kitPage({ key: 'product-lantern-honey', title: 'Lantern, honey process', route: '/products/lantern-honey/', description: 'Lantern, a Colombian honey-process coffee from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          category: { title: 'Single origin', handle: 'single-origin' },
          choice: { note: 'Whole bean, or ground for your brewer.', linkLabel: 'Brewing guide', link: pageLink('brewing') },
          facts: [
            { label: 'Origin', value: 'Colombia, Huila' },
            { label: 'Process', value: 'Honey' },
            { label: 'Roast', value: 'Medium' },
            { label: 'Tasting notes', value: 'Red apple, caramel, almond' },
            { label: 'Best for', value: 'Pour-over, moka pot and espresso' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage',
          moreHeading: 'Keep browsing'
        })
      ),
      kitPage({ key: 'brewing', title: 'Brewing', route: '/brewing/', description: 'How to brew coffee at home, from {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Guide', heading: 'Brewing at home', lead: 'A starting point for each method. Change one thing at a time and taste the difference.', image: sampleImage('ember-pull', 'Two streams of espresso falling into a speckled stoneware cup') }, campaign),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Start here',
          lead: 'Ratios are weight of coffee to weight of water.',
          caption: 'Ratio, grind and time for each brew method',
          table: table(['Method', 'Ratio', 'Grind', 'Time'], [['Pour-over', '1 : 16', 'Medium', '3 min'], ['French press', '1 : 15', 'Coarse', '4 min'], ['Moka pot', 'Fill basket', 'Fine', '4 min'], ['Espresso', '1 : 2', 'Very fine', '25 to 30 s']]),
          rowHeaders: true
        }),
        b.place('content.steps', {
          eyebrow: 'Pour-over',
          heading: 'A pour-over, step by step',
          lead: '',
          steps: [
            { icon: 'scale', title: 'Weigh', description: '20 g of coffee, ground medium, and 320 g of water.' },
            { icon: 'droplet', title: 'Bloom', description: 'Wet the grounds with twice their weight in water and wait 30 seconds.' },
            { icon: 'timer', title: 'Pour', description: 'Add the rest in slow circles, finishing at about three minutes.' },
            { icon: 'coffee', title: 'Drink', description: 'Swirl the server and taste.' }
          ],
          actionLabel: 'Shop coffee',
          actionLink: collectionRoute('single-origin')
        }, muted)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The roastery behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small roastery', lead: '{siteName} roasts a few coffees at a time and describes each one plainly.', image: sampleImage('ember-story', 'A small roastery bench with jute sacks of green coffee, a hand scoop and a sample roaster') }, campaign),
        b.place('content.media', {
          eyebrow: 'The roastery',
          heading: 'Small batches, roasted for how you brew',
          body: ['We roast in a small drum roaster, a batch at a time, and print the roast date on every bag.', 'We keep the list short: a few single origins, two blends and a decaf, so every coffee on the shelf is one we can talk about.'],
          points: [{ text: 'Small batches' }, { text: 'Roast date on every bag' }, { text: 'A short list, kept fresh' }],
          image: sampleImage('ember-farm', 'Sloping shaded coffee terraces with green hills and low cloud'),
          actionLabel: 'Shop coffee',
          actionLink: SHOP_LINK,
          linkLabel: ''
        }, { variant: { layout: 'media-end' } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) =>
        deliveryPage(b, {
          intro: 'How coffee arrives, and what to do if it is not right.',
          items: [
            { question: 'How is coffee delivered?', answer: 'Choose a delivery option at checkout. The roast date is printed on each bag.' },
            { question: 'Can I return coffee?', answer: 'Coffee is food, so our returns policy, shown at checkout, says what we can take back. If something is wrong with your order, email us and we will reply with what to do.' },
            { question: 'What if my bag arrives damaged?', answer: 'Email us a photograph and your order number, and we will reply with what to do next.' }
          ]
        })
      ),
      ...sampleProductPages(EMBER_PARCEL_SHOP, ['lantern-honey'], {
        'ridge-washed': {
          note: 'Whole bean, or ground for your brewer.',
          facts: [
            { label: 'Origin', value: 'Ethiopia' },
            { label: 'Process', value: 'Washed' },
            { label: 'Roast', value: 'Light' },
            { label: 'Tasting notes', value: 'Lemon, black tea, jasmine' },
            { label: 'Best for', value: 'Pour-over and filter' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'harbour-natural': {
          note: 'Whole bean, or ground for your brewer.',
          facts: [
            { label: 'Origin', value: 'Brazil' },
            { label: 'Process', value: 'Natural' },
            { label: 'Roast', value: 'Medium-dark' },
            { label: 'Tasting notes', value: 'Chocolate, hazelnut, dried fig' },
            { label: 'Best for', value: 'Espresso, moka pot and milk' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'house-espresso': {
          note: 'Whole bean, or ground for your brewer.',
          facts: [
            { label: 'Origin', value: 'Brazil and Colombia' },
            { label: 'Process', value: 'Natural and washed' },
            { label: 'Roast', value: 'Medium-dark' },
            { label: 'Tasting notes', value: 'Cocoa, toffee, almond' },
            { label: 'Best for', value: 'Espresso and moka pot' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'house-filter': {
          note: 'Whole bean, or ground for your brewer.',
          facts: [
            { label: 'Origin', value: 'Ethiopia and Colombia' },
            { label: 'Process', value: 'Washed' },
            { label: 'Roast', value: 'Light to medium' },
            { label: 'Tasting notes', value: 'Red berries, honey, citrus' },
            { label: 'Best for', value: 'Pour-over and French press' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'night-decaf': {
          note: 'Whole bean, or ground for your brewer.',
          facts: [
            { label: 'Origin', value: 'Colombia' },
            { label: 'Process', value: 'Washed, then decaffeinated' },
            { label: 'Roast', value: 'Dark' },
            { label: 'Tasting notes', value: 'Dark chocolate, cherry' },
            { label: 'Best for', value: 'Any method' },
            { label: 'Brewing', value: 'Ratios and steps by method', link: pageLink('brewing') }
          ],
          care: STORE,
          careTitle: 'Storage'
        },
        'ceramic-dripper': {
          note: 'Fits standard cone papers. The server in the picture is not included.',
          facts: [
            { label: 'Material', value: 'Glazed ceramic' },
            { label: 'Makes', value: 'One or two cups' },
            { label: 'Brewing', value: 'Pour-over, step by step', link: pageLink('brewing') }
          ],
          care: 'Rinse after each use. Safe in the dishwasher.'
        },
        'stoneware-mug': {
          note: 'Holds 300 ml.',
          facts: [
            { label: 'Material', value: 'Stoneware with a matt sand glaze' },
            { label: 'Holds', value: '300 ml' }
          ],
          care: 'Hand wash, or use the dishwasher.'
        },
        'hand-grinder': {
          note: 'Adjusts from espresso to French press.',
          facts: [
            { label: 'Material', value: 'Brushed steel and walnut' },
            { label: 'Burrs', value: 'Conical, adjustable' },
            { label: 'Grind settings', value: 'By brewing method', link: pageLink('brewing') }
          ],
          care: 'Brush the burrs out every few weeks. Keep the grinder dry.'
        }
      }),
      searchKitPage('Search {siteName}.'),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) =>
        contactPage(b, { lead: 'Questions about a coffee, a grind or an order? Write to us and we will reply by email.', email: 'hello@emberparcel.example', extra: [{ icon: 'clock', label: 'Replies', value: 'By email, on working days' }] })
      )
    ],
    collections: [
      {
        key: 'brew-guides',
        settings: { name: 'Brew guides', singularName: 'Guide', route: '/brew-guides/', kind: 'editorial' },
        entryLayout: 'article',
        inMenu: true,
        entries: [
          {
            title: 'Pour-over, step by step',
            publishedAt: '2026-10-20',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Twenty grams, three hundred and twenty of water and about three minutes.',
            featuredImage: sampleRef('ember-dripper'),
            body: ['A pour-over is the simplest way to taste a coffee clearly.', '## You will need', 'A dripper, a paper filter, a scale, a kettle and 20 g of coffee, ground medium.', '## Brew', 'Rinse the paper, add the coffee, bloom with 40 g of water for 30 seconds, then pour to 320 g in slow circles. It should finish around three minutes.', 'The [ceramic dripper and hand grinder](/collections/brewing-gear/) are in Brewing gear; for a first pour-over, try a [single origin](/collections/single-origin/).'].join('\n\n')
          },
          {
            title: 'Brewing espresso at home',
            publishedAt: '2026-09-18',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Weigh the dose, weigh the shot and change only the grind.',
            featuredImage: sampleRef('ember-pull'),
            body: ['A good home espresso comes from repeating one recipe.', '## Start with', '18 g of ground coffee in, 36 g of espresso out, in 25 to 30 seconds.', '## Then adjust', 'If it runs fast and tastes sharp, grind finer. If it runs slowly and tastes bitter, grind coarser. Change one thing at a time.', 'The [house espresso](/collections/blends-and-decaf/) is roasted for this recipe.'].join('\n\n')
          },
          {
            title: 'Choosing a grind',
            publishedAt: '2026-08-25',
            draft: false,
            authors: [{ credit: 'Ember Parcel' }],
            excerpt: 'Grind is named by how you brew, so you pick the method and we do the rest.',
            featuredImage: sampleRef('ember-grinder'),
            body: ['Grind size controls how fast water moves through the coffee.', '## By method', 'Espresso is very fine, a moka pot fine, a pour-over medium, a French press coarse. Whole bean is best if you own a grinder.', '## If it tastes off', 'Sour and thin usually means too coarse; bitter and heavy, too fine.', 'Each coffee is sold whole or ground for your method: choose the grind on its page, as on [Lantern, honey process](/products/lantern-honey/).'].join('\n\n')
          }
        ]
      },
      {
        // Sample producers: a merchant replaces them with the real farms and stations behind each coffee, and claims no
        // certification, premium or impact it cannot document.
        key: 'producers',
        settings: { name: 'Producers', singularName: 'Producer', route: '/producers/', kind: 'editorial' },
        entryLayout: 'article',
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
            featuredImage: sampleRef('ember-story'),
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
      ], { surface: 'campaign' }),
    footer: (b) =>
      shopFooter(b, {
        tagline: 'Small-batch coffee, roasted to order and described plainly.',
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
      })
  }
);
