/**
 * Northpoint Technology's collection layouts: the entry and index layouts of its two collections, Services and Projects
 * (themes/bramwell/kits/it-services.ts).
 *
 * The entries are the theme's one record grammar (./entry.ts): a header band, then a ruled rail on the start side (the
 * facts of the record and its action) beside the text. Every fact is read through `{ $entry: 'field.<name>' }` and hides
 * itself when the entry leaves it empty, so no row ever shows an empty label. A project's lead picture, when it has
 * one, sits above its text at 3:2; without one the page is simply text. The Builder puts the collection's name above an
 * index layout as the page's one h1, so the index layouts open with a plain sentence, not a second title.
 */
import type { CollectionLayout } from '@catalogue/content';
import { pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { archiveLayout, entryLayout, type EntryClose } from './entry';

type B = ContentBuilder;

const ENQUIRY_LEAD = 'Tell us what is happening in the business. We reply by email, usually with a question or two, and suggest a call if it would help.';

/** The closing band of an index: the one enquiry route. */
const enquiry = (heading: string): EntryClose => ({ eyebrow: 'Talk to us', heading, lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact'), note: '' });

const enquire = (b: B) => [b.link('enquire', pageLink('contact'), 'Discuss your business needs', 'primary', { name: 'Enquiry' })];

export const IT_SERVICE_ENTRY = entryLayout({
  id: 'it-services-service-entry',
  prose: { as: 'columns', wide: true },
  name: 'Service',
  description: 'A service page in the theme\'s record grammar: the title and summary, how it is delivered and who it suits at a glance with the enquiry action beside the text, the other services and the enquiry route at the end.',
  tags: ['service', 'it', 'managed services'],
  kicker: 'Service',
  opening: 'masthead',
  facts: 'across',
  ask: { heading: 'Not sure this covers what you need?', text: 'Say what you have now and who looks after it. We will tell you which parts this covers and which are a project.' },
  back: { label: 'All services', collection: 'services' },
  rail: {
    heading: 'The service at a glance',
    facts: [
      { label: 'How it is delivered', field: 'field.delivery' },
      { label: 'Suits', field: 'field.suits' },
      { label: 'Typically covers', field: 'field.covers' }
    ],
    actions: enquire
  },
  related: { eyebrow: 'Also', heading: 'Other services', fields: { title: 'title', tag: 'field.delivery', description: 'excerpt', link: 'entryLink' } },
  close: { heading: 'Talk it through with us', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_SERVICE_ARCHIVE = archiveLayout({
  id: 'it-services-service-archive',
  cue: 'See the service',
  name: 'Services',
  description: 'A sentence on how the services fit together and a table of them: the name, how each is delivered and what it covers.',
  tags: ['service', 'it', 'index'],
  lead: 'Some are recurring, some are projects, and most businesses use more than one. Each page says what the service covers and where it stops.',
  form: 'table',
  titleLabel: 'Service',
  summary: false,
  facts: [
    { label: 'How it is delivered', field: 'field.delivery' },
    { label: 'What it covers', field: 'field.covers' }
  ],
  close: enquiry('Not sure which one you need?')
});

export const IT_PROJECT_ENTRY = entryLayout({
  id: 'it-services-project-entry',
  prose: { as: 'hung' },
  name: 'Project',
  description: 'A project page in the theme\'s record grammar: the title and summary, who it was for and what we did at a glance beside the lead picture and the account, other projects and the enquiry route at the end.',
  tags: ['project', 'case study', 'it'],
  kicker: 'Example project',
  opening: 'masthead',
  back: { label: 'All projects', collection: 'projects' },
  rail: {
    heading: 'The project at a glance',
    facts: [
      { label: 'Example client', field: 'field.client' },
      { label: 'Sector', field: 'categories' },
      { label: 'The work', field: 'field.work' },
      { label: 'Engagement', field: 'field.engagement' }
    ],
    actions: enquire
  },
  picture: true,
  related: { eyebrow: 'More work', heading: 'Other projects', fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
  close: { eyebrow: 'Talk to us', heading: 'Facing something similar?', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_PROJECT_ARCHIVE = archiveLayout({
  id: 'it-services-project-archive',
  cue: 'Read the project',
  name: 'Projects',
  description: 'A sentence on what the examples are and a table of the projects: a small picture, the title, the sector, the work and the kind of engagement.',
  tags: ['project', 'case study', 'it', 'index'],
  lead: 'Each project says what the situation was, what we did and what the work produced, without numbers we cannot stand behind.',
  form: 'table',
  pictured: true,
  titleLabel: 'Project',
  summary: false,
  facts: [
    { label: 'Sector', field: 'categories' },
    { label: 'The work', field: 'field.work' },
    { label: 'Engagement', field: 'field.engagement' }
  ],
  close: enquiry('Facing something similar?')
});

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
