/**
 * Relay Sound, a listening shop. Six pieces on the shelf, a test bench for each product and a
 * connection guide for the question that brings people to the counter. The shop, collections and
 * products have the storefront's own routes. Listening notes is a local editorial collection.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { ShopSamples } from '@shared/shop-samples';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  DELIVERY_COST,
  SHOP_LINK,
  collectionKitPage,
  collectionRoute,
  messageForm,
  para,
  productBody,
  productRoute,
  searchKitPage,
  shelf,
  shopFooter,
  shopHeader,
  signupBand
} from './shared';
import { table } from '../defaults';

const contact = 'listen@relaysound.example';
const connections = pageLink('connections');
const notes = collectionLink('listening-notes');
const image = (id: string) => sampleImage(`relay-${id}`);
const photo = (id: string, alt: string) => ({ assetId: sampleRef(`relay-${id}`), alt });
const monitor = photo('monitor', 'Powder-blue Monitor headphones with navy ear cushions');
const radio = photo('radio', 'An orange radio with a black tuning dial');
const cable = photo('cable', 'An orange stereo cable with a 3.5 mm plug at each end');
const lengths = { name: 'Lead length', values: ['1.2 m', '3 m'] };

const categories = [
  { handle: 'headphones', title: 'Headphones', description: 'Around the ear, on the ear or tucked inside it. Start with the fit, then check the plug.', image: monitor, products: ['monitor', 'light', 'pocket-buds'] },
  { handle: 'players', title: 'Players & speakers', description: 'A player for the tapes you kept, a radio for breakfast and a speaker for the shelf.', image: radio, products: ['table-radio', 'tape-player', 'shelf-speaker'] },
  { handle: 'accessories', title: 'Accessories', description: 'A lead long enough to reach the sofa, a case for the train and fresh pads for your headphones.', image: cable, products: ['stereo-lead', 'travel-case', 'monitor-pads'] }
];

/** Sample prices and availability live here alone. A connected store has its own. */
export const RELAY_SOUND_SHOP = {
  collections: categories,
  products: [
    {
      handle: 'monitor', title: 'Monitor headphones', price: '148.00',
      description: 'The soft rim of each cup sits around your ear. A fabric band spreads the weight, and the lead unplugs at both ends for packing.',
      images: [monitor, photo('commute', 'The blue headphones worn on a train, with the orange lead attached'), cable], options: [lengths]
    },
    {
      handle: 'table-radio', title: 'Table radio', price: '86.00',
      description: 'One dial finds a station and the other sets the volume. The aerial folds flat along the top when the radio goes back on the shelf.',
      images: [radio, photo('radio-room', 'The radio beside a cup on a kitchen counter')]
    },
    {
      handle: 'tape-player', title: 'Pocket tape player', price: '94.00',
      description: 'A portable player for your old cassettes. The window shows how much tape is left on the side. The orange key starts playback.',
      images: [photo('deck', 'A silver cassette player with five keys on top'), photo('jack', 'The headphone socket on the side of the player')]
    },
    {
      handle: 'light', title: 'Light headphones', price: '54.00',
      description: 'An open pair that rests on top of the ears. The slim metal band slides to fit, and the orange foam lifts off for replacement.',
      images: [photo('light', 'Slim on-ear headphones with orange foam pads')]
    },
    {
      handle: 'shelf-speaker', title: 'Shelf speaker', price: '120.00',
      description: 'A cloth-covered speaker with one volume dial. Leave it paired to your phone, or use the rear input for a tape player.',
      images: [photo('speaker', 'A small rectangular speaker in navy cloth with a silver dial')]
    },
    {
      handle: 'stereo-lead', title: 'Stereo lead', price: '16.00',
      description: 'A bright braided cable with two straight plugs. Use it between a source and a speaker, or as a spare for the Monitor headphones.',
      images: [cable, photo('jack', 'A plug beside the socket it fits')], options: [lengths]
    },
    {
      handle: 'pocket-buds', title: 'Pocket earbuds', price: '76.00',
      description: 'A pair of wireless earbuds in a small charging case. Try a different tip on each side if one ear feels looser.',
      images: [photo('buds', 'Two navy earbuds and an open blue charging case')], available: false
    },
    {
      handle: 'travel-case', title: 'Travel case', price: '32.00',
      description: 'A rigid zipped case cut for the Monitor headphones. The inside pocket keeps the two metal plugs away from the ear cups.',
      images: [photo('case', 'Navy travel case with an orange zip pull')]
    },
    {
      handle: 'monitor-pads', title: 'Monitor ear pads', price: '24.00',
      description: 'Two navy velour cushions for the Monitor. Their oval opening and depth match the original pair.',
      images: [photo('pads', 'Two oval ear cushions in dark navy velour'), monitor]
    }
  ].map((product) => ({ ...product, vendor: 'Relay Sound' }))
} satisfies ShopSamples;

type Equipment = {
  statement: string;
  meaning: string;
  choice: string;
  facts: [string, string, string?][];
  care: string;
  pair: [handle: string, reason: string];
};

const specifications: Record<string, Equipment> = {
  monitor: {
    statement: '3.5 mm', meaning: 'Stereo plug at both ends. The orange lead comes out for travel.',
    choice: 'Choose the short lead for a pocket player or the long one for an armchair.',
    facts: [['Fit', 'Over the ear'], ['Connection', 'Wired'], ['In the box', 'One stereo lead', 'stereo-lead'], ['Cushions', 'Replaceable velour', 'monitor-pads']],
    care: 'Unplug the lead before putting the headphones away. Give the velour a light brush with a dry cloth.',
    pair: ['travel-case', 'The cups lie flat in the case. Tuck the lead under the mesh to keep the plugs clear of the metal.']
  },
  'table-radio': {
    statement: 'FM', meaning: 'A built-in speaker and an analogue dial. No phone needed.',
    choice: 'For private listening, use wired headphones with the socket at the back.',
    facts: [['Tuning', 'Manual'], ['Power', 'Four AA batteries'], ['Aerial', 'Folding'], ['Output', '3.5 mm headphones']],
    care: 'Dust the grille with a soft brush. Fold the aerial before moving the radio.',
    pair: ['light', 'Listen to the early programme while the rest of the house sleeps. The Light headphones plug straight in.']
  },
  'tape-player': {
    statement: 'Compact cassette', meaning: 'Plays one side at a time. Turn the tape over for side two.',
    choice: 'Bring your own headphones or connect the player to a powered speaker. There’s no speaker inside.',
    facts: [['Playback', 'Stereo'], ['Output', '3.5 mm'], ['Power', 'Two AA batteries'], ['Recording', 'Playback only']],
    care: 'Press stop before opening the door. Put each cassette back in its box to keep dust off the tape.',
    pair: ['shelf-speaker', 'Run a stereo lead from the headphone socket to the speaker’s rear input to play a tape for the room.']
  },
  light: {
    statement: 'On ear', meaning: 'An open frame with small pads that sit against the ear.',
    choice: 'The lead is fixed. Check that your player takes a round 3.5 mm plug.',
    facts: [['Headband', 'Adjustable steel'], ['Pads', 'Round foam'], ['Lead', 'Fixed, 1.2 m'], ['Plug', '3.5 mm stereo']],
    care: 'Wipe the band with a dry cloth. Lift off the foam pads gently to brush away lint.',
    pair: ['tape-player', 'The short lead reaches a pocket without leaving a long loop of cable in your lap.']
  },
  'pocket-buds': {
    statement: 'Wireless', meaning: 'Pairs with a phone or laptop over Bluetooth.',
    choice: 'The tape player and radio both use a cable. For either one, choose wired headphones.',
    facts: [['Fit', 'In the ear'], ['Tips', 'Small, medium and large'], ['Charging', 'USB-C case'], ['Cable input', 'None']],
    care: 'Wipe the tips with a clean, dry cloth. Return the earbuds to their case when you finish listening.',
    pair: ['light', 'For a pocket player with a round socket, this small wired pair rests lightly on the ear.']
  },
  'shelf-speaker': {
    statement: 'Two inputs', meaning: 'Bluetooth for a phone, or a 3.5 mm cable for a player.',
    choice: 'The cable input takes priority. Unplug the stereo lead to go back to Bluetooth.',
    facts: [['Power', 'USB-C'], ['Input', 'Bluetooth or 3.5 mm'], ['Control', 'Top volume dial'], ['Audio lead', 'Sold separately', 'stereo-lead']],
    care: 'Use a clean, dry brush for the cloth. Leave a little space at the back for the plugs.',
    pair: ['stereo-lead', 'The 1.2 m lead suits a player on the same shelf. For a listening chair across the room, measure the run first.']
  },
  'stereo-lead': {
    statement: '3.5 to 3.5 mm', meaning: 'The same straight stereo plug on each end.',
    choice: 'Measure the path along the furniture and leave a little slack at each socket.',
    facts: [['Plugs', 'Stereo TRS'], ['Cover', 'Braided fabric'], ['Fits', 'Monitor headphones', 'monitor'], ['Also fits', 'Shelf speaker input', 'shelf-speaker']],
    care: 'Pull on the plug body when disconnecting. Wrap the cable in loose loops and use the attached strap.',
    pair: ['monitor', 'Both lengths fit the Monitor headphones. The plug at the ear cup is the same size as the one at your player.']
  },
  'travel-case': {
    statement: 'Monitor fit', meaning: 'The two recesses follow the shape of the Monitor ear cups.',
    choice: 'For the original over-ear pair. The wire band of the Light headphones needs a different shape.',
    facts: [['Shell', 'Rigid'], ['Closure', 'Zip'], ['Inside', 'Mesh cable pocket'], ['Fits', 'Monitor headphones', 'monitor']],
    care: 'Empty the pocket, then use a soft brush to clear the zip and seams.',
    pair: ['monitor', 'Turn the ear cups flat and slide the headband all the way in before closing the zip.']
  },
  'monitor-pads': {
    statement: 'One pair', meaning: 'Two oval cushions for the Monitor ear cups.',
    choice: 'Compare the oval rim with your headphones. The round Light pads have a different mounting edge.',
    facts: [['Material', 'Navy velour'], ['Shape', 'Oval'], ['Fits', 'Monitor headphones', 'monitor'], ['Pack', 'Left and right']],
    care: 'Take the old pad off at the edge. Work the new lip around the rim a little at a time until it lies flat.',
    pair: ['monitor', 'Check the shape of the cup and its outer groove against the original headphones.']
  }
};

const products = RELAY_SOUND_SHOP.products;
const piece = (handle: string) => products.find((item) => item.handle === handle)!;
const categoryLinks = categories.map(({ title, handle }) => ({ label: title, link: collectionRoute(handle) }));
const ask = (b: ContentBuilder) =>
  b.place('cta.banner', {
    eyebrow: 'At the counter', heading: 'Will it fit?', lead: 'Send the model names of the two pieces you want to connect. We’ll help you check the sockets.',
    primaryLabel: 'Ask the shop', primaryLink: pageLink('contact'),
    secondaryLabel: 'Connection guide', secondaryLink: connections
  }, { variant: { layout: 'line', tone: 'muted' } });

/** Offer a complementary piece even when the store is offline. The relationship belongs to this shop. */
const alongside = (b: ContentBuilder, handle: string) => {
  const [other, reason] = specifications[handle].pair;
  const item = piece(other);
  return [
    b.place('cta.banner', {
      eyebrow: 'Goes with', heading: item.title, lead: reason, image: item.images[0], wholePicture: true,
      primaryLabel: 'View product', primaryLink: productRoute(other), secondaryLabel: 'All equipment', secondaryLink: SHOP_LINK
    }, { variant: { tone: 'muted', layout: 'start' } })
  ];
};

const productPages = products.map((product) => {
  const handle = product.handle;
  const category = categories.find((group) => group.products.includes(handle))!;
  const info = specifications[handle];
  return kitPage(
    { key: `product-${handle}`, title: product.title, route: `/products/${handle}/`, description: product.description, inMenu: false },
    (b) => productBody(b, {
      product, category, statement: info.statement, statementNote: info.meaning,
      choice: { note: info.choice, linkLabel: 'Check compatibility', link: connections },
      facts: info.facts.map(([label, value, target]) => ({ label, value, ...(target ? { link: productRoute(target) } : {}) })),
      care: info.care, moreHeading: 'Goes with', look: { layout: 'bench', after: alongside },
      ...(handle === 'pocket-buds' ? { soldOut: {
        note: 'If you need a wireless pair, check back here. For a phone with a headphone socket, the Light pair is a wired alternative.',
        label: 'See Light headphones', link: productRoute('light'), picture: image('light')
      } } : {})
    })
  );
});

/** The category switcher above the equipment stays in the same place throughout the catalogue. */
function listing(b: ContentBuilder, category?: typeof categories[number]): string[] {
  return [
    b.place('intro.page', {
      heading: category?.title ?? 'All equipment',
      lead: category?.description ?? 'Choose a pair for the train, a radio for the kitchen or a cable to give an old player another turn.',
      showBreadcrumbs: !!category
    }, { variant: { layout: 'wide', size: 'listing' }, slots: { under: [
      b.place('shop.collection-grid', { heading: '', lead: '', navLabel: 'Equipment categories' }, { variant: { layout: 'links', tone: 'plain' } })
    ] } }),
    b.place('shop.product-grid', {
      heading: '', lead: '', source: category ? 'collection' : 'manual', pageSize: 12, showBadge: true, quickAdd: true,
      unavailableMessage: 'The online shop is unavailable right now.'
    }, { variant: { layout: 'three-columns' }, slots: { filters: [b.place('shop.collection-filters')] } }),
    ...(category?.handle === 'headphones' ? [
      b.place('pricing.compare', {
        eyebrow: 'Headphones', heading: 'Which pair fits?', lead: 'Compare the fit first. Then check the connection on your player.',
        planOne: { name: 'Monitor', price: '', period: '', actionLabel: 'See Monitor', actionLink: productRoute('monitor') },
        planTwo: { name: 'Light', price: '', period: '', actionLabel: 'See Light', actionLink: productRoute('light') },
        planThree: { name: 'Pocket', price: '', period: '', actionLabel: 'See Pocket', actionLink: productRoute('pocket-buds') },
        features: [
          { feature: 'Fit', one: 'text', oneNote: 'Over the ear', two: 'text', twoNote: 'On the ear', three: 'text', threeNote: 'In the ear' },
          { feature: 'At the ear', one: 'text', oneNote: 'Velour cushions', two: 'text', twoNote: 'Foam pads', three: 'text', threeNote: 'Three tip sizes' },
          { feature: 'Lead', one: 'text', oneNote: 'Detachable', two: 'text', twoNote: 'Fixed', three: 'text', threeNote: 'Wireless' },
          { feature: '3.5 mm socket', detail: 'On our Pocket tape player and Table radio.', one: 'included', two: 'included', three: 'excluded' },
          { feature: 'Bluetooth', one: 'excluded', two: 'excluded', three: 'included' }
        ],
        includedLabel: 'Yes', excludedLabel: 'No', note: 'The Pocket earbuds charge in their case. The other two pairs take their power from the player.'
      }, { variant: { highlight: 'none', marks: 'words' } }),
      b.place('features.bento', {
        eyebrow: 'Monitor',
        heading: 'On the train and in the bag',
        lead: '',
        items: [
          { title: 'Around the ear', description: 'The oval cups surround the ear. The orange lead unplugs at both ends when it’s time to pack.', image: image('commute'), linkLabel: 'Try the Monitor', link: productRoute('monitor') },
          { title: 'Fresh pads', description: 'The same oval opening in a fresh pair of velour pads.', image: image('pads'), linkLabel: 'Monitor ear pads', link: productRoute('monitor-pads') },
          { title: 'A pocket for the lead', description: 'The metal plugs stay clear of the cups.', image: image('case'), linkLabel: 'Travel case', link: productRoute('travel-case') }
        ]
      }, { variant: { tone: 'muted', shape: 'square' } })
    ] : []),
    ask(b)
  ];
}

const plugGuide = (b: ContentBuilder) =>
  b.place('content.media', {
    eyebrow: 'Connection guide', heading: 'Two rings, one lead',
    body: ['The black rings divide this plug into three contacts. Both ends are the same, so either one fits the player.'],
    image: image('jack'), phoneOrder: 'image',
    points: [
      { label: 'Tip', text: 'Left channel' }, { label: 'Middle ring', text: 'Right channel' }, { label: 'Sleeve', text: 'Shared return' }
    ],
    actionLabel: 'Check what fits', actionLink: connections, linkLabel: 'Shop leads and cases', link: collectionRoute('accessories')
  }, { variant: { width: 'edge', points: 'rows', layout: 'media-end', tone: 'muted' } });

const questions = [
  { question: 'Can I play a cassette through the Shelf speaker?', answer: para('Yes. Run the stereo lead from the headphone socket on the player to the input on the back of the speaker.') },
  { question: 'Can the radio send sound to the Pocket earbuds?', answer: para('The radio has a wired output only. Use the Light or Monitor headphones. The Pocket earbuds pair with a Bluetooth source such as a phone.') },
  { question: 'Will the Monitor ear pads fit the Light headphones?', answer: para('The two pairs have different rims. The Monitor takes an oval cushion, while the Light uses a round foam cover.') },
  { question: 'Which lead should I choose for an armchair?', answer: para('Measure from the player to the chair along the route the lead will take. Leave some slack so you can turn your head. We offer 1.2 m and 3 m lengths.') }
];

export const RELAY_SOUND_KIT: SiteKit = siteKit(
  {
    id: 'relay-sound',
    name: 'Relay Sound',
    description: 'An audio shop with a midnight shelf of headphones, radios and players. Show the connector beside each order, pair equipment with the right accessories and publish listening notes.',
    siteTypes: ['shop', 'business'],
    tags: ['audio', 'headphones', 'electronics', 'music', 'equipment', 'accessories', 'dark', 'online store', 'shopify'],
    sampleSiteName: 'Relay Sound',
    siteDescription: 'Headphones, players and the pieces that connect them from {siteName}.',
    variation: 'cool-goods',
    shopSamples: RELAY_SOUND_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Headphones, players and accessories from {siteName}.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'On the move', heading: 'The morning listen', lead: 'Over-ear headphones for the long way to work.',
          image: image('commute'), pictureLabel: 'Monitor headphones', pictureLink: productRoute('monitor'),
          primaryLabel: 'Shop headphones', primaryLink: collectionRoute('headphones'), secondaryLabel: '', phoneOrder: 'picture', fullShelf: true
        }, {
          variant: { layout: 'default', tone: 'muted' },
          overrides: { container: { base: { 'var:copyShare': 4 } }, media: { base: { objectPosition: '43% 48%' } } },
          slots: { products: [shelf(b, 6, 6, { showBadge: true })] }
        }),
        b.place('shop.collection-grid', { heading: 'Browse the shop', lead: '', showDescriptions: true }, { variant: { layout: 'directory' } }),
        plugGuide(b),
        b.place('content.media', {
          eyebrow: 'Listening notes', heading: 'A radio by the kettle',
          body: ['One dial for the station, one for the volume. Our morning starts before anyone reaches for a phone.'],
          image: image('radio-room'), points: [], actionLabel: 'Read listening notes', actionLink: notes,
          linkLabel: 'See the radio', link: productRoute('table-radio')
        }),
        signupBand(b, { heading: 'From the counter', lead: 'New arrivals, replacement parts and a listening note from the shop.' }, 'inverse')
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Browse the full range of equipment from {siteName}.' }, (b) => listing(b)),
      ...categories.map((group) => collectionKitPage(group.handle, group.title, group.description, (b) => listing(b, group))),
      ...productPages,
      kitPage({ key: 'connections', title: 'Connection guide', route: '/connections/', description: 'Match a player to a speaker or headphones, and find the lead you need.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Connection guide', heading: 'What plugs into what?',
          lead: 'Start with the device playing the sound. Look for the headphone socket, then check what the other end needs.',
          image: image('jack'), backLabel: 'Shop all equipment', backLink: SHOP_LINK
        }, { variant: { layout: 'media-start' } }),
        b.place('data.table', {
          eyebrow: '', heading: 'Match your equipment', caption: 'Connections for the models in this shop',
          lead: 'The short and long leads have the same 3.5 mm plug at both ends.',
          table: table(['Source', 'Listen on', 'Connection'], [
            ['Pocket tape player', 'Monitor headphones', 'Included Monitor lead'],
            ['Pocket tape player', 'Shelf speaker', 'Stereo lead'],
            ['Table radio', 'Light headphones', 'Fixed lead'],
            ['Table radio', 'Monitor headphones', 'Included Monitor lead'],
            ['Phone with Bluetooth', 'Pocket earbuds', 'Wireless'],
            ['Phone with Bluetooth', 'Shelf speaker', 'Wireless']
          ])
        }),
        b.place('faq.list', { heading: 'Before you connect', lead: '', items: questions }, { variant: { layout: 'stacked', tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '', heading: 'Have a different player?', lead: 'Send us the make and model. A photo of the socket helps if you’re writing by email.',
          primaryLabel: 'Contact the shop', primaryLink: pageLink('contact'), secondaryLabel: 'Browse accessories', secondaryLink: collectionRoute('accessories')
        }, { variant: { layout: 'line' } })
      ]),
      kitPage({ key: 'about', title: 'The counter', route: '/about/', description: 'Meet {siteName} and explore the equipment on the listening counter.' }, (b) => [
        b.place('shop.lookbook', {
          eyebrow: 'About {siteName}', heading: 'At the listening counter', headingLevel: 'h1',
          lead: 'A tape we know by heart, the local station and a pair we can wear through a whole album. These are the three pieces we start with.',
          image: image('counter'),
          products: [['tape-player', 29, 45, 'Bring a favourite cassette.'], ['table-radio', 45, 49, 'Tune in by hand.'], ['monitor', 68, 53, 'Try the fit.']].map(([handle, x, y, note]) => {
            const item = piece(String(handle));
            return { sampleHandle: item.handle, name: item.title, image: item.images[0], link: productRoute(item.handle), x, y, note };
          })
        }, { variant: { layout: 'window' } }),
        b.place('content.text', {
          eyebrow: '', heading: 'Listening comes first',
          body: ['We keep a tape player on the counter because it makes a useful test. There’s a real socket to match, a lead to try and a familiar song on the tape.',
            'Start with what you have. If an old pair needs new pads or a longer lead, we’ll help you find the right part. If you’re choosing headphones, tell us where you listen and what you plug them into.'],
          linkLabel: 'Read listening notes', link: notes
        }),
        ask(b)
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'Delivery options, order questions and returns at {siteName}.' }, (b) => [
        b.place('intro.page', { heading: 'Delivery and returns', lead: 'Keep your order number handy when you contact us about a parcel.' }),
        b.place('faq.list', {
          heading: 'Your order', lead: '', initial: 'first',
          items: [
            DELIVERY_COST,
            { question: 'Where can I check my order?', answer: para('Start with the order confirmation. If you can’t find it, write to us with the email address you used at checkout.') },
            { question: 'What if a cable or case doesn’t fit?', answer: para('Keep the packaging and tell us which two models you tried together. We can check the fit and explain your return options.') },
            { question: 'How do I send an item back?', answer: para('Check the return terms that came with your order. Contact us with the order number and the item you want to return before sending a parcel.') }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: '', heading: 'Still looking for a parcel?', lead: 'Tell us the order number and what you were expecting.',
          primaryLabel: 'Get order help', primaryLink: pageLink('contact'), secondaryLabel: ''
        }, { variant: { tone: 'inverse', layout: 'line' } })
      ]),
      searchKitPage('Search the equipment at {siteName}.', {
        heading: 'Find your equipment', lead: 'Try headphones, radio or stereo lead.',
        nothing: 'We couldn’t find that model. Try the type of equipment or browse the categories below.',
        search: { arrangement: 'wide', tone: 'campaign' }, browse: { layout: 'links' }, across: 4, pageSize: 4
      }),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} about a connection, a spare part or an order.' }, (b) => [
        b.place('intro.page', { heading: 'Ask the counter', lead: 'For a question about fit, include both model names. For an order, include the order number.' }, { variant: { layout: 'wide' } }),
        messageForm(b, {
          heading: 'Write to the shop', lead: 'A description is enough to get started. Send photos by email.',
          message: 'How can we help?', direct: contact,
          topic: { label: 'What’s it about?', options: ['A connection', 'A replacement part', 'An order', 'Something else'] }
        }, { layout: 'wide', choices: 'words' }),
        b.place('faq.list', { heading: 'Common connections', lead: '', items: questions }, { variant: { tone: 'muted', spacing: 'compact' } })
      ])
    ],
    collections: [
      {
        key: 'listening-notes',
        settings: { name: 'Listening notes', singularName: 'Listening note', route: '/listening-notes/', kind: 'editorial' },
        entryLayout: 'guide-landscape', archiveLayout: 'column', inMenu: true,
        entries: [
          {
            title: 'A radio by the kettle', publishedAt: '2026-11-12', draft: false,
            authors: [{ credit: 'Relay Sound' }], featuredImage: sampleRef('relay-radio-room'),
            excerpt: 'The little orange box that gets the first turn every morning.',
            body: [
              'Someone left the radio tuned halfway between two stations. By the time the kettle boiled, we’d found a piano trio playing live in a studio down the road.',
              '## A place of its own',
              'We tried the window ledge first. The signal was clear, but the cups knocked against the aerial. Now the radio lives at the far end of the counter, close enough to turn down when someone comes in.',
              'The station changes most days. The [table radio](/products/table-radio/) stays put.'
            ].join('\n\n')
          },
          {
            title: 'One side of a tape', publishedAt: '2026-10-22', draft: false,
            authors: [{ credit: 'Relay Sound' }], featuredImage: sampleRef('relay-counter'),
            excerpt: 'How we compare two pairs of headphones at the counter.',
            body: [
              'The tape in our [pocket player](/products/tape-player/) opens with a voice, a double bass and the sound of someone moving a chair.',
              '## Play it twice',
              'We listen to the first song on one pair, wind it back and put on the other. We match the volume by ear. It’s easy to mistake louder for better.',
              'Then we let the rest of the side play. That gives the headband time to settle. A pair that feels light at first can still press on the arms of your glasses.',
              'The last thing we check is the plug. Our [connection guide](/connections/) lists the combinations we use.'
            ].join('\n\n')
          },
          {
            title: 'The length of a journey', publishedAt: '2026-10-03', draft: false,
            authors: [{ credit: 'Relay Sound' }], featuredImage: sampleRef('relay-commute'),
            excerpt: 'A short cable, a coat pocket and the trip across town.',
            body: [
              'For the train, we use the shorter lead with the [Monitor headphones](/products/monitor/). The player sits in an inside pocket, so the cable only has to reach from the lining of a jacket to an ear cup.',
              '## Follow the cable',
              'At home the same lead stops short of the armchair. A piece of string makes a better guide than a straight line across the room. Run it along the shelf and around the arm of the chair, then measure it.',
              'Both lengths of [stereo lead](/products/stereo-lead/) have the same plugs. The route decides the rest.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => shopHeader(b, [
      { label: 'Shop', link: SHOP_LINK }, ...categoryLinks, { label: 'Connections', link: connections }
    ], { menu: { scale: 180, weight: 800, tracking: '-0.025em' } }),
    footer: (b) => shopFooter(b, {
      tagline: 'Headphones, players and the pieces that connect them.',
      shop: [{ label: 'All equipment', link: SHOP_LINK }, ...categoryLinks],
      help: [
        { label: 'Connection guide', link: connections },
        { label: 'Delivery and returns', link: pageLink('delivery-and-returns') },
        { label: 'Contact the shop', link: pageLink('contact') }
      ],
      about: [{ label: 'The counter', link: pageLink('about') }, { label: 'Listening notes', link: notes }],
      contactEmail: contact
    })
  }
);
