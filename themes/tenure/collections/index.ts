/**
 * Tenure's collection layouts, shared by its kits: an adviser's profile and the adviser directory (a People
 * collection), a service and the services index (a Services collection), and an insight article with its index (an
 * Insights collection). Made of Tenure's own components bound to the entry (`{ $entry: field }`) or, on an index, to
 * the collection's entries (a list connected to `$current`), so a field an entry leaves empty leaves nothing behind.
 *
 * The fields they read, which every kit's collections declare:
 * - People: `role`, `focus` (what they work on), `motto` (a line in their own words), `areas` (comma-separated areas
 *   of focus, the directory's filter), `details` (label, value and link rows: the office's phone and their email),
 *   `invite` and `inviteLink` (the profile's button, naming them, and where it goes), `workLabel` and `workLink` (a
 *   link to the page about their work), `qualifications`, `registration` (their regulatory status, an example
 *   until the owner gives it, or that they work under the firm's) and `registerLink` (their entry
 *   on the public register).
 * - Services: `suitedTo`, `advisedBy`, `adviserPortrait` (a picture of the person named first) and `facts` (label and
 *   value rows); their featured image opens the pages of the layouts that show one.
 * - Insights: the editorial collection's own fields (categories, author, date, reading time).
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';
import { collectionLayout, collectionLink, pageLink, sampleImage } from '@catalogue/content-dsl';

type Extra = { when?: unknown; listSources?: unknown };

/** Places a component and adds what a placement in a collection layout can carry beyond its props. */
function put(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2] = {}, extra: Extra = {}): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], extra);
  return id;
}

/** This collection's published entries, in its order, read into a list's items. */
const fromCollection = (prop: string, fields: Record<string, string>, opts: { excludeCurrent?: boolean; direction?: 'asc' | 'desc' } = {}) => ({
  [prop]: {
    query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: opts.direction ?? 'desc' }], ...(opts.excludeCurrent ? { excludeCurrent: true } : {}) },
    fields
  }
});

/** A service as a list reads it; its "Advised by" names go to the People page (the list's `advisersLink`). */
const SERVICE_LIST_FIELDS = { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', advisersLink: 'field.adviserLink', portrait: 'field.adviserPortrait', link: 'entryLink' };
/** The same, with each service's own picture over its title. */
const SERVICE_PICTURE_FIELDS = { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', advisersLink: 'field.adviserLink', image: 'featuredImage', link: 'entryLink' };
const TO_PEOPLE = { advisersLink: collectionLink('people') };

const PEOPLE_FIELDS = { name: 'title', role: 'field.role', focus: 'field.focus', areas: 'field.areas', portrait: 'featuredImage', link: 'entryLink' };

/**
 * How each kind of practice asks: the words on the button, and what a visitor would want to know first, as a ledger
 * beside them. Every kit's collection pages end in its own practice's words.
 */
const ASKS = {
  planner: { action: 'Arrange a first conversation', facts: [['Your time', 'One hour'], ['What it costs', 'No charge']] },
  office: { action: 'Request an introduction', facts: [['Who replies', 'A principal'], ['Where we meet', 'At the office, or at home']] },
  broker: { action: 'Review my cover', facts: [['What to bring', 'The policies you have'], ['If you need to claim', 'Ring the office']] },
  estate: { action: 'Book a consultation', facts: [['Where we meet', 'Here, by phone, or at home'], ['The first call', 'No charge']] }
} as const;
type Ask = keyof typeof ASKS;

/** How a practice closes: on the plaque that stands on the footer, or, a private office, in a letter on its own paper. */
const PLAQUE = { tone: 'inverse', layout: 'compact' };
const LETTER = { tone: 'sheet', layout: 'letter' };
const CLOSES: Record<Ask, Record<string, string>> = { planner: PLAQUE, office: LETTER, broker: PLAQUE, estate: PLAQUE };

/** What a visitor would want to know first, as rows. */
const askFacts = (ask: Ask) => ASKS[ask].facts.map(([label, value]) => ({ label, value, link: { type: 'none', target: '' } }));

/** The way every page of these ends: the practice's own next step, never a sale. */
const conversation = (b: ContentBuilder, heading: string, lead: string, ask: Ask = 'planner', close: Record<string, string> = CLOSES[ask]) =>
  b.place(
    'cta.banner',
    {
      eyebrow: '', heading, lead, primaryLabel: ASKS[ask].action, primaryLink: { ...pageLink('contact'), anchor: 'enquiry' }, secondaryLabel: '', secondaryLink: null,
      contacts: askFacts(ask)
    },
    { variant: close, name: 'Next step' }
  );

/** Text whose words link somewhere: a heading to its entry, names to the people they belong to. */
function linkedText(b: ContentBuilder, id: string, tag: 'h2' | 'h3' | 'p', text: string | { $item: string } | { $entry: string }, link: unknown, opts: Parameters<ContentBuilder['text']>[3] = {}): string {
  const node = b.text(id, tag, text, opts);
  Object.assign(b.nodes[node], { link });
  return node;
}

export const TENURE_PERSON_ENTRY = collectionLayout(
  {
    id: 'tenure-person-entry',
    name: 'Adviser profile',
    description: 'One adviser: their portrait beside their role, name, what they work on and a line in their own words; how to reach them, with a button that names them; their background, qualifications and registration; then the colleagues they work with.',
    tags: ['person', 'adviser', 'profile', 'team', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    // The person, how to reach them and their story in one opening, so the number and a button that names them are
    // on a phone's first screen; their qualifications and registration sit quietly under the portrait.
    put(
      b,
      'team.profile',
      {
        showBreadcrumbs: true,
        portrait: { $entry: 'featuredImage' },
        eyebrow: { $entry: 'field.role' },
        heading: { $entry: 'title' },
        lead: { $entry: 'field.focus' },
        quote: { $entry: 'field.motto' },
        contacts: { $entry: 'field.details', fields: { label: 'label', value: 'value', link: 'link' } },
        primaryLabel: { $entry: 'field.invite' },
        primaryLink: { $entry: 'field.inviteLink' },
        secondaryLabel: { $entry: 'field.workLabel' },
        secondaryLink: { $entry: 'field.workLink' },
        body: { $entry: 'body' },
        qualifications: { $entry: 'field.qualifications' },
        registration: { $entry: 'field.registration' },
        verifyLabel: 'Check the public register',
        verifyLink: { $entry: 'field.registerLink' },
        firmLabel: 'The firm’s registration and complaints',
        firmLink: pageLink('disclosures')
      },
      { name: 'Profile' }
    ),
    // The colleagues close the page on linen, before the footer: who else the visitor would meet.
    put(
      b,
      'team.grid',
      { eyebrow: 'Colleagues', heading: 'Who they work with', lead: '' },
      { variant: { tone: 'muted', layout: 'roster' }, name: 'Colleagues' },
      { listSources: fromCollection('people', { name: 'title', role: 'field.role', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' }, { excludeCurrent: true }) }
    )
  ]
);

/**
 * A person's page opened the way their practice would introduce them. The facts are the same collection fields
 * everywhere; what comes first is not.
 */
const personIntroduction = (about: { id: string; name: string; description: string }, layout: string, o: { peopleLabel: string; contactSave?: string }) => collectionLayout(
  { ...about, tags: ['person', 'adviser', 'profile', 'team', 'biography'], target: 'entry', kind: 'structured' },
  (b) => [
    put(
      b,
      'team.introduction',
      {
        showBreadcrumbs: true,
        portrait: { $entry: 'featuredImage' },
        eyebrow: { $entry: 'field.role' },
        heading: { $entry: 'title' },
        lead: { $entry: 'field.focus' },
        quote: { $entry: 'field.motto' },
        contacts: { $entry: 'field.details', fields: { label: 'label', value: 'value', link: 'link' } },
        primaryLabel: { $entry: 'field.invite' },
        primaryLink: { $entry: 'field.inviteLink' },
        saveLabel: o.contactSave ?? '',
        secondaryLabel: { $entry: 'field.workLabel' },
        secondaryLink: { $entry: 'field.workLink' },
        body: { $entry: 'body' },
        qualifications: { $entry: 'field.qualifications' },
        registration: { $entry: 'field.registration' },
        firmLabel: 'The firm’s registration and complaints',
        firmLink: pageLink('disclosures'),
        peopleLabel: o.peopleLabel
      },
      { variant: { layout }, name: 'Introduction' },
      { listSources: fromCollection('people', { name: 'title', role: 'field.role', link: 'entryLink' }) }
    )
  ]
);

export const TENURE_PERSON_NAMES = personIntroduction(
  { id: 'tenure-person-names', name: 'Adviser, portrait between the names', description: 'One adviser introduced: their portrait between their given and family names, how to reach them on a deep band, then their story, their professional standing and the others at the firm.' },
  'names',
  { peopleLabel: 'Also at the firm' }
);
export const TENURE_PERSON_OFFICE = personIntroduction(
  { id: 'tenure-person-office', name: 'Adviser, inside the office', description: 'One person’s work on a light sheet, with everyone in the office listed beside it and the open person marked.' },
  'office',
  { peopleLabel: 'People at the office' }
);
export const TENURE_PERSON_NUMBER = personIntroduction(
  { id: 'tenure-person-number', name: 'Adviser, a number to keep', description: 'The telephone number to ring, very large, with the person to ask for and a button that saves them to a phone; then what they look after and their professional standing.' },
  'number',
  { peopleLabel: 'You can also speak to', contactSave: 'Save to your contacts' }
);
export const TENURE_PERSON_STORY = personIntroduction(
  { id: 'tenure-person-story', name: 'Adviser, a pen portrait', description: 'The person’s name across the page and their story under it, the portrait set into the prose, with how to reach them on a deep panel beside it.' },
  'story',
  { peopleLabel: 'Also at the practice' }
);

const peopleDirectory = (about: { id: string; name: string; description: string }, layout: string, close: [heading: string, lead: string, ask: Ask], words: { heading: string; lead: string } = { heading: '', lead: '' }) => collectionLayout(
  {
    ...about,
    tags: ['people', 'team', 'directory', 'advisers', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(b, 'team.directory', { eyebrow: '', ...words }, { variant: { layout }, name: 'Directory' }, { listSources: fromCollection('people', PEOPLE_FIELDS) }),
    conversation(b, ...close)
  ]
);

export const TENURE_PEOPLE_DIRECTORY = peopleDirectory(
  { id: 'tenure-people-directory', name: 'Adviser directory', description: 'Everyone at the firm in one picture, with their roles; choosing an area picks out who advises on it. Then a way to arrange a first conversation.' },
  'together',
  ['Not sure who to speak to?', 'Tell us a little about what is on your mind and we will introduce you to the person best placed to help.', 'planner']
);
export const TENURE_PEOPLE_PRACTICE = peopleDirectory(
  { id: 'tenure-people-practice', name: 'Directory, with a consultation', description: 'Each area of the practice’s work, large, beside the people who do it, then a way to book a consultation.' },
  'areas',
  ['Whoever you call will find the right person', 'Tell us whether you are planning ahead or settling an estate, and we will book you in with one of the three.', 'estate']
);

type Closing = { others?: Record<string, string>; ask?: Ask; letter?: boolean };

/** Who does this work and the facts about it, beside its description; with who it suits where the opening leaves that out. */
const serviceSide = (b: ContentBuilder, o: { facts?: Record<string, string>; suits?: boolean }) => {
  const facts = put(
    b,
    'block.facts',
    { heading: 'At a glance', headingLevel: 'h2', items: { $entry: 'field.facts', fields: { label: 'label', value: 'value' } } },
    { variant: o.facts ?? {}, name: 'At a glance' },
    { when: { $entry: 'field.facts' } }
  );
  // Who does this work, first: their portrait beside their name, under the opening. The page closes with them too.
  const advisedBy = b.el(
    'advised-by',
    'div',
    { name: 'Advised by', when: { $entry: 'field.advisedBy' }, styles: { base: { layout: 'row', align: 'center', gap: tok('space.md') } } },
    [
      b.image('advised-by-portrait', { $entry: 'field.adviserPortrait' }, { name: 'Portrait', when: { $entry: 'field.adviserPortrait' }, styles: { width: '72px', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.sm'), customCss: 'flex: none; object-position: 50% 20%' } }),
      b.el('advised-by-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.2xs'), customCss: 'min-width: 0' } } }, [
        b.text('advised-by-label', 'p', 'Who does this work', { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        // The names go to whoever the entry says: one adviser's own page.
        linkedText(b, 'advised-by-names', 'p', { $entry: 'field.advisedBy' }, { $entry: 'field.adviserLink' }, { name: 'Names', styles: { textStyle: tok('text.h3') } })
      ])
    ]
  );
  // Where the opening leaves it out: who the service suits, over the facts.
  const suits = o.suits ? b.text('suited-to', 'p', { $entry: 'field.suitedTo' }, { name: 'Who it suits', when: { $entry: 'field.suitedTo' }, styles: { textStyle: tok('text.lead') } }) : '';
  return b.el('side', 'div', { name: 'Adviser and facts', styles: { base: { layout: 'stack', gap: tok('space.xl') } } }, [advisedBy, ...(o.suits ? [suits] : []), facts]);
};

/** The close of a service's page: the person who does this work, and an invitation in their name. */
const invitation = (b: ContentBuilder, o: Closing) =>
  put(
    b,
    'cta.banner',
    { eyebrow: 'Who you would speak to', heading: { $entry: 'field.invitation' }, lead: { $entry: 'field.invitationText' }, portrait: { $entry: 'field.adviserPortrait' }, primaryLabel: { $entry: 'field.inviteLabel' }, primaryLink: { $entry: 'field.inviteLink' }, secondaryLabel: ASKS[o.ask ?? 'planner'].action, secondaryLink: { ...pageLink('contact'), anchor: 'enquiry' }, contacts: o.letter ? askFacts(o.ask ?? 'planner') : [] },
    // After services on the same linen, the panel keeps one section's air above it rather than two.
    { variant: o.letter ? LETTER : { tone: 'inverse' }, name: 'Next step', ...(o.others?.tone === 'muted' && !o.letter ? { overrides: { root: { base: { paddingBlockStart: '0px' } } } } : {}) }
  );

/** A service opens on the question it answers, across the page, under its own name: the words a person would use first. */
const questionOpening = (b: ContentBuilder) => [
  put(b, 'intro.page', { eyebrow: '', heading: { $entry: 'title' }, lead: '', showBreadcrumbs: true }, { variant: { tone: 'muted' }, name: 'Title', overrides: { root: { base: { paddingBlockEnd: '0px' } }, heading: { base: { textStyle: tok('text.h2') } } } }),
  b.place('layout.section', {}, { name: 'The question', variant: { tone: 'muted', spacing: 'none' }, slots: { content: [
    b.el('asked', 'div', { name: 'The question', styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.sm'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.text('question', 'p', { $entry: 'field.question' }, { name: 'The question', when: { $entry: 'field.question' }, styles: {
        base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 1.9); line-height: 1.04; text-wrap: balance; padding-block-end: 0.12em' },
        phone: { customCss: 'font-size: calc(var(--so-text-display-size) * 1.45); line-height: 1.02; text-wrap: balance' }
      } }),
      b.text('answer', 'p', { $entry: 'excerpt' }, { name: 'In a sentence', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), maxWidth: '34em' } })
    ])
  ] } })
];

/** The questions the other services answer, each beside the service that settles it. */
const otherQuestions = (b: ContentBuilder) => {
  const row = b.el('other', 'li', { name: 'Service', styles: {
    base: { layout: 'grid', columns: 2, paddingBlock: tok('space.md'), borderBlockStart: tok('border.default'), customCss: 'column-gap: var(--so-grid-gutter); align-items: baseline; grid-template-columns: 2fr 1fr' },
    phone: { layout: 'stack', gap: tok('space.2xs') }
  } }, [
    b.text('other-question', 'p', { $item: 'field.question' }, { name: 'Question', when: { $item: 'field.question' }, styles: { textStyle: tok('text.h1') } }),
    linkedText(b, 'other-name', 'h3', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Service', styles: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'min-height: 44px; display: flex; align-items: center' } })
  ]);
  const loop = b.repeat('others', 'items', [row], { name: 'Other services' });
  Object.assign(b.nodes[loop], { list: { $query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: 'asc' }], excludeCurrent: true } } });
  return b.place('layout.section', {}, { name: 'Other questions', variant: { spacing: 'compact' }, slots: { content: [
    b.el('other-services', 'div', { name: 'Other questions', styles: { layout: 'stack', gap: tok('space.lg') } }, [
      b.text('others-title', 'h2', 'You may also be asking', { styles: { textStyle: tok('text.h3') } }),
      b.el('others-list', 'ul', { name: 'Services', styles: { layout: 'stack', gap: '0px', customCss: 'list-style-type: none; padding: 0; margin: 0' } }, [loop])
    ])
  ] } });
};

/**
 * One service's page, in the arrangement a practice opens its other pages in: how it opens (in type, or led by the
 * service's own picture), the ground its description is read on, which side the facts stand, and how the other
 * services are listed.
 */
const serviceEntry = (
  about: { id: string; name: string; description: string },
  o: { opening?: Record<string, string>; picture?: boolean; ground?: Record<string, string>; others?: Record<string, string>; factsFirst?: boolean; facts?: Record<string, string>; ask?: Ask; letter?: boolean; holdings?: boolean; question?: boolean } = {}
) => collectionLayout(
  { ...about, tags: ['service', 'advice', 'detail'], target: 'entry', kind: 'structured' },
  (b) => {
    const body = b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } });
    const side = serviceSide(b, { facts: o.facts, suits: o.holdings || o.question });
    if (o.question) return [...questionOpening(b), b.place('layout.split', {}, { slots: { primary: [body], secondary: [side] }, name: 'Description and facts' }), otherQuestions(b), invitation(b, o)];
    return [
      o.holdings ? put(
        b,
        'hero.holdings',
        { showBreadcrumbs: true, eyebrow: '', items: { $entry: 'field.holdings', fields: { text: 'text', bright: 'bright' } }, heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, primaryLabel: '', secondaryLabel: '' },
        { variant: { layout: 'page' }, name: 'What it looks after' }
      ) : put(b, 'intro.page', { eyebrow: { $entry: 'field.suitedTo' }, heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true, ...(o.picture ? { image: { $entry: 'featuredImage' } } : {}) }, { variant: o.opening ?? {}, name: 'Title' }),
      // After an opening on the same paper, a phone keeps the opening's own air above the adviser rather than two sections'.
      b.place('layout.split', {}, { variant: o.ground ?? {}, slots: o.factsFirst ? { primary: [side], secondary: [body] } : { primary: [body], secondary: [side] }, name: 'Description and facts', ...(o.opening?.layout === 'split' ? { overrides: { root: { phone: { paddingBlockStart: '0px' } } } } : {}) }),
      // On paper, so the conversation that closes the page stands alone on linen before the footer.
      put(
        b,
        'features.grid',
        { eyebrow: 'Also', heading: 'Other ways we help', lead: '', ...TO_PEOPLE },
        { variant: o.others ?? {}, name: 'Other services' },
        { listSources: fromCollection('items', SERVICE_LIST_FIELDS, { excludeCurrent: true, direction: 'asc' }) }
      ),
      // The page ends with the person who does this work, and an invitation in their name.
      invitation(b, o)
    ];
  }
);
export const TENURE_SERVICE_ENTRY = serviceEntry({ id: 'tenure-service-entry', name: 'Service', description: 'One service: what it is and who it suits, the full description beside a ledger of facts and who advises on it, the other services, and a way to begin.' });
export const TENURE_SERVICE_PHOTO = serviceEntry(
  { id: 'tenure-service-photo', name: 'Service, on its photograph', description: 'One service opening on the deep plaque, standing on the service’s own picture; then its description beside the facts, and the other services with a portrait of who advises on each.' },
  { picture: true, opening: { tone: 'inverse', layout: 'photo' }, others: { tone: 'muted', layout: 'ledger' } }
);
export const TENURE_SERVICE_SHEET = serviceEntry(
  { id: 'tenure-service-sheet', name: 'Service, on a light sheet', description: 'One service: everything a client has to keep track of, with what this service looks after in the bright tone, over its title; then its description and facts on the light sheet, the other services two across, and a letter from the person who does this work. For a site in a dark style.' },
  { opening: { layout: 'statement' }, ground: { tone: 'sheet' }, others: { layout: 'two-columns' }, ask: 'office', letter: true, holdings: true }
);
export const TENURE_SERVICE_SPLIT = serviceEntry(
  { id: 'tenure-service-split', name: 'Service, beside its photograph', description: 'One service opening beside its own picture; the facts first, then the description, then the other services.' },
  { picture: true, opening: { layout: 'split' }, facts: { tone: 'muted' }, others: { tone: 'muted' }, factsFirst: true, ask: 'broker' }
);
export const TENURE_SERVICE_STATEMENT = serviceEntry(
  { id: 'tenure-service-statement', name: 'Service, as a statement', description: 'One service opening on the question it answers, across the page on tinted paper; its description beside the facts; then the questions the other services answer, and the person who does this work.' },
  { opening: { tone: 'muted', layout: 'statement' }, question: true, ask: 'estate' }
);

export const TENURE_SERVICE_INDEX = collectionLayout(
  {
    id: 'tenure-service-index',
    name: 'Services index',
    description: 'The services as a ruled list, each with a sentence and a link to its page, then a way to begin.',
    tags: ['services', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '', ...TO_PEOPLE }, { name: 'Services' }, { listSources: fromCollection('items', SERVICE_LIST_FIELDS, { direction: 'asc' }) }),
    conversation(b, 'Planning ahead, or settling an estate?', 'Tell us which, and we will suggest who to speak to and what to bring.', 'estate')
  ]
);

/** Each practice's own question at the end of its services. */
const SERVICES_CLOSE: Record<Ask, [heading: string, lead: string]> = {
  planner: ['Where would you like to start?', 'Most clients bring one question. Tell us yours and we will suggest a sensible place to begin.'],
  office: ['Would one principal suit your family?', 'Tell us a little about your affairs and we will say honestly whether we are the right office.'],
  broker: ['Have policies already?', 'Tell us what you have and we will read it with you before suggesting anything new.'],
  estate: ['Planning ahead, or settling an estate?', 'Tell us which, and we will suggest who to speak to and what to bring.']
};

/** The parts of a service a list of them shows under what leads it: its name, its sentence and who does it. */
const serviceWords = (b: ContentBuilder) => ({
  title: () => linkedText(b, 'entry-title', 'h2', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'min-height: 44px; display: flex; align-items: center' } }),
  excerpt: b.text('entry-excerpt', 'p', { $item: 'excerpt' }, { name: 'In a sentence', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: '34em' } }),
  people: b.text('entry-people', 'p', { $item: 'field.advisedBy' }, { name: 'Who does this work', when: { $item: 'field.advisedBy' }, styles: { textStyle: tok('text.small') } })
});
/** Every service, in the order the practice gives them. */
const everyService = (b: ContentBuilder, row: string) => {
  const loop = b.repeat('entries', 'items', [row], { name: 'Services' });
  Object.assign(b.nodes[loop], { list: { $query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: 'asc' }] } } });
  return loop;
};

export const TENURE_SERVICE_QUESTIONS = collectionLayout(
  { id: 'tenure-service-questions', name: 'Services by their questions', description: 'Each service led by the question it settles, as a person would ask it, very large; its name, a sentence and who does the work beneath; then a way to begin.', tags: ['services', 'questions', 'index'], target: 'archive', kind: 'structured' },
  (b) => {
    const words = serviceWords(b);
    const entry = b.el('entry', 'li', { name: 'Service', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.xl'), borderBlockStart: tok('border.default') } } }, [
      b.text('entry-question', 'p', { $item: 'field.question' }, { name: 'The question', when: { $item: 'field.question' }, styles: {
        base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 1.5); line-height: 1.08; text-wrap: balance' },
        phone: { customCss: 'font-size: calc(var(--so-text-display-size) * 1.2); line-height: 1.08; text-wrap: balance' }
      } }),
      b.el('entry-words', 'div', { name: 'Name and sentence', styles: { base: { layout: 'grid', columns: 2, customCss: 'column-gap: var(--so-grid-gutter); align-items: baseline; grid-template-columns: 1fr 2fr' }, phone: { layout: 'stack', gap: '0px' } } }, [
        words.title(),
        b.el('entry-text', 'div', { name: 'Sentence and people', styles: { layout: 'stack', gap: tok('space.2xs') } }, [words.excerpt, words.people])
      ])
    ]);
    return [
      b.place('layout.section', {}, { name: 'Services', variant: { spacing: 'compact' }, slots: { content: [
        b.el('list', 'ul', { name: 'Services', styles: { layout: 'stack', gap: '0px', customCss: 'list-style-type: none; padding: 0; margin: 0' } }, [everyService(b, entry)])
      ] } }),
      conversation(b, ...SERVICES_CLOSE.estate, 'estate')
    ];
  }
);

export const TENURE_SERVICE_MEETING = collectionLayout(
  { id: 'tenure-service-meeting', name: 'Services, and where they meet', description: 'The services one under another, each name very large with a sentence and who does the work, and between each and the next the kind of decision that belongs to both; then a way to begin.', tags: ['services', 'index'], target: 'archive', kind: 'structured' },
  (b) => {
    const words = serviceWords(b);
    const entry = b.el('entry', 'li', { name: 'Service', styles: { base: { layout: 'stack', gap: '0px' } } }, [
      b.el('entry-row', 'div', { name: 'Name and sentence', styles: { base: { layout: 'grid', columns: 2, customCss: 'column-gap: var(--so-grid-gutter); align-items: end; grid-template-columns: 7fr 5fr' }, phone: { layout: 'stack', gap: tok('space.xs'), customCss: 'align-items: stretch' } } }, [
        linkedText(b, 'entry-name', 'h2', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Title', styles: {
          base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 1.36); line-height: 1.06; text-wrap: balance' },
          phone: { customCss: 'font-size: calc(var(--so-text-display-size) * 1.1); line-height: 1.06; text-wrap: balance' }
        } }),
        b.el('entry-text', 'div', { name: 'Sentence and people', styles: { layout: 'stack', gap: tok('space.2xs') } }, [words.excerpt, words.people])
      ]),
      // What belongs to this service and the next, on a line that runs from the one to the other.
      b.el('entry-join', 'div', { name: 'Where it meets the next', when: { $item: 'field.meets' }, styles: {
        base: { marginBlockStart: tok('space.xl'), marginBlockEnd: tok('space.lg'), customCss: 'margin-inline-start: 25%; padding-block: var(--so-space-lg); padding-inline-start: var(--so-space-lg); border-style: solid; border-width: 0 0 0 2px; border-color: var(--so-color-brand)' },
        phone: { marginBlockStart: tok('space.md'), marginBlockEnd: tok('space.md'), customCss: 'margin-inline-start: var(--so-space-md); padding-block: var(--so-space-md); padding-inline-start: var(--so-space-md); border-style: solid; border-width: 0 0 0 2px; border-color: var(--so-color-brand)' }
      } }, [b.text('entry-meets', 'p', { $item: 'field.meets' }, { name: 'Where they meet', styles: { textStyle: tok('text.h2'), maxWidth: '22em', customCss: 'font-style: italic; text-wrap: balance' } })])
    ]);
    return [
      b.place('layout.section', {}, { name: 'Services', variant: { spacing: 'compact' }, slots: { content: [
        b.el('list', 'ul', { name: 'Services', styles: { layout: 'stack', gap: '0px', customCss: 'list-style-type: none; padding: 0; margin: 0' } }, [everyService(b, entry)])
      ] } }),
      conversation(b, ...SERVICES_CLOSE.planner, 'planner')
    ];
  }
);

export const TENURE_SERVICE_KEEPING = collectionLayout(
  { id: 'tenure-service-keeping', name: 'Services by what they look after', description: 'The services side by side, each the list of things it looks after in the bright tone over its name, a sentence and who does the work; then a way to ask for an introduction. For a site in a dark style.', tags: ['services', 'private office', 'index'], target: 'archive', kind: 'structured' },
  (b) => {
    const words = serviceWords(b);
    const entry = b.el('entry', 'li', { name: 'Service', styles: { base: { layout: 'stack', justify: 'space-between', gap: tok('space.2xl') }, phone: { gap: tok('space.md') } } }, [
      b.text('entry-keeps', 'p', { $item: 'field.keeps' }, { name: 'What it looks after', when: { $item: 'field.keeps' }, styles: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-size: calc(var(--so-text-display-size) * 0.86); line-height: 1.16; white-space: pre-line; text-wrap: balance' } }),
      b.el('entry-words', 'div', { name: 'Name and sentence', styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') } } }, [words.title(), words.excerpt, words.people])
    ]);
    return [
      b.place('layout.section', {}, { name: 'Services', variant: { spacing: 'compact' }, slots: { content: [
        b.el('list', 'ul', { name: 'Services', styles: {
          base: { layout: 'grid', columns: 3, customCss: 'list-style-type: none; padding: 0; margin: 0; column-gap: var(--so-space-2xl); row-gap: var(--so-space-3xl)' },
          phone: { layout: 'stack', gap: tok('space.2xl') }
        } }, [everyService(b, entry)])
      ] } }),
      conversation(b, ...SERVICES_CLOSE.office, 'office')
    ];
  }
);

export const TENURE_SERVICE_BRACED = collectionLayout(
  { id: 'tenure-service-braced', name: 'Services gathered by a brace', description: 'What each service looks after, large, one thing to a line, and a great brace gathering the list into the service’s name and who does the work; then a way to ask for an introduction.', tags: ['services', 'private office', 'index'], target: 'archive', kind: 'structured' },
  (b) => [
    put(b, 'features.braced', { heading: '' }, { name: 'Services' }, { listSources: fromCollection('items', { title: 'title', things: 'field.keeps', detail: 'field.advisedBy', link: 'entryLink' }, { direction: 'asc' }) }),
    conversation(b, ...SERVICES_CLOSE.office, 'office')
  ]
);

/**
 * Cover, drawn as the year it would pay in. The list shows the same year for every cover, so what differs between them
 * is the drawing; each cover's page opens on an example year of its own.
 */
export const TENURE_COVER_ENTRY = collectionLayout(
  { id: 'tenure-cover-entry', name: 'Cover, in an example year', description: 'One kind of cover: its title, then a year drawn month by month with when pay stops and what the cover would pay; its description beside the facts and who arranges it; the other covers; and an invitation from that person.', tags: ['service', 'insurance', 'cover', 'detail'], target: 'entry', kind: 'structured' },
  (b) => [
    put(b, 'intro.page', { eyebrow: '', heading: { $entry: 'title' }, lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { variant: { layout: 'statement' }, name: 'Title' }),
    put(
      b,
      'data.months',
      {
        heading: { $entry: 'field.yearHeading' }, lead: '', event: { $entry: 'field.yearEvent' }, eventMonth: { $entry: 'field.yearEventMonth' },
        payLabel: { $entry: 'field.yearPay' }, payText: { $entry: 'field.yearPayText' }, payUntil: { $entry: 'field.yearPayUntil' }, payAgain: { $entry: 'field.yearPayAgain' },
        items: { $entry: 'field.year', fields: { title: 'title', text: 'text', from: 'from', to: 'to', single: 'single' } },
        note: 'An example. Every policy has its own terms, and pays only within them.'
      },
      { variant: { tone: 'inverse' }, name: 'An example year' },
      { when: { $entry: 'field.year' } }
    ),
    b.place('layout.split', {}, { slots: { primary: [b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })], secondary: [serviceSide(b, { suits: true })] }, name: 'Description and facts' }),
    put(b, 'features.grid', { eyebrow: '', heading: 'The other kinds of cover', lead: '', ...TO_PEOPLE }, { variant: { tone: 'muted', layout: 'two-columns' }, name: 'Other cover' }, { listSources: fromCollection('items', SERVICE_LIST_FIELDS, { excludeCurrent: true, direction: 'asc' }) }),
    invitation(b, { ask: 'broker', others: { tone: 'muted' } })
  ]
);
export const TENURE_COVER_INDEX = collectionLayout(
  { id: 'tenure-cover-index', name: 'Cover, the same year for each', description: 'Every kind of cover drawn against the same example year, month by month, so a visitor sees when each would pay and when it would not; then a way to have existing cover reviewed.', tags: ['services', 'insurance', 'cover', 'index'], target: 'archive', kind: 'structured' },
  (b) => [
    put(
      b,
      'data.months',
      {
        heading: 'Sam falls ill in March and goes back to work in November.',
        lead: '',
        event: 'Sam falls ill', eventMonth: 3, payLabel: 'Sam’s pay', payText: 'The employer pays until the end of May.', payUntil: 5, payAgain: 11,
        note: 'An example. Every policy has its own terms, and pays only within them. We read them with you before you choose.'
      },
      { variant: { tone: 'inverse' }, name: 'The same year, each cover' },
      { listSources: fromCollection('items', { title: 'title', text: 'field.inTheYear', from: 'field.from', to: 'field.to', single: 'field.single', link: 'entryLink' }, { direction: 'asc' }) }
    ),
    conversation(b, 'Have policies already?', 'Tell us what you have and we will read it with you before suggesting anything new.', 'broker')
  ]
);

const serviceIndex = (about: { id: string; name: string; description: string }, variant: Record<string, string>, ask: Ask = 'planner', fields: Record<string, string> = SERVICE_LIST_FIELDS) =>
  collectionLayout({ ...about, tags: ['services', 'index'], target: 'archive', kind: 'structured' }, (b) => [
    put(b, 'features.grid', { eyebrow: '', heading: '', lead: '', ...TO_PEOPLE }, { variant, name: 'Services' }, { listSources: fromCollection('items', fields, { direction: 'asc' }) }),
    conversation(b, ...SERVICES_CLOSE[ask], ask)
  ]);

export const TENURE_SERVICE_LEDGER = serviceIndex({ id: 'tenure-service-ledger', name: 'Services ledger', description: 'The services one to a row the width of the page, each with a portrait of who advises on it, then a way to begin.' }, { tone: 'muted', layout: 'ledger' });
export const TENURE_SERVICE_SHEET_INDEX = serviceIndex({ id: 'tenure-service-sheet-index', name: 'Services on a light sheet', description: 'The services as a ledger on the light sheet, for a site in a dark style, then a way to begin.' }, { tone: 'sheet', layout: 'ledger' }, 'office');
export const TENURE_SERVICE_PICTURES = serviceIndex({ id: 'tenure-service-pictures', name: 'Services with pictures', description: 'The services three across, each under its own picture, then a way to begin.' }, { layout: 'default' }, 'broker', SERVICE_PICTURE_FIELDS);

const peoplePrincipals = (about: { id: string; name: string; description: string }, variant: Record<string, string>, close: [heading: string, lead: string, ask: Ask], picture?: string) => collectionLayout(
  {
    ...about,
    tags: ['people', 'team', 'principals', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    // Everyone in one photograph, at work, the width of the page; their names follow in the order they stand.
    ...(picture ? [b.place('layout.section', {}, { variant: { spacing: 'none', width: 'full' }, name: 'Everyone together', slots: { content: [b.image('everyone', sampleImage(picture), { name: 'Photograph', styles: { base: { width: '100%', aspectRatio: '21/10', objectFit: 'cover', objectPosition: '50% 38%' }, phone: { aspectRatio: '5/4', objectPosition: '46% 38%' } } })] } })] : []),
    put(b, 'team.grid', { eyebrow: '', heading: '', lead: '' }, { variant, name: 'People' }, { listSources: fromCollection('people', { name: 'title', role: 'field.role', principal: 'field.principal', motto: 'field.motto', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' }) }),
    conversation(b, ...close)
  ]
);

export const TENURE_PEOPLE_PRINCIPALS = peoplePrincipals(
  { id: 'tenure-people-principals', name: 'Principals', description: 'A small practice’s people: each principal beside the line they work by, set very large, and any colleagues under them; then a way to arrange a first conversation.' },
  { layout: 'voices' },
  ['A principal will call you', 'Tell us what has changed for your family, and the principal who knows that change best will ring to introduce themselves.', 'office']
);
export const TENURE_PEOPLE_TABLE = peopleDirectory(
  { id: 'tenure-people-table', name: 'Round a table', description: 'Everyone in a small office round one drawn table, with an invitation laid on it; then a way to ask for an introduction.' },
  'table',
  ['A principal will call you', 'Tell us what has changed for your family, and the principal who knows that change best will ring to introduce themselves.', 'office'],
  { heading: 'Come and sit down with us', lead: 'Here at the office, or at your own table.' }
);
export const TENURE_PEOPLE_BROKERS = peoplePrincipals(
  { id: 'tenure-people-brokers', name: 'Principals, with a review', description: 'Everyone in one photograph, their names large beneath it with what each of them does; then a way to have existing cover reviewed.' },
  { layout: 'names' },
  ['Ask a broker to review your cover', 'Tell us which policies you have, and your broker will arrange a time to go through them with you.', 'broker'],
  'brokers-at-work'
);

/**
 * An article, on the page's own paper with its picture the width of the page, or as a letter: the whole of it on the
 * light sheet, who wrote it and when at its head, and no picture. With `turns`, it opens on what it turns on, from fields
 * of its own: a drawing of what each choice leaves, or a sentence and the words that were left out of it.
 */
const insightEntry = (about: { id: string; name: string; description: string }, close: [heading: string, lead: string, ask: Ask], letter = false, turns = false) => collectionLayout(
  {
    ...about,
    tags: ['article', 'insight', 'blog', 'guide', 'news'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const target = 'display: inline-flex; align-items: center; min-height: 44px';
    // The way back: every article, then the article's topics, each linked to its archive.
    const trail = b.el('trail', 'nav', { name: 'Way back', ariaLabel: 'Insights', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.md'), textStyle: tok('text.eyebrow') } } }, [
      b.link('all', collectionLink('insights'), 'All insights', 'link', { name: 'All insights', styles: { customCss: target } }),
      b.rich('category', { $entry: 'categories.links' }, { name: 'Topic', when: { $entry: 'categories' }, styles: { color: tok('color.brand'), customCss: target } })
    ]);
    const title = b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok(letter && turns ? 'text.h2' : 'text.h1') } });
    const excerpt = b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Standfirst', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } });
    const date = b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } });
    const author = b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' }, styles: letter ? { textStyle: tok('text.h3'), color: tok('color.text') } : {} });
    const time = b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } });
    const meta = b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: {
      layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted'),
      // At a letter's head the writer's name stands at the start and the date at the end, over a rule.
      ...(letter ? { align: 'baseline', width: 'fill', paddingBlockEnd: tok('space.md'), borderBlockEnd: tok('border.default') } : { paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') })
    } } }, letter ? [author, date, time] : [date, author, time]);
    const body = b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } });
    const notice = put(b, 'block.disclosure', {
      label: 'General information',
      text: 'This article is general information, not personal advice. It does not take account of your circumstances, and the rules it describes can change.',
      linkLabel: 'Speak to an adviser before acting on it',
      link: pageLink('contact')
    }, { name: 'Notice' });
    const links = b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous article', when: { $entry: 'prevEntry' }, styles: { customCss: target } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next article', when: { $entry: 'nextEntry' }, styles: { customCss: target } })
    ]);
    const more = (styles: StyleProps) => b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: styles } }, [links]);

    if (letter) {
      const signed = () => b.text('signed', 'p', { $entry: 'author' }, { name: 'Signed', when: { $entry: 'author' }, styles: { textStyle: tok('text.h3') } });
      const sheet = b.el('letter', 'article', { name: 'Letter', styles: { base: column({ gap: tok('space.xl') }) } }, [
        ...(turns ? [meta, excerpt] : [trail, meta, b.el('opening', 'header', { name: 'Title and standfirst', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [title, excerpt])]),
        body,
        ...(turns ? [signed()] : []),
        notice,
        more({ width: 'fill' })
      ]);
      const sheetSection = b.place('layout.section', {}, { variant: { tone: 'sheet' }, slots: { content: [sheet] }, name: 'Letter' });
      if (!turns) return [sheetSection, conversation(b, ...close)];
      // The letter's subject, on the page's own ground: a sentence as people say it, then the words that change it.
      const large = 'line-height: 1.12; text-wrap: balance';
      const reading = b.el('reading', 'div', { name: 'What is said, and what was left out', when: { $entry: 'field.said' }, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text('said', 'p', { $entry: 'field.said' }, { name: 'What is said', when: { $entry: 'field.said' }, styles: { textStyle: tok('text.display'), color: tok('color.muted'), customCss: large } }),
        b.text('meant', 'p', { $entry: 'field.meant' }, { name: 'What was left out', when: { $entry: 'field.meant' }, styles: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: large } })
      ]);
      const opening = b.el('opening', 'header', { name: 'Title and subject', styles: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('opening-column', 'div', { name: 'Title column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [trail, reading, title])
      ]);
      return [opening, sheetSection, conversation(b, ...close)];
    }

    const head = b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.2xl') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [trail, title, excerpt, meta])
    ]);
    // The picture takes the width of the page, over the reading column.
    const picture = b.el('picture', 'div', { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Photograph', styles: { width: 'fill', aspectRatio: '21/9', objectFit: 'cover', customCss: 'display: block; max-width: var(--so-container-content); margin-inline: auto; min-height: 14rem' } })
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { ...(turns ? { paddingBlockStart: tok('space.2xl') } : {}), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [body, notice])
    ]);
    // The article's own drawing, where it has one: what each choice leaves.
    const pots = () => put(
      b,
      'data.levels',
      {
        heading: { $entry: 'field.potsHeading' }, lead: '', firstLabel: { $entry: 'field.potsFirst' }, secondLabel: { $entry: 'field.potsSecond' },
        items: { $entry: 'field.pots', fields: { title: 'title', first: 'first', firstText: 'firstText', second: 'second', secondText: 'secondText' } },
        showStart: { $entry: 'field.potsStart' }, note: { $entry: 'field.potsNote' }
      },
      { variant: { tone: 'inverse' }, name: 'What each choice leaves' },
      { when: { $entry: 'field.pots' } }
    );
    return [head, picture, ...(turns ? [pots()] : []), content, more({ paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }), conversation(b, ...close)];
  }
);

export const TENURE_INSIGHT_ENTRY = insightEntry(
  { id: 'tenure-insight-entry', name: 'Insight', description: 'An article: a way back to every article and its topic, a serif title, the standfirst and a line of date, author and reading time under a hairline; its picture the width of the page; the text in one reading column; a general-information notice that offers a conversation; the previous and next articles; then a way to begin.' },
  ['Is this your situation?', 'Tell us a little about it and we will talk it through with you, and say what advice would cost, before anything is agreed.', 'planner']
);
export const TENURE_INSIGHT_GUIDE = insightEntry(
  { id: 'tenure-insight-guide', name: 'Insight, two pots', description: 'An article: a way back to every article and its topic, a serif title, the standfirst and a line of date, author and reading time under a hairline; its picture, or a drawing of what each choice leaves, the width of the page; the text in one reading column; a general-information notice that offers a conversation; the previous and next articles; then a way to begin.' },
  ['Is this your situation?', 'Tell us a little about it and we will talk it through with you, and say what advice would cost, before anything is agreed.', 'planner'],
  false,
  true
);
export const TENURE_INSIGHT_LETTER = insightEntry(
  { id: 'tenure-insight-letter', name: 'Letter from the office', description: 'The article as a letter: the whole of it on the light sheet, who wrote it and when at its head, with no picture; then a request for an introduction to a principal.' },
  ['If this is your family', 'Write to the office and a principal will talk it over with you, with no charge for the introductory meetings.', 'office'],
  true
);
export const TENURE_INSIGHT_READING = insightEntry(
  { id: 'tenure-insight-reading', name: 'Letter, what was left out', description: 'The article as a letter: a sentence as people say it and the words that change it, large over the title; then the letter on the light sheet, who wrote it and when at its head and their name at its foot; then a request for an introduction to a principal.' },
  ['If this is your family', 'Write to the office and a principal will talk it over with you, with no charge for the introductory meetings.', 'office'],
  true,
  true
);

const insightsIndex = (about: { id: string; name: string; description: string }, dated = false, ask: Ask = 'planner', turns = false) => collectionLayout(
  { ...about, tags: ['articles', 'insights', 'blog', 'index'], target: 'archive', kind: 'editorial' },
  (b) => {
    // A loop over the archive page's own entries ({ $archive: true }), so a topic's archive lists that topic alone and
    // later pages follow the collection's page size; a component's connected list would read the whole collection.
    const muted = { textStyle: tok('text.small'), color: tok('color.muted') };
    const topic = b.rich('entry-topic', { $item: 'categories.links' }, { name: 'Topic', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: 'min-height: 44px; display: inline-flex; align-items: center' } });
    const title = linkedText(b, 'entry-title', 'h2', { $item: 'title' }, { $item: 'entryLink' }, { name: 'Title', styles: turns ? { textStyle: tok('text.h3') } : { textStyle: tok(dated ? 'text.h2' : 'text.h3'), ...(dated ? {} : { customCss: 'font-size: calc(var(--so-text-h3-size) * 1.22); line-height: 1.15' }) } });
    const excerpt = b.text('entry-excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: '40em' } });
    const meta = b.el('entry-meta', 'p', { name: 'Date and author', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), ...muted } } }, [
      b.text('entry-date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } }),
      b.text('entry-author', 'span', { $item: 'author' }, { name: 'Author', when: { $item: 'author' } })
    ]);
    const row = { paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') };
    // Dated: the topic and the date stand in a margin of their own, and the title is set larger beside them.
    const listed = () => dated
      ? b.el('entry', 'article', { name: 'Article', styles: { base: { layout: 'row', gap: tok('space.xl'), align: 'start', ...row }, phone: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.el('entry-margin', 'div', { name: 'Topic and date', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 0 0 25%' }, phone: { customCss: 'flex: none' } } }, [topic, meta]),
          b.el('entry-words', 'div', { name: 'Title and standfirst', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: 'flex: 1; min-width: 0' } } }, [title, excerpt])
        ])
      : // Plain: the article's picture, if it has one, then the words; the date and author close the row at its end.
        b.el('entry', 'article', { name: 'Article', styles: { base: { layout: 'row', justify: 'space-between', gap: tok('space.xl'), align: 'end', ...row }, phone: { layout: 'stack', align: 'start', gap: tok('space.sm') } } }, [
          b.image('entry-picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '34%', aspectRatio: '3/2', objectFit: 'cover', customCss: 'flex: none' }, phone: { width: 'fill' } } }),
          b.el('entry-words', 'div', { name: 'Topic, title and standfirst', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 0; min-width: 0' }, phone: { customCss: 'flex: none' } } }, [topic, title, excerpt]),
          b.el('entry-margin', 'div', { name: 'Date and author', styles: { base: { customCss: 'flex: 0 0 18%' }, phone: { customCss: 'flex: none' } } }, [meta])
        ]);
    // What each article turns on, set large over its title. Dated: a sentence as people say it, then the words that
    // change it. Plain: the two choices it weighs, with a quiet "or" between them.
    const large = (by: number, extra = '') => `font-size: calc(var(--so-text-display-size) * ${by}); line-height: 1.1; text-wrap: balance${extra}`;
    const words = (id: string, field: string, name: string, color: string) => b.text(id, 'span', { $item: `field.${field}` }, { name, when: { $item: `field.${field}` }, styles: { color: tok(color) } });
    const turn = () => dated
      ? b.el('entry-turn', 'p', { name: 'What is said, and what was left out', when: { $item: 'field.said' }, styles: { textStyle: tok('text.display'), customCss: large(0.86) } }, [
          words('entry-said', 'said', 'What is said', 'color.muted'),
          words('entry-meant', 'meant', 'What was left out', 'color.brand')
        ])
      : b.el('entry-turn', 'p', { name: 'The two choices', when: { $item: 'field.one' }, styles: { base: { textStyle: tok('text.display'), customCss: large(1.75, '; display: flex; flex-wrap: wrap; column-gap: 0.24em') }, phone: { customCss: large(1.25, '; display: flex; flex-wrap: wrap; column-gap: 0.24em') } } }, [
          words('entry-one', 'one', 'The first choice', 'color.brand'),
          b.text('entry-or', 'span', 'or', { name: 'Or', when: { $item: 'field.other' }, styles: { color: tok('color.muted'), customCss: 'font-style: italic' } }),
          words('entry-other', 'other', 'The other choice', 'color.brand')
        ]);
    const turned = () => b.el('entry', 'article', { name: 'Article', styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), borderBlockStart: tok('border.default') } } }, [
      turn(),
      b.el('entry-row', 'div', { name: 'Picture and words', styles: { base: { layout: 'row', gap: tok('space.xl'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.image('entry-picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '34%', aspectRatio: '3/2', objectFit: 'cover', customCss: 'flex: none' }, phone: { width: 'fill' } } }),
        b.el('entry-words', 'div', { name: 'Title and standfirst', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 0; min-width: 0' }, phone: { customCss: 'flex: none' } } }, [title, excerpt]),
        b.el('entry-margin', 'div', { name: 'Topic, date and author', styles: { base: { layout: 'stack', customCss: 'flex: 0 0 25%' }, phone: { customCss: 'flex: none' } } }, [topic, meta])
      ])
    ]);
    const entry = turns ? turned() : listed();
    const loop = b.repeat('entries', 'items', [entry], { name: 'Articles on this page' });
    Object.assign(b.nodes[loop], { list: { $archive: true } });
    const list = b.el('list', 'div', { name: 'Articles list', styles: { base: { layout: 'stack', ...(turns ? {} : { gap: tok('space.xl') }), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [loop]);
    const section = b.el('articles', 'section', { name: 'Articles', styles: { base: { paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [list]);
    return [
      section,
      conversation(b, 'Questions of your own?', 'If something here touches on your situation, tell us and we will talk it through with you.', ask)
    ];
  }
);

export const TENURE_INSIGHTS_INDEX = insightsIndex({ id: 'tenure-insights-index', name: 'Insights index', description: 'The articles of the page as a ruled list (each topic linked to its own archive, a serif title, the standfirst, the date and author), then a way to arrange a first conversation. A topic’s archive lists only that topic’s articles.' });
export const TENURE_INSIGHTS_CHOICES = insightsIndex({ id: 'tenure-insights-choices', name: 'Insights by the choice', description: 'The articles of the page in order, each led by the two choices it weighs, very large, over its title, standfirst, topic, date and author, then a way to arrange a first conversation. A topic’s archive lists only that topic’s articles.' }, false, 'planner', true);
export const TENURE_INSIGHTS_DATED = insightsIndex({ id: 'tenure-insights-dated', name: 'Insights by date', description: 'The articles one to a row, the topic and date in a margin beside a large title and its standfirst, then a way to ask for an introduction.' }, true, 'office');

export const TENURE_INSIGHTS_READINGS = insightsIndex({ id: 'tenure-insights-readings', name: 'Letters, what was left out', description: 'The articles in order, each led by a sentence as people say it and the words that change it, over its title, topic and date, then a way to ask for an introduction.' }, true, 'office', true);

export const TENURE_COLLECTION_LAYOUTS: CollectionLayout[] = [
  TENURE_PERSON_ENTRY,
  TENURE_PERSON_NAMES,
  TENURE_PERSON_OFFICE,
  TENURE_PERSON_NUMBER,
  TENURE_PERSON_STORY,
  TENURE_PEOPLE_DIRECTORY,
  TENURE_PEOPLE_PRACTICE,
  TENURE_PEOPLE_PRINCIPALS,
  TENURE_PEOPLE_TABLE,
  TENURE_PEOPLE_BROKERS,
  TENURE_SERVICE_ENTRY,
  TENURE_SERVICE_PHOTO,
  TENURE_SERVICE_SHEET,
  TENURE_SERVICE_SPLIT,
  TENURE_SERVICE_STATEMENT,
  TENURE_SERVICE_INDEX,
  TENURE_SERVICE_LEDGER,
  TENURE_SERVICE_SHEET_INDEX,
  TENURE_SERVICE_PICTURES,
  TENURE_SERVICE_QUESTIONS,
  TENURE_SERVICE_MEETING,
  TENURE_SERVICE_KEEPING,
  TENURE_SERVICE_BRACED,
  TENURE_COVER_ENTRY,
  TENURE_COVER_INDEX,
  TENURE_INSIGHT_ENTRY,
  TENURE_INSIGHT_GUIDE,
  TENURE_INSIGHT_LETTER,
  TENURE_INSIGHT_READING,
  TENURE_INSIGHTS_INDEX,
  TENURE_INSIGHTS_CHOICES,
  TENURE_INSIGHTS_DATED,
  TENURE_INSIGHTS_READINGS
];
