/**
 * The Photographer kit: Mira Field Photography, a fictional portrait and commercial photographer. Home leads with a
 * picture and the work; Work is the project archive, with a page for each project; Services holds the rates and the
 * questions people ask; About and Contact finish it. Every name, place and project is invented, and no client, award
 * or review is claimed.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, type NavLink, shellFor, choices, facts, projectFields, shots, statusValue } from './common';

const DESCRIPTION = '{siteName} is an independent portrait and commercial photographer working in natural light, for people and the places they work.';

const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];

const NAV: NavLink[] = [['Work', collectionLink('work')], ['Services', pageLink('services')], ['About', pageLink('about')], ['Contact', pageLink('contact')]];
const SHELL = shellFor({ nav: NAV, action: 'Enquire about a session', actionLink: pageLink('contact'), tagline: 'Portrait and commercial photography, north coast', prompt: 'Tell Mira who or what to photograph, and when.', email: 'hello@mirafield.example' });

export const PHOTOGRAPHER_KIT: SiteKit = siteKit(
  {
    id: 'mullion-photographer',
    name: 'Photographer',
    description: 'For a portrait and commercial photographer: opens on one photograph filling the window, its title cut into the corner, then recent work hung by the shape of each picture, with a page for each project, priced services with an FAQ, an about page and an enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['photographer', 'photography', 'portrait photography', 'family photos', 'commercial photography', 'landscape photography', 'portfolio', 'pricing'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Portrait and commercial photography in natural light.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Portrait and commercial photography',
          heading: 'Just after the pose',
          lead: '',
          primaryLabel: 'Enquire about a session',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ph-swim', 'Three older swimmers in red, white and yellow caps floating with their heads together in dark water, all laughing'),
          captionTitle: 'Cold Water',
          captionLink: NO_LINK,
          caption: 'The harbour swimmers, from the wall, 2025'
        }, {
          variant: { layout: 'cover' },
          // All three caps stay in the frame; a phone keeps two of the three faces whole, rather than the middle of the group.
          overrides: { figure: { base: { objectPosition: '50% 12%' }, phone: { objectPosition: '24% 50%' } } }
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Recent work',
          lead: '',
          collection: '@collection:work',
          count: 5,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false,
          linkLabel: 'All work',
          link: collectionLink('work')
        }, { variant: { layout: 'sequence' } }),
        b.place('content.media', {
          points: [],
          eyebrow: '',
          heading: 'An hour of talk before the camera comes out',
          body: [
            'Mira Field photographs people at work and at home, and the workshops that make things by hand. The conversation comes first, and the pictures are better for it.',
            'Most sessions run in the client’s own space, in the light that is already there.'
          ],
          image: sampleImage('ph-coffee-2', 'Hands making a pour-over coffee, steam rising from the dripper'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'More about Mira',
          link: pageLink('about')
        }, {
          // A portrait of a person is shown upright and uncut, the picture and the copy in equal halves.
          variant: { layout: 'default' },
          overrides: { container: { base: { 'var:pictureShare': 5 } }, media: { base: { aspectRatio: '4/5' } } }
        })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Portrait sessions, commercial days and photographs for places, with the questions people ask.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Services',
          lead: 'Three ways of working: two with a starting price, and longer projects quoted after a first conversation.',
          image: sampleImage('ph-chapter-2', 'Two friends in their sixties laughing together on a sofa at home'),
          captionTitle: 'Chapter Two',
          captionLink: NO_LINK,
          caption: 'A portrait session at home, 2026'
        }, { variant: { width: 'full' },
          // A low plate, so the prices begin on the first screen.
          overrides: { figure: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '5/4' } } } }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: '',
          // No section heading: the page title above is its heading, so each row's title is the next level down.
          headingLevel: 'h1',
          lead: '',
          plans: [
            {
              id: 'service-portrait',
              image: sampleImage('ph-shore-2', 'One of two friends in an indigo jacket leaning against a weathered sea wall, looking out of the picture'),
              name: 'Portrait session',
              pricePrefix: 'From',
              price: '£320',
              period: '',
              priceNote: 'Per session',
              description: 'Up to two hours at your home, workplace or somewhere that matters to you. For individuals, couples and families.',
              badge: '',
              features: [{ type: 'ul', items: [[{ text: 'A conversation beforehand' }], [{ text: 'Twenty edited pictures in a private gallery' }], [{ text: 'Prints available on request' }]] }],
              actionLabel: 'Enquire about a portrait session',
              actionLink: pageLink('contact')
            },
            {
              id: 'service-commercial',
              image: sampleImage('ph-ceramics-2', 'A tall stoneware vase holding a dry branch against a warm grey wall'),
              name: 'Commercial day',
              pricePrefix: 'From',
              price: '£780',
              period: '',
              priceNote: 'Per day',
              description: 'Pictures of your makers, your space and your products for a website, a menu or a press page.',
              badge: '',
              features: [{ type: 'ul', items: [[{ text: 'A shot list agreed in advance' }], [{ text: 'Edited pictures licensed for your own use' }], [{ text: 'Delivered within two weeks' }]] }],
              actionLabel: 'Enquire about a commercial day',
              actionLink: pageLink('contact')
            },
            {
              id: 'service-places',
              image: sampleImage('ph-estuary-1', 'A wide estuary at low tide at dawn, wet mud reflecting a pale sky'),
              name: 'Places and landscape',
              pricePrefix: '',
              price: 'By commission',
              period: '',
              priceNote: '',
              description: 'Long-form projects about a place: a stretch of coast, a street, a building that is about to change.',
              badge: '',
              features: [{ type: 'ul', items: [[{ text: 'A written proposal and quote' }], [{ text: 'Prints and a bound book are possible' }]] }],
              actionLabel: 'Enquire about a project',
              actionLink: pageLink('contact')
            }
          ]
        }, { variant: { layout: 'pictures' } }),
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
          structuredData: true,
          image: sampleImage('ph-roofs-2', 'A narrow alley between tall brick houses with a washing line, low light on the upper walls'),
          caption: 'Rooftops, October, 2025'
        }, { variant: { tone: 'muted', layout: 'picture' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About Mira Field and how a session works.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'About Mira',
          lead: 'Mira trained as a printmaker before turning to photography, and still thinks of every session as a small edition: a few pictures, made carefully, that hold up on a wall.',
          image: sampleImage('ph-mira', 'Mira Field in her studio doorway, holding a camera low'),
          captionTitle: 'Mira Field',
          captionLink: NO_LINK,
          caption: 'In the studio doorway'
        }, {
          variant: { layout: 'media-start', width: 'full' },
          // An upright portrait on five columns, whole, at the window's edge, with who she is beside it in a title's size.
          overrides: { container: { base: { 'var:copyShare': 7 } }, lead: { base: { textStyle: tok('text.h2'), color: tok('color.text'), maxWidth: '24em' }, phone: { textStyle: tok('text.lead') } } }
        }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Slow sessions, honest pictures',
          body: [
            'Mira works with natural light and a single camera and lens, which keeps sessions calm and keeps the focus on the person in front of it.',
            'Outside commissions she photographs the estuary near her studio, a long-running personal project.'
          ].join('\n\n')
        }),
        // Her own project, the whole width of the page, between who she is and how she works.
        b.place('media.gallery', {
          eyebrow: '',
          heading: '',
          lead: '',
          images: [{ id: 'g-1', image: sampleImage('ph-estuary-pano', 'An estuary at dusk, channels of water shining in the mud'), caption: 'Low Water, a personal series on the estuary, 2025 to now.', action: 'none' }]
        }, { variant: { layout: 'sequence' }, overrides: { root: { base: { paddingBlockStart: '0px' } } } }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How a session works',
          lead: '',
          steps: [
            { id: 'step-1', title: 'A conversation', description: 'A call or a coffee to talk about what the pictures are for and where they will live.' },
            { id: 'step-2', title: 'The session', description: 'Unhurried, in natural light, with time to repeat anything that did not feel right.' },
            { id: 'step-3', title: 'The gallery', description: 'A private gallery within two weeks, then prints or files as agreed.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Enquire about a session with Mira Field Photography.' }, (b) => [
        // The room the session happens in, hung as Home hangs its picture, with the enquiry beside it.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Choose a session',
          headingLevel: 'h1',
          lead: 'A few details are enough. Mira replies within two working days.',
          directNote: 'Or write to her directly',
          directLabel: 'hello@mirafield.example',
          directLink: { type: 'email', target: 'hello@mirafield.example' },
          image: sampleImage('ph-window', 'An empty chair beside a tall studio window, a camera on a tripod turned towards it'),
          captionTitle: 'The studio',
          caption: 'By appointment, on the north coast',
          endpoint: '',
          accessKey: '',
          fields: [
            { id: 'f-service', label: 'Which session?', name: 'service', type: 'choice', required: true, options: choices('Portrait session, from £320\nCommercial day, from £780\nPlaces and landscape, by commission\nNot sure yet'), placeholder: '' },
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-message', label: 'Who or what needs photographing?', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'A few lines are enough. If a project from the Work page is close to what you want, name it.' },
            { id: 'f-when', label: 'Roughly where and when?', name: 'when', type: 'text', required: false, placeholder: '', hint: 'A town and a month, or a season.' }
          ],
          submitLabel: 'Send enquiry'
        }, { variant: { layout: 'picture' } })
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
            categories: { label: 'Subject', terms: { portrait: { label: 'Portrait' }, commercial: { label: 'Commercial' }, landscape: { label: 'Landscape' } } }
          },
          fields: projectFields('Status', ['Complete', 'Ongoing']),
          cardFields: ['place', 'year'],
          archivePreset: { layout: 'masonry', columns: 3, show: { categories: true } },
          browse: { search: false, filters: ['terms.categories'] },
          pageSize: 12
        },
        entryLayout: 'project',
        archiveLayout: 'work-index',
        inMenu: true,
        entries: [
          {
            title: 'Off Season',
            terms: { categories: ['portrait'] },
            publishedAt: '2026-03-14',
            draft: false,
            excerpt: 'Two old friends on a harbour wall, after the visitors have gone home.',
            featuredImage: sampleRef('ph-shore-2'),
            values: {
              place: 'Harbour wall, north coast',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'Harbour wall, north coast'], ['Type', 'Portrait, outdoors'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-shore-1', 'Mid-story, out of the wind.'],
                ['ph-shore-2', 'A minute later, against the wall.']
              ])
            },
            body: 'An illustrative portrait study in open shade: no lights, no posing, and one long conversation that the camera was allowed to overhear.'
          },
          {
            title: 'Salt and Flour',
            terms: { categories: ['portrait'] },
            publishedAt: '2026-04-18',
            draft: false,
            excerpt: 'A bakery at five in the morning, and the woman who runs it.',
            featuredImage: sampleRef('ph-salt-1'),
            values: {
              place: 'North coast',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'A bakery on the north coast'], ['Type', 'Portrait, working environment'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-salt-1', 'The baker at the shop window, before opening.'],
                ['ph-salt-2', 'Dough on the bench, shaped by hand.']
              ])
            },
            body: ['An illustrative portrait study: the owner of a bakery and the work she does before anyone arrives.', 'The pictures keep to the light from one east-facing window, as a real session would.'].join('\n\n')
          },
          {
            title: 'Chapter Two',
            terms: { categories: ['portrait'] },
            publishedAt: '2026-10-20',
            draft: false,
            excerpt: 'Two portraits of people who moved house late in life, in the rooms they chose.',
            featuredImage: sampleRef('ph-chapter-1'),
            values: {
              place: 'The sitters’ own homes',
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
            publishedAt: '2026-09-12',
            draft: false,
            excerpt: 'A sample product study: stoneware from one kiln, photographed as still life.',
            featuredImage: sampleRef('ph-ceramics-1'),
            values: {
              place: 'The potter’s studio',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'The potter’s studio'], ['Type', 'Commercial, product'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-ceramics-1', 'Bowls in oatmeal and charcoal glaze.'],
                ['ph-ceramics-2', 'A single vase against plaster, raking light.']
              ])
            },
            body: 'An illustrative product study: one window, a plaster board and a shot list agreed in advance, so the glazes look as they do in the hand rather than under studio lights.'
          },
          {
            title: 'Open Early',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-05-02',
            draft: false,
            excerpt: 'A neighbourhood coffee shop before the first customer.',
            featuredImage: sampleRef('ph-coffee-1'),
            values: {
              place: 'A coffee shop in town',
              year: '2026',
              status: statusValue('Complete'),
              facts: facts([['Place', 'A coffee shop in town'], ['Type', 'Commercial, interior and detail'], ['Year', '2026'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([
                ['ph-coffee-1', 'The counter, an hour before opening.'],
                ['ph-coffee-2', 'A pour-over, step three.']
              ])
            },
            body: 'An illustrative interior study of the kind a café uses on its menu, website and window: the hour before opening, pendant lights low, daylight doing the work.'
          },
          {
            title: 'Low Water',
            terms: { categories: ['landscape'] },
            publishedAt: '2026-06-20',
            draft: false,
            excerpt: 'A long-running personal series on an estuary at the turn of the tide.',
            featuredImage: sampleRef('ph-estuary-pano'),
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
            title: 'Cold Water',
            terms: { categories: ['portrait'] },
            publishedAt: '2025-11-22',
            draft: false,
            excerpt: 'Three friends who swim off the harbour steps every morning, whatever the month.',
            featuredImage: sampleRef('ph-swim'),
            values: {
              place: 'Harbour steps, north coast',
              year: '2025',
              status: statusValue('Complete'),
              facts: facts([['Place', 'Harbour steps, north coast'], ['Type', 'Portrait, outdoors'], ['Year', '2025'], ['Credits', 'Photography and editing: Mira Field']]),
              pictures: shots([['ph-swim', 'From the harbour wall, a few seconds after the joke.']])
            },
            body: 'An illustrative study made from the top of the wall, looking straight down. They had been in for ten minutes and nobody remembers who started it.'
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
                ['ph-roofs-1', 'Chimneys and clay tiles, early autumn haze.'],
                ['ph-roofs-2', 'An alley between brick houses.']
              ])
            },
            body: 'Two weeks of walking the same streets at different hours. The pictures look down on the roofs, then up from the alleys.'
          }
        ]
      }
    ]
  },
  SHELL
);
