/**
 * Tenure's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults;
 * buttons carry their natural page, so a site without it gets none. Nothing here is proof the owner has not given.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';

const muted = { variant: { tone: 'muted' } };

const begin = { primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null };

export const TENURE_PATTERNS: Pattern[] = [
  // Openings.
  pattern(
    { id: 'tenure-plaque-and-figures', name: 'Plaque and figures', description: 'The plaque on a photograph, then the strip of figures on linen directly under it.', category: 'hero', tags: ['hero', 'plaque', 'figures', 'opening', 'home'] },
    (b) => [
      b.place('hero.split', { image: sampleImage('private-office'), primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: 'How we work', secondaryLink: pageLink('approach') }),
      b.place('stats.row', {}, muted)
    ]
  ),
  pattern(
    { id: 'tenure-plain-plaque', name: 'Plaque without a picture', description: 'The plaque alone on the deep ground: the proposition, one action and an arrow link.', category: 'hero', tags: ['hero', 'plaque', 'type', 'no image'] },
    (b) => [b.place('hero.split', { primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: 'How we work', secondaryLink: pageLink('approach') })]
  ),

  // People.
  pattern(
    { id: 'tenure-people-and-services', name: 'People, then services', description: 'The people you would sit with, then the services with who advises on each.', category: 'content', tags: ['team', 'people', 'services', 'advised by'] },
    (b) => [b.place('team.grid'), b.place('features.grid', {}, muted)]
  ),
  pattern(
    { id: 'tenure-directory', name: 'Adviser directory', description: 'Everyone at the firm, filtered by area of focus, then a way to arrange a conversation.', category: 'content', tags: ['team', 'directory', 'filter', 'advisers'] },
    (b) => [b.place('team.directory'), b.place('cta.banner', begin, muted)]
  ),

  // Process.
  pattern(
    { id: 'tenure-first-meetings-and-cycle', name: 'First meetings, then the cycle', description: 'What happens before a client commits, as numbered steps, then the review cycle that follows.', category: 'content', tags: ['process', 'steps', 'cycle', 'review', 'how we work'] },
    (b) => [b.place('content.steps'), b.place('content.cycle', {}, muted)]
  ),

  // Regulatory.
  pattern(
    { id: 'tenure-table-and-notice', name: 'Table with its notice', description: 'A ruled table with a level of risk in words and bars, and the risk warning in its notes line.', category: 'content', tags: ['table', 'disclosure', 'risk', 'notice', 'investments'] },
    (b) => [b.place('data.table', { levelColumn: 'Risk', noteLabel: 'Investment risk' }, { variant: { tone: 'muted', narrow: 'rows' } })]
  ),
  pattern(
    { id: 'tenure-registration', name: 'Registration and complaints', description: 'The firm’s registration as a ledger beside how to complain, every detail an example for the owner to replace.', category: 'content', tags: ['registration', 'regulatory', 'complaints', 'disclosures'] },
    (b) => [
      b.place('layout.split', {}, {
        slots: {
          primary: [b.place('block.registration')],
          secondary: [b.place('block.disclosure', { label: 'How to complain', text: 'If you are unhappy with our service, tell us first and we will respond in writing. If you are still unhappy you can refer your complaint to the independent complaints service for our profession.' })]
        }
      })
    ]
  ),
  pattern(
    { id: 'tenure-form-and-notice', name: 'Enquiry form with its notice', description: 'An enquiry form on linen whose introduction says that sending it makes no client relationship.', category: 'conversion', tags: ['form', 'contact', 'enquiry', 'disclosure'] },
    (b) => [
      b.place('contact.form', { endpoint: '', accessKey: '', lead: 'A sentence or two is plenty. Sending it does not make you a client, and we cannot advise until we have agreed terms, so please leave out account numbers and other confidential details.' }, muted)
    ]
  ),

  // Closing.
  pattern(
    { id: 'tenure-start-a-conversation', name: 'Start with a conversation', description: 'The quiet closing ask on linen, before the deep footer.', category: 'conversion', tags: ['cta', 'contact', 'closing', 'conversation'] },
    (b) => [b.place('cta.banner', begin, muted)]
  )
];
