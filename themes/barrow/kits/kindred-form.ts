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
import { tok } from '@catalogue/dsl';
import type { LinkValue } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  NO_LINK,
  SHOP_LINK,
  collectionKitPage,
  halfListing,
  messageForm,
  email,
  collectionRoute,
  muted,
  para,
  productBody,
  sampleProductPages,
  productRoute,
  searchKitPage,
  markTable,
  signupBand,
  shelf,
  shopFooter,
  shopHeader
} from './shared';
import { table } from '../defaults';
import type { ProductLook } from './shared';

const img = (id: string, alt: string) => ({ assetId: sampleRef(id), alt });
const GUIDES = '@collection:guides';

const KEEP = 'Keep it closed and away from direct sunlight. Patch test a new product on a small area first.';

const HERO = sampleImage('kindred-hero', 'An amber serum bottle, a cream jar and a pale green pump bottle of cleanser on a wet glass shelf against a pale blue wall');
const DROP = sampleImage('kindred-drop', 'A drop of serum falling from a glass dropper onto the back of a hand, against a pale blue wall');
const TEXTURE = sampleImage('kindred-texture', 'A cream swatch and a clear gel swatch on a clay tile');
const STUDY = sampleImage('kindred-study', 'Kaolin clay, shea butter, a glass dish of squalane, glycerin gel and oat flakes in a row on pale blue plaster');
const STORY = sampleImage('kindred-story', 'A bright workroom bench with glass jars, wooden spoons and drying herbs');

type Step = 'cleanse' | 'tone' | 'serum' | 'moisturise';
/**
 * What every listing ends on: the routine as one line of four words. The steps the page sells stand out as plain words,
 * the others lead to their own products. With none of them, all four lead on.
 */
const routineLine = (caption: string, here: Step[] = []) => (b: ContentBuilder): string => {
  const steps: Array<[Step, string, LinkValue]> = [
    ['cleanse', 'Cleanse', productRoute('gel-cleanser')],
    ['tone', 'Tone', productRoute('balancing-toner')],
    ['serum', 'Serum', productRoute('daily-serum')],
    ['moisturise', 'Moisturise', productRoute('daily-moisturiser')]
  ];
  return b.el('routine-line', 'section', { name: 'The routine in a line', styles: { base: { background: tok('color.campaign'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('routine-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', align: 'start' } } }, [
      b.text('routine-caption', 'h2', caption, { name: 'Caption', styles: { textStyle: tok('text.h3') } }),
      b.el('routine-steps', 'div', { name: 'Steps', styles: { base: { layout: 'row', wrap: true, columnGap: '0.32em', rowGap: '0px', textStyle: tok('text.display'), customCss: 'font-size: clamp(2.75rem, 6.5vw, 6.375rem)' } } },
        steps.map(([id, label, link]) => here.includes(id)
          ? b.text(`step-${id}`, 'p', label, { name: label, styles: { textStyle: tok('text.display'), customCss: 'font-size: inherit' } })
          : b.link(`step-${id}`, link as never, label, 'plain', { name: label, styles: { textStyle: tok('text.display'), color: here.length ? tok('color.muted') : tok('color.text'), customCss: 'font-size: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.14em' } }))),
      b.link('routine-link', pageLink('routine') as never, 'See the routine', 'text', { name: 'Routine link', icon: 'arrow-right', iconPosition: 'end' })
    ])
  ]);
};

/** Its product pages: how wide the gallery stands, and how the other categories are offered. */
/** How much of each to use, and what it looks like when it is out of the bottle; then what comes after it. */
const AMOUNTS: Record<string, { much: string; how: string; picture: string; alt: string; then: [string, string] }> = {
  'gel-cleanser': { much: 'One long squeeze', how: 'On damp skin, morning and evening. Rinse with water.', picture: 'cleanser', alt: 'Pale green gel cleanser in one long squeeze', then: ['Then Balancing toner', 'balancing-toner'] },
  'balancing-toner': { much: 'A small pool', how: 'In the palm of your hand, or on a cotton pad. Press it onto clean skin.', picture: 'toner', alt: 'A small pool of clear toner', then: ['Then Daily serum', 'daily-serum'] },
  'daily-serum': { much: 'Three drops', how: 'On clean skin, morning and evening, before moisturiser.', picture: 'serum', alt: 'Three clear drops of serum', then: ['Then Daily moisturiser', 'daily-moisturiser'] },
  'daily-moisturiser': { much: 'One good dab', how: 'Over face and neck, morning and night, after everything else.', picture: 'cream', alt: 'A dab of white cream', then: ['Once a week, Clay mask', 'clay-mask'] },
  'clay-mask': { much: 'A thick swipe', how: 'Once a week. Leave it on for ten minutes, then rinse.', picture: 'mask', alt: 'A thick swipe of terracotta clay mask', then: ['Then Daily moisturiser', 'daily-moisturiser'] },
  'body-oil': { much: 'A pool the size of a coin', how: 'Over damp skin, after a shower.', picture: 'oil', alt: 'A round pool of golden body oil', then: ['For your hands, Hand balm', 'hand-balm'] },
  'hand-balm': { much: 'One small scrape', how: 'Warm it between your palms first.', picture: 'balm', alt: 'A curl of pale yellow hand balm', then: ['For the rest of you, Body oil', 'body-oil'] },
  'lip-balm': { much: 'One pass', how: 'As often as you like.', picture: 'lip', alt: 'A smear of pale lip balm', then: ['For your hands, Hand balm', 'hand-balm'] }
};

/** How much is enough: the amount itself on the shop's ground, the words for it, and the next thing in the routine. */
const amount = (b: ContentBuilder, handle: string): string[] => {
  const what = AMOUNTS[handle];
  if (!what) return [];
  return [
    b.el('amount', 'section', { name: 'How much to use', styles: { base: { background: tok('color.campaign'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
      b.el('amount-columns', 'div', { name: 'Columns', styles: { base: { layout: 'grid', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'grid-template-columns: minmax(0, 1fr); gap: 2.5rem; align-items: center' }, tablet: { customCss: 'grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)' }, desktop: { customCss: 'grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); min-height: 30rem' } } }, [
        b.el('amount-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start' } } }, [
          b.el('amount-head', 'div', { name: 'Heading', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
            b.text('amount-question', 'h2', 'How much?', { name: 'Question', styles: { textStyle: tok('text.lead') } }),
            b.text('amount-answer', 'p', what.much, { name: 'Answer', styles: { textStyle: tok('text.display'), customCss: 'font-size: clamp(3.25rem, 8vw, 7.5rem); line-height: 0.98' } })
          ]),
          b.text('amount-how', 'p', what.how, { name: 'How to use it', styles: { textStyle: tok('text.lead'), maxWidth: '26rem' } }),
          b.link('amount-next', productRoute(what.then[1]) as never, what.then[0], 'text', { name: 'What comes after', icon: 'arrow-right', iconPosition: 'end' })
        ]),
        b.image('amount-picture', sampleImage(`kindred-amount-${what.picture}`, what.alt), { name: 'The amount', styles: { base: { width: 'fill', maxWidth: '32rem', marginInline: 'auto', customCss: 'height: auto' }, phone: { maxWidth: '15rem', customCss: 'order: -1; margin-inline: 0' } } })
      ])
    ])
  ];
};

const LOOK: ProductLook = { layout: 'label', after: amount };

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
    { handle: 'lip-balm', title: 'Lip balm', vendor: 'Kindred Form', price: '9.00', description: 'An unscented lip balm in a twist-up tube.', available: false, images: [img('kindred-lip', 'A lip balm tube lying flat')] }
  ]
};

export const KINDRED_FORM_KIT: SiteKit = siteKit(
  {
    id: 'kindred-form',
    name: 'Kindred Form',
    description: 'A skin and body care shop for a small beauty label: three priced products first, then the full ingredient list on every product, an ingredients page, a routine guide and a guides blog, for a connected Shopify store.',
    siteTypes: ['shop', 'business'],
    tags: ['skincare', 'beauty', 'cosmetics', 'body care', 'ingredients', 'routine', 'online store', 'ecommerce', 'shopify'],
    sampleSiteName: 'Kindred Form',
    siteDescription: '{siteName}: simple skin and body care, with every ingredient listed.',
    variation: 'fresh-goods',
    shopSamples: KINDRED_FORM_SHOP,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Simple skin and body care, from {siteName}.' }, (b) => [
        // The containers close up, and the three-step routine itself on a counter under the copy.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Skin care you can read',
          lead: 'A cleanser, serum and moisturiser, with full ingredient lists.',
          primaryLabel: 'Shop skin care',
          primaryLink: SHOP_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('kindred-hero', 'An amber serum bottle, a cream jar and a pale green pump bottle of cleanser on a wet glass shelf against a pale blue wall')
        }, { variant: { tone: 'muted', layout: 'media-start', height: 'screen' }, overrides: { container: { base: { 'var:copyShare': 6 } }, figure: { phone: { aspectRatio: '5/4' } }, media: { base: { objectPosition: '50% 70%' }, phone: { objectPosition: '50% 25%' } } }, slots: { products: [shelf(b, 3, 3, { tone: 'plain' })] } }),
        // What is in each product, one ingredient to a line and each line a route to the product that has it, beside the
        // cream and the gel themselves. The routine has a page of its own.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'What is in the bottle',
          headingLevel: 'h2',
          lead: '',
          primaryLabel: '',
          primaryLink: NO_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: TEXTURE
        }, {
          variant: { tone: 'default', layout: 'default', height: 'story' },
          overrides: { container: { base: { 'var:copyShare': 5 } } },
          slots: {
            products: [
              b.place('block.facts', {
                heading: '',
                items: [
                  { label: 'Glycerin', value: 'Gel cleanser', link: productRoute('gel-cleanser') },
                  { label: 'Niacinamide', value: 'Daily serum', link: productRoute('daily-serum') },
                  { label: 'Shea butter', value: 'Daily moisturiser', link: productRoute('daily-moisturiser') },
                  { label: 'Kaolin clay', value: 'Clay mask', link: productRoute('clay-mask') },
                  { label: 'Squalane', value: 'Body oil', link: productRoute('body-oil') },
                  { label: 'Guide', value: 'Common ingredients and what they do', link: pageLink('ingredients') }
                ]
              }, { overrides: { root: { base: { paddingInline: '0px', paddingBlock: '0px', border: 'none', background: 'transparent' } } } })
            ]
          }
        }),
        b.place('shop.product-grid', { heading: 'Everything we make', lead: '', linkLabel: 'Shop all', link: SHOP_LINK, source: 'manual', pageSize: 8, showBadge: true }, { variant: { tone: 'muted' } }),
        b.place('blog.posts', { collection: GUIDES, eyebrow: '', heading: 'Notes on using it well', lead: '', count: 3, showDate: false, showAuthor: false }, { variant: { layout: 'text' } }),
        signupBand(b, { heading: 'New products, by email', lead: 'A short email when something new is made.' })
      ]),
      kitPage({ key: 'shop', title: 'Shop', route: '/shop/', description: 'Every product at {siteName}.' }, (b) => halfListing(b, { title: 'All products', lead: 'Start with a cleanser and a moisturiser. Add the rest when you want it.', all: true, after: routineLine('Where to start') })),
      collectionKitPage('cleanse-and-tone', 'Cleanse and tone', 'Cleansers, toners and masks from {siteName}.', (b) => halfListing(b, { title: 'Cleanse and tone', lead: 'A gel cleanser and a water-based toner for every day, and a clay mask for once a week.', image: sampleImage('kindred-lather', 'Two wet cupped hands holding a loose lather of gel cleanser against a pale blue wall'), position: '48% 55%', after: routineLine('Where these come in the routine', ['cleanse', 'tone']) })),
      collectionKitPage('treat-and-moisturise', 'Treat and moisturise', 'Serums and moisturisers from {siteName}.', (b) => halfListing(b, { title: 'Treat and moisturise', lead: 'A daily serum and a daily cream, after cleansing, morning and evening.', image: sampleImage('kindred-fingertips', 'A freckled hand with a clear drop of serum on each of three fingertips'), position: '45% 12%', after: routineLine('Where these come in the routine', ['serum', 'moisturise']) })),
      collectionKitPage('body-and-lips', 'Body and lips', 'Body care from {siteName}.', (b) => halfListing(b, { title: 'Body and lips', lead: 'A body oil, a hand balm and a lip balm.', image: sampleImage('kindred-palm', 'Golden body oil poured in a thin stream into an open palm'), position: '48% 60%', after: routineLine('And for your face') })),
      kitPage({ key: 'product-daily-serum', title: 'Daily serum', route: '/products/daily-serum/', description: 'The daily serum from {siteName}.', inMenu: false }, (b) =>
        productBody(b, {
          product: KINDRED_FORM_SHOP.products.find((p) => p.handle === 'daily-serum')!,
          category: { title: 'Treat and moisturise', handle: 'treat-and-moisturise' },
          statement: 'Aqua, Glycerin, Propanediol, Niacinamide, Sodium Hyaluronate, Panthenol, Xanthan Gum, Citric Acid, Phenoxyethanol', statementNote: 'Everything in it, in order, starting with the most.',
          choice: { note: 'The same serum in both sizes, with no fragrance added.', linkLabel: 'Ingredient guide', link: pageLink('ingredients') },
          facts: [
            { label: 'Size', value: '15 ml or 30 ml, in amber glass with a dropper' },
            { label: 'Fragrance', value: 'None added' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: 'Keep the cap on and store it away from direct sunlight. Patch test a new product on a small area first.',
          careTitle: 'Storage and use',
          moreHeading: 'Keep browsing',
          look: LOOK
        })
      ),
      kitPage({ key: 'routine', title: 'Routine', route: '/routine/', description: 'A simple skin care routine from {siteName}.' }, (b) => [
        // The routine as what is in your hand: the two steps everyone needs wide at each end, the two to add between them.
        b.place('intro.page', { eyebrow: '', heading: 'Start with two', lead: 'A cleanser and a moisturiser, morning and evening. Add what is between them if you want it.' }, { variant: { layout: 'wide' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          headingLevel: 'h2',
          lead: '',
          items: [
            { image: sampleImage('kindred-formula-gel', 'A ridge of clear pale green cleansing gel in an S on pale blue glass'), title: 'Cleanse', description: 'Gel cleanser on damp skin. Massage, then rinse with water.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('kindred-formula-toner', 'A thin clear pool of toner on pale blue glass'), title: 'Add toner', description: 'A little, with clean hands or a cotton pad.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('kindred-formula-serum', 'Seven round drops of clear serum in a line on pale blue glass'), title: 'Add serum', description: 'A few drops, pressed in.', linkLabel: '', link: NO_LINK },
            { image: sampleImage('kindred-formula-cream', 'One broad stroke of white cream, folded over at its end, on pale blue glass'), title: 'Moisturise', description: 'A layer of daily moisturiser to finish.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { cards: 'frames', layout: 'four-columns' }, overrides: { grid: { base: { 'var:frameEnds': 32 }, tablet: { 'var:frameEnds': 28 } }, cardFrame: { phone: { aspectRatio: '1/1' } }, cardTitle: { base: { textStyle: { token: 'text.h2' } }, tablet: { textStyle: { token: 'text.h3' } }, phone: { textStyle: { token: 'text.h2' } } } } }),
        // The three products the steps name, to buy where they are read about.
        shelf(b, 3, 3),
        b.place('intro.page', { eyebrow: '', heading: 'Clay, once a week', headingLevel: 'h2', lead: 'Leave it on for ten minutes, then rinse.', image: sampleImage('kindred-formula-clay', 'A wide smear of terracotta clay mask, wet at one end and cracked dry at the other, on pale blue glass') }, { variant: { layout: 'panorama' }, overrides: { figure: { base: { aspectRatio: '5/2' }, phone: { aspectRatio: '3/2' } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Using the routine',
          lead: '', initial: 'first',
          items: [
            { question: 'Do I need every step?', answer: para('No. Start with a cleanser and a moisturiser, and add the others when you want to.') },
            { question: 'Can I use these on sensitive skin?', answer: para('Each product page lists every ingredient. Check the list against anything you know bothers your skin, and patch test first. For specific concerns, speak to a doctor or pharmacist.') }
          ]
        }, { variant: { layout: 'stacked' } })
      ]),
      kitPage({ key: 'ingredients', title: 'Ingredients', route: '/ingredients/', description: 'How to read an ingredient list, and the lists at {siteName}.' }, (b) => [
        // Every product against the ingredients people ask about, read off the lists on the product pages: change both together.
        b.place('data.table', {
          eyebrow: '',
          heading: 'Find it in the range',
          headingLevel: 'h1',
          lead: 'The ingredients people look for, and the products that list them. The whole list, in order, is on each product’s page.',
          caption: 'Which products list each ingredient',
          table: markTable(['Ingredient', 'Gel cleanser', 'Balancing toner', 'Clay mask', 'Daily serum', 'Daily moisturiser', 'Body oil', 'Hand balm', 'Lip balm'], [
            ['Glycerine', 'Glycerin', '11111000'],
            ['Pro-vitamin B5', 'Panthenol', '11110000'],
            ['Vitamin B3', 'Niacinamide', '00010000'],
            ['Hyaluronic acid salt', 'Sodium Hyaluronate', '00010000'],
            ['Shea butter', 'Butyrospermum Parkii Butter', '00001011'],
            ['Vitamin E', 'Tocopherol', '00001111'],
            ['A preservative', 'Phenoxyethanol', '11111000']
          ]),
          rowHeaders: true
        }, { variant: { layout: 'marks', tone: 'campaign' } }),
        b.place('intro.page', { eyebrow: '', heading: 'What each one does', headingLevel: 'h2', lead: 'A label runs from the most to the least, down to one per cent; below that, in any order. If a list here differs from the label, go by the label. Patch test anything new for a day.' }, { variant: { layout: 'rail', tone: 'default' }, slots: { beside: [b.place('data.table', {
          eyebrow: '',
          heading: '',
          lead: '',
          caption: 'Common ingredients, their names on a label and their job in the formula',
          table: table(['Ingredient', 'On the label', 'Job'], [['Water', 'Aqua', 'Solvent'], ['Glycerine', 'Glycerin', 'Humectant'], ['Vitamin B3', 'Niacinamide', 'Skin conditioning'], ['Hyaluronic acid salt', 'Sodium Hyaluronate', 'Humectant'], ['Pro-vitamin B5', 'Panthenol', 'Skin conditioning'], ['Shea butter', 'Butyrospermum Parkii Butter', 'Skin conditioning'], ['Vitamin E', 'Tocopherol', 'Antioxidant'], ['Phenoxyethanol', 'Phenoxyethanol', 'Preservative']]),
          rowHeaders: true
        })] } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The label behind {siteName}.' }, (b) => [
        // What the shop makes things from, the width of the page, under what it says about them.
        b.place('intro.page', { eyebrow: '', heading: 'We write the label first, then make what it says', lead: '{siteName} makes a few skin and body care products and says what is in each.', image: STUDY }, { variant: { layout: 'panorama' }, overrides: { media: { base: { objectPosition: '50% 50%' } } } }),
        b.place('features.alternating', {
          phoneOrder: 'copy',
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { eyebrow: '', title: 'Few products, used well', text: 'We work with a short list of products. At the bench we try a small batch, spread it on the back of a hand and take notes on the texture.', image: STORY, side: 'start', linkLabel: 'See the range', link: SHOP_LINK },
            { eyebrow: '', title: 'Every ingredient, every time', text: 'The full list is on the product page and on the pack. If the two ever differ, go by the pack. Most of the packs are glass or aluminium.', image: TEXTURE, side: 'end', linkLabel: 'Ingredients', link: pageLink('ingredients') }
          ]
        }, { variant: { tone: 'muted', shape: 'square', layout: 'edge' }, overrides: { rows: { base: { 'var:copyShare': 6 } } } })
      ]),
      kitPage({ key: 'delivery-and-returns', title: 'Delivery and returns', route: '/delivery-and-returns/', description: 'How delivery and returns work at {siteName}.' }, (b) => [
        // The parcel as it arrives, half the page, and where to write.
        b.place('intro.page', { eyebrow: '', heading: 'Open the parcel first', lead: 'Then find what you have. Delivery options and prices are shown at checkout, before you pay.', image: sampleImage('kindred-parcel', 'A cleanser, a moisturiser and a lip balm in white tissue in an open kraft box, in clear sunlight') }, {
          variant: { layout: 'media-start' },
          overrides: { container: { base: { 'var:copyShare': 6 } }, heading: { base: { textStyle: { token: 'text.display' } } }, figure: { tablet: { aspectRatio: '16/9' }, phone: { aspectRatio: '1/1' } }, media: { base: { objectPosition: '50% 60%' } } },
          slots: { under: [b.place('contact.details', { eyebrow: '', heading: '', lead: '', items: [{ icon: 'mail', label: 'Write to us about an order', value: 'hello@kindredform.example', link: email('hello@kindredform.example') }], actionLabel: '', actionLink: NO_LINK }, { variant: { layout: 'rows' } })] }
        }),
        // What can be wrong with a parcel, each question at the size it is asked, its answer across from it.
        b.place('layout.section', {}, { slots: { content: [b.place('block.facts', {
            heading: '',
            items: [
              { label: 'Sealed, and not wanted', value: 'Keep it sealed and email us your order number. The returns policy, shown at checkout, gives the window.', link: NO_LINK },
              { label: 'Damaged or leaking', value: 'Photograph it in its parcel before you move it, and email us the picture. We will reply with what to do.', link: NO_LINK },
              { label: 'Opened, and it does not suit you', value: 'Stop using it and write to us. The returns policy says whether opened skin care can come back.', link: NO_LINK }
            ]
          }, { overrides: { label: { base: { textStyle: { token: 'text.h1' }, color: { token: 'color.text' } } }, value: { base: { textStyle: { token: 'text.lead' } } }, row: { base: { gridTemplate: '7fr 5fr', paddingBlock: { token: 'space.2xl' } }, phone: { gridTemplate: '1fr', paddingBlock: { token: 'space.lg' }, gap: { token: 'space.xs' } } } } })] } }),
        // The one that is about skin, not a parcel, stands apart from them at the size it deserves.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'A reaction on your skin? Rinse it off',
          headingLevel: 'h2',
          lead: 'We can send the full ingredient list. If it does not settle, see a pharmacist or a doctor. Next time, try a little on your forearm a day before.',
          primaryLabel: 'How to patch test',
          primaryLink: collectionLink('guides'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: DROP
        }, { variant: { tone: 'inverse', layout: 'default', height: 'story' }, overrides: { container: { base: { 'var:copyShare': 5 } } } })
      ]),
      ...sampleProductPages(KINDRED_FORM_SHOP, ['daily-serum'], {
        'gel-cleanser': {
          statement: 'Aqua, Glycerin, Decyl Glucoside, Coco-Glucoside, Xanthan Gum, Panthenol, Citric Acid, Phenoxyethanol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'Rinses clean and suits morning and evening.',
          facts: [
            { label: 'Size', value: '100\u00a0ml or 200\u00a0ml' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'balancing-toner': {
          statement: 'Aqua, Glycerin, Propanediol, Panthenol, Allantoin, Citric Acid, Phenoxyethanol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'Optional, after cleansing and before serum.',
          facts: [
            { label: 'Size', value: '100\u00a0ml or 200\u00a0ml' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'daily-moisturiser': {
          statement: 'Aqua, Glycerin, Caprylic/Capric Triglyceride, Butyrospermum Parkii Butter, Cetearyl Alcohol, Glyceryl Stearate, Tocopherol, Phenoxyethanol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'The same cream in both sizes, with no fragrance added.',
          facts: [
            { label: 'Size', value: '50\u00a0ml or 100\u00a0ml' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'clay-mask': {
          statement: 'Aqua, Kaolin, Glycerin, Illite, Avena Sativa Kernel Flour, Xanthan Gum, Panthenol, Phenoxyethanol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'For once a week.',
          facts: [
            { label: 'Size', value: '75\u00a0ml' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'body-oil': {
          statement: 'Helianthus Annuus Seed Oil, Simmondsia Chinensis Seed Oil, Squalane, Tocopherol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'A little goes a long way on damp skin.',
          facts: [
            { label: 'Size', value: '100\u00a0ml, with a pump' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'hand-balm': {
          statement: 'Butyrospermum Parkii Butter, Helianthus Annuus Seed Oil, Cera Alba, Tocopherol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'Pocket size, with no fragrance added.',
          facts: [
            { label: 'Size', value: '50\u00a0ml, in an aluminium tin' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        },
        'lip-balm': {
          soldOut: { note: 'Reading the labels, the nearest is the hand balm. They share three of their four ingredients.', label: 'Read the hand balm', link: productRoute('hand-balm'), picture: sampleImage('kindred-balm', 'A squat aluminium tin of hand balm') },
          statement: 'Ricinus Communis Seed Oil, Cera Alba, Butyrospermum Parkii Butter, Tocopherol', statementNote: 'Everything in it, in order, starting with the most.',
          note: 'Pocket size, with no fragrance added.',
          facts: [
            { label: 'Size', value: 'A twist-up tube' },
            { label: 'Ingredient guide', value: 'Common ingredients', link: pageLink('ingredients') }
          ],
          care: KEEP,
          careTitle: 'Storage and use'
        }
      }, LOOK),
      searchKitPage('Search {siteName}.', { heading: 'Find a product', nothing: 'Not in our bottles.', lead: 'Search by name, such as serum or balm.', search: { tone: 'campaign', arrangement: 'centred' }, browse: { tone: 'default' }, across: 4, pageSize: 8 }),
      // Skin care is asked about by ingredient: the picture and the address in halves, then a form that names the product.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // The label is the form's first question: its words, to be touched rather than spelled.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Which word on the label?',
          headingLevel: 'h1',
          lead: 'Touch the ones you want to ask about. A person reads every message.',
          submitLabel: 'Send message',
          directLabel: 'Email hello@kindredform.example',
          directLink: email('hello@kindredform.example'),
          endpoint: '',
          accessKey: '',
          fields: [
            { label: 'Ingredients', name: 'ingredients', type: 'checkboxes', required: false, placeholder: '', options: ['Aqua', 'Glycerin', 'Panthenol', 'Niacinamide', 'Sodium Hyaluronate', 'Tocopherol', 'Xanthan Gum', 'Citric Acid', 'Phenoxyethanol', 'something else'].map((o) => ({ value: o, label: o })) },
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'Which product?', name: 'topic', type: 'select', required: false, placeholder: '', options: ['Cleanser or toner', 'Serum', 'Moisturiser', 'Body, hands or lips', 'Not sure yet'].map((o) => ({ value: o, label: o })) },
            { label: 'Order number, if you have one', name: 'order', type: 'text', required: false, placeholder: '' },
            { label: 'Your question', name: 'message', type: 'textarea', required: true, placeholder: '' }
          ]
        }, { variant: { tone: 'campaign', choices: 'words' } }),
        // What the form is not for, or not needed for.
        b.place('layout.section', {}, { slots: { content: [b.place('block.facts', {
          heading: '',
          items: [
            { label: 'A concern about your skin', value: 'Speak to a pharmacist or a doctor first.', link: NO_LINK },
            { label: 'A parcel that is not right', value: 'See what to do', link: pageLink('delivery-and-returns') },
            { label: 'Where to start', value: 'Two steps, morning and evening', link: pageLink('routine') }
          ]
        }, { overrides: { label: { base: { textStyle: { token: 'text.h2' }, color: { token: 'color.text' } } }, value: { base: { textStyle: { token: 'text.lead' } } }, row: { base: { gridTemplate: '7fr 5fr', paddingBlock: { token: 'space.xl' } }, phone: { gridTemplate: '1fr', paddingBlock: { token: 'space.lg' }, gap: { token: 'space.xs' } } } } })] } })
      ])
    ],
    collections: [
      {
        key: 'guides',
        settings: { name: 'Guides', singularName: 'Guide', route: '/guides/', kind: 'editorial' },
        entryLayout: 'guide-plain',
        archiveLayout: 'titles',
        inMenu: true,
        entries: [
          {
            title: 'How to read an ingredient list',
            publishedAt: '2026-10-14',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Order matters, names are in Latin and English, and the first few lines tell you most.',
            featuredImage: sampleRef('kindred-texture'),
            body: ['A list is written from the greatest amount to the least. The first five or so ingredients make up most of a product.', '- **Aqua** The name for water.\n- **Glycerin** Glycerine, which holds water in the skin.\n- **Niacinamide** Vitamin B3.\n- **A Latin name** Usually a plant oil, often with its common name in brackets.', '## Using the list', 'Look for anything you already know does not suit you, and patch test a new product before using it all over.', 'The [daily serum](/products/daily-serum/) lists all of its ingredients on its page, in the label’s order.'].join('\n\n')
          },
          {
            title: 'Building a simple routine',
            publishedAt: '2026-09-22',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Start with a cleanser and a moisturiser. Add only when you miss something.',
            featuredImage: sampleRef('kindred-two'),
            body: ['A routine you can keep is better than a long one you cannot.', '- **Cleanse** Morning and evening, for a few weeks.\n- **Moisturise** Straight after, each time.\n- **Add one thing** A serum or a mask, on its own, so you can tell how your skin gets on with it.\n- **Wait** Give it a few weeks before you think about another.', 'Start with the [gel cleanser and toner](/collections/cleanse-and-tone/), then the [serum and moisturiser](/collections/treat-and-moisturise/).'].join('\n\n')
          },
          {
            title: 'Patch testing a new product',
            publishedAt: '2026-08-30',
            draft: false,
            authors: [{ credit: 'Kindred Form' }],
            excerpt: 'Try a little on the inside of your forearm and wait a day before it goes on your face.',
            featuredImage: sampleRef('kindred-drop'),
            body: ['Before a new product goes on your face, try a little where the skin is less visible.', '- **Where** The inside of your forearm.\n- **How much** A small amount.\n- **How long** A day.\n- **Watch for** Redness or itching. If anything bothers you, rinse it off and stop using it.', 'If a reaction is severe, speak to a doctor or pharmacist.', 'The unscented daily moisturiser and the rest of [Treat and moisturise](/collections/treat-and-moisturise/) can be tried this way.'].join('\n\n')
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
      ], { navPosition: 'centred', menu: { scale: 220, weight: 400, tracking: '-0.045em' } }),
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
      }, 'light')
  }
);
