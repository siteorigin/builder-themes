/**
 * Tenure's collection layouts, shared by its kits: an adviser's profile and the adviser directory (a People
 * collection), a service and the services index (a Services collection), and an insight article with its index (an
 * Insights collection). Made of Tenure's own components bound to the entry (`{ $entry: field }`) or, on an index, to
 * the collection's entries (a list connected to `$current`), so a field an entry leaves empty leaves nothing behind.
 *
 * The fields they read, which every kit's collections declare:
 * - People: `role`, `focus` (what they work on), `motto` (a line in their own words), `areas` (comma-separated areas
 *   of focus, the directory's filter), `details` (label and value rows: email, phone, qualifications) and
 *   `registration` (their regulatory status, as bracketed placeholders until the owner replaces them).
 * - Services: `suitedTo`, `advisedBy` and `facts` (label and value rows).
 * - Insights: the editorial collection's own fields (categories, author, date, reading time).
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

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

const PEOPLE_FIELDS = { name: 'title', role: 'field.role', focus: 'field.focus', areas: 'field.areas', portrait: 'featuredImage', link: 'entryLink' };

/** The way every page of these ends: a conversation, never a sale. */
const conversation = (b: ContentBuilder, heading: string, lead: string) =>
  b.place(
    'cta.banner',
    { eyebrow: '', heading, lead, primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: [] },
    { variant: { tone: 'muted' }, name: 'Next step' }
  );

export const TENURE_PERSON_ENTRY = collectionLayout(
  {
    id: 'tenure-person-entry',
    name: 'Adviser profile',
    description: 'One adviser: their role, name and what they work on; a portrait beside their story in their own words; a ledger of contact details and qualifications; their registration; and the colleagues they work with.',
    tags: ['person', 'adviser', 'profile', 'team', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const portrait = b.image('portrait', { $entry: 'featuredImage' }, {
      name: 'Portrait',
      when: { $entry: 'featuredImage' },
      styles: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '50% 20%', radius: tok('radius.sm') }
    });
    const motto = b.text('motto', 'p', { $entry: 'field.motto' }, {
      name: 'In their words',
      when: { $entry: 'field.motto' },
      styles: { fontFamily: tok('font.display'), fontStyle: 'italic', fontSize: '1.375rem', lineHeight: '1.4', color: tok('color.brand') }
    });
    const body = b.rich('body', { $entry: 'body' }, { name: 'Biography', when: { $entry: 'body' } });
    const details = put(
      b,
      'block.facts',
      { heading: 'Contact and details', items: { $entry: 'field.details', fields: { label: 'label', value: 'value' } } },
      { name: 'Contact and details' },
      { when: { $entry: 'field.details' } }
    );
    const registration = put(
      b,
      'block.registration',
      { label: 'Registration', statement: { $entry: 'field.registration' }, details: [], links: [] },
      { name: 'Registration' },
      { when: { $entry: 'field.registration' } }
    );
    // The person first: the portrait beside their words, with the contact details and registration under the words, so
    // the column ends level with the picture and a phone reads the person before the paperwork.
    const story = b.el('story', 'div', { name: 'Story and details', styles: { base: { layout: 'stack', gap: tok('space.xl') } } }, [motto, body, details, registration]);
    const side = b.el('side', 'div', { name: 'Portrait', styles: { base: { layout: 'stack', gap: tok('space.xl') } } }, [portrait]);
    return [
      put(b, 'intro.page', { eyebrow: { $entry: 'field.role' }, heading: { $entry: 'title' }, lead: { $entry: 'field.focus' }, showBreadcrumbs: true }, { name: 'Name' }),
      b.place('layout.split', {}, { slots: { primary: [side], secondary: [story] }, name: 'Portrait and story' }),
      put(
        b,
        'team.grid',
        { eyebrow: 'Colleagues', heading: 'Who they work with', lead: '' },
        { variant: { tone: 'muted', layout: 'roster' }, name: 'Colleagues' },
        { listSources: fromCollection('people', { name: 'title', role: 'field.role', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' }, { excludeCurrent: true }) }
      ),
      conversation(b, 'Start with a conversation', 'The first meeting is about you, not about products. It carries no charge and no obligation, and we will say plainly whether we can help.')
    ];
  }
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
      { heading: 'At a glance', items: { $entry: 'field.facts', fields: { label: 'label', value: 'value' } } },
      { name: 'At a glance' },
      { when: { $entry: 'field.facts' } }
    );
    const advisedBy = b.el(
      'advised-by',
      'div',
      { name: 'Advised by', when: { $entry: 'field.advisedBy' }, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') } } },
      [
        b.text('advised-by-label', 'p', 'Advised by', { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.text('advised-by-names', 'p', { $entry: 'field.advisedBy' }, { name: 'Names', styles: { textStyle: tok('text.h3') } })
      ]
    );
    const side = b.el('side', 'div', { name: 'Facts', styles: { base: { layout: 'stack', gap: tok('space.lg') } } }, [facts, advisedBy]);
    return [
      put(b, 'intro.page', { eyebrow: { $entry: 'field.suitedTo' }, heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { name: 'Title' }),
      b.place('layout.split', {}, { slots: { primary: [body], secondary: [side] }, name: 'Description and facts' }),
      put(
        b,
        'features.grid',
        { eyebrow: 'Also', heading: 'Other ways we help', lead: '' },
        { variant: { tone: 'muted' }, name: 'Other services' },
        { listSources: fromCollection('items', { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', link: 'entryLink' }, { excludeCurrent: true, direction: 'asc' }) }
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
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '' }, { name: 'Services' }, { listSources: fromCollection('items', { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', link: 'entryLink' }, { direction: 'asc' }) }),
    conversation(b, 'Not sure which you need?', 'Most clients start with one question. Tell us yours and we will suggest a sensible place to begin.')
  ]
);

export const TENURE_INSIGHT_ENTRY = collectionLayout(
  {
    id: 'tenure-insight-entry',
    name: 'Insight',
    description: 'An article: the topic, a serif title, the standfirst and a line of date, author and reading time under a hairline; the text in one reading column; a general-information notice; and the previous and next articles.',
    tags: ['article', 'insight', 'blog', 'guide', 'news'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const head = b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.text('category', 'p', { $entry: 'categories' }, { name: 'Topic', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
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
      text: 'This article is general information, not personal advice. It does not take account of your circumstances, and the rules it describes can change. Speak to an adviser before acting on it.',
      linkLabel: '',
      link: null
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
    return [head, content, nav];
  }
);

export const TENURE_INSIGHTS_INDEX = collectionLayout(
  {
    id: 'tenure-insights-index',
    name: 'Insights index',
    description: 'Every article as a ruled list with topic, date and author, then a way to arrange a first conversation.',
    tags: ['articles', 'insights', 'blog', 'index'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => [
    put(
      b,
      'blog.posts',
      { eyebrow: '', heading: '', lead: '', showExcerpt: true, showDate: true, showAuthor: true, showCategories: true, showReadMore: false },
      { variant: { layout: 'text' }, name: 'Articles' },
      { listSources: fromCollection('items', { pageLink: 'entryLink', title: 'title', date: 'publishedAt', dateLabel: 'publishedAt', excerpt: 'excerpt', image: 'cardImage', byline: 'author', category: 'categories' }) }
    ),
    conversation(b, 'Questions of your own?', 'If something here touches on your situation, tell us and we will talk it through with you before anything is agreed.')
  ]
);

export const TENURE_COLLECTION_LAYOUTS: CollectionLayout[] = [
  TENURE_PERSON_ENTRY,
  TENURE_PEOPLE_DIRECTORY,
  TENURE_SERVICE_ENTRY,
  TENURE_SERVICE_INDEX,
  TENURE_INSIGHT_ENTRY,
  TENURE_INSIGHTS_INDEX
];
