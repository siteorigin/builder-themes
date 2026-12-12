/**
 * Collection layouts for the Alder Practice (law-firm) kit: practice-area entries and index, people entries and index,
 * insight (article) entries and index. The entries are the theme's one record grammar (./entry.ts). The layouts are written for any professional-services kit through the exported
 * factories (the financial-adviser kit reuses them with its own words and fields): every element reads the entry
 * through `{ $entry: field }` (an index repeats over `{ $archive: true }`, reading `{ $item: field }`), and a field an
 * entry lacks makes its element disappear, so no empty wrapper or label is left behind.
 */
import { archiveLayout, entryLayout, type ArchiveOptions, type EntryOptions } from './entry';
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';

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

/** An entry of a structured collection of services or practice areas, in the theme's record grammar (./entry.ts). */
export function recordEntryLayout(o: {
  id: string;
  name: string;
  description: string;
  kicker: string;
  panelHeading: string;
  facts: EntryFact[];
  contactLabel: string;
  note: string;
  back: { label: string; collection: string };
  related: { eyebrow: string; heading: string; tagField?: string };
  close: Close;
  /** Where the facts stand (EntryOptions.facts). */
  factsAt?: EntryOptions['facts'];
} & Omit<EntrySetting, 'facts'>): CollectionLayout {
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['service', 'practice area', 'detail', 'professional services'],
    kicker: o.kicker,
    opening: o.opening,
    facts: o.factsAt,
    relatedAs: o.relatedAs,
    prose: o.prose,
    back: o.back,
    rail: {
      heading: o.panelHeading,
      facts: o.facts.map((f) => ({ label: f.label, field: `field.${f.field}` })),
      actions: (b) => [b.link('contact', CONTACT, o.contactLabel, 'primary', { name: 'Contact action' })]
    },
    note: o.note,
    related: { eyebrow: o.related.eyebrow, heading: o.related.heading, fields: { title: 'title', description: 'excerpt', link: 'entryLink', ...(o.related.tagField ? { tag: `field.${o.related.tagField}` } : {}) } },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/** An entry of a people collection: the record grammar, opening on the portrait. */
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
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['person', 'team', 'profile', 'professional services'],
    kicker: o.kicker,
    opening: o.opening,
    facts: o.facts,
    ask: o.ask,
    relatedAs: o.relatedAs,
    prose: o.prose,
    back: o.back,
    rail: {
      heading: 'Profile',
      portrait: true,
      facts: [
        { label: 'Role', field: `field.${o.roleField}` },
        { label: o.focusLabel, field: `field.${o.focusField}` }
      ],
      actions: (b) => [b.link('contact', CONTACT, o.contactLabel, 'primary', { name: 'Contact action' })]
    },
    note: o.note,
    related: { eyebrow: o.related.eyebrow, heading: o.related.heading, fields: { title: 'title', tag: `field.${o.roleField}`, description: 'excerpt', link: 'entryLink' } },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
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

/** The index of a people collection: a person to a row, with a portrait, the role and a line about them. */
export function peopleArchiveLayout(o: { id: string; name: string; description: string; roleField: string; lead: string; closing: Close } & ArchiveSetting): CollectionLayout {
  return archiveLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    lead: o.lead,
    tags: ['index', 'people', 'team', 'list'],
    form: o.form ?? 'directory',
    ratio: o.ratio ?? '4/5',
    tag: `field.${o.roleField}`,
    cue: 'View profile',
    close: { heading: o.closing.heading, lead: o.closing.lead, primaryLabel: o.closing.label, primaryLink: CONTACT, note: 'We reply by email.' }
  });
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
  recordEntryLayout({
    id: 'law-firm-practice-entry',
    prose: { as: 'sheet' },
    opening: 'statement',
    name: 'Law firm: practice area',
    description: 'A practice area in the theme\'s record grammar: the title and summary, who the firm acts for, typical matters and the first step at a glance with the contact action beside the text, a general note, the other practice areas and a closing band.',
    kicker: 'Practice area',
    panelHeading: 'At a glance',
    facts: [
      { field: 'forWhom', label: 'Who we act for' },
      { field: 'typicalMatters', label: 'Typical matters' },
      { field: 'firstStep', label: 'First step' }
    ],
    contactLabel: 'Contact the firm about this area',
    note: GENERAL_NOTE,
    back: { label: 'All practice areas', collection: 'practice-areas' },
    related: { eyebrow: 'Also', heading: 'Other practice areas' },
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
    opening: 'portrait',
    relatedAs: 'columns',
    name: 'Law firm: person',
    description: 'A person in the theme\'s record grammar: the portrait beside the name, the role, a first line, what they work on and the contact action, then the biography, the other people and a closing band.',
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
    description: 'A sentence on who you will deal with, each person a row with a portrait, the name, the role and a line about them, and a closing band to contact the firm.',
    roleField: 'role',
    lead: 'The people who will handle your matter. Each profile says what they work on and how they usually start.',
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
