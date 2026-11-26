import { NO_LINK, P, TreeBuilder, eq, item, prop, tok, uiState } from '@catalogue/dsl';
import { tokenVar } from '@shared/styles';
import { FOUNDATION } from './pack';
import { headingBlock, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';
import { SAMPLE_CONTACT } from '@shared/sample-contact';

const { managed } = FOUNDATION;

/** A hairline in the ink of whatever ground it sits on, so it reads on every tone. */
const HAIRLINE = '1px solid color-mix(in srgb, currentColor 14%, transparent)';

/**
 * A plan card, shared by both pricing sections, ported from PageSugar's `pricing-grid-01`. Four rows: the name (with the
 * recommended plan's badge) and its description, the price, the features and the button. From desktop, where cards
 * share a row, each card is a subgrid of the list's rows (Custom CSS: there is no row template in the vocabulary,
 * docs/builder-gaps.md), so across one row of cards the prices start on one line and the buttons share a baseline
 * however long the descriptions and lists run.
 *
 * The recommended plan, the one with a badge, is the section's one elevation: a brand hairline and the medium shadow
 * drawn by a layer behind its content, which is there only while it has a badge, and its button is the only filled one.
 * Every other plan's button is a secondary. So exactly one primary shows when exactly one plan carries a badge.
 *
 * Spacing inside a card: 8 (name to description), 24 (the rows), 32 (the card's padding from tablet up, and the
 * features' and button's distance from what is above, with their own 8).
 */
function planCard(b: TreeBuilder, prices: string[]): string {
  return b.el(
    'plan',
    'li',
    {
      name: 'Plan card',
      styles: {
        base: {
          layout: 'grid',
          columns: 1,
          gap: tok('space.lg'),
          paddingBlock: tok('space.lg'),
          paddingInline: tok('space.lg'),
          position: 'relative',
          background: tok('color.surface'),
          color: tok('color.text'),
          border: tok('border.default'),
          radius: tok('radius.lg'),
          // Isolated, so the recommended plan's lift (below, at the back) sits behind the card's content and never
          // covers its button.
          customCss: 'isolation: isolate'
        },
        tablet: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') },
        // From desktop, where cards share a row, four rows of the list's grid, so the rows line up across cards. Below
        // it each card stands alone, so a plan with no features closes up instead of keeping an empty row.
        desktop: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), customCss: 'grid-row: span 4; grid-template-rows: subgrid; isolation: isolate' }
      }
    },
    [
      // Out of the flow, so it takes no row. It lies over the card's own border, at the back: its brand hairline
      // replaces the card's, and its shadow (none in a theme without shadows) lies outside the card.
      b.el('plan-lift', 'span', {
        name: 'Recommended outline',
        when: item('badge'),
        styles: { position: 'absolute', inset: '-1px', zIndex: -1, radius: tok('radius.lg'), border: `1px solid var(${tokenVar('color.brand')})`, shadow: tok('shadow.md') }
      }, []),
      b.el('plan-head', 'div', { name: 'Plan header', styles: { layout: 'stack', gap: tok('space.xs') } }, [
        b.el('plan-title-row', 'div', { name: 'Title row', styles: { layout: 'row', wrap: true, justify: 'space-between', align: 'center', gap: tok('space.xs') } }, [
          b.text('plan-name', 'h3', item('name'), { name: 'Name', styles: { textStyle: tok('text.h3') } }),
          // A quiet outlined label: the lift and the filled button already single the plan out.
          b.text('badge', 'span', item('badge'), {
            name: 'Badge',
            when: item('badge'),
            styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), paddingBlock: tok('space.2xs'), paddingInline: tok('space.xs'), radius: tok('radius.pill'), border: '1px solid color-mix(in srgb, currentColor 28%, transparent)' }
          })
        ]),
        b.text('plan-text', 'p', item('description'), { name: 'Description', when: item('description'), styles: { ...mutedStyles, textStyle: tok('text.small') } })
      ]),
      ...prices,
      b.rich('features', item('features'), { name: 'Features', when: item('features'), styles: { textStyle: tok('text.small'), marginBlockStart: tok('space.xs') } }),
      // The button keeps the fourth row from desktop, level with its neighbours' even when the features are left out.
      // Full width on a phone and in a narrow desktop card; sized to its label in a tablet's wide single card.
      b.el('plan-actions', 'div', { name: 'Action', when: item('actionLabel'), styles: { base: { layout: 'stack', align: 'stretch', marginBlockStart: tok('space.xs') }, tablet: { align: 'start' }, desktop: { customCss: 'grid-row: 4' } } }, [
        b.link('plan-action', item('actionLink'), item('actionLabel'), 'primary', { name: 'Recommended plan’s button', when: item('badge'), styles: { base: { width: 'fill' }, tablet: { width: 'fit' } } }),
        b.link('plan-action-secondary', item('actionLink'), item('actionLabel'), 'secondary', { name: 'Button', unless: item('badge'), styles: { base: { width: 'fill' }, tablet: { width: 'fit' } } })
      ])
    ]
  );
}

/**
 * The plans' list. One column of full-width cards on a phone and tablet, so three plans never leave one alone on a
 * tablet row and no narrow column is stranded at the start of a wide frame; from desktop up as many columns as fit, three at most in the content width, so two plans share the
 * row instead of leaving a third column empty.
 */
function planGrid(b: TreeBuilder, cards: string[]): string {
  return b.el(
    'grid',
    'ul',
    {
      name: 'Grid',
      styles: {
        base: { layout: 'grid', columns: 1, gap: tok('space.lg') },
        desktop: { gridTemplate: 'repeat(auto-fit, minmax(18rem, 1fr))' }
      }
    },
    [b.repeat('plan-items', 'plans', cards)]
  );
}

/**
 * A plan's price, ported from PageSugar's `price-display-01` at its large size: an optional word before the amount
 * (From), the amount set large in figures of one width so prices compare down a row of cards (Custom CSS: text tokens
 * carry no numeral style yet, docs/builder-gaps.md), then the period and a tax or billing note. Everything sits on the
 * amount's baseline, 8px apart, and the notes wrap as whole groups below it on a narrow card. The notes are at body size
 * in the muted ink (PageSugar's 16px for a plan card), large enough to read beside a 54px figure, quiet enough that the
 * amount leads; Japanese notes break between phrases, not inside a word. Shared by both pricing sections.
 */
const PRICE_ROW = { layout: 'row', align: 'baseline', columnGap: tok('space.xs'), rowGap: tok('space.2xs'), wrap: true } as const;
const PRICE_AMOUNT = { textStyle: tok('text.stat'), customCss: 'font-variant-numeric: tabular-nums' };
const PRICE_NOTE = { ...mutedStyles, textStyle: tok('text.body'), minWidth: '0', customCss: 'text-wrap: pretty; word-break: auto-phrase' };

/** What the badge does, said where an author types it. */
const BADGE = { ...P.str('Badge', ''), description: 'A short label such as Recommended. The plan with one is lifted and gets the filled button: give it to one plan.' };

export const pricing = managed({
  componentId: 'pricing.plans',
  name: 'Pricing',
  description: 'Simple static pricing plans with features and a call to action, the recommended plan lifted. There is no checkout.',
  category: 'conversion',
  tags: ['pricing', 'plans', 'packages', 'rates', 'fees', 'cost'],
  icon: 'tag',
  properties: {
    eyebrow: P.str('Eyebrow', 'Packages'),
    heading: P.str('Heading', 'Clear packages, fixed fees'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', 'Every fee is agreed in writing before work begins, and nothing is added without your say-so.'),
    plans: P.list(
      'Plans',
      'Plan',
      {
        name: P.str('Name', 'Plan'),
        pricePrefix: { ...P.str('Before the price', ''), description: 'A word before the amount, such as From, for a price that starts there.' },
        price: P.str('Price', '$0'),
        period: { ...P.str('Period', ''), description: 'What the price covers, such as per month or one visit.' },
        priceNote: { ...P.str('Price note', ''), description: 'A short qualifier after the period, such as plus GST or billed yearly.' },
        description: P.text('Description', ''),
        badge: BADGE,
        features: P.rich('Features', ['A feature'], { plainAs: 'check' }),
        actionLabel: P.str('Action label', 'Get started'),
        actionLink: P.link('Action link')
      },
      [
        { name: 'Consultation', price: '$350', period: 'one visit', description: 'Two hours in your home to explore ideas and priorities.', badge: '', features: ['Two-hour site visit', 'Written summary', 'Budget guidance'], actionLabel: 'Book a visit', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } },
        { name: 'Design', price: '$4,800', period: 'fixed fee', description: 'A complete design package, ready for builders to quote.', badge: 'Recommended', features: ['Concept and detailed design', 'Materials and finishes', 'Drawings for tender', 'Three review meetings'], actionLabel: 'Start a project', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } },
        { name: 'Full service', price: 'By quote', period: 'fixed after a visit', description: 'Design plus coordination through to handover.', badge: '', features: ['Everything in Design', 'Contractor coordination', 'Weekly site reports'], actionLabel: 'Talk to us', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } }
      ],
      { titleField: 'name', max: 6 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    plan: { nodeId: 'plan', label: 'Plan card', styleControls: ['background', 'border', 'radius', 'shadow'] },
    price: { nodeId: 'price', label: 'Price', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: toneAxis(['lead']) },
  examples: [
    { description: 'Two lawn-care plans for a garden service', props: { eyebrow: 'Garden care', heading: 'A tidy garden, every fortnight', plans: [{ name: 'Lawn', price: '$45', period: 'per visit', description: 'Mowing, edging and clippings taken away.', features: ['Fortnightly visits', 'Edges trimmed'], actionLabel: 'Book a first visit' }, { name: 'Lawn and beds', price: '$70', period: 'per visit', description: 'The lawn, plus weeding and pruning.', badge: 'Recommended', features: ['Everything in Lawn', 'Beds weeded', 'Seasonal pruning'], actionLabel: 'Book a first visit' }] } }
  ],
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      planGrid(b, [
        planCard(b, [
          b.el('price-row', 'p', { name: 'Price row', styles: PRICE_ROW }, [
            b.text('price-prefix', 'span', item('pricePrefix'), { name: 'Before the price', when: item('pricePrefix'), styles: PRICE_NOTE }),
            b.text('price', 'span', item('price'), { name: 'Price', styles: PRICE_AMOUNT }),
            b.text('period', 'span', item('period'), { name: 'Period', when: item('period'), styles: PRICE_NOTE }),
            b.text('price-note', 'span', item('priceNote'), { name: 'Price note', when: item('priceNote'), styles: PRICE_NOTE })
          ])
        ])
      ])
    ])
});

/**
 * A plan card's price and its billing note for one period, shown while the billing switch chooses that period. A plan
 * without a price for the period shows none (never a made-up one), and nothing at all without a note either.
 */
function periodPrice(b: TreeBuilder, period: 'monthly' | 'annual') {
  return b.el(`${period}-price-row`, 'p', { name: period === 'monthly' ? 'Monthly price' : 'Annual price', when: eq(uiState('billing'), period), collapseEmpty: true, styles: PRICE_ROW }, [
    b.text(`${period}-price`, 'span', item(`${period}Price`), { name: 'Price', when: item(`${period}Price`), styles: PRICE_AMOUNT }),
    b.text(`${period}-note`, 'span', item(`${period}Note`), { name: 'Billing note', when: item(`${period}Note`), styles: PRICE_NOTE })
  ]);
}

/**
 * Pricing with a billing switch, ported from PageSugar's `pricing-billing-toggle-01` onto the same plan cards as Pricing:
 * prices on one line across the cards, the recommended plan lifted. The move: the switch is one control, a quiet track
 * holding both periods, set on the heading's start edge where the eye goes next, with the period that is on marked by
 * the theme's chosen state. Switching changes only the prices and their notes, which share one row of the card, so
 * nothing below them moves.
 */
export const pricingToggle = managed({
  componentId: 'pricing.toggle',
  name: 'Pricing with billing switch',
  description: 'Subscription plans with a Monthly and Annual switch that changes every plan’s price and billing note, the recommended plan lifted. There is no checkout.',
  category: 'conversion',
  tags: ['pricing', 'plans', 'subscription', 'monthly', 'annual', 'yearly', 'billing', 'toggle', 'switch', 'membership'],
  icon: 'toggle-right',
  // Its plans, two periods' prices and the switch cost a small model's page tool about 1.1 KB: offered there once a
  // project has it.
  fullListingOnly: true,
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Memberships'),
      heading: P.str('Heading', 'Train on your schedule'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Pay month to month, or pay for the year and get two months free.')
    }),
    ...P.group('Billing switch', {
      monthlyLabel: P.str('Monthly button', 'Monthly'),
      annualLabel: P.str('Annual button', 'Annual'),
      switchLabel: { ...P.str('Switch name', 'Billing period'), description: 'What screen readers call the pair of buttons.' }
    }),
    plans: P.list(
      'Plans',
      'Plan',
      {
        name: P.str('Name', 'Plan'),
        description: P.text('Description', ''),
        badge: BADGE,
        monthlyPrice: P.str('Monthly price', ''),
        monthlyNote: P.str('Monthly billing note', 'per month'),
        annualPrice: P.str('Annual price', ''),
        annualNote: P.str('Annual billing note', 'per year'),
        features: P.rich('Features', ['A feature'], { plainAs: 'check' }),
        actionLabel: P.str('Action label', 'Get started'),
        actionLink: P.link('Action link')
      },
      [
        { name: 'Off-peak', description: 'Weekday daytime access for flexible schedules.', badge: '', monthlyPrice: '$29', monthlyNote: 'per month', annualPrice: '$290', annualNote: 'per year, billed once', features: ['Gym floor 9am – 4pm', 'Two classes a week', 'Locker and towel'], actionLabel: 'Join off-peak', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } },
        { name: 'Anytime', description: 'Every class and every hour we are open.', badge: 'Recommended', monthlyPrice: '$49', monthlyNote: 'per month', annualPrice: '$490', annualNote: 'per year, billed once', features: ['Open 5am – 11pm', 'Unlimited classes', 'One guest pass a month', 'Locker and towel'], actionLabel: 'Join anytime', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } },
        { name: 'Coached', description: 'Anytime access with a coach in your corner.', badge: '', monthlyPrice: '$119', monthlyNote: 'per month', annualPrice: '$1,190', annualNote: 'per year, billed once', features: ['Everything in Anytime', 'Two personal sessions a month', 'A training plan reviewed monthly'], actionLabel: 'Meet a coach', actionLink: { type: 'email', target: SAMPLE_CONTACT.email } }
      ],
      { titleField: 'name', max: 6 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    switch: { nodeId: 'switch', label: 'Billing switch', styleControls: ['gap', 'background', 'radius'] },
    grid: { nodeId: 'grid', label: 'Grid', styleControls: ['columns', 'gridAutoFlow', 'gridAutoRows', 'gap'] },
    plan: { nodeId: 'plan', label: 'Plan card', styleControls: ['background', 'border', 'radius', 'shadow'] }
  },
  state: {
    billing: { type: 'enum', label: 'Billing period', options: [{ value: 'monthly', label: 'Monthly' }, { value: 'annual', label: 'Annual' }], initial: 'monthly' }
  },
  variantAxes: { tone: toneAxis(['lead']) },
  examples: [
    { description: 'Pool memberships paid monthly or yearly', props: { eyebrow: 'Memberships', heading: 'Swim all year', monthlyLabel: 'Monthly', annualLabel: 'Yearly', plans: [{ name: 'Junior', monthlyPrice: '$19', monthlyNote: 'a month', annualPrice: '$190', annualNote: 'a year, paid once', features: ['Every public session'], actionLabel: 'Join as a junior' }, { name: 'Adult', badge: 'Recommended', monthlyPrice: '$38', monthlyNote: 'a month', annualPrice: '$380', annualNote: 'a year, paid once', features: ['Every public session', 'Lane swimming'], actionLabel: 'Join as an adult' }] } }
  ],
  build: (b) =>
    sectionShell(b, [
      // The switch a step below the heading group, on its start edge: what the visitor reads, then what they choose.
      b.el('top', 'div', { name: 'Heading and switch', styles: { layout: 'stack', gap: tok('space.xl'), align: 'start' } }, [
        headingBlock(b),
        // Two buttons that say which period is on, grouped and named for screen readers, in one quiet track: a fill
        // mixed from the ink, so it reads on every tone, with no outline of its own beside the buttons' edges. The
        // period that is on is filled, by the theme's segmented-control rule (base CSS: there is no selected-state
        // scope). Printed, the switch is left out: each price says which period it is for.
        b.el('switch', 'div', {
          name: 'Billing switch',
          ariaLabel: prop('switchLabel'),
          styles: {
            layout: 'row',
            wrap: true,
            gap: tok('space.2xs'),
            paddingBlock: tok('space.2xs'),
            paddingInline: tok('space.2xs'),
            radius: tok('radius.pill'),
            background: 'color-mix(in srgb, currentColor 5%, transparent)'
          }
        }, [
          // Each grows into the track's width when long labels wrap the pair onto two lines.
          b.link('monthly-button', NO_LINK, prop('monthlyLabel'), 'secondary', { name: 'Monthly button', stateAction: { state: 'billing', op: 'set', value: 'monthly' }, styles: { flexGrow: 1 } }),
          b.link('annual-button', NO_LINK, prop('annualLabel'), 'secondary', { name: 'Annual button', stateAction: { state: 'billing', op: 'set', value: 'annual' }, styles: { flexGrow: 1 } })
        ])
      ]),
      planGrid(b, [
        // Both periods' prices in one row of the card, so the card keeps four rows whichever shows (and both, where
        // no script runs).
        planCard(b, [b.el('prices', 'div', { name: 'Prices', styles: { layout: 'stack', gap: tok('space.xs') } }, [periodPrice(b, 'monthly'), periodPrice(b, 'annual')])])
      ])
    ])
});

/**
 * Questions and answers as one hairline list, ported from PageSugar's `faq-accordion-01`. The move: from desktop up the
 * heading group stands in a start rail and the questions fill the wide column beside it (1:2), hung from one hairline,
 * so a wide band never holds a narrow reading column in its middle. On a phone the rail stacks above the list.
 *
 * Each question spans its row with one glyph at the end, level with its first line (a mark one line tall, DESIGN §4),
 * quiet at rest and taking the text colour while the pointer is over the question. An open answer sits close under
 * its question (8px) and further from the next row (24px), so it reads as that question's, and is held to about 60
 * characters a line (30em). The rail and the list share flex growth (1 and 2), so a section whose heading group is cleared
 * gives the questions the whole row, and one with no questions gives the heading group the whole row.
 *
 * Spacing: 8 (eyebrow to heading, question to answer), 16 (heading to lead), 24 (a row's padding, the glyph's gap) and
 * the rail's gap (48 stacked, 72 beside).
 */
export const faq = managed({
  componentId: 'faq.list',
  name: 'FAQ',
  description: 'Frequently asked questions with accessible expandable answers, the heading beside the list on wide screens.',
  category: 'conversion',
  tags: ['faq', 'questions', 'answers', 'accordion', 'help', 'support'],
  icon: 'circle-question-mark',
  properties: {
    eyebrow: P.str('Eyebrow', 'Questions'),
    heading: P.str('Heading', 'What clients ask before we start'),
    headingLevel: headingLevel('h2'),
    lead: P.text('Supporting text', 'If yours is not here, email the studio and we will reply within two working days.'),
    items: P.list(
      'Questions',
      'Question',
      { question: P.required(P.str('Question', 'Question?')), answer: P.required(P.text('Answer', 'Answer.')) },
      [
        { question: 'What happens at a consultation visit?', answer: 'After a free first call, we spend two hours in your home, looking at the space and how you use it. Within the week you get a written summary and guidance on budget, for a fixed $350.' },
        { question: 'How long does a typical project take?', answer: 'Most design projects take six to ten weeks from the first meeting to final drawings. We agree a schedule with you at the start.' },
        { question: 'How are your fees calculated?', answer: 'We quote a fixed fee for each stage once we understand the scope, so you always know the cost before work begins.' },
        { question: 'Do you work outside the local area?', answer: 'Yes. We regularly work across the region and can arrange remote consultations for early planning.' },
        { question: 'Can you recommend builders?', answer: 'We work with a small group of trusted contractors and are happy to introduce them, or to work with your own builder.' }
      ],
      { titleField: 'question', max: 30 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    item: { nodeId: 'item', label: 'Question', styleControls: ['background', 'border', 'radius'] },
    question: { nodeId: 'question', label: 'Question text', styleControls: ['textStyle', 'color'] },
    answer: { nodeId: 'answer', label: 'Answer', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: toneAxis([], {
      // On the dark tone the lead, the answers and the glyph take the ground's own ink at full strength: a lighter tone
      // made with opacity is one no contrast pair checks. Size and weight keep them below the heading and questions.
      inverse: {
        label: 'Dark',
        styles: {
          root: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } },
          eyebrow: { base: { color: tok('color.accent') } },
          lead: { base: { color: tok('color.on-inverse') } },
          answer: { base: { color: tok('color.on-inverse') } },
          'toggle-icon': { base: { color: tok('color.on-inverse') }, 'base:groupHover': { color: tok('color.accent') } }
        }
      }
    })
  },
  examples: [
    { description: 'Questions a physiotherapy clinic is asked before a first visit', props: { eyebrow: 'First visits', heading: 'Before your first appointment', items: [{ question: 'Do I need a referral?', answer: 'No. You can book directly, and we will write to your doctor afterwards if you would like us to.' }, { question: 'What should I wear?', answer: 'Something you can move in. We may need to see the joint we are treating, so shorts help for knees and hips.' }] } }
  ],
  build: (b) => {
    const intro = headingBlock(b);
    // The rail: a third of the row beside the list from desktop up (flex growth 1 to the list's 2, from no basis).
    const introNode = b.nodes[intro];
    introNode.styles = { ...introNode.styles, desktop: { flexGrow: 1, width: '0', minWidth: '0' } };
    return sectionShell(
      b,
      [
        intro,
        b.el(
          'list',
          'div',
          {
            name: 'Questions',
            collapseEmpty: true,
            styles: { base: { layout: 'stack', gap: '0', border: '0', borderBlockStart: HAIRLINE }, desktop: { flexGrow: 2, width: '0', minWidth: '0' } }
          },
          [
            b.repeat('questions', 'items', [
              b.el('item', 'details', { name: 'Question' }, [
                b.el(
                  'summary',
                  'summary',
                  { name: 'Summary', interactionGroup: true, styles: { layout: 'row', justify: 'space-between', align: 'start', gap: tok('space.lg'), paddingBlock: tok('space.lg'), border: '0' } },
                  [
                    b.text('question', 'span', item('question'), { name: 'Question text', styles: { textStyle: tok('text.h3') } }),
                    // One line of the question's type tall, so the glyph stays level with the first line however the
                    // question wraps (Custom CSS: lengths have no lh unit, docs/builder-gaps.md).
                    b.el('toggle-mark', 'span', { name: 'Toggle mark', styles: { layout: 'row', align: 'center', textStyle: tok('text.h3'), flexShrink: 0, customCss: 'height: 1lh' } }, [
                      b.icon('toggle-icon', 'plus', { name: 'Toggle icon', styles: { base: { color: tok('color.muted'), fontSize: '1rem' }, 'base:groupHover': { color: tok('color.text') } } })
                    ])
                  ]
                ),
                // Pulled up under its question (24 - 16 = 8px), with the row's 24 below it.
                // An answer keeps the line breaks its author typed (Custom CSS: there is no white-space property).
                b.text('answer', 'p', item('answer'), { name: 'Answer', styles: { ...mutedStyles, maxWidth: '30em', marginBlockStart: `calc(var(${tokenVar('space.md')}) * -1)`, marginBlockEnd: tok('space.lg'), customCss: 'white-space: pre-line' } })
              ]),
              b.divider('item-divider', { name: 'Divider', styles: { border: '0', borderBlockStart: HAIRLINE } })
            ])
          ]
        )
      ],
      {
        inner: {
          base: { gap: tok('space.2xl') },
          desktop: { layout: 'row', align: 'start', gap: tok('space.3xl') }
        }
      }
    );
  }
});

/**
 * The call to action is the band a page closes on: one proposition, one thing to press. Ported from PageSugar's
 * `cta-section-01`. The move: a coloured band (the brand colour, or the dark tone) with the headline set a step above a
 * section title, one light-filled button as the only bright object on it, and the second action a text link with an
 * arrow, never a second filled button.
 *
 * Centred from tablet up; on a phone the copy keeps one start edge, because a centred lead runs to four lines there
 * (DESIGN §4: never centre a paragraph that long), and the buttons stack full width. The start-aligned layout sets
 * the copy on the start edge and the actions opposite it from desktop up, level with the copy's last line, so a wide
 * band never strands a narrow column at its start (DESIGN §2).
 *
 * Spacing inside the band: 8 (eyebrow to heading, heading to lead with the lead's own 8, between stacked buttons),
 * 32 (copy to actions, and between buttons in a row) and the band's padding: five values a size at most.
 */
export const cta = managed({
  componentId: 'cta.banner',
  name: 'Call to action',
  description: 'A closing band with a large heading, a short line of copy, one button and an optional text link.',
  category: 'conversion',
  tags: ['cta', 'call to action', 'banner', 'contact', 'sign up', 'book', 'conversion', 'closing'],
  icon: 'megaphone',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Consultations'),
      heading: P.str('Heading', 'Bring us the room that isn’t working'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'A two-hour visit, a written summary and honest budget guidance, for a fixed $350. We reply within two working days.')
    }),
    ...P.group('Actions', {
      primaryLabel: P.str('Button label', 'Book a consultation'),
      primaryLink: P.link('Button link', { type: 'email', target: SAMPLE_CONTACT.email }),
      secondaryLabel: { ...P.str('Text link label', 'See our packages'), description: 'A quieter second action, shown as a text link with an arrow.' },
      secondaryLink: P.link('Text link destination')
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    panel: { nodeId: 'panel', label: 'Panel', styleControls: ['background', 'color', 'radius', 'paddingBlock', 'paddingInline'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    lead: { nodeId: 'lead', label: 'Supporting text', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: {
      label: 'Tone',
      default: 'default',
      options: {
        default: { label: 'Brand panel' },
        // A light panel: the page's own inks, the brand colour back on the eyebrow and the button.
        muted: {
          label: 'Soft panel',
          styles: {
            panel: { base: { background: tok('color.surface-alt'), color: tok('color.text') } },
            eyebrow: { base: { color: tok('color.brand') } },
            lead: { base: { color: tok('color.muted') } },
            // The filled button hovers to the strong brand colour (a checked pair), and the text link stays in the
            // text colour: the brand colour is the one action's, never the second's.
            primary: { base: { background: tok('color.brand'), color: tok('color.on-brand') }, 'base:hover': { background: tok('color.brand-strong') } },
            secondary: { base: { color: tok('color.text') } }
          }
        },
        // The dark band; the eyebrow takes the accent, which the theme keeps readable on the dark ground.
        inverse: { label: 'Dark panel', styles: { panel: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } }, eyebrow: { base: { color: tok('color.accent') } } } }
      }
    },
    layout: layoutAxis({
      default: { label: 'Centred' },
      // From desktop up the copy holds the start edge and the actions sit opposite it, level with its last line; they
      // drop below the copy when both cannot fit. Tablet keeps one start-aligned column.
      start: {
        label: 'Start-aligned',
        styles: {
          panel: {
            tablet: { align: 'start', textAlign: 'start' },
            // A step less inline padding than the centred band, so the actions have room beside a long copy block.
            desktop: { layout: 'row', wrap: true, justify: 'space-between', align: 'end', textAlign: 'start', paddingInline: tok('space.2xl') }
          },
          // The copy starts at 28rem and grows to 38rem, so actions that fit beside it stay there.
          copy: { tablet: { align: 'start' }, desktop: { align: 'start', width: '28rem', flexGrow: 1, maxWidth: '38rem' } },
          actions: { tablet: { justify: 'start' }, desktop: { justify: 'start', flexShrink: 0 } }
        }
      }
    })
  },
  examples: [
    { description: 'Closing band for a bakery taking cake orders', props: { eyebrow: 'Celebration cakes', heading: 'Order a cake five days ahead', lead: 'Choose the sponge, filling and lettering online, then collect it from the shop from 8am.', primaryLabel: 'Order a cake', secondaryLabel: 'See this week’s flavours' } }
  ],
  build: (b) =>
    sectionShell(b, [
      b.el(
        'panel',
        'div',
        {
          name: 'Panel',
          styles: {
            // The panel's ink colours everything on it: the eyebrow, the heading, the lead, the text link and its arrow.
            // A hairline in that ink and a lit top edge mark the band's edge on a ground close to its own, with no drop
            // shadow (it sits on the page, it does not float).
            base: {
              layout: 'stack',
              align: 'stretch',
              textAlign: 'start',
              gap: tok('space.xl'),
              paddingBlock: tok('space.2xl'),
              paddingInline: tok('space.lg'),
              background: tok('color.brand'),
              color: tok('color.on-brand'),
              radius: tok('radius.lg'),
              shadow: 'inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 8%, transparent)'
            },
            tablet: { align: 'center', textAlign: 'center', paddingBlock: tok('space.3xl'), paddingInline: tok('space.2xl') },
            desktop: { align: 'center', textAlign: 'center', paddingBlock: tok('space.3xl'), paddingInline: tok('space.3xl') }
          }
        },
        [
          // Spacing groups by proximity: the eyebrow sits on the heading, the lead a step further (its own margin).
          b.el('copy', 'div', { name: 'Copy', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'start' }, tablet: { align: 'center' }, desktop: { align: 'center' } } }, [
            b.text('eyebrow', 'p', prop('eyebrow'), { name: 'Eyebrow', when: prop('eyebrow'), styles: { textStyle: tok('text.eyebrow') } }),
            // A step above a section title: the band is the page's last word. Held to about two lines.
            b.text('heading', prop('headingLevel'), prop('heading'), { name: 'Heading', when: prop('heading'), styles: { textStyle: tok('text.h1'), maxWidth: '15em' } }),
            // In the panel's own ink at full strength: a lighter tone made with opacity or a mix is one no contrast pair
            // checks, and the type size already sets the lead below the heading.
            b.text('lead', 'p', prop('lead'), { name: 'Supporting text', when: prop('lead'), styles: { textStyle: tok('text.lead'), maxWidth: '30em', marginBlockStart: tok('space.xs') } })
          ]),
          // One button and a text link. On a phone both span the band, stacked; from tablet up they sit in a row sized
          // to their labels. The text link keeps a 44px target and starts on the copy's edge (it has no inline padding).
          b.el(
            'actions',
            'div',
            {
              name: 'Actions',
              collapseEmpty: true,
              styles: {
                base: { layout: 'stack', align: 'stretch', gap: tok('space.xs') },
                tablet: { layout: 'row', wrap: true, align: 'center', justify: 'center', gap: tok('space.xl') },
                desktop: { layout: 'row', wrap: true, align: 'center', justify: 'center', gap: tok('space.xl') }
              }
            },
            [
              b.link('primary', prop('primaryLink'), prop('primaryLabel'), 'light', { name: 'Button', when: prop('primaryLabel'), styles: { base: { width: 'fill' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } }),
              b.link('secondary', prop('secondaryLink'), prop('secondaryLabel'), 'text', { name: 'Text link', when: prop('secondaryLabel'), styles: { base: { width: 'fill', minHeight: '44px' }, tablet: { width: 'fit' }, desktop: { width: 'fit' } } })
            ]
          )
        ]
      )
    ])
});

export const contact = managed({
  componentId: 'contact.details',
  name: 'Contact details',
  description: 'Email, telephone, address and opening hours with an optional action. There is no form.',
  category: 'conversion',
  tags: ['contact', 'email', 'phone', 'address', 'location', 'hours', 'get in touch'],
  icon: 'contact',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Contact'),
      heading: P.str('Heading', 'Let’s talk about your project'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'The quickest way to reach us is by email or phone. We reply to every inquiry within two working days.')
    }),
    items: P.list(
      'Contact methods',
      'Contact method',
      { icon: P.icon('Icon', 'mail'), label: P.str('Label', 'Email'), value: P.str('Value', SAMPLE_CONTACT.email), link: P.link('Link') },
      [
        { icon: 'mail', label: 'Email', value: SAMPLE_CONTACT.email, link: { type: 'email', target: SAMPLE_CONTACT.email } },
        { icon: 'phone', label: 'Phone', value: SAMPLE_CONTACT.phone, link: { type: 'tel', target: SAMPLE_CONTACT.phoneDial } },
        { icon: 'map-pin', label: 'Studio', value: SAMPLE_CONTACT.address, link: { type: 'none', target: '' } },
        { icon: 'clock', label: 'Hours', value: 'Monday to Friday, 9am – 5pm', link: { type: 'none', target: '' } }
      ],
      { titleField: 'label', max: 8 }
    ),
    ...P.group('Action', {
      actionLabel: P.str('Action label', 'Email us'),
      actionLink: P.link('Action link', { type: 'email', target: SAMPLE_CONTACT.email })
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    list: { nodeId: 'list', label: 'Contact list', styleControls: ['gap', 'columns', 'gridAutoFlow', 'gridAutoRows'] },
    method: { nodeId: 'method', label: 'Contact method', styleControls: ['background', 'border', 'radius'] }
  },
  variantAxes: { tone: toneAxis(['lead']) },
  build: (b) =>
    sectionShell(b, [
      b.el('grid', 'div', { name: 'Layout', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.2xl') }, desktop: { columns: 2, gap: tok('space.3xl') } } }, [
        b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.lg'), align: 'start' } }, [
          headingBlock(b),
          b.link('action', { $prop: 'actionLink' }, { $prop: 'actionLabel' }, 'primary', { name: 'Action', when: { $prop: 'actionLabel' } })
        ]),
        b.el('list', 'ul', { name: 'Contact list', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.md') }, tablet: { columns: 2 } } }, [
          b.repeat('methods', 'items', [
            b.el('method', 'li', { name: 'Contact method', styles: { layout: 'row', align: 'start', gap: tok('space.md'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), color: tok('color.text'), border: tok('border.default'), radius: tok('radius.md') } }, [
              b.el('method-icon-wrap', 'div', { name: 'Icon badge', styles: { layout: 'row', align: 'center', justify: 'center', width: '40px', minHeight: '40px', radius: tok('radius.pill'), background: 'color-mix(in srgb, var(--so-color-brand) 10%, transparent)', color: tok('color.brand') } }, [
                b.icon('method-icon', { $item: 'icon' }, { name: 'Icon' })
              ]),
              b.el('method-text', 'div', { name: 'Text', styles: { layout: 'stack', gap: '2px' } }, [
                b.text('method-label', 'span', { $item: 'label' }, { name: 'Label', styles: { textStyle: tok('text.small'), ...mutedStyles } }),
                // The target reaches up over the label (the label's line and its 2px gap, 24px) and 4px below the line,
                // across the text column: 54px tall, so a thumb finds it, and the focus ring frames the whole method,
                // label and value, rather than cutting through the label (the link fills the text column, as wide as the label
                // or the value). Equal negative margins give the room back,
                // so the card keeps its rhythm and the value still reads as text, not a button.
                b.link('method-value', { $item: 'link' }, { $item: 'value' }, 'plain', {
                  name: 'Value',
                  styles: {
                    fontWeight: '550',
                    color: tok('color.text'),
                    width: 'fill',
                    paddingBlockStart: tok('space.lg'),
                    paddingBlockEnd: tok('space.2xs'),
                    marginBlockStart: `calc(var(${tokenVar('space.lg')}) * -1)`,
                    marginBlockEnd: `calc(var(${tokenVar('space.2xs')}) * -1)`
                  }
                })
              ])
            ])
          ])
        ])
      ])
    ])
});
