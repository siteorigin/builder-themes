/**
 * What Tenure's four kits share: connecting a list to a collection, the collections' settings (people, services,
 * insights), the header with its information row and the footer with its disclosure, and the placeholders every
 * regulated fact starts as. Each kit gives its own firm's words.
 *
 * Every firm is fictional, every phone number and address is a reserved example, and every regulated fact (licence
 * wording, registration and reference numbers, the regulator's name) is left for the owner, in words that say so.
 */
import type { KitCollection, PackNode } from '@catalogue/content';

type CollectionSettings = KitCollection['settings'];
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink } from '@catalogue/content-dsl';

export const NO_LINK = { type: 'none', target: '' };

/**
 * What every kit says where a regulated fact belongs: an example, named as one, that says what goes there. Never a
 * made-up regulator, number or licence, and never a half-filled sentence that reads as a live firm's own.
 */
export const EXAMPLE_NOTICE = 'This is a demonstration site, and the firm it describes is fictional.';

/** A person's entry, by the slug of their profile, and a link to it: a name that is a link leads to that person. */
export const personId = (slug: string) => `en_${slug.replace(/[^a-z0-9]/g, '')}`;
/** Keep an entry's slug and the stable target used by links in the kit together. */
export const linkedEntry = (slug: string) => ({ entryId: personId(slug), slug });
export const personLink = (slug: string) => ({ type: 'entry', target: personId(slug) });

/** Connects one of a placement's lists to a collection: the entries it finds, each read into the item's fields. */
export function connect(b: ContentBuilder, id: string, prop: string, collectionId: string, fields: Record<string, string>, direction: 'asc' | 'desc' = 'desc'): string {
  const node = b.nodes[id] as unknown as PackNode & { listSources?: Record<string, unknown> };
  node.listSources = { ...(node.listSources ?? {}), [prop]: { query: { collectionId, sort: [{ field: 'publishedAt', direction }] }, fields } };
  return id;
}

/** What stands where a firm's entry on its regulator's register will: that there is none to check, said once and
    plainly, and what to check about a real firm. */
export const registrationBlock = (b: ContentBuilder) =>
  b.place('block.registration', {
    statement: 'This is a demonstration firm, so there is no registration to look up.',
    details: [{ label: 'When you choose a firm', value: 'Find it on the regulator’s public register, and check its legal name, its number and the work it is allowed to do.' }],
    links: []
  });

/** What an adviser's own registration says until the owner gives it. */
export const DEMO_PROFILE = 'This profile belongs to a demonstration firm, so there is no registration to look up.';

/** A label and value row for a ledger (block.facts, a collection's `details` or `facts` field). */
/** A row of facts: a label and its value, and where the value leads when it has a page of its own (a fee to the
    page that explains the fees). */
export const row = (label: string, value: string, link?: LinkValue) => (link ? { label, value, link } : { label, value });

/** A person's ways to reach them, as their profile's ledger reads them: the office's number, with who to ask for on
    it, and their own address. */
export function personDetails(o: { email: string; phone: string; first: string }) {
  return [
    { label: `Office phone, ask for ${o.first}`, value: o.phone, link: { type: 'tel', target: o.phone.replace(/[^\d+]/g, '') } },
    { label: 'Email', value: o.email, link: { type: 'email', target: o.email } }
  ];
}

/** What a person's registration says when they work under the firm's: true, and a placeholder for nothing. */
export const underFirm = (first: string) => `${first} works with the people who advise you, and does not advise clients directly.`;

/** The contact form's first question, for who to speak to: the people of the kit, or whoever is free. Optional, since
    the page is every enquiry's, not only those that start on a person's profile. */
export const adviserQuestion = (names: string[]) => ({
  label: 'Who would you like to speak to?',
  name: 'adviser',
  type: 'select',
  required: false,
  placeholder: 'Choose a person',
  options: [...names, 'Whoever is free first']
});

/** Keep the route to the notice with the form, including when the form has no service yet. */
export const PRIVACY_LINE = [
  { type: 'p', spans: [{ text: 'We use your details to answer your enquiry.' }] },
  { type: 'p', spans: [{ text: 'Read our privacy notice', link: pageLink('privacy') }] }
];

/** The notice for a first enquiry, distinct from the full client documents a firm supplies on appointment. */
export function privacyPage(o: {
  opening: { variant: Record<string, string> };
  email: string;
  phone: string;
  office: string;
  question: string;
  leaveOut: string;
}) {
  const paragraph = (text: string) => ({ type: 'p', spans: [{ text }] });
  return kitPage({
    key: 'privacy', title: 'Privacy notice', route: '/privacy/',
    description: 'What to include when you first write to {siteName}, how the office replies and who to ask about your details.'
  }, (b) => [
    b.place('intro.page', {
      eyebrow: 'A first enquiry',
      heading: 'Your privacy',
      lead: 'A name, a way to reach you and a few words about your question are enough to begin.'
    }, o.opening),
    b.place('content.text', {
      eyebrow: '',
      heading: 'What to send',
      body: [
        paragraph(o.question),
        paragraph(o.leaveOut),
        { type: 'h3', spans: [{ text: 'Who reads your message?' }] },
        paragraph('The office at {siteName} uses the details you give us to put you in touch with the right person. If you name someone on the form, we pass your question to them.'),
        paragraph('If you would prefer a call, give us your number and a good time to ring. If you share a phone, tell us whether we can leave a message.')
      ],
      note: `${EXAMPLE_NOTICE} A live notice would also name the services that handle the form, explain how long the firm keeps messages and set out your choices.`
    }, { variant: { layout: 'reading', tone: 'muted' } }),
    b.place('contact.details', {
      eyebrow: 'The office',
      heading: 'A question about your details?',
      lead: 'To ask what we hold, correct a mistake or change how we reach you, contact the office. There is no need to repeat your original enquiry.',
      items: contactItems(o),
      actionLabel: '', actionLink: null
    }, { variant: { layout: 'columns' } })
  ]);
}

/** Contact details as contact.details reads them. */
export function contactItems(o: { email: string; phone: string; office?: string; hours?: string }) {
  return [
    { icon: 'phone', label: 'Phone', value: o.phone, link: { type: 'tel', target: o.phone.replace(/[^\d+]/g, '') } },
    { icon: 'mail', label: 'Email', value: o.email, link: { type: 'email', target: o.email } },
    ...(o.office ? [{ icon: 'map-pin', label: 'Office', value: o.office, link: NO_LINK }] : []),
    ...(o.hours ? [{ icon: 'clock', label: 'Hours', value: o.hours, link: NO_LINK }] : [])
  ];
}

const LIST = { type: 'list', itemLabel: 'Row', titleField: 'label', fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } } };

/** A People collection's settings: the fields the profile and the directory read (collections/index.ts). */
export function peopleSettings(description: string): CollectionSettings {
  return {
    name: 'People',
    singularName: 'Person',
    kind: 'structured',
    route: '/people/',
    description,
    fields: {
      role: { type: 'string', label: 'Role' },
      principal: { type: 'boolean', label: 'Principal', description: 'Principals are shown large, first, in the team grid.' },
      focus: { type: 'string', label: 'Works on' },
      motto: { type: 'string', label: 'In their words' },
      areas: { type: 'string', label: 'Areas of focus', description: 'Separated by commas. Each area is a filter in the directory.' },
      details: {
        ...LIST,
        label: 'Contact and details',
        itemLabel: 'Detail',
        fields: {
          ...LIST.fields,
          link: { type: 'link', label: 'Link', default: NO_LINK, description: 'A telephone number or an email address to open when the value is clicked.' }
        }
      },
      invite: { type: 'string', label: 'Next step', description: 'The button on their profile, in words that name them, such as Arrange a conversation with Eleanor.' },
      inviteLink: { type: 'link', label: 'Next step link', default: NO_LINK, description: 'Where the button goes: their own email address, or their booking page if they have one.' },
      workLabel: { type: 'string', label: 'Their work', description: 'The words of a link beside the button to the page about what they do, such as Retirement planning.' },
      workLink: { type: 'link', label: 'Their work link', default: NO_LINK, description: 'Where those words go.' },
      qualifications: { type: 'string', label: 'Qualifications', description: 'Their professional qualifications, in a line.' },
      registration: { type: 'string', label: 'Registration', description: 'Their regulatory status, as the regulator requires it, or that they work under the firm’s registration.' },
      registerLink: { type: 'link', label: 'Public register link', default: NO_LINK, description: 'Their own entry on the regulator’s public register, where a visitor can check it.' }
    },
    cardFields: ['role']
  };
}

/** A Services collection's settings: the fields the service page reads. */
export function servicesSettings(description: string, fields: CollectionSettings['fields'] = {}): CollectionSettings {
  return {
    name: 'Services',
    singularName: 'Service',
    kind: 'structured',
    route: '/services/',
    description,
    fields: {
      suitedTo: { type: 'string', label: 'Who it suits' },
      advisedBy: { type: 'string', label: 'Advised by' },
      adviserPortrait: { type: 'image', label: 'Adviser’s portrait', description: 'A small portrait of the person named first, beside their name in the list of services.' },
      adviserLink: { type: 'link', label: 'Adviser link', default: NO_LINK, description: 'The adviser’s own page, when one person does this work. Left empty, the names go to everyone’s page in a list.' },
      invitation: { type: 'string', label: 'Invitation', description: 'The heading that closes the page, naming who the visitor would speak to, such as Talk to Samuel about your business.' },
      inviteLabel: { type: 'string', label: 'Invitation button', description: 'Words that name the person, such as Write to Samuel.' },
      inviteLink: { type: 'link', label: 'Invitation link', default: NO_LINK, description: 'That person’s own email address, or their booking page.' },
      invitationText: { type: 'string', label: 'Invitation text', description: 'A sentence about that person and this work.' },
      facts: {
        ...LIST,
        label: 'At a glance',
        itemLabel: 'Fact',
        fields: {
          ...LIST.fields,
          link: { type: 'link', label: 'Link', default: NO_LINK, description: 'Where the value leads, such as the Fee row to the page that explains the fees.' }
        }
      },
      holdings: {
        type: 'list', label: 'What it looks after', itemLabel: 'Thing', titleField: 'text',
        description: 'Everything a client has to keep track of, each in a few words, with the ones this service looks after marked bright. The page opens on them in the layout on a light sheet.',
        fields: { text: { type: 'string', label: 'Words', required: true }, bright: { type: 'boolean', label: 'Bright' } }
      },
      question: { type: 'string', label: 'The question it answers', description: 'What the service settles, as a person would ask it, such as Who gets what? The statement layout sets it across the page.' },
      ...fields
    },
    cardFields: ['suitedTo']
  };
}

/** A kind of cover's part in the example year the list of covers draws, and the example year its own page draws. */
const MONTHS_PAID: CollectionSettings['fields'] = {
  from: { type: 'number', label: 'First month paid', min: 0, max: 24, description: '1 is January. 0 when it pays nothing that year.' },
  to: { type: 'number', label: 'Last month paid', min: 0, max: 24, description: '0 when it goes on past December.' },
  single: { type: 'boolean', label: 'A single sum' }
};
export const COVER_FIELDS: CollectionSettings['fields'] = {
  inTheYear: { type: 'string', label: 'In the list’s example year', description: 'What this cover would do in the example year drawn on the list of covers, in a sentence.' },
  ...MONTHS_PAID,
  yearHeading: { type: 'string', label: 'Its own example: what happens', description: 'A sentence that names the months, such as Alex injures a hand in February and is back at work in September.' },
  yearEvent: { type: 'string', label: 'Its own example: beside the line', description: 'Two or three words that mark the month.' },
  yearEventMonth: { type: 'number', label: 'Its own example: the month', min: 0, max: 24 },
  yearPay: { type: 'string', label: 'Regular pay: name', description: 'Such as Alex’s pay.' },
  yearPayText: { type: 'string', label: 'Regular pay: text' },
  yearPayUntil: { type: 'number', label: 'Regular pay: last month', min: 0, max: 24 },
  yearPayAgain: { type: 'number', label: 'Regular pay: starts again', min: 0, max: 24, description: '0 when it does not.' },
  year: {
    type: 'list', label: 'Its own example: what it pays', itemLabel: 'Choice', titleField: 'title',
    fields: { title: { type: 'string', label: 'Name', required: true }, text: { type: 'string', label: 'What it pays, in words' }, ...MONTHS_PAID }
  }
};

/** A guide's two choices and the drawing of what each leaves, which its page opens on in place of a photograph. */
export const GUIDE_FIELDS: CollectionSettings['fields'] = {
  one: { type: 'string', label: 'The first choice', description: 'In a word or two, such as Savings. The list of articles sets the two large, with “or” between them.' },
  other: { type: 'string', label: 'The other choice', description: 'In a word or two, such as pension.' },
  potsHeading: { type: 'string', label: 'Drawing: heading', description: 'The question the two pots answer. Left empty, the article has no drawing.' },
  potsFirst: { type: 'string', label: 'Drawing: first pot' },
  potsSecond: { type: 'string', label: 'Drawing: second pot' },
  pots: {
    type: 'list', label: 'Drawing: choices', itemLabel: 'Choice', titleField: 'title',
    fields: {
      title: { type: 'string', label: 'Choice', required: true },
      first: { type: 'number', label: 'First pot, percent full', min: 0, max: 100 },
      firstText: { type: 'string', label: 'First pot, in words' },
      second: { type: 'number', label: 'Second pot, percent full', min: 0, max: 100 },
      secondText: { type: 'string', label: 'Second pot, in words' }
    }
  },
  potsStart: { type: 'boolean', label: 'Drawing: mark the starting level', description: 'When the first choice is how things stand before.' },
  potsNote: { type: 'string', label: 'Drawing: note', description: 'That it is an example, and what it leaves out.' }
};
/** A letter's subject as people say it, and the words that change what it means. */
export const LETTER_FIELDS: CollectionSettings['fields'] = {
  said: { type: 'string', label: 'What is said', description: 'A sentence as people say it, such as “We can help with the deposit.”' },
  meant: { type: 'string', label: 'What was left out', description: 'The words that change it, set bright after it, such as “We would like it back when the house is sold.”' }
};

/** An Insights collection's settings, with its topics and the fields its articles open on. */
export function insightsSettings(description: string, topics: Record<string, string>, fields: CollectionSettings['fields'] = {}): CollectionSettings {
  return {
    name: 'Insights',
    singularName: 'Insight',
    kind: 'editorial',
    route: '/insights/',
    description,
    fields,
    taxonomies: { categories: { label: 'Topics', terms: Object.fromEntries(Object.entries(topics).map(([key, label]) => [key, { label }])) } }
  };
}

/** The fields a directory or a team grid reads from a People collection. */
export const PEOPLE_DIRECTORY_FIELDS = { name: 'title', role: 'field.role', focus: 'field.focus', areas: 'field.areas', portrait: 'featuredImage', link: 'entryLink' };
export const PEOPLE_GRID_FIELDS = { name: 'title', role: 'field.role', principal: 'field.principal', motto: 'field.motto', bio: 'field.focus', portrait: 'featuredImage', link: 'entryLink' };
/** The fields a service list reads from a Services collection. */
export const SERVICE_FIELDS = { title: 'title', description: 'excerpt', advisers: 'field.advisedBy', advisersLink: 'field.adviserLink', portrait: 'field.adviserPortrait', link: 'entryLink' };

type Link = { label: string; link: unknown; sub?: boolean };

/**
 * The header: the information row (the office and its hours), the practice's name, four or five links and one action. No kit sets the quiet client login:
 * a starter cannot know the portal's address, so the owner gives its words and address together in the header.
 */
export function header(b: ContentBuilder, o: { links: Link[]; ctaLabel: string; ctaLink?: unknown; phone: string; email: string; info: string; surface?: 'background' | 'inverse' }) {
  return [
    b.place('shell.header', {
      siteName: '{siteName}',
      links: o.links,
      showSearch: true,
      ctaLabel: o.ctaLabel,
      ctaLink: o.ctaLink ?? pageLink('contact'),
      ctaStyle: 'secondary',
      regulatory: o.info,
      surface: o.surface ?? 'background',
      phone: o.phone,
      email: o.email
    })
  ];
}

/** The footer: the disclosure as a standfirst, the links in columns, the contact details and the small print. */
export function footer(
  b: ContentBuilder,
  o: { tagline: string; disclosure: string; columns: [string, Link[]][]; phone: string; email: string; office: string; legal: Link[]; layout: string }
) {
  const headings = Object.fromEntries(o.columns.map(([heading], i) => [i === 0 ? 'linksHeading' : `links${i + 1}Heading`, heading]));
  return [
    b.place('shell.footer', {
      siteName: '{siteName}',
      tagline: o.tagline,
      disclosure: o.disclosure,
      ...headings,
      links: o.columns.flatMap(([, links], i) => links.map((l) => ({ ...l, column: String(i + 1) }))),
      contactHeading: 'Contact',
      contact: [
        { label: o.phone, link: { type: 'tel', target: o.phone.replace(/[^\d+]/g, '') } },
        { label: o.email, link: { type: 'email', target: o.email } },
        { label: o.office, link: NO_LINK }
      ],
      copyright: '© {year} {siteName}.',
      registration: '',
      legal: [...o.legal, { label: 'Privacy notice', link: pageLink('privacy') }]
    }, { variant: { layout: o.layout } })
  ];
}

export { collectionLink, pageLink };

/** The header and the optional missing-page form both find this page through the search section. */
export function searchPage(heading: string, lead: string, terms: string[]) {
  return kitPage({
    key: 'search', title: 'Search', route: '/search/', description: lead, inMenu: false
  }, (b) => [
    b.place('site.search', {
      eyebrow: 'Index', heading, headingLevel: 'h1', lead,
      label: 'What are you looking for?',
      suggestionsLabel: 'Try',
      suggestions: terms.map((words) => ({ words })),
      numbered: true,
      helpLabel: 'Ask the office', helpLink: pageLink('contact')
    }, { variant: { layout: 'beside' } })
  ]);
}
