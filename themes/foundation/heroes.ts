import type { PropSchema } from '@shared/types';
import { P, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/**
 * A hero's actions: on a phone, full-width buttons stacked in one column, so two labels never wrap into buttons of
 * uneven widths; from tablet up (both scopes: they are exclusive), a row of buttons sized to their labels, on the start
 * edge (the split hero) or centred (the centred hero).
 */
const heroActions = (b: import('@catalogue/dsl').TreeBuilder, opts: { justify?: 'start' | 'center'; gapBefore?: string } = {}) =>
  b.el(
    'actions',
    'div',
    {
      name: 'Actions',
      collapseEmpty: true,
      styles: {
        base: { layout: 'stack', align: 'stretch', width: 'fill', gap: tok('space.sm'), marginBlockStart: tok(opts.gapBefore ?? 'space.lg') },
        // Breakpoint scopes are exclusive, so the row is set for both.
        tablet: { layout: 'row', wrap: true, align: 'center', justify: opts.justify ?? 'start' },
        desktop: { layout: 'row', wrap: true, align: 'center', justify: opts.justify ?? 'start' }
      }
    },
    [
      b.link('primary', { $prop: 'primaryLink' }, { $prop: 'primaryLabel' }, 'primary', { name: 'Primary button', when: { $prop: 'primaryLabel' }, styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } }),
      b.link('secondary', { $prop: 'secondaryLink' }, { $prop: 'secondaryLabel' }, 'secondary', { name: 'Secondary button', when: { $prop: 'secondaryLabel' }, styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } })
    ]
  );

const heroProps = {
  ...P.group('Text', {
    eyebrow: P.str('Eyebrow', 'Independent studio'),
    heading: P.str('Heading', 'Thoughtful work for people who care about the details'),
    headingLevel: headingLevel('h1'),
    lead: P.text('Supporting text', 'We help small teams plan, design and deliver projects that feel considered from the first conversation to the final handover.')
  }),
  ...P.group('Actions', {
    primaryLabel: P.str('Primary button label', 'Start a project'),
    primaryLink: P.link('Primary button link'),
    secondaryLabel: P.str('Secondary button label', 'See our work'),
    secondaryLink: P.link('Secondary button link')
  })
};

/** A shared property with a default of the component's own. */
const withDefault = (prop: PropSchema, value: string): PropSchema => ({ ...prop, default: value } as PropSchema);

const heroParts = {
  root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background', 'color', 'minHeight'] },
  container: { nodeId: 'inner', label: 'Container', styleControls: ['maxWidth', 'gap', 'align'] },
  eyebrow: { nodeId: 'eyebrow', label: 'Eyebrow', styleControls: ['textStyle', 'color'] },
  heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color', 'maxWidth', 'textAlign'] },
  lead: { nodeId: 'lead', label: 'Supporting text', styleControls: ['textStyle', 'color', 'maxWidth'] },
  actions: { nodeId: 'actions', label: 'Actions', styleControls: ['gap', 'justify'] }
};

/**
 * The centred hero is a type-only opener (PageSugar's hero-text-first-01): one display headline held to a two-line
 * measure, a lead at a reading measure, the actions, and an optional note under them for the practical detail a
 * visitor wants before they click (a fee, opening hours, who it is for). Its one move is scale: nothing competes with
 * the headline, and every line below it steps down in size and weight and groups by proximity.
 */
export const heroCentered = managed({
  componentId: 'hero.centered',
  name: 'Centered hero',
  description: 'A type-only introduction: a large heading, supporting copy, up to two actions and an optional note under them. Centred, or aligned to the start edge.',
  category: 'hero',
  tags: ['hero', 'banner', 'intro', 'headline', 'landing', 'top'],
  icon: 'text-align-center',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Interior design studio'),
      heading: P.str('Heading', 'Designed for living in, not just for photographs'),
      headingLevel: headingLevel('h1'),
      lead: P.text('Supporting text', 'We plan homes and small workplaces around the way you use them, with fixed fees and drawings your builder can price.')
    }),
    ...P.group('Actions', {
      primaryLabel: P.str('Primary button label', 'Book a consultation'),
      primaryLink: P.link('Primary button link'),
      secondaryLabel: P.str('Secondary button label', 'See recent projects'),
      secondaryLink: P.link('Secondary button link'),
      note: P.str('Note', 'The first consultation is free, at the studio or on site.', {
        description: 'A short line under the buttons with the practical detail a visitor wants before they click: a fee, opening hours, who it is for. Leave it empty to hide it.'
      })
    })
  },
  parts: {
    ...heroParts,
    note: { nodeId: 'note', label: 'Note', styleControls: ['textStyle', 'color', 'maxWidth'] }
  },
  variantAxes: {
    tone: toneAxis(['lead', 'note'], {
      // On the brand ground every line takes the ground's own ink (the on-brand pair the theme checks), never an
      // opacity; size and weight keep the hierarchy. The buttons take the ground's colours, and their hover, from the
      // theme's stylesheet.
      brand: {
        label: 'Brand',
        styles: {
          root: { base: { background: tok('color.brand'), color: tok('color.on-brand') } },
          eyebrow: { base: { color: tok('color.on-brand') } },
          lead: { base: { color: tok('color.on-brand') } },
          note: { base: { color: tok('color.on-brand') } }
        }
      }
    }),
    layout: layoutAxis({
      default: { label: 'Centred' },
      // PageSugar's default: every line on the section's start edge, which suits a longer lead or headline.
      start: {
        label: 'Start-aligned',
        styles: {
          content: { base: { align: 'start', textAlign: 'start' } },
          actions: { tablet: { justify: 'start' }, desktop: { justify: 'start' } }
        }
      }
    })
  },
  build: (b) =>
    sectionShell(
      b,
      [
        // Spacing groups by proximity: the eyebrow sits on the heading, the lead a step further, the actions furthest,
        // and the note close under the actions it qualifies. Each line carries its own measure, in em so it keeps its
        // shape at every size.
        b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'center', textAlign: 'center' } } }, [
          b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
          // Two balanced lines of display type for a headline of up to about sixty characters, and no slab for a longer one.
          b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.display'), maxWidth: '15em' } }),
          b.text('lead', 'p', { $prop: 'lead' }, { name: 'Supporting text', when: { $prop: 'lead' }, styles: { base: { textStyle: tok('text.lead'), ...mutedStyles, maxWidth: '32em', marginBlockStart: tok('space.xs') }, desktop: { marginBlockStart: tok('space.md') } } }),
          heroActions(b, { justify: 'center', gapBefore: 'space.xl' }),
          b.text('note', 'p', { $prop: 'note' }, { name: 'Note', when: { $prop: 'note' }, styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '34em', marginBlockStart: tok('space.md') } })
        ])
      ],
      { root: { base: { paddingBlock: 'clamp(5rem, 3.5rem + 7vw, 10rem)' } } }
    ),
  examples: [
    { description: 'Home page introduction for a design studio', props: { heading: 'Spaces that feel like home', primaryLabel: 'Book a consultation' } },
    {
      description: 'Home page introduction for a dental practice',
      props: {
        eyebrow: 'Harbour Street Dental',
        heading: 'A dentist that runs on time',
        lead: 'Check-ups, hygiene visits and same-day emergency appointments for adults and children.',
        primaryLabel: 'Book an appointment',
        secondaryLabel: 'See treatment prices',
        note: 'Open until 8 pm on weekdays and on Saturday mornings.'
      }
    }
  ]
});

export const heroSplit = managed({
  componentId: 'hero.split',
  name: 'Split hero',
  description: 'Heading, supporting copy and actions beside a large image. The image side can be swapped.',
  category: 'hero',
  tags: ['hero', 'banner', 'image', 'media', 'split', 'intro', 'photo'],
  icon: 'panel-right',
  // Its own defaults: a split hero is placed first on a home page, so what it says before anyone edits it names an
  // offer and a next step rather than a sentiment.
  properties: {
    ...heroProps,
    eyebrow: withDefault(heroProps.eyebrow, 'Interior design studio'),
    heading: withDefault(heroProps.heading, 'Calm, considered rooms for the way you actually live'),
    lead: withDefault(heroProps.lead, 'We plan, design and furnish homes and small workplaces, from the first measured drawing to the last cushion.'),
    primaryLabel: withDefault(heroProps.primaryLabel, 'Book a consultation'),
    secondaryLabel: withDefault(heroProps.secondaryLabel, 'See recent projects'),
    ...P.group('Media', { image: P.image('Image', 'A calm, light-filled studio workspace') })
  },
  parts: {
    ...heroParts,
    media: { nodeId: 'media', label: 'Image', styleControls: ['aspectRatio', 'radius', 'shadow'] }
  },
  variantAxes: {
    tone: toneAxis(['lead']),
    layout: layoutAxis({
      default: { label: 'Image last' },
      // The picture keeps the wider column on whichever side it takes.
      'media-start': { label: 'Image first', styles: { 'media-wrap': { desktop: { order: -1 } }, grid: { desktop: { gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)' } } } }
    })
  },
  build: (b) =>
    sectionShell(b, [
      b.el(
        'grid',
        'div',
        {
          name: 'Layout',
          styles: {
            base: { layout: 'grid', columns: 1, gap: tok('space.2xl'), align: 'center' },
            // Copy in the narrower column and the picture in the wider one, so the copy's measure sets its width
            // and no dead band opens between them.
            desktop: { gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', gap: tok('space.3xl') }
          }
        },
        [
          // Spacing groups by proximity: the eyebrow sits on the heading, the lead a step further, the actions furthest.
          b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'start' } } }, [
            b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
            b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h1') } }),
            b.text('lead', 'p', { $prop: 'lead' }, { name: 'Supporting text', when: { $prop: 'lead' }, styles: { base: { textStyle: tok('text.lead'), ...mutedStyles, maxWidth: '560px', marginBlockStart: tok('space.xs') }, desktop: { marginBlockStart: tok('space.sm') } } }),
            heroActions(b)
          ]),
          b.el('media-wrap', 'figure', { name: 'Media' }, [
            // Landscape, so the section fits a laptop screen; a hairline in the text colour keeps a pale photo's edge
            // and a faint fill holds the frame while the image loads, in every tone.
            b.image('media', { $prop: 'image' }, { name: 'Image', styles: { aspectRatio: '4/3', radius: tok('radius.lg'), objectFit: 'cover', shadow: tok('shadow.md'), border: '1px solid color-mix(in srgb, currentColor 9%, transparent)', background: 'color-mix(in srgb, currentColor 4%, transparent)' } })
          ])
        ]
      )
    ])
});

export const pageIntro = managed({
  componentId: 'intro.page',
  name: 'Page introduction',
  description: 'A compact title and description for the top of inner pages.',
  category: 'hero',
  tags: ['intro', 'title', 'page header', 'heading', 'inner page'],
  icon: 'heading-1',
  properties: {
    eyebrow: P.str('Eyebrow', 'About us'),
    heading: P.str('Heading', 'A small team with a long view'),
    headingLevel: headingLevel('h1'),
    lead: P.text('Description', 'Learn how we work, what we value and the people behind every project.')
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    eyebrow: { nodeId: 'eyebrow', label: 'Eyebrow', styleControls: ['textStyle', 'color'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    lead: { nodeId: 'lead', label: 'Description', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: toneAxis(['lead'], {}, 'muted') },
  build: (b) =>
    sectionShell(
      b,
      [
        // Grouped as every section heading is: the eyebrow on the heading, the description a step further.
        b.el('content', 'div', { name: 'Content', styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '780px' } } }, [
          b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
          b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h1') } }),
          b.text('lead', 'p', { $prop: 'lead' }, { name: 'Description', when: { $prop: 'lead' }, styles: { base: { textStyle: tok('text.lead'), ...mutedStyles, maxWidth: '640px', marginBlockStart: tok('space.xs') }, desktop: { marginBlockStart: tok('space.md') } } })
        ])
      ],
      { root: { base: { paddingBlock: 'clamp(3.5rem, 2.5rem + 4vw, 6rem)' } } }
    )
});
