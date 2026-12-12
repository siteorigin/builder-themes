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
 *   /after-a-death/            When someone has died        static page: the first days, what can wait, the months
 *                                                           of administration, questions, a way to talk
 *   /executors/                Executor services            static page: what an executor does, three ways we can
 *                                                           help, questions, if you would rather not act
 *   /documents/                Documents to gather          static page: checklists for planning ahead and after a
 *                                                           death, printable lists
 *   /fees/                     Fixed fees                   static page: will and attorney fees, administration
 *                                                           compared with what is and is not included, questions
 *   /people/                   People directory             collection `people` (structured), archive layout
 *   /people/<slug>/            Profile (3 entries)          collection `people`, entry layout
 *   /disclosures/              Disclosures                  static page, footer only (layout `tenure-disclosures`)
 *   /contact/                  Contact                      static page: the ledger, the form, the notice that it
 *                                                           makes no client relationship
 *
 * Linked from: the header (Services; When someone has died, with Executor services and Documents to gather under
 * it; Fixed fees; People; the action "Book a consultation"), the footer (grouped, plus Disclosures), Home (the two
 * routes in the hero; the services and people lists are connected to their collections).
 *
 * Honest content: no client counts, years in practice, awards, testimonials or estate values. Fees are bracketed
 * amounts, and every regulated fact (the regulator, registration numbers, the complaints body) is a placeholder.
 */
import type { SiteKit } from '@catalogue/content';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { personId, personLink, EXAMPLE_NOTICE, connect, contactItems, footer, header, peopleSettings, PEOPLE_GRID_FIELDS, row, SERVICE_FIELDS, servicesSettings, NO_LINK, personDetails, underFirm, adviserQuestion, PRIVACY_LINE } from './shared';
import { table } from '../defaults';
import { clientDocument, disclosures } from '../layouts/index';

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

/** A numbered stage of content.steps (its icon is not drawn in Tenure's design). */
const step = (title: string, description: string, timing = '') => ({ icon: 'circle-check', title, timing, description });

/** A person at the practice, as a People entry. */
/** Where each person's own work is explained, beside the button on their profile. */
const WORK: Record<string, [string, LinkValue]> = {
  'catherine-ashby': ['Wills, trusts and estates', collectionLink('services')],
  'benedict-oyelaran': ['Wills, trusts and estates', collectionLink('services')],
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
      inviteLink: { ...pageLink('contact'), anchor: 'enquiry' },
      workLabel: WORK[o.slug]?.[0] ?? '',
      workLink: WORK[o.slug]?.[1] ?? NO_LINK,
      qualifications: '[Professional qualifications]',
      registration: o.registered === false ? underFirm(first) : `${o.name} is [authorised or registered] by [regulator]. Reference [number].`,
      registerLink: NO_LINK
    },
    body: o.bio.join('\n\n')
  };
}

const consult = (heading: string, lead: string) => ({ eyebrow: '', heading, lead, primaryLabel: ACTION, primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: CONTACTS });

export const ESTATE_PRACTICE_KIT: SiteKit = siteKit(
  {
    id: 'estate-practice',
    name: 'Wills and estates practice',
    description:
      'A wills, trusts and probate practice or estate planning solicitor. Leads with one plain statement, two ways in (planning ahead, or someone has died) and the people who will help, then how a will is made; with a calm page for the first days after a death, executor and estate administration services, documents to gather, fixed fees compared level by level, solicitor profiles and a consultation form.',
    siteTypes: ['business'],
    tags: ['wills', 'probate', 'estate planning', 'trusts', 'lasting power of attorney', 'estate administration', 'executor', 'solicitor', 'law firm'],
    variation: 'oxford-ink',
    siteDescription: '{siteName} is a wills, trusts and estates practice helping people plan ahead and helping families settle an estate after a death.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: wills, lasting powers of attorney, trusts and estate administration, with the fee agreed first.' }, (b) => {
        const hero = b.place('hero.split', {
          eyebrow: 'Wills, trusts and estates',
          heading: 'Your wishes, set\u00a0down clearly',
          lead: '',
          image: sampleImage('family-photographs'),
          routes: [
            { label: 'I want to plan ahead', text: 'Wills, lasting powers of attorney and trusts', link: collectionLink('services') },
            { label: 'Someone has died', text: 'What needs doing first, and what can wait', link: pageLink('after-a-death') }
          ],
          primaryLabel: ACTION,
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: null
        }, { variant: { stance: 'statement', layout: 'plaque-end' } });
        const figures = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '1', unit: 'person', label: 'looks after your matter from start to finish', context: '', link: collectionLink('people'), linkLabel: 'Meet the practice' },
              { value: '2', unit: 'meetings', label: 'for most wills: one to listen, one to sign', context: '', link: pageLink('fees'), linkLabel: 'Will fees and meetings' },
              { value: '3', unit: 'ways', label: 'to help executors, from guidance to the whole estate', context: '', link: pageLink('executors'), linkLabel: 'Help for executors' }
            ],
            note: ''
          },
          { variant: { tone: 'muted', layout: 'three-columns' } }
        );
        const doors = b.place(
          'content.pages',
          {
            eyebrow: 'Before we meet',
            heading: 'Two things worth reading first',
            lead: '',
            items: [
              { pageLink: pageLink('documents'), title: 'What to bring', description: 'The papers that help for a will, a power of attorney or an estate, and what to do if you cannot find them.', image: sampleImage('valley-oak'), group: '' },
              { pageLink: pageLink('executors'), title: 'How much help an executor needs', description: 'Guidance by the hour, the grant alone, or the whole estate: what each covers and who it suits.', image: sampleImage('coastal-path'), group: '' }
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
            step('Your draft', 'We send the will in plain language with a letter explaining each part. Take as long as you need.', 'A few weeks later'),
            step('Signing', 'We meet again to sign it properly, with witnesses, and keep the original safe for you.', 'The second meeting')
          ],
          actionLabel: 'What to bring',
          actionLink: pageLink('documents')
        }, muted);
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
            heading: 'You will know the cost before we begin',
            body: [
              'Wills and lasting powers of attorney are at fixed fees. For an estate, we agree a fixed fee for the work once we know its shape, and set out in writing what it includes and what it does not.'
            ],
            points: [{ text: 'The fee in writing before any work starts' }, { text: 'What is included, and what is not, set out plainly' }, { text: 'No charge for a first call' }],
            image: sampleImage('records-room'),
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
        // Who will help is the first answer after the two routes in the hero; then what to read before a meeting.
        return [hero, figures, people, doors, services, will, fees, begin];
      }),

      kitPage({ key: 'after-a-death', title: 'When someone has died', route: '/after-a-death/', description: 'What to do in the first days after a death, what can wait, and how {siteName} helps families settle an estate.' }, (b) => [
        b.place('intro.page', { eyebrow: 'When someone has died', heading: 'There is no need to do everything at once', lead: 'This page sets out the few things that matter in the first days, and what can wait until you are ready. Call us whenever you would like to talk it through.' }, opening),
        b.place(
          'content.steps',
          {
            eyebrow: 'The first days',
            heading: 'What needs doing first',
            lead: '',
            steps: [
              step('Register the death', 'With the register office, usually within a few days. The doctor or hospital will explain how.'),
              step('Look for a will', 'At home, with the family’s papers, or with the practice that wrote it. It may say who the executors are and any funeral wishes.'),
              step('Arrange the funeral', 'With a funeral director. The cost can usually be paid from the estate once the bank is told.'),
              step('Keep things safe', 'Lock the home, keep post and papers together, and tell close family. Nothing else is urgent.')
            ],
            actionLabel: '',
            actionLink: null
          },
          { variant: { tone: 'muted', numbering: 'plain' } }
        ),
        b.place('content.text', {
          eyebrow: 'What can wait',
          heading: 'The rest can wait a few weeks',
          body: [
            'Selling the house, closing accounts, dealing with tax and dividing what is left all take months, and none of it needs to begin straight away.',
            'If you have been named as an executor, you do not have to do the work yourself. You can ask us to do some of it, or all of it, whenever you are ready.'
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
          { variant: { tone: 'muted', layout: 'split' } }
        ),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Questions families ask',
          lead: 'If yours is not here, call us. We are glad to answer it.',
          items: [
            { question: 'What if there is no will?', answer: 'The law decides who inherits and who can deal with the estate. We will explain who that is in your family and what they need to do.' },
            { question: 'Can we use the money for the funeral?', answer: 'Usually, yes. Most banks will pay a funeral director’s bill from the person’s account before the grant.' },
            { question: 'Do we need a solicitor at all?', answer: 'Not always. A small, simple estate can often be settled by the family. We will say so if we think you can manage without us.' }
          ]
        }),
        b.place('cta.banner', { ...consult('Talk to someone', 'Call or write when you are ready. The first conversation carries no charge, and nothing is decided in it.'), primaryLabel: `Call ${PHONE}`, primaryLink: tel, secondaryLabel: 'Write to us', secondaryLink: pageLink('contact') }, closing)
      ]),

      kitPage({ key: 'executors', title: 'Executor services', route: '/executors/', description: 'Help for executors from {siteName}: guidance, the grant alone, or the whole administration of the estate.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Executor services', heading: 'If you have been named as an executor', lead: 'Being an executor means settling someone’s affairs as their will asks. You can do it yourself, with our help, or ask us to do it for you.' }, opening),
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
            image: sampleImage('records-room'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { tone: 'muted', layout: 'media-end' } }
        ),
        b.place('features.grid', {
          eyebrow: 'How we can help',
          heading: 'Three ways to work with us',
          lead: 'Guidance is charged by the hour. We agree a fixed fee for the grant or for full administration, in writing, once we understand the estate.',
          advisedByLabel: 'Led by',
          items: [
            { title: 'Guidance', description: 'You do the work; we meet when you need us and answer your questions as they come.', advisers: 'Hannah Lowe', advisersLink: personLink('hannah-lowe'), linkLabel: '', link: null },
            { title: 'The grant only', description: 'We value the estate, prepare any tax account and apply for the grant. You do the rest.', advisers: 'Hannah Lowe', advisersLink: personLink('hannah-lowe'), linkLabel: '', link: null },
            { title: 'Full administration', description: 'We do everything from the first letters to the final accounts, and keep you told at every stage.', advisers: 'Catherine Ashby and Hannah Lowe', linkLabel: 'See the fees', link: pageLink('fees') }
          ]
        }, { variant: { layout: 'default' } }),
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
        b.place('intro.page', { eyebrow: 'Documents to gather', heading: 'What to bring, and what can follow later', lead: 'You do not need everything before we meet. These lists show what helps most, so nothing is forgotten.' }, opening),
        b.place(
          'content.steps',
          {
            eyebrow: 'Planning ahead',
            heading: 'For a will or lasting power of attorney',
            lead: '',
            steps: [
              step('Who is involved', 'Full names and addresses of the people you want to include, and of your executors and attorneys.'),
              step('What you own', 'A rough list: your home, savings, pensions, investments, policies and anything of particular value.'),
              step('What you owe', 'A mortgage or loans, roughly how much and with whom.'),
              step('Any existing will', 'Or trust documents, so we can see what is already in place.')
            ],
            actionLabel: '',
            actionLink: null
          },
          { variant: { tone: 'muted', numbering: 'plain' } }
        ),
        b.place('content.steps', {
          eyebrow: 'After a death',
          heading: 'What an executor will need',
          lead: 'Gather what you can find. We can write to banks and others for the rest.',
          steps: [
            step('The death certificate', 'Several certified copies; we will tell you how many.'),
            step('The will', 'The original, if you have it, or where it is kept.'),
            step('Statements and policies', 'Recent letters from banks, pensions, insurers and investments.'),
            step('Property and debts', 'The deeds or mortgage details, and any bills or loans in the person’s name.')
          ],
          actionLabel: '',
          actionLink: null
        }, { variant: { numbering: 'plain' } }),
        // The checklists sit in a linen section, which gives them the page's edges and the linen ending.
        b.place('layout.section', {}, {
          variant: { tone: 'muted' },
          slots: {
            content: [
              b.place('block.download', {
                heading: 'Checklists to print',
                headingLevel: 'h2',
                files: [
                  clientDocument('Planning-ahead checklist', 'What to bring to your first meeting about a will or lasting power of attorney.'),
                  clientDocument('Executor’s checklist', 'The documents to look for after a death, and who to tell.')
                ]
              })
            ]
          },
          name: 'Checklists'
        })
      ]),

      kitPage({ key: 'fees', title: 'Fixed fees', route: '/fees/', description: 'The fixed fees of {siteName} for wills, lasting powers of attorney and estate administration, with what each includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Fees', heading: 'Fixed fees, agreed before we begin', lead: 'For a will or a power of attorney, you pay us. For an estate, our fee is paid from the estate, not by the executors themselves. Either way you will know the cost, and what it does not include, in writing before any work starts.' }, opening),
        b.place(
          'pricing.plans',
          {
            eyebrow: 'Planning ahead',
            heading: 'Wills and lasting powers of attorney',
            lead: '',
            plans: [
              { name: 'A will', pricePrefix: '', price: '[amount]', period: '', priceNote: 'A fixed fee', description: 'A will for one person, drafted, explained and signed with us.', badge: '', features: ['Two meetings: one to listen, one to sign', 'A plain-language letter explaining it', 'The original kept safely'], actionLabel: '', actionLink: null },
              { name: 'Wills for a couple', pricePrefix: '', price: '[amount]', period: '', priceNote: 'A fixed fee for both', description: 'Matching wills for two people, each with their own wishes.', badge: '', features: ['Two meetings together', 'Both originals kept safely'], actionLabel: '', actionLink: null },
              { name: 'Lasting power of attorney', pricePrefix: '', price: '[amount]', period: 'each', priceNote: 'Plus the registration fee', description: 'Choosing who can decide for you, if one day you cannot.', badge: '', features: ['Property and finance, or health and welfare', 'Registration handled for you'], actionLabel: '', actionLink: null }
            ],
            noteLabel: 'Not included',
            note: 'The fee to register a lasting power of attorney, [amount] each, is paid to [the registering office], not to us. [Tax treatment of these fees.]'
          },
          muted
        ),
        b.place('pricing.compare', {
          eyebrow: 'Estate administration',
          heading: 'Helping executors: what each level includes',
          lead: 'The fee for an estate is fixed once we understand it, and confirmed in writing. Guidance is charged by the hour, only for the time you ask for.',
          planOne: { name: 'Guidance', price: '[amount]', period: 'an hour', actionLabel: '', actionLink: null },
          planTwo: { name: 'The grant only', price: '[amount]', period: 'fixed', actionLabel: '', actionLink: null },
          planThree: { name: 'Full administration', price: 'From [amount]', period: 'fixed', actionLabel: '', actionLink: null },
          planFour: { name: '', price: '', period: '', actionLabel: '', actionLink: null },
          highlightLabel: '',
          features: [
            { feature: 'Meetings to answer your questions', detail: '', one: 'included', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'excluded', fourNote: '' },
            { feature: 'Valuing the estate', detail: 'Writing to banks, pensions and others', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'excluded', fourNote: '' },
            { feature: 'Applying for the grant', detail: 'With any tax account the estate needs', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'excluded', fourNote: '' },
            { feature: 'Collecting money and paying debts', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'included', threeNote: '', four: 'excluded', fourNote: '' },
            { feature: 'Selling or transferring the home', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'text', threeNote: 'Quoted separately', four: 'excluded', fourNote: '' },
            { feature: 'Final accounts and distribution', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'included', threeNote: '', four: 'excluded', fourNote: '' }
          ],
          includedLabel: 'Included',
          excludedLabel: 'Not included',
          note: '[VAT]: our fees at every level are shown before [VAT], which is added at [rate].\nPaid to others from the estate, at cost, with no [VAT] from us: the probate application fee, [amount]; copies of the grant, [amount] each; searches, usually [amount]; and a surveyor’s valuation of a home, if one is needed, usually [amount] plus any [VAT] the surveyor charges. Valuing the estate, where a level includes it, is our work gathering values from banks and others. Each charge is listed in your engagement letter.\nHow long it takes: a grant usually takes [number] weeks; a full administration, [number] months.'
        }, { variant: { highlight: 'none' } }),
        b.place(
          'data.table',
          {
            eyebrow: 'A worked example',
            heading: 'What an estate might pay for the grant',
            lead: 'An estate with a home and a few bank accounts, no inheritance tax to pay, and executors who want to finish the rest themselves.',
            caption: 'The grant only, for this estate',
            table: table(
              [{ label: 'Charge' }, { label: 'Paid to' }, { label: 'Amount', align: 'end' }],
              [
                ['Our fixed fee, before [VAT]', 'Us', '[amount]'],
                ['[VAT] on our fee, at [rate]', 'Us, passed on to [the tax authority]', '[amount]'],
                ['Probate application fee', 'The court', '[amount]'],
                ['Copies of the grant, [number] at [amount] each', 'The court', '[amount]'],
                ['A surveyor’s valuation of the home', 'The surveyor, at cost, with any [VAT] they charge', '[amount]'],
                { group: 'In all' },
                ['Paid from the estate', '', '[amount]']
              ]
            ),
            levelColumn: '',
            totals: true,
            note: 'The total is every line above, added together and paid from the estate; nothing is paid by the executors themselves. Court fees are paid as they fall due and listed in your engagement letter.'
          },
          { variant: { tone: 'muted', narrow: 'rows', measure: 'reading' } }
        ),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: 'If yours is not here, call us. We are glad to answer it.',
          items: [
            { question: 'What if we stop dealing with an estate part way?', answer: 'Guidance stops whenever you like: you pay only for the hours you have used. If you stop a fixed-fee job part way, the estate pays for the work done up to then, at [hourly rate] and never more than the fixed fee, plus any court fees already paid, and we hand over every paper.' },
            { question: 'What if I change my mind about a will or power of attorney?', answer: 'You can stop at any time before signing. Example: nothing is charged before the first draft, and [amount] after it.' },
            { question: 'What if the estate turns out to be more complicated?', answer: 'We will tell you before doing any work outside the agreed fee, explain why, and agree a new fee in writing first.' },
            { question: 'Is the first conversation really free?', answer: 'Yes. A first call to understand what you need, and to tell you the fee, carries no charge.' }
          ]
        }),
        b.place('cta.banner', consult('Ask for a fixed quote', 'Tell us what you need. We confirm the fee in writing within [number] working days, and nothing is charged until you agree it.'), closing)
      ]),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) =>
      disclosures(b, {
        notice: { label: 'What we are regulated for', text: 'Example: our regulator covers [services]. It does not cover [other services]. The protection you have for each is [protection].' },
        documents: [
          clientDocument('Client care letter', 'Who is responsible for your matter, what we will do, what it costs and how to raise a concern.'),
          clientDocument('Guide to our fixed fees', 'What each fixed fee includes, and the charges paid to others that are not ours.'),
          clientDocument('Privacy notice', 'What we keep about you and your family, why we keep it and for how long.')
        ]
      })
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Book a consultation with {siteName}, or call to talk through what you need.' }, (b) => {
        return [
          b.place('intro.page', { eyebrow: 'Contact', heading: 'Book a consultation', lead: 'Call, write or use the form, whenever you are ready. We will reply within one working day.' }, opening),
          b.place('contact.details', { eyebrow: '', heading: 'Ways to reach us', lead: '', items: contactItems({ phone: PHONE, email: EMAIL, office: OFFICE, hours: 'Monday to Friday, 9am to 5pm; home visits by arrangement' }), actionLabel: '', actionLink: null }),
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Tell us how we can help',
            lead: 'A sentence or two is plenty. We will call to arrange a time. Sending this form does not make you a client, and we cannot advise you until we have agreed terms in writing. Please do not include confidential details about an estate or a family member here.',
            endpoint: '',
            accessKey: '',
            fields: [
              adviserQuestion(['Catherine Ashby', 'Benedict Oyelaran', 'Hannah Lowe']),
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              { label: 'What is it about?', name: 'topic', type: 'select', required: false, placeholder: '', options: ['A will', 'A lasting power of attorney', 'A trust', 'Someone has died', 'Something else'] },
              { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '' }
            ],
            submitLabel: 'Send',
            nextSteps: 'We reply within one working day to arrange a consultation, at our office, by telephone or at your home.',
            privacyNotice: PRIVACY_LINE
          }, { ...muted, anchor: 'enquiry', name: 'Enquiry form' })
        ];
      })
    ],
    collections: [
      {
        key: 'services',
        settings: servicesSettings('What {siteName} does: wills, lasting powers of attorney, trusts and estate administration.'),
        entryLayout: 'tenure-service-entry',
        archiveLayout: 'tenure-service-index',
        inMenu: true,
        entries: [
          {
            title: 'Wills',
            slug: 'wills',
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'A will written in plain language, so the people you leave know exactly what you wanted.',
            values: {
              suitedTo: 'Anyone with people or things they care about',
              advisedBy: 'Catherine Ashby',
              facts: [row('Usually takes', 'Two meetings over a few weeks'), row('You receive', 'Your will and a letter explaining it'), row('Fee', 'Fixed, agreed first')]
            },
            body: [
              'A will says who receives what, who looks after it, and who would care for children if needed. Without one, the law decides.',
              '## What we talk about',
              'Your family, what you own, and what you want to happen. Second marriages, a business or property abroad all need care, and we will take it.',
              '## Keeping it current',
              'A will should be looked at after a marriage, a divorce, a birth or a death. We will remind you.'
            ].join('\n\n')
          },
          {
            title: 'Lasting powers of attorney',
            slug: 'lasting-powers-of-attorney',
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'Choosing who would make decisions for you if one day you could not, while you can still choose.',
            values: {
              suitedTo: 'Adults of any age, best done early',
              advisedBy: 'Hannah Lowe and Catherine Ashby',
              facts: [row('Two kinds', 'Property and finance; health and welfare'), row('Registration', 'Handled for you'), row('Fee', 'Fixed, for each one')]
            },
            body: [
              'A lasting power of attorney lets people you trust deal with your money, or decisions about your care, if you lose the ability to yourself.',
              'It can only be made while you are able to make it, which is why we suggest doing it alongside a will.'
            ].join('\n\n')
          },
          {
            title: 'Trusts',
            slug: 'trusts',
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Setting money or property aside for someone, with rules about how and when they receive it.',
            values: {
              suitedTo: 'Families providing for children, grandchildren or someone vulnerable',
              advisedBy: 'Benedict Oyelaran',
              facts: [row('Covers', 'Setting up, running and closing trusts'), row('Works with', 'Your accountant and financial adviser'), row('Fee', 'Fixed for setting up; agreed for running')]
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
              facts: [row('Usually takes', 'Six months to a year'), row('Levels', 'Guidance, the grant only, or everything'), row('Fee', 'Fixed once we understand the estate')]
            },
            body: [
              'Settling an estate means finding out what there is, obtaining the grant, paying debts and tax, and passing on what is left.',
              'We can guide executors who want to do it themselves, obtain the grant for them, or do all of it, keeping the family told at every stage.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'people',
        settings: peopleSettings('The people of {siteName}.'),
        entryLayout: 'tenure-person-entry',
        archiveLayout: 'tenure-people-directory',
        inMenu: true,
        entries: [
          person({ name: 'Catherine Ashby', principal: true, slug: 'catherine-ashby', date: '2026-08-03', role: 'Founding principal', focus: 'Wills for families with more than one household, and complex estates', motto: 'A good will is one your family never has to argue about.', areas: 'Wills, Estate administration', email: 'catherine@ashbyestates.example', photo: 'p-catherine-ashby', bio: ['Catherine founded the practice to give people time: time to think about their wishes, and time for families after a death.', 'She writes wills for families where a second marriage, a business or property abroad needs careful thought.'] }),
          person({ name: 'Benedict Oyelaran', principal: true, slug: 'benedict-oyelaran', date: '2026-08-02', role: 'Principal, trusts', focus: 'Trusts for children, grandchildren and vulnerable relatives', motto: 'Every trust should be easy to explain to the person it is for.', areas: 'Trusts, Wills', email: 'benedict@ashbyestates.example', photo: 'p-benedict-oyelaran', bio: ['Benedict sets up and looks after trusts, working closely with clients’ accountants and financial advisers.', 'He is often a trustee himself, alongside family members, for trusts the practice has written.'] }),
          person({ name: 'Hannah Lowe', principal: true, slug: 'hannah-lowe', date: '2026-08-01', role: 'Principal, estate administration', focus: 'Helping executors settle estates, at whatever level of help they need', motto: 'Nobody has to know how to do this before they start.', areas: 'Estate administration, Lasting powers of attorney', email: 'hannah@ashbyestates.example', photo: 'p-hannah-lowe', bio: ['Hannah works with executors from the first weeks after a death to the final accounts.', 'She writes to the family at each stage to say what has happened, what comes next, and what does not need to worry them yet.'] })
        ]
      }
    ]
  },
  {
    header: (b) =>
      header(b, {
        links: [
          { label: 'Services', link: collectionLink('services') },
          { label: 'When someone has died', link: pageLink('after-a-death') },
          { label: 'Executor services', link: pageLink('executors'), sub: true },
          { label: 'Documents to gather', link: pageLink('documents'), sub: true },
          { label: 'Fixed fees', link: pageLink('fees') },
          { label: 'People', link: collectionLink('people') }
        ],
        ctaLabel: ACTION,
        phone: PHONE,
        email: EMAIL,
        info: `${OFFICE}. Monday to Friday, 9am to 5pm`
      }),
    footer: (b) =>
      footer(b, {
        tagline: 'Wills, lasting powers of attorney, trusts and estate administration, with the fee agreed before we begin.',
        disclosure: `${EXAMPLE_NOTICE} The information on this site is general information, not legal advice.`,
        columns: [
          ['Planning ahead', [{ label: 'Services', link: collectionLink('services') }, { label: 'Documents to gather', link: pageLink('documents') }, { label: 'Fixed fees', link: pageLink('fees') }]],
          ['After a death', [{ label: 'When someone has died', link: pageLink('after-a-death') }, { label: 'Executor services', link: pageLink('executors') }, { label: 'People', link: collectionLink('people') }, { label: 'Contact', link: pageLink('contact') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
