/**
 * Collection layouts for the Alder Practice (law-firm) kit: practice-area entries and index, people entries and index,
 * insight (article) entries and index. The layouts are written for any professional-services kit through the exported
 * factories (the financial-adviser kit reuses them with its own words and fields): every element reads the entry
 * through `{ $entry: field }` (an index repeats over `{ $archive: true }`, reading `{ $item: field }`), and a field an
 * entry lacks makes its element disappear, so no empty wrapper or label is left behind.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout, PackNode } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
/** The theme's gold square before a hand-built eyebrow, drawn as a background so it needs no extra element. */
export const EYEBROW_MARK = 'padding-inline-start: calc(7px + var(--so-space-xs)); background-image: linear-gradient(var(--so-color-accent), var(--so-color-accent)); background-repeat: no-repeat; background-position: 0 50%; background-size: 7px 7px';
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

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

/** The reading width: one column of text. */
const reading = (extra: Record<string, unknown> = {}) => ({
  layout: 'stack',
  width: 'fill',
  maxWidth: tok('container.reading'),
  marginInline: 'auto',
  ...extra
});

/** A header band: a tinted ground with a kicker, the title and a lead, in the page's width. */
function header(b: ContentBuilder, kicker: string, extra: string[] = [], back?: { label: string; collection: string }): string {
  return b.el(
    'header',
    'header',
    {
      name: 'Header band',
      styles: {
        base: {
          paddingBlock: tok('space.3xl'),
          paddingInline: tok('container.gutter'),
          background: tok('color.surface-alt'),
          color: tok('color.text'),
          borderBlockEnd: tok('border.default')
        },
        phone: { paddingBlock: tok('space.2xl') }
      }
    },
    [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: page({ gap: tok('space.md') }) } }, [
        // The way back to the index, as every record page in the theme opens.
        ...(back ? [b.link('back', collectionLink(back.collection), back.label, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: TAP_TARGET } })] : []),
        ...(kicker
          ? [b.text('kicker', 'p', kicker, { name: 'Kicker', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } })]
          : []),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: tok('container.reading') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, {
          name: 'Excerpt',
          when: { $entry: 'excerpt' },
          styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') }
        }),
        ...extra
      ])
    ]
  );
}

/** A ruled panel of labelled facts, each read from a custom field and shown only while the entry has it. */
function factsPanel(b: ContentBuilder, heading: string, facts: EntryFact[]): string {
  const rows = facts.map((f, i) =>
    b.el(
      `fact-${i}`,
      'div',
      { name: f.label, when: { $entry: `field.${f.field}` }, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') } } },
      [
        b.text(`fact-${i}-label`, 'dt', f.label, { name: `${f.label} label`, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.text(`fact-${i}-value`, 'dd', { $entry: `field.${f.field}` }, { name: f.label, styles: { marginInline: '0' } })
      ]
    )
  );
  const list = b.el('facts-list', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0', marginBlock: '0' } } }, rows);
  return b.el(
    'facts',
    'aside',
    {
      name: heading,
      collapseEmpty: true,
      styles: {
        base: {
          layout: 'stack',
          gap: tok('space.sm'),
          paddingBlock: tok('space.lg'),
          paddingInline: tok('space.lg'),
          background: tok('color.surface'),
          border: tok('border.default'),
          radius: tok('radius.md'),
          width: '32%',
          flexShrink: 0
        },
        tablet: { width: 'fill' },
        phone: { width: 'fill' }
      }
    },
    [b.text('facts-heading', 'h2', heading, { name: 'Panel heading', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }), list]
  );
}

/** A line of small muted words, shown on the entry's page under its text. */
const note = (b: ContentBuilder, id: string, words: string): string =>
  b.text(id, 'p', words, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted') } });

/** The contact button an entry ends on. */
const contactAction = (b: ContentBuilder, label: string): string =>
  b.link('contact', { type: 'page', target: '@page:contact' }, label, 'primary', { name: 'Contact action' });

const section = (b: ContentBuilder, id: string, name: string, children: string[], tag: 'section' | 'div' = 'section'): string =>
  b.el(id, tag, { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: page({ gap: tok('space.xl') }) } }, children)
  ]);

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

/**
 * An entry of a structured collection of services or practice areas: a header band, the text beside a ruled panel of
 * facts, then a way to get in touch and a general note.
 */
export function recordEntryLayout(o: {
  id: string;
  name: string;
  description: string;
  kicker: string;
  panelHeading: string;
  facts: EntryFact[];
  contactLabel: string;
  note: string;
  back?: { label: string; collection: string };
}): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['service', 'practice area', 'detail', 'professional services'], target: 'entry', kind: 'structured' },
    (b) => {
      const body = b.el('body-column', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.lg'), flexGrow: 1, minWidth: '0', maxWidth: tok('container.reading') } } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        contactAction(b, o.contactLabel),
        note(b, 'note', o.note)
      ]);
      const row = b.el(
        'row',
        'div',
        {
          name: 'Text and facts',
          styles: {
            base: { layout: 'row', align: 'start', justify: 'space-between', gap: tok('space.2xl') },
            tablet: { layout: 'stack', gap: tok('space.xl') },
            phone: { layout: 'stack', gap: tok('space.xl') }
          }
        },
        [body, factsPanel(b, o.panelHeading, o.facts)]
      );
      return [b.el('record', 'article', { name: o.name }, [header(b, o.kicker, [], o.back), section(b, 'content', 'Content', [row])])];
    }
  );
}

/** An entry of a people collection: name, role and focus beside a portrait, the biography, and a way to get in touch. */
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
}): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['person', 'team', 'profile', 'professional services'], target: 'entry', kind: 'structured' },
    (b) => {
      const text = b.el('header-text', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
        b.text('kicker', 'p', o.kicker, { name: 'Kicker', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h1') } }),
        b.text('role', 'p', { $entry: `field.${o.roleField}` }, { name: 'Role', when: { $entry: `field.${o.roleField}` }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
        b.el('focus', 'p', { name: 'Focus', collapseEmpty: true, when: { $entry: `field.${o.focusField}` }, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), color: tok('color.muted') } } }, [
          b.text('focus-label', 'span', o.focusLabel, { name: 'Focus label', styles: { fontWeight: '600', color: tok('color.text') } }),
          b.text('focus-value', 'span', { $entry: `field.${o.focusField}` }, { name: 'Focus' })
        ])
      ]);
      const portrait = b.image('portrait', { $entry: 'featuredImage' }, {
        name: 'Portrait',
        when: { $entry: 'featuredImage' },
        styles: {
          base: { width: '28%', flexShrink: 0, aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.md') },
          tablet: { width: '40%' },
          phone: { width: 'fill' }
        }
      });
      const band = b.el(
        'header',
        'header',
        {
          name: 'Header band',
          styles: {
            base: {
              paddingBlock: tok('space.3xl'),
              paddingInline: tok('container.gutter'),
              background: tok('color.surface-alt'),
              borderBlockEnd: tok('border.default')
            },
            phone: { paddingBlock: tok('space.2xl') }
          }
        },
        [
          b.el(
            'header-row',
            'div',
            {
              name: 'Header row',
              styles: {
                base: page({ layout: 'row', align: 'end', justify: 'space-between', gap: tok('space.2xl') }),
                tablet: { layout: 'stack' },
                phone: { layout: 'stack', gap: tok('space.lg') }
              }
            },
            [text, portrait]
          )
        ]
      );
      const column = b.el('content-column', 'div', { name: 'Reading column', styles: { base: reading({ gap: tok('space.lg') }) } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Biography', when: { $entry: 'body' } }),
        contactAction(b, o.contactLabel),
        note(b, 'note', o.note)
      ]);
      return [
        b.el('person', 'article', { name: o.name }, [
          band,
          b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [column])
        ])
      ];
    }
  );
}

/** An article: a header band with the category, title, lead and a line of date, author and reading time, then the text. */
export function articleEntryLayout(o: { id: string; name: string; description: string; note: string }): CollectionLayout {
  return collectionLayout(
    { id: o.id, name: o.name, description: o.description, tags: ['article', 'insight', 'resource', 'blog', 'professional services'], target: 'entry', kind: 'editorial' },
    (b) => {
      const meta = b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
        b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
        b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
        b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
      ]);
      const category = b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } });
      const band = b.el(
        'header',
        'header',
        {
          name: 'Header band',
          styles: {
            base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), borderBlockEnd: tok('border.default') },
            phone: { paddingBlock: tok('space.2xl') }
          }
        },
        [
          b.el('header-column', 'div', { name: 'Header column', styles: { base: reading({ gap: tok('space.md') }) } }, [
            category,
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
            b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
            meta
          ])
        ]
      );
      const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: reading({ gap: tok('space.xl') }) } }, [
          b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } }),
          b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
          note(b, 'note', o.note)
        ])
      ]);
      const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: reading({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ])
      ]);
      return [b.el('article', 'article', { name: 'Article' }, [band, content, nav])];
    }
  );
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
    description: 'A practice area: header band, the text beside a ruled panel (who we act for, typical matters, first step), then a contact action and a general note.',
    kicker: 'Practice area',
    panelHeading: 'At a glance',
    facts: [
      { field: 'forWhom', label: 'Who we act for' },
      { field: 'typicalMatters', label: 'Typical matters' },
      { field: 'firstStep', label: 'First step' }
    ],
    contactLabel: 'Contact the firm about this area',
    note: GENERAL_NOTE,
    back: { label: 'All practice areas', collection: 'practice-areas' }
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
    description: 'A person: name, role and practice focus beside a portrait, the biography, and a contact action.',
    kicker: 'People',
    roleField: 'role',
    focusField: 'focus',
    focusLabel: 'Works on',
    contactLabel: 'Contact the firm',
    note: 'To reach a particular person, say so in your message and the firm will pass it on.'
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
    description: 'An article: a header band with category, title, lead, date and author, then the text in one reading column and links to the next and previous.',
    note: GENERAL_NOTE
  }),
  articleArchiveLayout({
    id: 'law-firm-insight-archive',
    name: 'Law firm: insights index',
    description: 'Articles as ruled rows: category and date beside the title and its lead.'
  })
];
