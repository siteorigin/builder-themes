import { STICKY_BELOW_HEADER, tokenVar } from '@shared/styles';
import { NO_LINK, P, eq, item, prop, tok, uiState } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingBlock, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/** Two columns side by side, a narrower one for what stays pinned and a wider one for what scrolls. */
const STICKY_SPLIT_LAYOUT = { layout: 'grid', gridTemplate: '1fr 1.5fr', align: 'start', columnGap: tok('space.2xl') } as const;

/**
 * The Services grid's cells. PageSugar's feature grid (`feature-grid-01`): the services are cells of one panel, a raised
 * fill ruled by hairlines, instead of a row of bordered cards, so the section reads as one object. Each cell draws its
 * end and bottom rules and reaches one pixel past its track, so the panel's clipped edge hides the outer ones whatever
 * the column count. A cell's mark, title, description and link are four rows it shares with the other cells in its row
 * (a subgrid), so a long description never pushes one link below its neighbours'. The rows have no gap of their own:
 * each child sets its distance from the one above, grouped by proximity.
 */
const featureCell = {
  base: {
    layout: 'grid',
    columns: 1,
    align: 'start',
    paddingBlock: tok('space.lg'),
    paddingInline: tok('space.lg'),
    color: tok('color.text'),
    borderInlineEnd: tok('border.default'),
    borderBlockEnd: tok('border.default'),
    marginInlineEnd: '-1px',
    marginBlockEnd: '-1px',
    customCss: 'grid-template-rows: subgrid; grid-row: span 4'
  },
  tablet: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') },
  desktop: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') }
} as const;

export const featuresGrid = managed({
  componentId: 'features.grid',
  name: 'Services grid',
  description: 'A heading followed by repeatable cards, each with an icon, title, description and optional link. Use for services, features or benefits.',
  category: 'content',
  tags: ['services', 'features', 'cards', 'grid', 'benefits', 'offerings', 'what we do'],
  icon: 'layout-grid',
  properties: {
    eyebrow: P.str('Eyebrow', 'What we do'),
    heading: P.str('Heading', 'Services shaped around your project'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', 'Take one service on its own or the whole project from first visit to handover. Every stage has a fixed fee, agreed before work begins.'),
    items: P.list(
      'Cards',
      'Card',
      {
        icon: P.icon('Icon', 'sparkles'),
        title: P.str('Title', 'Service'),
        description: P.text('Description', 'Describe what this service includes and who it is for.'),
        linkLabel: P.str('Link label', ''),
        link: P.link('Link')
      },
      [
        { icon: 'compass', title: 'Design consultation', description: 'A two-hour visit to your home. We walk each room with you and leave a written list of priorities.', linkLabel: '', link: { type: 'none', target: '' } },
        { icon: 'ruler', title: 'Space planning', description: 'Measured drawings and furniture layouts, so you can see how a room works before anything is moved.', linkLabel: '', link: { type: 'none', target: '' } },
        { icon: 'pen-tool', title: 'Interior design', description: 'Materials, colour and lighting chosen with you over focused reviews, then set out in one schedule.', linkLabel: '', link: { type: 'none', target: '' } },
        { icon: 'house', title: 'Kitchens and bathrooms', description: 'Joinery, tiling and fittings drawn to the millimetre and priced by the trades we work with.', linkLabel: '', link: { type: 'none', target: '' } },
        { icon: 'sofa', title: 'Sourcing', description: 'Furniture, fabrics and lamps ordered at trade prices, with every delivery tracked for you.', linkLabel: '', link: { type: 'none', target: '' } },
        { icon: 'hammer', title: 'Project management', description: 'We coordinate the builders and makers and send you a short update every week until handover.', linkLabel: '', link: { type: 'none', target: '' } }
      ],
      { titleField: 'title', max: 12 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Card grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    card: { nodeId: 'card', label: 'Card', styleControls: ['background', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline'] },
    cardTitle: { nodeId: 'card-title', label: 'Card title', styleControls: ['textStyle', 'color'] },
    cardIcon: { nodeId: 'card-icon', label: 'Card icon', styleControls: ['color', 'background'] }
  },
  variantAxes: {
    tone: toneAxis(['lead']),
    layout: layoutAxis({
      default: { label: 'Three columns' },
      'two-columns': { label: 'Two columns', styles: { grid: { desktop: { columns: 2 } } } },
      'four-columns': { label: 'Four columns', styles: { grid: { desktop: { columns: 4 } }, card: { desktop: { paddingInline: tok('space.lg') } } } },
      // From tablet width up: the heading group stays in view, below the site's sticky header, while the cards scroll
      // past beside it as the rows of one ruled panel. Phones (and print, see base.css) show the heading above them.
      'sticky-split': {
        label: 'Heading pinned beside cards',
        // Kept off a small model's page tool, which every layout option of the grid grows.
        fullListingOnly: true,
        styles: {
          inner: { tablet: STICKY_SPLIT_LAYOUT, desktop: { ...STICKY_SPLIT_LAYOUT, columnGap: tok('space.3xl') } },
          intro: { tablet: STICKY_BELOW_HEADER, desktop: STICKY_BELOW_HEADER },
          grid: { tablet: { columns: 1 }, desktop: { columns: 1 } }
        }
      }
    })
  },
  examples: [
    {
      description: 'Services of a family dental practice',
      props: {
        eyebrow: 'Northgate Dental',
        heading: 'Care for the whole family, on one street',
        lead: 'Check-ups, hygiene and emergency appointments, open until 7pm on Tuesdays and Thursdays.',
        items: [
          { icon: 'stethoscope', title: 'Check-ups', description: 'A thirty-minute examination, with X-rays when you need them and a written plan before any treatment.' },
          { icon: 'sparkles', title: 'Hygienist visits', description: 'Scale and polish with our hygienist, Monday to Saturday. No referral needed.' },
          { icon: 'clock', title: 'Emergency appointments', description: 'Slots kept free every weekday morning for pain, swelling or a broken tooth. Call from 8am.' }
        ]
      }
    }
  ],
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      // One panel: the raised fill and its hairline edge, rounded, clipping the cells' outer rules (see featureCell).
      b.el(
        'grid',
        'ul',
        {
          name: 'Card grid',
          collapseEmpty: true,
          styles: {
            base: { layout: 'grid', columns: 1, background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.lg'), overflow: 'hidden' },
            tablet: { columns: 2 },
            desktop: { columns: 3 }
          }
        },
        [
          b.repeat('cards', 'items', [
            b.el('card', 'li', { name: 'Card', styles: featureCell }, [
              // The icon labels the service at illustration size, in the brand colour, with no tile behind it.
              b.el('card-icon-wrap', 'div', { name: 'Icon badge', styles: { layout: 'row', align: 'center', color: tok('color.brand'), fontSize: '1.2rem', marginBlockEnd: tok('space.md') } }, [
                b.icon('card-icon', { $item: 'icon' }, { name: 'Icon' })
              ]),
              b.text('card-title', 'h3', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
              b.text('card-text', 'p', { $item: 'description' }, { name: 'Description', styles: { ...mutedStyles, maxWidth: '30em', marginBlockStart: tok('space.xs') } }),
              // A thumb-sized target: the label is centred in 44px, so the step above it reads as the larger one. A label that
              // wraps keeps the cell's start edge.
              b.link('card-link', { $item: 'link' }, { $item: 'linkLabel' }, 'text', { name: 'Link', when: { $item: 'linkLabel' }, styles: { width: 'fit', minHeight: '44px', justify: 'start', textAlign: 'start', marginBlockStart: tok('space.md') } })
            ])
          ])
        ]
      )
    ])
});

/** Content with image's two columns from desktop: the picture in seven parts beside the copy in five, on the side `media` names. */
const MEDIA_SPLIT = (media: 'start' | 'end') => ({ gridTemplate: media === 'start' ? 'minmax(0, 7fr) minmax(0, 5fr)' : 'minmax(0, 5fr) minmax(0, 7fr)' });

/** The tones, with the check marks in the accent on the dark one, as eyebrows are; the buttons follow the ground (base CSS). */
function mediaTone() {
  const axis = toneAxis(['body']);
  const inverse = axis.options.inverse;
  return { ...axis, options: { ...axis.options, inverse: { ...inverse, styles: { ...inverse.styles, 'point-mark': { base: { color: tok('color.accent') } } } } } };
}

/**
 * PageSugar's feature spotlight (`feature-spotlight-01`): one subject given a whole section. The copy takes five parts
 * (eyebrow, heading, a lead-sized paragraph, check-marked points and up to two actions) and the picture seven, set in a
 * quiet frame with the section's one elevation. The copy comes first in the page at every width, so a phone reads the
 * heading before the picture and a keyboard reaches the actions first; from desktop the layout moves the picture to
 * the side it names. Each block of copy sets its own distance from the one above it, grouped by proximity.
 */
export const mediaSplit = managed({
  componentId: 'content.media',
  name: 'Content with image',
  description: 'A large framed image beside a heading, text, an optional list of check-marked points and up to two actions. The image side can be swapped.',
  category: 'content',
  tags: ['image', 'text', 'about', 'story', 'media', 'split', 'feature', 'spotlight', 'checklist'],
  icon: 'panel-left',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Our approach'),
      heading: P.str('Heading', 'Good projects start with listening'),
      headingLevel: headingLevel('h2'),
      body: P.rich('Text', [
        'Before we draw anything we spend a morning in your home, learning how you live, what matters most and what you would **happily leave behind**.'
      ]),
      points: P.list(
        'Points',
        'Point',
        { text: P.str('Point', 'A short detail worth checking off') },
        [
          { text: 'A two-hour first visit at a fixed fee' },
          { text: 'A written list of priorities to keep, whoever you hire' },
          { text: 'The designer you meet sees the project through' }
        ],
        { titleField: 'text', max: 6 }
      )
    }),
    ...P.group('Media', { image: P.image('Image', 'Two people reviewing plans at a table') }),
    ...P.group('Actions', {
      actionLabel: P.str('Button label', 'Book a first visit'),
      actionLink: P.link('Button link'),
      linkLabel: P.str('Text link label', 'More about us'),
      link: P.link('Text link')
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    body: { nodeId: 'body', label: 'Text', styleControls: ['textStyle', 'color'] },
    points: { nodeId: 'points', label: 'Points', styleControls: ['gap', 'textStyle', 'color'] },
    mark: { nodeId: 'point-mark', label: 'Check mark', styleControls: ['color'] },
    frame: { nodeId: 'media-wrap', label: 'Image frame', styleControls: ['background', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline'] },
    media: { nodeId: 'media', label: 'Image', styleControls: ['aspectRatio', 'radius'] },
    action: { nodeId: 'action', label: 'Button' },
    link: { nodeId: 'text-link', label: 'Text link' }
  },
  variantAxes: {
    tone: mediaTone(),
    layout: layoutAxis({
      default: { label: 'Image first' },
      'media-end': { label: 'Image last', styles: { grid: { desktop: MEDIA_SPLIT('end') }, 'media-wrap': { desktop: { order: 0 } } } }
    })
  },
  examples: [
    {
      description: 'A bakery explaining its overnight bread',
      props: {
        eyebrow: 'Hartley’s Bakery',
        heading: 'Bread that takes its time, ready by seven',
        body: 'Every loaf is shaped the evening before and proved overnight, so the shop smells of it by the time we open.',
        points: [{ text: 'Sourdough, rye and a seeded tin every day' }, { text: 'Orders taken until 4pm for the next morning' }, { text: 'Day-old loaves half price after 3pm' }],
        actionLabel: 'Order for tomorrow',
        linkLabel: 'See this week’s bakes'
      }
    }
  ],
  build: (b) =>
    sectionShell(b, [
      b.el(
        'grid',
        'div',
        {
          name: 'Layout',
          styles: { base: { layout: 'grid', columns: 1, gap: tok('space.2xl'), align: 'center' }, desktop: { ...MEDIA_SPLIT('start'), gap: tok('space.3xl') } }
        },
        [
          b.el('content', 'div', { name: 'Content', styles: { layout: 'stack', gap: '0', align: 'start', minWidth: '0px' } }, [
            b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: { ...eyebrowStyles, marginBlockEnd: tok('space.xs') } }),
            b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h2') } }),
            b.rich('body', { $prop: 'body' }, { name: 'Text', styles: { ...mutedStyles, textStyle: tok('text.lead'), maxWidth: '32em', marginBlockStart: tok('space.md') } }),
            // Each point beside a check mark in a box one line tall, so the mark stays level with the first line of a
            // point that wraps.
            b.el('points', 'ul', { name: 'Points', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.md'), maxWidth: '34em', marginBlockStart: tok('space.xl'), textStyle: tok('text.body') } }, [
              b.repeat('point-items', 'points', [
                b.el('point', 'li', { name: 'Point', styles: { layout: 'row', wrap: false, align: 'start', gap: tok('space.sm') } }, [
                  b.el('point-mark', 'span', { name: 'Check mark', styles: { layout: 'row', align: 'center', flexShrink: 0, color: tok('color.brand'), customCss: 'height: 1lh' } }, [
                    b.icon('point-icon', 'check', { name: 'Check' })
                  ]),
                  b.text('point-text', 'span', { $item: 'text' }, { name: 'Point', styles: { minWidth: '0px' } })
                ])
              ])
            ]),
            // The button and the text link on one row from tablet; on a phone the button spans the column and the link
            // sits close under it at its own width (its 44px target already holds it off the button).
            b.el(
              'actions',
              'div',
              {
                name: 'Actions',
                collapseEmpty: true,
                styles: {
                  base: { layout: 'stack', align: 'stretch', width: 'fill', gap: tok('space.xs'), marginBlockStart: tok('space.xl') },
                  tablet: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xl') },
                  desktop: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.xl') }
                }
              },
              [
                b.link('action', { $prop: 'actionLink' }, { $prop: 'actionLabel' }, 'primary', { name: 'Button', when: { $prop: 'actionLabel' }, styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } }),
                // A thumb-sized target: its label centred in 44px.
                b.link('text-link', { $prop: 'link' }, { $prop: 'linkLabel' }, 'text', { name: 'Text link', when: { $prop: 'linkLabel' }, styles: { width: 'fit', minHeight: '44px', textAlign: 'start', justify: 'start' } })
              ]
            )
          ]),
          // The framed picture: a bezel of the ground's own ink around it, a hairline edge and the section's one
          // elevation, with the picture's corners sharing the frame's centre. Before the copy from desktop (the
          // default layout), after it on smaller screens.
          b.el(
            'media-wrap',
            'figure',
            {
              name: 'Image frame',
              styles: {
                base: {
                  paddingBlock: tok('space.xs'),
                  paddingInline: tok('space.xs'),
                  radius: tok('radius.lg'),
                  background: 'color-mix(in srgb, currentColor 4%, transparent)',
                  border: '1px solid color-mix(in srgb, currentColor 12%, transparent)',
                  shadow: tok('shadow.md'),
                  minWidth: '0px'
                },
                desktop: { order: -1 }
              }
            },
            [
              b.image('media', { $prop: 'image' }, {
                name: 'Image',
                styles: { aspectRatio: '4/3', radius: `calc(var(${tokenVar('radius.lg')}) - var(${tokenVar('space.xs')}))`, objectFit: 'cover' }
              })
            ]
          )
        ]
      )
    ])
});

const stepTrigger = { width: 'fill', textAlign: 'start', justify: 'start', textStyle: tok('text.h3'), color: tok('color.text'), paddingBlock: tok('space.xs') } as const;

/**
 * Numbered steps beside a picture: clicking a step opens its description and shows its own picture, both read from
 * one list, so a step's words and picture never drift apart. Each placement starts at the step it is set to (the
 * first); every description and picture stays in the page, so printing shows them all, one after another. From tablet
 * width up the picture stays in view, below the sticky site header, while a long list of steps scrolls.
 */
export const stepsMedia = managed({
  componentId: 'content.steps-media',
  name: 'Steps with pictures',
  description: 'A list of steps beside a picture: choosing a step opens its description and shows its own picture. Use for a process, how it works, or a product tour.',
  category: 'content',
  tags: ['steps', 'process', 'how it works', 'accordion', 'tabs', 'tour', 'media', 'split', 'showcase'],
  icon: 'list-ordered',
  // Its steps, pictures and item state cost a small model's page tool about 1 KB: offered there once a project has it.
  fullListingOnly: true,
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'How it works'),
      heading: P.str('Heading', 'From first call to finished project'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Three clear stages, each with a picture of what it looks like in practice.')
    }),
    steps: P.list(
      'Steps',
      'Step',
      {
        title: P.str('Title', 'Step'),
        description: P.text('Description', 'Describe what happens at this step and what the client gets from it.'),
        image: P.image('Picture', 'A picture of this step')
      },
      [
        { title: 'Plan together', description: 'We walk the site with you, agree priorities and a budget, and set a schedule everyone understands.', image: { assetId: null, alt: 'Planning a project at a table' } },
        { title: 'Design the details', description: 'Layouts, materials and finishes take shape through a few focused reviews, so nothing surprises you later.', image: { assetId: null, alt: 'Material samples laid out for review' } },
        { title: 'Build and hand over', description: 'Trusted specialists build it while we keep you informed, then we walk you through every finished detail.', image: { assetId: null, alt: 'A finished room ready for handover' } }
      ],
      { titleField: 'title', max: 8 }
    )
  },
  state: { activeStep: { type: 'item', label: 'Active step', list: 'steps', initial: 0 } },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    step: { nodeId: 'step', label: 'Step', styleControls: ['background', 'border', 'radius', 'paddingBlock', 'paddingInline'] },
    stepTitle: { nodeId: 'step-trigger', label: 'Step title', styleControls: ['textStyle', 'color'] },
    stepText: { nodeId: 'step-text', label: 'Step description', styleControls: ['textStyle', 'color'] },
    picture: { nodeId: 'step-image', label: 'Picture', styleControls: ['aspectRatio', 'radius', 'shadow'] }
  },
  variantAxes: {
    tone: toneAxis(['lead']),
    layout: layoutAxis({
      default: { label: 'Steps first' },
      'media-first': { label: 'Picture first', styles: { 'steps-stage': { tablet: { order: 2 }, desktop: { order: 2 } } } }
    })
  },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el('steps-layout', 'div', { name: 'Layout', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl') }, tablet: { columns: 2, align: 'start', gap: tok('space.2xl') }, desktop: { columns: 2, align: 'start', gap: tok('space.3xl') } } }, [
        b.el('steps-stage', 'ol', { name: 'Steps', styles: { layout: 'stack', gap: tok('space.sm') } }, [
          b.repeat('step-items', 'steps', [
            b.el('step', 'li', { name: 'Step', styles: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), paddingInline: tok('space.lg'), border: tok('border.default'), radius: tok('radius.lg'), background: tok('color.surface') } }, [
              b.link('step-trigger', { type: 'none', target: '' }, { $item: 'title' }, 'plain', { name: 'Step title', stateAction: { state: 'activeStep', op: 'select' }, styles: stepTrigger }),
              b.el('step-details', 'div', { name: 'Step details', when: uiState('activeStep') }, [b.text('step-text', 'p', { $item: 'description' }, { name: 'Description', styles: { ...mutedStyles, textStyle: tok('text.body') } })])
            ])
          ])
        ]),
        b.el('media-stage', 'div', { name: 'Picture', styles: { tablet: STICKY_BELOW_HEADER, desktop: STICKY_BELOW_HEADER } }, [
          b.repeat('media-items', 'steps', [
            b.el('step-media', 'figure', { name: 'Step picture', when: uiState('activeStep') }, [
              b.image('step-image', { $item: 'image' }, { name: 'Picture', styles: { aspectRatio: '4/3', radius: tok('radius.lg'), objectFit: 'cover' } })
            ])
          ])
        ])
      ])
    ])
});

/** Icons a showcase tab can show beside its label, or none. */
const TAB_ICONS: Array<[string, string]> = [
  ['', 'None'],
  ...(
    [
      ['sparkles', 'Sparkles'], ['compass', 'Compass'], ['pen-tool', 'Pen'], ['ruler', 'Ruler'], ['hammer', 'Hammer'], ['paintbrush', 'Paintbrush'],
      ['leaf', 'Leaf'], ['house', 'House'], ['layers', 'Layers'], ['lightbulb', 'Light bulb'], ['rocket', 'Rocket'], ['target', 'Target'],
      ['chart-line', 'Chart'], ['shield-check', 'Shield'], ['users', 'People'], ['calendar', 'Calendar'], ['clock', 'Clock'], ['camera', 'Camera'],
      ['heart', 'Heart'], ['star', 'Star']
    ] as Array<[string, string]>
  )
];

/** How many tabs a showcase can have: the first two always show, the rest while their labels are filled in. */
const SHOWCASE_TABS = [1, 2, 3, 4, 5, 6] as const;
type ShowcaseTab = (typeof SHOWCASE_TABS)[number];

/** A showcase tab's content as one property, starting as `sample` (blank, and so left out unless it is tab 1 or 2). */
function showcaseTab(n: ShowcaseTab, sample: { label: string; icon: string; heading: string; copy: string[]; actionLabel?: string; alt: string } | null) {
  return P.object(
    `Tab ${n}`,
    {
      label: P.str('Tab label', sample?.label ?? ''),
      icon: P.choice('Tab icon', sample?.icon ?? '', TAB_ICONS),
      heading: P.str('Heading', sample?.heading ?? ''),
      copy: P.rich('Text', sample?.copy ?? []),
      actionLabel: P.str('Action label', sample?.actionLabel ?? ''),
      actionLink: P.link('Action link'),
      image: P.image('Image', sample?.alt ?? '')
    },
    { description: n <= 2 ? `Always shown. ${n === 1 ? 'Open when the page loads.' : ''}`.trim() : 'Shown while its tab label is filled in; clear the label to leave the tab out.' }
  );
}

/**
 * The showcase's tones. On the dark one a text action reads in the tone's own ink, as the base stylesheet draws a text
 * button in a dark section, rather than the brand colour it has on a light one.
 */
function showcaseTone() {
  const axis = toneAxis(['lead', ...SHOWCASE_TABS.map((n) => `copy-${n}`)]);
  const inverse = axis.options.inverse;
  const actions = Object.fromEntries(SHOWCASE_TABS.map((n) => [`action-${n}`, { base: { color: tok('color.on-inverse') } }]));
  // Resting tabs in the dark tone's quieter ink: a solid mix, not an opacity, so the chosen tab's bar stays whole.
  const tabs = Object.fromEntries(SHOWCASE_TABS.map((n) => [`tab-${n}`, { base: { color: 'color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse))' } }]));
  return { ...axis, options: { ...axis.options, inverse: { ...inverse, styles: { ...inverse.styles, ...actions, ...tabs } } } };
}

export const tabsShowcase = managed({
  componentId: 'tabs.showcase',
  name: 'Tabbed showcase',
  description: 'Two to six tabs, each opening an image beside a heading, rich text and an optional action. Tabs 3 to 6 show while their labels are filled in.',
  category: 'content',
  tags: ['tabs', 'tabbed', 'showcase', 'services', 'features', 'process', 'steps', 'switcher', 'product tour'],
  icon: 'layout-panel-top',
  // Six tabs of image, copy and action cost a small model's page tool about 1.3 KB: offered there once a project has it.
  fullListingOnly: true,
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'How we work'),
      heading: P.str('Heading', 'From first sketch to finished room'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Every project moves through the same three stages. Choose one to see what it involves.')
    }),
    tab1: showcaseTab(1, {
      label: 'Design',
      icon: 'pen-tool',
      heading: 'Plans drawn around how you live',
      copy: ['We measure, listen and sketch until the layout feels right, then turn it into **drawings builders can price**.'],
      actionLabel: 'See recent projects',
      alt: 'Sketches and material samples spread across a desk'
    }),
    tab2: showcaseTab(2, {
      label: 'Build',
      icon: 'hammer',
      heading: 'One team from demolition to handover',
      copy: ['Our own carpenters, plumbers and electricians work to one schedule, with a site lead you can always reach.'],
      alt: 'A carpenter fitting a kitchen cabinet'
    }),
    tab3: showcaseTab(3, {
      label: 'Care',
      icon: 'shield-check',
      heading: 'Looked after long after we leave',
      copy: ['Every project comes with a two-year workmanship guarantee and a check-in visit after the first winter.'],
      alt: 'A finished living room in afternoon light'
    }),
    tab4: showcaseTab(4, null),
    tab5: showcaseTab(5, null),
    tab6: showcaseTab(6, null)
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    list: { nodeId: 'tab-list', label: 'Tab list', styleControls: ['gap', 'justify'] },
    panels: { nodeId: 'panels', label: 'Panels', styleControls: ['background', 'radius', 'paddingBlock', 'paddingInline'] }
  },
  state: {
    tab: { type: 'enum', label: 'Tabs', options: SHOWCASE_TABS.map((n) => ({ value: `tab${n}`, label: `Tab ${n}` })), initial: 'tab1' }
  },
  variantAxes: { tone: showcaseTone() },
  build: (b) => {
    const field = (n: ShowcaseTab, name: string) => ({ $prop: `tab${n}`, field: name });
    // Tabs 3 to 6 are there while their labels are; each one's panel is the only child of a wrapper shown on the same
    // condition, so a placement has both or neither.
    const shownIf = (n: ShowcaseTab) => (n > 2 ? { when: field(n, 'label') } : {});
    // PageSugar's feature tabs (`feature-tabs-01`): a row of text tabs on a hairline, over a panel that sets its copy
    // in the narrower column beside a framed picture in the wider one. From its content tabs (`content-tabs-01`), the
    // row's craft: the tabs rest in the quieter text tone at the interactive label weight, and the one chosen takes the
    // ground's ink and a 2px bar in the brand colour standing on the hairline, so it is marked by more than colour; the
    // others answer the pointer with ink and a faint bar, so nothing moves under it. The theme's base stylesheet draws
    // the bar, pads each tab by `space.xs` (the bar spans its label) and keeps the focus ring inside the tab, where the
    // scrolling row cannot clip it.
    const tabs = SHOWCASE_TABS.map((n) =>
      b.link(`tab-${n}`, NO_LINK, field(n, 'label'), 'plain', {
        name: `Tab ${n}`,
        icon: field(n, 'icon'),
        stateAction: { state: 'tab', op: 'set', value: `tab${n}` },
        ...shownIf(n),
        styles: { layout: 'row', align: 'center', minHeight: '44px', flexShrink: 0, textStyle: tok('text.body'), fontWeight: '500', ...mutedStyles, customCss: 'white-space: nowrap' }
      })
    );
    const panels = SHOWCASE_TABS.map((n) =>
      b.el(`panel-wrap-${n}`, 'div', { name: `Tab ${n}`, collapseEmpty: true, ...shownIf(n) }, [
        b.el(
          `panel-${n}`,
          'div',
          {
            name: `Tab ${n} panel`,
            when: eq(uiState('tab'), `tab${n}`),
            // From a tablet up, copy in five parts and the picture in seven, so the copy's measure sets its width and the
            // picture leads; a phone stacks the copy above the picture.
            styles: {
              base: { layout: 'grid', columns: 1, gap: tok('space.xl'), align: 'start' },
              tablet: { gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)' },
              desktop: { gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', gap: tok('space.2xl') }
            }
          },
          [
            // The copy starts by the frame's padding below its top edge, level with the picture inside it.
            b.el(`content-${n}`, 'div', { name: 'Content', styles: { base: { layout: 'stack', align: 'start' }, tablet: { paddingBlockStart: tok('space.xs') }, desktop: { paddingBlockStart: tok('space.xs') } } }, [
              b.text(`heading-${n}`, 'h3', field(n, 'heading'), { name: 'Heading', when: field(n, 'heading'), styles: { textStyle: tok('text.h3'), marginBlockEnd: tok('space.md') } }),
              b.rich(`copy-${n}`, field(n, 'copy'), { name: 'Text', styles: { ...mutedStyles, textStyle: tok('text.body'), maxWidth: '30em' } }),
              // A thumb-sized target: its label centred in 44px, so the step above it reads as the larger one.
              b.link(`action-${n}`, field(n, 'actionLink'), field(n, 'actionLabel'), 'text', { name: 'Action', when: field(n, 'actionLabel'), styles: { minHeight: '44px', marginBlockStart: tok('space.md') } })
            ]),
            // The framed picture: a hairline frame with the section's one elevation, holding the picture at a fixed ratio
            // (so tabs share a height) with corners that share the frame's centre.
            b.el(
              `media-${n}`,
              'figure',
              {
                name: 'Media',
                styles: {
                  paddingBlock: tok('space.xs'),
                  paddingInline: tok('space.xs'),
                  radius: tok('radius.lg'),
                  // A lift of the ground's own ink, so the frame reads on every tone.
                  background: 'color-mix(in srgb, currentColor 4%, transparent)',
                  border: '1px solid color-mix(in srgb, currentColor 12%, transparent)',
                  shadow: tok('shadow.md'),
                  minWidth: '0px'
                }
              },
              [
                b.image(`image-${n}`, field(n, 'image'), {
                  name: 'Image',
                  styles: { aspectRatio: '4/3', radius: `calc(var(${tokenVar('radius.lg')}) - var(${tokenVar('space.xs')}))`, objectFit: 'cover' }
                })
              ]
            )
          ]
        )
      ])
    );
    return sectionShell(b, [
      headingBlock(b),
      // The panel a step closer to its tabs on a phone, where the picture stacks under the copy.
      b.el('showcase', 'div', { name: 'Showcase', styles: { base: { layout: 'stack', gap: tok('space.xl') }, tablet: { gap: tok('space.2xl') }, desktop: { gap: tok('space.2xl') } } }, [
        // The tabs stay on one line and scroll sideways when they outgrow the row (a fade at the scrolling edge waits
        // for masks, docs/builder-gaps.md §2). The hairline is the rail's, at the content width; the row inside it
        // reaches out by a tab's padding on each side so the first label starts on the content edge, and down by a
        // pixel so the chosen tab's bar stands on the hairline rather than above it. Closer together on a phone, so
        // more of the next label shows.
        b.el('tab-rail', 'div', { name: 'Tab rail', styles: { borderBlockEnd: '1px solid color-mix(in srgb, currentColor 14%, transparent)' } }, [
          b.el(
            'tab-list',
            'div',
            {
              name: 'Tab list',
              ariaLabel: prop('heading'),
              styles: {
                base: {
                  layout: 'row',
                  wrap: false,
                  gap: '0px',
                  align: 'stretch',
                  marginInline: `calc(-1 * var(${tokenVar('space.xs')}))`,
                  marginBlockEnd: '-1px',
                  customCss: 'overflow-x: auto'
                },
                tablet: { gap: tok('space.md') },
                desktop: { gap: tok('space.md') }
              }
            },
            tabs
          )
        ]),
        b.el('panels', 'div', { name: 'Panels', styles: { layout: 'stack', gap: tok('space.2xl') } }, panels)
      ])
    ]);
  }
});

/** A text section's two columns from desktop: the heading group in a rail, the text in the wider column. */
const TEXT_RAIL = { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr)', align: 'start', columnGap: tok('space.3xl') } as const;

/**
 * PageSugar's rich-text display (`rich-text-display-01`): prose set as type, in the body size and the text colour at a
 * reading measure of about 65 characters, with the theme's rich-text rhythm (a heading inside the text takes more space
 * above than below, so it belongs to what follows it). From desktop the heading group sits in a start rail beside the
 * text, so a short section uses the width and a long one reads as one column; a text left without its heading keeps
 * its column. "Heading above text" sets both in one centred reading column, for a letter or a page of terms.
 */
export const textSection = managed({
  componentId: 'content.text',
  name: 'Text section',
  description: 'A heading beside (or above) rich text at a comfortable reading width: paragraphs, subheadings, lists, quotes and links. For longer copy, policies and stories.',
  category: 'content',
  tags: ['text', 'copy', 'article', 'paragraphs', 'story', 'prose', 'policy', 'terms'],
  icon: 'type',
  properties: {
    eyebrow: P.str('Eyebrow', 'The studio'),
    heading: P.str('Heading', 'How we work'),
    headingLevel: headingLevel('h2'),
    body: P.rich('Text', [
      'We keep the studio deliberately small, so the designer you meet at the first visit is the one who sees your project through to handover.',
      'Every project follows the same rhythm: listen, plan, design, deliver. Along the way you will always know what happens next, **what it costs** and why.',
      'Most homes take six to ten weeks from the first visit to final drawings.'
    ])
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    body: { nodeId: 'body', label: 'Text', styleControls: ['textStyle', 'color', 'maxWidth'] }
  },
  variantAxes: {
    tone: toneAxis([]),
    layout: layoutAxis({
      default: { label: 'Heading beside text' },
      // One centred column as wide as the text's measure (30em of body text), the heading group above the text.
      stacked: { label: 'Heading above text', styles: { inner: { base: { maxWidth: '30rem' }, desktop: { layout: 'stack' } } } }
    })
  },
  examples: [
    {
      description: 'A charity explaining where donations go',
      props: {
        eyebrow: 'Riverside Food Bank',
        heading: 'Where your money goes',
        body: 'Every pound buys food at wholesale prices from two local suppliers.\n\nOur rent and vans are covered by a grant from the council, so **nothing you give** pays for them.'
      }
    }
  ],
  build: (b) =>
    sectionShell(
      b,
      [
        headingBlock(b, { lead: false }),
        // At a reading measure, and in the second column from desktop even when the heading group is cleared.
        b.rich('body', { $prop: 'body' }, { name: 'Text', styles: { base: { textStyle: tok('text.body'), maxWidth: '30em' }, desktop: { customCss: 'grid-column: 2' } } })
      ],
      { inner: { base: { gap: tok('space.lg') }, desktop: TEXT_RAIL } }
    )
});

/** Two figures a row, the heading group in a rail beside them (from desktop). */
const STATS_SPLIT = { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr)', align: 'start', columnGap: tok('space.3xl') } as const;

/**
 * PageSugar's results statistics (`results-statistics-01`): each figure hangs from a hairline, its value set large in
 * the section's own ink on every tone (with an optional unit at half size beside it), then what it measures, then
 * when and how in a muted small line, so every number says what stands behind it. A figure's value, label and context are three rows it
 * shares with the figures beside it (a subgrid), so labels and context lines start on one line however the values
 * wrap. An optional source note under the figures says where they come from.
 */
export const stats = managed({
  componentId: 'stats.row',
  name: 'Statistics',
  description: 'A row of large figures, each with what it measures and an optional line saying when or how, under an optional heading, with an optional note on where the figures come from.',
  category: 'social-proof',
  tags: ['stats', 'numbers', 'figures', 'metrics', 'results', 'facts'],
  icon: 'chart-line',
  properties: {
    eyebrow: P.str('Eyebrow', 'The studio in numbers'),
    heading: P.str('Heading', 'A small studio with a long record'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', ''),
    items: P.list(
      'Figures',
      'Figure',
      {
        value: P.str('Value', '100'),
        unit: P.str('Unit', ''),
        label: P.str('Label', 'What this figure counts'),
        context: P.str('Context', '')
      },
      [
        { value: '15', unit: 'years', label: 'In practice', context: 'Since the studio opened in 2011' },
        { value: '2', unit: 'hours', label: 'First site visit', context: 'At a fixed fee, before any design work' },
        { value: '6–10', unit: 'weeks', label: 'Design phase', context: 'First meeting to final drawings, typically' },
        { value: '2', unit: 'years', label: 'Workmanship guarantee', context: 'On every build we manage' }
      ],
      { titleField: 'label', max: 8 }
    ),
    note: P.text('Source note', 'Typical figures, not promises: your schedule and fee are agreed in writing before work begins.')
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    value: { nodeId: 'value', label: 'Value', styleControls: ['textStyle', 'color'] },
    label: { nodeId: 'label', label: 'Label', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'context', 'note']),
    layout: layoutAxis({
      default: { label: 'Four across' },
      'three-columns': { label: 'Three across', styles: { grid: { tablet: { columns: 3 }, desktop: { columns: 3 } } } },
      // From desktop the heading group sits in a rail beside the figures, which pair up.
      split: { label: 'Heading beside figures', styles: { inner: { desktop: STATS_SPLIT }, grid: { desktop: { columns: 2 } } } }
    })
  },
  examples: [
    {
      description: 'What a food bank did in a year',
      props: {
        eyebrow: 'Annual report 2025',
        heading: 'What your donations did last year',
        items: [
          { value: '41,300', unit: 'parcels', label: 'Food parcels handed out', context: 'January to December 2025' },
          { value: '186', unit: '', label: 'Volunteers on the rota', context: 'At the end of December 2025' },
          { value: '3', unit: 'days', label: 'Longest wait for a parcel', context: 'After a referral, all year' }
        ],
        note: 'Counted from our distribution log, January to December 2025.'
      }
    }
  ],
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el('body', 'div', { name: 'Figures', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.2xl'), minWidth: '0px' } }, [
        b.el(
          'grid',
          'dl',
          {
            name: 'Grid',
            // No row gap: a subgrid shares its parent's row gap out among its own rows, so each figure keeps the next
            // row off with its own margin instead, and the grid takes the last one back.
            styles: {
              base: { layout: 'grid', columns: 1, columnGap: tok('space.lg'), marginBlockEnd: `calc(-1 * var(${tokenVar('space.2xl')}))` },
              tablet: { columns: 2 },
              desktop: { columns: 4 }
            }
          },
          [
            b.repeat('figures', 'items', [
              b.el(
                'figure',
                'div',
                {
                  name: 'Figure',
                  styles: {
                    layout: 'grid',
                    columns: 1,
                    align: 'start',
                    // Its rows set their own steps (below); the margin parts it from the row of figures below.
                    rowGap: '0',
                    paddingBlockStart: tok('space.lg'),
                    marginBlockEnd: tok('space.2xl'),
                    borderBlockStart: '1px solid color-mix(in srgb, currentColor 14%, transparent)',
                    minWidth: '0px',
                    customCss: 'grid-template-rows: subgrid; grid-row: span 3'
                  }
                },
                [
                  // A term comes before its description in a <dl>, so a screen reader hears what is measured before
                  // the number; `order` still shows the figure above its label.
                  b.text('label', 'dt', { $item: 'label' }, { name: 'Label', styles: { textStyle: tok('text.body'), marginBlockStart: tok('space.md') } }),
                  // The value and its unit sit on one baseline; the unit at half the figure's size, so it follows the
                  // theme's statistic style. Tabular numerals, so figures compared across the row keep equal digits.
                  b.el('value-row', 'dd', { name: 'Value', styles: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.xs'), textStyle: tok('text.stat'), order: -1 } }, [
                    b.text('value', 'span', { $item: 'value' }, { name: 'Value', styles: { textStyle: tok('text.stat'), customCss: 'font-variant-numeric: tabular-nums' } }),
                    b.text('unit', 'span', { $item: 'unit' }, { name: 'Unit', when: { $item: 'unit' }, styles: { fontSize: '0.5em', customCss: 'white-space: nowrap' } })
                  ]),
                  b.text('context', 'dd', { $item: 'context' }, { name: 'Context', when: { $item: 'context' }, styles: { textStyle: tok('text.small'), ...mutedStyles, marginBlockStart: tok('space.xs') } })
                ]
              )
            ])
          ]
        ),
        b.text('note', 'p', { $prop: 'note' }, { name: 'Source note', when: { $prop: 'note' }, styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '40em' } })
      ])
    ])
});

export const gallery = managed({
  componentId: 'media.gallery',
  name: 'Gallery',
  description: 'A responsive grid of images with optional captions. Each image can do nothing when clicked, open full size, or link to a page such as a case study.',
  category: 'media',
  tags: ['gallery', 'images', 'photos', 'portfolio', 'work', 'grid'],
  icon: 'images',
  properties: {
    eyebrow: P.str('Eyebrow', 'Selected work'),
    heading: P.str('Heading', 'Recent projects'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', ''),
    // A new gallery starts empty: the author chooses its pictures from Assets (see lib/gallery-picks), rather than
    // replacing invented ones.
    images: P.list(
      'Images',
      'Image',
      {
        image: P.image('Image'),
        caption: P.str('Caption', ''),
        action: P.choice('When clicked', 'none', [
          ['none', 'Nothing'],
          ['image', 'Show full image'],
          ['link', 'Follow link']
        ]),
        link: P.link('Link')
      },
      [],
      { titleField: 'caption', max: 24 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    image: { nodeId: 'image', label: 'Image', styleControls: ['aspectRatio', 'radius'] },
    caption: { nodeId: 'caption', label: 'Caption', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: toneAxis(['lead', 'caption']) },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      // An empty gallery leaves no empty <ul> behind.
      b.el('grid', 'ul', { name: 'Grid', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 1, gap: tok('space.lg') }, tablet: { columns: 2 }, desktop: { columns: 3 } } }, [
        b.repeat('photos', 'images', [
          b.el('photo', 'li', { name: 'Photo' }, [
            // A working action wraps the whole figure, image and caption, in one link: to the full-size image (which
            // opens in a viewer) or to the item's destination.
            b.el('photo-figure', 'figure', { name: 'Figure', action: item('action'), link: item('link'), styles: { layout: 'stack', gap: tok('space.sm') } }, [
              b.image('image', { $item: 'image' }, { name: 'Image', styles: { aspectRatio: '4/3', radius: tok('radius.md'), objectFit: 'cover' } }),
              b.text('caption', 'figcaption', { $item: 'caption' }, { name: 'Caption', when: { $item: 'caption' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
            ])
          ])
        ])
      ])
    ])
});

/** The space between slides, a site style, which the widths below allow for. */
const SLIDE_GAP = 'space.lg';
/** A slide's width when `n` show at once. */
const slidesAcross = (n: number) => (n === 1 ? '100%' : `calc((100% - ${n - 1} * var(${tokenVar(SLIDE_GAP)})) / ${n})`);

/**
 * A row of images that scrolls sideways a slide at a time: a portfolio, a product tour or the photos of one project.
 * Its list is a carousel track (`ElementNode.carousel`): it scrolls and snaps to each slide with CSS alone, so every
 * slide is reachable without the page's script and prints as a stack, and the runtime helper adds Previous and Next
 * buttons and the count of the slides showing. A phone shows one slide and the edge of the next.
 */
export const carousel = managed({
  componentId: 'media.carousel',
  name: 'Carousel',
  description:
    'Images with optional captions in a row that scrolls sideways a slide at a time, by swiping or with Previous and Next buttons. Each slide can link to a page, such as a case study. Shows one, two or three slides at once on a desktop. Use for a portfolio, a product tour or the photos of one project.',
  category: 'media',
  tags: ['carousel', 'slider', 'slides', 'slideshow', 'swipe', 'images', 'photos', 'portfolio', 'case study', 'product tour', 'tour', 'work'],
  icon: 'gallery-horizontal-end',
  properties: {
    eyebrow: P.str('Eyebrow', ''),
    heading: P.str('Heading', 'Featured projects'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', ''),
    // A new carousel starts empty, like a Gallery: the author chooses its pictures from Assets.
    slides: P.list('Slides', 'Slide', { image: P.image('Image'), caption: P.str('Caption', ''), link: P.link('Link') }, [], { titleField: 'caption', max: 24 })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    slide: { nodeId: 'slide-card', label: 'Slide', styleControls: ['background', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline'] },
    image: { nodeId: 'image', label: 'Image', styleControls: ['aspectRatio', 'radius'] },
    caption: { nodeId: 'caption', label: 'Caption', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'caption']),
    layout: layoutAxis({
      default: { label: 'Three at a time' },
      'two-columns': { label: 'Two at a time', styles: { slide: { desktop: { width: slidesAcross(2) } } } },
      'one-column': { label: 'One at a time', styles: { slide: { tablet: { width: slidesAcross(1) }, desktop: { width: slidesAcross(1) } } } }
    })
  },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      // Named by the heading. An empty carousel leaves no empty list (and no buttons) behind.
      // A row of its own, so a copy that hides the list and shows it again shows it as a row.
      b.el('track', 'ul', { name: 'Slides', carousel: true, collapseEmpty: true, ariaLabel: { $prop: 'heading' }, styles: { layout: 'row', gap: tok(SLIDE_GAP) } }, [
        b.repeat('slides', 'slides', [
          b.el('slide', 'li', { name: 'Slide', styles: { base: { width: '85%' }, tablet: { width: slidesAcross(2) }, desktop: { width: slidesAcross(3) } } }, [
            // A slide with a destination is one link around its picture and caption.
            b.el('slide-card', 'div', { name: 'Slide card', link: item('link'), styles: { layout: 'stack' } }, [
              b.el('figure', 'figure', { name: 'Figure', styles: { layout: 'stack', gap: tok('space.sm') } }, [
                // A decorative or missing picture still says “Slide”, so a slide that links somewhere is never unnamed.
                b.image('image', { $item: 'image' }, { name: 'Image', fallbackAlt: 'Slide', styles: { aspectRatio: '4/3', radius: tok('radius.md'), objectFit: 'cover' } }),
                b.text('caption', 'figcaption', { $item: 'caption' }, { name: 'Caption', when: { $item: 'caption' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
              ])
            ])
          ])
        ])
      ])
    ])
});

/**
 * A curated list of the site's own pages: a portfolio, case studies, a project index or a directory of services.
 * Each card links to its page by ID, so it follows the page's renames and address changes, and shows the page's
 * title, description and sharing image while its own fields are empty. Typed copy on a card is kept as it is.
 * The whole title is the card's link, so every link reads as the page it opens.
 */
export const pageList = managed({
  componentId: 'content.pages',
  name: 'Page list',
  description: "Cards linking to pages of this site in the order you choose. Each card shows its page's title, description and sharing image unless you give it its own. Use for a portfolio, case studies, a project index or a directory of services.",
  category: 'content',
  tags: ['portfolio', 'projects', 'case study', 'case studies', 'directory', 'index', 'page list', 'pages', 'work', 'teasers', 'listing'],
  icon: 'layout-list',
  properties: {
    eyebrow: P.str('Eyebrow', ''),
    heading: P.str('Heading', 'Selected work'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', ''),
    items: P.list(
      'Pages',
      'Page',
      {
        pageLink: P.link('Page'),
        title: P.str('Title', ''),
        description: P.text('Description', ''),
        image: P.image('Image'),
        // A card's category: once the cards name two or more, buttons above them show one category at a time.
        group: P.str('Category', '')
      },
      [],
      { titleField: 'title', min: 0, max: 24, pageTeaser: { link: 'pageLink', title: 'title', description: 'description', image: 'image' } }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Card grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    card: { nodeId: 'card', label: 'Card', styleControls: ['background', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline', 'gap'] },
    cardImage: { nodeId: 'card-image', label: 'Card image', styleControls: ['aspectRatio', 'radius'] },
    cardTitle: { nodeId: 'card-title', label: 'Card title', styleControls: ['textStyle', 'color'] },
    cardText: { nodeId: 'card-text', label: 'Card description', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'card-text']),
    layout: layoutAxis({
      default: { label: 'Three columns' },
      'two-columns': { label: 'Two columns', styles: { grid: { desktop: { columns: 2 } } } }
    })
  },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      // An empty list leaves no empty <ul> behind.
      b.el('grid', 'ul', { name: 'Card grid', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl') }, tablet: { columns: 2 }, desktop: { columns: 3 } } }, [
        b.repeat('cards', 'items', [
          // A card shows only with somewhere to go and a title to click: one whose page has gone, that links nowhere,
          // or that links outside the site without a title of its own is left out, list item and all.
          b.el('card-item', 'li', { name: 'Card item', when: { $item: 'pageLink' }, collapseEmpty: true }, [
            b.el('card', 'div', { name: 'Card', when: { $item: 'title' }, styles: { layout: 'stack', gap: tok('space.sm') } }, [
              b.image('card-image', { $item: 'image' }, { name: 'Image', when: { $item: 'image' }, styles: { aspectRatio: '4/3', radius: tok('radius.md'), objectFit: 'cover', marginBlockEnd: tok('space.xs') } }),
              b.link('card-title', { $item: 'pageLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { textStyle: tok('text.h3') } }),
              b.text('card-text', 'p', { $item: 'description' }, { name: 'Description', when: { $item: 'description' }, styles: mutedStyles })
            ])
          ])
        ], { filter: { field: 'group' } })
      ])
    ])
});

/** The fields a computed article row fills (see shared/articles.ts), as a list's item fields. */
const articleFields = () => ({
  pageLink: P.link('Article'),
  title: P.str('Title', ''),
  date: P.str('Date', ''),
  dateLabel: P.str('Date as shown', ''),
  byline: P.str('Byline', ''),
  excerpt: P.text('Excerpt', '')
});

const metaStyles = { layout: 'row', wrap: true, gap: tok('space.sm'), textStyle: tok('text.small'), ...mutedStyles } as const;

/**
 * The site's dated articles, newest first, worked out when the site is generated: an article added, redated,
 * renamed, hidden from news lists or deleted changes every News list with nothing to edit here. Each card links to
 * its article by page ID and states its date in a `<time>` element.
 */
export const newsList = managed({
  componentId: 'content.news',
  name: 'News list',
  description:
    "The site's dated articles, newest first, filled in automatically: each card shows an article's title (its link), publication date, byline and excerpt. A new article appears on its own; one kept as a draft or hidden from news lists does not. Use for news, announcements, updates or a blog index.",
  category: 'content',
  tags: ['news', 'articles', 'article list', 'posts', 'blog', 'announcements', 'updates', 'latest', 'recent', 'journal', 'press', 'dated'],
  icon: 'newspaper',
  properties: {
    eyebrow: P.str('Eyebrow', ''),
    heading: P.str('Heading', 'Latest news'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', ''),
    items: P.list('Articles', 'Article', articleFields(), [], { titleField: 'title', min: 0, max: 12, feed: 'articles' })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Card grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    card: { nodeId: 'card', label: 'Card', styleControls: ['background', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline', 'gap'] },
    cardTitle: { nodeId: 'card-title', label: 'Card title', styleControls: ['textStyle', 'color'] },
    cardMeta: { nodeId: 'card-meta', label: 'Date and byline', styleControls: ['textStyle', 'color'] },
    cardText: { nodeId: 'card-text', label: 'Card excerpt', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'card-meta', 'card-text']),
    layout: layoutAxis({
      default: { label: 'Three columns' },
      'two-columns': { label: 'Two columns', styles: { grid: { desktop: { columns: 2 } } } },
      'one-column': { label: 'One column', styles: { grid: { tablet: { columns: 1 }, desktop: { columns: 1 } } } }
    })
  },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      // No articles yet leaves no empty <ul> behind.
      b.el('grid', 'ul', { name: 'Card grid', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl') }, tablet: { columns: 2 }, desktop: { columns: 3 } } }, [
        b.repeat('cards', 'items', [
          b.el('card-item', 'li', { name: 'Card item', when: { $item: 'pageLink' } }, [
            b.el('card', 'article', { name: 'Card', styles: { layout: 'stack', gap: tok('space.sm') } }, [
              b.link('card-title', { $item: 'pageLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { textStyle: tok('text.h3') } }),
              b.el('card-meta', 'p', { name: 'Date and byline', styles: metaStyles }, [
                b.text('card-date', 'span', { $item: 'dateLabel' }, { name: 'Date', datetime: { $item: 'date' }, when: { $item: 'dateLabel' } }),
                b.text('card-byline', 'span', { $item: 'byline' }, { name: 'Byline', when: { $item: 'byline' } })
              ]),
              b.text('card-text', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: mutedStyles })
            ])
          ])
        ])
      ])
    ])
});

/**
 * The top of a dated article: the page's title as its Heading 1, its publication date in a `<time>` element, its
 * byline and its excerpt, all read from the page's article settings where it is placed, so the article and every
 * News list always agree. On a page that is not an article it shows the page's title alone.
 */
export const articleHeader = managed({
  componentId: 'content.article',
  name: 'Article header',
  description:
    "The top of a dated article: the page's title, publication date, byline and excerpt, taken from the page's article settings so they always match the News lists. Place it first on a news item or announcement, with a Text section below for the body.",
  category: 'hero',
  tags: ['article', 'news', 'news item', 'post', 'blog post', 'announcement', 'article header', 'byline', 'publication date', 'published', 'dated'],
  icon: 'file-text',
  properties: {
    eyebrow: P.str('Eyebrow', ''),
    article: P.list('Article', 'Article', articleFields(), [], { titleField: 'title', min: 0, max: 1, feed: 'currentPage' })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    eyebrow: { nodeId: 'eyebrow', label: 'Eyebrow', styleControls: ['textStyle', 'color'] },
    heading: { nodeId: 'heading', label: 'Title', styleControls: ['textStyle', 'color'] },
    meta: { nodeId: 'meta', label: 'Date and byline', styleControls: ['textStyle', 'color'] },
    lead: { nodeId: 'lead', label: 'Excerpt', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: toneAxis(['meta', 'lead'], {}, 'muted') },
  build: (b) =>
    sectionShell(
      b,
      [
        b.el('content', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: tok('space.md'), maxWidth: '780px' } } }, [
          b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
          b.repeat('page', 'article', [
            b.text('heading', 'h1', { $item: 'title' }, { name: 'Title', when: { $item: 'title' }, styles: { textStyle: tok('text.h1') } }),
            b.el('meta', 'p', { name: 'Date and byline', collapseEmpty: true, styles: metaStyles }, [
              b.text('date', 'span', { $item: 'dateLabel' }, { name: 'Date', datetime: { $item: 'date' }, when: { $item: 'dateLabel' } }),
              b.text('byline', 'span', { $item: 'byline' }, { name: 'Byline', when: { $item: 'byline' } })
            ]),
            b.text('lead', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead'), ...mutedStyles } })
          ])
        ])
      ],
      { root: { base: { paddingBlock: 'clamp(3.5rem, 2.5rem + 4vw, 6rem)' } } }
    )
});

/**
 * PageSugar's section wrapper (`section-wrapper-01`): an empty band of the page, on the same gutters, section padding
 * and content width as every other section, so what an author builds in it lines up with the sections around it. Its
 * choices are the band's: a tone (the page, one step off it, a dark band or the brand colour), how much room it keeps
 * above and below, and how wide its content runs. Two neighbours on the same tone read as one band (base CSS).
 *
 * From PageSugar's full-bleed section (`full-bleed-section-01`), a band that can stand taller than its content, for a
 * picture behind a heading (the root's Background image, with a scrim, in the inspector): minimum heights only, never a
 * height, so a long title or a translation still grows the band rather than being clipped, with the content anchored
 * to the foot of the band (where a scrim darkest at the bottom keeps it readable) or held in the middle.
 */
export const container = managed({
  componentId: 'layout.section',
  name: 'Section',
  description:
    'A flexible empty section with a content area. Add headings, text, images, buttons and components inside it. Choose its tone, its spacing (standard, compact, spacious or none), its width (content, reading or full) and its height (its content, medium, tall or the screen, with the content at the bottom or in the middle). Give it a background picture with a scrim in its styles.',
  category: 'layout',
  tags: ['section', 'container', 'empty', 'blank', 'layout', 'custom', 'band', 'wrapper'],
  icon: 'square-dashed',
  properties: {},
  slots: { content: { label: 'Content', description: 'Headings, text, images, buttons and components placed inside the section.' } },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'paddingInline', 'background', 'color', 'minHeight'] },
    container: { nodeId: 'inner', label: 'Container', styleControls: ['maxWidth', 'layout', 'columns', 'gridTemplate', 'gridAutoFlow', 'gridAutoRows', 'gap', 'rowGap', 'columnGap', 'align', 'justify', 'textAlign'] }
  },
  variantAxes: {
    tone: toneAxis([], { brand: { label: 'Brand', styles: { root: { base: { background: tok('color.brand'), color: tok('color.on-brand') } } } } }),
    spacing: {
      label: 'Spacing',
      default: 'default',
      options: {
        default: { label: 'Standard' },
        // For a band that belongs with its neighbours (a strip of facts, a short note, a row of buttons): two thirds of a
        // section's padding, growing with it from 48px on a phone to about 80px on a desktop.
        compact: { label: 'Compact', styles: { root: { base: { paddingBlock: `max(var(${tokenVar('space.2xl')}), calc(var(${tokenVar('space.section')}) * 0.66))` } } } },
        // A third more than a section's own padding, for a statement that should stand apart.
        spacious: { label: 'Spacious', styles: { root: { base: { paddingBlock: `calc(var(${tokenVar('space.section')}) * 1.33)` } } } },
        // For content that brings its own padding: a picture that runs to the band's edges, another section.
        none: { label: 'None', styles: { root: { base: { paddingBlock: '0' } } } }
      }
    },
    width: {
      label: 'Width',
      default: 'default',
      options: {
        default: { label: 'Content' },
        // A centred reading column for a letter, a statement or a short form.
        reading: { label: 'Reading', styles: { inner: { base: { maxWidth: tok('container.reading') } } } },
        // The whole width with no gutters, for a picture or a band of content that brings its own.
        full: { label: 'Full width', styles: { root: { base: { paddingInline: '0' } }, inner: { base: { maxWidth: '100%' } } } }
      }
    },
    // Minimum heights, padding included: the band is at least this tall and grows past it with its content.
    height: {
      label: 'Height',
      default: 'default',
      options: {
        default: { label: 'Fits its content' },
        // About half a laptop screen: a picture with a heading over it.
        medium: { label: 'Medium', styles: { root: { base: { layout: 'stack', minHeight: '28rem' } } } },
        // A little taller on a phone than Medium, and most of a laptop screen from desktop.
        tall: { label: 'Tall', styles: { root: { base: { layout: 'stack', minHeight: '32rem' }, desktop: { minHeight: '40rem' } } } },
        // What the screen shows below the site's sticky header (the header publishes its height; 72px until it has).
        // The small viewport height, so a phone's browser bars never leave the content below the fold.
        screen: { label: 'Fills the screen', styles: { root: { base: { layout: 'stack', minHeight: 'calc(100svh - var(--so-header-offset, 4.5rem))' } } } }
      }
    },
    // Where the content sits in a band taller than it (a Height other than "Fits its content").
    position: {
      label: 'Content position',
      default: 'end',
      options: {
        end: { label: 'Bottom', styles: { root: { base: { justify: 'end' } } } },
        center: { label: 'Middle', styles: { root: { base: { justify: 'center' } } } }
      }
    }
  },
  build: (b) => sectionShell(b, [b.slot('content-slot', 'content', { name: 'Content' })], { inner: { base: { gap: tok('space.lg') } } })
});

/** One of a Split layout's two columns: a stack of whatever the placement puts in its slot. */
const splitColumn = { layout: 'stack', gap: tok('space.md'), minWidth: '0px' } as const;
/** The Split layout's divider: a hairline in the ground's own ink. */
const SPLIT_HAIRLINE = '1px solid color-mix(in srgb, currentColor 14%, transparent)';

/**
 * Two named slots side by side, from tablet up; phones show Primary above Secondary. Both columns stay in the grid
 * while empty, so what is in Secondary keeps its side (base.css drops an empty column on phones, where it would
 * only add a gap).
 *
 * From PageSugar's split layout (`split-layout-01`): five proportions on `minmax(0, fr)` tracks, so a long word or a
 * wide picture never pushes a column past its share, and a gutter between the columns wider than the gap between them
 * once they stack. From its sidebar layout (`sidebar-layout-01`): an optional hairline parting the columns, running the
 * full height of the row beside a pinned Secondary and turning across the page when they stack. PageSugar's
 * secondary-first phone order is left out: Primary is first in reading order and on a phone alike, so an author puts
 * what should lead (a picture, a heading) in Primary.
 */
export const splitLayout = managed({
  componentId: 'layout.split',
  name: 'Split layout',
  description:
    'A section with two side-by-side areas, Primary and Secondary, in a choice of proportions (1:1, 2:1, 1:2, 3:2 or 2:3), optionally parted by a hairline. Add headings, text, images, buttons and components to each, such as an article beside a newsletter sign-up or callout. Secondary can stay in view while a longer Primary scrolls. Phones show Primary above Secondary.',
  category: 'layout',
  tags: ['split', 'side by side', 'aside', 'layout', 'container', 'slots'],
  icon: 'columns-2',
  properties: {},
  slots: {
    primary: { label: 'Primary', description: 'The first column: on the left, and on top on phones.' },
    secondary: { label: 'Secondary', description: 'The second column: on the right, and underneath on phones.' }
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'paddingInline', 'background', 'color', 'minHeight'] },
    container: { nodeId: 'inner', label: 'Columns', styleControls: ['maxWidth', 'gap', 'rowGap', 'columnGap', 'align'] },
    primary: { nodeId: 'split-primary', label: 'Primary column', styleControls: ['gap', 'background', 'color', 'border', 'radius', 'paddingBlock', 'paddingInline'] },
    secondary: { nodeId: 'split-secondary', label: 'Secondary column', styleControls: ['gap', 'background', 'color', 'border', 'radius', 'paddingBlock', 'paddingInline'] }
  },
  variantAxes: {
    ratio: {
      label: 'Proportions',
      default: 'equal',
      options: {
        equal: { label: 'Equal (1:1)' },
        'wide-left': { label: 'Wide left (2:1)', styles: { inner: { base: { gridTemplate: 'minmax(0, 2fr) minmax(0, 1fr)' } } } },
        'wide-right': { label: 'Wide right (1:2)', styles: { inner: { base: { gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr)' } } } },
        // A text column beside a picture, a little wider than the picture.
        'wider-left': { label: 'Wider left (3:2)', styles: { inner: { base: { gridTemplate: 'minmax(0, 3fr) minmax(0, 2fr)' } } } },
        'wider-right': { label: 'Wider right (2:3)', styles: { inner: { base: { gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)' } } } }
      }
    },
    tone: toneAxis([]),
    // One hairline between the columns, in the ground's own ink so it reads on every tone. Side by side it is Primary's
    // end edge, which the row stretches to its full height (a pinned Secondary keeps its own height, so it can stick),
    // with the gutter split evenly either side of it; stacked, it runs across under Primary, a step closer either side so
    // what follows it does not drift away.
    divider: {
      label: 'Divider',
      default: 'none',
      options: {
        none: { label: 'None' },
        line: {
          label: 'Hairline between',
          styles: {
            inner: { phone: { rowGap: tok('space.lg') }, tablet: { align: 'stretch', columnGap: tok('space.xl') }, desktop: { align: 'stretch', columnGap: tok('space.xl') } },
            'split-primary': {
              phone: { borderBlockEnd: SPLIT_HAIRLINE, paddingBlockEnd: tok('space.lg') },
              tablet: { borderInlineEnd: SPLIT_HAIRLINE, paddingInlineEnd: tok('space.xl') },
              desktop: { borderInlineEnd: SPLIT_HAIRLINE, paddingInlineEnd: tok('space.xl') }
            }
          }
        }
      }
    },
    sticky: {
      label: 'Secondary column',
      default: 'flow',
      options: {
        flow: { label: 'Scrolls with the page' },
        // From tablet up, below the site's sticky header while a taller Primary column scrolls past.
        'pin-secondary': { label: 'Stays in view (sticky)', styles: { 'split-secondary': { tablet: STICKY_BELOW_HEADER, desktop: STICKY_BELOW_HEADER } } }
      }
    }
  },
  // The page tool cannot fill named slots, so a small model is offered this only once the project has it.
  fullListingOnly: true,
  build: (b) =>
    sectionShell(
      b,
      [
        b.el('split-primary', 'div', { name: 'Primary column', styles: splitColumn }, [b.slot('primary-slot', 'primary', { name: 'Primary' })]),
        b.el('split-secondary', 'div', { name: 'Secondary column', styles: splitColumn }, [b.slot('secondary-slot', 'secondary', { name: 'Secondary' })])
      ],
      // Column sizes set for all sizes apply from tablet up; the one column is the phone's. Stacked columns sit a step
      // closer than the gutter between them side by side.
      { inner: { base: { layout: 'grid', columns: 1, gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', align: 'start', rowGap: tok('space.xl'), columnGap: tok('space.2xl') } } }
    )
});
