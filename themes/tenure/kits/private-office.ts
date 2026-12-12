/**
 * The Private office kit: Calder Private Office, a small fictional wealth manager for families whose affairs have
 * grown complicated: a business sold, property and pensions in several places, trusts, and a next generation to
 * think about. Fewer services than the planner, each with more depth; set in the Graphite style.
 *
 * Route plan
 *   /                          Home                         static page (key `home`): plaque, figures, the
 *                                                           families the office is for, the people, the year,
 *                                                           the philosophy, insights, an introduction
 *   /philosophy/               Philosophy                   static page: what we believe, four convictions, a way in
 *   /who-we-serve/             Who we are right for         static page: the families we work with, the minimums
 *                                                           (owner placeholders), when we are not the right fit
 *   /investments/              Investment approach          static page: approach, mandates by level of risk, risk
 *                                                           notice, questions
 *   /reporting/                Reporting and reviews        static page: the cycle, what you receive and how often
 *   /services/                 Services index               collection `services` (structured), archive layout
 *   /services/<slug>/          Service (3 entries)          collection `services`, entry layout
 *   /people/                   People directory             collection `people` (structured), archive layout
 *   /people/<slug>/            Profile (4 entries)          collection `people`, entry layout
 *   /fees/                     How we are paid              static page: the fee schedule, worked examples, questions
 *   /insights/                 Insights index               collection `insights` (editorial), archive layout
 *   /insights/<slug>/          Insight (3 entries)          collection `insights`, entry layout
 *   /disclosures/              Disclosures                  static page, footer only: registration, complaints,
 *                                                           the investment notice, documents
 *   /contact/                  Contact                      static page: the ledger, the form, its notice
 *
 * Linked from: the header (Philosophy, with Who we are right for and Insights under it; Services; Investment approach,
 * with Reporting and reviews under it; People; How we are paid; the action "Request an introduction"; the owner adds
 * a client login with its address), the footer (grouped, plus Insights and Disclosures), Home (the people list is
 * connected to its collection).
 *
 * Honest content: the figures describe how the office works (meetings, reports), never results; no assets under
 * management, client counts, returns, awards, testimonials or provider names. Minimums, fees and every regulated fact
 * are bracketed placeholders for the owner.
 */
import type { SiteKit } from '@catalogue/content';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { table } from '../defaults';
import { clientDocument, disclosures } from '../layouts/index';
import { personId, personLink, EXAMPLE_NOTICE,
  connect,
  contactItems,
  footer,
  header,
  insightsSettings,
  peopleSettings,
  PEOPLE_GRID_FIELDS,
  row,
  servicesSettings,
  NO_LINK,
  personDetails,
  underFirm,
  adviserQuestion,
  PRIVACY_LINE
} from './shared';

const PHONE = '+44 20 7946 0412';
const EMAIL = 'office@calderprivate.example';
const OFFICE = '3 Wharf Lane, Port Elstow';
const ACTION = 'Request an introduction';
const muted = { variant: { tone: 'muted' } };
const tel = { type: 'tel', target: PHONE.replace(/[^\d+]/g, '') };
/** The ledger beside each closing banner (its own default is the flagship's). */
const CONTACTS = [
  { label: 'Telephone', value: PHONE, link: tel },
  { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
  { label: 'Office hours', value: 'Monday to Friday, 8.30am to 6pm', link: { type: 'none', target: '' } }
];

/** A person at the office, as a People entry. */
/** Where each person's own work is explained, beside the button on their profile. */
const WORK: Record<string, [string, LinkValue]> = {
  'fiona-calder': ['Who we are right for', pageLink('who-we-serve')],
  'hugo-ferreira': ['Our investment approach', pageLink('investments')],
  'ines-moreau': ['What we do for families', collectionLink('services')],
  'david-chen': ['Reporting and reviews', pageLink('reporting')],
};

/** A person at the firm, as a People entry. */
function person(o: { name: string; slug: string; date: string; principal: boolean; role: string; focus: string; motto: string; areas: string; email: string; photo: string; bio: string[] ; registered?: boolean }) {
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
      principal: o.principal,
      focus: o.focus,
      motto: o.motto,
      areas: o.areas,
      details: personDetails({ email: o.email, phone: PHONE, first }),
      invite: `Request an introduction to ${first}`,
      inviteLink: { ...pageLink('contact'), anchor: 'enquiry' },
      workLabel: WORK[o.slug]?.[0] ?? '',
      workLink: WORK[o.slug]?.[1] ?? NO_LINK,
      qualifications: '[Professional qualifications]',
      registration: o.registered === false ? underFirm(first) : `${o.name} is registered with [regulator]. Individual reference [number].`,
      registerLink: NO_LINK
    },
    body: o.bio.join('\n\n')
  };
}

/** The families the office works with, each with the principal they usually start with: on Home and Who we are right for. */
const FAMILIES = [
  { title: 'After the sale of a business', description: 'A lifetime’s work turned into money in a single day, and the decisions that follow it.', advisers: 'Fiona Calder', advisersLink: personLink('fiona-calder'), linkLabel: '', link: null },
  { title: 'Wealth across generations', description: 'Parents who want to help children and grandchildren without taking away their own security.', advisers: 'Inès Moreau', advisersLink: personLink('ines-moreau'), linkLabel: '', link: null },
  { title: 'Professionals near retirement', description: 'Several pensions, a portfolio and property to be turned into an income that lasts.', advisers: 'Hugo Ferreira', advisersLink: personLink('hugo-ferreira'), linkLabel: '', link: null },
  { title: 'Trustees', description: 'Family trusts that need their investments looked after and their decisions recorded.', advisers: 'Inès Moreau', advisersLink: personLink('ines-moreau'), linkLabel: '', link: null }
];

/** The office's ending on most pages: an introduction, never a sale. */
const introduction = (heading: string, lead: string) => ({ eyebrow: '', heading, lead, primaryLabel: ACTION, primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: CONTACTS });

export const PRIVATE_OFFICE_KIT: SiteKit = siteKit(
  {
    id: 'private-office',
    name: 'Private office',
    description:
      'A small wealth manager, private office or family office looking after a few households. Leads with who the office is for (after a business sale, wealth across generations, trustees) and its principals, then the reporting year; with a philosophy page, minimums, an investment approach with mandates and a risk notice, quarterly reporting, a banded fee schedule, people profiles, an insights blog and an introduction form.',
    siteTypes: ['business'],
    tags: ['wealth manager', 'wealth management', 'private office', 'family office', 'investment manager', 'portfolio management', 'trustees', 'private client', 'blog'],
    variation: 'graphite',
    siteDescription: '{siteName} is a private office looking after the investments, planning and family affairs of a small number of households.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: a private office for families whose affairs have grown more than one person can keep track of.' }, (b) => {
        const hero = b.place('hero.split', {
          eyebrow: 'A private office',
          heading: 'For families whose affairs have outgrown a single adviser',
          lead: 'Investments, planning and the paperwork in between, with one principal who knows the whole picture.',
          image: sampleImage('inlet-house'),
          primaryLabel: ACTION,
          primaryLink: pageLink('contact'),
          secondaryLabel: 'Our philosophy',
          secondaryLink: pageLink('philosophy')
        }, { variant: { stance: 'column' }, overrides: { container: { base: { 'var:copyShare': 5 } } } });
        const figures = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '1', unit: 'principal', label: 'who knows your family’s affairs end to end', context: '', link: collectionLink('people'), linkLabel: 'Meet the office' },
              { value: '4', unit: 'reports', label: 'a year, plus two review meetings', context: '', link: pageLink('reporting'), linkLabel: 'Reporting and reviews' },
              { value: '0', unit: 'commission', label: 'we agree our fee with you in writing', context: '', link: pageLink('fees'), linkLabel: 'How we are paid' }
            ],
            note: ''
          },
          { variant: { tone: 'muted', layout: 'three-columns' } }
        );
        const philosophy = b.place(
          'content.media',
          {
            eyebrow: 'Philosophy',
            heading: 'We keep the office small on purpose',
            body: [
              'Every household we look after has a principal who knows its affairs end to end: the portfolio, the pensions, the trusts and the people involved.',
              'Before a new family joins, we make sure its principal has the time to do the work properly.'
            ],
            points: [{ text: 'One principal, and a colleague who knows your affairs as well' }, { text: 'Decisions explained in writing before they are made' }, { text: 'A fee you can see, never a commission' }],
            image: sampleImage('reading-corner'),
            actionLabel: '',
            linkLabel: 'Read our philosophy',
            link: pageLink('philosophy')
          },
          { variant: { layout: 'media-end', tone: 'muted' } }
        );
        // Who the office is for, before anything about what it does: a family recognises itself, and the principal it
        // would start with.
        const families = b.place('features.grid', {
          eyebrow: 'Who we look after',
          heading: 'Families at a turning point',
          lead: 'We work best with families after one large change. Each starts with the principal who knows that change best.',
          advisedByLabel: 'Usually with',
          items: FAMILIES
        });
        const people = connect(
          b,
          b.place('team.grid', { eyebrow: 'The office', heading: 'Four people, and you will meet them all', rosterLabel: '', lead: 'Your principal leads; the others know your affairs well enough to help when they are away.' }, muted),
          'people',
          'people',
          PEOPLE_GRID_FIELDS
        );
        const cycle = b.place(
          'content.cycle',
          {
            eyebrow: 'The year',
            heading: 'How a year with us runs',
            lead: 'The same rhythm every year, so you always know what is coming and when.',
            stages: [
              { title: 'Review', timing: 'Each spring', description: 'A full meeting on the portfolio, the plan and anything that has changed in the family.' },
              { title: 'Report', timing: 'Every quarter', description: 'A written valuation and a letter explaining what we did and why.' },
              { title: 'Check in', timing: 'Each autumn', description: 'A shorter meeting to look ahead to the tax year end and any gifts or withdrawals.' },
              { title: 'Prepare', timing: 'Before the tax year ends', description: 'Allowances used, papers gathered for your accountant, the year’s summary sent.' }
            ],
            returnLabel: 'Then the year begins again',
            actionLabel: 'Reporting and reviews',
            actionLink: pageLink('reporting')
          }
        );
        const insights = b.place(
          'blog.posts',
          { eyebrow: 'Insights', heading: 'Notes from the office', lead: '', collection: '@collection:insights', count: 3, showExcerpt: true, showReadMore: false },
          { variant: { layout: 'text' } }
        );
        const begin = b.place(
          'cta.banner',
          {
            eyebrow: 'An introduction',
            heading: 'Start with a conversation',
            lead: 'Most families come to us through someone they trust. Call the office, or ask for an introduction and a principal will call you. The first meeting carries no charge, and we will tell you plainly whether we are the right office for you.',
            primaryLabel: ACTION,
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: null,
            contacts: CONTACTS
          },
          { variant: { tone: 'inverse' } }
        );
        // The office's own order: who it is for, the people who would look after them, the year they would have, then why
        // it works this way. The services are in the menu; the families are what the office is built around.
        return [hero, figures, families, people, cycle, philosophy, insights, begin];
      }),

      kitPage({ key: 'philosophy', title: 'Philosophy', route: '/philosophy/', description: 'What {siteName} believes about looking after a family’s money: patience, plain words and a fee you can see.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Philosophy', heading: 'Looking after money is mostly looking after people', lead: 'The decisions that matter most are rarely about markets. They are about what the money is for, who it is for, and how much worry it is worth.' }),
        b.place(
          'content.text',
          {
            eyebrow: 'What we believe',
            heading: 'Wealth brings questions as well as choices',
            body: [
              'A sale, an inheritance or a long career leaves a family with more to decide, not less: how much to spend, how much to give, what to tell the children, and who to trust with the detail.',
              'We think those questions deserve one person who knows the whole picture, time to think them through, and answers written down so the family can come back to them.'
            ]
          },
          muted
        ),
        b.place('features.grid', {
          eyebrow: 'Four convictions',
          heading: 'How that shapes the way we work',
          lead: '',
          advisedByLabel: '',
          items: [
            { title: 'Patience', description: 'We change portfolios rarely and deliberately. Most of the value we add is in the mistakes we help families avoid.', advisers: '', linkLabel: '', link: null },
            { title: 'Plain words', description: 'Every report and every recommendation is written to be read by you, not by another professional.', advisers: '', linkLabel: '', link: null },
            { title: 'Proportion', description: 'We look after a limited number of families, so each one has the time it needs from the person responsible.', advisers: '', linkLabel: '', link: null },
            { title: 'A fee you can see', description: 'We are paid by you alone, on a schedule you agree before we begin. Nothing we recommend changes what we earn.', advisers: '', linkLabel: 'How we are paid', link: pageLink('fees') }
          ]
        }),
        b.place('cta.banner', introduction('If this sounds like the office you want', 'An introductory meeting carries no charge, and we will say honestly whether we are the right fit.'), muted)
      ]),

      kitPage({ key: 'who-we-serve', title: 'Who we are right for', route: '/who-we-serve/', description: 'The families {siteName} works with, the minimums for ongoing service, and when another firm would suit you better.' }, (b) => {
        const minimums = b.place('block.facts', {
          heading: 'Before we begin',
          items: [
            { label: 'Investable assets', value: '[minimum]', link: null },
            { label: 'Ongoing fee', value: 'From [amount] a year', link: null },
            { label: 'Introductory meeting', value: 'No charge', link: null },
            { label: 'New families each year', value: '[number]', link: null }
          ]
        });
        const fit = b.place('block.disclosure', {
          label: 'If we are not the right office',
          text: 'We will say so in the first meeting, and suggest where to go instead. A smaller portfolio is often better served by an independent planner on a fixed fee.',
          linkLabel: '',
          link: null
        });
        return [
          b.place('intro.page', { eyebrow: 'Who we are right for', heading: 'A small number of families, looked after closely', lead: 'We are not the right office for everyone. Here is who we work with best, and what we ask before we take on a new family.' }),
          b.place('features.grid', {
            eyebrow: '',
            heading: 'The families we work with',
            lead: '',
            advisedByLabel: 'Usually with',
            items: FAMILIES
          }, muted),
          // On paper, the facts and the note ruled on it like every other ledger in the theme, with no boxes.
          b.place('layout.split', {}, { slots: { primary: [minimums], secondary: [fit] }, name: 'Minimums' }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'What families ask before an introduction',
            lead: 'If yours is not here, call the office and a principal will answer it.',
            items: [
              { question: 'Is the minimum fixed?', answer: '[Say whether you make exceptions, for example for the children of families you already look after.]' },
              { question: 'Do you only manage investments?', answer: 'No. Most families use us for planning and their family affairs as well. You may begin with one and add the others later.' },
              { question: 'Who will we deal with day to day?', answer: 'Your principal, by name, with one colleague who knows your affairs as well as they do.' }
            ]
          }),
          b.place('cta.banner', introduction('Request an introduction', 'Tell us a little about your family and we will arrange a first meeting with a principal.'), muted)
        ];
      }),

      kitPage({ key: 'investments', title: 'Investment approach', route: '/investments/', description: 'How {siteName} invests: a few mandates, chosen by what the money is for and the risk you can live with.' }, (b) => {
        return [
          b.place('intro.page', { eyebrow: 'Investment approach', heading: 'A portfolio built for what the money is for', lead: 'We manage each family’s portfolio ourselves, within a mandate agreed in writing: what it is for, how much it may move, and what we may and may not do.' }),
          b.place(
            'content.media',
            {
              eyebrow: 'Our approach',
              heading: 'Few holdings, held for a long time',
              body: [
                'We invest in a considered number of funds and securities across the world, chosen for their cost and their part in the whole, and we trade rarely.',
                'Every change we make is explained in the next quarterly letter, with the reason for it.'
              ],
              points: [{ text: 'Held in your name with [custodian], never with us' }, { text: 'A written mandate you can change at any review' }, { text: 'Costs shown as amounts, not only percentages' }],
              image: sampleImage('private-office'),
              actionLabel: '',
              linkLabel: ''
            },
            { variant: { layout: 'media-end', tone: 'muted' } }
          ),
          b.place('data.table', {
            eyebrow: 'Mandates',
            heading: 'Four mandates, one way of thinking',
            lead: 'Each is the same set of building blocks in different proportions. Your principal will help you choose, and you can hold more than one.',
            caption: 'Our mandates, by what they are for and how much they can move',
            levelColumn: 'Risk',
            levelWords: 'Lower, Medium, Higher',
            table: table(
              [{ label: 'Mandate' }, { label: 'What it is for' }, { label: 'Mostly held in' }, { label: 'Risk' }],
              [
                ['Reserve', 'Money needed in the next few years', 'Cash and high-quality bonds', 'Lower'],
                ['Income', 'A steady income in retirement', 'Bonds and dividend-paying shares', 'Lower'],
                ['Balanced', 'Long-term wealth with room for ups and downs', 'Shares and bonds in balance', 'Medium'],
                ['Generations', 'Money that may not be needed in your lifetime', 'Shares, worldwide', 'Higher']
              ]
            ),
            note: 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns. [Replace with the wording your regulator requires.]'
          }, { variant: { narrow: 'rows' } }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'About investing with us',
            lead: 'If yours is not here, call the office and a principal will answer it.',
            items: [
              { question: 'Where is our money held?', answer: 'With [custodian], in your name. We manage the portfolio under your mandate; we never hold your money ourselves.' },
              { question: 'What if markets fall sharply?', answer: 'They will, from time to time. Your principal will write to you to explain what has happened and whether anything should change, and you can call at any time.' },
              { question: 'Can we exclude certain investments?', answer: 'Yes. Your mandate can set out anything you would rather not own, and we will hold to it.' }
            ]
          }),
          b.place('cta.banner', introduction('Talk it through with a principal', 'We will explain the mandates, the costs and the risks in plain words before anything is agreed.'), muted)
        ];
      }),

      kitPage({ key: 'reporting', title: 'Reporting and reviews', route: '/reporting/', description: 'What {siteName} sends you and when: quarterly reports and two review meetings a year.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Reporting and reviews', heading: 'You will always know where things stand', lead: 'A written report every quarter, two meetings a year, and [your holdings online whenever you want to see them, if you offer a client login].' }),
        b.place(
          'content.cycle',
          {
            eyebrow: 'The cycle',
            heading: 'Plan, manage, report, review',
            lead: 'We agree how to invest your money before we place it. Once your portfolio is in place, we manage it year-round, and plan, report and review on this schedule.',
            stages: [
              { title: 'Plan', timing: 'Each spring', description: 'We revisit what the money is for, the mandate and what you will need from it in the year ahead.' },
              { title: 'Manage', timing: 'All year, within the mandate', description: 'We manage the portfolio within the mandate, and confirm every change to you in writing.' },
              { title: 'Report', timing: 'Every quarter', description: 'A valuation, the costs as amounts, and a letter from your principal explaining the quarter.' },
              { title: 'Review', timing: 'Twice a year', description: 'We meet, look at the plan against the life it is for, and change what needs changing.' }
            ],
            returnLabel: 'Then we plan the year ahead again',
            actionLabel: '',
            actionLink: null
          },
          muted
        ),
        b.place('data.table', {
          eyebrow: 'What you receive',
          heading: 'Reports, meetings and records',
          lead: '',
          caption: 'What we send and how often',
          levelColumn: '',
          table: table(
            [{ label: 'What' }, { label: 'How often' }, { label: 'In what form' }],
            [
              ['Valuation and letter', 'Every quarter', 'Printed or by secure message'],
              ['Review meeting', 'Twice a year, and whenever life changes', 'At our office, at home or by video'],
              ['Tax-year summary', 'Every year, for your accountant', 'Secure message'],
              ['Costs and charges, as amounts', 'Every year', 'With the spring review'],
              ['Your holdings', '[At any time, if you offer a client login]', '[The client login]']
            ]
          ),
          note: ''
        }, { variant: { narrow: 'rows' } }),
        b.place('cta.banner', { ...introduction('See a sample report', 'Ask at your introductory meeting and we will walk you through one, with the names taken out.') }, muted)
      ]),

      kitPage({ key: 'fees', title: 'How we are paid', route: '/fees/', description: 'How {siteName} is paid: by you alone, on a schedule agreed in writing before we begin.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Fees', heading: 'How we are paid', lead: 'By you, and by no one else. We agree the fee in writing before we begin, and show it as an amount in every report.' }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'What each stage costs',
          lead: '',
          plans: [
            { name: 'Introductory meetings', pricePrefix: '', price: 'No charge', period: '', priceNote: '', description: 'Two meetings to understand your family’s affairs and decide whether we should work together.', badge: '', features: ['At our office or at your home', 'No obligation'], actionLabel: '', actionLink: null },
            { name: 'Setting up', pricePrefix: '', price: '[amount]', period: 'once', priceNote: 'A fixed fee, agreed before we start', description: 'Gathering your affairs together, the written plan and the mandate, and moving what needs moving.', badge: '', features: ['Your written plan', 'Your investment mandate', 'Transfers handled for you'], actionLabel: '', actionLink: null },
            { name: 'Ongoing service', pricePrefix: '', price: '[percentage] to [percentage]', period: 'a year', priceNote: 'Of the portfolio we manage, in bands: the larger the portfolio, the lower the rate on each further part. At least [amount] a year.', description: 'Management, planning, reports and reviews, with your principal when you need them.', badge: '', features: ['Quarterly reports', 'Two review meetings', '[Client login, if you offer one]'], actionLabel: '', actionLink: null }
          ],
          noteLabel: 'Not included in our fee',
          note: 'Fund, custody and dealing costs are paid to those providers, not to us, and shown as amounts in every report. [Say whether VAT is added to your fees.]'
        }),
        b.place(
          'data.table',
          {
            eyebrow: 'A worked example',
            heading: 'What that means as an amount',
            lead: 'One family’s portfolio, with each rate applied to the part of it that falls in its band. [Replace the rates and amounts with your own schedule.]',
            caption: 'The fee on a portfolio of [portfolio value]',
            table: table(
              [{ label: 'Part of the portfolio' }, { label: 'How it is worked out' }, { label: 'Fee', align: 'end' }],
              [
                ['The first [amount]', '[percentage] of this part', '[amount]'],
                ['The next [amount]', '[percentage] of this part', '[amount]'],
                ['The remaining [amount]', '[percentage] of this part', '[amount]'],
                { group: 'In all' },
                ['The three parts together', 'Added up, before the minimum', '[amount]'],
                ['Each year', 'The larger of that and our [amount] minimum: [percentage] of the portfolio overall', '[amount]'],
                ['The first year', 'Each year’s fee, plus [amount] for setting up', '[amount]']
              ]
            ),
            levelColumn: '',
            totals: true,
            note: 'Until the three parts add up to more than the minimum, the fee is the minimum. Above it, each rate applies only to the part of the portfolio in its band, so as the portfolio grows the fee as an amount rises while the overall rate falls.'
          },
          { variant: { tone: 'muted', narrow: 'rows', measure: 'reading' } }
        ),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: 'If yours is not here, call the office and a principal will answer it.',
          items: [
            { question: 'What if we leave?', answer: 'You can end the arrangement with [notice period]. The fee stops at that date. Your investments are held in your name, and we will help move them.' },
            { question: 'Do you take commission?', answer: 'No. We are paid only by you, so nothing we recommend changes what we earn.' },
            { question: 'Can the fee be taken from the portfolio?', answer: 'Yes, if you prefer, or invoiced to you. We will show you the cost either way.' }
          ]
        }),
        b.place('cta.banner', introduction('Ask for a proposal', 'After the introductory meetings we set out in writing what we would do and what it would cost, within [number] working days. Nothing is charged until you agree it.'), muted)
      ]),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) =>
      disclosures(b, {
        notice: { label: 'Investment risk', text: 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns. [Replace with the wording your regulator requires.]' },
        documents: [
          clientDocument('Investment management agreement', 'The mandate we manage your portfolio under, what we charge and how either of us can end it.'),
          clientDocument('Costs and charges', 'Every fee and charge, ours and others’, with the minimum fee worked through.'),
          clientDocument('Privacy notice', 'What we keep about your family, why we keep it and for how long.')
        ]
      })
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request an introduction to {siteName}.' }, (b) => {
        return [
          b.place('intro.page', { eyebrow: 'Contact', heading: 'Request an introduction', lead: 'Call, write or use the form. A principal will reply within one working day to arrange a first meeting.' }),
          b.place('contact.details', { eyebrow: '', heading: 'The office', lead: '', items: contactItems({ phone: PHONE, email: EMAIL, office: OFFICE, hours: 'Monday to Friday, 8.30am to 6pm' }), actionLabel: '', actionLink: null }),
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Tell us a little about your family',
            lead: 'A few lines is plenty. If someone referred you, you are welcome to say who. Sending this form does not make you a client, and we cannot give advice until we have agreed terms with you. Please do not include account numbers or other confidential details.',
            endpoint: '',
            accessKey: '',
            fields: [
              adviserQuestion(['Fiona Calder', 'Hugo Ferreira', 'Inès Moreau', 'David Chen']),
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              { label: 'What would you like to talk about?', name: 'topic', type: 'select', required: false, placeholder: '', options: ['Investments', 'Planning for the family', 'After a business sale', 'A family trust', 'Something else'] },
              { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '' }
            ],
            submitLabel: 'Send',
            nextSteps: 'A principal replies within one working day to arrange an introductory meeting, at our office or at your home.',
            privacyNotice: PRIVACY_LINE
          }, { ...muted, anchor: 'enquiry', name: 'Enquiry form' })
        ];
      })
    ],
    collections: [
      {
        key: 'services',
        settings: servicesSettings('What {siteName} does: wealth planning, investment management, and family and succession.'),
        entryLayout: 'tenure-service-entry',
        archiveLayout: 'tenure-service-index',
        inMenu: true,
        entries: [
          {
            title: 'Wealth planning',
            slug: 'wealth-planning',
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'The whole picture in one place: what you have, what it is for, and what you can afford to spend and give.',
            values: {
              suitedTo: 'Families with affairs in several places',
              advisedBy: 'Fiona Calder and Hugo Ferreira',
              facts: [row('Begins with', 'Two introductory meetings'), row('You receive', 'A written plan, renewed each spring'), row('Fee', 'Part of the ongoing service')]
            },
            body: [
              'Most families who come to us have pensions, investments, property and perhaps a business, each looked after by someone different. Nobody holds the whole picture.',
              '## What we look at',
              'Everything together: what you own, what it costs, what you will need, and what you want to happen to it. We work alongside your accountant and solicitor.',
              '## What you receive',
              'A written plan in plain words, with the reasoning behind each recommendation, reviewed every spring.'
            ].join('\n\n')
          },
          {
            title: 'Investment management',
            slug: 'investment-management',
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'Your portfolio managed by us within a written mandate, held in your name, reported on every quarter.',
            values: {
              suitedTo: 'For portfolios above the office’s minimum',
              advisedBy: 'Hugo Ferreira',
              facts: [row('Held with', '[custodian], in your name'), row('Reports', 'Every quarter'), row('Fee', 'A yearly percentage, shown as an amount')]
            },
            body: [
              'We manage the portfolio ourselves, within a mandate agreed in writing: what the money is for, how much it may move, and anything you would rather not own.',
              'Every change is explained in the next quarterly letter. The value of investments can fall as well as rise.',
              'The mandates we offer, with the level of risk each takes, are set out in [our investment approach](/investments/), and what you receive each quarter and each year in [reporting and reviews](/reporting/).'
            ].join('\n\n')
          },
          {
            title: 'Family and succession',
            slug: 'family-and-succession',
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Helping the next generation, gifts and trusts, and making sure what you leave goes where you mean it to.',
            values: {
              suitedTo: 'Parents and grandparents',
              advisedBy: 'Inès Moreau',
              facts: [row('Covers', 'Gifts, trusts, family meetings, wills alongside your solicitor'), row('Works with', 'Your solicitor and accountant'), row('Fee', 'Part of the ongoing service')]
            },
            body: [
              'Passing wealth on well is as much about conversations as documents. We help families decide what to give, when, and how to explain it.',
              '## Meeting the next generation',
              'With your agreement, we will meet your children too, so that when the time comes they know who we are and how things are arranged.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'people',
        settings: peopleSettings('The principals and colleagues of {siteName}.'),
        entryLayout: 'tenure-person-entry',
        archiveLayout: 'tenure-people-directory',
        inMenu: true,
        entries: [
          person({ name: 'Fiona Calder', slug: 'fiona-calder', date: '2026-08-04', principal: true, role: 'Founding principal', focus: 'Families after the sale of a business, and the whole picture', motto: 'The money should serve the family, not the other way round.', areas: 'Wealth planning, Business sale', email: 'fiona@calderprivate.example', photo: 'p-fiona-calder', bio: ['Fiona founded the office to give a small number of families the attention she felt they rarely got elsewhere.', 'She leads the work with families who have sold a business, and chairs every spring review she is responsible for.'] }),
          person({ name: 'Hugo Ferreira', slug: 'hugo-ferreira', date: '2026-08-03', principal: true, role: 'Principal, investments', focus: 'Manages each family’s investments and writes the quarterly letters', motto: 'Most of investing is deciding what not to do.', areas: 'Investments, Retirement income', email: 'hugo@calderprivate.example', photo: 'p-hugo-ferreira', bio: ['Hugo is responsible for the office’s investment approach and manages the portfolios within each family’s mandate.', 'He writes the quarterly letters, and believes a decision you cannot explain in a paragraph is one you should not make.'] }),
          person({ name: 'Inès Moreau', slug: 'ines-moreau', date: '2026-08-02', principal: true, role: 'Principal, family and succession', focus: 'Gifts, trusts and the next generation', motto: 'The best gift is one the whole family understands.', areas: 'Family and succession, Trusts', email: 'ines@calderprivate.example', photo: 'p-ines-moreau', bio: ['Inès works with parents and grandparents on what to pass on and when, and with trustees on looking after family trusts.', 'She often meets the children of the families she advises, so the next generation knows the office before they need it.'] }),
          person({ name: 'David Chen', slug: 'david-chen', registered: false, date: '2026-08-01', principal: false, role: 'Investment analyst', focus: 'Research, reporting and the detail behind every report', motto: '', areas: 'Investments, Trusts', email: 'david@calderprivate.example', photo: 'p-david-chen', bio: ['David researches the funds and securities the office holds and prepares the quarterly reports, checking every figure before it reaches a family.'] })
        ]
      },
      {
        key: 'insights',
        settings: insightsSettings('Notes from {siteName}. General information, not personal advice.', { investing: 'Investing', family: 'Family', reporting: 'Reporting' }),
        entryLayout: 'tenure-insight-entry',
        archiveLayout: 'tenure-insights-index',
        inMenu: true,
        entries: [
          {
            title: 'What a discretionary mandate means, in plain words',
            slug: 'what-a-mandate-means',
            terms: { categories: ['investing'] },
            publishedAt: '2026-11-12',
            draft: false,
            authors: [{ credit: 'Hugo Ferreira' }],
            excerpt: 'You agree the rules; we make the day-to-day decisions within them, and tell you what we did and why.',
            body: [
              'A discretionary mandate is a written agreement about how your portfolio will be run. You set the purpose and the limits; we make the decisions inside them without asking each time.',
              '## What the mandate says',
              'What the money is for, how much it may rise and fall, what it may hold, and anything you would rather it did not.',
              '## What you can change',
              'Anything, at any review. A mandate should change when your life does.'
            ].join('\n\n')
          },
          {
            title: 'How to read your quarterly report',
            slug: 'reading-your-report',
            terms: { categories: ['reporting'] },
            publishedAt: '2026-10-15',
            draft: false,
            authors: [{ credit: 'David Chen' }],
            excerpt: 'Three pages worth reading closely, and why the costs page matters more than the performance page.',
            body: [
              'A good report should take ten minutes to read. These are the pages we would read first.',
              '## The letter',
              'What happened, what we did, and why, in a page.',
              '## The costs',
              'Every charge, as an amount. It is the one number you can control.',
              '## The holdings',
              'What you own and how much of each. Ask about anything you do not recognise.'
            ].join('\n\n')
          },
          {
            title: 'Talking to your children about the family’s money',
            slug: 'talking-to-your-children',
            terms: { categories: ['family'] },
            publishedAt: '2026-09-24',
            draft: false,
            authors: [{ credit: 'Inès Moreau' }],
            excerpt: 'When to start, what to say, and why a meeting with your adviser present can make it easier.',
            body: [
              'Many parents put this conversation off. Yet children who understand how things are arranged usually make better decisions when it matters.',
              '## Start with values, not numbers',
              'What the money is for, and what you hope it will and will not do for them, matters more than how much there is.'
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
          { label: 'Philosophy', link: pageLink('philosophy') },
          { label: 'Who we are right for', link: pageLink('who-we-serve'), sub: true },
          { label: 'Insights', link: collectionLink('insights'), sub: true },
          { label: 'Services', link: collectionLink('services') },
          { label: 'Investment approach', link: pageLink('investments') },
          { label: 'Reporting and reviews', link: pageLink('reporting'), sub: true },
          { label: 'People', link: collectionLink('people') },
          { label: 'How we are paid', link: pageLink('fees') }
        ],
        ctaLabel: ACTION,
        phone: PHONE,
        email: EMAIL,
        info: `${OFFICE}. Monday to Friday, 8.30am to 6pm`,
        surface: 'inverse'
      }),
    footer: (b) =>
      footer(b, {
        tagline: 'A private office for families whose affairs have outgrown a single adviser.',
        disclosure: `${EXAMPLE_NOTICE} The value of investments can fall as well as rise, and you may get back less than you invest. The information on this site is general information, not personal advice.`,
        columns: [
          ['The office', [{ label: 'Philosophy', link: pageLink('philosophy') }, { label: 'Who we are right for', link: pageLink('who-we-serve') }, { label: 'People', link: collectionLink('people') }, { label: 'Contact', link: pageLink('contact') }]],
          ['Our work', [{ label: 'Services', link: collectionLink('services') }, { label: 'Investment approach', link: pageLink('investments') }, { label: 'Reporting and reviews', link: pageLink('reporting') }, { label: 'How we are paid', link: pageLink('fees') }, { label: 'Insights', link: collectionLink('insights') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
