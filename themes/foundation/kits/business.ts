/**
 * The Business kit: Home, About and Contact for a small interior design studio, with the shared header and footer. It
 * began as the Builder's original Business starter, page for page. The header and footer menus list the kit's pages.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';

const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} is an independent interior design studio creating calm, practical homes and small workplaces.';

export const BUSINESS_KIT: SiteKit = siteKit(
  {
    id: 'business',
    name: 'Business',
    description:
      'For a small service business, written as an interior design studio: Home leads with a framed picture, services, a wall of recent projects and how a project runs, About introduces the team, and Contact gives contact details and an FAQ.',
    siteTypes: ['business'],
    tags: ['small business', 'services', 'interior design', 'architect', 'home renovation', 'decorator', 'consultancy', 'local business', 'agency', 'team'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Interior design studio',
          heading: 'Calm rooms for busy lives',
          lead: 'We design homes and small workplaces in Millbrook, from the first floor plan to the furniture, fabrics and lighting.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See our work',
          secondaryLink: { ...pageLink('home'), anchor: 'work' },
          image: sampleImage('green-kitchen')
        }),
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'One room, or the whole house',
          lead: 'Choose a single stage, or let us guide the project from first sketch to final styling.',
          items: [
            { icon: 'compass', title: 'Planning and layout', description: 'Room-by-room plans that make the most of light, flow and storage before anything is built.', linkLabel: '', link: NO_LINK },
            { icon: 'palette', title: 'Materials and color', description: 'Finishes, colors and lighting chosen to work together and to last for years.', linkLabel: '', link: NO_LINK },
            { icon: 'hammer', title: 'Project delivery', description: 'We coordinate trusted trades and keep you informed until the final handover.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('media.gallery', {
          eyebrow: 'Selected work',
          heading: 'Rooms designed around daily life',
          images: [
            { image: sampleImage('hero'), caption: 'Millbrook living room. The seating faces the window, so the view leads and the screen stays out of sight.', action: 'image' },
            { image: sampleImage('bedroom'), caption: 'Ashford bedroom. A wall light keeps the oak bedside table clear.', action: 'image' },
            { image: sampleImage('reading'), caption: 'Old Mill reading room. A deep chair and a low lamp make a corner of the fitted shelves.', action: 'image' }
          ]
        }, { anchor: 'work' }),
        // What a project involves, rather than numbers or quotes a new site has no source for.
        b.place('content.steps', { eyebrow: 'How it works', heading: 'From a first call to a finished room', lead: '' }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('content.media', {
          eyebrow: 'Our approach',
          heading: 'Choosing materials together',
          body: [
            'A green that looks soft beside a window can turn almost black across the room. So we bring the timber, fabric and finishes to you, and look at them together in your own light.',
            'The designer who lays them out on your table is the one who sees the project through to handover.'
          ],
          points: [],
          image: sampleImage('samples'),
          actionLabel: '',
          linkLabel: 'Meet the team',
          link: pageLink('about')
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Tell us about your room',
          lead: 'Send us a little about the space and what you would like to change. We reply within two working days to arrange a free first call.',
          primaryLabel: 'Get in touch',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        }, { variant: { layout: 'start' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Meet the team behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small studio with a long view', lead: '{siteName} was founded to make good design straightforward, personal and affordable.' }),
        b.place('content.media', {
          eyebrow: 'Our story',
          heading: 'From one kitchen table to a small studio',
          body: [
            'We started as a two-person practice working on family homes. Today we are a team of three, still working from the same small studio on Harbor Lane.',
            'One designer leads each project from the first visit to the final handover, so you always know who to call.'
          ],
          // The story's own section: the approach's checklist is on Home already.
          points: [],
          image: sampleImage('dining'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }),
        b.place(
          'team.grid',
          {
            people: [
              { portrait: sampleImage('person-1'), name: 'Hannah Wells', role: 'Founder & lead designer', bio: 'Designs homes and small workplaces, and leads each first visit.' },
              { portrait: sampleImage('person-2'), name: 'Marcus Lee', role: 'Project manager', bio: 'Keeps every schedule, budget and contractor on track.' },
              { portrait: sampleImage('person-3'), name: 'Sofia Alvarez', role: 'Interior designer', bio: 'Specializes in materials, color and lighting.' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', { heading: 'Have a project in mind?', primaryLabel: 'Contact the studio', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Let’s talk', lead: 'Whether you are planning a single room or a whole building, we would love to hear about it.' }),
        b.place('contact.details', { heading: 'Get in touch', eyebrow: '' }),
        b.place('faq.list', {}, { variant: { tone: 'muted' } })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Get in touch', ctaLink: pageLink('contact'), ctaStyle: 'secondary' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Interior design for homes and small workplaces in Millbrook.',
        copyright: '© {year} {siteName}. All rights reserved.'
      })
    ]
  }
);
