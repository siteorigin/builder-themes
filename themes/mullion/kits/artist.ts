/**
 * The Artist kit: Rowan Vale Studio, a fictional illustrator and printmaker. Home opens on a work; Work is the
 * archive, filterable by series and availability, with each work shown whole beside its medium and size; Commissions
 * explains how a commission goes; About and Contact finish it. Every work, series and price is invented, and no
 * exhibition, collector or award is claimed.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, PICTURES, choices, facts, shots, statusValue } from './common';

const DESCRIPTION = '{siteName} is an illustrator and printmaker making layered gouache and linocut work about shorelines, gardens and weather.';

const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];
const AVAILABLE = statusValue('Available');
const ENQUIRY = statusValue('Enquiry only');

const text = (label: string) => ({ type: 'string' as const, label, default: '' });
const ARTWORK_FIELDS = {
  year: text('Year'),
  availability: {
    type: 'enum' as const,
    label: 'Availability',
    options: [
      { value: AVAILABLE, label: 'Available' },
      { value: ENQUIRY, label: 'Enquiry only' }
    ],
    default: AVAILABLE
  },
  pictures: PICTURES,
  facts: {
    type: 'list' as const,
    label: 'Facts',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: text('Label'), value: text('Value') },
    default: []
  }
};

/** A work's facts, beginning with the tombstone caption a gallery would hang beside it. */
const tombstone = (medium: string, size: string, year: string, availability: string) =>
  facts([['Medium', medium], ['Size', size], ['Year', year], ['Availability', availability]]);

export const ARTIST_KIT: SiteKit = siteKit(
  {
    id: 'mullion-artist',
    name: 'Artist or illustrator',
    description: 'An artist’s site: the work shown whole with its medium and size, filters by series and availability, how commissions work, and an enquiry form.',
    siteTypes: ['portfolio', 'personal'],
    tags: ['artist', 'illustration', 'commissions', 'artwork'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Layered gouache and linocut work about shorelines, gardens and weather.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Illustration and printmaking',
          heading: 'Shorelines, gardens and weather, in layers of gouache and ink',
          lead: 'Original work and limited editions, and a small number of commissions each year.',
          primaryLabel: 'Ask about a commission',
          primaryLink: pageLink('commissions'),
          secondaryLabel: 'See the work',
          secondaryLink: collectionLink('work'),
          image: sampleImage('ac-garden-3', 'An illustration of a moonlit greenhouse full of plants in ink blue and sage')
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Recent work',
          lead: '',
          collection: '@collection:work',
          count: 8,
          columns: '4',
          imageShape: 'auto',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'masonry' } }),
        b.place('content.media', {
          eyebrow: 'In the studio',
          heading: 'Cut, inked and painted by hand',
          body: ['Each piece starts as a drawing, becomes a carved block, and is finished in gouache so no two impressions are the same.', 'Work is made in a small studio, a few pieces at a time.'],
          image: sampleImage('ac-studio', 'A printmaker’s desk with carved lino blocks, a brayer, an ink slab, brushes and gouache pots'),
          actionLabel: 'About the studio',
          actionLink: pageLink('about'),
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Looking for something made for you?', lead: 'Commissions are open for a few pieces a year. Tell me what you have in mind.', primaryLabel: 'Ask about a commission', primaryLink: pageLink('commissions'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'commissions', title: 'Commissions', route: '/commissions/', description: 'How a commission works, from first message to delivery.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Commissions', lead: 'A commission is a conversation first. The steps below are how it goes.' }),
        b.place('content.steps', {
          eyebrow: '',
          heading: '',
          lead: '',
          steps: [
            { id: 'st-1', icon: 'message-circle', title: 'Tell me what you have in mind', description: 'A subject, a size, and where it will hang. A few lines is enough.' },
            { id: 'st-2', icon: 'pencil', title: 'A sketch and a quote', description: 'I reply with a small sketch, a price and a time. You decide whether to go on.' },
            { id: 'st-3', icon: 'brush', title: 'Making', description: 'The piece is carved, printed and painted, with a photograph sent along the way.' },
            { id: 'st-4', icon: 'package', title: 'Delivery', description: 'Framed or unframed, packed flat and sent with a signed note about the piece.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place('block.callout', {
          icon: 'info',
          eyebrow: 'Commissions and available work',
          heading: 'Two different enquiries',
          headingLevel: 'h2',
          text: 'A commission is a new piece made for you, quoted before it begins. A work marked Available is finished and can be bought as it is. Both start with a message.',
          actionLabel: 'See available work',
          actionLink: collectionLink('work')
        }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: '',
          items: [
            { id: 'q-1', question: 'How long does a commission take?', answer: answer('Usually six to ten weeks from the agreed sketch. Larger pieces take longer, and I will say so in the quote.') },
            { id: 'q-2', question: 'Can you work from a place or a person I know?', answer: answer('Yes. Send photographs and a few words about why it matters, and I will say honestly whether it suits the way I work.') },
            { id: 'q-3', question: 'Do you ship abroad?', answer: answer('Yes, packed flat between boards. Shipping is quoted at the same time as the piece.') },
            { id: 'q-4', question: 'What if I do not like the sketch?', answer: answer('Then we stop there and you pay nothing. The sketch is part of the quote, not a commitment.') }
          ],
          structuredData: true
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Ask about a commission', lead: '', primaryLabel: 'Ask about a commission', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About Rowan Vale and the studio.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'About', lead: 'An illustrator and printmaker working in layers.' }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Rowan Vale',
          body: ['Rowan Vale makes illustrations and prints from a small studio, working in carved linocut and gouache. The subjects are the ones near at hand: tidal shores, night gardens and passing weather.', 'Each piece is made in layers, so the finished work has a slightly different surface from every angle.'],
          image: sampleImage('ac-portrait', 'The artist at a worktable with paint on their hands'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Surface and process',
          lead: '',
          images: [
            { id: 'g-1', image: sampleImage('ac-detail', 'A close view of the layered, brush-marked surface of a gouache illustration on textured paper'), caption: 'The surface of a layered gouache.', action: 'image' },
            { id: 'g-2', image: sampleImage('ac-studio', 'A printmaker’s desk with carved lino blocks, a brayer, an ink slab, brushes and gouache pots'), caption: 'Blocks, ink and gouache on the worktable.', action: 'image' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Say hello', lead: '', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask about a commission or a work.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Ask about a commission', lead: 'Or about a work you have seen. I reply within a week.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: '',
          lead: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-about', label: 'What are you asking about?', name: 'about', type: 'select', required: true, options: choices('A commission\nA work that is available\nA work that is enquiry only\nSomething else'), placeholder: '' },
            { id: 'f-work', label: 'Which work, if any?', name: 'work', type: 'text', required: false, placeholder: '' },
            { id: 'f-size', label: 'Roughly what size?', name: 'size', type: 'text', required: false, placeholder: '' },
            { id: 'f-message', label: 'Tell me more', name: 'message', type: 'textarea', required: false, placeholder: '' }
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send message'
        }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Or write directly',
          lead: '',
          items: [{ id: 'c-mail', icon: 'mail', label: 'Email', value: 'studio@rowanvale.example', link: { type: 'email', target: 'studio@rowanvale.example' } }],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { tone: 'muted' } })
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
          archivePreset: { layout: 'masonry', columns: 4, show: { categories: true } },
          browse: { search: true, filters: ['terms.categories', 'field.availability'] },
          pageSize: 12
        },
        entryLayout: 'artwork',
        inMenu: true,
        entries: [
          {
            title: 'Wading Birds, Low Tide',
            terms: { categories: ['tide-lines'] },
            publishedAt: '2026-10-10',
            draft: false,
            excerpt: 'Two birds on the shallows, in bands of sand and water.',
            featuredImage: sampleRef('ac-tide-1'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              facts: tombstone('Gouache and linocut on paper', '42 × 30 cm', '2026', 'Available'),
              pictures: shots([['ac-tide-1', 'Wading Birds, Low Tide, 2026.'], ['ac-detail', 'Detail of the layered surface.']])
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
              facts: tombstone('Gouache and linocut on paper', '60 × 25 cm', '2026', 'Enquiry only'),
              pictures: shots([['ac-tide-2', 'Strata, 2026.']])
            },
            body: 'A tall, narrow piece, made to hang in a hall or beside a door. It is held for a collector; enquiries about a similar work are welcome.'
          },
          {
            title: 'Long Shore',
            terms: { categories: ['tide-lines'] },
            publishedAt: '2026-07-22',
            draft: false,
            excerpt: 'A very wide, quiet shoreline, repeating one wave.',
            featuredImage: sampleRef('ac-tide-3'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              facts: tombstone('Gouache and linocut on paper', '90 × 30 cm', '2026', 'Available'),
              pictures: shots([['ac-tide-3', 'Long Shore, 2026.']])
            },
            body: 'The widest piece in the series, made to run along a wall above a sofa or a table.'
          },
          {
            title: 'Night Garden I',
            terms: { categories: ['night-garden'] },
            publishedAt: '2026-06-05',
            draft: false,
            excerpt: 'Large leaves under a pale moon.',
            featuredImage: sampleRef('ac-garden-1'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              facts: tombstone('Gouache and linocut on paper', '30 × 42 cm', '2026', 'Available'),
              pictures: shots([['ac-garden-1', 'Night Garden I, 2026.']])
            },
            body: 'The first of the Night Garden pieces: the same plants as the day garden, seen once the colour has gone.'
          },
          {
            title: 'Lantern Moths',
            terms: { categories: ['night-garden'] },
            publishedAt: '2026-05-01',
            draft: false,
            excerpt: 'Moths among ferns, drawn to a single lantern.',
            featuredImage: sampleRef('ac-garden-2'),
            values: {
              year: '2026',
              availability: ENQUIRY,
              facts: tombstone('Gouache and linocut on paper', '35 × 35 cm', '2026', 'Enquiry only'),
              pictures: shots([['ac-garden-2', 'Lantern Moths, 2026.']])
            },
            body: 'A square piece with the lantern at the centre and every other shape arranged around its light.'
          },
          {
            title: 'The Greenhouse at Night',
            terms: { categories: ['night-garden'] },
            publishedAt: '2026-03-14',
            draft: false,
            excerpt: 'A glasshouse lit from within, under the moon.',
            featuredImage: sampleRef('ac-garden-3'),
            values: {
              year: '2026',
              availability: AVAILABLE,
              facts: tombstone('Gouache and linocut on paper', '48 × 36 cm', '2026', 'Available'),
              pictures: shots([['ac-garden-3', 'The Greenhouse at Night, 2026.']])
            },
            body: 'The most detailed of the series. The plants inside were carved on a separate block so the glass could be painted over them.'
          },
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
              facts: tombstone('Gouache and linocut on paper', '25 × 25 cm', '2025', 'Available'),
              pictures: shots([['ac-weather-1', 'Small Cloud, Field, 2025.']])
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
              facts: tombstone('Gouache and linocut on paper', '30 × 40 cm', '2025', 'Available'),
              pictures: shots([['ac-weather-2', 'Wind in the Grass, 2025.']])
            },
            body: 'A piece about direction: every line in the picture leans the same way, and so does the eye.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Ask about a commission', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Illustration and printmaking. All work shown is original and invented for this sample.',
        copyright: '© {year} {siteName}.',
        contact: [{ id: 'footer-mail', label: 'studio@rowanvale.example', link: { type: 'email', target: 'studio@rowanvale.example' } }]
      })
    ]
  }
);
