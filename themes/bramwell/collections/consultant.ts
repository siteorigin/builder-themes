/**
 * Northline Advisory's collection layouts: a service and a case study on a page of their own (the theme's one record
 * grammar, ./entry.ts), and how the two indexes list them. Every layout is made of Bramwell's own components, bound to the entry (`{ $entry: field }`)
 * or, on an index, to the collection's entries (a list connected to `$current`), so a field an entry leaves empty
 * leaves no heading or wrapper behind (`when`).
 */
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { archiveLayout, entryLayout } from './entry';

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

export const CONSULTANT_SERVICE_ENTRY = entryLayout({
  id: 'consultant-service-entry',
  name: 'Service',
  description: 'A service page in the theme\'s record grammar: the title band, the service at a glance with the enquiry action beside the full description, what the client keeps, the other services and an enquiry invitation.',
  tags: ['service', 'consulting', 'advisory'],
  kicker: 'Service',
  back: { label: 'All services', collection: 'services' },
  rail: { heading: 'At a glance', factList: 'field.facts', actions: (b) => [b.link('enquire', pageLink('contact'), 'Discuss your needs', 'primary', { name: 'Enquiry' })] },
  sections: (b) => [
    put(
      b,
      'features.grid',
      { eyebrow: 'What you receive', heading: 'The work you keep', lead: '', items: { $entry: 'field.deliverables', fields: { title: 'title', description: 'detail' } } },
      // The record's band above keeps its own bottom padding, so this section adds none on top: one seam.
      { variant: { layout: 'index' }, name: 'What you receive', overrides: { root: { base: { paddingBlockStart: '0' } } } },
      { when: { $entry: 'field.deliverables' } }
    )
  ],
  related: { eyebrow: 'Also', heading: 'Other ways we work', fields: SERVICE_ROWS },
  close: {
    heading: 'Tell us what you are dealing with',
    lead: 'A first conversation costs you an hour and a few notes. We say plainly whether we are the right people to help.',
    primaryLabel: 'Discuss your needs',
    primaryLink: pageLink('contact')
  }
});

export const CONSULTANT_SERVICE_ARCHIVE = archiveLayout({
  id: 'consultant-service-archive',
  name: 'Services index',
  description: 'A lead, then each service as a ruled row that opens its page: its name beside what it is, then an enquiry invitation.',
  tags: ['service', 'index', 'consulting'],
  lead: 'Each service is a defined piece of work with a written scope. Most clients start with one.',
  words: (b) => [b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body') } })],
  cue: 'See the service →',
  close: {
    heading: 'Not sure which one fits?',
    lead: 'Most engagements begin with a conversation about the problem, not a choice from a list.',
    primaryLabel: 'Discuss your needs',
    primaryLink: pageLink('contact'),
    note: 'We reply by email.'
  }
});

export const CONSULTANT_CASE_ENTRY = entryLayout({
  id: 'consultant-case-entry',
  name: 'Case study',
  description: 'A case study in the theme\'s record grammar: the title band, the engagement at a glance beside its lead picture and account, other case studies and an enquiry invitation.',
  tags: ['case study', 'project', 'consulting'],
  // An example engagement, said so above the title, so no owner publishes it as their own result by accident.
  kicker: 'Example engagement',
  back: { label: 'All case studies', collection: 'case-studies' },
  rail: { heading: 'The engagement', factList: 'field.facts', actions: (b) => [b.link('enquire', pageLink('contact'), 'Discuss your needs', 'primary', { name: 'Enquiry' })] },
  picture: true,
  related: { eyebrow: 'More work', heading: 'Other case studies', fields: CASE_ROWS, direction: 'desc' },
  close: {
    heading: 'Facing something similar?',
    lead: 'Tell us what is going on. We will say honestly whether we can help.',
    primaryLabel: 'Discuss your needs',
    primaryLink: pageLink('contact')
  }
});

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
      // The features.grid index, not the shared archive rows: only its list can say something when nothing is published.
      { eyebrow: '', heading: '', lead: 'Examples of the work, each told as it happened: the situation, what we did and what it changed.', headingLevel: 'h1' },
      { variant: { layout: 'index' }, name: 'Case studies', overrides: { root: { base: { paddingBlockStart: tok('space.md') } } } },
      {
        listSources: {
          items: {
            ...entriesOfThisCollection(CASE_ROWS, 'desc').items,
            empty: 'No case studies are published yet. The services pages describe the work we take on, and a first conversation is the quickest way to see whether it fits.'
          }
        }
      }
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
