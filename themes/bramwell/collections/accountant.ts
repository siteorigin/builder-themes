/**
 * Clearbrook Accounting's collection layouts: how a service reads on a page of its own and how the services index
 * lists them, in the theme's shared record and index grammar (./entry), bound to the entry or, on an index, to the
 * entries the page lists, so a field an entry leaves empty leaves nothing behind.
 */
import type { CollectionLayout } from '@catalogue/content';
import { pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { archiveLayout, entryLayout } from './entry';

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

export const ACCOUNTANT_SERVICE_ARCHIVE = archiveLayout({
  id: 'accountant-service-archive',
  name: 'Services index',
  description: 'A lead, then each service as a ruled row that opens its page: its name and how often it recurs beside what it covers, then a consultation request.',
  tags: ['service', 'index', 'accounting'],
  lead: 'Take one service or several. Each is agreed in writing before work starts.',
  meta: (b) => [b.text('row-rhythm', 'p', { $item: 'field.rhythm' }, { name: 'How often', when: { $item: 'field.rhythm' }, styles: { textStyle: tok('text.small'), color: tok('color.brand') } })],
  words: (b) => [b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body') } })],
  cue: 'See the service →',
  close: {
    heading: 'Not sure which you need?',
    lead: 'Many clients start with one service and add others later. Tell us where you are now and we will suggest a sensible place to begin.',
    primaryLabel: 'Request a consultation',
    primaryLink: pageLink('contact'),
    note: 'We reply by email.'
  }
});

export const ACCOUNTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [ACCOUNTANT_SERVICE_ENTRY, ACCOUNTANT_SERVICE_ARCHIVE];
