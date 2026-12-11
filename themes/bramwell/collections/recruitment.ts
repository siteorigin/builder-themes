/**
 * Bridgefield Talent's collection layouts: the entry and index layouts of its two collections, Specialisms and
 * Opportunities (themes/bramwell/kits/recruitment.ts).
 *
 * The entries are the theme's one record grammar (./entry.ts): a header band, then a ruled rail on the start side (the
 * facts of the record and its actions) beside the text. Every fact is read through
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
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { closingBand, entryLayout, type EntryClose } from './entry';

type B = ContentBuilder;

/** The links the layouts offer: the two enquiry routes on the contact page. */
const EMPLOYERS_ROUTE = { ...pageLink('contact'), anchor: 'employers' };
const CANDIDATES_ROUTE = { ...pageLink('contact'), anchor: 'candidates' };

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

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

/** The closing band of a record page: both enquiry routes, one each. A role's page is read by candidates, so theirs leads there. */
function closeFor(candidatesFirst: boolean): EntryClose {
  const employers = { label: 'Register a vacancy', link: EMPLOYERS_ROUTE };
  const candidates = { label: 'Send your details', link: CANDIDATES_ROUTE };
  const [first, second] = candidatesFirst ? [candidates, employers] : [employers, candidates];
  return {
    eyebrow: 'Talk to us',
    heading: candidatesFirst ? 'Looking for your next role?' : 'Hiring, or looking for the next role?',
    lead: candidatesFirst
      ? 'Send your details and what you want next. A consultant reads every one and replies by email; employers can brief us the same way.'
      : 'Employers brief us on a vacancy; candidates send us their details. Either way, a consultant reads it and replies by email.',
    primaryLabel: first.label,
    primaryLink: first.link,
    secondaryLabel: second.label,
    secondaryLink: second.link
  };
}

const closing = (b: B, candidatesFirst = false): string => closingBand(b, closeFor(candidatesFirst));

const OPEN = eq({ $entry: 'field.status' }, 'open');
const CLOSED = eq({ $entry: 'field.status' }, 'closed');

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

/** Specialism pages: a sector's page in the theme's one record grammar, its typical roles in the rail with both routes. */
export const RECRUITMENT_SPECIALISM_ENTRY = entryLayout({
  id: 'recruitment-specialism-entry',
  name: 'Specialism',
  description: 'A sector page in the theme\'s record grammar: the title band, typical roles and hiring types at a glance with both enquiry routes beside the text, the other specialisms and both routes again at the end.',
  tags: ['specialism', 'sector', 'recruitment'],
  kicker: 'Specialism',
  back: { label: 'All specialisms', collection: 'specialisms' },
  rail: {
    heading: 'In this specialism',
    facts: [
      { label: 'Typical roles', field: 'field.roles' },
      { label: 'Hiring types', field: 'field.contracts' }
    ],
    actions: (b) => [b.link('employers', EMPLOYERS_ROUTE, 'Register a vacancy', 'primary'), b.link('candidates', CANDIDATES_ROUTE, 'Send your details', 'secondary')]
  },
  related: { eyebrow: 'Also', heading: 'Other specialisms', fields: { title: 'title', description: 'excerpt', link: 'entryLink' } },
  close: closeFor(false)
});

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
export const RECRUITMENT_OPPORTUNITY_ENTRY = entryLayout({
  id: 'recruitment-opportunity-entry',
  name: 'Opportunity',
  description: 'A role page in the theme\'s record grammar: the title band (with a notice when the role is closed), status, sector, location, arrangement and contract at a glance with an apply action that hides when the role is closed or has no destination, the role beside it, other open roles and the routes at the end.',
  tags: ['opportunity', 'job', 'role', 'recruitment'],
  kicker: 'Opportunity',
  back: { label: 'All opportunities', collection: 'opportunities' },
  // The role's summary is its opening: what the work is, read before the facts and the apply action.
  excerpt: 'field.summary',
  // A closed role says so under its title, before anyone reads the role.
  headerAfter: (b) => [
    b.text('closed-flag', 'p', 'Closed: no longer taking applications', {
      name: 'Closed notice',
      when: CLOSED,
      styles: { textStyle: tok('text.eyebrow'), color: tok('color.text'), paddingBlock: tok('space.2xs'), paddingInline: tok('space.sm'), border: tok('border.strong'), alignSelf: 'start' }
    })
  ],
  rail: {
    heading: 'The role at a glance',
    facts: [
      { label: 'Status', field: 'field.status' },
      { label: 'Sector', field: 'categories' },
      { label: 'Location', field: 'field.location' },
      { label: 'Work arrangement', field: 'field.arrangement' },
      { label: 'Contract type', field: 'field.contract' }
    ],
    actions: (b) => [
      // Open, with a destination: the destination's own button (an external page or an email address).
      b.el('apply', 'div', { name: 'Apply', when: OPEN, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
        b.link('apply-link', { $entry: 'field.apply' }, 'Apply for this role', 'primary', { name: 'Apply', when: { $entry: 'field.apply' } }),
        // Open, with no destination yet: ask the consultants about it.
        b.link('ask-link', CANDIDATES_ROUTE, 'Ask about this role', 'primary', { name: 'Ask about this role', unless: { $entry: 'field.apply' } })
      ]),
      // Closed: no apply action, a plain note and the way to send details for the next one.
      b.el('closed', 'div', { name: 'Closed', when: CLOSED, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
        b.text('closed-note', 'p', 'This role no longer takes applications. Send your details and a consultant will tell you when a similar one opens.', { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.link('closed-link', CANDIDATES_ROUTE, 'Send your details', 'secondary')
      ])
    ]
  },
  related: {
    eyebrow: 'Also open',
    heading: 'Other open roles',
    fields: { title: 'title', tag: 'field.location', description: 'field.summary', link: 'entryLink' },
    where: [{ field: 'field.status', op: 'eq', value: 'open' }],
    direction: 'desc'
  },
  close: closeFor(true)
});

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
