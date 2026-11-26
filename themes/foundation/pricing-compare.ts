import type { ResponsiveStyles, VariantDef } from '@shared/types';
import { P, eq, item, prop, tok, type TreeBuilder } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingBlock, headingLevel, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/** The three plan columns, by the key their properties and nodes share. */
const PLANS = [
  { n: 1, key: 'one', prop: 'planOne', label: 'First plan' },
  { n: 2, key: 'two', prop: 'planTwo', label: 'Second plan' },
  { n: 3, key: 'three', prop: 'planThree', label: 'Third plan' }
] as const;
type Plan = (typeof PLANS)[number];

/** A hairline in the ink of whatever it sits on, so rows keep their rules on every tone. */
const HAIRLINE = '1px solid color-mix(in srgb, currentColor 12%, transparent)';
/** The recommended plan's band: a faint lift of the section's own ink, readable on every tone, edged by hairlines. */
const BAND = 'color-mix(in srgb, currentColor 4%, transparent)';
const EDGE = 'color-mix(in srgb, currentColor 10%, transparent)';
/** The band's edges as inset hairlines, which take no room, so a band column stays exactly as wide as the others. */
const bandEdges = (...sides: Array<'top' | 'bottom'>) =>
  [`inset 1px 0 0 ${EDGE}`, `inset -1px 0 0 ${EDGE}`, ...sides.map((s) => `inset 0 ${s === 'top' ? '1px' : '-1px'} 0 ${EDGE}`)].join(', ');

/** Both of the exclusive scopes from tablet up. */
const wide = (styles: Record<string, unknown>): ResponsiveStyles => ({ tablet: styles, desktop: styles }) as ResponsiveStyles;

/**
 * Every row of the comparison (the plans, each feature, the actions) is the same two columns from tablet up: the
 * feature names in the narrower one and the plans sharing the wider one equally, so every value sits under its plan
 * whatever the copy. Column sizes apply from tablet up; on a phone a row stacks, its feature name above its values.
 */
const ROW: ResponsiveStyles = {
  base: { layout: 'stack', gap: tok('space.xs') },
  ...wide({ layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 7fr)', gap: '0' })
};
/**
 * The plans' share of a row from tablet up: one equal column per plan that is shown, so the columns close up when the
 * third plan is left out (an implicit column for each, through Custom CSS: Column sizes would fix the count).
 */
const PLAN_COLUMNS = { layout: 'grid', gap: '0', customCss: 'grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)' };
/** One plan's cell from tablet up: padded so its content clears the band's edges. */
const CELL_WIDE = { paddingInline: tok('space.md') };
/**
 * Text only screen readers read from tablet up, where the plan row above names every column: each value's plan name,
 * so a value is never announced without the plan it is for. A managed definition cannot write a table (see
 * docs/builder-gaps.md), so a row's values are a description list whose terms are the plan names. On a phone, where
 * the values stack, the names show.
 */
const SCREEN_READER_ONLY = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', customCss: 'clip-path: inset(50%); white-space: nowrap' };

/** Shown while the plan has a name: clearing the third plan's name leaves its column out everywhere. */
const shownWhile = (p: Plan) => (p.n === 3 ? { when: { $prop: p.prop, field: 'name' } } : {});
/** A plan head's line, by row of the subgrid it shares with the other plans from tablet up. */
const onRow = (n: number) => wide({ customCss: `grid-row: ${n}` });

function planHead(b: TreeBuilder, p: Plan) {
  const field = (name: string) => ({ $prop: p.prop, field: name });
  return b.el(
    `plan-${p.n}`,
    'div',
    {
      name: p.label,
      ...shownWhile(p),
      styles: {
        base: { layout: 'stack', gap: '0', paddingBlock: tok('space.md'), borderBlockStart: HAIRLINE },
        // From tablet up the four lines (label, name, price, period) are rows every plan shares, so each name, price and
        // period sits on one line across the plans whatever their length.
        ...wide({ layout: 'grid', ...CELL_WIDE, paddingBlockStart: tok('space.lg'), borderBlockStart: 'none', customCss: 'grid-row: span 4; grid-template-rows: subgrid' })
      }
    },
    [
      // Named in words as well as by the band, and only in the recommended plan's column (its highlight option shows it).
      b.text(`flag-${p.n}`, 'p', prop('highlightLabel'), { name: 'Recommended label', when: prop('highlightLabel'), styles: { base: { ...eyebrowStyles, hidden: true, marginBlockEnd: tok('space.xs') }, ...onRow(1) } }),
      b.text(`plan-name-${p.n}`, 'p', field('name'), { name: 'Name', when: field('name'), styles: { base: { textStyle: tok('text.h3') }, ...onRow(2) } }),
      // Set large, in the display face and tabular numerals, so the prices compare at a glance.
      b.text(`price-${p.n}`, 'p', field('price'), {
        name: 'Price',
        when: field('price'),
        styles: {
          base: { textStyle: tok('text.h2'), marginBlockStart: tok('space.xs'), customCss: 'font-variant-numeric: tabular-nums' },
          // A tablet's plan columns are narrow: a smaller step keeps a long price (¥650,000) on one line, still in the
          // display face at its own weight so it reads as the price, not a second name.
          tablet: { textStyle: tok('text.h3'), fontFamily: tok('font.display'), fontWeight: '480', customCss: 'grid-row: 3' },
          desktop: { customCss: 'grid-row: 3' }
        }
      }),
      b.text(`period-${p.n}`, 'p', field('period'), { name: 'Period', when: field('period'), styles: { base: { textStyle: tok('text.small'), ...mutedStyles, marginBlockStart: tok('space.2xs') }, ...onRow(4) } })
    ]
  );
}

function valueCell(b: TreeBuilder, p: Plan) {
  const mark = item(p.key);
  const note = item(`${p.key}Note`);
  return b.el(
    `cell-${p.n}`,
    'div',
    {
      name: `${p.label} value`,
      ...shownWhile(p),
      styles: {
        // On a phone each value is a line of its own: the plan's name, then the value, in two aligned columns.
        base: { layout: 'grid', columns: 1, gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)', gap: tok('space.sm'), paddingBlock: tok('space.2xs') },
        phone: { gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)' },
        ...wide({ layout: 'block', position: 'relative', ...CELL_WIDE, paddingBlock: tok('space.md') })
      }
    },
    [
      b.text(`cell-plan-${p.n}`, 'dt', { $prop: p.prop, field: 'name' }, { name: 'Plan name', styles: { base: { textStyle: tok('text.small'), ...mutedStyles }, ...wide(SCREEN_READER_ONLY) } }),
      // The mark sits in a box one line tall, so it stays level with the first line of a note that wraps.
      b.el(`value-${p.n}`, 'dd', { name: 'Value', styles: { layout: 'row', align: 'start', gap: tok('space.xs'), textStyle: tok('text.small') } }, [
        b.icon(`yes-${p.n}`, 'check', { name: 'Included mark', ariaLabel: prop('includedLabel'), when: eq(mark, 'included'), styles: { color: tok('color.brand'), customCss: 'height: 1lh' } }),
        b.icon(`no-${p.n}`, 'minus', { name: 'Not included mark', ariaLabel: prop('excludedLabel'), when: eq(mark, 'excluded'), styles: { ...mutedStyles, customCss: 'height: 1lh' } }),
        b.text(`note-${p.n}`, 'span', note, { name: 'Note', when: note, styles: { minWidth: '0', customCss: 'font-variant-numeric: tabular-nums' } })
      ])
    ]
  );
}

function planAction(b: TreeBuilder, p: Plan) {
  const field = (name: string) => ({ $prop: p.prop, field: name });
  // The cell stays when its action is left out, so the other actions keep standing under their own plans; the space
  // is the action's, so an empty cell (a band's foot with no action) closes the band just below the last row.
  return b.el(`foot-${p.n}`, 'div', { name: `${p.label} action`, ...shownWhile(p), styles: { base: { layout: 'stack' }, ...wide({ ...CELL_WIDE, minHeight: '12px' }) } }, [
    b.link(`action-${p.n}`, field('actionLink'), field('actionLabel'), 'secondary', {
      name: 'Action',
      when: field('actionLabel'),
      styles: { base: { width: 'fill' }, phone: { marginBlockStart: tok('space.sm') }, ...wide({ marginBlockStart: tok('space.lg'), marginBlockEnd: tok('space.lg') }) }
    })
  ]);
}

/**
 * The recommended plan held as one band from its name to its action, named in words and given the filled action. On a
 * phone, where the plans and their values are lists, the label and the action carry it without the band.
 */
function highlight(p: Plan): VariantDef {
  const n = p.n;
  const band = (...sides: Array<'top' | 'bottom'>) => wide({ background: BAND, shadow: bandEdges(...sides) });
  return {
    label: p.label,
    styles: {
      // Rounded at the top only (the same on both sides, so it needs no direction), as the action closes it below.
      [`plan-${n}`]: wide({ background: BAND, shadow: bandEdges('top'), customCss: 'grid-row: span 4; grid-template-rows: subgrid; border-radius: var(--so-radius-md) var(--so-radius-md) 0 0' }),
      [`flag-${n}`]: { base: { hidden: false } },
      [`cell-${n}`]: band(),
      [`foot-${n}`]: wide({ background: BAND, shadow: bandEdges('bottom'), customCss: 'border-radius: 0 0 var(--so-radius-md) var(--so-radius-md)' }),
      [`action-${n}`]: {
        // The theme's primary colours, which follow the ground: the brand on a light section, the ground's ink on a dark one.
        base: { background: 'var(--so-surface-ink, var(--so-color-brand))', color: 'var(--so-surface-ink-text, var(--so-color-on-brand))', border: '1px solid transparent' },
        'base:hover': { background: 'var(--so-surface-ink-hover, var(--so-color-brand-strong))' }
      }
    }
  };
}

/**
 * The comparison's tones. On the dark one the muted lines lighten with the section's (as every section's do), and the
 * marks and the recommended label drawn in the brand colour take the accent, which stays readable there.
 */
function compareTone() {
  const muted = ['lead', 'note', 'feature-detail', ...PLANS.flatMap((p) => [`period-${p.n}`, `cell-plan-${p.n}`, `no-${p.n}`])];
  const axis = toneAxis(muted);
  const inverse = axis.options.inverse;
  const accent = Object.fromEntries(PLANS.flatMap((p) => [`flag-${p.n}`, `yes-${p.n}`]).map((id) => [id, { base: { color: tok('color.accent') } }]));
  return { ...axis, options: { ...axis.options, inverse: { ...inverse, styles: { ...inverse.styles, ...accent } } } };
}

/** A row's value for one plan: a mark, a mark with a note, or a note on its own. */
const valueFields = (p: Plan) => ({
  [p.key]: P.choice(`${p.label}`, 'included', [
    ['included', 'Included'],
    ['excluded', 'Not included'],
    ['text', 'Note only']
  ]),
  [`${p.key}Note`]: P.str(`${p.label} note`, '')
});

type Mark = 'included' | 'excluded' | 'text';
const row = (feature: string, detail: string, one: [Mark, string?], two: [Mark, string?], three: [Mark, string?]) => ({
  feature,
  detail,
  one: one[0],
  oneNote: one[1] ?? '',
  two: two[0],
  twoNote: two[1] ?? '',
  three: three[0],
  threeNote: three[1] ?? ''
});

const planProp = (label: string, description: string, plan: { name: string; price: string; period: string; actionLabel: string }) => ({
  ...P.object(
    label,
    {
      name: P.str('Name', plan.name),
      price: P.str('Price', plan.price),
      period: P.str('Period', plan.period),
      actionLabel: P.str('Action label', plan.actionLabel),
      actionLink: P.link('Action link')
    },
    { description }
  )
});

/**
 * Pricing comparison: the plans side by side across rows of features, each value a check, a dash or a short note, with
 * the recommended plan held as one band from its name to its action. Ported from PageSugar's
 * pricing-comparison-table-01.
 *
 * The strong move is a dense hairline list with a strong first column (DESIGN §4): the feature names in a start rail at
 * 30%, the plans sharing the rest in equal columns that every row repeats, so a value always sits under its plan, and
 * one plan lifted as a continuous band rather than a badge on one card.
 *
 * What a managed definition cannot say (docs/builder-gaps.md): it cannot write a table, so the comparison is a list of
 * rows, each a description list of plan name and value, with the plan names kept for screen readers; and its lists
 * cannot nest, so the plans are three fixed columns (the third shown while it has a name) and each row holds one value
 * per plan. PageSugar's grouped rows, sticky plan row and sideways scroll on narrow screens are left out: on a phone a
 * row stacks its feature name above the three values instead.
 */
export const pricingCompare = managed({
  componentId: 'pricing.compare',
  name: 'Pricing comparison',
  description: 'Two or three plans compared feature by feature: each row a check, a dash or a short note per plan, with the recommended plan highlighted. There is no checkout.',
  category: 'conversion',
  tags: ['pricing', 'plans', 'packages', 'compare', 'comparison', 'table', 'matrix', 'features', 'tiers', 'membership'],
  icon: 'table',
  fullListingOnly: true,
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Compare packages'),
      heading: P.str('Heading', 'What each package includes'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'Every package starts with the same site visit. Fees are fixed and agreed in writing before any work begins.')
    }),
    ...P.group('Plans', {
      planOne: planProp('First plan', 'Always shown.', { name: 'Consultation', price: '$350', period: 'One session', actionLabel: 'Book a session' }),
      planTwo: planProp('Second plan', 'Always shown.', { name: 'Design', price: '$4,800', period: 'From, per project', actionLabel: 'Start a project' }),
      planThree: planProp('Third plan', 'Shown while it has a name; clear the name for two plans.', { name: 'Full service', price: 'Custom', period: 'Quoted after the visit', actionLabel: 'Talk to us' }),
      highlightLabel: { ...P.str('Recommended label', 'Recommended'), description: 'Shown above the recommended plan’s name. Choose the plan in the Recommended plan option. Keep it factual: not a popularity claim you cannot support.' }
    }),
    features: P.list(
      'Features',
      'Feature',
      {
        feature: P.required(P.str('Feature', 'A feature')),
        detail: P.str('Detail', ''),
        ...valueFields(PLANS[0]),
        ...valueFields(PLANS[1]),
        ...valueFields(PLANS[2])
      },
      [
        row('Site visit', 'Two hours at your home, with measurements', ['included'], ['included'], ['included']),
        row('Written summary and budget guidance', '', ['included'], ['included'], ['included']),
        row('Concept and detailed design', '', ['excluded'], ['included'], ['included']),
        row('Materials and finishes schedule', '', ['excluded'], ['included'], ['included']),
        row('Review meetings', '', ['excluded'], ['text', 'Three'], ['text', 'As many as needed']),
        row('Drawings for builders to quote', '', ['excluded'], ['included'], ['included']),
        row('Contractor coordination', '', ['excluded'], ['excluded', 'Introductions only'], ['included']),
        row('Weekly site reports', '', ['excluded'], ['excluded'], ['included'])
      ],
      { titleField: 'feature', max: 30 }
    ),
    ...P.group('Labels', {
      includedLabel: { ...P.str('Included, for screen readers', 'Included'), description: 'What screen readers say for a check.' },
      excludedLabel: { ...P.str('Not included, for screen readers', 'Not included'), description: 'What screen readers say for a dash.' },
      note: { ...P.text('Note under the comparison', 'Fees exclude furniture and building work, which are quoted separately.'), description: 'A short line under the comparison, such as what the prices include.' }
    })
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    plans: { nodeId: 'head', label: 'Plans row', styleControls: ['background'] },
    feature: { nodeId: 'feature-name', label: 'Feature name', styleControls: ['textStyle', 'color'] },
    price: { nodeId: 'price-1', label: 'First plan price', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: compareTone(),
    highlight: {
      label: 'Recommended plan',
      default: 'two',
      options: {
        none: { label: 'None' },
        one: highlight(PLANS[0]),
        two: highlight(PLANS[1]),
        three: highlight(PLANS[2])
      }
    }
  },
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el('comparison', 'div', { name: 'Comparison', styles: { layout: 'stack', gap: '0' } }, [
        b.el('head', 'div', { name: 'Plans row', styles: ROW }, [
          // The feature column's head is empty: the rows name themselves.
          b.el('head-corner', 'div', { name: 'Corner', styles: { phone: { hidden: true } } }, []),
          b.el('head-plans', 'div', { name: 'Plans', styles: { base: { layout: 'stack', gap: '0' }, ...wide({ ...PLAN_COLUMNS, customCss: `${PLAN_COLUMNS.customCss}; grid-template-rows: repeat(4, auto)` }) } }, PLANS.map((p) => planHead(b, p)))
        ]),
        b.el('rows', 'ul', { name: 'Features', styles: { layout: 'stack', gap: '0' } }, [
          b.repeat('feature-items', 'features', [
            b.el('row', 'li', { name: 'Feature row', styles: { ...ROW, base: { ...ROW.base, borderBlockStart: HAIRLINE, paddingBlock: tok('space.md') }, ...wide({ ...ROW.desktop, paddingBlock: '0' }) } }, [
              b.el('feature', 'div', { name: 'Feature', styles: { base: { layout: 'stack', gap: tok('space.2xs') }, ...wide({ paddingBlock: tok('space.md'), paddingInlineEnd: tok('space.lg') }) } }, [
                b.text('feature-name', 'p', item('feature'), { name: 'Feature name', styles: { textStyle: tok('text.body'), fontWeight: '500' } }),
                b.text('feature-detail', 'p', item('detail'), { name: 'Detail', when: item('detail'), styles: { textStyle: tok('text.small'), ...mutedStyles } })
              ]),
              b.el('values', 'dl', { name: 'Values', styles: { base: { layout: 'stack', gap: '0' }, ...wide(PLAN_COLUMNS) } }, PLANS.map((p) => valueCell(b, p)))
            ])
          ])
        ]),
        b.el('foot', 'div', { name: 'Actions row', styles: { ...ROW, base: { ...ROW.base, borderBlockStart: HAIRLINE, paddingBlockStart: tok('space.sm') }, ...wide({ ...ROW.desktop, paddingBlockStart: '0' }) } }, [
          b.el('foot-corner', 'div', { name: 'Corner', styles: { phone: { hidden: true } } }, []),
          // On a phone the actions stack at full width under the comparison; from tablet each stands under its plan.
          b.el('foot-plans', 'div', { name: 'Actions', styles: { base: { layout: 'stack', align: 'stretch', gap: '0' }, ...wide(PLAN_COLUMNS) } }, PLANS.map((p) => planAction(b, p)))
        ]),
        b.text('note', 'p', prop('note'), { name: 'Note', when: prop('note'), styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '40em', marginBlockStart: tok('space.lg') } })
      ])
    ]),
  examples: [
    {
      description: 'A dog groomer’s three packages compared',
      props: {
        eyebrow: 'Grooming',
        heading: 'Pick the groom your dog needs',
        lead: 'Prices are for small dogs. Medium dogs add $15 and large dogs $30; we’ll confirm when you book.',
        planOne: { name: 'Bath and tidy', price: '$45', period: 'Small dogs', actionLabel: 'Book a bath', actionLink: { type: 'none', target: '' } },
        planTwo: { name: 'Full groom', price: '$75', period: 'Small dogs', actionLabel: 'Book a groom', actionLink: { type: 'none', target: '' } },
        planThree: { name: 'Hand strip', price: '$110', period: 'Wire coats', actionLabel: 'Ask about hand stripping', actionLink: { type: 'none', target: '' } },
        highlightLabel: 'Our usual',
        features: [
          { id: 'g1', feature: 'Bath, blow-dry, nails and ears', detail: '', one: 'included', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '' },
          { id: 'g2', feature: 'Haircut', detail: '', one: 'text', oneNote: 'Face and feet tidy', two: 'included', twoNote: '', three: 'excluded', threeNote: 'Coat is stripped by hand' },
          { id: 'g3', feature: 'Hand stripping', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'included', threeNote: '' },
          { id: 'g4', feature: 'Time on the table', detail: '', one: 'text', oneNote: '1 hour', two: 'text', twoNote: '2 hours', three: 'text', threeNote: '2–3 hours' }
        ],
        note: 'Every dog gets a quiet room and a break between stages.'
      }
    }
  ]
});
