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
      'For a small service business, written as an interior design studio: Home leads with a split hero, services and a gallery of recent projects, About introduces the team, and Contact gives contact details and an FAQ.',
    siteTypes: ['business'],
    tags: ['small business', 'services', 'interior design', 'architect', 'home renovation', 'decorator', 'consultancy', 'local business', 'agency', 'team'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Interior design studio',
          heading: 'Calm, considered spaces for everyday life',
          lead: '{siteName} designs homes and small workplaces that feel good to live and work in, with clear plans, honest materials and no surprises.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'About the studio',
          secondaryLink: pageLink('about'),
          image: sampleImage('hero')
        }),
        // Sample names the author replaces with their own clients, so they are introduced as work, not as an endorsement.
        b.place('logos.strip', { heading: 'Cafés, clinics and homes we have designed for' }),
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'Everything your project needs, in one place',
          lead: 'Choose a single stage or let us guide the whole project from first sketch to final styling.',
          items: [
            { icon: 'compass', title: 'Planning & layout', description: 'Room-by-room plans that make the most of light, flow and storage before anything is built.', linkLabel: '', link: NO_LINK },
            { icon: 'palette', title: 'Materials & color', description: 'Finishes, colors and lighting chosen to work together and to last for years.', linkLabel: '', link: NO_LINK },
            { icon: 'hammer', title: 'Project delivery', description: 'We coordinate trusted trades and keep you informed until the final handover.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place(
          'content.media',
          {
            eyebrow: 'Our approach',
            heading: 'Good design starts with listening',
            body: [
              'Before we draw anything we spend time understanding how you live and work, what matters most and what you would happily leave behind.',
              'That conversation shapes **every decision** that follows, from the first sketch to the last cushion.'
            ],
            image: sampleImage('studio'),
            actionLabel: 'Meet the team',
            actionLink: pageLink('about'),
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place('stats.row', {}, { variant: { tone: 'inverse' } }),
        b.place('media.gallery', {
          eyebrow: 'Selected work',
          heading: 'Recent projects',
          images: [
            { image: sampleImage('kitchen'), caption: 'Kitchen, Millbrook', action: 'image' },
            { image: sampleImage('bedroom'), caption: 'Bedroom, Ashford', action: 'image' },
            { image: sampleImage('reading'), caption: 'Reading room, Old Mill', action: 'image' }
          ]
        }),
        b.place('testimonials.grid', {}, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          heading: 'Let’s make your space work better',
          lead: 'Tell us about your home or workplace and we will arrange a free first conversation.',
          primaryLabel: 'Get in touch',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Meet the team behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A small studio with a long view', lead: '{siteName} was founded to make good design straightforward, personal and affordable.' }),
        b.place('content.media', {
          eyebrow: 'Our story',
          heading: 'Fifteen years of homes, studios and cafés',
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
              { portrait: sampleImage('person-1'), name: 'Hannah Wells', role: 'Founder & lead designer', bio: 'Fifteen years designing homes and small workplaces.' },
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
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Book a call', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        // The site's description, which the tagline follows until the author gives it words of its own.
        tagline: DESCRIPTION,
        copyright: '© {year} {siteName}. All rights reserved.'
      })
    ]
  }
);
