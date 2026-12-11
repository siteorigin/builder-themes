/**
 * Collection layouts for the Alder Practice (law-firm) kit: practice-area entries and index, people entries and index,
 * insight (article) entries and index. The entries are the theme's one record grammar (./entry.ts). The layouts are written for any professional-services kit through the exported
 * factories (the financial-adviser kit reuses them with its own words and fields): every element reads the entry
 * through `{ $entry: field }` (an index repeats over `{ $archive: true }`, reading `{ $item: field }`), and a field an
 * entry lacks makes its element disappear, so no empty wrapper or label is left behind.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
import { entryLayout } from './entry';
import type { CollectionLayout, PackNode } from '@catalogue/content';

export { EYEBROW_MARK } from './entry';

/** One fact an entry shows in its "at a glance" panel, read from a custom field. */
export interface EntryFact {
  field: string;
  label: string;
}

/** The page width the content sits in, centred. */
const page = (extra: Record<string, unknown> = {}) => ({
  layout: 'stack',
  width: 'fill',
  maxWidth: tok('container.content'),
  marginInline: 'auto',
  ...extra
});

/** A heading or line of text whose words are a link (the builder's text helper takes no link of its own). */
function linkedText(b: ContentBuilder, id: string, tag: 'h2' | 'h3' | 'p' | 'span', text: string | Record<string, unknown>, link: Record<string, unknown>, opts: Record<string, unknown> = {}): string {
  b.text(id, tag, text as never, opts as never);
  (b.nodes as Record<string, unknown>)[id] = { ...(b.nodes[id] as object), link };
  return id;
}

/** The loop an index repeats over: one article per entry the page lists. */
function archiveLoop(b: ContentBuilder, name: string, card: string): string {
  const id = 'entries-loop';
  (b.nodes as Record<string, PackNode>)[id] = { id, kind: 'repeat', name, list: { $archive: true }, children: [card] };
  return id;
}

/** The contact route every professional-services kit closes on. */
export interface Close {
  heading: string;
  lead: string;
  label: string;
}

const CONTACT = { type: 'page', target: '@page:contact' } as const;

/** An entry of a structured collection of services or practice areas, in the theme's one record grammar (./entry.ts). */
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
}): CollectionLayout {
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['service', 'practice area', 'detail', 'professional services'],
    kicker: o.kicker,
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

/** An entry of a people collection: the record grammar with the portrait at the top of the rail, over the role and focus. */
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
}): CollectionLayout {
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['person', 'team', 'profile', 'professional services'],
    kicker: o.kicker,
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
  back: { label: string; collection: string };
  related: { eyebrow: string; heading: string };
  close: Close;
}): CollectionLayout {
  return entryLayout({
    id: o.id,
    name: o.name,
    description: o.description,
    tags: ['article', 'insight', 'resource', 'blog', 'professional services'],
    kind: 'editorial',
    kicker: o.kicker,
    back: o.back,
    rail: {
      heading: 'About this article',
      facts: [
        { label: 'Topic', field: 'categories' },
        { label: 'Published', field: 'publishedAt', date: true },
        { label: 'Written by', field: 'author' },
        { label: 'Reading time', field: 'readingTime' }
      ]
    },
    picture: true,
    note: o.note,
    related: { eyebrow: o.related.eyebrow, heading: o.related.heading, fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
    close: { heading: o.close.heading, lead: o.close.lead, primaryLabel: o.close.label, primaryLink: CONTACT }
  });
}

/** The index of a structured collection of services or practice areas: ruled rows, the title beside its words and facts. */
export function recordArchiveLayout(o: { id: string; name: string; description: string; facts: EntryFact[] }): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['index', 'services', 'practice areas', 'list'], target: 'archive', kind: 'structured' },
    (b) => {
      const facts = o.facts.map((f, i) =>
        b.el(`fact-${i}`, 'div', { name: f.label, when: { $item: `field.${f.field}` }, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
          b.text(`fact-${i}-label`, 'dt', f.label, { name: `${f.label} label`, styles: { fontWeight: '600', color: tok('color.text') } }),
          b.text(`fact-${i}-value`, 'dd', { $item: `field.${f.field}` }, { name: f.label, styles: { marginInline: '0' } })
        ])
      );
      const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), flexGrow: 1, minWidth: '0' } } }, [
        b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' } }),
        b.el('facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), marginBlock: '0' } } }, facts),
        b.link('more', { $item: 'entryLink' }, 'Read more', 'link', { name: 'Read more' })
      ]);
      const title = linkedText(b, 'title', 'h2', { $item: 'title' }, { $item: 'entryLink' }, {
        name: 'Title',
        styles: {
          base: { textStyle: tok('text.h3'), width: '38%', flexShrink: 0, minWidth: '0' },
          tablet: { width: 'fill' },
          phone: { width: 'fill' }
        }
      });
      const card = b.el(
        'entry',
        'article',
        {
          name: 'Entry',
          styles: {
            base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') },
            tablet: { layout: 'stack', gap: tok('space.sm') },
            phone: { layout: 'stack', gap: tok('space.sm') }
          }
        },
        [title, words]
      );
      const list = b.el('entries', 'div', { name: 'Entries list', styles: { base: page({ gap: '0' }) } }, [archiveLoop(b, 'Entries on this page', card)]);
      return [b.el('index', 'section', { name: 'Entries', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [list])];
    }
  );
}

/** The index of a people collection: a grid of portraits with the name, role and a line about each person. */
export function peopleArchiveLayout(o: { id: string; name: string; description: string; roleField: string; lead: string; closing: { heading: string; lead: string; label: string } }): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['index', 'people', 'team', 'list'], target: 'archive', kind: 'structured' },
    (b) => {
      // The whole entry opens the profile, as the home page's team entries do: hung from an ink rule, the name in ink with
      // no resting underline, the role in the weight of a title's small print, and a cue that says where it goes.
      const card = b.el('entry', 'div', { name: 'Person', link: { $item: 'entryLink' }, styles: { base: { layout: 'stack', gap: tok('space.sm'), borderBlockStart: tok('border.strong'), paddingBlockStart: tok('space.md'), color: tok('color.text'), textDecorationLine: 'none' } } }, [
        b.image('portrait', { $item: 'cardImage' }, { name: 'Portrait', when: { $item: 'cardImage' }, styles: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.md') } }),
        b.text('title', 'h2', { $item: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h3') } }),
        b.text('role', 'p', { $item: `field.${o.roleField}` }, { name: 'Role', when: { $item: `field.${o.roleField}` }, styles: { textStyle: tok('text.small'), fontWeight: '600' } }),
        b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted') } }),
        b.text('cue', 'span', 'View profile →', { name: 'Cue', styles: { textStyle: tok('text.small'), fontWeight: '600', color: tok('color.brand') } })
      ]);
      const grid = b.el(
        'entries',
        'div',
        { name: 'Entries list', styles: { base: page({ layout: 'grid', columns: 3, gap: tok('space.xl') }), tablet: { columns: 2 }, phone: { columns: 1 } } },
        [archiveLoop(b, 'People on this page', card)]
      );
      // The lead sits close under the page heading the Builder draws, then the people, then the way to reach them.
      const lead = b.el('intro', 'div', { name: 'Introduction', styles: { base: page() } }, [
        b.text('lead', 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
      ]);
      const close = b.place('cta.banner', {
        eyebrow: '',
        heading: o.closing.heading,
        lead: o.closing.lead,
        primaryLabel: o.closing.label,
        primaryLink: { type: 'page', target: '@page:contact' },
        secondaryLabel: '',
        note: 'We reply by email.'
      }, { variant: { tone: 'brand' } });
      return [
        b.el('index', 'section', { name: 'People', styles: { base: { layout: 'stack', gap: tok('space.xl'), paddingBlockStart: '0', paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [lead, grid]),
        close
      ];
    }
  );
}

/** The index of an editorial collection: ruled rows with the category, the title as a link, the date and the lead. */
export function articleArchiveLayout(o: { id: string; name: string; description: string }): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['index', 'articles', 'insights', 'resources', 'list'], target: 'archive', kind: 'editorial' },
    (b) => {
      const meta = b.el('meta', 'p', { name: 'Category and date', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), textStyle: tok('text.small'), color: tok('color.muted'), width: '24%', flexShrink: 0 }, tablet: { width: 'fill' }, phone: { width: 'fill' } } }, [
        b.text('category', 'span', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } })
      ]);
      const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), flexGrow: 1, minWidth: '0' } } }, [
        linkedText(b, 'title', 'h2', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
        b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' } })
      ]);
      const card = b.el(
        'entry',
        'article',
        {
          name: 'Entry',
          styles: {
            base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') },
            tablet: { layout: 'stack', gap: tok('space.sm') },
            phone: { layout: 'stack', gap: tok('space.sm') }
          }
        },
        [meta, words]
      );
      const list = b.el('entries', 'div', { name: 'Entries list', styles: { base: page({ gap: '0' }) } }, [archiveLoop(b, 'Entries on this page', card)]);
      return [b.el('index', 'section', { name: 'Entries', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [list])];
    }
  );
}

/* ---------------------------------------------------------------------------------------------------------------- */

const GENERAL_NOTE = 'This page is general information, not legal advice. Sending a message to the firm does not create a lawyer-client relationship.';

export const LAW_FIRM_COLLECTION_LAYOUTS: CollectionLayout[] = [
  recordEntryLayout({
    id: 'law-firm-practice-entry',
    name: 'Law firm: practice area',
    description: 'A practice area in the theme\'s record grammar: the title band, who the firm acts for, typical matters and the first step at a glance with the contact action beside the text, a general note, the other practice areas and a closing band.',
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
    name: 'Law firm: practice areas index',
    description: 'Practice areas as ruled rows: the name as a link beside a summary and who the firm acts for.',
    facts: [{ field: 'forWhom', label: 'Who we act for' }]
  }),
  personEntryLayout({
    id: 'law-firm-person-entry',
    name: 'Law firm: person',
    description: 'A person in the theme\'s record grammar: the title band, the portrait, role and practice focus with the contact action beside the biography, the other people and a closing band.',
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
    description: 'A sentence on who you will deal with, the people as a grid of portraits with the name, role and a line about each, and a closing band to contact the firm.',
    roleField: 'role',
    lead: 'The people who will handle your matter. Each profile says what they work on and how they usually start.',
    closing: { heading: 'Not sure who to ask for?', lead: 'Describe the matter in your message and the firm will pass it to the right person.', label: 'Contact the firm' }
  }),
  articleEntryLayout({
    id: 'law-firm-insight-entry',
    name: 'Law firm: insight',
    description: 'An article in the theme\'s record grammar: the title band, its topic, date and author at a glance beside the text, more insights and a closing band to contact the firm.',
    note: GENERAL_NOTE,
    kicker: 'Insight',
    back: { label: 'All insights', collection: 'insights' },
    related: { eyebrow: 'Read next', heading: 'More insights' },
    close: { heading: 'Questions about your own situation?', lead: 'An article can only explain the general position. Tell the firm what has happened and it will say whether it can help.', label: 'Contact the firm' }
  }),
  articleArchiveLayout({
    id: 'law-firm-insight-archive',
    name: 'Law firm: insights index',
    description: 'Articles as ruled rows: category and date beside the title and its lead.'
  })
];
