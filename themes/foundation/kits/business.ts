/**
 * An interior design studio. Each line in the price list opens the service it describes. The two smaller jobs
 * share their schedules, checklists and questions with the page layouts a customer can use for another service.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { ACROSS } from '../content-styles';
import { roomQuestions, roomTimetable, visitList, visitQuestions } from '../layouts/guides';
import { floorPlan } from '../patterns/floor-plan';

const DESCRIPTION = '{siteName} is an independent interior design studio creating calm, practical homes and small workplaces.';

/** The title sits just below the model, as wide as the model itself. */
const MODEL_FIRST = {
  // The card edge shows above and below the room, so it can't be taken for a real one. A phone holds the whole model, wall to wall, and the fingers in it.
  media: { base: { objectPosition: '50% 64%' }, tablet: { objectPosition: '50% 80%' }, phone: { objectPosition: '24% 50%' } },
  // One line as wide as the model above it; a longer one wraps at the same size.
  heading: { base: { textStyle: tok('text.display'), maxWidth: '100%', fontSize: 'clamp(2.5rem, 6.6vw, 5.5rem)', lineHeight: '1.02' }, phone: { fontSize: 'clamp(2.125rem, 10vw, 2.75rem)', lineHeight: '1.06' } },
  lead: { base: { maxWidth: '40em' } }
};

/** A picture with nothing round it, square at its corners as cut card is. */
const PLAIN_PICTURE = { width: 'fill', minHeight: '0px', aspectRatio: '5/4', objectFit: 'cover', radius: '0px' } as const;

/** A strip of the card turned over along the top, its other side the brand's, cut off at a slant at its far end. */
const FOLD = 'background-image: linear-gradient(to bottom right, var(--so-color-inverse) 50%, transparent 50%), linear-gradient(var(--so-color-inverse), var(--so-color-inverse)); background-repeat: no-repeat; background-size: 1.75rem 1.75rem, calc(100% - 1.75rem) 1.75rem; background-position: 100% 0, 0 0';

/** The way out of a page: the surround's color from edge to edge, with nothing boxed in. */
const closing = (b: ContentBuilder, heading: string, lead: string, label: string) =>
  b.place('cta.banner', { eyebrow: '', heading, lead, frame: 'band', primaryLabel: label, primaryLink: pageLink('contact'), secondaryLabel: '' }, {
    variant: { layout: 'start', tone: 'muted' },
    overrides: {
      panel: { base: { background: tok('color.mat-soft') } },
      heading: { base: { textStyle: tok('text.display') } },
      lead: { base: { color: tok('color.text') } }
    }
  });

/** Letter the shop sign across the whole window, even beyond the usual text column. */
const SHOPFRONT = {
  root: { base: { paddingBlockStart: tok('space.xl') }, phone: { paddingBlockStart: tok('space.lg') } },
  container: { base: { rowGap: tok('space.lg') } },
  content: { base: { maxWidth: '100%' } },
  heading: { base: { fontSize: 'min(10vw, 14rem)', lineHeight: '1' }, phone: { fontSize: '17vw', lineHeight: '0.95' } },
  media: { base: { aspectRatio: '5/2' }, tablet: { aspectRatio: '2/1' }, phone: { aspectRatio: '1/1' } }
};

/** The three in the picture, and what each is doing in it. */
const WHO = [
  { name: 'Hannah Wells', role: 'Founder & lead designer', does: 'looks in at the kitchen window.' },
  { name: 'Marcus Lee', role: 'Project manager', does: 'has the next strip of wall.' },
  { name: 'Sofia Alvarez', role: 'Interior designer', does: 'has just cut this one too short.' }
];

/** A line drawn on the worktop. */
const LINE = '3px solid var(--so-color-mat-soft)';

/** A line of lettering that is also the way to ring or write. */
const LETTERED = {
  base: { textStyle: tok('text.h1'), color: tok('color.on-inverse'), outlineColor: tok('color.on-inverse'), textDecorationLine: 'none', align: 'center', minHeight: '44px', customCss: 'display: inline-flex' },
  'base:hover': { textDecorationLine: 'underline' },
  phone: { fontSize: 'clamp(1.5rem, 8.4vw, 2.25rem)' }
} as const;

export const BUSINESS_KIT: SiteKit = siteKit(
  {
    id: 'business',
    name: 'Business',
    description:
      'An interior design studio, from a card model to the finished kitchen. Compare fees, prepare for a visit, slide between two layouts for a room and ask the team for a whole house quote.',
    siteTypes: ['business'],
    tags: ['small business', 'services', 'interior design', 'architect', 'home renovation', 'decorator', 'consultancy', 'local business', 'agency', 'team'],
    sampleSiteName: 'Millbrook Interiors',
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The model as wide as the window, standing on the worktop of the kitchen it became, and the words on the band under it.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Try the room before we build it',
          lead: 'We design homes in Millbrook. A week in, yours stands on your own table. Move a stool. Cut a wider window. It is still only card.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          pictureFormat: 'panorama',
          image: sampleImage('model')
        }, { variant: { layout: 'media-start', tone: 'inverse' }, overrides: MODEL_FIRST }),
        // One change, made in card: the corner in the way, and the same corner after the scissors, larger and clear of it.
        b.el('cut', 'section', { name: 'The corner', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
          b.el('cut-pair', 'div', { name: 'Before and after', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.2xl'), rowGap: tok('space.lg'), align: 'end', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, tablet: { columnGap: tok('space.lg') }, phone: { gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.sm'), rowGap: tok('space.md') } } }, [
            b.image('corner-before', sampleImage('corner-square'), { name: 'Before', styles: { base: PLAIN_PICTURE, phone: { aspectRatio: '1/1', objectPosition: '85% 50%' } } }),
            b.image('corner-after', sampleImage('corner-round'), { name: 'After', styles: { base: PLAIN_PICTURE, phone: { aspectRatio: '1/1', objectPosition: '80% 50%' } } }),
            b.text('before-words', 'p', 'This corner would have caught your hip every time you went to the sink.', { name: 'What was wrong', styles: { base: { textStyle: tok('text.lead'), maxWidth: '20em', alignSelf: 'start' }, phone: { fontSize: '1rem', lineHeight: '1.5' } } }),
            b.text('after-words', 'h2', 'So we cut it off', { name: 'What we did', styles: { base: { textStyle: tok('text.display'), alignSelf: 'start' }, phone: { textStyle: tok('text.h2') } } })
          ])
        ]),
        // And the curve, built: the finished kitchen across the window.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Then, at full size',
          headingLevel: 'h2',
          lead: 'The stonemason got the piece of card. The curve you walk past is the one you tried.',
          image: sampleImage('green-kitchen'),
          caption: ''
        }, { variant: { frame: 'edge' }, anchor: 'work', overrides: {
          // D1 Rhythm: on the same ground as the corner above, the two share one section space, the corner's.
          root: { base: { paddingBlockStart: '0px' } },
          heading: { base: { textStyle: tok('text.h1') } },
          media: { base: { objectPosition: '50% 60%' }, phone: { aspectRatio: '1/1', objectPosition: '70% 50%' } }
        } }),
        // What can be bought, in the order a project takes it, each with its price.
        b.place('pricing.menu', {
          eyebrow: '',
          heading: 'One room, or the whole house',
          lead: 'Stop after any line. What you have paid for is yours to keep.',
          items: [
            { category: '', name: 'A first call', price: 'Free', description: 'Fifteen minutes on your rooms, your dates and a rough budget.', tags: '', actionLabel: 'Request a call', actionLink: pageLink('contact') },
            { category: '', name: 'A visit at home', price: '$350', description: 'Two hours to look, listen and measure. Written priorities within a week.', tags: '', actionLabel: 'Plan your visit', actionLink: pageLink('first-visit') },
            { category: '', name: 'One room', price: 'From $1,900', description: 'Three weeks, for the model, the drawings, and every color and fabric chosen.', tags: '', actionLabel: 'See the two layouts', actionLink: pageLink('one-room') },
            { category: '', name: 'The whole house', price: 'By quote', description: 'Six to ten weeks to draw every room, then we run the trades until the keys come back.', tags: '', actionLabel: 'See what’s included', actionLink: pageLink('whole-house') }
          ],
          note: '',
          priceStyle: 'display'
        }, { variant: { tone: 'muted' } }),
        closing(b, 'Bring a sketch. A napkin will do.', 'Tell us a little about the room. We reply within two working days to arrange the free call.', 'Tell us about it')
      ]),
      kitPage({
        key: 'first-visit', title: 'First visit', route: '/first-visit/',
        description: 'How to prepare for a two-hour home consultation with {siteName}, what it costs and what you keep.'
      }, (b) => [
        b.place('media.guide', {
          eyebrow: 'First visit · $350',
          heading: 'What to put on the table',
          headingLevel: 'h1',
          lead: 'We have two hours in your home. Three things make a useful start.',
          image: sampleImage('bring'),
          controlsLabel: 'Things to bring to the first meeting',
          notes: [
            { x: 17, y: 56, title: 'A rough plan', description: 'Show us where you come in and the long way round to the sink. A napkin and a pencil will do.' },
            { x: 48, y: 46, title: 'A view from each corner', description: 'Four photographs on your phone are enough. They help us remember what’s just out of sight.' },
            { x: 81, y: 56, title: 'Something that stays', description: 'A favorite lamp gives us a place to start. We need an outlet, a table and a chair close enough to read by it.' }
          ]
        }, { overrides: {
          heading: { base: { textStyle: tok('text.display') } },
          frame: { base: { radius: '0px' } }
        } }),
        visitList(b),
        visitQuestions(b)
      ]),
      kitPage({
        key: 'one-room', title: 'One room', route: '/one-room/',
        description: 'Two layouts, a model and working drawings for one room. See the three-week design process and fees at {siteName}.'
      }, (b) => [
        b.place('media.compare', {
          eyebrow: 'One room · From $1,900',
          heading: 'Six seats and a clear way through',
          headingLevel: 'h1',
          lead: 'We make two plans for your room. Here all it took was a quarter turn of the table.',
          firstImage: sampleImage('table-long'),
          firstLabel: 'Along the wall',
          firstCaption: 'Pull out a chair and the door catches its back.',
          secondImage: sampleImage('table-turned'),
          secondLabel: 'Under the window',
          secondCaption: 'Now you can get to the sink while everyone is sitting down.',
          sliderLabel: 'Show more of the first layout',
          startPosition: 46,
          shape: 'landscape'
        }, { variant: { layout: 'split', tone: 'inverse' }, overrides: {
          heading: { base: { textStyle: tok('text.display') } },
          frame: { base: { radius: '0px' } }
        } }),
        roomTimetable(b),
        roomQuestions(b),
        closing(b, 'Which room comes first?', 'Start with a free fifteen-minute call. We’ll talk about the room and give you a fixed fee before we start.', 'Arrange a call')
      ]),
      kitPage({
        key: 'whole-house', title: 'Whole house', route: '/whole-house/',
        description: 'Plan the rooms together with {siteName}. How we design your home, arrange the work and agree a fee.'
      }, (b) => [
        ...floorPlan(b),
        b.place('content.steps-media', {
          eyebrow: 'A walk through the house',
          heading: 'One choice leads to another',
          lead: 'We trace a day in the life of your home, room by room.',
          numbered: true,
          steps: [
            { title: 'Breakfast at the counter', image: sampleImage('kitchen'), description: 'The first person up needs a light over the counter. From the hall we check how far it shines.' },
            { title: 'A chair in the hall', image: sampleImage('reading'), description: 'Moving the books out of the bedroom makes a quiet spot by the window. We try an armchair there, clear of the kitchen door.' },
            { title: 'The last room to wake up', image: sampleImage('bedroom'), description: 'Hang the bedroom door the other way. Even with the door ajar, the kitchen light can’t reach the pillow.' }
          ]
        }, { variant: { layout: 'media-first', tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Scope and fees',
          heading: 'From survey to keys',
          lead: 'Allow six to ten weeks for the design. We agree the building schedule with you and the trades once we have drawings to price.',
          startOpen: 'first',
          items: [
            { question: 'How do you set the fee?', answer: 'We visit, measure and agree a list of rooms and the work each one needs. Your quote separates the design fee from the cost of running the work on site.' },
            { question: 'What will we be able to try?', answer: 'Move walls and furniture in the card model first. Then we bring samples to try against your own things in daylight and after dark.' },
            { question: 'Who runs the work?', answer: 'Marcus books the trades, checks progress on site and takes you through the costs each week. You approve any change in price before we go ahead.' },
            { question: 'Can we stay in the house?', answer: 'Sometimes. We plan around the rooms you need each day and mark any dates you’ll need to be away before you commit to the work.' }
          ]
        }),
        closing(b, 'Tell us where you live', 'A neighborhood, the rooms you have in mind and when you hope to move back in are enough for a first call.', 'Talk to the team')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Meet the team behind {siteName}.' }, (b) => [
        // The three of them at work, as wide as the window, under the day it was: the page opens on people, not on a room.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'A wet Tuesday at the table',
          lead: '',
          image: sampleImage('team'),
          caption: ''
        }, { variant: { frame: 'edge' }, overrides: {
          root: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.lg') } },
          container: { base: { rowGap: tok('space.lg') } }
        } }),
        // Who is who, said as the picture shows them, and what came of it: a strip of wall cut short and pieced out with tape.
        b.el('too-short', 'section', { name: 'The wall cut too short', styles: { base: { paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [
          b.el('too-short-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.xl') }, phone: { gap: tok('space.lg') } } }, [
            b.el('who', 'p', { name: 'Who is who', styles: { base: { textStyle: tok('text.h2'), maxWidth: '33em', layout: 'block', fontWeight: '400', lineHeight: '1.4' }, phone: { fontSize: 'var(--so-text-h3-size)' } } }, WHO.flatMap((w, n) => [
              b.text(`who-${n + 1}`, 'span', w.name, { name: 'Name', styles: { base: { color: tok('color.brand'), fontWeight: '600', maxWidth: '100%', customCss: 'display: inline-block' } } }),
              b.text(`who-role-${n + 1}`, 'span', ` (${w.role})`, { name: 'Role', styles: { base: { textStyle: tok('text.body'), color: tok('color.muted') } } }),
              b.text(`who-does-${n + 1}`, 'span', ` ${w.does} `, { name: 'What they are doing' })
            ])),
            b.el('strip', 'div', { name: 'Strip of card, pieced out', styles: { base: { layout: 'row', gap: '0px', align: 'stretch', minHeight: '8rem' }, phone: { minHeight: '7.25rem' } } }, [
              b.el('strip-long', 'div', { name: 'The piece cut short', styles: { base: { layout: 'stack', justify: 'center', background: tok('color.mat-soft'), color: tok('color.text'), paddingInline: tok('space.lg'), paddingBlock: tok('space.md'), minWidth: '0px', flexGrow: 1 }, phone: { paddingInlineStart: tok('space.md'), paddingInlineEnd: tok('space.xl') } } }, [
                b.text('strip-words', 'p', 'So we cut another one.', { name: 'Words', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' }, tablet: { textStyle: tok('text.h2') }, phone: { fontSize: '1.75rem', lineHeight: '1.15', customCss: 'text-wrap: balance' } } })
              ]),
              b.el('tape', 'div', { name: 'Masking tape', styles: { base: { width: '5.5rem', height: '3rem', background: 'color-mix(in srgb, var(--so-color-accent) 32%, var(--so-color-surface))', flexShrink: 0, alignSelf: 'center', marginInlineStart: '-2.75rem', marginInlineEnd: '-2.75rem', rotate: -5 }, phone: { width: '3.25rem', height: '2.25rem', marginInlineStart: '-1.625rem', marginInlineEnd: '-1.625rem' } } }, []),
              b.el('strip-patch', 'div', { name: 'The piece added', styles: { base: { width: '23%', background: 'color-mix(in srgb, var(--so-color-mat-soft) 90%, var(--so-color-text))', marginInlineStart: tok('space.2xs'), marginBlockStart: tok('space.xs'), flexShrink: 0 } } }, [])
            ])
          ])
        ]),
        // What a model is for, shown: one kitchen, one table, and the quarter turn that lets people past it.
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Which way would you put the table?',
          lead: 'On a plan both looked fine. In card, only one of them let anybody in.',
          images: [
            { image: sampleImage('table-long'), caption: 'Along the wall. Six seats, and nobody gets past to the kitchen.', action: 'image' },
            { image: sampleImage('table-turned'), caption: 'A quarter turn. The same six seats, and a clear way through from the door.', action: 'image' }
          ]
        }, { variant: { tone: 'inverse' }, overrides: { heading: { base: { maxWidth: '14em' } }, grid: { base: { 'var:featuredShare': 6 } }, frame: { base: { background: 'transparent', border: '0px solid transparent', shadow: 'none', paddingBlock: '0px', paddingInline: '0px' } }, image: { base: { aspectRatio: '4/3' } }, caption: { base: { textStyle: tok('text.lead') } } } }),
        b.el('first-table', 'section', { name: 'How it began', styles: { base: { paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.2xl') } } }, [
          b.el('first-table-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg') } } }, [
            b.text('first-table-title', 'h2', 'Our first table was four feet wide', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), maxWidth: '12em' } } }),
            b.rich('first-table-text', [
              'Everyone had to fit round it. There are three of us now, in a workroom on Harbor Lane, and we still sit down together.',
              'The builder joins us early. A wall is easy to move while it is made of card.',
              'One old thing always stays. It might be a chair, a lamp or a door. It goes in first, and we draw the room round it.'
            ], { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '36em', fontSize: '1.5rem', lineHeight: '1.55' }, phone: { fontSize: '1.125rem', lineHeight: '1.6' } } })
          ])
        ]),
        // The same strip of card, whole this time, from one side of the page to the other.
        b.el('whole-strip', 'section', { name: 'Invitation', styles: { base: { background: tok('color.mat-soft'), color: tok('color.text'), paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } }, [
          b.el('whole-strip-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.md'), align: 'start' } } }, [
            b.text('try-title', 'h2', 'What would you try in card?', { name: 'Heading', styles: { base: { textStyle: tok('text.display') } } }),
            b.text('try-text', 'p', 'The first call takes fifteen minutes and is free. A two-hour visit costs a fixed $350.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', paddingBlockEnd: tok('space.sm') } } }),
            b.link('try-button', pageLink('contact'), 'Arrange a call', 'primary', { name: 'Button' })
          ])
        ])
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // The shop itself: its sign board across the page, lettered with the one thing to look for, and the door under it.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Look for the green door',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('green-door'),
          caption: ''
        }, { variant: { frame: 'edge', layout: 'centered', tone: 'inverse' }, overrides: SHOPFRONT }),
        // What is painted by a shop's door, in letters to read from across the road: how to ring, how to write, then where and when.
        b.el('door-lettering', 'section', { name: 'Ring, write or call in', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
          b.el('door-lines', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'minmax(37%, 1fr) auto', columnGap: tok('space.2xl'), rowGap: tok('space.md'), align: 'baseline' }, tablet: { layout: 'stack', gap: tok('space.xs') } } }, [
            b.link('door-phone', { type: 'tel', target: '+15550134' }, '+1 555 0134', 'link', { name: 'Phone', styles: LETTERED }),
            b.link('door-mail', { type: 'email', target: 'hello@example.com' }, 'hello@example.com', 'link', { name: 'Email', styles: LETTERED }),
            b.text('door-place', 'p', '12 Harbor Lane, Millbrook', { name: 'Address', styles: { base: { textStyle: tok('text.lead') }, tablet: { paddingBlockStart: tok('space.sm') } } }),
            b.text('door-hours', 'p', 'Monday to Friday, 9am to 5pm', { name: 'Hours', styles: { base: { textStyle: tok('text.lead') } } })
          ])
        ]),
        // The question and the place to answer it face the worktop. Its corner is already cut back from the pencil line.
        b.el('hip', 'div', { name: 'The corner and the first call', styles: {
          base: { layout: 'grid', gridTemplate: 'minmax(0, 11fr) minmax(0, 9fr)', align: 'start', paddingBlockEnd: tok('space.2xl') },
          phone: { layout: 'stack', align: 'stretch', gap: '0px', paddingBlockEnd: '0px' }
        } }, [
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Where do you catch your hip?',
            lead: 'Here it was the corner of the worktop. Tell us what gets in your way and we’ll email within two working days to arrange a free first call.',
            formName: 'first-call',
            fields: [
              { label: 'What would you change first?', name: 'message', type: 'textarea', required: true, placeholder: '' },
              { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Your email', name: 'email', type: 'email', required: true, placeholder: '' }
            ],
            privacyNotice: ['We use your details only to reply about this project. You can leave your home address out.'],
            submitLabel: 'Arrange a first call',
            successMessage: 'Thank you. We’ll email you to find a good time for the call.'
          }, {
            anchor: 'first-call',
            variant: { layout: 'wide' },
            overrides: {
              root: {
                base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: '0px', paddingInlineStart: 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))', paddingInlineEnd: tok('space.2xl') },
                tablet: { paddingInlineEnd: tok('space.lg') },
                phone: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl') }
              },
              container: { base: { rowGap: tok('space.xl') } },
              heading: { base: { textStyle: tok('text.display'), maxWidth: '7em' } },
              lead: { base: { color: tok('color.text'), maxWidth: '28em' } }
            }
          }),
          b.el('worktop', 'div', { name: 'Worktop from above', styles: { base: { layout: 'stack', gap: '0px' }, phone: { paddingInlineStart: '22%', order: -1 } } }, [
            b.el('drawn-corner', 'div', { name: 'The corner as it was drawn', styles: { base: { minHeight: '28rem', layout: 'stack', borderInlineStart: '3px dashed var(--so-color-mat-strong)', borderBlockEnd: '3px dashed var(--so-color-mat-strong)', flexGrow: 1 }, phone: { minHeight: '13rem' } } }, [
              b.el('cut-corner', 'div', { name: 'The corner as it was cut', styles: { base: { layout: 'row', justify: 'end', align: 'start', gap: 'min(var(--so-space-2xl), 4vw)', background: tok('color.mat-strong'), radiusEndStart: 'min(16rem, 50%)', paddingBlockStart: '4rem', paddingInlineEnd: tok('space.2xl'), flexGrow: 1 }, phone: { radiusEndStart: '8rem', paddingBlockStart: '2.25rem', paddingInlineEnd: 'min(1.25rem, 6vw)' } } }, [
                b.el('hob', 'div', { name: 'Hob', styles: { base: { width: 'min(9.5rem, 14vw)', aspectRatio: '1/1', radius: '0.75rem', border: LINE, customCss: 'background-image: radial-gradient(circle closest-side, transparent calc(60% - 1px), var(--so-color-mat-soft) 60% calc(60% + 3px), transparent calc(60% + 4px)); background-size: 50% 50%', flexShrink: 0 }, tablet: { hidden: true }, phone: { hidden: true } } }, []),
                b.el('sink', 'div', { name: 'Sink', styles: { base: { layout: 'stack', align: 'center', width: 'min(13rem, 18vw)', height: 'min(9.5rem, 14vw)', radius: '1.25rem', border: LINE, background: 'radial-gradient(circle at 50% 62%, var(--so-color-mat-soft) 0.4rem, transparent calc(0.4rem + 1px))', flexShrink: 0 }, tablet: { width: 'min(11rem, 28vw)' }, phone: { width: 'min(8.5rem, 50vw)', height: 'min(5.5rem, 27vw)', radius: '0.75rem' } } }, [
                  b.el('tap', 'div', { name: 'Tap', styles: { base: { width: '0.75rem', height: '3.75rem', radiusEndStart: '0.375rem', radiusEndEnd: '0.375rem', background: tok('color.mat-soft'), marginBlockStart: '-1.5rem' }, phone: { width: '0.5rem', height: '2.25rem', marginBlockStart: '-1rem' } } }, [])
                ])
              ])
            ]),
            // Three stools drawn up to it, half under the worktop.
            b.el('stools', 'div', { name: 'Stools', styles: { base: { layout: 'row', justify: 'end', gap: tok('space.xl'), paddingInlineEnd: tok('space.2xl') }, tablet: { gap: tok('space.md'), paddingInlineEnd: tok('space.md') }, phone: { gap: tok('space.sm'), paddingInlineEnd: 'min(1.25rem, 6vw)' } } }, [1, 2, 3].map((n) =>
              b.el(`stool-${n}`, 'div', { name: 'Stool', styles: { base: { width: '5.5rem', height: '3.25rem', radiusEndStart: '2.75rem', radiusEndEnd: '2.75rem', background: tok('color.mat-soft') }, tablet: { width: '4.5rem', height: '2.75rem' }, phone: { width: '3.25rem', height: '2rem' } } }, [])))
          ])
        ]),
        // The studio's table from above, with what to bring already on it, and each thing's line right under the thing.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Put it on the table',
          headingLevel: 'h2',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('bring'),
          caption: ''
        }, { variant: { frame: 'edge' }, overrides: {
          root: { base: { paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl') } },
          media: { base: { objectPosition: '50% 30%' } }
        } }),
        b.el('bring-words', 'section', { name: 'What to bring', styles: { base: { background: tok('color.mat-soft'), color: tok('color.text'), paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } }, [
          b.el('bring-inner', 'div', { name: 'Words', styles: { base: ACROSS } }, [
            b.text('bring-text', 'p', 'A rough plan on a napkin. A photo from each corner, dishes and all. Something old that has to stay. If you have none of those, come anyway.', { name: 'Text', styles: { base: { textStyle: tok('text.h1'), maxWidth: '24em', fontWeight: '400', lineHeight: '1.22' }, phone: { fontWeight: '400', fontSize: '1.75rem', lineHeight: '1.3' } } })
          ])
        ]),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Asked at the first visit',
          lead: 'If we’ve missed your question, send it with your message. We’ll cover it on the call.',
          startOpen: 'first',
          oneAtATime: true
        })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Get in touch', ctaLink: pageLink('contact'), ctaStyle: 'secondary' }, { overrides: { link: { phone: { textStyle: tok('text.h2'), paddingBlock: tok('space.xs') } } } })],
    // Every page ends on the card the models are cut from: its far edge folded back, and the corner off the fold.
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'The first thing we make you is easy to change.',
        copyright: '© {year} {siteName}. Interior design for homes and small workplaces in Millbrook.'
      }, { variant: { tone: 'light' }, overrides: {
        // Round 1, 1.6: the fold takes its own height above the footer's room, so the space under it matches the
        // space under the copyright line: space.2xl both, at every width.
        root: { base: { background: 'color-mix(in srgb, var(--so-color-text) 5%, var(--so-color-surface-alt))', paddingBlock: tok('space.2xl'), customCss: `${FOLD}; padding-block-start: calc(1.75rem + var(--so-space-2xl));` } },
        tagline: { base: { textStyle: tok('text.h3'), color: tok('color.text'), maxWidth: '16em', customCss: 'text-wrap: balance' } }
      } })
    ]
  }
);
