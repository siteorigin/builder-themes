/**
 * Clearbrook Accounting's collection layouts: how a service reads on a page of its own and how the services index
 * lists them. Made of Bramwell's own components, bound to the entry (`{ $entry: field }`) or, on an index, to the
 * collection's entries (a list connected to `$current`), so a field an entry leaves empty leaves nothing behind.
 */
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { railAndText } from './consultant';

type Extra = { when?: unknown; listSources?: unknown };

/** Places a component and adds what a placement in a collection layout can carry beyond its props. */
function put(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], extra: Extra = {}): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], extra);
  return id;
}

/** This collection's own published entries, in the order they were written, each as an item that links to its page. */
const otherServices = (excludeCurrent: boolean) => ({
  items: {
    query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: 'asc' }], ...(excludeCurrent ? { excludeCurrent: true } : {}) },
    fields: { title: 'title', tag: 'field.rhythm', description: 'excerpt', link: 'entryLink' }
  }
});

const ENQUIRY = (b: ContentBuilder, heading: string, lead: string) =>
  b.place(
    'cta.banner',
    { eyebrow: '', heading, lead, primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' },
    { variant: { tone: 'brand' } }
  );

export const ACCOUNTANT_SERVICE_ENTRY = collectionLayout(
  {
    id: 'accountant-service-entry',
    name: 'Service',
    description: 'A service page: its name and summary, the full description beside an at-a-glance panel (who it suits, recurring support, what to bring to the first conversation), the other services and a consultation request.',
    tags: ['service', 'accounting', 'bookkeeping', 'tax'],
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
        { eyebrow: 'Also', heading: 'Other services', lead: '' },
        { variant: { layout: 'index', tone: 'muted' }, name: 'Other services' },
        { listSources: otherServices(true) }
      ),
      ENQUIRY(b, 'Talk through what you need', 'Tell us about the business and which of these you are looking for. We will say what is involved before anything is agreed.')
    ];
  }
);

export const ACCOUNTANT_SERVICE_ARCHIVE = collectionLayout(
  {
    id: 'accountant-service-archive',
    name: 'Services index',
    description: 'The services as ruled index rows, each with how often it recurs and a link to its page, with a consultation request beneath.',
    tags: ['service', 'index', 'accounting'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '' }, { variant: { layout: 'index' }, name: 'Services' }, { listSources: otherServices(false) }),
    ENQUIRY(b, 'Not sure which you need?', 'Many clients start with one service and add others later. Tell us where you are now and we will suggest a sensible place to begin.')
  ]
);

export const ACCOUNTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [ACCOUNTANT_SERVICE_ENTRY, ACCOUNTANT_SERVICE_ARCHIVE];
