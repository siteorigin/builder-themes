/**
 * The Studio kit follows the light through one house, shows how the practice
 * works and invites visitors to try a session at its table.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import type { InstanceNode, ResponsiveStyles, StyleProps } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { ACROSS } from '../content-styles';

/**
 * The light of each strip carried down into its column: the ground, and the ink that reads on it. Dawn is a shade under
 * the look's alternate ground and noon most of the way to white, so the two stay apart where a look's pale grounds are close.
 */
const HOURS: Record<string, [ground: string | ReturnType<typeof tok>, ink: string]> = {
  dawn: ['color-mix(in srgb, var(--so-color-surface-alt) 92%, var(--so-color-inverse))', 'color.text'],
  noon: ['color-mix(in srgb, var(--so-color-on-inverse) 30%, white)', 'color.inverse'],
  four: [tok('color.accent'), 'color.inverse'],
  dark: [tok('color.inverse'), 'color.on-inverse']
};
const hourStyles = (style: (hour: [string | ReturnType<typeof tok>, string]) => ResponsiveStyles) => ({ list: 'items', items: Object.fromEntries(Object.entries(HOURS).map(([id, hour]) => [id, style(hour)])) });

/** Four columns as wide as the picture's four strips, each on the light of its own hour; on a phone, four bands down the page. */
const UNDER_THE_STRIPS = {
  root: { base: { paddingBlock: '0px', paddingInline: '0px' } },
  container: { base: { maxWidth: '100%' } },
  grid: { base: { gridTemplate: 'repeat(4, minmax(0, 1fr))', gap: '0px' }, phone: { gridTemplate: 'minmax(0, 1fr)' } },
  card: {
    base: { borderBlockStart: '0px solid transparent', paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') },
    tablet: { paddingInline: tok('space.md'), paddingBlock: tok('space.lg') },
    phone: { columnGap: '0px', paddingInline: tok('container.gutter'), paddingBlock: tok('space.lg') }
  },
  // The strip of the picture over each column is its sign, so it needs no icon.
  cardIcon: { base: { hidden: true } },
  cardTitle: { base: { textStyle: tok('text.h2'), fontSize: 'clamp(1.5rem, 2.9vw, 3.25rem)' }, tablet: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.h2') } }
};

/** Who sits where at the round table, each beside their own things: ten o'clock, two o'clock and six. */
const PLACES: { id: string; name: string; brings: string; at: StyleProps }[] = [
  { id: 'hannah', name: 'Hannah Wells', brings: 'Brings the plan and a pencil. Walks the house with you, draws every room and answers for the whole.', at: { columnStart: '1', alignSelf: 'center', textAlign: 'end', customCss: 'grid-row: 1' } },
  { id: 'sofia', name: 'Sofia Alvarez', brings: 'Brings cloth, timber and one brass fitting. Chooses and orders every material, lamp and piece of furniture.', at: { columnStart: '3', alignSelf: 'center', customCss: 'grid-row: 1' } },
  { id: 'marcus', name: 'Marcus Lee', brings: 'Brings the diary and your keys. Runs the dates and the trades, and writes to you every Friday.', at: { columnStart: '2', textAlign: 'center', maxWidth: '30rem', customCss: 'grid-row: 2; justify-self: center' } }
];

/** Lamplight from the shade down to the floor: flat, and cut away at both sides so it widens from the lamp to the window. */
const SHADE = 'min(36rem, 88%)';
const PHONE_SHADE = 'min(17rem, 85%)';
const lamplight = (shade: string) => {
  const side = `calc((100% - ${shade}) / 2 + 1px) 100%`;
  return `background-image: linear-gradient(to bottom right, var(--so-color-inverse) 50%, transparent 50.2%), linear-gradient(to bottom left, var(--so-color-inverse) 50%, transparent 50.2%); background-size: ${side}; background-position: 0 0, 100% 0; background-repeat: no-repeat`;
};
/** Dark metal, catching a little light in the middle. */
const metal = (light: number) => `linear-gradient(90deg, color-mix(in srgb, var(--so-color-on-inverse) ${light / 2}%, var(--so-color-inverse)), color-mix(in srgb, var(--so-color-on-inverse) ${light}%, var(--so-color-inverse)) 45%, color-mix(in srgb, var(--so-color-on-inverse) ${light / 3}%, var(--so-color-inverse)))`;
/** The headline's lines, each longer than the one above it, as the light is. */
const UNDER_THE_LAMP = 'We set\nthe lamp when\nyou are sitting down';

/** The room in the form widens at both ends of the line. */
const widen = (margin: string) => ({ marginInlineStart: margin, marginInlineEnd: margin });
/** A phone number or an address in a line of its own, as tall as a thumb. */
const DIRECT_LINK = { base: { textStyle: tok('text.h2'), align: 'center', minHeight: '44px', customCss: 'display: inline-flex' } };

/** Both pictures of the corner cut alike, so the table, the chair and the lamp stand in the same place in each. */
const SAME_SPOT: ResponsiveStyles['base'] = { width: 'fill', aspectRatio: '6/5', objectFit: 'cover', objectPosition: '50% 72%', radius: '0px' };
const SAME_SPOT_NARROW: ResponsiveStyles['base'] = { aspectRatio: '4/7', objectPosition: '34% 50%' };

/** The last walk through the finished rooms: a thing to do, and the question it answers. */
const WALK = [
  ['Sit down.', 'Can you read without seeing the bulb?'],
  ['Open the cupboard.', 'Does its door stand in its own light?'],
  ['Go up to bed.', 'Can you find the first step?'],
  ['Come back down for water.', 'Did you need the big light?']
] as const;

/** On a phone the room stands beside its question, out to the edge of the screen and as tall as the words. */
const PHONE_ROOM: ResponsiveStyles['base'] = { width: 'calc(100% + var(--so-container-gutter))', maxWidth: 'calc(100% + var(--so-container-gutter))', height: '100%', minHeight: '15rem', aspectRatio: 'auto' };
/** What is asked before anything is drawn, each with a room that answers it and how much of the row it takes. */
const QUESTIONS: { id: string; name: string; asks: string; answer: string; room: string; roomFirst?: boolean; columns: string; shape: ResponsiveStyles }[] = [
  {
    id: 'waking', name: 'Waking', asks: 'What wakes you up?', room: 'bedroom', columns: 'minmax(0, 8fr) minmax(0, 4fr)',
    answer: 'If it is the sun, we turn the bed to the wall it reaches at seven. If it is the garbage truck, we move the room.',
    shape: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '30% 40%', radius: '0px' }, phone: { ...PHONE_ROOM, objectPosition: '62% 50%', marginInlineEnd: 'calc(0px - var(--so-container-gutter))' } }
  },
  {
    id: 'cooking', name: 'Cooking', asks: 'Do you ever chop in your own shadow?', room: 'kitchen', roomFirst: true, columns: 'minmax(0, 5fr) minmax(0, 7fr)',
    answer: 'Then the worktop goes where the daylight lands, and for the evening the lamp hangs in front of you, never behind.',
    shape: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', radius: '0px' }, phone: { ...PHONE_ROOM, marginInlineStart: 'calc(0px - var(--so-container-gutter))' } }
  },
  {
    id: 'ending', name: 'Last light', asks: 'Which light do you leave on?', room: 'lamp-on', columns: 'minmax(0, 9fr) minmax(0, 3fr)',
    answer: 'We choose that lamp first, and let the corners go.',
    shape: { base: { width: 'fill', aspectRatio: '3/4', objectFit: 'cover', radius: '0px' }, phone: { ...PHONE_ROOM, marginInlineEnd: 'calc(0px - var(--so-container-gutter))' } }
  }
];
/** The picture before the words, or after them. */
const put = (roomFirst: boolean | undefined, [words, room]: string[]) => (roomFirst ? [room, words] : [words, room]);

/**
 * The grounds of one day, morning to night, each mixed from the look's own two ends so the page darkens in every look,
 * with the ink that reads on it. `sinks` runs a ground down into the next one behind the picture, never behind words.
 */
const GROUND = {
  seven: 'color-mix(in srgb, var(--so-color-on-inverse) 45%, white)',
  noon: 'color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-accent))',
  // The night's own hue, lighter and stronger: the last blue in the sky, or the look's own version of it.
  dusk: 'oklch(from var(--so-color-inverse) calc(l + 0.11) calc(c * 1.35) h)',
  dark: 'var(--so-color-inverse)'
};
const sinking = (from: string, to: string, start: string) => `background-image: linear-gradient(to bottom, ${from} ${start}, ${to})`;
const NIGHTFALL: { id: string; name: string; title: string; text: string; picture: string; ground: StyleProps; ink: string; sinks?: string; reach: ResponsiveStyles }[] = [
  {
    id: 'seven', name: 'Seven in the morning', title: 'A day at Ashford', picture: 'staircase', ink: 'color.inverse',
    text: 'At seven the sun comes in over the garden. The stair is plastered as one curve, so the light follows it up.',
    ground: { background: GROUND.seven }, sinks: sinking(GROUND.seven, GROUND.noon, '40%'),
    reach: { base: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover', objectPosition: '50% 60%', radius: '0px' }, phone: { aspectRatio: '1/1' } }
  },
  {
    id: 'noon', name: 'Midday', title: 'A bench for the hard light', picture: 'midday', ink: 'color.inverse',
    text: 'At noon the sun comes straight down and nobody wants to face it. So the seat runs along the wall beneath the window, and the bright patch is left on the floor.',
    ground: { background: GROUND.noon }, sinks: sinking(GROUND.noon, GROUND.dusk, '40%'),
    reach: { base: { width: '72%', aspectRatio: '3/2', objectFit: 'cover', radius: '0px' }, phone: { width: '86%' } }
  },
  {
    id: 'dusk', name: 'Dusk', title: 'The hall light goes on first', picture: 'door', ink: 'color.on-inverse',
    text: 'It is on a timer, ten minutes before the family gets home. You see the step before you see the door.',
    ground: { background: tok('color.inverse'), customCss: `background-color: ${GROUND.dusk}` }, sinks: sinking(GROUND.dusk, GROUND.dark, '25%'),
    reach: { base: { width: '48%', aspectRatio: '1/1', objectFit: 'cover', objectPosition: '24% 50%', radius: '0px' }, phone: { width: '72%' } }
  },
  {
    id: 'dark', name: 'After dark', title: 'After dark, one lamp', picture: 'dining-dusk', ink: 'color.on-inverse',
    text: 'It hangs low enough to light the faces round the table, and nothing past the chairs. We left the walls in shadow on purpose.',
    ground: { background: tok('color.inverse') },
    reach: { base: { width: '32%', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '50% 50%', radius: '0px' }, phone: { width: '60%' } }
  }
];

const lit = (b: ContentBuilder, id: string) => {
  (b.nodes[id] as InstanceNode).itemOverrides = {
    card: hourStyles(([ground, ink]) => ({ base: { background: ground, color: tok(ink) } })),
    cardText: hourStyles(([, ink]) => ({ base: { color: tok(ink) } }))
  };
  return id;
};

// Seed the programme and its form together. Each remains independently editable in the site.
const EVENINGS = [
  {
    date: 'First Thursday', host: 'Hannah', title: 'Draw the route with Hannah',
    summary: 'Bring a floor plan, however rough. Draw the walk from your front door to the kitchen and see what gets in the way.'
  },
  {
    date: 'Second Thursday', host: 'Sofia', title: 'Test the light with Sofia',
    summary: 'Bring two scraps of fabric or two paint cards. We’ll try each one by the window and then under a lamp.'
  },
  {
    date: 'Third Thursday', host: 'Marcus', title: 'Put a job in order with Marcus',
    summary: 'Bring a list of jobs for one room. Put the trades on a calendar and work out when the room will be yours again.'
  }
];

export const STUDIO_KIT: SiteKit = siteKit(
  {
    id: 'studio',
    name: 'Studio',
    description:
      'A design portfolio that follows one house from first light to the last lamp. Compare the same corner by day and night, try a lighting study at home or book a seat at the studio table.',
    siteTypes: ['portfolio', 'business'],
    tags: ['portfolio', 'design studio', 'interior design', 'architecture', 'photography', 'project gallery', 'case studies', 'consultation', 'workshops', 'lighting'],
    sampleSiteName: 'Hollis & Wren',
    siteDescription: '{siteName} designs rooms around the hours you spend in them. Tour a house through the day or join an evening at the studio in Millbrook.',
    // The blue outside the window as the lamps come on: between the kit's day and its night.
    variation: 'dusk',
    pages: [
      // The hour opens the site: one corner at two hours, then three questions about the visitor's own day.
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // One corner of one room twice, from the same spot: breakfast and after dark, meeting in the middle of the window.
        b.el('opening', 'section', { name: 'Opening', styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.md') } } }, [
          b.el('opening-title', 'div', { name: 'Title', styles: { base: ACROSS } }, [
            b.text('title', 'h1', 'Every room has its hour', { name: 'Heading', styles: { base: { textStyle: tok('text.display') } } })
          ]),
          b.el('two-hours', 'div', { name: 'One corner, two hours', styles: { base: { layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', gap: '0px' }, phone: { gridTemplate: 'repeat(2, minmax(0, 1fr))' } } }, [
            b.image('at-breakfast', sampleImage('corner-morning'), { name: 'At breakfast', styles: { base: SAME_SPOT, phone: SAME_SPOT_NARROW } }),
            b.image('after-dark', sampleImage('corner-night'), { name: 'After dark', styles: { base: SAME_SPOT, phone: SAME_SPOT_NARROW } })
          ]),
          b.el('opening-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', columnGap: tok('space.2xl'), rowGap: tok('space.lg') }, phone: { layout: 'stack' } } }, [
            b.text('opening-caption', 'p', 'The same corner at Ashford, at breakfast and after supper. The table has not moved. The toast has become a glass of wine.', { name: 'Caption', styles: { base: { textStyle: tok('text.body'), color: tok('color.muted'), maxWidth: '30em' } } }),
            b.el('opening-way-on', 'div', { name: 'Way on', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.md') } } }, [
              b.text('opening-lead', 'p', 'We design houses around the time of day you will use them.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '30em' } } }),
              b.link('tour', pageLink('work'), 'Tour the house', 'primary', { name: 'Button' })
            ])
          ])
        ]),
        // What the studio asks first, as large as the opening, and beside each a room that answers it.
        b.el('asked-first', 'section', { name: 'Asked first', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
          b.el('asked-first-inner', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: 'clamp(3.5rem, 7vw, 7rem)', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.2xl') } } }, [
            ...QUESTIONS.map((q) => b.el(q.id, 'div', { name: q.name, styles: { base: { layout: 'grid', gridTemplate: q.columns, columnGap: tok('space.2xl'), align: 'end' }, tablet: { columnGap: tok('space.lg') }, phone: { gridTemplate: q.roomFirst ? 'minmax(0, 4fr) minmax(0, 6fr)' : 'minmax(0, 6fr) minmax(0, 4fr)', columnGap: tok('space.md'), align: 'center' } } }, [
              ...put(q.roomFirst, [
                b.el(`${q.id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px' }, phone: { gap: tok('space.sm') } } }, [
                  b.text(`${q.id}-question`, 'h2', q.asks, { name: 'Question', styles: { base: { textStyle: tok('text.display') }, phone: { textStyle: tok('text.h1'), fontSize: '1.75rem', lineHeight: '1.12' } } }),
                  b.text(`${q.id}-answer`, 'p', q.answer, { name: 'Answer', styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: '28em' } } })
                ]),
                b.image(`${q.id}-room`, sampleImage(q.room), { name: 'The room that answers it', styles: q.shape })
              ])
            ])),
            b.link('how-we-ask', pageLink('process'), 'How we read a room', 'text', { icon: 'arrow-right', iconPosition: 'end', name: 'To the process', styles: { base: { minHeight: '44px', customCss: 'align-self: flex-start' } } })
          ])
        ]),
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
        // One house through a day, and the page goes dark as it does: each ground sinks into the next behind a picture, and
        // the pictures draw in as the light's reach does, from the width of the window to the circle of one lamp.
        ...NIGHTFALL.map((hour) => b.el(hour.id, 'section', { name: hour.name, styles: { base: { layout: 'stack', align: 'center', gap: tok('space.2xl'), paddingBlockStart: tok('space.3xl'), color: tok(hour.ink), ...hour.ground }, phone: { gap: tok('space.xl'), paddingBlockStart: tok('space.2xl') } } }, [
          b.el(`${hour.id}-words`, 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', align: 'center', gap: tok('space.md'), textAlign: 'center' } } }, [
            b.text(`${hour.id}-title`, hour.id === 'seven' ? 'h1' : 'h2', hour.title, { name: 'Heading', styles: { base: { textStyle: tok(hour.id === 'seven' ? 'text.display' : 'text.h1'), color: tok(hour.ink), maxWidth: '16em' } } }),
            b.text(`${hour.id}-text`, 'p', hour.text, { name: 'Text', styles: { base: { textStyle: tok('text.lead'), color: tok(hour.ink), maxWidth: '34em' } } })
          ]),
          b.el(`${hour.id}-falls`, 'div', { name: 'Behind the picture', styles: { base: { layout: 'stack', align: 'center', gap: '0px', width: 'fill', ...(hour.sinks ? { customCss: hour.sinks } : {}) } } }, [
            b.image(`${hour.id}-picture`, sampleImage(hour.picture), { name: 'Picture', styles: hour.reach })
          ])
        ])),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Show us your room',
          lead: 'Tell us where it is and when you use it. We reply within two working days.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See how we chose the light',
          secondaryLink: pageLink('light-study'),
          frame: 'band'
        }, {
          variant: { tone: 'inverse' },
          overrides: {
            panel: { base: { paddingBlock: tok('space.3xl') } },
            heading: { base: { textStyle: tok('text.h2') } },
            action: { base: { background: tok('color.on-inverse'), color: tok('color.inverse') } }
          }
        })
      ]),
      // The two pictures from Home meet on a movable line. A separate reading lamp puts the test within reach at home.
      kitPage({ key: 'light-study', title: 'Light study', route: '/light-study/', description: 'See the breakfast corner at Ashford by day and at night, then test a reading lamp at home with {siteName}.' }, (b) => [
        b.place('media.compare', {
          eyebrow: 'Ashford, the breakfast corner',
          heading: 'Where the window leaves off',
          headingLevel: 'h1',
          lead: 'At eight in the morning the sun falls across the book. At eight in the evening the lamp picks up on the same page.',
          firstImage: sampleImage('corner-morning'),
          firstLabel: '8am',
          firstCaption: 'The light comes over your shoulder.',
          secondImage: sampleImage('corner-night'),
          secondLabel: '8pm',
          secondCaption: 'The globe brings it down to the table.',
          sliderLabel: 'Show more of the morning light',
          startPosition: 46
        }, {
          variant: { layout: 'split', tone: 'inverse' },
          overrides: {
            root: { base: { paddingBlock: tok('space.2xl') } },
            heading: { base: { textStyle: tok('text.display'), maxWidth: '10em' } },
            lead: { base: { maxWidth: '25em' } },
            frame: { base: { radius: '0px' } }
          }
        }),
        b.place('media.guide', {
          eyebrow: 'A lamp for reading',
          heading: 'Start at the arm of the chair',
          lead: 'A narrow stool was all that would fit here. We sat down with a book to find out how high the lamp should be.',
          image: sampleImage('lamp-on'),
          controlsLabel: 'Three things to check from the chair',
          notes: [
            { x: 29, y: 31, title: 'The bottom of the shade', description: 'Sit back. You should see the cloth glowing all round, with the bulb just out of sight.' },
            { x: 63, y: 39, title: 'The fold of the book', description: 'Hold a page open in your lap. If your hand casts a shadow across the type, move the stool a little closer.' },
            { x: 34, y: 49, title: 'The books under the lamp', description: 'The stack told us how much taller to make the stool. We took that measurement to the joiner.' }
          ]
        }, {
          overrides: { heading: { base: { textStyle: tok('text.h1') } }, frame: { base: { radius: '0px' } } }
        }),
        b.place('layout.split', {}, {
          variant: { tone: 'muted' },
          slots: {
            primary: [
              b.text('try-title', 'h2', 'Try it tonight', { name: 'Heading', styles: { base: { textStyle: tok('text.display') } } }),
              b.text('try-text', 'p', 'All you need is the lamp you have and something to read. If the light is still wrong, bring a photo to our next evening at the studio.', { name: 'Invitation', styles: { base: { textStyle: tok('text.lead'), maxWidth: '25em' } } }),
              b.link('try-link', pageLink('open-studio'), 'Choose an evening', 'primary', { name: 'Open studio', styles: { base: { alignSelf: 'start' } } })
            ],
            secondary: [b.place('block.checklist', {
              heading: 'From your chair',
              lead: '',
              completeLabel: 'Ready to read',
              items: [
                { task: 'Turn off the ceiling light', note: 'Give your eyes a moment to settle.' },
                { task: 'Look up from the page', note: 'Can you see the bulb from where you sit?' },
                { task: 'Read the last line on both pages', note: 'Notice where your hand’s shadow falls.' },
                { task: 'Reach for the switch', note: 'Can you do it without getting up?' }
              ]
            })]
          },
          overrides: { container: { base: { 'var:primaryShare': 5, align: 'center' } } }
        })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} takes a project from the first conversation to handover.' }, (b) => [
        // One room, one day: four strips of the same photograph from first light to after dark, edge to edge, and each
        // stage of the work standing under the hour it is named for.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'We begin with the clock',
          lead: 'North light turns a green wall gray by four. So we choose nothing until we know when you will be in the room.',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('hours'),
          caption: ''
        }, { variant: { frame: 'edge' }, overrides: {
          heading: { base: { textStyle: tok('text.h1') } },
          media: { base: { aspectRatio: '5/2' }, tablet: { aspectRatio: '2/1' }, phone: { aspectRatio: '2/1' } }
        } }),
        // The page title above introduces these four hours. Without a title of its own, the grid starts with H2 items.
        lit(b, b.place('features.grid', {
          eyebrow: '',
          heading: '',
          headingLevel: 'h1',
          lead: '',
          items: [
            { id: 'dawn', icon: 'phone', title: 'First light', description: 'The first call. Fifteen minutes, free. You say which room matters most and when you are usually in it.', linkLabel: '' },
            { id: 'noon', icon: 'ruler', title: 'Noon', description: 'The visit. Two hours, $350. We measure everything, and mark on the floor where the light lands and where it gives out.', linkLabel: '' },
            { id: 'four', icon: 'palette', title: 'Four o’clock', description: 'A week of samples. Timber, cloth and paint stay in the room with you. We redraw whatever looks wrong by then.', linkLabel: '' },
            { id: 'dark', icon: 'lamp', title: 'After dark', description: 'The last evening. Once the trades have gone we come back, set every lamp with you and list what is still to put right.', linkLabel: '' }
          ]
        }, { id: 'hours', variant: { layout: 'four-columns' }, overrides: UNDER_THE_STRIPS })),
        // What there is to hold: the plan, unrolled on the floor of the room it is of, in that room's own light.
        b.el('plan', 'section', { name: 'The plan', styles: { base: { layout: 'stack', gap: tok('space.xl'), paddingBlockStart: tok('space.3xl') }, phone: { gap: tok('space.lg'), paddingBlockStart: tok('space.2xl') } } }, [
          b.el('plan-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.md') } } }, [
            b.text('plan-title', 'h2', 'Yours to draw on', { name: 'Heading', styles: { base: { textStyle: tok('text.display') } } }),
            b.text('plan-text', 'p', 'We unroll the plan on the floor of the room itself, every wall, window and socket to scale, with two ways to arrange it. Take the blue pencil. The sofa in this one was better off in the sun, so we drew it again.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '38em' } } })
          ]),
          b.image('plan-picture', sampleImage('plan-floor'), { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover', radius: '0px' }, phone: { aspectRatio: '5/4', objectPosition: '45% 50%' } } })
        ]),
        // The last evening, as one passage: what to do in the dark, and in the lamp's colour what to ask when you have.
        b.el('last-walk', 'section', { name: 'The last walk', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.3xl'), background: tok('color.inverse'), color: tok('color.on-inverse') }, phone: { paddingBlock: tok('space.2xl') } } }, [
          b.el('last-walk-inner', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
            b.text('walk-title', 'h2', 'On the last evening, walk it with us in the dark', { name: 'Heading', styles: { base: { textStyle: tok('text.h3'), color: tok('color.on-inverse') } } }),
            b.el('walk-passage', 'p', { name: 'What to try', styles: { base: { textStyle: tok('text.h1'), layout: 'block', fontWeight: '400', lineHeight: '1.28' }, phone: { layout: 'block', fontWeight: '400', fontSize: '1.75rem', lineHeight: '1.32' } } }, WALK.flatMap(([act, ask], n) => [
              b.text(`walk-do-${n + 1}`, 'span', act, { name: 'Do', styles: { base: { color: tok('color.on-inverse') } } }),
              b.text(`walk-ask-${n + 1}`, 'span', ask, { name: 'Ask', styles: { base: { color: tok('color.accent') } } })
            ])),
            b.text('walk-text', 'p', 'We check every door, drawer and lamp together and write down what is left. The list is yours. Putting it right is ours.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), color: tok('color.on-inverse'), maxWidth: '34em' } } }),
            b.el('first-visit', 'div', { name: 'The first visit', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xl'), rowGap: tok('space.md'), paddingBlockStart: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.lg') } } }, [
              b.link('visit-button', pageLink('contact'), 'Arrange the first visit', 'light', { name: 'Button', styles: { base: { background: tok('color.on-inverse'), color: tok('color.inverse') } } }),
              b.text('visit-text', 'p', 'Two hours at home, $350. The notes are yours to keep.', { name: 'What it costs', styles: { base: { textStyle: tok('text.body'), color: tok('color.on-inverse') } } })
            ])
          ])
        ])
      ]),
      // The About layout, telling the studio's own story: who does what on a project.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind {siteName}.' }, (b) => [
        // After dark, one lamp: it hangs from the top of the page, the words widen with its light, and the light lands on the
        // table where the three of them sit. Whoever comes next is asked in from the dark beyond it.
        b.el('evening', 'section', { name: 'Under the lamp', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), overflow: 'hidden' } } }, [
          b.el('lamp', 'div', { name: 'Lamp', styles: { base: { layout: 'stack', gap: '0px', align: 'center' } } }, [
            b.el('cord', 'div', { name: 'Cord', styles: { base: { width: '3px', height: '2.5rem', background: tok('color.accent') }, phone: { height: '1.5rem' } } }, []),
            b.el('cap', 'div', { name: 'Cap', styles: { base: { width: '3.5rem', height: '1rem', radiusStartStart: '0.5rem', radiusStartEnd: '0.5rem', background: metal(20) }, phone: { width: '2rem', height: '0.625rem' } } }, []),
            b.el('shade', 'div', { name: 'Shade', styles: { base: { width: SHADE, height: 'min(5rem, 12vw)', background: metal(30), borderBlockEnd: '4px solid var(--so-color-on-inverse)', customCss: 'border-radius: 50% 50% 0 0 / 100% 100% 0 0' }, phone: { width: PHONE_SHADE, height: 'min(2.75rem, 14vw)', borderBlockEnd: '3px solid var(--so-color-on-inverse)' } } }, [])
          ]),
          b.el('light', 'div', { name: 'Light', styles: { base: { background: tok('color.accent'), customCss: lamplight(SHADE), color: tok('color.inverse'), width: 'fill', paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl') }, phone: { customCss: lamplight(PHONE_SHADE), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.lg') } } }, [
            b.text('title', 'h1', UNDER_THE_LAMP, { name: 'Title', styles: { base: { textStyle: tok('text.display'), whiteSpace: 'pre-line', textAlign: 'center', fontSize: 'clamp(2.5rem, 7vw, 6rem)', maxWidth: 'min(92%, max(36rem, 7.7em))', marginInline: 'auto' }, phone: { maxWidth: 'min(92%, 9.4em)', fontSize: 'min(8.6vw, 2.5rem)', lineHeight: '1.1' } } })
          ]),
          b.el('pool', 'div', { name: 'Where it lands', styles: { base: { background: tok('color.accent'), color: tok('color.inverse'), width: 'fill', marginBlockStart: '-1px', paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section'), customCss: 'border-radius: 0 0 50% 50% / 0 0 18rem 18rem' }, tablet: { paddingBlockEnd: '11rem', customCss: 'border-radius: 0 0 50% 50% / 0 0 9rem 9rem' }, phone: { paddingBlockEnd: '6rem', customCss: 'border-radius: 0 0 50% 50% / 0 0 5rem 5rem' } } }, [
            b.el('places', 'div', { name: 'Around the table', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)', columnGap: tok('space.xl'), rowGap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, tablet: { gridTemplate: 'repeat(3, minmax(0, 1fr))' }, phone: { layout: 'stack', gap: tok('space.xl') } } }, [
              b.image('round-table', sampleImage('round-table'), { name: 'The table from above', styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', radius: '50%', columnStart: '2', customCss: 'grid-row: 1' }, tablet: { columnSpan: 'full', maxWidth: '34rem', customCss: 'grid-row: 1; justify-self: center' }, phone: { customCss: 'grid-row: auto' } } }),
              ...PLACES.map((p) => b.el(p.id, 'div', { name: p.name, styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0px', ...p.at }, tablet: { columnStart: 'auto', alignSelf: 'start', textAlign: 'center', customCss: 'grid-row: 2; justify-self: auto' }, phone: { alignSelf: 'center', textAlign: 'center', maxWidth: '20rem' } } }, [
                b.text(`${p.id}-name`, 'h2', p.name, { name: 'Name', styles: { base: { textStyle: tok('text.h2'), fontSize: '1.75rem', lineHeight: '1.2' }, tablet: { textStyle: tok('text.h3') } } }),
                b.text(`${p.id}-brings`, 'p', p.brings, { name: 'What they do', styles: { base: { textStyle: tok('text.lead'), fontSize: '1.1875rem', lineHeight: '1.5' }, tablet: { fontSize: '1.0625rem', lineHeight: '1.5' } } })
              ]))
            ])
          ]),
          b.el('fourth', 'div', { name: 'Invitation', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg'), align: 'center', paddingBlock: tok('space.section'), textAlign: 'center' } } }, [
            b.text('fourth-title', 'h2', 'Bring a fourth chair', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), color: tok('color.on-inverse') } } }),
            b.text('fourth-text', 'p', 'We take one house at a time, and whoever walks your rooms on the first day hands them back on the last. Tell us when you use yours. We reply within two working days.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), color: tok('color.on-inverse'), maxWidth: '36em' } } }),
            b.link('fourth-button', pageLink('contact'), 'Start a project', 'light', { name: 'Button', styles: { base: { background: tok('color.on-inverse'), color: tok('color.inverse') } } }),
            b.link('take-a-seat', pageLink('open-studio'), 'Join us for an evening', 'link', { name: 'Open studio', styles: { base: { color: tok('color.on-inverse'), minHeight: '44px', align: 'center' } } })
          ])
        ])
      ]),
      kitPage({ key: 'open-studio', title: 'Open studio', route: '/open-studio/', description: 'Join a free Thursday evening at {siteName} in Millbrook. Bring a plan, a paint sample or a list of jobs for one room.' }, (b) => [
        // The fourth chair from About. Let the round table keep its edge.
        b.place('hero.split', {
          eyebrow: 'Open studio',
          heading: 'A seat at our table',
          lead: 'Three Thursdays a month we put the day’s work away at six. Come in for an hour with one question about your room. The evenings are free.',
          image: sampleImage('round-table'),
          pictureFormat: 'natural',
          primaryLabel: 'Find an evening',
          primaryLink: { type: 'anchor', target: 'evenings' }
        }, {
          variant: { tone: 'inverse' },
          overrides: {
            container: { base: { 'var:copyShare': 6 } },
            media: { base: { radius: '50%' } }
          }
        }),
        b.place('content.events', {
          eyebrow: 'Every month',
          heading: 'Take your pick',
          lead: 'We meet at 12 Harbor Lane in Millbrook. Each evening stands on its own.',
          events: EVENINGS.map(({ date, title, summary }) => ({ date, title, summary, time: '6pm to 7pm' }))
        }, { anchor: 'evenings', variant: { layout: 'compact' } }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Which Thursday suits you?',
          lead: 'Pick a session and tell us which month you have in mind. We’ll email you the date and let you know if there’s a seat.',
          fields: [
            { name: 'session', type: 'select', label: 'Evening', required: true, options: EVENINGS.map(({ date, host }) => `${date} · ${host}`) },
            { name: 'month', type: 'text', label: 'Preferred month', required: true, placeholder: 'April, or next available' },
            { name: 'name', type: 'text', label: 'Your name', required: true },
            { name: 'email', type: 'email', label: 'Your email', required: true },
            { name: 'message', type: 'textarea', label: 'Your question about the room', required: false, hint: 'You can leave this until the evening.' }
          ],
          formName: 'studio-evenings',
          fieldStyle: 'underline',
          submitLabel: 'Request a seat',
          privacyNotice: ['We use your name and email to arrange your place. Your question goes to the person leading the evening.'],
          successMessage: 'Thank you. We’ll email you about your place before the session.'
        }, { anchor: 'request', variant: { tone: 'muted' } }),
        b.place('content.pages', {
          eyebrow: '',
          heading: 'Before you come',
          items: [
            { pageLink: pageLink('work'), title: 'Walk through Ashford', description: 'Look at the same house at four hours of the day. Which room would you use at each hour?' },
            { pageLink: pageLink('light-study'), title: 'Try the lamp test', description: 'Start with a chair, a book and a light you can move. Bring a picture of the spot where you read.' }
          ]
        }, { variant: { layout: 'directory' } }),
        b.place('contact.visit', {
          eyebrow: 'On the night',
          heading: 'Look for the four windows',
          lead: 'Our study of the window seat hangs in the shopfront. Come in when the lamp goes on.',
          address: '12 Harbor Lane\nMillbrook',
          access: 'Call ahead if you need help getting here or would like to ask about access.',
          hoursHeading: 'Thursday evenings',
          hours: [
            { day: 'Doors open', time: '5:45pm', note: 'Come a few minutes early to spread your work out.' },
            { day: 'At the table', time: '6pm to 7pm', note: 'First, second and third Thursdays of each month.' }
          ],
          actionLabel: 'Call +1 555 0134',
          actionLink: { type: 'tel', target: '+15550134' }
        }, {
          variant: { tone: 'inverse' },
          slots: { location: [b.image('window-study', sampleImage('four-lights'), { name: 'Print in the studio window', styles: { base: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover' } } })] }
        })
      ]),
      // The Contact layout, opening on the visit every other page's button offers.
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Start a project with {siteName}.' }, (b) => [
        // One room at its four hours is the first question: each window is an answer, and choosing one leaves it lit.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Which hour is yours?',
          headingLevel: 'h1',
          lead: '',
          fields: [
            {
              label: 'Choose the light you live in. We’ll come to your home at that hour.',
              name: 'hour', type: 'choice', required: false, placeholder: '',
              options: ['First light', 'Midday', 'Late afternoon', 'After dark'],
              choiceImage: sampleImage('four-lights'),
              hint: 'Our first visit lasts two hours and costs a fixed $350.'
            },
            { label: 'What should we notice in your room?', name: 'message', type: 'textarea', required: true, placeholder: 'The table catches the sun, but our chairs are in shadow…' },
            { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Your email', name: 'email', type: 'email', required: true, placeholder: '' }
          ],
          formName: 'studio-visit',
          fieldStyle: 'underline',
          submitLabel: 'Request a visit',
          privacyNotice: ['We use your details to discuss the room and arrange a visit with you.'],
          successMessage: 'Thank you. We’ll email within two working days to agree on a time.'
        }, {
          variant: { layout: 'centered' },
          overrides: {
            root: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') }, phone: { paddingBlockStart: tok('space.lg') } },
            container: { base: { rowGap: tok('space.md') } },
            heading: { base: { textStyle: tok('text.display'), color: tok('color.brand') } },
            // Let the room extend beyond the writing measure, right to the edges on a phone.
            pictureGroup: {
              base: widen('max(calc((100% - 100vw) / 2 + var(--so-container-gutter)), calc(0px - var(--so-space-3xl) * 2))'),
              tablet: widen('0px'),
              phone: widen('calc(0px - var(--so-container-gutter))')
            }
          }
        }),
        b.el('visit', 'section', { name: 'Talk to the studio', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.3xl') } } }, [
          b.el('visit-details', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: tok('space.sm'), maxWidth: tok('container.reading'), marginInline: 'auto' } } }, [
            b.text('talk', 'p', 'Prefer to talk it through with Hannah, Sofia or Marcus?', { name: 'Words', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } } }),
            b.el('direct', 'div', { name: 'Phone and email', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xl') } } }, [
              b.link('call', { type: 'tel', target: '+15550134' }, '+1 555 0134', 'link', { name: 'Phone', styles: DIRECT_LINK }),
              b.link('write', { type: 'email', target: 'hello@example.com' }, 'hello@example.com', 'link', { name: 'Email', styles: DIRECT_LINK })
            ])
          ])
        ])
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('contact'), ctaStyle: 'secondary' }, { overrides: { link: { phone: { textStyle: tok('text.h2'), paddingBlock: tok('space.xs') } } } })],
    // The last thing on every page is a lamp left on low in one corner, and the one question to answer by phone.
    footer: (b) => [b.place('shell.footer', {
      siteName: '{siteName}',
      tagline: 'Tell us when you are usually home. We will come then.',
      copyright: '© {year} {siteName}. Interior design for homes and small workplaces.'
    }, { overrides: {
      root: { base: { paddingBlock: tok('space.3xl'), customCss: 'background-image: radial-gradient(ellipse 46rem 24rem at 12% 112%, color-mix(in srgb, var(--so-color-accent) 46%, transparent), transparent)' }, phone: { customCss: 'background-image: radial-gradient(ellipse 26rem 18rem at 12% 106%, color-mix(in srgb, var(--so-color-accent) 46%, transparent), transparent)' } },
      brand: { base: { textStyle: tok('text.h3') } },
      tagline: { base: { textStyle: tok('text.h1'), color: tok('color.on-inverse'), maxWidth: '11em', customCss: 'text-wrap: balance' } },
      columns: { base: { rowGap: tok('space.2xl') } }
    } })]
  }
);
