/**
 * Process steps (`content.steps`), from PageSugar's `process-steps-01`: a "How it works" section whose steps sit in one
 * row from desktop, each hung from a ringed marker, with a hairline running from each marker to the next.
 *
 * The markers show each step's icon (PageSugar's "icons" numbering) rather than its number: no binding or style can
 * show an item's position in its list (docs/builder-gaps.md §8). The ordered list still gives a screen reader the
 * order; once the gap closes, numbered markers become the default and the icon an option.
 *
 * Why this exists beside Steps with pictures (`content.steps-media`): that section is interactive (one step open at a
 * time, its picture beside the list) and needs a picture for every step. This one is a plain ordered list with every
 * step in view at once, no pictures and no state, for the far commoner case of a clinic's first visit, a plumber's
 * quote or a charity's referral: a short sequence a visitor should take in at a glance, and that prints whole.
 */
import { tokenVar } from '@shared/styles';
import { P, item, prop, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { headingBlock, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/** The marker's diameter. The rule's insets and the title's offset beside it are worked out from it. */
const MARKER = '40px';
/** The gap between the steps in a row, which the rule crosses to reach the marker before it. */
const ROW_GAP = 'space.xl';
/** How far the rule stops short of each marker. */
const RULE_CLEAR = 'space.xs';

const v = (token: string) => `var(${tokenVar(token)})`;
/** A hairline in the ground's own ink, so the ring and the rule read on every tone. */
const HAIRLINE = 'color-mix(in srgb, currentColor 16%, transparent)';

/**
 * In a column (phones, tablets, and the split layout), the title's first line sits level with the marker's centre
 * however many lines it wraps to. Custom CSS because lengths cannot be `lh` (docs/builder-gaps.md).
 */
const TITLE_BESIDE_MARKER = `margin-block-start: calc((${MARKER} - 1lh) / 2)`;

/**
 * The rule into each step: drawn inside the step, before its marker, reaching back across the gap to the marker of
 * the step before it. Its start margin pulls it back by one column and the gap (percentages are of the step's own
 * width, which is every column's width); the first step's rule falls before the list's start edge, where the list
 * clips it, so a row of any length shows exactly one rule between each pair of markers and none at either end. All
 * logical lengths, so a right-to-left page draws it the other way.
 */
const RULE = {
  hidden: false,
  flexShrink: 0,
  height: '1px',
  width: `calc(100% + ${v(ROW_GAP)} - ${MARKER} - 2 * ${v(RULE_CLEAR)})`,
  marginInlineStart: `calc(-100% - ${v(ROW_GAP)} + ${MARKER} + ${v(RULE_CLEAR)})`,
  marginInlineEnd: tok(RULE_CLEAR),
  background: HAIRLINE
} as const;

/**
 * From desktop, the split layout: a column of steps beside the heading group. The first row is as tall as the heading
 * group and the second takes the rest, so the button sits under the heading group however long the steps run.
 */
const SPLIT = { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)', align: 'start', columnGap: tok('space.3xl'), customCss: 'grid-template-rows: auto 1fr' } as const;

/** The shared tones. The marker's icon is a small mark in the brand colour, so on the dark tone it takes the accent, as eyebrows do. */
function stepsTone() {
  const axis = toneAxis(['lead', 'step-text']);
  const inverse = axis.options.inverse;
  return { ...axis, options: { ...axis.options, inverse: { ...inverse, styles: { ...inverse.styles, marker: { base: { color: tok('color.accent') } } } } } };
}

export const processSteps = managed({
  componentId: 'content.steps',
  name: 'Process steps',
  description:
    '"How it works" steps in order, each with an icon, a title and a short description, in a row joined by a hairline from desktop and a column on phones, with an optional closing button. Every step is always in view; for a step-by-step tour with a picture per step use Steps with pictures.',
  category: 'content',
  tags: ['steps', 'process', 'how it works', 'timeline', 'sequence', 'onboarding', 'what happens next', 'stages'],
  icon: 'list-ordered',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'How it works'),
      heading: P.str('Heading', 'What happens after you get in touch'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Four steps from a first call to a finished room. Each has a fixed fee, agreed before it starts.')
    }),
    steps: P.list(
      'Steps',
      'Step',
      {
        icon: P.icon('Icon', 'circle-check'),
        title: P.str('Title', 'Step'),
        description: P.text('Description', 'Say what happens at this step and what the client gets from it.')
      },
      [
        { icon: 'phone', title: 'A short call', description: 'Fifteen minutes on the phone about your rooms, your timing and a rough budget.' },
        { icon: 'ruler', title: 'A visit to your home', description: 'Two hours at a fixed fee. We measure, listen and leave you a written list of priorities.' },
        { icon: 'pen-tool', title: 'Design and drawings', description: 'Six to ten weeks of plans, finishes and focused reviews, ending in drawings a builder can price.' },
        { icon: 'house', title: 'Build and handover', description: 'We manage the trades, send a short update every week and walk you through the finished rooms.' }
      ],
      { titleField: 'title', min: 2, max: 6 }
    ),
    ...P.group('Action', {
      actionLabel: P.str('Action label', 'Book a home visit'),
      actionLink: P.link('Action link')
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    marker: { nodeId: 'marker', label: 'Marker', styleControls: ['color', 'background', 'border'] },
    stepTitle: { nodeId: 'step-title', label: 'Step title', styleControls: ['textStyle', 'color'] },
    stepText: { nodeId: 'step-text', label: 'Step description', styleControls: ['textStyle', 'color'] },
    action: { nodeId: 'action', label: 'Action' }
  },
  variantAxes: {
    tone: stepsTone(),
    layout: layoutAxis({
      default: { label: 'Steps in a row' },
      // PageSugar's vertical orientation: from desktop the steps run down a column beside the heading group, for six
      // steps or long descriptions that a row would squeeze. The button stays under the heading group.
      split: {
        label: 'Heading beside steps',
        styles: {
          inner: { desktop: SPLIT },
          steps: { desktop: { layout: 'stack', gap: tok('space.xl'), rowSpan: '2', overflow: 'visible' } },
          step: { desktop: { layout: 'row', align: 'start', gap: tok('space.md') } },
          'step-body': { desktop: { layout: 'stack' } },
          rule: { desktop: { hidden: true } },
          'step-title': { desktop: { customCss: TITLE_BESIDE_MARKER } }
        }
      }
    })
  },
  examples: [
    {
      description: "A physiotherapy clinic's first visit, step by step",
      props: {
        eyebrow: 'New patients',
        heading: 'Your first visit, step by step',
        lead: 'No referral needed. Most first visits are booked within the week.',
        steps: [
          { icon: 'calendar', title: 'Book online or call', description: 'Choose a time that suits you. Early and evening slots on weekdays.' },
          { icon: 'mail', title: 'Fill in a short form', description: 'We email it the day before, so your appointment starts with you, not paperwork.' },
          { icon: 'stethoscope', title: 'Assessment and treatment', description: 'Forty-five minutes: we find the cause, start treatment and agree a plan.' }
        ],
        actionLabel: 'Book a first visit'
      }
    }
  ],
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el(
        'steps',
        'ol',
        {
          name: 'Steps',
          collapseEmpty: true,
          styles: {
            // A column of steps, each marker beside its words.
            base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0px' },
            // From desktop, one row however many steps there are: each step is a column of equal width, and its marker,
            // title and description are three rows it shares with the others (a subgrid), so every title starts on one
            // line and every description on the next, whatever the titles' lengths. The list clips the first step's
            // rule (see RULE), which falls before its start edge.
            desktop: {
              layout: 'grid',
              columnGap: tok(ROW_GAP),
              rowGap: '0',
              overflow: 'hidden',
              customCss: 'grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-template-rows: repeat(3, auto)'
            }
          }
        },
        [
          b.repeat('step-items', 'steps', [
            b.el(
              'step',
              'li',
              {
                name: 'Step',
                styles: {
                  base: { layout: 'row', align: 'start', gap: tok('space.md'), minWidth: '0px' },
                  desktop: { layout: 'grid', columns: 1, rowGap: '0', customCss: 'grid-template-rows: subgrid; grid-row: span 3' }
                }
              },
              [
                b.el('marker-row', 'div', { name: 'Marker row', styles: { layout: 'row', align: 'center', flexShrink: 0 } }, [
                  // Decorative: the list itself tells a screen reader the order, and the rule is a picture of it.
                  b.el('rule', 'div', { name: 'Rule', styles: { base: { hidden: true }, desktop: RULE } }, []),
                  // The marker repeats the list's order with the step's own icon; decorative, so it is not read out.
                  b.el(
                    'marker',
                    'div',
                    {
                      name: 'Marker',
                      styles: {
                        layout: 'row',
                        align: 'center',
                        justify: 'center',
                        flexShrink: 0,
                        width: MARKER,
                        minHeight: MARKER,
                        radius: tok('radius.pill'),
                        border: `1px solid ${HAIRLINE}`,
                        color: tok('color.brand'),
                        fontSize: '1rem'
                      }
                    },
                    [b.icon('marker-icon', item('icon'), { name: 'Icon' })]
                  )
                ]),
                b.el(
                  'step-body',
                  'div',
                  {
                    name: 'Step text',
                    styles: {
                      base: { layout: 'stack', flexGrow: 1, minWidth: '0px' },
                      desktop: { layout: 'grid', columns: 1, rowGap: '0', customCss: 'grid-template-rows: subgrid; grid-row: span 2' }
                    }
                  },
                  [
                    b.text('step-title', 'h3', item('title'), {
                      name: 'Title',
                      styles: {
                        base: { textStyle: tok('text.h3') },
                        phone: { customCss: TITLE_BESIDE_MARKER },
                        tablet: { customCss: TITLE_BESIDE_MARKER },
                        desktop: { marginBlockStart: tok('space.lg') }
                      }
                    }),
                    b.text('step-text', 'p', item('description'), {
                      name: 'Description',
                      when: item('description'),
                      styles: { ...mutedStyles, maxWidth: '30em', marginBlockStart: tok('space.xs') }
                    })
                  ]
                )
              ]
            )
          ])
        ]
      ),
      // The section's one filled button, under the steps (under the heading group in the split layout), as wide as the
      // phone on a phone so a long label never wraps into a lopsided button.
      b.link('action', prop('actionLink'), prop('actionLabel'), 'primary', {
        name: 'Action',
        when: prop('actionLabel'),
        // A step closer to the steps than the steps are to the heading group: it closes the list rather than starting
        // a group of its own.
        styles: { base: { width: 'fit', marginBlockStart: `calc(${v('space.xl')} - ${v('space.2xl')})` }, phone: { width: 'fill' } }
      })
    ])
});
