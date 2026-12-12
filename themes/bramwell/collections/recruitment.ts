/**
 * Bridgefield Talent's collection layouts: the entry and index layouts of its two collections, Specialisms and
 * Opportunities (themes/bramwell/kits/recruitment.ts).
 *
 * The entries are the theme's one record grammar (./entry.ts): a header band, then a ruled rail on the start side (the
 * facts of the record and its actions) beside the text. Every fact is read through
 * `{ $entry: 'field.<name>' }` and hides itself when the entry leaves it empty, so no row ever shows an empty label.
 *
 * Opportunities: the apply action follows the record. An open role with an application destination shows the
 * destination's button; an open role without one asks the visitor to get in touch about it; a closed role shows no
 * apply action at all, only a note and the way to send details. The index lists the open roles alone, says so plainly
 * when there are none, and always ends with the route to a conversation.
 */
import type { CollectionLayout } from '@catalogue/content';
import { eq, tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import { archiveLayout, entryLayout, type EntryClose } from './entry';

/** The links the layouts offer: the two enquiry routes on the contact page. */
const EMPLOYERS_ROUTE = { ...pageLink('contact'), anchor: 'employers' };
const CANDIDATES_ROUTE = { ...pageLink('contact'), anchor: 'candidates' };

/** The closing band of a record page: both enquiry routes, one each. A role's page is read by candidates, so theirs leads there. */
function closeFor(candidatesFirst: boolean): EntryClose {
  const employers = { label: 'Register a vacancy', link: EMPLOYERS_ROUTE };
  const candidates = { label: 'Send your details', link: CANDIDATES_ROUTE };
  const [first, second] = candidatesFirst ? [candidates, employers] : [employers, candidates];
  return {
    eyebrow: 'Talk to us',
    heading: candidatesFirst ? 'Looking for your next role?' : 'Hiring, or looking for the next role?',
    lead: candidatesFirst
      ? 'Send your details and what you want next. A consultant reads every one and replies by email; employers can brief us the same way.'
      : 'Employers brief us on a vacancy; candidates send us their details. Either way, a consultant reads it and replies by email.',
    primaryLabel: first.label,
    primaryLink: first.link,
    secondaryLabel: second.label,
    secondaryLink: second.link
  };
}

const OPEN = eq({ $entry: 'field.status' }, 'open');
const CLOSED = eq({ $entry: 'field.status' }, 'closed');

/** Specialism pages: a sector's page in the theme's one record grammar, its typical roles in the rail with both routes. */
export const RECRUITMENT_SPECIALISM_ENTRY = entryLayout({
  id: 'recruitment-specialism-entry',
  prose: { as: 'sheet', wide: true },
  name: 'Specialism',
  description: 'A sector page in the theme\'s record grammar: a poster on the strong field with the sector as large as a Home heading, its typical roles, hiring types and both enquiry routes along the foot, then the text, the other specialisms and both routes again at the end.',
  tags: ['specialism', 'sector', 'recruitment'],
  kicker: 'Specialism',
  opening: 'field',
  facts: 'across',
  back: { label: 'All specialisms', collection: 'specialisms' },
  rail: {
    heading: 'In this specialism',
    facts: [
      { label: 'Typical roles', field: 'field.roles' },
      { label: 'Hiring types', field: 'field.contracts' }
    ],
    actions: (b) => [b.link('employers', EMPLOYERS_ROUTE, 'Register a vacancy', 'primary'), b.link('candidates', CANDIDATES_ROUTE, 'Send your details', 'secondary')]
  },
  related: { eyebrow: 'Also', heading: 'Other specialisms', fields: { title: 'title', description: 'excerpt', link: 'entryLink' } },
  close: closeFor(false)
});

/** The Specialisms index: one ruled row for each sector, then both enquiry routes. */
export const RECRUITMENT_SPECIALISM_ARCHIVE = archiveLayout({
  id: 'recruitment-specialism-archive',
  name: 'Specialisms',
  description: 'A lead, then the specialisms as doors two across on the strong field: the name set large over what it covers, then both enquiry routes.',
  tags: ['specialism', 'sector', 'recruitment', 'index'],
  form: 'doors',
  lead: 'Each consultant keeps to one or two sectors, so the conversation starts from the work and the people, not from a job title.',
  cue: 'See the roles we fill',
  close: closeFor(false)
});

/** An opportunity page: the facts in the rail with the apply action that follows the record's state, the role beside them. */
export const RECRUITMENT_OPPORTUNITY_ENTRY = entryLayout({
  id: 'recruitment-opportunity-entry',
  prose: { as: 'columns' },
  name: 'Opportunity',
  description: 'A role page in the theme\'s record grammar: the title and summary (with a notice when the role is closed), status, sector, location, arrangement and contract at a glance with an apply action that hides when the role is closed or has no destination, the role beside it, other open roles and the routes at the end.',
  tags: ['opportunity', 'job', 'role', 'recruitment'],
  kicker: 'Opportunity',
  opening: 'statement',
  facts: 'across',
  // The invitation is for an open role only; a closed one has its own note in this place.
  ask: { heading: 'Sounds like you?', text: 'Send your details and name the role. A consultant rings you before anything goes to the employer.', first: true, when: OPEN, label: 'Applying for this role' },
  shortFacts: true,
  back: { label: 'All opportunities', collection: 'opportunities' },
  // The role's summary is its opening: what the work is, read before the facts and the apply action.
  excerpt: 'field.summary',
  // A closed role says so under its title, before anyone reads the role.
  headerAfter: (b) => [
    b.text('closed-flag', 'p', 'Closed: no longer taking applications', {
      name: 'Closed notice',
      when: CLOSED,
      styles: { textStyle: tok('text.eyebrow'), color: tok('color.text'), paddingBlock: tok('space.2xs'), paddingInline: tok('space.sm'), border: tok('border.strong'), alignSelf: 'start' }
    })
  ],
  rail: {
    heading: 'The role at a glance',
    facts: [
      { label: 'Status', field: 'field.status' },
      { label: 'Sector', field: 'categories' },
      { label: 'Location', field: 'field.location' },
      { label: 'Work arrangement', field: 'field.arrangement' },
      { label: 'Contract type', field: 'field.contract' }
    ],
    actions: (b) => [
      // Open, with a destination: the destination's own button (an external page or an email address).
      b.el('apply', 'div', { name: 'Apply', when: OPEN, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
        b.link('apply-link', { $entry: 'field.apply' }, 'Apply for this role', 'primary', { name: 'Apply', when: { $entry: 'field.apply' } }),
        // Open, with no destination yet: ask the consultants about it.
        b.link('ask-link', CANDIDATES_ROUTE, 'Ask about this role', 'primary', { name: 'Ask about this role', unless: { $entry: 'field.apply' } })
      ]),
      // Closed: no apply action, a plain note and the way to send details for the next one.
      b.el('closed', 'div', { name: 'Closed', when: CLOSED, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
        b.text('closed-note', 'p', 'This role no longer takes applications. Send your details and a consultant will tell you when a similar one opens.', { styles: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } }),
        b.link('closed-link', CANDIDATES_ROUTE, 'Send your details', 'secondary')
      ])
    ]
  },
  related: {
    eyebrow: 'Also open',
    heading: 'Other open roles',
    fields: { title: 'title', tag: 'field.location', description: 'field.summary', link: 'entryLink' },
    where: [{ field: 'field.status', op: 'eq', value: 'open' }],
    direction: 'desc'
  },
  close: closeFor(true)
});

/** The Opportunities index: the open roles as ruled rows; when there are none, a plain message, and always the way to get in touch. */
export const RECRUITMENT_OPPORTUNITY_ARCHIVE = archiveLayout({
  id: 'recruitment-opportunity-archive',
  name: 'Opportunities',
  description: 'A lead, then the open roles as a table (title, sector, location, work arrangement and contract), a message while none is open, and the route to send details either way.',
  tags: ['opportunity', 'job', 'recruitment', 'index'],
  form: 'table',
  titleLabel: 'Role',
  lead: 'A few of the roles on our desks, with where they are, how they are worked and how to apply.',
  summary: false,
  facts: [
    { label: 'Sector', field: 'categories' },
    { label: 'Location', field: 'field.location' },
    { label: 'Arrangement', field: 'field.arrangement' },
    { label: 'Contract', field: 'field.contract' }
  ],
  query: {
    where: [{ field: 'field.status', op: 'eq', value: 'open' }],
    direction: 'desc',
    empty: 'No roles are open at the moment. New ones are added as employers brief us, so send your details and a consultant will write when something fits.'
  },
  footnote: 'Only open roles are listed here. A role that has closed keeps its own page but takes no more applications.',
  cue: 'See the role',
  close: {
    eyebrow: 'Not seeing the right role?',
    heading: 'Tell us what you are looking for',
    lead: 'Many roles are filled before they are advertised. Send your details and what you want next, and a consultant will get in touch when one fits.',
    primaryLabel: 'Send your details',
    primaryLink: CANDIDATES_ROUTE,
    secondaryLabel: 'Register a vacancy',
    secondaryLink: EMPLOYERS_ROUTE,
    note: 'We reply by email.'
  }
});

export const RECRUITMENT_COLLECTION_LAYOUTS: CollectionLayout[] = [
  RECRUITMENT_SPECIALISM_ENTRY,
  RECRUITMENT_SPECIALISM_ARCHIVE,
  RECRUITMENT_OPPORTUNITY_ENTRY,
  RECRUITMENT_OPPORTUNITY_ARCHIVE
];
