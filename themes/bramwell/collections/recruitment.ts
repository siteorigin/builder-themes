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
 * apply action at all, only a notice and the way to send details. The index lists the open roles alone, says so plainly
 * when there are none, and always ends with the route to a conversation.
 */
import type { CollectionLayout } from '@catalogue/content';
import { eq, tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import { archiveLayout, column, each, entryLayout, FIELD_GROUND, inFieldInk, INTRO_GROUND, OTHERS, wayBack, type B, ENTRY_LINK, entryTitle, type EntryClose } from './entry';

/** The links the layouts offer: the two enquiry routes on the contact page. */
const EMPLOYERS_ROUTE = { ...pageLink('contact'), anchor: 'employers' };
const CANDIDATES_ROUTE = { ...pageLink('contact'), anchor: 'candidates' };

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

const OPEN = eq({ $entry: 'field.status' }, 'open');
const CLOSED = eq({ $entry: 'field.status' }, 'closed');

const ONE_TITLE = 'font-size: clamp(1.75rem, 9.4vw, 6.25rem); line-height: 0.95; letter-spacing: -0.045em; text-wrap: balance';

/** One job title, set again for every job that hides behind it, each beside what that job really is. */
function oneTitleManyJobs(b: B): string[] {
  const job = b.el('job', 'li', { name: 'Job', styles: { base: { layout: 'stack', gap: tok('space.2xs') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'center' } } }, [
    b.text('job-title', 'p', { $entry: 'field.jobTitle' } as never, { name: 'Job title', when: { $entry: 'field.jobTitle' } as never, styles: { base: { textStyle: tok('text.display'), customCss: ONE_TITLE }, desktop: { columnSpan: '8', customCss: ONE_TITLE.replace('9.4vw, 6.25rem', '6.2vw, 5.5rem') } } }),
    b.text('job-brief', 'p', { $item: 'brief' } as never, { name: 'What the job is', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '4' } } })
  ]);
  return [
    b.el('header', 'header', { name: 'One title, several jobs', styles: { base: { ...INTRO_GROUND, paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('header-column', 'div', { name: 'One title, several jobs', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.el('header-name', 'div', { name: 'Name', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'between', columnGap: tok('space.lg') } } }, [
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } }),
          wayBack(b, 'specialisms', 'All specialisms')
        ]),
        b.el('jobs', 'ul', { name: 'Jobs', when: { $entry: 'field.jobs' } as never, styles: { base: { layout: 'stack', gap: tok('space.lg'), marginBlock: '0', customCss: 'list-style-type: none; padding: 0' }, desktop: { gap: tok('space.md') } } }, [each(b, 'jobs-each', 'Jobs', { $entry: 'field.jobs' }, job)]),
        b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, unless: { $entry: 'field.jobs' } as never, styles: { textStyle: tok('text.h2'), maxWidth: '24em', customCss: 'text-wrap: pretty' } })
      ])
    ]),
    b.image('people', { $entry: 'field.people' } as never, { name: 'The people behind the title', when: { $entry: 'field.people' } as never, styles: { base: { width: 'fill', aspectRatio: '5/2', objectFit: 'cover', customCss: 'display: block; max-height: 46rem' } } })
  ];
}

/** Why the title is not enough, then the account of the sector, with the other roles and both routes beside it. */
function tellingThemApart(b: B): string[] {
  return [
    b.el('main', 'div', { name: 'The specialism', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-column', 'div', { name: 'The specialism', styles: { base: column({ gap: tok('space.2xl') }) } }, [
        b.text('why', 'p', 'Same title, different people. So we ask about the job before we look for anybody.', { name: 'Why we ask first', when: { $entry: 'field.jobs' } as never, styles: { textStyle: tok('text.h1'), maxWidth: '19em', customCss: 'text-wrap: balance' } }),
        b.el('main-grid', 'div', { name: 'Text and roles', styles: { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
          b.el('text', 'div', { name: 'Text', styles: { base: { minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
            b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
          ]),
          b.el('rail', 'aside', { name: 'Roles and routes', ariaLabel: 'Roles and routes', styles: { base: { layout: 'stack', gap: tok('space.md'), ...FIELD_GROUND, paddingBlock: tok('space.xl'), paddingInline: tok('space.lg'), radius: tok('radius.md') }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
            b.text('roles-heading', 'h2', 'Titles we are asked for', { name: 'Heading', when: { $entry: 'field.roles' } as never, styles: { textStyle: tok('text.small'), fontWeight: '600' } }),
            b.text('roles', 'p', { $entry: 'field.roles' } as never, { name: 'Roles', when: { $entry: 'field.roles' } as never, styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: pretty' } }),
            b.text('contracts', 'p', { $entry: 'field.contracts' } as never, { name: 'Hiring types', when: { $entry: 'field.contracts' } as never, styles: { textStyle: tok('text.body') } }),
            ...inFieldInk(b, [b.link('employers', EMPLOYERS_ROUTE, 'Tell us about the job', 'primary', { name: 'Employers' }), b.link('candidates', CANDIDATES_ROUTE, 'Or tell us about you', 'text', { name: 'Candidates' })])
          ])
        ])
      ])
    ])
  ];
}

/** The other specialisms, each by the title that hides several jobs there. */
function otherTitles(b: B): string[] {
  const other = b.el('other', 'div', { name: 'Specialism', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.2xs'), color: 'inherit', textDecorationLine: 'none' } } }, [
    b.text('other-job', 'p', { $item: 'field.jobTitle' } as never, { name: 'Job title', when: { $item: 'field.jobTitle' } as never, styles: { textStyle: tok('text.h1'), customCss: 'font-size: clamp(2rem, 3.4vw, 3rem); text-wrap: balance' } }),
    b.text('other-title', 'h3', { $item: 'title' } as never, { name: 'Specialism', styles: entryTitle({ textStyle: tok('text.lead') }) })
  ]);
  return [
    b.el('others', 'section', { name: 'Other specialisms', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'Other specialisms', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('others-heading', 'h2', 'It happens in these too', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.el('others-row', 'div', { name: 'Specialisms', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--so-space-xl) var(--so-grid-gutter)' } } }, [each(b, 'others-each', 'Specialisms', OTHERS(3), other)])
      ])
    ])
  ];
}

/** Specialism pages: one job title and the different jobs behind it, then the account of the sector with both routes beside it. */
export const RECRUITMENT_SPECIALISM_ENTRY = entryLayout({
  id: 'recruitment-specialism-entry',
  name: 'Specialism',
  description: 'A sector opened on one job title set large again and again, each time beside a different job that goes by it; then the account of the sector, the other titles it recruits and both enquiry routes, and the other specialisms.',
  tags: ['specialism', 'sector', 'recruitment'],
  kicker: 'Specialism',
  head: oneTitleManyJobs,
  main: tellingThemApart,
  others: otherTitles,
  rail: { heading: 'In this specialism' },
  close: closeFor(false)
});

/** The Specialisms index: one ruled row for each sector, then both enquiry routes. */
export const RECRUITMENT_SPECIALISM_ARCHIVE = archiveLayout({
  id: 'recruitment-specialism-archive',
  name: 'Specialisms',
  description: 'A lead, then the specialisms two across on the strong field: the place that is waiting for somebody in each, from edge to edge, over its name and what it covers, then both enquiry routes.',
  tags: ['specialism', 'sector', 'recruitment', 'index'],
  form: 'doors',
  pictured: true,
  lead: 'There is an empty chair in each of these. Each consultant keeps to one or two sectors, so the conversation starts from the work and the people, not from a job title.',
  cue: 'See the roles we fill',
  close: closeFor(false)
});

/** A value in the strip under a role's question, gone while the role leaves it empty. */
const term = (b: B, id: string, name: string, field: string) =>
  b.text(id, 'span', { $entry: field } as never, { name, when: { $entry: field } as never, styles: { textStyle: tok('text.h3'), customCss: 'display: inline-block' } });

/**
 * A role opens on the place it is done, with a question the job will ask in its first week set across the foot of the
 * picture; then the role itself, where it is, how it is worked and the way to apply, under it. A closed role
 * says so where the question stood. A role with neither picture nor question is its name and its terms.
 */
function firstMorning(b: B): string[] {
  const words = { textStyle: tok('text.display'), maxWidth: '13em', customCss: 'text-wrap: balance' };
  return [
    b.el('scene', 'section', { name: 'The question', ariaLabel: 'What the job asks', collapseEmpty: true, styles: { base: { ...FIELD_GROUND, customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } } }, [
      b.image('scene-picture', { $entry: 'featuredImage' } as never, { name: 'The place', when: { $entry: 'featuredImage' } as never, styles: { base: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover', maxHeight: '38rem', customCss: 'grid-column: 1; grid-row: 1' }, phone: { aspectRatio: '3/4', customCss: 'grid-column: 1; grid-row: 1' } } }),
      b.el('scene-foot', 'div', { name: 'Words', collapseEmpty: true, styles: { base: { layout: 'stack', justify: 'end', paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), customCss: 'grid-column: 1; grid-row: 1; background-image: linear-gradient(to top, color-mix(in srgb, var(--so-color-field) 94%, transparent), color-mix(in srgb, var(--so-color-field) 72%, transparent) 45%, transparent 90%)' } } }, [
        b.el('scene-column', 'div', { name: 'Words', collapseEmpty: true, styles: { base: column({ gap: tok('space.sm') }) } }, [
          b.el('asked', 'div', { name: 'Open', when: OPEN as never, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
            b.text('question', 'p', { $entry: 'field.question' } as never, { name: 'Question', when: { $entry: 'field.question' } as never, styles: words }),
            b.text('question-note', 'p', 'Somebody will ask you this in your first week.', { name: 'What it is', when: { $entry: 'field.question' } as never, styles: { textStyle: tok('text.lead') } })
          ]),
          b.text('filled', 'p', 'Filled. This one has gone.', { name: 'Closed notice', when: CLOSED as never, styles: words })
        ])
      ])
    ]),
    b.el('header', 'header', { name: 'Opening', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Role and terms', styles: { base: column({ gap: tok('space.sm') }) } }, [
        wayBack(b, 'opportunities', 'All opportunities'),
        b.el('header-row', 'div', { name: 'Role, terms and action', styles: { base: { layout: 'row', wrap: true, align: 'end', justify: 'between', columnGap: tok('space.xl'), rowGap: tok('space.lg') } } }, [
          b.el('header-name', 'div', { name: 'Role and terms', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 22rem; min-width: 0' } } }, [
            b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
            b.el('terms', 'div', { name: 'Terms', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: '0' } } }, [
              term(b, 'term-place', 'Location', 'field.location'),
              term(b, 'term-arrangement', 'Work arrangement', 'field.arrangement'),
              term(b, 'term-contract', 'Contract type', 'field.contract')
            ])
          ]),
          ...inFieldInk(b, apply(b), 'inverse')
        ])
      ])
    ])
  ];
}

/** The way to apply, by the role's state. */
function apply(b: B): string[] {
  return [
    // Open, with a destination: the destination's own button (an external page or an email address).
    b.el('apply', 'div', { name: 'Apply', when: OPEN as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
      b.link('apply-link', { $entry: 'field.apply' } as never, 'Apply for this role', 'primary', { name: 'Apply', when: { $entry: 'field.apply' } as never }),
      // Open, with no destination yet: ask the consultants about it.
      b.link('ask-link', CANDIDATES_ROUTE, 'Ask about this role', 'primary', { name: 'Ask about this role', unless: { $entry: 'field.apply' } as never })
    ]),
    // Closed: no apply action, only the way to send details for the next one.
    b.el('closed', 'div', { name: 'Closed', when: CLOSED as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
      b.link('closed-link', CANDIDATES_ROUTE, 'Hear about the next one', 'primary')
    ])
  ];
}

/** The role in a sentence, the day it starts with hour by hour, then the rest of what there is to say. */
function theRole(b: B): string[] {
  const hour = b.el('hour', 'li', { name: 'Hour', styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr); column-gap: var(--so-space-md); align-items: baseline' } } }, [
    b.text('hour-time', 'span', { $item: 'time' } as never, { name: 'Time', styles: { textStyle: tok('text.h3'), fontWeight: '600', customCss: 'font-variant-numeric: tabular-nums' } }),
    b.text('hour-what', 'span', { $item: 'what' } as never, { name: 'What happens', styles: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } })
  ]);
  return [
    b.el('main', 'div', { name: 'The role', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-column', 'div', { name: 'The role', styles: { base: column({ gap: tok('space.2xl') }) } }, [
        b.text('summary', 'p', { $entry: 'field.summary' } as never, { name: 'Summary', when: { $entry: 'field.summary' } as never, styles: { textStyle: tok('text.h2'), fontWeight: '400', maxWidth: '27em', customCss: 'text-wrap: pretty' } }),
        b.el('main-grid', 'div', { name: 'First day and text', styles: { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(26rem, 1fr)); column-gap: calc(2 * var(--so-space-2xl)); align-items: start' } } }, [
          b.el('day', 'section', { name: 'First day', ariaLabel: 'Your first day', when: { $entry: 'field.day' } as never, styles: { base: { layout: 'stack', gap: tok('space.md'), background: tok('color.surface-alt'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') } } }, [
            b.text('day-heading', 'h2', 'Your first day', { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
            b.el('day-hours', 'ol', { name: 'Hours', styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0', paddingInline: '0', customCss: 'list-style-type: none' } } }, [each(b, 'hours', 'Hours', { $entry: 'field.day' }, hour)])
          ]),
          b.el('text', 'div', { name: 'Text', styles: { base: { minWidth: '0' } } }, [b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })])
        ])
      ])
    ])
  ];
}

/** The other open roles, each by the question it would ask. */
function otherRoles(b: B): string[] {
  const role = b.el('also-role', 'div', { name: 'Role', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.2xs'), color: 'inherit', textDecorationLine: 'none' } } }, [
    b.text('also-question', 'p', { $item: 'field.question' } as never, { name: 'Question', when: { $item: 'field.question' } as never, styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
    b.el('also-name', 'p', { name: 'Role and place', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.lead') } } }, [
      b.text('also-title', 'span', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ fontWeight: '600' }) }),
      b.text('also-place', 'span', { $item: 'field.location' } as never, { name: 'Location', when: { $item: 'field.location' } as never })
    ])
  ]);
  return [
    b.el('also', 'section', { name: 'Other open roles', ariaLabel: 'Other open roles', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('also-column', 'div', { name: 'Other open roles', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('also-heading', 'h2', 'Or would you rather be asked', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        each(b, 'also-each', 'Roles', OTHERS(3, { where: [{ field: 'field.status', op: 'eq', value: 'open' }], sort: [{ field: 'publishedAt', direction: 'desc' }] }), role)
      ])
    ])
  ];
}

/** An opportunity page: the place and its question, the role and the apply action that follows its state, then its first day. */
export const RECRUITMENT_OPPORTUNITY_ENTRY = entryLayout({
  id: 'recruitment-opportunity-entry',
  name: 'Opportunity',
  description: 'A role shown from inside the job: the place it is done with a question it will ask you across the picture, then the role, its terms and an apply action that follows its state, its first day hour by hour beside the description, other open roles and the routes at the end.',
  tags: ['opportunity', 'job', 'role', 'recruitment'],
  kicker: 'Opportunity',
  head: firstMorning,
  main: theRole,
  rail: { heading: 'The role at a glance' },
  others: otherRoles,
  close: closeFor(true)
});

/** The Opportunities index: the open roles as ruled rows; when there are none, a plain message, and always the way to get in touch. */
export const RECRUITMENT_OPPORTUNITY_ARCHIVE = archiveLayout({
  id: 'recruitment-opportunity-archive',
  name: 'Opportunities',
  description: 'A lead, then the open roles as a table (title, sector, location, work arrangement and contract), a message while none is open, and the route to send details either way.',
  tags: ['opportunity', 'job', 'recruitment', 'index'],
  form: 'table',
  titleLabel: 'Role',
  lead: 'A few of the roles on our desks, with where they are, how they are worked and how to apply.',
  summary: false,
  facts: [
    { label: 'Sector', field: 'categories' },
    { label: 'Location', field: 'field.location' },
    { label: 'Arrangement', field: 'field.arrangement' },
    { label: 'Contract', field: 'field.contract' }
  ],
  query: {
    where: [{ field: 'field.status', op: 'eq', value: 'open' }],
    direction: 'desc',
    empty: 'No roles are open at the moment. New ones are added as employers brief us, so send your details and a consultant will write when something fits.'
  },
  footnote: 'Only open roles are listed here. A role that has closed keeps its own page but takes no more applications.',
  cue: 'See the role',
  close: {
    eyebrow: 'Not seeing the right role?',
    heading: 'Tell us what you are looking for',
    lead: 'Many roles are filled before they are advertised. Send your details and what you want next, and a consultant will get in touch when one fits.',
    primaryLabel: 'Send your details',
    primaryLink: CANDIDATES_ROUTE,
    secondaryLabel: 'Register a vacancy',
    secondaryLink: EMPLOYERS_ROUTE,
    note: 'We reply by email.'
  }
});

export const RECRUITMENT_COLLECTION_LAYOUTS: CollectionLayout[] = [
  RECRUITMENT_SPECIALISM_ENTRY,
  RECRUITMENT_SPECIALISM_ARCHIVE,
  RECRUITMENT_OPPORTUNITY_ENTRY,
  RECRUITMENT_OPPORTUNITY_ARCHIVE
];
