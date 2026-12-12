/**
 * The Business kit: Home, About and Contact for a small interior design studio, with the shared header and footer. It
 * began as the Builder's original Business starter, page for page. The header and footer menus list the kit's pages.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} is an independent interior design studio creating calm, practical homes and small workplaces.';

/** How far the model rises into the opening, where both have their pictures, and the line of the page's own ground that parts the two pictures. */
const LIFT = 'clamp(14rem, 27vw, 27rem)';
const KEYLINE = `10px solid var(--so-color-background)`;

/** On a phone and a tablet the model keeps to the start of the page and climbs into the picture above it. */
const STACKED_MODEL = { aspectRatio: '4/3', width: '82%', alignSelf: 'start', marginBlockStart: 'calc(-1 * var(--hero-room) - var(--hero-after-picture, 0) * clamp(4.5rem, 18vw, 9rem))', marginInlineStart: 'calc(-1 * var(--hero-bleed))', marginInlineEnd: '0px' };

/** The price list set large, as a shop window would letter it: the name and the price in the display face. */
const PRICE_LEDGER = {
  name: { base: { textStyle: tok('text.h2'), customCss: 'font-size: calc(var(--so-text-h2-size) * 0.72)' }, phone: { textStyle: tok('text.h3'), customCss: 'font-size: var(--so-text-h3-size)' } },
  price: { base: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-h2-size) * 0.8)' }, phone: { textStyle: tok('text.h3'), customCss: 'font-size: var(--so-text-h3-size)' } }
};

/** The way out of a page: the surround's color from edge to edge, with nothing boxed in. */
const closing = (b: ContentBuilder, heading: string, lead: string, label: string) =>
  b.place('cta.banner', { eyebrow: '', heading, lead, primaryLabel: label, primaryLink: pageLink('contact'), secondaryLabel: '' }, {
    variant: { layout: 'start', tone: 'muted' },
    overrides: {
      root: { base: { background: tok('color.mat-soft') } },
      panel: { base: { background: 'transparent', border: '0px solid transparent', radius: '0px', paddingBlock: '0px', paddingInline: '0px' } },
      heading: { base: { textStyle: tok('text.display') } },
      lead: { base: { color: tok('color.text') } }
    }
  });

export const BUSINESS_KIT: SiteKit = siteKit(
  {
    id: 'business',
    name: 'Business',
    description:
      'For a small service business, written as an interior design studio: Home opens on a finished room, shows the card model it began as, then recent rooms and a price list, About tells how the studio works and introduces the team, and Contact gives the address, what to bring and an FAQ.',
    siteTypes: ['business'],
    tags: ['small business', 'services', 'interior design', 'architect', 'home renovation', 'decorator', 'consultancy', 'local business', 'agency', 'team'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // One room seen twice: finished, over two thirds of the page, and as the card model it began as, which the next
        // section lifts into the opening across the line between the words and the picture.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Try the room before we build it',
          lead: 'We design homes in Millbrook, and make every one in card first.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          image: sampleImage('green-kitchen')
        }, {
          overrides: {
            container: { base: { 'var:copyShare': 4 } },
            content: { base: { align: 'start', alignSelf: 'start', paddingBlockStart: tok('space.xl'), paddingBlockEnd: `calc(var(--hero-room) - var(--hero-pictured, 0) * var(--hero-before-picture, 0) * (var(--hero-room) - ${LIFT} - 1.25rem))` }, tablet: { paddingBlockStart: '0px', paddingBlockEnd: '0px' }, phone: { paddingBlockStart: '0px', paddingBlockEnd: '0px' } },
            heading: { base: { textStyle: tok('text.h1') } },
            actions: { base: { marginBlockStart: tok('space.xs') } },
            media: { base: { objectPosition: '88% 50%' }, tablet: { objectPosition: '50% 50%' }, phone: { objectPosition: '50% 50%' } }
          }
        }),
        b.place('hero.split', {
          eyebrow: '',
          heading: 'First, in card',
          headingLevel: 'h2',
          lead: 'A week in, your room stands on your own table at one twentieth of its size. Move the stools. Cut a wider window. Nothing has been ordered yet, so it costs a sheet of card.',
          image: sampleImage('model')
        }, {
          variant: { layout: 'media-start', tone: 'inverse' },
          overrides: {
            // The model keeps its own shape, lifted into the finished room above, and its words cross the band under it.
            root: { base: { paddingBlockEnd: tok('space.3xl') }, tablet: { paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockEnd: tok('space.xl') } },
            container: { base: { layout: 'stack', customCss: 'flex-direction: column-reverse' } },
            content: {
              base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: '0px', paddingInline: '0px', customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-2xl); align-items: baseline' },
              tablet: { paddingBlock: '0px', customCss: 'display: flex' },
              phone: { paddingBlock: '0px', customCss: 'display: flex' }
            },
            heading: { base: { textStyle: tok('text.h2') } },
            figure: { base: { width: 'calc(43% + var(--hero-bleed))', aspectRatio: '3/2', minHeight: '0px', alignSelf: 'start', marginBlockStart: `calc(-1 * var(--hero-after-picture, 0) * ${LIFT})`, marginInlineStart: 'calc(-1 * var(--hero-bleed))', marginInlineEnd: '0px', borderBlockStart: KEYLINE, borderInlineEnd: KEYLINE }, tablet: STACKED_MODEL, phone: STACKED_MODEL }
          }
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Then, at full size',
          lead: '',
          images: [
            { image: sampleImage('hero'), caption: 'Millbrook living room. The seating gathers by the window, so the daylight leads and the screen stays out of sight.', action: 'image' },
            { image: sampleImage('reading'), caption: 'Old Mill reading room. A deep chair and a low lamp make a corner of the fitted shelves.', action: 'image' }
          ]
        }, { anchor: 'work' }),
        // What can be bought, in the order a project takes it, each with its price.
        b.place('pricing.menu', {
          eyebrow: '',
          heading: 'One room, or the whole house',
          lead: 'Stop after any line. What you have paid for is yours to keep.',
          items: [
            { category: '', name: 'A first call', price: 'Free', description: 'Fifteen minutes on your rooms, your dates and a rough budget.', tags: '' },
            { category: '', name: 'A visit at home', price: '$350', description: 'Two hours. We measure, listen and leave you a written list of priorities.', tags: '' },
            { category: '', name: 'One room', price: 'From $1,900', description: 'Three weeks, for the model, the drawings, and every color and fabric chosen.', tags: '' },
            { category: '', name: 'The whole house', price: 'By quote', description: 'Six to ten weeks to draw every room, then we run the trades until the keys come back.', tags: '' }
          ],
          note: ''
        }, { variant: { tone: 'muted' }, overrides: PRICE_LEDGER }),
        closing(b, 'Bring a sketch. A napkin will do.', 'Tell us a little about the room. We reply within two working days to arrange the free call.', 'Tell us about it')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Meet the team behind {siteName}.' }, (b) => [
        // The Home's spread the other way round: the room the work is done in, then who does it.
        b.place('hero.split', {
          eyebrow: 'About the studio',
          heading: 'It began at one kitchen table',
          lead: 'Today we are three, in a bright workroom on Harbor Lane, still drawing every plan ourselves.',
          image: sampleImage('workroom')
        }, { variant: { layout: 'media-start' }, overrides: { figure: { base: { aspectRatio: '5/4' } } } }),
        // The house rules, on the deep ground of the green door.
        b.place('content.steps', {
          eyebrow: '',
          heading: 'What the table taught us',
          lead: 'It was four feet wide, and everyone had to fit round it. We still work that way.',
          steps: [
            { icon: 'ruler', title: 'Cut it out of card', description: 'A plan fools people. A model does not, so every room is cut out before anything is ordered.' },
            { icon: 'users', title: 'Seat the builder early', description: 'The person who will make it sees the model while the hard parts are still easy to move.' },
            { icon: 'heart', title: 'Keep one old thing', description: 'A chair, a lamp, a door. Something you already love goes in first, and the room is drawn round it.' }
          ],
          actionLabel: ''
        }, { variant: { tone: 'inverse', layout: 'split' } }),
        // The people at the table, at work, then who each of them is.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'A wet Tuesday at the table',
          headingLevel: 'h2',
          lead: '',
          image: sampleImage('team'),
          caption: 'Hannah looks in at the kitchen window. Marcus has the next strip of wall. Sofia has just cut something too short.'
        }, { variant: { frame: 'plain' }, overrides: { root: { base: { paddingBlockEnd: tok('space.xl') } }, heading: { base: { textStyle: tok('text.h2') } }, container: { base: { rowGap: tok('space.lg') } }, media: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '3/2' } } } }),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            people: [
              { portrait: null, name: 'Hannah Wells', role: 'Founder & lead designer', bio: 'Designs homes and small workplaces, and leads each first visit.' },
              { portrait: null, name: 'Marcus Lee', role: 'Project manager', bio: 'Keeps every schedule, budget and contractor on track.' },
              { portrait: null, name: 'Sofia Alvarez', role: 'Interior designer', bio: 'Specializes in materials, color and lighting.' }
            ]
          },
          { overrides: { root: { base: { paddingBlockStart: '0px' } } } }
        ),
        closing(b, 'There is a chair free', 'The first call takes fifteen minutes and costs nothing. A two-hour visit is a fixed $350.', 'Arrange a call')
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // Where to come, with the place itself in the frame, then every other way to reach it.
        b.place('hero.split', {
          eyebrow: 'Visit or call',
          heading: 'Look for the green door',
          lead: '12 Harbor Lane, Millbrook. Open Monday to Friday, 9am to 5pm. Bring your floor plan, or call first and we will have the samples out.',
          primaryLabel: 'Call +1 555 0134',
          primaryLink: { type: 'tel', target: '+15550134' },
          secondaryLabel: 'Email us',
          secondaryLink: { type: 'email', target: 'hello@example.com' },
          image: sampleImage('shopfront')
        }, { variant: { tone: 'muted' }, overrides: { figure: { base: { aspectRatio: '5/4' } } } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Before you come',
          lead: 'None of it needs to be tidy. If you have nothing yet, come anyway.',
          items: [
            { icon: 'ruler', label: 'A floor plan', value: 'A pencil sketch with rough measurements will do', link: NO_LINK },
            { icon: 'camera', label: 'Photographs', value: 'One from each corner of the room', link: NO_LINK },
            { icon: 'heart', label: 'What stays', value: 'A list of the pieces you want to keep', link: NO_LINK }
          ],
          actionLabel: ''
        }, { overrides: { root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } } }),
        b.place('faq.list', { heading: 'Asked at the first visit' }, { variant: { tone: 'muted' } })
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
