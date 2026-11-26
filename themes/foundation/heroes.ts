import type { PropSchema } from '@shared/types';
import { P, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

const actions = (b: import('@catalogue/dsl').TreeBuilder, align: 'start' | 'center') =>
  b.el('actions', 'div', { name: 'Actions', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), justify: align, marginBlockStart: tok('space.sm') } } }, [
    b.link('primary', { $prop: 'primaryLink' }, { $prop: 'primaryLabel' }, 'primary', { name: 'Primary button', when: { $prop: 'primaryLabel' } }),
    b.link('secondary', { $prop: 'secondaryLink' }, { $prop: 'secondaryLabel' }, 'secondary', { name: 'Secondary button', when: { $prop: 'secondaryLabel' } })
  ]);

/**
 * The split hero's actions: on a phone, full-width buttons stacked in one column, so two labels never wrap into
 * buttons of uneven widths; from tablet up (both scopes: they are exclusive), a row of buttons sized to their labels.
 */
const splitActions = (b: import('@catalogue/dsl').TreeBuilder) =>
  b.el(
    'actions',
    'div',
    {
      name: 'Actions',
      collapseEmpty: true,
      styles: {
        base: { layout: 'stack', align: 'stretch', width: 'fill', gap: tok('space.sm'), marginBlockStart: tok('space.lg') },
        // Breakpoint scopes are exclusive, so the row is set for both.
        tablet: { layout: 'row', wrap: true, align: 'center', justify: 'start' },
        desktop: { layout: 'row', wrap: true, align: 'center', justify: 'start' }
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

export const heroCentered = managed({
  componentId: 'hero.centered',
  name: 'Centered hero',
  description: 'A centered introduction with a large heading, supporting copy and up to two actions.',
  category: 'hero',
  tags: ['hero', 'banner', 'intro', 'headline', 'landing', 'top'],
  icon: 'text-align-center',
  properties: heroProps,
  parts: heroParts,
  variantAxes: { tone: toneAxis(['lead'], {
    brand: { label: 'Brand', styles: { root: { base: { background: tok('color.brand'), color: tok('color.on-brand') } }, eyebrow: { base: { color: tok('color.on-brand'), opacity: 0.8 } }, lead: { base: { color: tok('color.on-brand'), opacity: 0.85 } }, primary: { base: { background: tok('color.on-brand'), color: tok('color.brand-strong') } } } }
  }) },
  build: (b) =>
    sectionShell(
      b,
      [
        b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'center', textAlign: 'center', maxWidth: '880px', marginInline: 'auto' } } }, [
          b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
          b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.display') } }),
          b.text('lead', 'p', { $prop: 'lead' }, { name: 'Supporting text', when: { $prop: 'lead' }, styles: { textStyle: tok('text.lead'), ...mutedStyles, maxWidth: '640px' } }),
          actions(b, 'center')
        ])
      ],
      { root: { base: { paddingBlock: 'clamp(5rem, 3.5rem + 7vw, 10rem)' } } }
    ),
  examples: [{ description: 'Home page introduction for a design studio', props: { heading: 'Spaces that feel like home', primaryLabel: 'Book a consultation' } }]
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
            splitActions(b)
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
