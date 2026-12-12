/**
 * The Studio kit: a portfolio site for a design practice, in the Night look. Home, Work, Process,
 * About and Contact, with the shared header and footer listing them.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { REVIEWS } from '../layouts';

export const STUDIO_KIT: SiteKit = siteKit(
  {
    id: 'studio',
    name: 'Studio',
    description:
      'A portfolio for a design or architecture practice: Home opens on one project across the whole page over a wall of others, then a Work page with two projects told in full and a gallery of the rest, a step-by-step Process page, About on how the practice works, and Contact with a consultation enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['portfolio', 'design studio', 'interior design', 'architect', 'architecture', 'photography', 'creative agency', 'project gallery', 'case studies', 'consultation'],
    siteDescription: '{siteName} is a design studio. See the work, how we go about it, and how to start a project.',
    // One dark room, lit: the look the photographs of finished work are shown in.
    variation: 'night',
    pages: [
      // The work opens the site: one project across the whole page, then the wall of others, before a word about method.
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Every room has its hour',
          lead: 'We design houses around the time of day you will use them. This one was drawn for winter suppers.',
          primaryLabel: 'See the work',
          primaryLink: pageLink('work'),
          secondaryLabel: '',
          image: sampleImage('dining-dusk'),
          caption: 'Harbor Lane, after dark. One low lamp lights the table and leaves the green walls in shadow.'
        }, { variant: { frame: 'plain' } }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Four more, by the hour',
          lead: '',
          images: [
            { image: sampleImage('staircase'), caption: 'Seven in the morning. The stair at Ashford, plastered as one curve.', action: 'image' },
            { image: sampleImage('kitchen'), caption: 'Noon. A worktop set where the daylight lands.', action: 'image' },
            { image: sampleImage('reading'), caption: 'Three o’clock. A low chair at the warm end of the shelves.', action: 'image' },
            { image: sampleImage('cobalt-chair'), caption: 'Six o’clock. One chair, placed by its shadow.', action: 'image' }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'In the studio',
          heading: 'Every room begins at this table',
          body: ['Walnut, oak and forest wool for a house in Millbrook: the plan, the timber and the cloth, settled side by side before anything is ordered.'],
          points: [],
          image: sampleImage('samples'),
          actionLabel: '',
          linkLabel: 'How we work',
          link: pageLink('process')
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Which hour is yours?',
          lead: 'Tell us about the room and when you use it. We reply within two working days.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        }, { variant: { layout: 'start' } })
      ]),
      kitPage({ key: 'work', title: 'Work', route: '/work/', description: 'Selected projects by {siteName}.' }, (b) => [
        // Two projects told in full, then four more rooms: no picture shows twice on the page.
        b.place('features.alternating', {
          eyebrow: '',
          heading: 'Selected work',
          headingLevel: 'h1',
          lead: '',
          items: [
            { image: sampleImage('green-kitchen'), eyebrow: 'Kitchen, Millbrook', title: 'Morning sun, one green island', text: 'The family eats breakfast standing up, so the old table went and a long island took its place. Its fluted front faces the window, where the early light draws every groove.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('hero'), side: 'start', eyebrow: 'Living room, Ashford', title: 'Arranged around the window', text: 'The sofa faces the light rather than the wall, and linen curtains soften the sun without shutting it out. Oak and wool keep the room warm once it has gone.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Four more rooms',
          lead: '',
          images: [
            { image: sampleImage('dining-dusk'), caption: 'Harbor Lane, after dark. One lamp, hung low, does all the work.', action: 'image' },
            { image: sampleImage('bedroom'), caption: 'Ashford, first light. Linen at the window and nothing on the walls.', action: 'image' },
            { image: sampleImage('staircase'), caption: 'Ashford, mid-morning. Solid plaster carries the light round the turn.', action: 'image' },
            { image: sampleImage('dining'), caption: 'Millbrook, Sunday lunch. The table stands where the garden comes in.', action: 'image' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Have a room with an hour of its own?', lead: 'Tell us where it is and when you use it. We reply within two working days.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' } })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} takes a project from the first conversation to handover.' }, (b) => [
        b.place('content.steps', { eyebrow: '', headingLevel: 'h1', actionLabel: 'Book a home visit', actionLink: pageLink('contact') }),
        b.place('content.steps-media', { eyebrow: '', heading: 'What you will review at each stage', lead: 'Three stages, each ending with something to hold, mark up or walk through.', steps: REVIEWS }, { variant: { tone: 'muted' } }),
        b.place('faq.list', { eyebrow: '' }),
        b.place('cta.banner', { eyebrow: '', heading: 'Start with two hours at your table', lead: 'The first visit is a fixed $350, with written notes to keep.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' } })
      ]),
      // The About layout, telling the studio's own story: who does what on a project.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind {siteName}.' }, (b) => [
        b.place('content.media', {
          eyebrow: '',
          heading: 'Who takes your project from sketch to site',
          headingLevel: 'h1',
          body: ['One designer leads each project from the first visit to the last delivery. You will never have to explain your house twice.'],
          points: [{ text: 'The same designer from first visit to handover' }, { text: 'A short update every Friday while the work is on' }, { text: 'Every supplier and price agreed in writing' }],
          image: sampleImage('studio'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Three people, three parts of the work',
          body: [
            '**Hannah Wells, lead designer.** Walks the house with you, draws the plans and answers for the whole.',
            '**Marcus Lee, project manager.** Runs the build: the dates, the trades and the Friday note.',
            '**Sofia Alvarez, interior designer.** Chooses and orders every material, lamp and piece of furniture.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Meet the designer who would lead your project', lead: 'Tell us about the room and when you use it. We reply within two working days.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' } })
      ]),
      // The Contact layout, opening on the visit every other page's button offers.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Start a project with {siteName}.' }, (b) => [
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Arrange a consultation',
          headingLevel: 'h1',
          lead: 'The first visit is two hours in your home for a fixed $350. Email or call, and we reply within two working days to find a date.',
          actionLabel: 'Email about a visit'
        }),
        b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, { variant: { tone: 'muted' } })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('contact'), ctaStyle: 'secondary' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', tagline: 'Interior design, space planning and furnishing for homes and small workplaces.', copyright: '© {year} {siteName}.' })]
  }
);
