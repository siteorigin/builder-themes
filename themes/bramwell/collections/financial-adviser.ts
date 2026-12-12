/**
 * Collection layouts for the Westmere Planning (financial-adviser) kit: service entries and index, resource (article)
 * entries and index. They reuse the professional-services factories of the law-firm kit with their own words, fields and
 * a general-information note that makes no promise about investments.
 */
import type { CollectionLayout } from '@catalogue/content';
import { articleArchiveLayout, articleEntryLayout, recordArchiveLayout, recordEntryLayout } from './law-firm';

const CLOSE = {
  heading: 'Talk it through before you decide',
  lead: 'An introduction is a conversation about where you are and what you want to happen next. We say how we are paid before anything is agreed.',
  label: 'Arrange an introduction'
};

const GENERAL_NOTE = 'This page is general information, not personal advice. The value of investments can fall as well as rise, and you may get back less than you put in.';

export const FINANCIAL_ADVISER_COLLECTION_LAYOUTS: CollectionLayout[] = [
  recordEntryLayout({
    id: 'financial-adviser-service-entry',
    prose: { as: 'hung', wide: true },
    opening: 'ledger',
    name: 'Financial adviser: service',
    description: 'A service in the theme\'s record grammar: the title over three ruled rows, who it suits, what it covers and the first step, with the action to arrange an introduction, then the text in the same column, a general note, the other services and a closing band.',
    kicker: 'Service',
    panelHeading: 'At a glance',
    facts: [
      { field: 'suitedTo', label: 'Who it suits' },
      { field: 'covers', label: 'What it covers' },
      { field: 'firstStep', label: 'First step' }
    ],
    contactLabel: 'Arrange an introduction',
    note: GENERAL_NOTE,
    back: { label: 'All services', collection: 'services' },
    related: { eyebrow: 'Also', heading: 'Other ways we help' },
    close: CLOSE
  }),
  recordArchiveLayout({
    id: 'financial-adviser-service-archive',
    form: 'chapters',
    name: 'Financial adviser: services index',
    description: 'Services one after another with room around them, each opening its page: the name set large beside a summary and who it suits, then a closing band to arrange an introduction.',
    lead: 'Each service has its own page: what it covers, who it suits and how it usually begins.',
    facts: [{ field: 'suitedTo', label: 'Who it suits' }],
    cue: 'See the service',
    close: CLOSE
  }),
  articleEntryLayout({
    id: 'financial-adviser-resource-entry',
    prose: { as: 'chapters', wide: true },
    facts: 'across',
    relatedAs: 'columns',
    name: 'Financial adviser: resource',
    description: 'A resource in the theme\'s record grammar: the title and summary, its topic, date and author at a glance beside the text, a general note, more resources and a closing band.',
    note: GENERAL_NOTE,
    kicker: 'Resource',
    back: { label: 'All resources', collection: 'resources' },
    related: { eyebrow: 'Read next', heading: 'More resources' },
    close: CLOSE
  }),
  articleArchiveLayout({
    id: 'financial-adviser-resource-archive',
    form: 'rows',
    leadAs: 'rail',
    name: 'Financial adviser: resources index',
    description: 'The lead and the way to arrange an introduction in the rail beside the guides, each a large ruled row: the topic and date, the title and its lead, then a closing band to arrange an introduction.',
    lead: 'Guides to questions people often ask before a first conversation. General information, not advice on your own circumstances.',
    cue: 'Read the guide',
    close: CLOSE
  })
];
