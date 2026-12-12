/**
 * Tenure's collection layouts, shared by its kits: an adviser's profile and the adviser directory (a People
 * collection), a service and the services index (a Services collection), and an insight article with its index (an
 * Insights collection). Made of Tenure's own components bound to the entry (`{ $entry: field }`) or, on an index, to
 * the collection's entries (a list connected to `$current`), so a field an entry leaves empty leaves nothing behind.
 *
 * The fields they read, which every kit's collections declare:
 * - People: `role`, `focus` (what they work on), `motto` (a line in their own words), `areas` (comma-separated areas
 *   of focus, the directory's filter), `details` (label, value and link rows: the office's phone and their email),
 *   `invite` and `inviteLink` (the profile's button, naming them, and where it goes), `workLabel` and `workLink` (a
 *   link to the page about their work), `qualifications`, `registration` (their regulatory status, as bracketed
 *   placeholders until the owner replaces them, or that they work under the firm's) and `registerLink` (their entry
 *   on the public register).
 * - Services: `suitedTo`, `advisedBy` and `facts` (label and value rows).
 * - Insights: the editorial collection's own fields (categories, author, date, reading time).
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';

type Extra = { when?: unknown; listSources?: unknown };

/** Places a component and adds what a placement in a collection layout can carry beyond its props. */
function put(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2] = {}, extra: Extra = {}): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], extra);
  return id;
}

/** This collection's published entries, in its order, read into a list's items. */
const fromCollection = (prop: string, fields: Record<string, string>, opts: { excludeCurrent?: boolean; direction?: 'asc' | 'desc' } = {}) => ({
  [prop]: {
    query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: opts.direction ?? 'desc' }], ...(opts.excludeCurrent ? { excludeCurrent: true } : {}) },
    fields
  }
});

/** A service as a list reads it; its "Advised by" names go to the People page (the list's `advisersLink`). */
const SERVICE_LIST_FIELDS = { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', link: 'entryLink' };
const TO_PEOPLE = { advisersLink: collectionLink('people') };

const PEOPLE_FIELDS = { name: 'title', role: 'field.role', focus: 'field.focus', areas: 'field.areas', portrait: 'featuredImage', link: 'entryLink' };

/** The way every page of these ends: a conversation, never a sale, on the plaque that stands on the footer. */
const conversation = (b: ContentBuilder, heading: string, lead: string) =>
  b.place(
    'cta.banner',
    { eyebrow: '', heading, lead, primaryLabel: 'Arrange a conversation', primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: [] },
    { variant: { tone: 'inverse' }, name: 'Next step' }
  );

/** Text whose words link somewhere: a heading to its entry, names to the people they belong to. */
function linkedText(b: ContentBuilder, id: string, tag: 'h2' | 'h3' | 'p', text: string | { $item: string } | { $entry: string }, link: unknown, opts: Parameters<ContentBuilder['text']>[3] = {}): string {
  const node = b.text(id, tag, text, opts);
  Object.assign(b.nodes[node], { link });
  return node;
}

export const TENURE_PERSON_ENTRY = collectionLayout(
  {
    id: 'tenure-person-entry',
    name: 'Adviser profile',
    description: 'One adviser: their portrait beside their role, name, what they work on and a line in their own words; how to reach them, with a button that names them; their background, qualifications and registration; then the colleagues they work with.',
    tags: ['person', 'adviser', 'profile', 'team', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    // The person, how to reach them and their story in one opening, so the number and a button that names them are
    // on a phone's first screen; their qualifications and registration sit quietly under the portrait.
    put(
      b,
      'team.profile',
      {
        showBreadcrumbs: true,
        portrait: { $entry: 'featuredImage' },
        eyebrow: { $entry: 'field.role' },
        heading: { $entry: 'title' },
        lead: { $entry: 'field.focus' },
        quote: { $entry: 'field.motto' },
        contacts: { $entry: 'field.details', fields: { label: 'label', value: 'value', link: 'link' } },
        primaryLabel: { $entry: 'field.invite' },
        primaryLink: { $entry: 'field.inviteLink' },
        secondaryLabel: { $entry: 'field.workLabel' },
        secondaryLink: { $entry: 'field.workLink' },
        body: { $entry: 'body' },
        qualifications: { $entry: 'field.qualifications' },
        registration: { $entry: 'field.registration' },
        verifyLabel: 'Check the public register',
        verifyLink: { $entry: 'field.registerLink' },
        firmLabel: 'The firm’s registration and complaints',
        firmLink: pageLink('disclosures')
      },
      { name: 'Profile' }
    ),
    // The colleagues close the page on linen, before the footer: who else the visitor would meet.
    put(
      b,
      'team.grid',
      { eyebrow: 'Colleagues', heading: 'Who they work with', lead: '' },
      { variant: { tone: 'muted', layout: 'roster' }, name: 'Colleagues' },
      { listSources: fromCollection('people', { name: 'title', role: 'field.role', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' }, { excludeCurrent: true }) }
    )
  ]
);

export const TENURE_PEOPLE_DIRECTORY = collectionLayout(
  {
    id: 'tenure-people-directory',
    name: 'Adviser directory',
    description: 'Everyone at the firm with their portrait, role and areas of focus, filtered by area, then a way to arrange a first conversation.',
    tags: ['people', 'team', 'directory', 'advisers', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(b, 'team.directory', { eyebrow: '', heading: '', lead: '' }, { name: 'Directory' }, { listSources: fromCollection('people', PEOPLE_FIELDS) }),
    conversation(b, 'Not sure who to speak to?', 'Tell us a little about what is on your mind and we will introduce you to the person best placed to help.')
  ]
);

export const TENURE_SERVICE_ENTRY = collectionLayout(
  {
    id: 'tenure-service-entry',
    name: 'Service',
    description: 'One service: what it is and who it suits, the full description beside a ledger of facts and who advises on it, the other services, and a way to begin.',
    tags: ['service', 'advice', 'detail'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const body = b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } });
    const facts = put(
      b,
      'block.facts',
      { heading: 'At a glance', headingLevel: 'h2', items: { $entry: 'field.facts', fields: { label: 'label', value: 'value' } } },
      { name: 'At a glance' },
      { when: { $entry: 'field.facts' } }
    );
    const advisedBy = b.el(
      'advised-by',
      'div',
      { name: 'Advised by', when: { $entry: 'field.advisedBy' }, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') } } },
      [
        b.text('advised-by-label', 'p', 'Advised by', { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        // The names go to the people they belong to (the directory: the content DSL cannot link one entry to another).
        linkedText(b, 'advised-by-names', 'p', { $entry: 'field.advisedBy' }, collectionLink('people'), { name: 'Names', styles: { textStyle: tok('text.h3') } })
      ]
    );
    const side = b.el('side', 'div', { name: 'Facts', styles: { base: { layout: 'stack', gap: tok('space.lg') } } }, [facts, advisedBy]);
    return [
      put(b, 'intro.page', { eyebrow: { $entry: 'field.suitedTo' }, heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { name: 'Title' }),
      b.place('layout.split', {}, { slots: { primary: [body], secondary: [side] }, name: 'Description and facts' }),
      // On paper, so the conversation that closes the page stands alone on linen before the footer.
      put(
        b,
        'features.grid',
        { eyebrow: 'Also', heading: 'Other ways we help', lead: '', ...TO_PEOPLE },
        { name: 'Other services' },
        { listSources: fromCollection('items', SERVICE_LIST_FIELDS, { excludeCurrent: true, direction: 'asc' }) }
      ),
      conversation(b, 'Talk it through first', 'We will explain what is involved, what it costs and who would advise you before anything is agreed.')
    ];
  }
);

export const TENURE_SERVICE_INDEX = collectionLayout(
  {
    id: 'tenure-service-index',
    name: 'Services index',
    description: 'The services as a ruled list, each with a sentence and a link to its page, then a way to begin.',
    tags: ['services', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '', ...TO_PEOPLE }, { name: 'Services' }, { listSources: fromCollection('items', SERVICE_LIST_FIELDS, { direction: 'asc' }) }),
    conversation(b, 'Not sure which you need?', 'Most clients start with one question. Tell us yours and we will suggest a sensible place to begin.')
  ]
);

export const TENURE_INSIGHT_ENTRY = collectionLayout(
  {
    id: 'tenure-insight-entry',
    name: 'Insight',
    description: 'An article: a way back to every article and its topic, a serif title, the standfirst and a line of date, author and reading time under a hairline; the text in one reading column; a general-information notice that offers a conversation; the previous and next articles; then a conversation on linen.',
    tags: ['article', 'insight', 'blog', 'guide', 'news'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const head = b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
        // The way back: every article, then the article's topics, each linked to its archive.
        b.el('trail', 'nav', { name: 'Way back', ariaLabel: 'Insights', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.md'), textStyle: tok('text.eyebrow') } } }, [
          b.link('all', collectionLink('insights'), 'All insights', 'link', { name: 'All insights', styles: { customCss: 'display: inline-flex; align-items: center; min-height: 44px' } }),
          b.rich('category', { $entry: 'categories.links' }, { name: 'Topic', when: { $entry: 'categories' }, styles: { color: tok('color.brand') } })
        ]),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Standfirst', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
        b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
          b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
          b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
          b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
        ])
      ])
    ]);
    const notice = put(b, 'block.disclosure', {
      label: 'General information',
      text: 'This article is general information, not personal advice. It does not take account of your circumstances, and the rules it describes can change.',
      linkLabel: 'Speak to an adviser before acting on it',
      link: pageLink('contact')
    }, { name: 'Notice' });
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.sm') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        notice
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
        b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous article', when: { $entry: 'prevEntry' }, styles: { customCss: 'display: inline-flex; align-items: center; min-height: 44px' } }),
        b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next article', when: { $entry: 'nextEntry' }, styles: { customCss: 'display: inline-flex; align-items: center; min-height: 44px' } })
      ])
    ]);
    return [head, content, nav, conversation(b, 'Is this your situation?', 'Tell us a little about it and we will talk it through with you, and say what advice would cost, before anything is agreed.')];
  }
);

export const TENURE_INSIGHTS_INDEX = collectionLayout(
  {
    id: 'tenure-insights-index',
    name: 'Insights index',
    description: 'The articles of the page as a ruled list (each topic linked to its own archive, a serif title, the standfirst, the date and author), then a way to arrange a first conversation. A topic’s archive lists only that topic’s articles.',
    tags: ['articles', 'insights', 'blog', 'index'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    // A loop over the archive page's own entries ({ $archive: true }), so a topic's archive lists that topic alone and
    // later pages follow the collection's page size; a component's connected list would read the whole collection.
    const muted = { textStyle: tok('text.small'), color: tok('color.muted') };
    const entry = b.el('entry', 'article', { name: 'Article', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } }, [
      b.rich('entry-topic', { $item: 'categories.links' }, { name: 'Topic', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      linkedText(b, 'entry-title', 'h2', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
      b.text('entry-excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: '40em' } }),
      b.el('entry-meta', 'p', { name: 'Date and author', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), ...muted } } }, [
        b.text('entry-date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } }),
        b.text('entry-author', 'span', { $item: 'author' }, { name: 'Author', when: { $item: 'author' } })
      ])
    ]);
    const loop = b.repeat('entries', 'items', [entry], { name: 'Articles on this page' });
    Object.assign(b.nodes[loop], { list: { $archive: true } });
    const list = b.el('list', 'div', { name: 'Articles list', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [loop]);
    const section = b.el('articles', 'section', { name: 'Articles', styles: { base: { paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [list]);
    return [
      section,
      conversation(b, 'Questions of your own?', 'If something here touches on your situation, tell us and we will talk it through with you before anything is agreed.')
    ];
  }
);

export const TENURE_COLLECTION_LAYOUTS: CollectionLayout[] = [
  TENURE_PERSON_ENTRY,
  TENURE_PEOPLE_DIRECTORY,
  TENURE_SERVICE_ENTRY,
  TENURE_SERVICE_INDEX,
  TENURE_INSIGHT_ENTRY,
  TENURE_INSIGHTS_INDEX
];
