/**
 * Bridgefield Talent's collection layouts: the entry and index layouts of its two collections, Specialisms and
 * Opportunities (themes/bramwell/kits/recruitment.ts).
 *
 * Both are structured records, laid out the Bramwell way: a header band, then a ruled rail on the start side (the
 * facts of the record in a compact panel, with its actions) beside the text. Every fact is read through
 * `{ $entry: 'field.<name>' }` and hides itself when the entry leaves it empty, so no row ever shows an empty label.
 *
 * Opportunities: the apply action follows the record. An open role with an application destination shows the
 * destination's button; an open role without one asks the visitor to get in touch about it; a closed role shows no
 * apply action at all, only a note and the way to send details. The index lists the open roles alone, says so plainly
 * when there are none, and always ends with the route to a conversation.
 */
import type { ResponsiveStyles } from '@shared/types';
import type { CollectionLayout } from '@catalogue/content';
import { eq, item, tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { EYEBROW_MARK } from './law-firm';

type B = ContentBuilder;

/** The links the layouts offer: the two enquiry routes on the contact page. */
const EMPLOYERS_ROUTE = { ...pageLink('contact'), anchor: 'employers' };
const CANDIDATES_ROUTE = { ...pageLink('contact'), anchor: 'candidates' };

/** A link that fills a 44px tap target (WCAG 2.5.5), however short its words. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

/** The rail layout: one stack on a phone and tablet, the facts (a third) beside the text (two thirds) from desktop. */
const RAIL: ResponsiveStyles = {
  base: { layout: 'stack', gap: tok('space.xl') },
  desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.3xl'), align: 'start' }
};

/** A full-width band whose content hangs in the 1200px column. */
function band(b: B, id: string, name: string, kids: string[], opts: { background?: string; rule?: boolean; tag?: 'section' | 'header'; tight?: boolean } = {}): string {
  return b.el(
    id,
    opts.tag ?? 'section',
    {
      name,
      styles: {
        base: {
          paddingBlock: tok('space.2xl'),
          // An archive's list follows its lead closely: one reading sequence from the page heading to the first row.
          ...(opts.tight ? { paddingBlockStart: tok('space.md') } : {}),
          paddingInline: tok('container.gutter'),
          ...(opts.background ? { background: tok(opts.background) } : {}),
          ...(opts.rule ? { borderBlockStart: tok('border.default') } : {})
        }
      }
    },
    [b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: column({ gap: tok('space.lg') }) } }, kids)]
  );
}

/** A repeat over the archive page's entries or a query: written straight into the tree (the builder's own helper repeats a component property). */
function loop(b: B, id: string, list: Record<string, unknown>, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', list, children };
  return id;
}

/** One ruled fact of a record: its label and its value, absent when the entry has no value. */
function fact(b: B, id: string, label: string, field: string): string {
  return b.el(
    id,
    'div',
    {
      name: label,
      when: { $entry: field },
      styles: { base: { layout: 'row', wrap: true, justify: 'space-between', align: 'baseline', columnGap: tok('space.lg'), rowGap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') } }
    },
    [
      b.text(`${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      b.text(`${id}-value`, 'dd', { $entry: field }, { styles: { textStyle: tok('text.body'), marginInlineStart: 0, textAlign: 'start' } })
    ]
  );
}

/** The header band every record page opens with: a way back, the title and the one-line excerpt. */
function recordHeader(b: B, kicker: string, crumb: string, crumbLink: ReturnType<typeof collectionLink>, showExcerpt = true, after: string[] = []): string {
  return band(
    b,
    'header',
    'Header band',
    [
      b.link('crumb', crumbLink, crumb, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: TAP_TARGET } }),
      b.text('kicker', 'p', kicker, { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: tok('container.reading') } }),
      ...(showExcerpt ? [b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })] : []),
      ...after
    ],
    { background: 'color.surface-alt', tag: 'header' }
  );
}

/** The text column beside the rail: the lead sentence, if the record has one, and the entry's text. */
function textColumn(b: B, lead?: string): string {
  return b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading') } } }, [
    ...(lead ? [b.text('lead', 'p', { $entry: lead }, { name: 'Summary', when: { $entry: lead }, styles: { textStyle: tok('text.lead') } })] : []),
    b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
  ]);
}

/** The closing band of a record page: both enquiry routes, one each. A role's page is read by candidates, so theirs leads there. */
function closing(b: B, candidatesFirst = false): string {
  const employers = { label: 'Register a vacancy', link: EMPLOYERS_ROUTE };
  const candidates = { label: 'Send your details', link: CANDIDATES_ROUTE };
  const [first, second] = candidatesFirst ? [candidates, employers] : [employers, candidates];
  return b.place('cta.banner', {
    note: 'We reply by email.',
    eyebrow: 'Talk to us',
    heading: candidatesFirst ? 'Looking for your next role?' : 'Hiring, or looking for the next role?',
    lead: candidatesFirst
      ? 'Send your details and what you want next. A consultant reads every one and replies by email; employers can brief us the same way.'
      : 'Employers brief us on a vacancy; candidates send us their details. Either way, a consultant reads it and replies by email.',
    primaryLabel: first.label,
    primaryLink: first.link,
    secondaryLabel: second.label,
    secondaryLink: second.link
  }, { variant: { tone: 'brand' } });
}

const ROW_STYLES: ResponsiveStyles = {
  base: {
    layout: 'stack',
    gap: tok('space.xs'),
    paddingBlock: tok('space.lg'),
    borderBlockStart: tok('border.default'),
    color: tok('color.text'),
    textDecorationLine: 'none'
  },
  desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.3xl'), align: 'start' },
  'base:hover': { background: tok('color.surface') }
};

/**
 * The index's opening: the Builder already puts the collection's name above an index layout as the page's one h1, so
 * this is a plain section with the sentence that says what the list is.
 */
/** The index's introduction: the page's own heading is the archive's (the Builder draws it), so this is the lead alone, close under it. */
function indexHeader(b: B, lead: string): string {
  return b.el('intro', 'section', { name: 'Introduction', styles: { base: { paddingBlockStart: '0', paddingBlockEnd: tok('space.sm'), paddingInline: tok('container.gutter') } } }, [
    b.el('intro-column', 'div', { name: 'Introduction column', styles: { base: column() } }, [
      b.text('lead', 'p', lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
    ])
  ]);
}

/** Specialism pages: a sector's recruiters' page, its typical roles in the rail. */
export const RECRUITMENT_SPECIALISM_ENTRY = collectionLayout(
  {
    id: 'recruitment-specialism-entry',
    name: 'Specialism',
    description: 'A sector page: a header band, a ruled rail of typical roles and contract types beside the text, and both enquiry routes at the end.',
    tags: ['specialism', 'sector', 'recruitment'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const rail = b.el('rail', 'aside', { name: 'Rail', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
      b.text('rail-heading', 'h2', 'In this specialism', { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.el('facts', 'dl', { name: 'Facts', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, [
        fact(b, 'fact-roles', 'Typical roles', 'field.roles'),
        fact(b, 'fact-contracts', 'Hiring types', 'field.contracts')
      ]),
      b.el('actions', 'div', { name: 'Actions', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.sm') } } }, [
        b.link('employers', EMPLOYERS_ROUTE, 'Register a vacancy', 'primary'),
        b.link('candidates', CANDIDATES_ROUTE, 'Send your details', 'secondary')
      ])
    ]);
    const main = band(b, 'main', 'Content', [b.el('layout', 'div', { name: 'Rail and text', styles: RAIL }, [rail, textColumn(b)])]);
    return [b.el('specialism', 'article', { name: 'Specialism' }, [recordHeader(b, 'Specialism', 'All specialisms', collectionLink('specialisms')), main, closing(b)])];
  }
);

/** The Specialisms index: one ruled row for each sector, then both enquiry routes. */
export const RECRUITMENT_SPECIALISM_ARCHIVE = collectionLayout(
  {
    id: 'recruitment-specialism-archive',
    name: 'Specialisms',
    description: 'A header band and a ruled row for each specialism: its name beside what it covers and the roles it fills.',
    tags: ['specialism', 'sector', 'recruitment', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const row = b.el(
      'row',
      'div',
      { name: 'Specialism', link: item('entryLink'), styles: ROW_STYLES },
      [
        b.text('row-title', 'h2', item('title'), { styles: { textStyle: tok('text.h3') } }),
        b.el('row-text', 'div', { name: 'About', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
          b.text('row-excerpt', 'p', item('excerpt'), { when: item('excerpt'), styles: { textStyle: tok('text.body') } }),
          b.text('row-roles', 'p', item('field.roles'), { when: item('field.roles'), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ])
      ]
    );
    const list = band(b, 'list', 'Specialisms', [
      b.el('rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, [loop(b, 'each', { $archive: true }, [row])])
    ], { tight: true });
    return [
      b.el('index', 'div', { name: 'Specialisms' }, [
        indexHeader(b, 'Each consultant keeps to one or two sectors, so the conversation starts from the work and the people, not from a job title.'),
        list,
        closing(b)
      ])
    ];
  }
);

/** An opportunity page: the facts in the rail with the apply action that follows the record's state, the role beside them. */
export const RECRUITMENT_OPPORTUNITY_ENTRY = collectionLayout(
  {
    id: 'recruitment-opportunity-entry',
    name: 'Opportunity',
    description: 'A role page: a header band, a ruled rail of location, arrangement, contract and status with an apply action that hides when the role is closed or has no destination, and the role beside it.',
    tags: ['opportunity', 'job', 'role', 'recruitment'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const open = eq({ $entry: 'field.status' }, 'open');
    const closed = eq({ $entry: 'field.status' }, 'closed');
    const actions = b.el('actions', 'div', { name: 'Actions', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.sm') } } }, [
      // Open, with a destination: the destination's own button (an external page or an email address).
      b.el('apply', 'div', { name: 'Apply', when: open, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.link('apply-link', { $entry: 'field.apply' }, 'Apply for this role', 'primary', { name: 'Apply', when: { $entry: 'field.apply' } }),
        // Open, with no destination yet: ask the consultants about it.
        b.link('ask-link', CANDIDATES_ROUTE, 'Ask about this role', 'primary', { name: 'Ask about this role', unless: { $entry: 'field.apply' } })
      ]),
      // Closed: no apply action, a plain note and the way to send details for the next one.
      b.el('closed', 'div', { name: 'Closed', when: closed, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text('closed-note', 'p', 'This role is closed and no longer takes applications. Send your details and a consultant will tell you when a similar one opens.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.link('closed-link', CANDIDATES_ROUTE, 'Send your details', 'secondary')
      ])
    ]);
    const rail = b.el('rail', 'aside', { name: 'Rail', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
      b.text('rail-heading', 'h2', 'The role at a glance', { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.el('facts', 'dl', { name: 'Facts', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, [
        fact(b, 'fact-status', 'Status', 'field.status'),
        fact(b, 'fact-sector', 'Sector', 'categories'),
        fact(b, 'fact-location', 'Location', 'field.location'),
        fact(b, 'fact-arrangement', 'Work arrangement', 'field.arrangement'),
        fact(b, 'fact-contract', 'Contract type', 'field.contract')
      ]),
      actions
    ]);
    const main = band(b, 'main', 'Content', [b.el('layout', 'div', { name: 'Rail and text', styles: RAIL }, [rail, textColumn(b, 'field.summary')])]);
    // A closed role says so under its title, before anyone reads the role.
    const closedFlag = b.text('closed-flag', 'p', 'Closed: no longer taking applications', {
      name: 'Closed notice',
      when: closed,
      styles: { textStyle: tok('text.eyebrow'), color: tok('color.text'), paddingBlock: tok('space.2xs'), paddingInline: tok('space.sm'), border: tok('border.default'), alignSelf: 'start' }
    });
    return [b.el('opportunity', 'article', { name: 'Opportunity' }, [recordHeader(b, 'Opportunity', 'All opportunities', collectionLink('opportunities'), false, [closedFlag]), main, closing(b, true)])];
  }
);

/** The Opportunities index: the open roles as ruled rows; when there are none, a plain message, and always the way to get in touch. */
export const RECRUITMENT_OPPORTUNITY_ARCHIVE = collectionLayout(
  {
    id: 'recruitment-opportunity-archive',
    name: 'Opportunities',
    description: 'A header band and a ruled row for each open role (title, sector, location, work arrangement and contract), a plain message while none is open, and the route to send details either way.',
    tags: ['opportunity', 'job', 'recruitment', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const meta = b.el('row-meta', 'p', { name: 'Location and terms', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: tok('space.2xs'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
      b.text('row-location', 'span', item('field.location'), { when: item('field.location') }),
      b.text('row-arrangement', 'span', item('field.arrangement'), { when: item('field.arrangement') }),
      b.text('row-contract', 'span', item('field.contract'), { when: item('field.contract') })
    ]);
    const row = b.el('row', 'div', { name: 'Opportunity', link: item('entryLink'), styles: ROW_STYLES }, [
      b.el('row-head', 'div', { name: 'Title and sector', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text('row-title', 'h2', item('title'), { styles: { textStyle: tok('text.h3') } }),
        b.text('row-sector', 'p', item('categories'), { when: item('categories'), styles: { textStyle: tok('text.small'), color: tok('color.brand') } })
      ]),
      b.el('row-text', 'div', { name: 'About', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
        meta,
        b.text('row-summary', 'p', item('field.summary'), { when: item('field.summary'), styles: { textStyle: tok('text.body') } }),
        // The whole row opens the role; this says so at rest, where there is no hover to show it.
        b.text('row-cue', 'span', 'See the role →', { name: 'Cue', styles: { textStyle: tok('text.small'), fontWeight: '600', color: tok('color.brand') } })
      ])
    ]);
    const list = band(b, 'list', 'Open roles', [
      b.el('rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, [
        loop(
          b,
          'each',
          {
            $query: {
              collectionId: '$current',
              where: [{ field: 'field.status', op: 'eq', value: 'open' }],
              sort: [{ field: 'publishedAt', direction: 'desc' }]
            },
            empty: 'No roles are open at the moment. New ones are added as employers brief us, so send your details and a consultant will write when something fits.'
          },
          [row]
        )
      ]),
      b.text('note', 'p', 'Only open roles are listed here. A role that has closed keeps its own page but takes no more applications.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
    ], { tight: true });
    const contact = b.place('cta.banner', {
    note: 'We reply by email.',
      eyebrow: 'Not seeing the right role?',
      heading: 'Tell us what you are looking for',
      lead: 'Many roles are filled before they are advertised. Send your details and what you want next, and a consultant will get in touch when one fits.',
      primaryLabel: 'Send your details',
      primaryLink: CANDIDATES_ROUTE,
      secondaryLabel: 'Register a vacancy',
      secondaryLink: EMPLOYERS_ROUTE
    }, { variant: { tone: 'brand' } });
    return [
      b.el('index', 'div', { name: 'Opportunities' }, [
        indexHeader(b, 'A few of the roles on our desks, with where they are, how they are worked and how to apply. Each one says plainly whether it is still open.'),
        list,
        contact
      ])
    ];
  }
);

export const RECRUITMENT_COLLECTION_LAYOUTS: CollectionLayout[] = [
  RECRUITMENT_SPECIALISM_ENTRY,
  RECRUITMENT_SPECIALISM_ARCHIVE,
  RECRUITMENT_OPPORTUNITY_ENTRY,
  RECRUITMENT_OPPORTUNITY_ARCHIVE
];
