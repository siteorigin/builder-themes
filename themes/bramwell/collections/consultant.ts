/**
 * Northline Advisory's collection layouts: how a service and a case study read on a page of their own, and how the
 * two indexes list them. Every layout is made of Bramwell's own components, bound to the entry (`{ $entry: field }`)
 * or, on an index, to the collection's entries (a list connected to `$current`), so a field an entry leaves empty
 * leaves no heading or wrapper behind (`when`).
 */
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

type Extra = { when?: unknown; listSources?: unknown };

/** Places a component and adds what a placement in a collection layout can carry beyond its props. */
function put(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], extra: Extra = {}): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], extra);
  return id;
}

/** A list of this collection's own entries, newest or manual order, each as an item that links to its page. */
const entriesOfThisCollection = (fields: Record<string, string>, direction: 'asc' | 'desc', excludeCurrent = false) => ({
  items: { query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction }], ...(excludeCurrent ? { excludeCurrent: true } : {}) }, fields }
});

const SERVICE_ROWS = { title: 'title', description: 'excerpt', link: 'entryLink' };
const CASE_ROWS = { title: 'title', tag: 'field.sector', description: 'excerpt', link: 'entryLink' };

/**
 * The facts in a start rail and the account beside it at reading measure, as the theme's other record pages have it: the
 * prose takes two thirds of the column rather than half, and stacks under the facts on a phone.
 */
export function railAndText(b: ContentBuilder, id: string, name: string, rail: string, text: string[]): string {
  return b.el(id, 'section', { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el(
      `${id}-row`,
      'div',
      {
        name: 'Rail and text',
        styles: {
          base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' },
          desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.3xl'), align: 'start' }
        }
      },
      [
        b.el(`${id}-rail`, 'aside', { name: 'Rail' }, [rail]),
        b.el(`${id}-text`, 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading') } } }, text)
      ]
    )
  ]);
}

export const CONSULTANT_SERVICE_ENTRY = collectionLayout(
  {
    id: 'consultant-service-entry',
    name: 'Service',
    description: 'A service page: its name and summary, the full description beside an at-a-glance panel, what the client receives, the other services and an enquiry invitation.',
    tags: ['service', 'consulting', 'advisory'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const body = b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } });
    const facts = put(b, 'block.facts', { heading: 'At a glance', items: { $entry: 'field.facts', fields: { label: 'label', value: 'value' } } }, { name: 'At a glance' }, { when: { $entry: 'field.facts' } });
    return [
      put(b, 'intro.page', { eyebrow: 'Service', heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { name: 'Title' }),
      railAndText(b, 'description', 'Description and facts', facts, [body]),
      put(
        b,
        'features.grid',
        { eyebrow: 'What you receive', heading: 'The work you keep', lead: '', items: { $entry: 'field.deliverables', fields: { title: 'title', description: 'detail' } } },
        { variant: { layout: 'index', tone: 'muted' }, name: 'What you receive' },
        { when: { $entry: 'field.deliverables' } }
      ),
      put(
        b,
        'features.grid',
        { eyebrow: 'Also', heading: 'Other ways we work', lead: '' },
        { variant: { layout: 'index' }, name: 'Other services' },
        { listSources: entriesOfThisCollection(SERVICE_ROWS, 'asc', true) }
      ),
      b.place('cta.banner', {
        eyebrow: '',
        heading: 'Tell us what you are dealing with',
        lead: 'A first conversation costs you an hour and a few notes. We say plainly whether we are the right people to help.',
        primaryLabel: 'Discuss your needs',
        primaryLink: pageLink('contact'),
        secondaryLabel: '',
      note: 'We reply by email.'
    }, { variant: { tone: 'brand' } })
    ];
  }
);

export const CONSULTANT_SERVICE_ARCHIVE = collectionLayout(
  {
    id: 'consultant-service-archive',
    name: 'Services index',
    description: 'The services as ruled index rows, each linking to its page, with an enquiry invitation beneath.',
    tags: ['service', 'index', 'consulting'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(
      b,
      'features.grid',
      { eyebrow: '', heading: '', lead: '' },
      { variant: { layout: 'index' }, name: 'Services' },
      { listSources: entriesOfThisCollection(SERVICE_ROWS, 'asc') }
    ),
    b.place('cta.banner', {
      eyebrow: '',
      heading: 'Not sure which one fits?',
      lead: 'Most engagements begin with a conversation about the problem, not a choice from a list.',
      primaryLabel: 'Discuss your needs',
      primaryLink: pageLink('contact'),
      secondaryLabel: '',
      note: 'We reply by email.'
    }, { variant: { tone: 'brand' } })
  ]
);

export const CONSULTANT_CASE_ENTRY = collectionLayout(
  {
    id: 'consultant-case-entry',
    name: 'Case study',
    description: 'A case study: title and summary, its lead picture, the account beside a panel of project facts, other case studies and an enquiry invitation.',
    tags: ['case study', 'project', 'consulting'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const picture = b.image('picture', { $entry: 'featuredImage' }, { name: 'Lead picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } });
    const body = b.rich('body', { $entry: 'body' }, { name: 'Account', when: { $entry: 'body' } });
    const facts = put(b, 'block.facts', { heading: 'The engagement', items: { $entry: 'field.facts', fields: { label: 'label', value: 'value' } } }, { name: 'The engagement' }, { when: { $entry: 'field.facts' } });
    return [
      // An example engagement, said so above the title, so no owner publishes it as their own result by accident.
      put(b, 'intro.page', { eyebrow: 'Example engagement', heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { name: 'Title' }),
      railAndText(b, 'account', 'Account and facts', facts, [picture, body]),
      put(
        b,
        'features.grid',
        { eyebrow: 'More work', heading: 'Other case studies', lead: '' },
        { variant: { layout: 'index', tone: 'muted' }, name: 'Other case studies' },
        { listSources: entriesOfThisCollection(CASE_ROWS, 'desc', true) }
      ),
      b.place('cta.banner', {
        eyebrow: '',
        heading: 'Facing something similar?',
        lead: 'Tell us what is going on. We will say honestly whether we can help.',
        primaryLabel: 'Discuss your needs',
        primaryLink: pageLink('contact'),
        secondaryLabel: '',
      note: 'We reply by email.'
    }, { variant: { tone: 'brand' } })
    ];
  }
);

export const CONSULTANT_CASE_ARCHIVE = collectionLayout(
  {
    id: 'consultant-case-archive',
    name: 'Case studies index',
    description: 'The case studies as ruled index rows, each linking to its account, with an enquiry invitation beneath.',
    tags: ['case study', 'index', 'consulting'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(
      b,
      'features.grid',
      { eyebrow: '', heading: '', lead: '' },
      { variant: { layout: 'index' }, name: 'Case studies' },
      { listSources: entriesOfThisCollection(CASE_ROWS, 'desc') }
    ),
    b.place('cta.banner', {
      eyebrow: '',
      heading: 'Have a similar problem?',
      lead: 'Every engagement starts with listening. Tell us about yours.',
      primaryLabel: 'Discuss your needs',
      primaryLink: pageLink('contact'),
      secondaryLabel: '',
      note: 'We reply by email.'
    }, { variant: { tone: 'brand' } })
  ]
);

export const CONSULTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [
  CONSULTANT_SERVICE_ENTRY,
  CONSULTANT_SERVICE_ARCHIVE,
  CONSULTANT_CASE_ENTRY,
  CONSULTANT_CASE_ARCHIVE
];
