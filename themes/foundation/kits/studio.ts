/**
 * The Studio kit: a portfolio site for a design practice, in the Night look. Home, Work, Process,
 * About and Contact, with the shared header and footer listing them.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { REVIEWS } from '../layouts';
import { OPEN_FACTS, OPEN_FORM } from '../layouts/parts';

/** An invitation with nothing round it, its button under its words: the Home alone has the lit panel. */
const OPEN_INVITATION = {
  root: { base: { paddingBlock: tok('space.3xl'), background: tok('color.background') } },
  panel: { base: { layout: 'stack', align: 'start', customCss: 'flex-wrap: nowrap', gap: tok('space.lg'), background: 'transparent', border: '0px solid transparent', radius: '0px', paddingBlock: '0px', paddingInline: '0px' } }
};

export const STUDIO_KIT: SiteKit = siteKit(
  {
    id: 'studio',
    name: 'Studio',
    description:
      'A portfolio for a design or architecture practice: Home opens on one project across the whole page over a wall of others, then a Work page that tells one house through a day, a step-by-step Process page, About on how the practice works, and Contact with a consultation enquiry form.',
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
          lead: 'We design houses around the time of day you will use them. This one, at Ashford, was drawn for winter suppers.',
          primaryLabel: 'Tour the house',
          primaryLink: pageLink('work'),
          secondaryLabel: '',
          image: sampleImage('dining-dusk'),
          caption: 'The dining room at Ashford, after dark. One low lamp, and the green walls left in shadow.'
        }, {
          variant: { frame: 'plain' },
          // Wide enough to show the lamp, the table and the chairs whole on the first screen.
          overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl') } }, container: { base: { rowGap: tok('space.lg') } }, media: { base: { aspectRatio: '5/2', objectPosition: '50% 62%' }, tablet: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } } }
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Other houses, other hours',
          lead: '',
          images: [
            { image: sampleImage('bedroom'), caption: 'Seven in the morning. The bed faces east, and the wall lamp leaves the table clear for a book.', action: 'image' },
            { image: sampleImage('kitchen'), caption: 'Noon. The worktop sits where the daylight lands, so nobody chops in their own shadow.', action: 'image' },
            { image: sampleImage('dining'), caption: 'Three o’clock. The long table stands by the tall window, so lunch can run on.', action: 'image' }
          ]
        }),
        b.place('tabs.showcase', {
          eyebrow: '',
          heading: 'Three things settled before anything is drawn',
          lead: '',
          tabIcons: false,
          tabs: [
            { label: 'Light', heading: 'Where the day comes in', copy: 'We sit in the empty room at the hour you will use it, and mark where the light falls and where it leaves. The plan starts from those marks.', actionLabel: 'How we read a room', actionLink: pageLink('process'), image: sampleImage('staircase') },
            { label: 'Touch', heading: 'What the hand finds first', copy: 'Walnut, oak and forest wool for a house in Millbrook, laid side by side on the table before anything is ordered.', actionLabel: 'How we test materials', actionLink: pageLink('process'), image: sampleImage('samples') },
            { label: 'Dark', heading: 'What is left at night', copy: 'Every room has an evening. We choose one lamp for it and let the corners go.', actionLabel: 'How we finish one', actionLink: pageLink('process'), image: sampleImage('practice') }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Which hour is yours?',
          lead: 'Tell us about the room and when you use it. We reply within two working days.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        }, { variant: { layout: 'start' } })
      ]),
      kitPage({ key: 'work', title: 'Work', route: '/work/', description: 'One house by {siteName}, from first light to after dark.' }, (b) => [
        // One house told through a day: the stair at seven, then a room at noon and the front door at dusk.
        b.place('media.carousel', {
          eyebrow: '',
          heading: 'Ashford, from first light',
          headingLevel: 'h1',
          lead: '',
          slides: [
            { image: sampleImage('staircase'), caption: 'Seven in the morning. The stair is plastered as one curve, so the light follows it up.' }
          ]
        }, { variant: { layout: 'one-column' }, overrides: { root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } }, container: { base: { gap: tok('space.xl') } }, heading: { base: { textStyle: tok('text.h1') } }, image: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } } } }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { image: sampleImage('midday'), eyebrow: 'Midday', title: 'A bench for the hard light', text: 'At noon the sun comes straight down and nobody wants to face it. So the seat runs along the wall beneath the window, and the bright patch is left on the floor.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('door'), side: 'start', eyebrow: 'Dusk', title: 'The hall light goes on first', text: 'It is on a timer, ten minutes before the family gets home. You see the step before you see the door.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { tone: 'muted' } }),
        // The day ends in the room that opened the site.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'After dark, one lamp',
          headingLevel: 'h2',
          lead: 'It hangs low enough to light the faces round the table, and nothing past the chairs. We left the walls in shadow on purpose.',
          image: sampleImage('dining-dusk'),
          caption: ''
        }, { variant: { frame: 'plain' }, overrides: { heading: { base: { textStyle: tok('text.h2') } }, container: { base: { rowGap: tok('space.xl') } }, media: { base: { aspectRatio: '2/1' }, phone: { aspectRatio: '4/3' } } } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Show us your room', lead: 'Tell us where it is and when you use it. We reply within two working days.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' }, overrides: OPEN_INVITATION })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} takes a project from the first conversation to handover.' }, (b) => [
        // The judgement somebody pays for: cloth and timber compared by hand. Then the four stages, each named by its time.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'We begin with the clock',
          lead: 'North light turns this green gray by four. So we choose nothing until we know when you will be in the room.',
          primaryLabel: 'Book a home visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          image: sampleImage('samples')
        }, { overrides: { heading: { base: { textStyle: tok('text.h1') } }, figure: { base: { aspectRatio: '5/4' } } } }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Four stages, each with its own hour',
          lead: 'Every stage has a fixed fee, agreed before it starts. The first call is free.',
          steps: [
            { icon: 'clock', title: 'The first fifteen minutes', description: 'On a short call you tell us which room matters most, and when you are usually in it. That hour becomes the brief.' },
            { icon: 'sun', title: 'At your hour', description: 'We visit at that time of day, measure everything, and mark on the floor where the light lands and where it gives out.' },
            { icon: 'palette', title: 'A week in your light', description: 'Plans come with timber, cloth and paint to leave in the room. You live with them, and we redraw whatever is wrong.' },
            { icon: 'lamp', title: 'After dark', description: 'Once the trades have gone we come back in the evening, set every lamp with you and list anything still to put right.' }
          ], actionLabel: '' }, { variant: { layout: 'split', tone: 'muted' } }),
        b.place('content.steps-media', { eyebrow: '', heading: 'Things to hold along the way', lead: 'One stage ends with a plan to mark up, the last with a walk through every room.', steps: [REVIEWS[0], { ...REVIEWS[2], image: sampleImage('dining-dusk') }] }),
        b.place('cta.banner', { eyebrow: '', heading: 'Start with two hours at your table', lead: 'The first visit is a fixed $350, and the notes are yours to keep.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' } })
      ]),
      // The About layout, telling the studio's own story: who does what on a project.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind {siteName}.' }, (b) => [
        // A statement on the lit ground, then the practice at its table.
        b.place('hero.centered', {
          eyebrow: '',
          heading: 'Three people. One house at a time.',
          lead: 'The designer who walks your rooms on the first day is the one who hands them back on the last.',
          note: ''
        }, { variant: { tone: 'brand', layout: 'start' }, overrides: { root: { base: { paddingBlock: '96px' }, phone: { paddingBlock: '56px' } } } }),
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'We draw in the evening',
          headingLevel: 'h2',
          lead: 'It is when most of our rooms are used, and when a plan shows what it has forgotten.',
          image: sampleImage('practice'),
          caption: 'The long table at Harbor Lane, with the cloth for a house in Millbrook.'
        }, { variant: { frame: 'plain' }, overrides: { heading: { base: { textStyle: tok('text.h2') } }, container: { base: { rowGap: tok('space.xl') } } } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Who does what',
          body: [
            '**Hannah Wells, lead designer.** Walks the house with you, draws the plans and answers for the whole.',
            '**Marcus Lee, project manager.** Runs the build: the dates, the trades and the Friday note.',
            '**Sofia Alvarez, interior designer.** Chooses and orders every material, lamp and piece of furniture.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Meet your designer', lead: 'Tell us about the room and when you use it. We reply within two working days.', primaryLabel: 'Start a project', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start', tone: 'muted' }, overrides: OPEN_INVITATION })
      ]),
      // The Contact layout, opening on the visit every other page's button offers.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Start a project with {siteName}.' }, (b) => [
        // The question the whole site asks, with both quick ways to answer it under the words and the form beside them.
        b.place('layout.split', {}, {
          slots: {
            primary: [
              b.text('question', 'h1', 'Which hour is yours?', { styles: { base: { textStyle: tok('text.h1') } } }),
              b.text('question-lead', 'p', 'Tell us about the room and when you use it most, or just ask.', { styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted') } } }),
              // The door, with nothing round it, which is simply not there on a site without its picture.
              b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: [{ image: sampleImage('door'), caption: '', action: 'none' }] }, {
                overrides: { root: { base: { paddingBlock: '0px', paddingInline: '0px', background: 'transparent' } }, grid: { base: { gridTemplate: 'minmax(0, 1fr)' } }, image: { base: { aspectRatio: '4/3' }, phone: { aspectRatio: '3/2' } } }
              }),
              b.place('block.facts', {
                heading: '',
                items: [
                  { label: 'Call the studio', value: '+1 555 0134', link: { type: 'tel', target: '+15550134' } },
                  { label: 'Write to us', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } }
                ]
              }, { variant: { layout: 'stacked' }, overrides: OPEN_FACTS })
            ],
            secondary: [
              b.place('block.signup', {
                eyebrow: '',
                heading: '',
                lead: '',
                fields: [
                  { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
                  { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
                  { label: 'When do you use the room most?', name: 'hour', type: 'choice', options: ['First light', 'Midday', 'Late afternoon', 'After dark'], required: false, placeholder: '' },
                  { label: 'About the room', name: 'message', type: 'textarea', required: true, placeholder: '' }
                ],
                submitLabel: 'Send message',
                endpoint: '',
                accessKey: ''
              }, { overrides: OPEN_FORM })
            ]
          },
          overrides: {
            container: { base: { 'var:primaryShare': 5, columnGap: tok('space.2xl') } },
            primary: { base: { gap: tok('space.lg') } }
          }
        }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Then we come to you',
          body: ['The first visit is two hours in your home, for a fixed $350. We come at the hour you named, measure and photograph every room, and put a drawing date in your diary before we leave. The notes are yours, whoever you hire.']
        }, { variant: { tone: 'muted' } })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('contact'), ctaStyle: 'secondary' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', tagline: 'Interior design, space planning and furnishing for homes and small workplaces.', copyright: '© {year} {siteName}.' })]
  }
);
