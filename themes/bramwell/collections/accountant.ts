/**
 * Clearbrook Accounting's collection layouts: how a service reads on a page of its own and how the services index
 * lists them. Made of Bramwell's own components, bound to the entry (`{ $entry: field }`) or, on an index, to the
 * collection's entries (a list connected to `$current`), so a field an entry leaves empty leaves nothing behind.
 */
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entryLayout } from './entry';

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

export const ACCOUNTANT_SERVICE_ENTRY = entryLayout({
  id: 'accountant-service-entry',
  name: 'Service',
  description: 'A service page in the theme\'s record grammar: the title band, the service at a glance (who it suits, recurring support, what to bring to the first conversation) with the consultation action beside the full description, the other services and a consultation request.',
  tags: ['service', 'accounting', 'bookkeeping', 'tax'],
  kicker: 'Service',
  back: { label: 'All services', collection: 'services' },
  rail: { heading: 'At a glance', factList: 'field.facts', actions: (b) => [b.link('enquire', pageLink('contact'), 'Request a consultation', 'primary', { name: 'Enquiry' })] },
  related: { eyebrow: 'Also', heading: 'Other services', fields: { title: 'title', tag: 'field.rhythm', description: 'excerpt', link: 'entryLink' } },
  close: {
    heading: 'Talk through what you need',
    lead: 'Tell us about the business and which of these you are looking for. We will say what is involved before anything is agreed.',
    primaryLabel: 'Request a consultation',
    primaryLink: pageLink('contact')
  }
});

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
    // No heading of its own under the page's h1 (the collection's name), so each row's title is an h2.
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '', headingLevel: 'h1' }, { variant: { layout: 'index' }, name: 'Services' }, { listSources: otherServices(false) }),
    ENQUIRY(b, 'Not sure which you need?', 'Many clients start with one service and add others later. Tell us where you are now and we will suggest a sensible place to begin.')
  ]
);

export const ACCOUNTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [ACCOUNTANT_SERVICE_ENTRY, ACCOUNTANT_SERVICE_ARCHIVE];
