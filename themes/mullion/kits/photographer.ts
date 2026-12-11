/**
 * The Photographer kit: Mira Field Photography, a fictional portrait and commercial photographer. Home leads with a
 * picture and the work; Work is the project archive, with a page for each project; Services holds the rates and the
 * questions people ask; About and Contact finish it. Every name, place and project is invented, and no client, award
 * or review is claimed.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, choices, facts, projectFields, shots, statusValue } from './common';

const DESCRIPTION = '{siteName} is an independent portrait and commercial photographer working in natural light, for people and small businesses.';

const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];

export const PHOTOGRAPHER_KIT: SiteKit = siteKit(
  {
    id: 'mullion-photographer',
    name: 'Photographer',
    description: 'A portrait and commercial photographer’s site: the work first, a page for each project, services with their questions, and an enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['photography', 'portrait', 'commercial', 'portfolio'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Portrait and commercial photography in natural light.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Portrait and commercial photography',
          heading: 'People, places and the things they make',
          lead: 'Sessions in natural light, made slowly enough that people forget the camera. Based by the coast and happy to travel.',
          primaryLabel: 'Enquire about a session',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the work',
          secondaryLink: collectionLink('work'),
          image: sampleImage('ph-salt-1', 'A baker in a linen apron at a shop window in early light, flour on her forearm')
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Recent work',
          lead: '',
          collection: '@collection:work',
          count: 6,
          columns: '3',
          imageShape: '4/3',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'grid' } }),
        b.place('content.media', {
          eyebrow: 'About',
          heading: 'Photographs made the way people actually are',
          body: [
            'Mira Field photographs people at work and at home, and the small businesses that make things by hand. She asks for an hour of conversation before the camera comes out, and the pictures are better for it.',
            'Sessions run in the client’s own space, in the light that is already there.'
          ],
          image: sampleImage('ph-mira', 'Mira Field in her studio doorway, holding a camera low'),
          actionLabel: 'More about Mira',
          actionLink: pageLink('about'),
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Planning a session?',
          lead: 'Tell Mira who or what needs photographing, where, and roughly when.',
          primaryLabel: 'Enquire about a session',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Portrait sessions, commercial days and photographs for places, with the questions people ask.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Services', lead: 'Three ways of working, each priced so you know where you stand before the first email.' }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: '',
          lead: '',
          plans: [
            {
              id: 'service-portrait',
              name: 'Portrait session',
              pricePrefix: 'From',
              price: '£320',
              period: '',
              priceNote: 'Per session',
              description: 'Up to two hours at your home, workplace or somewhere that matters to you. For individuals, couples and families.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'A conversation beforehand' }], [{ text: 'Twenty edited pictures in a private gallery' }], [{ text: 'Prints available on request' }]] }],
              actionLabel: 'Enquire about a portrait session',
              actionLink: pageLink('contact')
            },
            {
              id: 'service-commercial',
              name: 'Commercial day',
              pricePrefix: 'From',
              price: '£780',
              period: '',
              priceNote: 'Per day',
              description: 'Pictures of your makers, your space and your products for a website, a menu or a press page.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'A shot list agreed in advance' }], [{ text: 'Edited pictures licensed for your own use' }], [{ text: 'Delivered within two weeks' }]] }],
              actionLabel: 'Enquire about a commercial day',
              actionLink: pageLink('contact')
            },
            {
              id: 'service-places',
              name: 'Places and landscape',
              pricePrefix: '',
              price: 'By commission',
              period: '',
              priceNote: 'Quoted for the project',
              description: 'Long-form projects about a place: a stretch of coast, a street, a building that is about to change.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'A written proposal' }], [{ text: 'Prints and a small book are possible' }]] }],
              actionLabel: 'Enquire about a project',
              actionLink: pageLink('contact')
            }
          ]
        }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: '',
          items: [
            { id: 'q-1', question: 'How far ahead should I book?', answer: answer('Usually four to six weeks for portraits and a little longer in summer. If you have a date in mind, ask and Mira will say honestly whether it is possible.') },
            { id: 'q-2', question: 'Where do sessions take place?', answer: answer('Wherever the light and the story are: your home, your workplace, a street you love. A studio is available for sessions that need a plain background.') },
            { id: 'q-3', question: 'How many pictures will I receive?', answer: answer('Portrait sessions include twenty edited pictures. Commercial days are agreed against a shot list, so you know the count before the day.') },
            { id: 'q-4', question: 'Can I use the pictures for my business?', answer: answer('Commercial pictures come licensed for your own website, print and social use. Portrait sessions are for personal use unless agreed otherwise.') },
            { id: 'q-5', question: 'Do you retouch?', answer: answer('Colour and tone are refined to match across the set, and distractions such as stray cables are removed. People are never reshaped.') },
            { id: 'q-6', question: 'What if the weather is poor?', answer: answer('Most sessions work in any light. If a particular day matters, a backup date is agreed at booking at no cost.') }
          ],
          structuredData: true
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Ready to talk it through?', lead: 'Say which service you are asking about and Mira will reply within two working days.', primaryLabel: 'Enquire about a session', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About Mira Field and how a session works.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'About Mira', lead: 'A photographer who would rather make a few good pictures than many adequate ones.' }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Slow sessions, honest pictures',
          body: [
            'Mira trained as a printmaker before turning to photography, and still thinks of every session as a small edition: a few pictures, made carefully, that hold up on a wall.',
            'She works with natural light and a single camera and lens, which keeps sessions calm and keeps the focus on the person in front of it.',
            'Outside commissions she photographs the estuary near her studio, a long-running personal project.'
          ],
          image: sampleImage('ph-mira', 'Mira Field in her studio doorway, holding a camera low'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How a session works',
          lead: '',
          steps: [
            { id: 'step-1', icon: 'message-circle', title: 'A conversation', description: 'A call or a coffee to talk about what the pictures are for and where they will live.' },
            { id: 'step-2', icon: 'camera', title: 'The session', description: 'Unhurried, in natural light, with time to repeat anything that did not feel right.' },
            { id: 'step-3', icon: 'image', title: 'The gallery', description: 'A private gallery within two weeks, then prints or files as agreed.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Would you like to work together?', lead: '', primaryLabel: 'Enquire about a session', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Enquire about a session with Mira Field Photography.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Enquire about a session', lead: 'A few details are enough. Mira replies within two working days.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: '',
          lead: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-service', label: 'What are you asking about?', name: 'service', type: 'select', required: true, options: choices('Portrait session\nCommercial day\nPlaces and landscape\nA project I have seen in the work'), placeholder: '' },
            { id: 'f-project', label: 'Project or page you were looking at', name: 'project', type: 'text', required: false, placeholder: '', hint: 'Optional: the name of a project from the Work page.' },
            { id: 'f-place', label: 'Where would the session be?', name: 'place', type: 'text', required: false, placeholder: '' },
            { id: 'f-date', label: 'Roughly when?', name: 'when', type: 'date', required: false, placeholder: '' },
            { id: 'f-message', label: 'Anything else Mira should know', name: 'message', type: 'textarea', required: false, placeholder: '' }
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Or write directly',
          lead: '',
          items: [
            { id: 'c-mail', icon: 'mail', label: 'Email', value: 'hello@mirafield.example', link: { type: 'email', target: 'hello@mirafield.example' } },
            { id: 'c-place', icon: 'map-pin', label: 'Studio', value: 'By appointment, on the north coast', link: NO_LINK }
          ],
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
          singularName: 'Project',
          kind: 'structured',
          hasBody: true,
          route: '/work/',
          pages: { detail: true, archive: true },
          taxonomies: {
            categories: { label: 'Categories', terms: { portrait: { label: 'Portrait' }, commercial: { label: 'Commercial' }, landscape: { label: 'Landscape' } } }
          },
          fields: projectFields('Status', ['Complete', 'Ongoing']),
          cardFields: ['place', 'year'],
          archivePreset: { layout: 'grid', columns: 3, imageShape: '4/3', show: { categories: true } },
          browse: { search: false, filters: ['terms.categories'] },
          pageSize: 12
        },
        entryLayout: 'project',
        inMenu: true,
        entries: [
          {
            title: 'Salt and Flour',
            terms: { categories: ['portrait'] },
            publishedAt: '2026-09-18',
            draft: false,
            excerpt: 'A small bakery at five in the morning, and the woman who runs it.',
            featuredImage: sampleRef('ph-salt-1'),
            values: {
              place: 'North coast',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'A bakery on the north coast'], ['Type', 'Portrait, working environment'], ['Year', '2026'], ['Delivered', 'Twenty-four pictures'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-salt-1', 'The baker at the shop window, before opening.'],
                ['ph-salt-2', 'Dough on the bench, shaped by hand.']
              ])
            },
            body: ['Photographed over two early mornings, before the shop opened, in the light that comes through one east-facing window.', 'The brief was a portrait of the owner and the work she does before anyone arrives. Nothing was staged: the flour is real, and so is the quiet.'].join('\n\n')
          },
          {
            title: 'Chapter Two',
            terms: { categories: ['portrait'] },
            publishedAt: '2026-07-04',
            draft: false,
            excerpt: 'Two portraits of people who moved house late in life, in the rooms they chose.',
            featuredImage: sampleRef('ph-chapter-1'),
            values: {
              place: 'A terraced house, inland',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'The sitters’ own homes'], ['Type', 'Portrait, at home'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-chapter-1', 'By the window, mid-morning.'],
                ['ph-chapter-2', 'Two friends on the sofa, afternoon.']
              ])
            },
            body: 'A personal series about starting again. Each sitter chose the room and the hour; the pictures were made in whatever light the day gave.'
          },
          {
            title: 'Hand-Thrown',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-05-12',
            draft: false,
            excerpt: 'Stoneware for a small pottery’s new website, photographed as still life.',
            featuredImage: sampleRef('ph-ceramics-1'),
            values: {
              place: 'The potter’s studio',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'The potter’s studio'], ['Type', 'Commercial, product'], ['Year', '2026'], ['Licensed for', 'Website and print'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-ceramics-1', 'Bowls in oatmeal and charcoal glaze.'],
                ['ph-ceramics-2', 'A single vase against plaster, raking light.']
              ])
            },
            body: 'One day, one window, a plaster board and a shot list agreed in advance. The pictures show the glazes as they look in the hand rather than under studio lights.'
          },
          {
            title: 'Open Early',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-03-02',
            draft: false,
            excerpt: 'A neighbourhood coffee shop before the first customer.',
            featuredImage: sampleRef('ph-coffee-1'),
            values: {
              place: 'A coffee shop in town',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'A coffee shop in town'], ['Type', 'Commercial, interior and detail'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-coffee-1', 'The counter at opening time.'],
                ['ph-coffee-2', 'A pour-over, step three.']
              ])
            },
            body: 'Pictures for a menu, a website and the window. Shot in the hour before opening, with the pendant lights off and the daylight doing the work.'
          },
          {
            title: 'Low Water',
            terms: { categories: ['landscape'] },
            publishedAt: '2025-11-20',
            draft: false,
            excerpt: 'A long-running personal series on an estuary at the turn of the tide.',
            featuredImage: sampleRef('ph-estuary-1'),
            values: {
              place: 'The estuary, north coast',
              year: '2025 to now',
              status: statusValue('Ongoing'),
              facts: facts([['Place', 'The estuary, north coast'], ['Type', 'Personal project, landscape'], ['Years', '2025 to now'], ['Prints', 'Available on request'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-estuary-1', 'First light, low tide.'],
                ['ph-estuary-2', 'A rowing boat left on the mud.'],
                ['ph-estuary-pano', 'Dusk, looking out along the channel.']
              ])
            },
            body: ['Made on foot, usually alone, usually within an hour either side of low water. The series has no deadline; new pictures are added each season.', 'Prints are made to order on a matte cotton paper.'].join('\n\n')
          },
          {
            title: 'Rooftops, October',
            terms: { categories: ['landscape'] },
            publishedAt: '2025-10-14',
            draft: false,
            excerpt: 'An old town from above and from its narrowest streets, in one month’s light.',
            featuredImage: sampleRef('ph-roofs-1'),
            values: {
              place: 'An old town',
              year: '2025',
              status: statusValue('Complete'),
              facts: facts([['Place', 'An old town, inland'], ['Type', 'Personal project, place'], ['Year', '2025'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-roofs-1', 'Chimneys and slate, early autumn haze.'],
                ['ph-roofs-2', 'An alley between brick houses.']
              ])
            },
            body: 'Two weeks of walking the same streets at different hours. The pictures look up more than they look across.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Enquire about a session', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Portrait and commercial photography, in natural light.',
        copyright: '© {year} {siteName}.',
        contact: [{ id: 'footer-mail', label: 'hello@mirafield.example', link: { type: 'email', target: 'hello@mirafield.example' } }]
      })
    ]
  }
);
