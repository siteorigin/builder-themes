/**
 * Collection layouts for the Westmere Planning (financial-adviser) kit: service entries and index, resource (article)
 * entries and index. They reuse the professional-services factories of the law-firm kit with their own words, fields and
 * a general-information note that makes no promise about investments.
 */
import type { CollectionLayout } from '@catalogue/content';
import { articleArchiveLayout, articleEntryLayout, recordArchiveLayout, recordEntryLayout } from './law-firm';

const GENERAL_NOTE = 'This page is general information, not personal advice. The value of investments can fall as well as rise, and you may get back less than you put in.';

export const FINANCIAL_ADVISER_COLLECTION_LAYOUTS: CollectionLayout[] = [
  recordEntryLayout({
    id: 'financial-adviser-service-entry',
    name: 'Financial adviser: service',
    description: 'A service: header band, the text beside a ruled panel (who it suits, what it covers, first step), then an action to arrange an introduction and a general note.',
    kicker: 'Service',
    panelHeading: 'At a glance',
    facts: [
      { field: 'suitedTo', label: 'Who it suits' },
      { field: 'covers', label: 'What it covers' },
      { field: 'firstStep', label: 'First step' }
    ],
    contactLabel: 'Arrange an introduction',
    note: GENERAL_NOTE,
    back: { label: 'All services', collection: 'services' }
  }),
  recordArchiveLayout({
    id: 'financial-adviser-service-archive',
    name: 'Financial adviser: services index',
    description: 'Services as ruled rows: the name as a link beside a summary and who it suits.',
    facts: [{ field: 'suitedTo', label: 'Who it suits' }]
  }),
  articleEntryLayout({
    id: 'financial-adviser-resource-entry',
    name: 'Financial adviser: resource',
    description: 'A resource: a header band with category, title, lead, date and author, then the text in one reading column and links to the next and previous.',
    note: GENERAL_NOTE
  }),
  articleArchiveLayout({
    id: 'financial-adviser-resource-archive',
    name: 'Financial adviser: resources index',
    description: 'Resources as ruled rows: category and date beside the title and its lead.'
  })
];
