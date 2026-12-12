/**
 * Collection layouts for the Alder Practice (law-firm) kit: practice-area entries and index, people entries and index,
 * insight (article) entries and index. The entries are the theme's one record grammar (./entry.ts). The layouts are written for any professional-services kit through the exported
 * factories (the financial-adviser kit reuses them with its own words and fields): every element reads the entry
 * through `{ $entry: field }` (an index repeats over `{ $archive: true }`, reading `{ $item: field }`), and a field an
 * entry lacks makes its element disappear, so no empty wrapper or label is left behind.
 */
import { archiveLayout, closingBand, column, each, entryLayout, OTHERS, wayBack, type ArchiveOptions, type B, type EntryOptions } from './entry';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

/** One fact an entry shows in its "at a glance" panel, read from a custom field. */
export interface EntryFact {
  field: string;
  label: string;
}

/** How a kit sets its record pages, and how it sets an index (./entry.ts). */
type EntrySetting = Pick<EntryOptions, 'opening' | 'facts' | 'relatedAs' | 'ask' | 'prose'>;
type ArchiveSetting = Pick<ArchiveOptions, 'form' | 'strong' | 'ratio' | 'leadAs'>;

/** The contact route every professional-services kit closes on. */
export interface Close {
  heading: string;
  lead: string;
  label: string;
}

const CONTACT = { type: 'page', target: '@page:contact' } as const;

/**
 * A practice area, opened on something ordinary that ends up on a solicitor's desk: the thing itself in plain daylight
 * from edge to edge, and what is the matter with it in words as large as a heading. An area without a picture keeps the
 * words; one without either is its name and its summary.
 */
function practiceEntryLayout(o: {
  id: string;
  name: string;
  description: string;
  contactLabel: string;
  note: string;
  back: { label: string; collection: string };
  related: { heading: string };
  close: Close;
}): CollectionLayout {
  const field = (name: string) => ({ $entry: `field.${name}` }) as never;
  const head = (b: B): string[] => [
    b.el('header', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.lg'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Name', styles: { base: column({ align: 'start', gap: tok('space.xs') }) } }, [
        wayBack(b, o.back.collection, o.back.label),
        b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } })
      ])
    ]),
    b.image('picture', { $entry: 'featuredImage' } as never, {
      name: 'An ordinary thing',
      when: { $entry: 'featuredImage' } as never,
      styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', customCss: 'object-position: 62% 50%' }, tablet: { aspectRatio: '2/1' }, desktop: { aspectRatio: '5/2', maxHeight: '34rem' } }
    }),
    b.el('sight', 'section', { name: 'What is the matter', when: field('sight'), styles: { base: { paddingBlockStart: tok('space.lg'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockStart: tok('space.xl') } } }, [
      b.el('sight-column', 'div', { name: 'What is the matter', styles: { base: column() } }, [
        b.text('sight-words', 'p', field('sight'), { name: 'What is the matter', styles: { textStyle: tok('text.h1'), fontWeight: '400', maxWidth: '22em', customCss: 'text-wrap: balance' } })
      ])
    ])
  ];
  const main = (b: B): string[] => {
    const fact = (name: string, label: string) =>
      b.el(`yours-${name}`, 'div', { name: label, when: field(name), styles: { base: { layout: 'stack', gap: '0' } } }, [
        b.text(`yours-${name}-label`, 'dt', label, { name: 'Label', styles: { textStyle: tok('text.body'), fontWeight: '600' } }),
        b.text(`yours-${name}-value`, 'dd', field(name), { name: label, styles: { textStyle: tok('text.body'), color: tok('color.muted'), marginInline: '0', customCss: 'text-wrap: pretty' } })
      ]);
    return [
    b.el('main', 'div', { name: 'What we do', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('main-grid', 'div', { name: 'What we do', styles: { base: column({ gap: tok('space.2xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.h3'), maxWidth: '32em', customCss: 'text-wrap: pretty' } }),
          b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } }),
          ...(o.note ? [b.text('note', 'p', o.note, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: '46ch' } })] : [])
        ]),
        b.el('yours', 'aside', { name: 'If it is yours', ariaLabel: 'If it is yours', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start' }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
          b.text('yours-first', 'p', field('firstStep'), { name: 'First step', when: field('firstStep'), styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: pretty' } }),
          b.link('contact', CONTACT, o.contactLabel, 'primary', { name: 'Contact action' }),
          b.el('yours-facts', 'dl', { name: 'Matters and clients', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' } } }, [
            fact('typicalMatters', 'Typical matters'),
            fact('forWhom', 'Who we act for')
          ])
        ])
      ])
    ])
    ];
  };
  const others = (b: B): string[] => {
    const other = b.el('other', 'div', { name: 'Practice area', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none', minWidth: '0' }, 'base:hover': { textDecorationLine: 'underline' } } }, [
      b.image('other-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover', customCss: 'object-position: 70% 50%' } } }),
      b.text('other-title', 'h3', { $item: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } })
    ]);
    return [
      b.el('others', 'section', { name: o.related.heading, styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('others-column', 'div', { name: o.related.heading, styles: { base: column({ gap: tok('space.lg') }) } }, [
          b.text('others-heading', 'h2', o.related.heading, { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
          b.el('others-row', 'div', { name: 'Practice areas', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: var(--so-space-xl) var(--so-grid-gutter)' } } }, [each(b, 'others-each', 'Practice areas', OTHERS(3, { sort: [{ field: 'publishedAt', direction: 'desc' }] }), other)])
        ])
      ])
    ];
  };
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['service', 'practice area', 'detail', 'professional services'],
    kicker: 'Practice area',
    head,
    main,
    others,
    rail: { heading: 'At a glance' },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/**
 * A person, met where they work: the picture from edge to edge, their name on the page's own ground over its foot, and
 * what they would say to you first in words as large as a heading. A person without a picture is their name and those
 * words.
 */
export function personEntryLayout(o: {
  id: string;
  name: string;
  description: string;
  kicker: string;
  roleField: string;
  focusField: string;
  focusLabel: string;
  contactLabel: string;
  note: string;
  back: { label: string; collection: string };
  related: { eyebrow: string; heading: string };
  close: Close;
} & EntrySetting): CollectionLayout {
  const head = (b: B): string[] => [
    b.image('picture', { $entry: 'featuredImage' } as never, {
      name: 'At work',
      when: { $entry: 'featuredImage' } as never,
      styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', customCss: 'object-position: 72% 30%; margin-block-end: -3.75rem' }, tablet: { aspectRatio: '2/1', customCss: 'object-position: 50% 8%; margin-block-end: -3.75rem' }, desktop: { aspectRatio: '2/1', maxHeight: '44rem', customCss: 'object-position: 50% 8%; margin-block-end: -6.5rem' } }
    }),
    b.el('header', 'header', { name: 'Opening', styles: { base: { paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Name and first words', styles: { base: column({ align: 'start', gap: tok('space.xl') }) } }, [
        // The name's own ground starts at the page's edge and stands over the picture's foot; the picture makes the overlap, so it goes with it.
        b.el('nameplate', 'div', { name: 'Name', styles: { base: { layout: 'stack', gap: tok('space.2xs'), align: 'start', background: tok('color.background'), paddingBlockStart: tok('space.md'), maxWidth: '100%', customCss: 'margin-inline-start: calc(-1 * var(--so-container-gutter)); padding-inline: var(--so-container-gutter) var(--so-space-xl)' }, desktop: { paddingBlockStart: tok('space.lg'), customCss: 'margin-inline-start: calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2)); padding-inline: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2)) var(--so-space-2xl)' } } }, [
          wayBack(b, o.back.collection, o.back.label),
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
          b.text('role', 'p', { $entry: `field.${o.roleField}` } as never, { name: 'Role', when: { $entry: `field.${o.roleField}` } as never, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } })
        ]),
        b.text('says', 'p', { $entry: 'field.says' } as never, { name: 'In their own words', when: { $entry: 'field.says' } as never, styles: { textStyle: tok('text.h1'), fontWeight: '400', maxWidth: '20em', customCss: 'text-wrap: balance' } })
      ])
    ])
  ];
  const main = (b: B): string[] => [
    b.el('main', 'div', { name: 'About them', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('main-grid', 'div', { name: 'About them', styles: { base: column({ gap: tok('space.xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.lg'), minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.h3'), maxWidth: '32em', customCss: 'text-wrap: pretty' } }),
          b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
        ]),
        b.el('reach', 'aside', { name: 'To reach them', ariaLabel: 'To reach them', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start' }, desktop: { columnSpan: '4', columnStart: '9' } } }, [
          b.text('focus', 'p', { $entry: `field.${o.focusField}` } as never, { name: o.focusLabel, when: { $entry: `field.${o.focusField}` } as never, styles: { textStyle: tok('text.body'), fontWeight: '600', customCss: 'text-wrap: pretty' } }),
          b.link('contact', CONTACT, o.contactLabel, 'primary', { name: 'Contact action' }),
          ...(o.note ? [b.text('note', 'p', o.note, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'text-wrap: pretty' } })] : [])
        ])
      ])
    ])
  ];
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['person', 'team', 'profile', 'professional services'],
    kicker: o.kicker,
    head,
    main,
    others: (b) => [
      b.el('others', 'section', { name: o.related.heading, ariaLabel: o.related.heading, styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('others-column', 'div', { name: 'Other people', styles: { base: column({ gap: tok('space.lg') }) } }, [each(b, 'others-each', 'People', OTHERS(3, { sort: [{ field: 'publishedAt', direction: 'desc' }] }), meeting(b, o.roleField, 'text.h2'))])
      ])
    ],
    rail: { heading: 'Profile' },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/** One person as a line you could say: where you would meet them, then their name, the whole of it a link. */
function meeting(b: B, roleField: string, size: string, picture = false): string {
  const words = b.el('meet-words', 'div', { name: 'Where and who', styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0' } } }, [
    b.el('meet-line', 'div', { name: 'Where and who', styles: { base: { textStyle: tok(size), fontWeight: '400', customCss: 'text-wrap: balance' } } }, [
      b.text('meet-where', 'span', { $item: 'field.meets' } as never, { name: 'Where', when: { $item: 'field.meets' } as never, }),
      b.text('meet-name', 'h2', { $item: 'title' } as never, { name: 'Name', styles: { fontWeight: '600', customCss: 'display: inline; font-size: inherit; line-height: inherit; letter-spacing: inherit; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.16em' } })
    ]),
    b.text('meet-role', 'p', { $item: picture ? 'excerpt' : `field.${roleField}` } as never, { name: picture ? 'Summary' : 'Role', when: { $item: picture ? 'excerpt' : `field.${roleField}` } as never, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: '34em', customCss: 'text-wrap: pretty' } })
  ]);
  return b.el('meet', 'div', { name: 'Person', link: { $item: 'entryLink' } as never, styles: { base: { color: 'inherit', textDecorationLine: 'none', ...(picture ? { customCss: 'display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-md) var(--so-space-xl)' } : {}) }, 'base:hover': { color: tok('color.brand') } } }, [
    ...(picture ? [b.image('meet-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { aspectRatio: '3/2', objectFit: 'cover', customCss: 'flex: 0 1 19rem; width: 19rem; max-width: 100%; object-position: 60% 25%' }, phone: { customCss: 'flex: 0 1 11rem; width: 11rem; object-position: 60% 25%' } } })] : []),
    ...(picture ? [b.el('meet-cell', 'div', { name: 'Words', styles: { base: { customCss: 'flex: 1 1 24rem; min-width: 0' }, phone: { customCss: 'flex: 1 1 100%; min-width: 0' } } }, [words])] : [words])
  ]);
}

/** An article, in the record grammar: its date, author, reading time and topic in the rail, the text at reading measure. */
export function articleEntryLayout(o: {
  id: string;
  name: string;
  description: string;
  note: string;
  kicker: string;
  back?: { label: string; collection: string };
  related: { eyebrow: string; heading: string };
  close: Close;
  /** The action under the question beside the text (`ask`). */
  askLabel?: string;
} & EntrySetting): CollectionLayout {
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['article', 'insight', 'resource', 'blog', 'professional services'],
    kind: 'editorial',
    kicker: o.kicker,
    opening: o.opening,
    facts: o.facts,
    ask: o.ask,
    relatedAs: o.relatedAs,
    prose: o.prose,
    back: o.back,
    rail: {
      heading: 'About this article',
      ...(o.askLabel ? { actions: (b: ContentBuilder) => [b.link('contact', CONTACT, o.askLabel!, 'secondary', { name: 'Contact action' })] } : {}),
      facts: [
        { label: 'Topic', field: 'categories' },
        { label: 'Published', field: 'publishedAt', date: true },
        { label: 'Written by', field: 'author' },
        { label: 'Reading time', field: 'readingTime' }
      ]
    },
    shortFacts: true,
    picture: true,
    note: o.note,
    related: { eyebrow: o.related.eyebrow, heading: o.related.heading, fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/**
 * The index of a structured collection of services or practice areas, in the theme's one index grammar (./entry.ts):
 * the title beside its summary and facts, the whole row one link, then the closing band.
 */
export function recordArchiveLayout(o: { id: string; name: string; description: string; lead?: string; facts: EntryFact[]; cue: string; close: Close } & ArchiveSetting): CollectionLayout {
  return archiveLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    lead: o.lead,
    tags: ['index', 'services', 'practice areas', 'list'],
    form: o.form,
    leadAs: o.leadAs,
    strong: o.strong,
    ratio: o.ratio,
    facts: o.facts.map((f) => ({ label: f.label, field: `field.${f.field}` })),
    cue: o.cue,
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/** The index of a people collection: each person a sentence in large words, where you would meet them and who they are. */
export function peopleArchiveLayout(o: { id: string; name: string; description: string; roleField: string; closing: Close }): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: ['index', 'people', 'team', 'list'], target: 'archive', kind: 'structured' }, (b) => [
    b.el('index', 'section', { name: o.name, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('index-column', 'div', { name: 'People', styles: { base: column({ gap: tok('space.2xl') }) } }, [each(b, 'each', 'People', { $archive: true }, meeting(b, o.roleField, 'text.display', true))])
    ]),
    closingBand(b, { heading: o.closing.heading, lead: o.closing.lead, primaryLabel: o.closing.label, primaryLink: CONTACT, note: 'We reply by email.' }, false, true)
  ]);
}

/** The index of an editorial collection, in the theme's one index grammar: the title with its category and date, the lead beside it, then the closing band. */
export function articleArchiveLayout(o: { id: string; name: string; description: string; lead?: string; cue: string; close: Close } & ArchiveSetting): CollectionLayout {
  return archiveLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    lead: o.lead,
    tags: ['index', 'articles', 'insights', 'resources', 'list'],
    kind: 'editorial',
    form: o.form,
    leadAs: o.leadAs,
    strong: o.strong,
    ratio: o.ratio,
    tag: 'categories',
    date: true,
    cue: o.cue,
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/* ---------------------------------------------------------------------------------------------------------------- */

const GENERAL_NOTE = 'This page is general information, not legal advice. Sending a message to the firm does not create a lawyer-client relationship.';

/** The article a new blog starts with, on any site: the same record, with no profession's words in it. */
export const ARTICLE_ENTRY = articleEntryLayout({
  id: 'article-entry',
  opening: 'statement',
  prose: { as: 'hung', wide: true },
  facts: 'across',
  name: 'Article',
  description: 'An article for any site: the title and summary, its topic, date, author and reading time across the page, the picture and the text with its headings beside it, more articles and a way to get in touch.',
  note: '',
  kicker: 'Article',
  related: { eyebrow: 'Read next', heading: 'More articles' },
  close: { heading: 'Have a question?', lead: 'Write to us about anything on this page, and we will reply by email.', label: 'Get in touch' }
});

export const LAW_FIRM_COLLECTION_LAYOUTS: CollectionLayout[] = [
  practiceEntryLayout({
    id: 'law-firm-practice-entry',
    name: 'Law firm: practice area',
    description: 'A practice area opened on an ordinary thing that ends up on a solicitor’s desk: its picture from edge to edge and what is the matter with it in large words; then the account of the work beside the first step and the contact action, a general note, the other practice areas by their pictures and a closing band.',
    contactLabel: 'Contact the firm about this area',
    note: GENERAL_NOTE,
    back: { label: 'All practice areas', collection: 'practice-areas' },
    related: { heading: 'Something else?' },
    close: { heading: 'Tell us what has happened', lead: 'Describe the matter in general terms and say which area it concerns. The firm replies by email and says plainly whether it can act.', label: 'Contact the firm' }
  }),
  recordArchiveLayout({
    id: 'law-firm-practice-archive',
    form: 'cells',
    name: 'Law firm: practice areas index',
    description: 'Practice areas two across between hairlines, each opening its page: the name, a summary and who the firm acts for, then a closing band to contact the firm.',
    lead: 'Each practice area has its own page: what we do, who we act for and how a matter usually begins.',
    facts: [{ field: 'forWhom', label: 'Who we act for' }],
    cue: 'See the practice area',
    close: { heading: 'Not sure which area your matter falls under?', lead: 'Describe it in general terms. The firm replies by email and says plainly whether it can act, and who would handle it.', label: 'Contact the firm' }
  }),
  personEntryLayout({
    id: 'law-firm-person-entry',
    name: 'Law firm: person',
    description: 'A person met where they work: the picture from edge to edge with the name over its foot, what they would say to you first, then the biography beside the contact action, the other people and a closing band.',
    kicker: 'Person',
    roleField: 'role',
    focusField: 'focus',
    focusLabel: 'Works on',
    contactLabel: 'Contact the firm',
    note: 'To reach a particular person, say so in your message and the firm will pass it on.',
    back: { label: 'All people', collection: 'people' },
    related: { eyebrow: 'The firm', heading: 'Other people' },
    close: { heading: 'Not sure who to ask for?', lead: 'Describe the matter in your message and the firm will pass it to the right person.', label: 'Contact the firm' }
  }),
  peopleArchiveLayout({
    id: 'law-firm-people-archive',
    name: 'Law firm: people index',
    description: 'Each person a sentence in large words, where you would meet them and who they are, with a picture and a line about them, and a closing band to contact the firm.',
    roleField: 'role',
    closing: { heading: 'Not sure who to ask for?', lead: 'Describe the matter in your message and the firm will pass it to the right person.', label: 'Contact the firm' }
  }),
  articleEntryLayout({
    id: 'law-firm-insight-entry',
    prose: { as: 'hung' },
    opening: 'statement',
    facts: 'across',
    ask: { heading: 'What to tell us', text: 'Say which part applies to you, any dates that cannot move, and what you would like to happen. Leave out confidential detail.' },
    askLabel: 'Contact the firm',
    name: 'Law firm: insight',
    description: 'An article in the theme\'s record grammar: the title and summary, its topic, date and author at a glance beside the text, more insights and a closing band to contact the firm.',
    note: GENERAL_NOTE,
    kicker: 'Insight',
    back: { label: 'All insights', collection: 'insights' },
    related: { eyebrow: 'Read next', heading: 'More insights' },
    close: { heading: 'Questions about your own situation?', lead: 'An article can only explain the general position. Tell the firm what has happened and it will say whether it can help.', label: 'Contact the firm' }
  }),
  articleArchiveLayout({
    id: 'law-firm-insight-archive',
    name: 'Law firm: insights index',
    description: 'Articles as ruled rows that open each article: the title with its category and date beside its lead, then a closing band to contact the firm.',
    lead: 'Answers to questions people bring to us. General information, not advice on your own matter.',
    cue: 'Read the article',
    close: { heading: 'Questions about your own situation?', lead: 'An article can only explain the general position. Tell the firm what has happened and it will say whether it can help.', label: 'Contact the firm' }
  })
];
