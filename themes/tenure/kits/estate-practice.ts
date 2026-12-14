/**
 * The Estate practice kit: Ashby Estates & Trusts, a small fictional wills, trusts and estates practice for people
 * planning ahead and for families after a death. Reassuring and unhurried. Set in the Oxford ink style.
 *
 * Route plan
 *   /                          Home                         static page (key `home`): a statement with two ways in
 *                                                           (planning ahead / someone has died), figures, the people,
 *                                                           what to read first, the services, how a will is made, fees, a way to begin
 *   /services/                 Services index               collection `services` (structured), archive layout
 *   /services/<slug>/          Service (4 entries)          collection `services`, entry layout: wills, lasting
 *                                                           powers of attorney, trusts, estate administration
 *   /planning-ahead/           Planning ahead               static page: the three documents and who to ask about each,
 *                                                           reading the draft, when to look at a will again, what it
 *                                                           costs, questions
 *   /after-a-death/            When someone has died        static page: the first days, what can wait, the months
 *                                                           of administration, questions, a way to talk
 *   /executors/                Executor services            static page: what an executor does, three ways we can
 *                                                           help, questions, if you would rather not act
 *   /documents/                Documents to gather          static page: checklists for planning ahead and after a
 *                                                           death, printable lists
 *   /visiting/                 Meeting us                   static page: visiting the office, a home visit or a call
 *   /fees/                     Fixed fees                   static page: who pays, planning and executor fees,
 *                                                           a worked grant bill, questions
 *   /people/                   People directory             collection `people` (structured), archive layout
 *   /people/<slug>/            Profile (3 entries)          collection `people`, entry layout
 *   /search/                   Search                       static page, from the header
 *   /privacy/                  Privacy notice               static page, from the form and footer
 *   /disclosures/              Disclosures                  static page, footer only (layout `tenure-disclosures`)
 *   /contact/                  Contact                      static page: the ledger, the form, the notice that it
 *                                                           makes no client relationship
 *
 * Linked from: the header (Planning ahead, with Documents to gather under it; When someone has died, with Executor
 * services under it; Services; Fixed fees; People; the action "Book a consultation"), the footer (grouped, plus Disclosures), Home (the two
 * routes in the hero; the services and people lists are connected to their collections).
 *
 * No client counts, years in practice, awards, testimonials or estate values. Fees, people and places are examples.
 */
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { personId, personLink, EXAMPLE_NOTICE, connect, contactItems, footer, header, peopleSettings, PEOPLE_GRID_FIELDS, row, SERVICE_FIELDS, servicesSettings, NO_LINK, personDetails, underFirm, adviserQuestion, DEMO_PROFILE, registrationBlock, privacyPage, searchPage, PRIVACY_LINE } from './shared';
import { clientDocument } from '../layouts/index';

const PHONE = '+44 20 7946 0735';
const EMAIL = 'enquiries@ashbyestates.example';
const OFFICE = '9 Chapel Walk, Linfield';
const ACTION = 'Book a consultation';
const muted = { variant: { tone: 'muted' } };
/** How this practice opens its inner pages, and the plaque every page closes on, standing on the footer. */
const opening = { variant: { layout: 'statement' } };
const closing = { variant: { tone: 'inverse' } };
const tel = { type: 'tel', target: PHONE.replace(/[^\d+]/g, '') };
/** The ledger beside each closing banner (its own default is the flagship's). */
const CONTACTS = [
  { label: 'Telephone', value: PHONE, link: tel },
  { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
  { label: 'Office hours', value: 'Monday to Friday, 9am to 5pm', link: { type: 'none', target: '' } }
];

/** A service's entry ID, the two fields that name it, and a link to its page. */
const serviceId = (slug: string) => `en_${slug.replace(/[^a-z0-9]/g, '')}`;
const service = (slug: string) => ({ slug, entryId: serviceId(slug) });
const serviceLink = (slug: string) => ({ type: 'entry', target: serviceId(slug) });

/** A stage of the process, with an optional time. */
const step = (title: string, description: string, timing = '') => ({ title, timing, description });

/** A person at the practice, as a People entry. */
/** Where each person's own work is explained, beside the button on their profile. */
const WORK: Record<string, [string, LinkValue]> = {
  'catherine-ashby': ['What to bring for a will', pageLink('documents')],
  'benedict-oyelaran': ['What to put in place now', pageLink('planning-ahead')],
  'hannah-lowe': ['Executor services', pageLink('executors')],
};

/** A person at the firm, as a People entry. */
function person(o: { name: string; slug: string; date: string; principal?: boolean; role: string; focus: string; motto: string; areas: string; email: string; photo: string; bio: string[] ; registered?: boolean }) {
  const first = o.name.split(' ')[0];
  return {
    entryId: personId(o.slug),
    title: o.name,
    slug: o.slug,
    draft: false,
    publishedAt: o.date,
    excerpt: o.focus,
    featuredImage: sampleRef(o.photo),
    values: {
      role: o.role,
      principal: o.principal ?? false,
      focus: o.focus,
      motto: o.motto,
      areas: o.areas,
      details: personDetails({ email: o.email, phone: PHONE, first }),
      invite: `Request a consultation with ${first}`,
      inviteLink: { type: 'email', target: o.email },
      workLabel: WORK[o.slug]?.[0] ?? '',
      workLink: WORK[o.slug]?.[1] ?? NO_LINK,
      qualifications: '',
      registration: o.registered === false ? underFirm(first) : DEMO_PROFILE,
      registerLink: NO_LINK
    },
    body: o.bio.join('\n\n')
  };
}

/** The two halves of the Fixed fees page. */
const PLANNING_FEES = { ...pageLink('fees'), anchor: 'planning-fees' };
const ESTATE_FEES = { ...pageLink('fees'), anchor: 'estate-fees' };

/** Something to find before a meeting. */
const find = (title: string, description: string) => ({ title, description });

/** Each opening list takes its names and prices from the schedule it links to. */
const feeSummary = ({ name, price, period }: { name: string; price: string; period: string }) => ({
  category: '', name, price, period, description: '', tags: '', link: null
});
const feeDetails = (text: string) => ({
  badge: '', pricePrefix: '', actionLabel: '', actionLink: null,
  features: [{ type: 'p', spans: [{ text }] }]
});
const planningFees = [
  {
    name: 'One will', price: '£450', period: '', priceNote: 'Fixed fee for one person',
    description: 'We listen to your wishes at the first meeting. You sign your will with us at the second.',
    ...feeDetails('We draft your will, explain it in a letter and keep the signed original safe.')
  },
  {
    name: 'Two wills for a couple', price: '£700', period: '', priceNote: 'Fixed fee for both',
    description: 'We draft matching wills that reflect each person’s own wishes.',
    ...feeDetails('You come to two meetings together. We keep both originals safe.')
  },
  {
    name: 'Lasting power of attorney', price: '£400', period: 'each', priceNote: 'Plus the registration fee',
    description: 'You choose who can make decisions for you if one day you cannot.',
    ...feeDetails('Each power covers either property and finance or health and welfare. We handle registration for you.')
  }
];
const grantFee = '£2,200';
const executorFees = [
  {
    name: 'Guidance', price: '£220', period: 'an hour', priceNote: 'Only for the time you ask for',
    description: 'We meet when you need us and answer your questions as you go.',
    ...feeDetails('You value the estate, prepare any tax account and apply for the grant. You also do all the work that follows, just as you would with the grant alone.')
  },
  {
    name: 'The grant only', price: grantFee, period: '', priceNote: 'Fixed fee. Usually a few months.',
    description: 'We write to banks, pension providers and others to value the estate. We prepare any tax account and apply for the grant.',
    ...feeDetails('You collect the money, pay debts, arrange any sale or transfer of the home, prepare final accounts and share out what is left.')
  },
  {
    name: 'Full administration', price: 'From £6,500', period: '', priceNote: 'Fixed fee. Usually six months to a year.',
    description: 'We do everything covered by the grant service, then collect the money, pay debts, prepare final accounts and distribute what is left.',
    ...feeDetails('We keep you informed at every stage. You arrange any sale or transfer of the home, or ask us for a separate quote.')
  }
];

const consult = (heading: string, lead: string) => ({ eyebrow: '', heading, lead, primaryLabel: ACTION, primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: CONTACTS });

export const ESTATE_PRACTICE_KIT: SiteKit = siteKit(
  {
    id: 'estate-practice',
    name: 'Wills and estates practice',
    description:
      'For a wills, trusts and probate practice. “The violin goes to Ruth.” opens two paths for families planning ahead or settling an estate. Includes printable lists of documents, help for executors, a sample bill, solicitor profiles and a choice of where to meet.',
    siteTypes: ['business'],
    tags: ['wills', 'probate', 'estate planning', 'trusts', 'lasting power of attorney', 'estate administration', 'executor', 'solicitor', 'law firm'],
    variation: 'oxford-ink',
    sampleSiteName: 'Ashby Estates & Trusts',
    siteDescription: '{siteName} is a wills, trusts and estates practice helping people plan ahead and helping families settle an estate after a death.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: wills, lasting powers of attorney, trusts and estate administration, with the fee agreed first.' }, (b) => {
        const hero = b.place('hero.split', {
          eyebrow: 'Wills, trusts and estates',
          heading: 'The violin goes to\u00a0Ruth.',
          lead: '',
          image: sampleImage('violin-for-ruth'),
          routes: [
            { label: 'I want to plan ahead', text: 'Wills, lasting powers of attorney and trusts', link: pageLink('planning-ahead') },
            { label: 'Someone has died', text: 'What needs doing first, and what can wait', link: pageLink('after-a-death') }
          ],
          primaryLabel: '',
          primaryLink: null,
          secondaryLabel: '',
          secondaryLink: null
        }, { variant: { stance: 'laid' } });
        const doors = b.place(
          'content.pages',
          {
            eyebrow: 'Before we meet',
            heading: 'Two things worth reading first',
            lead: '',
            items: [
              { pageLink: pageLink('documents'), title: 'What to bring', description: 'The papers that help for a will, a power of attorney or an estate, and what to do if you cannot find them.', image: sampleImage('records-room'), group: '' },
              { pageLink: pageLink('executors'), title: 'How much help an executor needs', description: 'Guidance by the hour, the grant alone, or the whole estate: what each covers and who it suits.', image: sampleImage('kitchen-table'), group: '' }
            ]
          },
          { variant: { layout: 'two-columns', tone: 'muted' } }
        );
        const services = connect(
          b,
          b.place('features.grid', { eyebrow: 'What we do', heading: 'Four ways we can help', lead: '' }),
          'items',
          'services',
          SERVICE_FIELDS,
          'asc'
        );
        const will = b.place('content.steps', {
          eyebrow: 'Making a will',
          heading: 'How a will is made with us',
          lead: 'Most wills take two meetings and a few weeks. Nothing is signed until you are sure.',
          steps: [
            step('A first conversation', 'By phone, with no charge: what you have in mind, and the fixed fee for it.', 'The first call'),
            step('Listening', 'A meeting at our office or your home about your family, what you own and what you want to happen.', 'The first meeting'),
            step('Your draft', 'We send the will with a letter that goes through it clause by clause. Take as long as you need.', 'A few weeks later'),
            step('Signing', 'We meet again to sign it properly, with witnesses, and keep the original safe for you.', 'The second meeting')
          ],
          actionLabel: 'What to bring',
          actionLink: pageLink('documents')
        }, { variant: { tone: 'muted', layout: 'split', numbering: 'plain' } });
        const people = connect(
          b,
          b.place('team.grid', { eyebrow: 'The practice', heading: 'The people who will help you', lead: 'You will deal with one of us throughout, and meet the others if you need them.' }),
          'people',
          'people',
          PEOPLE_GRID_FIELDS
        );
        const fees = b.place(
          'content.media',
          {
            eyebrow: 'Fixed fees',
            heading: 'What you will pay, agreed before we begin',
            body: [
              'Wills and lasting powers of attorney are at fixed fees. For an estate, you can have guidance by the hour, or a fixed fee once we know its shape, with a list of what it covers.'
            ],
            points: [{ text: 'A letter confirming the fee' }, { text: 'What is included, and what is not, itemised' }, { text: 'No charge for a first call' }],
            image: sampleImage('valley-oak'),
            actionLabel: '',
            linkLabel: 'See our fees',
            link: pageLink('fees')
          },
          { variant: { layout: 'media-end' } }
        );
        const begin = b.place(
          'cta.banner',
          {
            eyebrow: 'Begin when you are ready',
            heading: 'A first conversation, at your pace',
            lead: 'Call or write and we will arrange a time to talk. There is no charge for it, and nothing is decided in it.',
            primaryLabel: ACTION,
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: null,
            contacts: CONTACTS
          },
          { variant: { tone: 'inverse' } }
        );
        // After the two routes, who will help; then how a will is made, and what is worth reading before a meeting.
        return [hero, people, will, services, doors, fees, begin];
      }),

      kitPage({ key: 'planning-ahead', title: 'Planning ahead', route: '/planning-ahead/', description: 'Wills, lasting powers of attorney and trusts with {siteName}: what each is for, when to look at them again and what they cost.' }, (b) => [
        // The Home's own sentence, and two more like it: what a person says, and the document that does it.
        b.place('hero.lines', {
          heading: 'Three things people ask us to write down',
          items: [
            { text: 'The violin goes to\u00a0Ruth.', name: 'A will', detail: 'Who receives what, who sees to it, and who would bring up your children.', link: serviceLink('wills') },
            { text: 'If I cannot decide, ask\u00a0Anne.', name: 'A lasting power of attorney', detail: 'Who would deal with your money, or your care, if one day you could not.', link: serviceLink('lasting-powers-of-attorney') },
            { text: 'Daniel’s share waits until he is twenty-one.', name: 'A trust', detail: 'How to set something aside for a person who is too young, or not able, to look after it.', link: serviceLink('trusts') }
          ],
          note: 'Many people need only the first two, and settle them in two meetings. We will say so if that is you.',
          primaryLabel: ACTION,
          primaryLink: pageLink('contact')
        }),
        b.place('content.media', {
          eyebrow: 'Between the two meetings',
          heading: 'Read it at home, as slowly as you like',
          body: ['The draft comes with a letter in ordinary words. Change whatever you want to change; we meet again only when it says what you mean.'],
          points: [],
          image: sampleImage('reading-corner'),
          actionLabel: '',
          linkLabel: 'What to bring to the first meeting',
          link: { ...pageLink('documents'), anchor: 'planning-ahead' }
        }, { variant: { layout: 'plaque' } }),
        b.place('content.steps', {
          eyebrow: 'If you already have a will',
          heading: 'When to take it out and read it again',
          lead: '',
          steps: [
            step('You marry, or part', 'Either can change what your will does, or undo it.'),
            step('A child is born', 'Name who would look after them, and who would look after the money.'),
            step('You buy, sell or inherit', 'A gift of a house you no longer own gives nobody anything.'),
            step('Someone you named has died', 'An executor, an attorney or a person you meant to provide for.')
          ],
          actionLabel: '',
          actionLink: null
        }, { variant: { tone: 'muted', numbering: 'plain' } }),
        b.place('stats.row', {
          eyebrow: '',
          heading: 'What it costs',
          lead: '',
          items: [
            { value: '£450', unit: '', label: 'for one person’s will, drafted, explained and signed', context: '', link: PLANNING_FEES, linkLabel: 'What a will includes' },
            { value: '£700', unit: '', label: 'for a couple’s two wills, made together', context: '', link: PLANNING_FEES, linkLabel: 'What two wills include' },
            { value: '£400', unit: '', label: 'for each lasting power of attorney, plus the fee to register it', context: '', link: PLANNING_FEES, linkLabel: 'What a power includes' }
          ],
          note: 'The amounts are examples.'
        }, { variant: { tone: 'default', layout: 'three-columns' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'What people ask before they begin',
          openFirst: true,
          lead: 'If yours is not here, call us. We are glad to answer it.',
          items: [
            { question: 'What happens if I never make a will?', answer: 'Tell us who you would like to provide for. We can explain how your estate would pass without a will and where that differs from your wishes.' },
            { question: 'Can my children come to the meeting?', answer: 'They can come with you. We will also want some time with you alone, so that what we write down is yours.' },
            { question: 'How do I choose an attorney?', answer: 'We can talk about the decisions you want help with, who you trust to make them and who could step in if that person is unavailable.' }
          ]
        }, muted),
        b.place('cta.banner', { ...consult('Ask Catherine where to start', 'She will tell you in one call which of these you need, what each would cost, and what can wait.'), primaryLabel: 'Write to Catherine', primaryLink: { type: 'email', target: 'catherine@ashbyestates.example' }, secondaryLabel: ACTION, secondaryLink: pageLink('contact'), portrait: sampleImage('p-catherine-ashby') }, closing)
      ]),

      kitPage({ key: 'after-a-death', title: 'When someone has died', route: '/after-a-death/', description: 'What to do in the first days after a death, what can wait, and how {siteName} helps families settle an estate.' }, (b) => [
        // What matters first is largest, and each thing after it is quieter: nobody arriving here should have to read a page.
        b.place('hero.lines', {
          heading: 'There is no need to do everything at once',
          items: [
            { text: 'Register the death', name: '', detail: 'With the register office, usually within a few days. The doctor or hospital will explain how.', link: NO_LINK },
            { text: 'Look for a will', name: '', detail: 'At home, with the family’s papers, or with the practice that wrote it. It may say what kind of funeral they wanted.', link: NO_LINK },
            { text: 'Arrange the funeral', name: '', detail: 'With a funeral director. The cost can usually be paid from the estate once the bank is told.', link: NO_LINK },
            { text: 'Keep the home safe', name: '', detail: 'Lock it, keep post and papers together, and tell close family.', link: NO_LINK }
          ],
          note: 'The house, the accounts and the tax can wait. We will go through them with you when you are ready.',
          primaryLabel: `Call ${PHONE}`,
          primaryLink: tel
        }, { variant: { layout: 'settling', tone: 'muted' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'If you have been named as an executor',
          body: [
            'You do not have to do the work yourself. You can ask us to do some of it, or all of it, whenever you are ready.',
            'Selling the house, closing accounts, dealing with tax and dividing what is left all take months, and none of it needs to begin straight away.'
          ]
        }),
        b.place(
          'content.steps',
          {
            eyebrow: 'The months that follow',
            heading: 'How an estate is settled',
            lead: 'Most estates take between six months and a year. We tell you what is happening at each stage.',
            steps: [
              step('Finding out what there is', 'Writing to banks, pensions and insurers to value everything the person owned, and anything they owed.', 'The first weeks'),
              step('Applying for the grant', 'The legal permission for the executors to deal with the estate, with any tax account the estate needs.', 'Once the value is known'),
              step('Settling debts and tax', 'Paying what the estate owes, and any tax, before anything is passed on.', 'Once the grant is issued'),
              step('Passing it on', 'Distributing the estate as the will directs, with accounts showing every sum in and out.', 'When the debts and tax are settled')
            ],
            actionLabel: 'Executor services',
            actionLink: pageLink('executors')
          },
          { variant: { tone: 'muted', layout: 'split', numbering: 'plain' } }
        ),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions families ask',
          numbered: false,
          lead: 'If yours is not here, call us. We are glad to answer it.',
          items: [
            { question: 'What if there is no will?', answer: 'Tell us what you know about the family and any papers you have found. We can help check for a will and explain who can deal with the estate if there is none.' },
            { question: 'Can we use the money for the funeral?', answer: 'We can help you ask the bank whether it will pay the funeral director directly and what documents it needs.' },
            { question: 'Do we need a solicitor at all?', answer: 'Not always. A simple estate can often be settled by the family. We will say so if we think you can manage without us.' }
          ]
        }, { variant: { layout: 'ledger' } }),
        b.place('cta.banner', { ...consult('Talk to someone', 'Call or write when you are ready. The first conversation carries no charge, and nothing is decided in it.'), primaryLabel: `Call ${PHONE}`, primaryLink: tel, secondaryLabel: 'Write to us', secondaryLink: pageLink('contact') }, closing)
      ]),

      kitPage({ key: 'executors', title: 'Executor services', route: '/executors/', description: 'Help for executors from {siteName}: guidance, the grant alone, or the whole administration of the estate.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'If you have been named as an executor', lead: 'Being an executor means settling someone’s affairs as their will asks. You can do it yourself, with our help, or ask us to do it for you.', image: sampleImage('records-room') }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('features.grid', {
          eyebrow: 'How we can help',
          heading: 'Three ways to work with us',
          lead: 'Guidance is charged by the hour. We agree a fixed fee for the grant or for full administration, in writing, once we understand the estate.',
          advisedByLabel: 'Led by',
          items: [
            { title: 'Guidance', description: 'You do the work; we meet when you need us and answer your questions as they come.', advisers: 'Hannah Lowe', advisersLink: personLink('hannah-lowe'), linkLabel: 'The fee for guidance', link: ESTATE_FEES },
            { title: 'The grant only', description: 'We value the estate, prepare any tax account and apply for the grant. You do the rest.', advisers: 'Hannah Lowe', advisersLink: personLink('hannah-lowe'), linkLabel: 'The fee for the grant', link: ESTATE_FEES },
            { title: 'Full administration', description: 'We do everything from the first letters to the final accounts, and keep you told at every stage.', advisers: 'Catherine Ashby and Hannah Lowe', linkLabel: 'Full administration fees', link: ESTATE_FEES }
          ]
        }, { variant: { layout: 'default' } }),
        b.place(
          'content.media',
          {
            eyebrow: 'What an executor does',
            heading: 'A responsibility, not a rush',
            body: [
              'An executor finds out what the person owned and owed, obtains the grant, pays debts and tax, and passes on what is left. It is a legal responsibility, and it takes months.',
              'Many executors are family members doing this for the first time, while grieving. It is entirely reasonable to ask for help.'
            ],
            points: [{ text: 'Act yourself, with us to ask' }, { text: 'Ask us to obtain the grant' }, { text: 'Or ask us to handle everything' }],
            image: sampleImage('morning-street'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { layout: 'plaque-end' } }
        ),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'What executors ask us',
            lead: 'If yours is not here, call us. We are glad to answer it.',
            items: [
              { question: 'Am I personally responsible?', answer: 'An executor can be responsible for mistakes, such as paying out before debts are settled. Following the right order, which we can guide you through, protects you.' },
              { question: 'Can we change our minds part way?', answer: 'Yes. Many executors start with guidance and ask us to take on more later, or the other way round.' },
              { question: 'How are you paid?', answer: 'From the estate, not by you personally: by the hour for guidance, and at a fixed fee agreed in writing for the grant or full administration.' }
            ]
          },
          muted
        ),
        b.place('content.text', {
          eyebrow: 'If you would rather not act',
          heading: 'You can step aside',
          body: [
            'Being named as an executor does not oblige you to act. If you have not yet begun dealing with the estate, you can give up the role formally, or step back while another executor acts.',
            'We can explain the choices and prepare the papers.'
          ]
        }),
        b.place('cta.banner', consult('Talk it through first', 'Tell us a little about the estate and we will explain your choices and what each would cost.'), closing)
      ]),

      kitPage({ key: 'documents', title: 'Documents to gather', route: '/documents/', description: 'The documents to bring to {siteName} when planning a will, and those an executor will need after a death.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'What to bring, and what can follow later', lead: 'You do not need everything before we meet. These lists show what helps most, so nothing is forgotten.', routes: [
          { label: 'Planning ahead', text: 'For a will or a lasting power of attorney', link: { type: 'anchor', target: 'planning-ahead' } },
          { label: 'After a death', text: 'What an executor will need', link: { type: 'anchor', target: 'after-a-death' } }
        ] }),
        // Lists to use rather than read: each thing is ticked as it is found, and the page prints for the drawer it is in.
        b.place('content.checklist', {
          heading: 'For a will or lasting power of attorney',
          lead: 'Tick things off as you find them. Nothing you tick is sent to us or kept.',
          items: [
            find('Who is involved', 'Full names and addresses of the people you want to include, and of your executors and attorneys.'),
            find('What you own', 'A rough list: your home, savings, pensions, investments, policies and anything of particular value.'),
            find('What you owe', 'A mortgage or loans, roughly how much and with whom.'),
            find('Any existing will', 'Or trust documents, so we can see what is already in place.')
          ],
          note: '',
          printLabel: 'Print both lists',
          printListsOnly: true
        }, { variant: { tone: 'muted', layout: 'sheet' }, anchor: 'planning-ahead' }),
        b.place('content.checklist', {
          heading: 'What an executor will need',
          lead: 'Find what you can, in any order. We can write to banks and others for the rest.',
          items: [
            find('The death certificate', 'Several certified copies; we will tell you how many.'),
            find('The will', 'The original, if you have it, or where it is kept.'),
            find('Statements and policies', 'Recent letters from banks, pensions, insurers and investments.'),
            find('Property and debts', 'The deeds or mortgage details, and any bills or loans in the person’s name.')
          ],
          note: '',
          printLabel: 'Print both lists',
          printListsOnly: true
        }, { variant: { tone: 'inverse', layout: 'sheet' }, anchor: 'after-a-death', overrides: { container: { base: { 'var:tabStart': 5 } } } }),
        b.place('cta.banner', {
          ...consult('Cannot find something?', 'Bring what you have. We can write to the bank or insurer with you.'),
          secondaryLabel: 'Where we can meet', secondaryLink: pageLink('visiting')
        }, closing)
      ]),

      kitPage({
        key: 'visiting', title: 'Meeting us', route: '/visiting/',
        description: 'How to arrange a home visit or a call with {siteName}, find the office and ask for help getting in.'
      }, (b) => [
        b.place('contact.meeting', {
          eyebrow: 'By appointment',
          heading: 'We can come to you',
          headingLevel: 'h1',
          lead: 'Tell us where you would feel most at ease. You can bring someone you trust or ask for time alone with your solicitor.',
          duration: '', location: '',
          actionLabel: ACTION, actionLink: pageLink('contact'),
          linkLabel: 'What to bring', link: pageLink('documents'),
          numbered: false,
          agenda: [
            { title: 'At home', text: 'Give us your town or village when we speak. We’ll check when we can visit and agree any travel cost with you first.' },
            { title: 'By telephone', text: 'Choose a time when you can speak privately. Tell us which number to call and whether we may leave a message.' },
            { title: 'At the office', text: 'We’ll meet you at the door. If you would like a ground-floor room or a little more time, ask when you book.' }
          ]
        }, { variant: { layout: 'plaque', tone: 'muted' }, name: 'Three ways to meet' }),
        b.place('layout.split', {}, {
          variant: { tone: 'default', divider: 'line' },
          slots: {
            opening: [b.text('arriving', 'h2', 'Finding the office', { styles: { textStyle: tok('text.h2') } })],
            primary: [
              b.text('door', 'p', 'Chapel Walk runs from the market square to the church. Our brass plate is on the blue door halfway along, opposite the bookshop.', { styles: { textStyle: tok('text.lead') } }),
              b.text('side', 'p', 'For step-free access, use the side gate on Mill Lane. There’s a bell just inside the gate. If someone is dropping you off, this is the easier entrance.')
            ],
            // A fictional office has no map pin. The street address and a number to call are enough.
            secondary: [b.place('block.map', {
              title: 'Reception', address: OFFICE, caption: 'Monday to Friday, 9am to 5pm',
              actionLabel: `Call ${PHONE}`, actionLink: tel
            }, { variant: { view: 'address' } })],
            closing: [b.place('block.disclosure', {
              label: 'A change of plans',
              text: 'If you cannot travel on the day, call reception. We can often keep the same time and speak by phone.',
              linkLabel: 'Contact the practice', link: pageLink('contact')
            }, { variant: { tone: 'plain', layout: 'beside' } })]
          },
          name: 'Address and access'
        })
      ]),

      kitPage({ key: 'fees', title: 'Fixed fees', route: '/fees/', description: 'The fixed fees of {siteName} for wills, lasting powers of attorney and estate administration, with what each includes.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'Who pays the fees?',
          lead: 'The amounts on this page are examples. Before we start, we put the cost and what it excludes in writing.',
          showBreadcrumbs: false
        }, { variant: { layout: 'compact' } }),
        b.place('pricing.menu', {
          heading: 'You pay',
          lead: 'Fixed fees, plus registration for each power of attorney.',
          actionLabel: 'What the planning fees cover',
          actionLink: { type: 'anchor', target: PLANNING_FEES.anchor },
          items: planningFees.map(feeSummary),
          note: ''
        }, { variant: { layout: 'summary', tone: 'muted' } }),
        b.place('pricing.menu', {
          heading: 'The estate pays',
          lead: 'In this example we bill the estate. The figures below exclude tax.',
          actionLabel: 'What we do for executors',
          actionLink: { type: 'anchor', target: ESTATE_FEES.anchor },
          items: executorFees.map(feeSummary),
          note: ''
        }, { variant: { layout: 'summary', tone: 'inverse' } }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'Wills and lasting powers of attorney',
          lead: 'These examples show the fixed fees you pay us.',
          plans: planningFees,
          noteLabel: 'Registration costs extra',
          note: 'For each lasting power of attorney, you pay the registration fee to the office that registers it. An example fee is £90 per power.'
        }, { variant: { layout: 'across' }, anchor: PLANNING_FEES.anchor }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'How we help executors',
          lead: 'We meet to answer your questions at every level. Once we understand the estate, we agree a fixed fee in writing for the grant or full administration. These examples exclude tax, which we add when we invoice the estate.',
          plans: executorFees,
          noteLabel: 'What the estate pays to others',
          note: 'The estate pays at cost for the probate application, copies of the grant, searches and a surveyor’s valuation of the home if needed. We list each charge in your engagement letter.'
        }, { ...muted, anchor: ESTATE_FEES.anchor }),
        b.place('pricing.statement', {
          eyebrow: 'A worked example',
          heading: 'The grant alone',
          lead: 'The estate has a home and a few bank accounts. In this example there is no inheritance tax to pay. The executors ask us to obtain the grant so they can finish the work themselves.',
          linkLabel: 'Help for executors',
          link: pageLink('executors'),
          reference: 'Illustrative charges',
          items: [
            { group: 'To our practice', label: 'Our fixed fee before tax', amount: grantFee },
            { label: 'Tax on our fee', amount: '£440', detail: 'At 20% in this example, passed on to the tax office.' },
            { group: 'To the court', label: 'Probate application fee', amount: '£300' },
            { label: 'Six copies of the grant', amount: '£60', detail: 'Six copies at £10 each.' },
            { group: 'To the surveyor', label: 'Valuation of the home', amount: '£350', detail: 'At cost, including any tax the surveyor charges.' }
          ],
          printLabel: 'Print the example',
          totalLabel: 'The estate pays',
          total: '£3,350',
          note: 'In this example the estate pays every charge. The executors pay nothing themselves. We list the court fees in the engagement letter.'
        }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: 'If yours is not here, call us. We are glad to answer it.',
          items: [
            { question: 'What if we stop dealing with an estate part way?', answer: 'Guidance stops whenever you like: you pay only for the hours you have used. If you stop a fixed-fee job part way, the estate pays for the work done up to then, at our hourly rate and never more than the fixed fee, plus any court fees already paid, and we hand over every paper.' },
            { question: 'What if I change my mind about a will or power of attorney?', answer: 'You can stop at any time before signing. Nothing is charged before the first draft, and half the fee after it.' },
            { question: 'What if the estate turns out to be more complicated?', answer: 'We will tell you before doing any work outside the agreed fee, explain why, and agree a new fee in writing first.' },
            { question: 'Is the first conversation really free?', answer: 'Yes. A first call to understand what you need, and to tell you the fee, carries no charge.' }
          ]
        }),
        b.place('cta.banner', consult('Ask for a fixed quote', 'Tell us what you need. We confirm the fee in writing, and nothing is charged until you agree it.'), closing)
      ]),

      searchPage('Search the practice', 'Look for a solicitor, a document or a guide to our work.', ['Wills', 'Executor services', 'Trusts', 'Fees']),

      privacyPage({
        opening, phone: PHONE, email: EMAIL, office: OFFICE,
        question: 'Say where you would like to meet. You can leave that choice until we speak. If you are writing on behalf of someone else, give your own contact details.',
        leaveOut: 'Please leave out names of beneficiaries, copies of a will and figures for an estate. We can discuss any papers you need when we arrange the meeting.'
      }),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'How we are regulated, and how to raise a concern', lead: 'You should know this before you instruct us, and be able to find it again afterwards.' }, opening),
        // What a visitor comes here for: who to tell, on the deep panel, and what follows beside it.
        b.place('content.steps', {
          eyebrow: 'Raising a concern',
          heading: 'Tell us, and we will put it in writing',
          lead: '',
          steps: [
            step('Tell one of us', 'Speak to the person looking after your matter, or to either of the others. By telephone, in person or in a letter.', 'Whenever you are ready'),
            step('We answer in writing', 'We acknowledge what you have said, look into it and write to you with our answer.', 'We acknowledge it within five working days'),
            step('Someone independent decides', 'You can take it to the independent service for our profession. That costs you nothing, and does not hold up the work on your matter.', 'If our answer does not settle it')
          ],
          actionLabel: '',
          actionLink: null
        }, { variant: { tone: 'muted', layout: 'first', numbering: 'plain' } }),
        b.place('layout.split', {}, {
          slots: {
            primary: [b.place('block.disclosure', { label: 'What we are regulated for', text: 'Wills, probate and lasting powers of attorney are regulated work, and our insurance covers all of it. We tell you in writing if something you ask for falls outside it.' })],
            secondary: [registrationBlock(b)]
          },
          name: 'Regulation'
        }),
        b.place('layout.section', {}, { variant: { tone: 'muted' }, slots: { content: [b.place('block.download', { heading: 'What we send before any work begins', headingLevel: 'h2', files: [
            clientDocument('Client care letter', 'Who is responsible for your matter, what we will do, what it costs and how to raise a concern.'),
            clientDocument('Guide to our fixed fees', 'What each fixed fee includes, and the charges paid to others that are not ours.'),
            clientDocument('Privacy notice', 'What we keep about you and your family, why we keep it and for how long.')
          ] })] }, name: 'Documents' })
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Book a consultation with {siteName}, or call to talk through what you need.' }, (b) => {
        // Where to meet comes before anything about the visitor: it can be their own home.
        return [
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Book a consultation',
            headingLevel: 'h1',
            contacts: [
              ...contactItems({ phone: PHONE, email: EMAIL }).map(({ icon: _icon, ...item }) => item),
              { label: 'Before you book', value: 'Home visits and office access', link: pageLink('visiting') }
            ],
            lead: 'We reply within one working day to arrange a time.',
            endpoint: '',
            accessKey: '',
            fields: [
              { label: 'Where shall we meet?', name: 'meeting', type: 'choice', required: false, placeholder: '', options: ['At your home', 'At our office', 'By telephone', 'I will decide later'], hint: 'Our office is at 9 Chapel Walk, Linfield, open Monday to Friday, 9am to 5pm. We visit homes by arrangement.' },
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              { label: 'What is it about?', name: 'topic', type: 'select', required: false, placeholder: '', options: ['A will', 'A lasting power of attorney', 'A trust', 'Someone has died', 'Something else'] },
              { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Please leave out confidential details about an estate or a family member. Sending this does not make you a client, and we cannot advise you until we have agreed terms.' }
            ],
            submitLabel: 'Send',
            nextSteps: 'We reply within one working day to arrange a consultation, at our office, by telephone or at your home.',
            privacyNotice: PRIVACY_LINE
          }, { variant: { tone: 'muted', layout: 'doors' }, anchor: 'enquiry', name: 'Enquiry form' }),
          connect(b, b.place('team.grid', { eyebrow: '', heading: 'Who you will meet', rosterLabel: '', lead: '' }), 'people', 'people', PEOPLE_GRID_FIELDS)
        ];
      })
    ],
    collections: [
      {
        key: 'people',
        settings: peopleSettings('The people of {siteName}.'),
        entryLayout: 'tenure-person-story',
        archiveLayout: 'tenure-people-practice',
        inMenu: true,
        entries: [
          person({ name: 'Catherine Ashby', principal: true, slug: 'catherine-ashby', date: '2026-08-03', role: 'Founding principal', focus: 'Wills for families with more than one household, and complex estates', motto: 'A good will is one your family never has to argue about.', areas: 'Wills, Lasting powers of attorney, Estate administration', email: 'catherine@ashbyestates.example', photo: 'p-catherine-ashby', bio: ['Catherine founded the practice to give people time: time to think about their wishes, and time for families after a death.', 'She writes wills for families where a second marriage, a business or property abroad needs careful thought.'] }),
          person({ name: 'Benedict Oyelaran', principal: true, slug: 'benedict-oyelaran', date: '2026-08-02', role: 'Principal, trusts', focus: 'Trusts for children, grandchildren and vulnerable relatives', motto: 'Every trust should be easy to explain to the person it is for.', areas: 'Trusts, Wills', email: 'benedict@ashbyestates.example', photo: 'p-benedict-oyelaran', bio: ['Benedict sets up and looks after trusts, working closely with clients’ accountants and financial advisers.', 'He is often a trustee himself, alongside family members, for trusts the practice has written.'] }),
          person({ name: 'Hannah Lowe', principal: true, slug: 'hannah-lowe', date: '2026-08-01', role: 'Principal, estate administration', focus: 'Helping executors settle estates, at whatever level of help they need', motto: 'Nobody has to know how to do this before they start.', areas: 'Estate administration, Lasting powers of attorney', email: 'hannah@ashbyestates.example', photo: 'p-hannah-lowe', bio: ['Hannah works with executors from the first weeks after a death to the final accounts.', 'She writes to the family at each stage to say what has happened, what comes next, and what does not need to worry them yet.'] })
        ]
      },
      {
        key: 'services',
        settings: servicesSettings('What {siteName} does: wills, lasting powers of attorney, trusts and estate administration.'),
        entryLayout: 'tenure-service-statement',
        archiveLayout: 'tenure-service-questions',
        inMenu: true,
        entries: [
          {
            title: 'Wills',
            ...service('wills'),
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'A will drafted so clearly that the people you leave know exactly what you wanted.',
            values: {
              suitedTo: 'Anyone with people or things they care about',
              advisedBy: 'Catherine Ashby',
              invitation: 'Make your will with Catherine',
              invitationText: 'Catherine listens first and drafts afterwards, and she will be there when you sign.',
              adviserPortrait: sampleRef('p-catherine-ashby'),
              inviteLabel: 'Write to Catherine',
              inviteLink: { type: 'email', target: 'catherine@ashbyestates.example' },
              adviserLink: personLink('catherine-ashby'),
              question: 'Who gets what?',
              facts: [row('Usually takes', 'Two meetings over a few weeks'), row('You receive', 'Your will and a letter explaining it'), row('Fee', 'Fixed, agreed first', pageLink('fees'))]
            },
            body: [
              'A will says who receives what, who looks after it, and who would care for children if needed. Without one, the law decides.',
              '## What we talk about',
              'Your family, what you own, and what you want to happen. Second marriages, a business or property abroad all need care, and we will take it.',
              '## Read the draft at home',
              'It comes with a letter that explains it. Take your time, and ask us to change anything that does not say quite what you mean.',
              '## Keeping it current',
              'A will should be looked at after a marriage, a divorce, a birth or a death. We will remind you.'
            ].join('\n\n')
          },
          {
            title: 'Lasting powers of attorney',
            ...service('lasting-powers-of-attorney'),
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'Choosing who would make decisions for you if one day you could not, while you can still choose.',
            values: {
              suitedTo: 'Adults of any age, best done early',
              advisedBy: 'Hannah Lowe and Catherine Ashby',
              invitation: 'Talk to Hannah about who would decide for you',
              invitationText: 'Hannah explains both kinds of power, and who can witness them.',
              adviserPortrait: sampleRef('p-hannah-lowe'),
              inviteLabel: 'Write to Hannah',
              inviteLink: { type: 'email', target: 'hannah@ashbyestates.example' },
              question: 'Who decides if I cannot?',
              facts: [row('Two kinds', 'Property and finance; health and welfare'), row('Registration', 'Handled for you'), row('Fee', 'Fixed, for each one', pageLink('fees'))]
            },
            body: [
              'A lasting power of attorney lets people you trust deal with your money, or decisions about your care, if you lose the ability to yourself.',
              'It can only be made while you are able to make it, which is why we suggest doing it alongside a will.'
            ].join('\n\n')
          },
          {
            title: 'Trusts',
            ...service('trusts'),
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Setting money or property aside for someone, with rules about how and when they receive it.',
            values: {
              suitedTo: 'Families providing for children, grandchildren or someone vulnerable',
              advisedBy: 'Benedict Oyelaran',
              invitation: 'Ask Benedict whether a trust would help',
              invitationText: 'Benedict sets up trusts and looks after them, and will tell you when a will is enough.',
              adviserPortrait: sampleRef('p-benedict-oyelaran'),
              inviteLabel: 'Write to Benedict',
              inviteLink: { type: 'email', target: 'benedict@ashbyestates.example' },
              adviserLink: personLink('benedict-oyelaran'),
              question: 'Who looks after it until they are ready?',
              facts: [row('Covers', 'Setting up, running and closing trusts'), row('Works with', 'Your accountant and financial adviser'), row('Fee', 'Fixed for setting up; agreed for running', pageLink('fees'))]
            },
            body: [
              'A trust lets you set money or property aside for someone, with trustees to look after it and rules about when it is used.',
              'Trusts have tax rules of their own, so we work with your accountant from the start. This is general information, not advice.'
            ].join('\n\n')
          },
          {
            title: 'Estate administration',
            slug: 'estate-administration',
            draft: false,
            publishedAt: '2026-09-04',
            excerpt: 'Helping executors settle an estate, from the first letters to the final accounts, as much or as little as they need.',
            values: {
              suitedTo: 'Executors and families after a death',
              advisedBy: 'Hannah Lowe and Catherine Ashby',
              invitation: 'Settle it with Hannah',
              invitationText: 'Hannah deals with estates every day. She can guide you through it, or take it on.',
              adviserPortrait: sampleRef('p-hannah-lowe'),
              inviteLabel: 'Write to Hannah',
              inviteLink: { type: 'email', target: 'hannah@ashbyestates.example' },
              question: 'Who does all the paperwork?',
              facts: [row('Usually takes', 'Six months to a year'), row('Levels', 'Guidance, the grant only, or everything'), row('Fee', 'By the hour for guidance, or an agreed fixed fee', pageLink('fees'))]
            },
            body: [
              'Settling an estate means finding out what there is, obtaining the grant, paying debts and tax, and passing on what is left.',
              'We can guide executors who want to do it themselves, obtain the grant for them, or do all of it, keeping the family told at every stage.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) =>
      header(b, {
        links: [
          { label: 'Planning ahead', link: pageLink('planning-ahead') },
          { label: 'Documents to gather', link: pageLink('documents'), sub: true },
          { label: 'When someone has died', link: pageLink('after-a-death') },
          { label: 'Executor services', link: pageLink('executors'), sub: true },
          { label: 'Services', link: collectionLink('services') },
          { label: 'Fixed fees', link: pageLink('fees') },
          { label: 'People', link: collectionLink('people') },
          { label: 'Meeting us', link: pageLink('visiting'), sub: true }
        ],
        ctaLabel: ACTION,
        phone: PHONE,
        email: EMAIL,
        info: `${OFFICE}. Monday to Friday, 9am to 5pm`
      }),
    footer: (b) =>
      footer(b, {
        tagline: 'Wills, lasting powers of attorney, trusts and estate administration, with fees agreed in advance.',
        disclosure: `${EXAMPLE_NOTICE} The information on this site is general information, not legal advice.`,
        columns: [
          ['Planning ahead', [{ label: 'Where to start', link: pageLink('planning-ahead') }, { label: 'Services', link: collectionLink('services') }, { label: 'Documents to gather', link: pageLink('documents') }, { label: 'Fixed fees', link: pageLink('fees') }]],
          ['After a death', [{ label: 'When someone has died', link: pageLink('after-a-death') }, { label: 'Executor services', link: pageLink('executors') }, { label: 'People', link: collectionLink('people') }, { label: 'Meeting us', link: pageLink('visiting') }, { label: 'Contact', link: pageLink('contact') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        layout: 'spread',
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
