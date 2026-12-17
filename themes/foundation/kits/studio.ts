/**
 * The Studio kit follows the light through one house, shows how the practice
 * works and invites visitors to try a session at its table.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import type { GraphNode, InstanceNode, ResponsiveStyles, StyleProps } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { DAYLIGHT, PHOTO, PROJECT_FIELDS, invitation } from '../collections/rooms';
import { ACROSS } from '../content-styles';
import { ASHFORD, PROJECTS } from './studio-projects';
import { contactLines } from './contact-lines';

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
const DIRECT_LINK = { base: { textStyle: tok('text.h2') } };

/** A title over one picture as wide as the page stands in the middle of it. Over a grid or a list it starts where they do. */
const OVER_A_PICTURE = { align: 'center', textAlign: 'center' } as const;

/** Home's two columns, and the line between them that words and pictures share. */
const LINE = 'minmax(0, 5fr) minmax(0, 7fr)';
const CAPTION = { textStyle: tok('text.body'), maxWidth: '26em', customCss: 'text-wrap: pretty' } as const;
/** A link's tap area is taller than its words. Where it ends a block, the empty part under them is not counted. */
const UNDER_LINK = 'justify-self: start; align-self: start; margin-block-end: -0.8125rem';
/** On a tablet the narrower caption takes three lines, so both hold three and the pictures above them end level. */
const CAPTION_TABLET = { customCss: 'text-wrap: pretty; min-height: 3lh' } as const;
/** What the footer's own space leaves of a section's, so the last block stands as far from it as from the one before. */
const BEFORE_FOOTER = 'calc(var(--so-space-section) - var(--so-space-3xl))';
const BEFORE_FOOTER_SMALL = 'calc(var(--so-space-section) - var(--so-space-2xl))';

/** Three rooms on the Lighting page, each with the one choice that matters most in it. */
const LIT_ROOMS = [
  { id: 'counter', image: 'ferry-kitchen', at: '88% 50%', title: 'Kitchen', text: 'We put the light in front of you, on the wall above the counter. With only a ceiling light you work in your own shadow.' },
  { id: 'chair', image: 'landing-chair', at: '82% 50%', title: 'Reading chair', text: 'We sit in the chair to set the height of the lamp. The light should reach the page, with the bulb out of sight.' },
  { id: 'stairs', image: 'stairs-night', at: '50% 50%', title: 'Stairs', text: 'Small lights beside the steps stay on all night, so you can come down for water without turning on the main light.' }
];

/** What a lighting plan includes, in the order the client gets it. */
const LIGHTING_PLAN = [
  ['A drawing of every room', 'It marks each lamp, socket and switch, and what each switch turns on.'],
  ['A shopping list', 'Every lamp and bulb to buy, with the price of each.'],
  ['A meeting with your electrician', 'We go through the drawing together before the walls are closed.'],
  ['An evening to set it up', 'When everything is fitted, we come back after dark to set the dimmers.']
] as const;

/** The four stages of a project on the Process page, one under each strip of the picture: what happens, how long it takes. */
const STAGES = [
  { id: 'visit', hour: 'dawn', title: 'First visit', time: '2 hours, $350', text: 'We measure the rooms and ask how you use them. Then we send you a fixed fee for the design.' },
  { id: 'design', hour: 'noon', title: 'Design', time: '4 to 6 weeks', text: 'We draw the rooms, choose the materials and plan the lighting. You approve it all before we order.' },
  { id: 'building', hour: 'four', title: 'Building work', time: '8 to 18 weeks', text: 'We order everything and visit every week. You get an update from us each Friday.' },
  { id: 'handover', hour: 'dark', title: 'Handover', time: '1 day', text: 'We place the furniture, set the lights with you after dark and list anything left to fix.' }
];
const QUESTIONS = [
  ['What does the design fee cover?', 'The drawings, the lighting plan, the samples and a list of everything to buy, with prices. We agree the fee with you before we start.'],
  ['Who does the building work?', 'Your contractor, or one we have worked with before. You pay them directly, and we check the work at each visit.'],
  ['Can we stay at home during the work?', 'Usually, if we do one room at a time. We tell you in advance which days you will be without water or a kitchen.'],
  ['Do you take on single rooms?', 'Yes. A single room goes through the same four stages and usually takes about three months.']
] as const;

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
      'A design portfolio with a page for each project, told room by room in large photographs. Compare a room by day and in the evening, see what a lighting plan includes or book a seat at the studio table.',
    siteTypes: ['portfolio', 'business'],
    tags: ['portfolio', 'design studio', 'interior design', 'architecture', 'photography', 'project gallery', 'case studies', 'consultation', 'workshops', 'lighting'],
    sampleSiteName: 'Hollis & Wren',
    siteDescription: '{siteName} designs rooms around the hours you spend in them. See the homes and workplaces, or join an evening at the studio in Millbrook.',
    // The blue outside the window as the lamps come on: between the kit's day and its night.
    variation: 'dusk',
    pages: [
      // The site after dark: a front door left open, then one corner at two hours, the house it leads to, and the last
      // lamp. One line runs down the page, five twelfths in. Blocks stand one section apart, the
      // hero's words from its edge and the last block from the footer included; groups inside a block stand 2xl apart.
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.el('opening', 'section', { name: 'Opening', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr)', background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
          b.image('open-door', sampleImage('door'), { name: 'The open door', styles: { base: { ...PHOTO, height: 'calc(100svh - 76px)', minHeight: '34rem', maxHeight: '66vw', objectPosition: '50% 60%', customCss: 'grid-row: 1; grid-column: 1' }, phone: { height: 'auto', minHeight: '0px', maxHeight: 'none', aspectRatio: '1/1', objectPosition: '56% 50%' } } }),
          b.el('opening-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, paddingBlock: tok('space.section'), layout: 'stack', align: 'start', justify: 'end', gap: tok('space.lg'), customCss: 'grid-row: 1; grid-column: 1' }, phone: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: '0px', customCss: 'grid-row: 2; grid-column: 1' } } }, [
            b.text('title', 'h1', 'Every room has its hour', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), maxWidth: '6em' } } }),
            b.link('tour', pageLink('work'), 'See our work', 'primary', { name: 'Button' })
          ])
        ]),
        b.el('corner', 'section', { name: 'One corner, twice', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlockStart: tok('space.section') } } }, [
          b.el('corner-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: LINE, columnGap: tok('space.2xl'), align: 'stretch' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.2xl') } } }, [
            b.el('corner-start', 'div', { name: 'Statement and morning', styles: { base: { layout: 'stack', align: 'stretch', gap: tok('space.2xl') } } }, [
              b.el('who', 'div', { name: 'Who we are', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.sm') } } }, [
                b.text('who-text', 'p', '{siteName} is an interior design studio in Millbrook. Before we choose a paint or a lamp, we ask what time of day you will be in the room.', { name: 'Statement', styles: { base: { textStyle: tok('text.lead'), maxWidth: '24em', customCss: 'text-wrap: pretty' } } }),
                b.link('who-link', pageLink('process'), 'How we work', 'text', { icon: 'arrow-right', iconPosition: 'end', name: 'To the process', styles: { base: { color: tok('color.on-inverse'), minHeight: '44px' } } })
              ]),
              b.el('morning', 'figure', { name: 'Morning', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
                b.image('at-breakfast', sampleImage('corner-morning'), { name: 'At breakfast', styles: { base: { ...PHOTO, aspectRatio: '4/5' } } }),
                b.text('morning-caption', 'figcaption', 'Eight in the morning. The table stands where the sun lands, so breakfast needs no lamp.', { name: 'Caption', styles: { base: CAPTION, tablet: CAPTION_TABLET } })
              ])
            ]),
            b.el('evening', 'figure', { name: 'Evening', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
              b.image('after-dark', sampleImage('corner-night'), { name: 'After dark', styles: { base: { ...PHOTO, height: '0px', flexGrow: '1' }, phone: { height: 'auto', aspectRatio: '4/5' } } }),
              b.text('evening-caption', 'figcaption', 'Eight in the evening. One globe hangs low over the same table, and the walls stay dark.', { name: 'Caption', styles: { base: CAPTION, tablet: CAPTION_TABLET } })
            ])
          ])
        ]),
        b.el('house', 'section', { name: 'The house', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlockStart: tok('space.section') } } }, [
          b.image('house-stair', sampleImage('staircase'), { name: 'The stair at Ashford', styles: { base: { ...PHOTO, aspectRatio: '2/1', objectPosition: '50% 60%' }, phone: { aspectRatio: '1/1' } } }),
          b.el('house-inner', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: LINE, columnGap: tok('space.2xl'), rowGap: tok('space.sm'), align: 'baseline', paddingBlockStart: tok('space.2xl') }, phone: { layout: 'stack', gap: tok('space.md'), rowGap: tok('space.md'), paddingBlockStart: tok('space.xl') } } }, [
            b.text('house-title', 'h2', 'A day at Ashford', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
            b.text('house-text', 'p', 'One house, from the stair at seven in the morning to the last lamp at night.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26em', rowSpan: '2' } } }),
            b.link('house-link', { type: 'entry', target: ASHFORD }, 'Tour the house', 'text', { icon: 'arrow-right', iconPosition: 'end', name: 'To the house', styles: { base: { color: tok('color.on-inverse'), minHeight: '44px', customCss: UNDER_LINK } } })
          ])
        ]),
        b.el('start', 'section', { name: 'Start', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlockStart: tok('space.section'), paddingBlockEnd: BEFORE_FOOTER }, tablet: { paddingBlockEnd: BEFORE_FOOTER_SMALL }, phone: { paddingBlockEnd: BEFORE_FOOTER_SMALL } } }, [
          b.el('start-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: LINE, columnGap: tok('space.2xl'), align: 'center' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
            b.image('start-lamp', sampleImage('lamp-on'), { name: 'The last lamp', styles: { base: { ...PHOTO, aspectRatio: '4/5' } } }),
            b.el('start-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.md') } } }, [
              b.text('start-title', 'h2', 'Which room shall we start with?', { name: 'Heading', styles: { base: { textStyle: tok('text.h2'), maxWidth: '10em' } } }),
              b.text('start-lead', 'p', 'Tell us when you use it. We reply within two working days.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26em' } } }),
              b.link('start-link', pageLink('contact'), 'Start a project', 'primary', { name: 'Button', styles: { base: { marginBlockStart: tok('space.xs') } } })
            ])
          ])
        ])
      ]),
      // The portfolio: every project's first picture, two to a row, straight under a small title, and one way to ask for
      // the next. A project opens on its own page, under this page's address.
      kitPage({ key: 'work', title: 'Work', route: '/work/', description: 'Recent projects by {siteName}: homes and small workplaces in and near Millbrook.' }, (b) => {
        const project = b.el('project', 'article', { name: 'Project', link: { $item: 'entryLink' }, styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px', color: tok('color.inverse'), textDecorationLine: 'none' }, 'base:hover': { color: 'color-mix(in srgb, var(--so-color-inverse) 72%, white)' } } }, [
          b.image('project-picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { ...PHOTO, aspectRatio: '4/5', objectPosition: '22% 50%' } } }),
          b.el('project-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
            b.text('project-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } }),
            b.text('project-detail', 'p', { $item: 'field.detail' }, { name: 'What and where', when: { $item: 'field.detail' }, styles: { base: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } } })
          ])
        ]);
        (b.nodes as Record<string, GraphNode>).projects = { id: 'projects', kind: 'repeat', name: 'Projects', list: { $query: { collectionId: '@collection:projects' }, empty: 'The first project will be shown here.' }, children: [project] } as GraphNode;
        return [
          b.el('portfolio', 'section', { name: 'Portfolio', styles: { base: { background: DAYLIGHT.cool, color: tok('color.inverse'), paddingBlockStart: tok('space.hero'), paddingBlockEnd: tok('space.section') } } }, [
            b.el('portfolio-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
              b.el('portfolio-title', 'div', { name: 'Title', styles: { base: { layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', columnGap: tok('space.lg'), customCss: 'align-items: last baseline' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.sm') } } }, [
                b.text('title', 'h1', 'Work', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
                b.text('lead', 'p', 'We design homes and small workplaces in and near Millbrook. Here are some of our recent projects.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: pretty' } } })
              ]),
              b.el('portfolio-grid', 'div', { name: 'Projects', styles: { base: { layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', columnGap: tok('space.lg'), rowGap: tok('space.2xl') }, phone: { gridTemplate: 'minmax(0, 1fr)' } } }, ['projects'])
            ])
          ]),
          invitation(b)
        ];
      }),
      // What the studio does about lighting, for someone choosing a designer before the electrician starts: one room by
      // day and in the evening, the choice made in three more, what the plan includes, and how to ask for one.
      kitPage({ key: 'lighting', title: 'Lighting', route: '/lighting/', description: 'Every project by {siteName} comes with a lighting plan. See what is in it and when to ask for one.' }, (b) => [
        b.place('media.compare', {
          eyebrow: '',
          heading: 'Lighting design',
          headingLevel: 'h1',
          lead: 'Every project comes with a lighting plan. It shows where each lamp and switch goes, for daytime and for the evening.',
          firstImage: sampleImage('dining'),
          firstLabel: 'By day',
          firstCaption: 'The window lights the table. Both lamps stay off.',
          secondImage: sampleImage('dining-evening'),
          secondLabel: 'In the evening',
          secondCaption: 'Both lamps are on, each with its own dimmer.',
          sliderLabel: 'Show more of the room by day',
          dividerColor: tok('color.background'),
          startPosition: 46,
          shape: 'wide'
        }, {
          variant: { tone: 'inverse' },
          overrides: {
            container: { base: { rowGap: tok('space.2xl') }, phone: { rowGap: tok('space.xl') } },
            // The lead adds 8px of its own to this gap.
            intro: { base: { ...OVER_A_PICTURE, gap: tok('space.md'), maxWidth: '100%', marginInline: 'auto' }, phone: { gap: tok('space.xs') } },
            heading: { base: { textStyle: tok('text.h1') } },
            lead: { base: { maxWidth: '36em', customCss: 'text-wrap: pretty' }, phone: { customCss: 'text-wrap: balance' } },
            firstCaption: { base: { customCss: 'text-wrap: balance' } },
            secondCaption: { base: { customCss: 'text-wrap: balance' } },
            frame: { base: { radius: '0px' }, phone: { aspectRatio: '5/4' } }
          }
        }),
        b.el('rooms', 'section', { name: 'Room by room', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingBlock: tok('space.section') } } }, [
          b.el('rooms-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
            b.text('rooms-title', 'h2', 'How we light each room', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
            b.el('rooms-grid', 'div', { name: 'Rooms', styles: { base: { layout: 'grid', gridTemplate: 'repeat(3, minmax(0, 1fr))', columnGap: tok('space.lg'), rowGap: tok('space.2xl') }, phone: { gridTemplate: 'minmax(0, 1fr)' } } }, LIT_ROOMS.map(({ id, image, at, title, text }) =>
              b.el(id, 'article', { name: title, styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px' } } }, [
                b.image(`${id}-picture`, sampleImage(image), { name: 'Picture', styles: { base: { ...PHOTO, aspectRatio: '4/5', objectPosition: at } } }),
                b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
                  b.text(`${id}-title`, 'h3', title, { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } }),
                  b.text(`${id}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.body'), maxWidth: '28em', customCss: 'text-wrap: balance' } } })
                ])
              ])))
          ])
        ]),
        b.el('plan', 'section', { name: 'What is included', styles: { base: { background: DAYLIGHT.cool, color: tok('color.inverse'), paddingBlock: tok('space.section') } } }, [
          b.el('plan-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'grid', gridTemplate: LINE, columnGap: tok('space.2xl'), align: 'baseline' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
            b.el('plan-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
              b.text('plan-title', 'h2', 'What you get', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
              b.text('plan-lead', 'p', 'Lighting is part of our design fee. We start on it with the floor plan, before any wiring is done.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '22em', customCss: 'text-wrap: balance' } } })
            ]),
            b.el('plan-list', 'ul', { name: 'List', styles: { base: { layout: 'stack', align: 'stretch', gap: '0px' } } }, LIGHTING_PLAN.map(([title, text], n) =>
              b.el(`plan-${n + 1}`, 'li', { name: title, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: n ? tok('space.lg') : '0px', paddingBlockEnd: n < LIGHTING_PLAN.length - 1 ? tok('space.lg') : '0px', ...(n ? { borderBlockStart: '1px solid color-mix(in srgb, currentColor 14%, transparent)' } : {}) } } }, [
                b.text(`plan-${n + 1}-title`, 'h3', title, { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } }),
                b.text(`plan-${n + 1}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.body'), maxWidth: '36em', customCss: 'text-wrap: balance' } } })
              ])))
          ])
        ]),
        invitation(b, { title: 'Talk to us before the wiring starts', lead: 'Tell us which rooms you are working on and when your electrician is due. We reply within two working days.' })
      ]),
      // For someone deciding whether to get in touch: what happens, how long it takes and what it costs. One room from
      // morning to night with a stage under each strip, the plan they can change, four questions and the first visit.
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How a project with {siteName} runs: the four stages, how long each one takes and what it costs.' }, (b) => [
        b.el('stages', 'section', { name: 'The four stages', styles: { base: { layout: 'stack', align: 'stretch', gap: tok('space.2xl'), paddingBlockStart: tok('space.hero') }, phone: { gap: tok('space.xl') } } }, [
          b.el('opening-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg'), ...OVER_A_PICTURE }, phone: { gap: tok('space.md') } } }, [
            b.text('title', 'h1', 'How we work', { name: 'Heading', styles: { base: { textStyle: tok('text.h1') } } }),
            b.text('lead', 'p', 'Most projects take three to six months. Here is what happens at each stage and how long it takes.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '36em', customCss: 'text-wrap: pretty' }, phone: { customCss: 'text-wrap: balance' } } })
          ]),
          b.el('day', 'div', { name: 'Picture and stages', styles: { base: { layout: 'stack', align: 'stretch', gap: '0px' } } }, [
            b.image('day-picture', sampleImage('hours'), { name: 'Picture', styles: { base: { ...PHOTO, aspectRatio: '3/1', objectPosition: '50% 45%' }, phone: { aspectRatio: '2/1' } } }),
            b.el('stage-list', 'ol', { name: 'Stages', styles: { base: { layout: 'grid', gridTemplate: 'repeat(4, minmax(0, 1fr))', gap: '0px', align: 'stretch' }, phone: { gridTemplate: 'minmax(0, 1fr)' } } }, STAGES.map(({ id, hour, title, time, text }) => {
              const [ground, ink] = HOURS[hour]!;
              return b.el(id, 'li', { name: title, styles: {
                base: { layout: 'stack', gap: tok('space.sm'), background: ground, color: tok(ink), minWidth: '0px', paddingBlock: tok('space.xl'), paddingInlineStart: tok('container.gutter'), paddingInlineEnd: tok('space.lg') },
                tablet: { paddingBlock: tok('space.lg'), paddingInlineEnd: tok('space.xs') },
                phone: { paddingBlock: tok('space.lg'), paddingInlineEnd: tok('container.gutter') }
              } }, [
                b.el(`${id}-head`, 'div', { name: 'Stage and time', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
                  b.text(`${id}-title`, 'h2', title, { name: 'Stage', styles: { base: { textStyle: tok('text.h3') } } }),
                  b.text(`${id}-time`, 'p', time, { name: 'Time', styles: { base: { textStyle: tok('text.body'), fontWeight: '600' } } })
                ]),
                b.text(`${id}-text`, 'p', text, { name: 'Text', styles: { base: { textStyle: tok('text.body'), maxWidth: '28em', customCss: 'text-wrap: balance' } } })
              ]);
            }))
          ])
        ]),
        b.el('plan', 'section', { name: 'The plan', styles: { base: { layout: 'stack', align: 'stretch', gap: tok('space.2xl'), paddingBlockStart: tok('space.section') }, phone: { gap: tok('space.xl') } } }, [
          b.el('plan-words', 'div', { name: 'Words', styles: { base: { ...ACROSS, layout: 'stack', gap: tok('space.lg'), ...OVER_A_PICTURE }, phone: { gap: tok('space.md') } } }, [
            b.text('plan-title', 'h2', 'Change anything on the plan', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
            b.text('plan-text', 'p', 'We bring the floor plan to your home and you mark what you want to move. Here it was the sofa. Two rounds of changes are part of the design fee.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '36em', customCss: 'text-wrap: pretty' }, phone: { customCss: 'text-wrap: balance' } } })
          ]),
          b.image('plan-picture', sampleImage('plan-floor'), { name: 'Picture', styles: { base: { ...PHOTO, aspectRatio: '2/1' }, phone: { aspectRatio: '5/4', objectPosition: '45% 50%' } } })
        ]),
        b.el('questions', 'section', { name: 'Questions', styles: { base: { background: DAYLIGHT.cool, color: tok('color.inverse'), paddingBlock: tok('space.section') } } }, [
          b.el('questions-inner', 'div', { name: 'Content', styles: { base: { ...ACROSS, layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
            b.text('questions-title', 'h2', 'Common questions', { name: 'Heading', styles: { base: { textStyle: tok('text.h2') } } }),
            b.el('questions-grid', 'div', { name: 'Questions', styles: { base: { layout: 'grid', gridTemplate: 'repeat(2, minmax(0, 1fr))', columnGap: tok('space.2xl'), rowGap: tok('space.xl') }, phone: { gridTemplate: 'minmax(0, 1fr)' } } }, QUESTIONS.map(([question, answer], n) =>
              b.el(`question-${n + 1}`, 'div', { name: question, styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
                b.text(`question-${n + 1}-title`, 'h3', question, { name: 'Question', styles: { base: { textStyle: tok('text.h3') } } }),
                b.text(`question-${n + 1}-text`, 'p', answer, { name: 'Answer', styles: { base: { textStyle: tok('text.body'), maxWidth: '32em', customCss: 'text-wrap: balance' } } })
              ])))
          ])
        ]),
        invitation(b, { title: 'Book your first visit', lead: 'Tell us which rooms you want to change. We reply within two working days to arrange a time.' })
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
            { name: 'session', type: 'select', label: 'Evening', required: true, options: EVENINGS.map(({ date, host }) => `${date} with ${host}`) },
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
            { pageLink: { type: 'entry', target: ASHFORD }, title: 'See Ashford', description: 'A family house in Millbrook we redesigned room by room. Look for a room like the one you want to ask about.' },
            { pageLink: pageLink('lighting'), title: 'See how we plan lighting', description: 'Useful before Sofia’s evening on light. Bring a photo of your room, taken after dark.' }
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
            root: { base: { paddingBlockEnd: tok('space.xl') } },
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
            // The site's own phone and email, from Site details, once its owner has filled them in.
            contactLines(b, ['phone', 'email'], { layout: 'inline', name: 'Phone and email', overrides: { value: DIRECT_LINK } })
          ])
        ])
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          kind: 'structured',
          hasBody: false,
          // Under the Work page's own address, so its link stays marked on each project's page.
          route: '/work/',
          pages: { detail: true, archive: false },
          fields: PROJECT_FIELDS,
          cardFields: ['detail'],
          archiveSort: { field: 'publishedAt', direction: 'desc' }
        },
        entryLayout: 'rooms',
        entries: PROJECTS.map(({ picture, rooms, last, more, detail, beside, ...p }) => ({
          ...p,
          draft: false,
          featuredImage: sampleRef(picture),
          values: {
            detail,
            beside,
            rooms: rooms.map((r, i) => ({ id: `room-${i + 1}`, image: sampleImage(r.picture), title: r.title, text: r.text, pictureAfter: i % 2 === 0 })),
            lastPicture: sampleRef(last.picture), lastTitle: last.title, lastText: last.text,
            ...(more ? { moreLabel: more.label, moreLink: pageLink(more.page) } : {})
          }
        }))
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('contact'), ctaStyle: 'secondary' }, { overrides: { link: { phone: { textStyle: tok('text.h2'), paddingBlock: tok('space.xs') } } } })],
    // The last thing on every page is a lamp left on low in one corner, and the one question to answer by phone.
    footer: (b) => [b.place('shell.footer', {
      siteName: '{siteName}',
      tagline: 'Rooms planned around the time of day you use them.',
      copyright: '© {year} {siteName}. Interior design for homes and small workplaces.'
    }, { overrides: {
      root: { base: { customCss: 'background-image: radial-gradient(ellipse 46rem 24rem at 12% 112%, color-mix(in srgb, var(--so-color-accent) 46%, transparent), transparent)' }, phone: { customCss: 'background-image: radial-gradient(ellipse 26rem 18rem at 12% 106%, color-mix(in srgb, var(--so-color-accent) 46%, transparent), transparent)' } },
      tagline: { base: { customCss: 'text-wrap: balance' } },
      columns: { base: { rowGap: tok('space.2xl') } }
    } })]
  }
);
