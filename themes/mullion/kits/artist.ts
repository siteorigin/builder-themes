/**
 * Rowan Vale Studio, a fictional illustrator and printmaker. The archive hangs everything by size.
 * The price list reads the same collection, choosing just the prints that can be bought. A visitor
 * can ask about any work or commission a new one. All works, series and prices are invented.
 */
import type { GraphNode } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, type NavLink, shellFor, choices, facts, paragraph, statusValue, entry, entryLink } from './common';

/** The works whose pictures open pages, which their captions lead to. */
const GREENHOUSE = 'en_mulliongreenhouse';
const LONG_SHORE = 'en_mullionlongshore';
const NIGHT_GARDEN = 'en_mullionnightgarden';

const DESCRIPTION = '{siteName} is an illustrator and printmaker making layered gouache and linocut work about shorelines, gardens and weather.';

const AVAILABLE = statusValue('Available');
const ENQUIRY = statusValue('Enquiry only');
const CLOSED = statusValue('Edition closed');

const text = (label: string) => ({ type: 'string' as const, label, default: '' });
const ARTWORK_FIELDS = {
  year: text('Year'),
  availability: {
    type: 'enum' as const,
    label: 'Availability',
    options: [
      { value: AVAILABLE, label: 'Available' },
      { value: ENQUIRY, label: 'Enquiry only' },
      { value: CLOSED, label: 'Edition closed' }
    ],
    // An artist can add a piece to the archive before deciding to offer it for sale.
    default: ENQUIRY
  },
  price: text('Unframed price, with currency'),
  width: { type: 'number' as const, label: 'Width (cm)', default: 0, min: 0, max: 1000 },
  height: { type: 'number' as const, label: 'Height (cm)', default: 0, min: 0, max: 1000 },
  details: {
    type: 'list' as const,
    label: 'Details of the work',
    itemLabel: 'Detail',
    titleField: 'title',
    max: 6,
    fields: {
      title: text('Title'),
      note: { ...text('Observation'), multiline: true },
      x: { type: 'number' as const, label: 'Across (%)', default: 50, min: 0, max: 100 },
      y: { type: 'number' as const, label: 'Down (%)', default: 50, min: 0, max: 100 },
      zoom: { type: 'number' as const, label: 'Magnification', default: 2, min: 1, max: 6 },
      image: { type: 'image' as const, label: 'Separate picture', default: { assetId: null, alt: '' } }
    },
    default: []
  },
  facts: {
    type: 'list' as const,
    label: 'Medium and other details',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: { ...text('Label'), required: true }, value: text('Value') },
    default: []
  }
};

// A detail takes its centre from the featured picture, or brings a photograph from the studio.
const detail = (id: string, title: string, note: string, x: number, y: number, zoom: number, picture?: string) => ({
  id, title, note, x, y, zoom, image: picture ? sampleImage(picture) : { assetId: null, alt: '' }
});

const NAV: NavLink[] = [
  ['Work', collectionLink('work')],
  ['Available work', pageLink('available'), 'sub'],
  ['Print guide', pageLink('print-guide'), 'sub'],
  ['Commissions', pageLink('commissions')],
  ['About', pageLink('about')],
  ['Contact', pageLink('contact')]
];
const SHELL = shellFor({
  nav: NAV,
  action: 'Write to Rowan',
  actionLink: pageLink('contact'),
  tagline: 'Illustration and printmaking',
  prompt: 'Have a print in mind, or a place you’d like me to draw?',
  email: 'studio@rowanvale.example'
});

/** A price list that follows the collection. The enquiry link below stays useful even between editions. */
function availableWork(b: ContentBuilder): string {
  const line = b.place('media.work', {
    image: { $item: 'featuredImage' },
    heading: { $item: 'title' },
    width: { $item: 'field.width' },
    height: { $item: 'field.height' },
    series: { $item: 'categories' },
    price: { $item: 'field.price' },
    link: { $item: 'entryLink' }
  }, { name: 'Print and price', variant: { layout: 'row', size: 'fit' } });
  (b.nodes as Record<string, GraphNode>)['available-prints'] = {
    id: 'available-prints',
    kind: 'repeat',
    name: 'Available prints',
    list: {
      $query: {
        collectionId: '@collection:work',
        where: [{ field: 'field.availability', op: 'eq', value: AVAILABLE }],
        sort: [{ field: 'publishedAt', direction: 'desc' }]
      },
      empty: 'There are no prints for sale just now. Write to me if you’d like to hear when the next edition is ready.'
    },
    children: [line]
  } as GraphNode;
  const list = b.el('price-list', 'div', {
    name: 'Price list',
    styles: { base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } }
  }, [
    'available-prints',
    b.link('mount-guide', pageLink('print-guide'), 'Compare mounts and frame sizes', 'text', {
      name: 'Print guide',
      styles: { base: { marginBlockStart: tok('space.lg'), alignSelf: 'start' } }
    })
  ]);
  return b.el('prints', 'section', {
    name: 'Available work',
    styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockEnd: tok('space.2xl') } }
  }, [list]);
}

export const ARTIST_KIT: SiteKit = siteKit(
  {
    id: 'mullion-artist',
    name: 'Artist or illustrator',
    description: 'A portfolio for a printmaker, painter or illustrator. Hang work at one scale by series, explore each print up close and list available pieces with prices. Includes a mount comparison, commissions, a studio portrait and an enquiry form.',
    variation: 'ochre',
    siteTypes: ['portfolio', 'personal', 'business'],
    tags: ['artist', 'illustrator', 'illustration', 'printmaker', 'painter', 'art portfolio', 'commissions', 'artwork'],
    sampleSiteName: 'Rowan Vale',
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Layered gouache and linocut work about shorelines, gardens and weather.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Illustration and printmaking',
          heading: 'Shorelines, gardens and weather',
          lead: 'Original work, limited editions and commissions in gouache and linocut.',
          primaryLabel: 'Available work',
          primaryLink: pageLink('available'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ac-garden-3', 'An illustration of a moonlit greenhouse full of plants in ink blue and sage'),
          captionTitle: 'The Greenhouse at Night',
          captionLink: entryLink(GREENHOUSE),
          caption: 'Gouache and linocut on paper\n40 × 40 cm, 2025'
        }, {
          // One print in a narrow mat, alone in the middle of a painted wall, with its label beside it.
          variant: { layout: 'wall', mat: 'mat' }
        }),
        // The work is hung by series, each with its line, so a visitor reads the series before the whole wall; the Work
        // page keeps every piece with its filters.
        b.place('blog.posts', {
          eyebrow: 'Series',
          heading: 'Tide Lines',
          lead: 'Birds, cliffs and a long shore at low tide, each cut as layered bands of colour.',
          collection: '@collection:work',
          category: 'tide-lines',
          count: 3,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: true,
          showCategories: false,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'masonry' } }),
        b.place('content.media', {
          points: [],
          eyebrow: 'In the studio',
          heading: 'Cut, inked and painted by hand',
          body: ['Each piece starts as a drawing, becomes a carved block, and is finished in gouache so no two impressions are the same.', 'Two or three blocks are on the bench at once.'],
          image: sampleImage('ac-hand', 'An open hand held up, night-blue ink in every line of the palm and green and ochre paint on it'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'About the studio',
          link: pageLink('about')
        }, {
          // The hand comes up out of the next section's edge, on the wall's own colour. On a phone it follows the words and
          // rises from the same edge, narrower, so the wrist still stands on the next band rather than in a panel of its own.
          variant: { layout: 'media-end' },
          overrides: {
            root: { base: { paddingBlockEnd: '0px' } },
            container: { base: { 'var:pictureShare': 5 } },
            frame: { phone: { order: 1, paddingInline: tok('space.3xl') } },
            media: { base: { aspectRatio: '7/10' } }
          }
        }),
        b.place('blog.posts', {
          eyebrow: 'Series',
          heading: 'Night Garden',
          lead: 'The garden after dark, lit by the moon and a single lamp.',
          collection: '@collection:work',
          category: 'night-garden',
          count: 2,
          columns: '2',
          imageShape: 'auto',
          showExcerpt: true,
          showCategories: false,
          showDate: false,
          showAuthor: false,
          linkLabel: 'All work',
          link: collectionLink('work')
        }, { variant: { layout: 'masonry', tone: 'muted' } })
      ]),
      kitPage({ key: 'available', title: 'Available work', route: '/available/', description: 'Prints available from Rowan Vale Studio, with their unframed sizes and prices in pounds.' }, (b) => [
        b.place('intro.page', {
          heading: 'Available work',
          lead: 'Signed, numbered and finished by hand. Sizes are for the paper, width first. Prices are in pounds for one unframed print, before postage.',
          showRule: false
        }),
        availableWork(b),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Buying a print',
          lead: 'I handle each order at the studio.',
          steps: [
            { id: 'title', title: 'Send the title', description: 'Tell me which print you’d like and your town or postcode so I can work out postage.' },
            { id: 'impression', title: 'See your impression', description: 'The paint varies a little between prints. I’ll send a photograph of yours with the total price and a dispatch date.' },
            { id: 'parcel', title: 'Confirm by email', description: 'Once you’re happy, I’ll send an invoice. I pack each print flat between boards and send it after payment.' }
          ],
          actionLabel: 'Ask about a print',
          actionLink: pageLink('contact')
        }, { variant: { tone: 'muted', layout: 'split' } })
      ]),
      kitPage({ key: 'print-guide', title: 'Print guide', route: '/print-guide/', description: 'Try three mounts on the same print, measure a place for the frame and see how an edition is made.' }, (b) => [
        b.place('media.mount', {
          eyebrow: 'Print guide',
          heading: 'How much wall do I need?',
          headingLevel: 'h1',
          lead: 'One sheet, three mounts for Small Cloud, Field. Choose a border to see how much space the frame takes.',
          image: sampleImage('ac-weather-1'),
          width: 25,
          height: 25,
          framed: true,
          frameWidth: 1.5,
          frameLabel: 'Frame edge',
          mounts: [
            { id: 'narrow', title: 'Narrow', border: 2.5, note: 'For a small space between shelves.' },
            { id: 'pair', title: 'Standard', border: 5, note: 'The border I use when I hang two prints together.' },
            { id: 'single', title: 'Wide', border: 8.5, note: 'For a single print on a long wall.' }
          ],
          start: 2,
          note: 'I float the sheet on the mount so you see all four edges. The outside size includes the frame.'
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.xl') } }, heading: { base: { textStyle: tok('text.h1') } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'From my bench to your wall',
          lead: '',
          image: sampleImage('ac-portrait'),
          caption: 'Putting the last colour on a print',
          imageFit: 'contain',
          openFirst: true,
          structuredData: false,
          items: [
            { id: 'size', question: 'How do I try a size at home?', answer: paragraph('Cut a sheet of newspaper to the outside measurements. Hold it against the wall and take a few steps back. If it will hang above a desk, look again from your chair.') },
            { id: 'edition', question: 'What does the number in pencil mean?', answer: paragraph('I number the prints I pull from each set of blocks. A mark of 3/20 means the third print in an edition of twenty. The last layer of gouache goes on by hand, so each one differs a little.') },
            { id: 'frame', question: 'Does the price include a frame?', answer: [{ type: 'p', spans: [{ text: 'The prices on the ' }, { text: 'available work page', link: pageLink('available') }, { text: ' are for the signed print alone. Let me know if you’d like a quote for a mount or a frame as well.' }] }] },
            { id: 'gift', question: 'Can you send a print as a gift?', answer: paragraph('Yes. Tell me who it’s for and what you’d like the note to say. I’ll send the invoice to you by email and leave it out of the parcel.') }
          ]
        }, { variant: { tone: 'muted', layout: 'picture' } })
      ]),
      kitPage({ key: 'commissions', title: 'Commissions', route: '/commissions/', description: 'How a commission works, from first message to delivery.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Made for your wall',
          lead: 'A place, a person or a garden, carved and painted as one print.',
          image: sampleImage('ac-detail', 'Thick strokes of green, blue and ochre gouache, seen close enough to show the paper'),
          captionTitle: 'Gouache, close up',
          captionLink: NO_LINK,
          caption: 'The last layer, over the print'
        }, { variant: { width: 'full' } }),
        // The four steps as one print: the empty sheet, the sketch, half printed, done.
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          // No section heading: the page title above is its heading, so each step's title is the next level down.
          headingLevel: 'h1',
          lead: '',
          items: [
            { id: 'st-1', icon: 'compass', image: sampleImage('ac-proof-1', 'A blank sheet of cream printmaking paper on a wooden bench'), title: 'Tell me what you have in mind', description: 'A subject, a size, and where it will hang. A few lines are enough.', linkLabel: '', link: NO_LINK },
            { id: 'st-2', icon: 'pencil', image: sampleImage('ac-proof-2', 'The same sheet with a pencil sketch of a pear tree over a garden wall and an empty chair'), title: 'A sketch and a quote', description: 'I reply with a thumbnail sketch, a price and a time. You decide whether to go on.', linkLabel: '', link: NO_LINK },
            { id: 'st-3', icon: 'palette', image: sampleImage('ac-proof-3', 'The same picture as a carved print in two colours, not yet finished'), title: 'Making', description: 'The piece is carved, printed and painted, with a photograph sent along the way.', linkLabel: '', link: NO_LINK },
            { id: 'st-4', icon: 'package', image: sampleImage('ac-proof-4', 'The finished print of the pear tree and the chair, painted over in ochre, sage and night blue'), title: 'Delivery', description: 'Framed or unframed, packed flat and sent with a signed note about the piece.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'four-columns' }, overrides: { root: { base: { paddingBlockStart: tok('space.2xl') } }, grid: { phone: { columns: 2 } }, imageFrame: { base: { aspectRatio: '1/1' } } } }),
        // What a commission is and what the finished work is, said once, before the questions.
        b.place('content.text', {
          eyebrow: '',
          heading: 'New, or already made',
          body: [
            {
              type: 'p',
              spans: [
                { text: 'I quote for a commission before I begin. If you’d like something I’ve made already, there’s a ' },
                { text: 'price list of available prints', link: pageLink('available') },
                { text: '.' }
              ]
            }
          ]
        }, { overrides: { root: { base: { paddingBlockStart: '0px' } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: '',
          items: [
            { id: 'q-1', question: 'How long does a commission take?', answer: paragraph('Usually six to ten weeks from the agreed sketch. Larger pieces take longer, and I will say so in the quote.') },
            { id: 'q-2', question: 'Can you work from a place or a person I know?', answer: paragraph('Yes. Send photographs and a few words about why it matters, and I will say honestly whether it suits the way I work.') },
            { id: 'q-3', question: 'Do you ship abroad?', answer: paragraph('Yes, packed flat between boards. Shipping is quoted at the same time as the piece.') },
            { id: 'q-4', question: 'What if I do not like the sketch?', answer: paragraph('You can stop there at no cost. I include the sketch with the quote.') }
          ],
          structuredData: true
        }, { variant: { tone: 'muted', layout: 'labels' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About Rowan Vale and the studio.' }, (b) => [
        // The subjects are near at hand: one print, held up to the shore it was made from.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ac-held-up', 'An inky hand holding a long print up against the beach it shows, the printed hills and surf running on into the real ones'),
          frameTitle: '',
          captionTitle: 'Long Shore',
          captionLink: entryLink(LONG_SHORE),
          caption: 'Held up to it'
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.xl') } }, frame: { base: { aspectRatio: '9/4' }, phone: { aspectRatio: '5/4' } }, media: { phone: { objectPosition: '36% 50%' } } } }),
        b.place('hero.split', {
          eyebrow: 'About',
          heading: 'Rowan Vale',
          lead: 'An illustrator and printmaker working in layers.',
          image: sampleImage('ac-self', 'A self-portrait as a carved and painted print: a person with tousled dark hair looking straight out, a carving tool in one hand, a sea cliff in the window behind'),
          captionTitle: 'Self-portrait',
          captionLink: NO_LINK,
          caption: 'From a mirror on the worktable'
        }, { variant: { layout: 'wall', mat: 'mat' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Carved, then painted',
          body: ['Rowan Vale makes illustrations and prints at one long bench, working in carved linocut and gouache. The subjects are the ones near at hand: tidal shores, night gardens and passing weather.', 'Each piece is made in layers, so the finished work has a slightly different surface from every angle.'].join('\n\n')
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Surface and process',
          lead: '',
          images: [
            { id: 'g-1', image: sampleImage('ac-jar', 'A glass jar of brush rinse water settled into bands of pale grey, night blue, sage and ochre, like a shoreline'), caption: 'A week of rinse water. It settled like this by itself.', action: 'image' },
            { id: 'g-2', image: sampleImage('ac-studio', 'A printmaker’s desk with carved lino blocks, a brayer, an ink slab, brushes and gouache pots'), caption: 'Blocks, ink and gouache on the worktable.', action: 'image' }
          ]
        }, { variant: { tone: 'muted', layout: 'sequence' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask about a commission or a work.' }, (b) => [
        // One print hung, and a place the same size kept beside it in masking tape: the commission not yet asked for.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ac-kept-place', 'A framed print of a moonlit garden on an ochre wall, and beside it an empty outline of the same size in masking tape'),
          frameTitle: '',
          captionTitle: 'Night Garden I',
          captionLink: entryLink(NIGHT_GARDEN),
          caption: 'And a place kept beside it'
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: '0px' } }, frame: { base: { aspectRatio: '9/4' }, phone: { aspectRatio: '3/2' } }, media: { phone: { objectPosition: '50% 50%' } } } }),
        // The words straight on the wall's own ochre, so the print keeps the page.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Write to Rowan',
          headingLevel: 'h1',
          lead: 'Ask about a print, a commission or a visit to the studio. I reply within a week.',
          privacyNotice: paragraph('I use your details to answer your message and prepare a quote. I’ll ask before sharing any photographs or sketches you send.'),
          directNote: 'Or write to me directly',
          directLabel: 'studio@rowanvale.example',
          directLink: { type: 'email', target: 'studio@rowanvale.example' },
          endpoint: '',
          accessKey: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-about', label: 'What are you asking about?', name: 'about', type: 'select', required: true, options: choices('An available print\nA commission\nAn earlier work or edition\nMounts and framing\nSomething else'), placeholder: '' },
            { id: 'f-message', label: 'Tell me what you have in mind', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'For a print, give the title and where it’s going. For a commission, tell me the subject, the size and when you’d like it.' }
          ],
          submitLabel: 'Send message'
        }, { variant: { layout: 'default' }, overrides: { root: { phone: { paddingBlockStart: tok('space.xl') } }, heading: { base: { textStyle: tok('text.h1') } } } })
      ])
    ],
    collections: [
      {
        key: 'work',
        settings: {
          name: 'Work',
          singularName: 'Work',
          kind: 'structured',
          hasBody: true,
          route: '/work/',
          pages: { detail: true, archive: true },
          taxonomies: { categories: { label: 'Series', terms: { 'tide-lines': { label: 'Tide Lines' }, 'night-garden': { label: 'Night Garden' }, 'small-weather': { label: 'Small Weather' } } } },
          fields: ARTWORK_FIELDS,
          cardFields: ['year', 'availability'],
          archivePreset: { layout: 'masonry', columns: 3, show: { categories: true } },
          browse: { search: false, filters: ['terms.categories', 'field.availability'] },
          pageSize: 12
        },
        entryLayout: 'artwork',
        archiveLayout: 'scale-index',
        inMenu: true,
        entries: [
          {
            title: 'Wading Birds, Low Tide',
            terms: { categories: ['tide-lines'] },
            publishedAt: '2026-10-10',
            draft: false,
            excerpt: 'Three birds in the shallows, in bands of sand and water.',
            featuredImage: sampleRef('ac-tide-1'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              price: '£175',
              width: 42,
              height: 40,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('rings', 'The first bird', 'I cut the rings around the legs last, just enough to break the straight line of the water.', 21, 70, 3),
                detail('reflection', 'Two marks', 'One long stroke for the back, a shorter one for the breast. Its reflection took more work.', 74, 55, 4)
              ]
            },
            body: 'The first of the Tide Lines series: a stretch of shore drawn as flat bands, with the birds the only things that move.'
          },
          {
            title: 'Strata',
            terms: { categories: ['tide-lines'] },
            publishedAt: '2026-09-02',
            draft: false,
            excerpt: 'A sea cliff as stacked bands of colour, with gulls.',
            featuredImage: sampleRef('ac-tide-2'),
            values: {
              year: '2026',
              availability: ENQUIRY,
              width: 28,
              height: 60,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('ledge', 'A ledge', 'Two cuts in the same line leave a bright strip of rock between them.', 44, 42, 2),
                detail('birds', 'Above the cliff', 'I left the shapes of the gulls uninked and painted the shadows under their wings by hand.', 70, 16, 2)
              ]
            },
            body: 'A tall, narrow piece, made to hang in a hall or beside a door. Ask about it, or about a commission in the same vein.'
          },
          entry(LONG_SHORE, {
            title: 'Long Shore',
            terms: { categories: ['tide-lines'] },
            publishedAt: '2026-05-20',
            draft: false,
            excerpt: 'A very wide, quiet shoreline, repeating one wave.',
            featuredImage: sampleRef('ac-tide-3'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              price: '£240',
              width: 90,
              height: 30,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('water', 'The breaking wave', 'The dark edge comes from the block. A dry brush breaks up the white along its crest.', 73, 61, 2),
                detail('coast', 'Beyond the headland', 'Each stretch of coast takes a little less blue as it recedes.', 23, 32, 2)
              ]
            },
            body: 'The widest piece in the series, made to run along a wall above a sofa or a table.'
          }),
          entry(NIGHT_GARDEN, {
            title: 'Night Garden I',
            terms: { categories: ['night-garden'] },
            publishedAt: '2026-06-05',
            draft: false,
            excerpt: 'Large leaves under a pale moon.',
            featuredImage: sampleRef('ac-garden-1'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              price: '£180',
              width: 40,
              height: 42,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('leaf', 'One leaf', 'I turned the block as I cut so that the fine lines followed the veins of the leaf.', 33, 35, 2),
                detail('moon', 'The moon', 'One flat pale circle would have looked like a hole. I dabbed a little blue back in.', 81, 16, 3)
              ]
            },
            body: 'One of the Night Garden pieces: the same plants as the day garden, seen once the colour has gone.'
          }),
          {
            title: 'Lantern Moths',
            terms: { categories: ['night-garden'] },
            publishedAt: '2026-05-01',
            draft: false,
            excerpt: 'Moths among ferns, drawn to a single lantern.',
            featuredImage: sampleRef('ac-garden-2'),
            values: {
              year: '2026',
              availability: CLOSED,
              width: 35,
              height: 35,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('wings', 'Eye spots', 'A dark ring around a fleck of ochre. I changed the pattern a little from moth to moth.', 25, 61, 3),
                detail('lamp', 'The lamp', 'A thin wash of yellow runs beyond the glass and onto the leaves.', 58, 44, 3)
              ]
            },
            body: 'A square piece with the lantern at the centre and every other shape arranged around its light.'
          },
          entry(GREENHOUSE, {
            title: 'The Greenhouse at Night',
            terms: { categories: ['night-garden'] },
            publishedAt: '2025-11-02',
            draft: false,
            excerpt: 'A glasshouse lit from within, under the moon.',
            featuredImage: sampleRef('ac-garden-3'),
            values: {
              year: '2025',
              availability: AVAILABLE,
              price: '£170',
              width: 40,
              height: 40,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('glass', 'Through the glass', 'The stems cross the panes. I painted the thin bars of the greenhouse over them last.', 65, 59, 3),
                detail('path', 'Out into the garden', 'A few pale stones lead the eye back from the door through the dark grass.', 45, 86, 3)
              ]
            },
            body: 'The most detailed of the series. The plants inside were carved on a separate block so the glass could be painted over them.'
          }),
          {
            title: 'Small Cloud, Field',
            terms: { categories: ['small-weather'] },
            publishedAt: '2025-12-09',
            draft: false,
            excerpt: 'One cloud and one tree in an ochre field.',
            featuredImage: sampleRef('ac-weather-1'),
            values: {
              year: '2025',
              availability: AVAILABLE,
              price: '£95',
              width: 25,
              height: 25,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('tree', 'Under the tree', 'The whole crown sits on a few forks. They were the last cuts I made.', 70, 64, 3),
                detail('block', 'The block', 'On the bench the tree stands to the left. It moves to the right when I lift the paper.', 50, 50, 2, 'ac-cloud-block')
              ]
            },
            body: 'The smallest piece, and the quietest: a study in leaving most of the paper alone.'
          },
          {
            title: 'Wind in the Grass',
            terms: { categories: ['small-weather'] },
            publishedAt: '2025-11-03',
            draft: false,
            excerpt: 'Long stems bending in one direction.',
            featuredImage: sampleRef('ac-weather-2'),
            values: {
              year: '2025',
              availability: AVAILABLE,
              price: '£125',
              width: 29,
              height: 40,
              facts: facts([['Medium', 'Gouache and linocut on paper']]),
              details: [
                detail('heads', 'Seed heads', 'I drew each stem in one sweep and then worked back up the head, a short white stroke at a time.', 29, 44, 2),
                detail('drawing', 'The first drawing', 'It took four stones and the toe of a boot to keep the paper down.', 50, 50, 2, 'ac-stones')
              ]
            },
            body: 'A piece about direction: every line in the picture leans the same way, and so does the eye.'
          }
        ]
      }
    ]
  },
  SHELL
);
