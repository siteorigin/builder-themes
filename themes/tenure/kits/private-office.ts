/**
 * The Private office kit: Calder Private Office, a small fictional wealth manager for families whose affairs have
 * grown complicated: a business sold, property and pensions in several places, trusts, and a next generation to
 * think about. Fewer services than the planner, each with more depth; set in the Graphite style.
 *
 * Route plan
 *   /                          Home                         static page (key `home`): plaque, the families
 *                                                           the office is for, the people, the philosophy, the
 *                                                           year, figures, insights, an introduction
 *   /philosophy/               Philosophy                   static page: what we believe, four convictions, a way in
 *   /who-we-serve/             Who we are right for         static page: a family after a sale, the principals,
 *                                                           discretion, example minimums and alternatives
 *   /investments/              Investment approach          static page: approach, mandates by level of risk, risk
 *                                                           notice, questions
 *   /sample-letter/            A quarterly letter           static page: an example, the record and the papers sent with it
 *   /reporting/                Reporting and reviews        static page: the cycle, what you receive and how often
 *   /services/                 Services index               collection `services` (structured), archive layout
 *   /services/<slug>/          Service (3 entries)          collection `services`, entry layout
 *   /people/                   People directory             collection `people` (structured), archive layout
 *   /people/<slug>/            Profile (4 entries)          collection `people`, entry layout
 *   /fees/                     How we are paid              static page: the fee schedule, worked examples, questions
 *   /insights/                 Insights index               collection `insights` (editorial), archive layout
 *   /insights/<slug>/          Insight (3 entries)          collection `insights`, entry layout
 *   /search/                   Search                       static page, from the header
 *   /privacy/                  Privacy notice               static page, from the form and footer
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
import { tok } from '@catalogue/dsl';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { table } from '../defaults';
import { clientDocument } from '../layouts/index';
import { linkedEntry, personId, personLink, EXAMPLE_NOTICE,
  connect,
  contactItems,
  footer,
  header,
  insightsSettings,
  LETTER_FIELDS,
  peopleSettings,
  PEOPLE_GRID_FIELDS,
  row,
  servicesSettings,
  NO_LINK,
  personDetails,
  underFirm,
  adviserQuestion,
  DEMO_PROFILE,
  registrationBlock,
  privacyPage,
  searchPage,
  PRIVACY_LINE
} from './shared';

const PHONE = '+44 20 7946 0412';
const EMAIL = 'office@calderprivate.example';
const OFFICE = '3 Wharf Lane, Port Elstow';
const ACTION = 'Request an introduction';
const muted = { variant: { tone: 'muted' } };
/** How this practice opens its inner pages, and the signed letter most pages close on. */
const opening = { variant: { tone: 'inverse' } };
/** The bright leaves of a dark site: what there is to read is on the light sheet. */
const sheet = { variant: { tone: 'sheet' } };
const closing = { variant: { tone: 'sheet', layout: 'letter' } };
/** Few questions, and their answers in view: nobody here is asked to press anything to be told. */
const answered = { variant: { layout: 'open' } };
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
  'ines-moreau': ['How we think about family wealth', pageLink('philosophy')],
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

/** The families the office works with, each with the principal they usually start with. */
const FAMILIES = [
  { title: 'After the sale of a business', description: 'A lifetime’s work turned into money in a single day, and the decisions that follow it.', advisers: 'Fiona Calder', portrait: sampleImage('p-fiona-calder'), advisersLink: personLink('fiona-calder'), linkLabel: '', link: null },
  { title: 'Wealth across generations', description: 'Parents who want to help children and grandchildren without taking away their own security.', advisers: 'Inès Moreau', portrait: sampleImage('p-ines-moreau'), advisersLink: personLink('ines-moreau'), linkLabel: '', link: null },
  { title: 'Professionals near retirement', description: 'Several pensions, a portfolio and property to be turned into an income that lasts.', advisers: 'Hugo Ferreira', portrait: sampleImage('p-hugo-ferreira'), advisersLink: personLink('hugo-ferreira'), linkLabel: '', link: null },
  { title: 'Trustees', description: 'Family trusts that need their investments looked after and their decisions recorded.', advisers: 'Inès Moreau', portrait: sampleImage('p-ines-moreau'), advisersLink: personLink('ines-moreau'), linkLabel: '', link: null }
];

/** Who signs the office's letters: the principal whose page it closes. */
const SIGNED = { name: 'Fiona Calder', role: 'Founding principal', portrait: 'p-fiona-calder' };
const HUGO = { name: 'Hugo Ferreira', role: 'Principal, investments', portrait: 'p-hugo-ferreira' };
const INES = { name: 'Inès Moreau', role: 'Principal, family and succession', portrait: 'p-ines-moreau' };

/** The office's ending on most pages: an introduction, never a sale. */
const introduction = (heading: string, lead: string, by = SIGNED) => ({ eyebrow: '', heading, lead, primaryLabel: ACTION, primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: CONTACTS, portrait: sampleImage(by.portrait), signName: by.name, signRole: by.role });

/** What one family has to keep track of, in the order the home page says it. */
const HELD = ['The company.', 'Two pensions.', 'The house.', 'A trust your father set up.', 'Shares nobody has looked at since 1998.', 'School fees for three.', 'The flat in Lisbon.'];
/** The same list on a service's page, with the things that service looks after marked. */
const looksAfter = (...marked: string[]) => HELD.map((text) => ({ text, bright: marked.some((words) => text.startsWith(words)) }));

export const PRIVATE_OFFICE_KIT: SiteKit = siteKit(
  {
    id: 'private-office',
    name: 'Private office',
    description:
      'For a small wealth manager, private office or family office. Opens in type on what one family has to keep track of, then who the office is for and its four people. With a philosophy page, investment mandates, an example of a quarterly letter, a fee drawn in steps, articles as letters and an introduction form.',
    siteTypes: ['business'],
    tags: ['wealth manager', 'wealth management', 'private office', 'family office', 'investment manager', 'portfolio management', 'quarterly letter', 'trustees', 'private client', 'blog'],
    variation: 'graphite',
    sampleSiteName: 'Calder Private Office',
    siteDescription: '{siteName} is a private office looking after the investments, planning and family affairs of a small number of households.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: a private office for families whose affairs have grown more than one person can keep track of.' }, (b) => {
        // What one family has to keep track of, then the office that would: gold on black, and nothing else.
        const hero = b.place('hero.holdings', {
          eyebrow: '',
          items: ['The company.', 'Two pensions.', 'A trust your father set up.', 'The flat in Lisbon.'].map((text) => ({ text })),
          heading: 'One office for all of it.',
          lead: 'Private wealth management, with one principal for your investments, pensions and family plans.',
          primaryLabel: ACTION,
          primaryLink: pageLink('contact'),
          secondaryLabel: 'Our philosophy',
          secondaryLink: pageLink('philosophy')
        });
        const figures = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '1', unit: 'principal', label: 'who knows your family’s affairs end to end', context: '', link: collectionLink('people'), linkLabel: 'Meet the office' },
              { value: '4', unit: 'reports', label: 'a year, plus two review meetings', context: '', link: pageLink('reporting'), linkLabel: 'Reporting and reviews' },
              { value: '0', unit: 'commission', label: 'our only income is the fee you agree', context: '', link: pageLink('fees'), linkLabel: 'How we are paid' }
            ],
            note: ''
          },
          { variant: { tone: 'muted', layout: 'three-columns' } }
        );
        const philosophy = b.place(
          'content.media',
          {
            eyebrow: 'Philosophy',
            heading: 'Who knows your affairs when your principal is away?',
            body: [
              'Every household we look after has a principal who knows its affairs end to end: the portfolio, the pensions, the trusts and the people involved.',
              'Before a new family joins, we make sure its principal has the time to do the work properly.'
            ],
            points: [{ text: 'One principal, and a colleague who knows your affairs as well' }, { text: 'The reasons for every decision, in your next quarterly letter' }, { text: 'A fee you can see, never a commission' }],
            image: sampleImage('reading-corner'),
            actionLabel: '',
            linkLabel: 'Read our philosophy',
            link: pageLink('philosophy')
          },
          { variant: { layout: 'plaque-end' } }
        );
        // Who the office is for, before anything about what it does: a family recognises itself, and the principal it
        // would start with.
        const families = b.place('features.grid', {
          eyebrow: 'Who we look after',
          heading: 'Families at a turning point',
          lead: 'We work best with families after one large change. Each starts with the principal who knows that change best.',
          advisedByLabel: 'Usually with',
          items: FAMILIES
          // On a phone the opening is short, so the families follow it on the same first screen.
        }, { variant: { layout: 'ledger' }, overrides: { root: { phone: { paddingBlockStart: tok('space.xl') } } } });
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
            lead: 'Two meetings give the year its shape. Between them, a letter arrives every quarter.',
            stages: [
              { title: 'Review', timing: 'Each spring', description: 'A full meeting on the portfolio, the plan and anything that has changed in the family.' },
              { title: 'Report', timing: 'Every quarter', description: 'A written valuation and a letter explaining what we did and why.' },
              { title: 'Check in', timing: 'Each autumn', description: 'A shorter meeting to look ahead to the tax year end and any gifts or withdrawals.' },
              { title: 'Prepare', timing: 'Before the tax year ends', description: 'We gather papers for your accountant and send a summary of the year.' }
            ],
            returnLabel: 'Then the year begins again',
            actionLabel: 'Reporting and reviews',
            actionLink: pageLink('reporting')
          }
        );
        const insights = b.place(
          'blog.posts',
          { eyebrow: 'Insights', heading: 'Notes from the office', lead: '', collection: '@collection:insights', count: 3, showExcerpt: true, showReadMore: false, archiveLabel: 'All notes from the office', archiveLink: collectionLink('insights') },
          { variant: { layout: 'text' } }
        );
        const begin = b.place(
          'cta.banner',
          {
            eyebrow: 'An introduction',
            heading: 'Start with a conversation',
            lead: 'Most families come to us through someone they trust. Call the office, or ask for an introduction and a principal will reply. The introductory meetings carry no charge, and if another office would serve you better we will name it.',
            primaryLabel: ACTION,
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: null,
            contacts: CONTACTS,
            portrait: sampleImage(SIGNED.portrait),
            signName: SIGNED.name,
            signRole: SIGNED.role
          },
          closing
        );
        // The office's own order: who it is for, the people who would look after them, why it stays small, then the year
        // they would have and the facts behind it. The services are in the menu.
        return [hero, families, people, philosophy, cycle, figures, insights, begin];
      }),

      kitPage({ key: 'philosophy', title: 'Philosophy', route: '/philosophy/', description: 'What {siteName} believes about looking after a family’s money: patience, letters you can follow and a fee you can see.' }, (b) => [
        // What the office believes, shown being done: a professional's phrase struck out and put as the family would say it.
        b.place('hero.amended', { struck: 'Intergenerational wealth transfer', heading: 'Giving money to the children.', lead: 'A recommendation ought to make sense to everyone concerned. Including the children.' }, { variant: { tone: 'sheet' } }),
        b.place('intro.page', { eyebrow: '', heading: 'The shares a parent chose', headingLevel: 'h2', lead: 'Sometimes a family would like to keep them for precisely that reason. It can go in the investment mandate.', image: sampleImage('parents-shares'), showBreadcrumbs: false }, { variant: { tone: 'inverse', layout: 'band' }, name: 'Shares worth keeping', overrides: { media: { base: { objectPosition: '100% 50%' } } } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Patience, and a fee you can see',
          body: [
            'We change portfolios rarely and deliberately. Most of the value we add is in the mistakes we help families avoid.',
            { type: 'p', spans: [{ text: 'We are paid by you alone, on a schedule you have agreed, so nothing we recommend changes what we earn. ' }, { text: 'How we are paid', link: pageLink('fees') }] },
            'And we look after a limited number of families, so each one has the time it needs from the person responsible.'
          ]
        }, { name: 'Patience and fees' }),
        b.place('cta.banner', introduction('If this sounds like the office you want', 'The introductory meetings carry no charge, and we will say honestly whether we are the right fit.'), closing)
      ]),

      kitPage({ key: 'who-we-serve', title: 'Who we are right for', route: '/who-we-serve/', description: 'How {siteName} helps a family weigh spending, gifts and investments after a business sale, what the office costs and when another adviser may suit you better.' }, (b) => {
        const title = b.place('intro.page', { eyebrow: '', heading: 'A family has sold its business.', lead: '' }, {
          overrides: {
            root: { base: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.lg') } },
            heading: { base: { textStyle: tok('text.display'), maxWidth: '17em' } }
          }
        });
        const question = (id: string, words: string) => b.link(`question-${id}`, { type: 'anchor', target: id }, words, 'link');
        const scenario = b.place('layout.section', {}, {
          name: 'After the sale',
          variant: { spacing: 'none' },
          slots: { content: [
            b.el('questions', 'p', { name: 'Decisions after the sale', styles: {
              textStyle: tok('text.h2'), maxWidth: '27em', customCss: 'font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2); line-height: 1.32'
            } }, [
              b.text('how-much', 'span', 'How much can they '),
              question('spend', 'spend each year?'),
              b.text('what', 'span', ' What can they '),
              question('give', 'give their children?'),
              b.text('how', 'span', ' And how should they '),
              question('invest', 'invest the money'),
              b.text('later', 'span', ' they will need later?')
            ]),
            b.text('purpose', 'p', 'Each decision changes the others. This is the kind of work we do.', { styles: { textStyle: tok('text.lead') } }),
            b.image('family', sampleImage('family-photographs'), { name: 'Family photographs', styles: {
              base: { width: 'fill', aspectRatio: '3/1', objectFit: 'cover', objectPosition: '25% 25%', marginBlockStart: tok('space.md') },
              phone: { aspectRatio: '5/3', objectPosition: '12% 42%', marginBlockStart: '0px' }
            } })
          ] }
        });

        const decision = (id: string, heading: string, text: string, principal: typeof SIGNED, slug: string) =>
          b.el(id, 'div', { name: heading, anchor: id, styles: { layout: 'stack', gap: tok('space.md') } }, [
            b.image(`${id}-portrait`, sampleImage(principal.portrait), { name: principal.name, styles: {
              base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '50% 20%' },
              phone: { aspectRatio: '5/4', objectPosition: '50% 16%' }
            } }),
            b.text(`${id}-title`, 'h2', heading, { styles: { textStyle: tok('text.h3') } }),
            b.text(`${id}-text`, 'p', text),
            b.link(`${id}-profile`, { type: 'entry', target: personId(slug) }, `Ask ${principal.name}`, 'link', {
              styles: { minHeight: '44px', customCss: 'display: inline-flex; align-items: center' }
            })
          ]);
        const spend = decision('spend', 'What they can spend',
          'The sale proceeds may have to support the parents for the rest of their lives. We start with what they spend in a year and how much they want to keep within easy reach.', SIGNED, 'fiona-calder');
        const give = decision('give', 'What they can give',
          'Suppose one of their children needs a deposit for a home. We look at what a gift today would leave the parents to live on, and when the money would help their child most.', INES, 'ines-moreau');
        const invest = decision('invest', 'What they can invest',
          'Money for next year’s bills has a different job from money the family can leave invested for years. We agree what each part is for and how much its value may rise or fall.', HUGO, 'hugo-ferreira');

        // Each question is answered by the principal who would sit across the table while it was decided.
        const decisions = b.place('layout.section', {}, {
          name: 'Three decisions',
          variant: { tone: 'sheet' },
          slots: { content: [
            b.el('decisions', 'div', { name: 'Three decisions', styles: {
              base: { layout: 'grid', columns: 1, rowGap: tok('space.2xl'), customCss: 'column-gap: var(--so-grid-gutter)' },
              tablet: { columns: 3 },
              desktop: { columns: 3 }
            } }, [spend, give, invest])
          ] }
        });

        const office = b.place('layout.split', {}, {
          name: 'Working with the office',
          slots: {
            primary: [
              b.text('discretion', 'h2', 'How we make decisions', { styles: { textStyle: tok('text.h2') } }),
              b.rich('limits', [
                'You agree the purpose of the investments and the limits we must keep to. Within those limits, we buy and sell without asking you to approve each decision.',
                'If you prefer to choose every investment yourself, an adviser who makes recommendations and waits for your approval may suit you better.'
              ])
            ],
            secondary: [
              b.text('people', 'h2', 'Who you deal with', { styles: { textStyle: tok('text.h2') } }),
              b.text('principal', 'p', 'One principal looks after your family, with a colleague who knows your affairs. We can work with your accountant and solicitor. You decide which members of your family take part and what we share with them.')
            ]
          }
        });
        const terms = b.place('layout.split', {}, {
          name: 'Before arranging a meeting',
          variant: { tone: 'muted' },
          slots: {
            primary: [
              b.text('terms', 'h2', 'Before arranging a meeting', { styles: { textStyle: tok('text.h2') } }),
              b.text('free', 'p', 'The two introductory meetings are free.', { styles: { textStyle: tok('text.lead') } })
            ],
            secondary: [
              b.rich('minimums', [
                'As an example, we usually work with families who have at least £1 million to invest. We charge £6,000 once for setting up and a minimum of £12,000 a year for ongoing service. We may make exceptions for the children of families we already advise.',
                'For help with a single decision, an independent planner who charges a fixed fee may be a better fit. We will tell you if we think so.'
              ]),
              b.link('fees', pageLink('fees'), 'How we are paid', 'text')
            ]
          }
        });
        const begin = b.place('cta.banner', {
          eyebrow: '',
          heading: 'Tell us what your family is deciding.',
          lead: 'We will arrange a first meeting with a principal.',
          primaryLabel: ACTION,
          primaryLink: pageLink('contact'),
          contacts: [CONTACTS[0]]
        }, { variant: { tone: 'inverse', layout: 'compact' }, overrides: { root: { base: { paddingBlockStart: '0px' } } } });
        return [title, scenario, decisions, office, terms, begin];
      }),

      kitPage({ key: 'investments', title: 'Investment approach', route: '/investments/', description: 'How {siteName} invests: a few mandates, chosen by what the money is for and the risk you can live with.' }, (b) => {
        return [
          b.place('intro.page', { eyebrow: '', heading: 'A portfolio built for what the money is for', lead: 'We manage each family’s portfolio ourselves, within a mandate agreed in writing: what it is for, how much it may move, and what we may and may not do.' }, opening),
          b.place(
            'content.media',
            {
              eyebrow: 'Our approach',
              heading: 'Few holdings, held for a long time',
              body: [
                'We invest in a considered number of funds and securities across the world, chosen for their cost and their part in the whole, and we trade rarely.',
                'Every change we make is explained in the next quarterly letter, with the reason for it.'
              ],
              points: [{ text: 'Held in your name by an independent custodian' }, { text: 'A written mandate you can change at any review' }, { text: 'Costs shown as amounts, not only percentages' }],
              image: sampleImage('four-mandates'),
              actionLabel: '',
              linkLabel: 'What we report, and when',
              link: pageLink('reporting')
            },
            { variant: { layout: 'plaque-end' } }
          ),
          b.place('data.table', {
            eyebrow: 'Mandates',
            heading: 'Different plans for different pots',
            lead: 'A family may have several mandates. Here are four examples, from a reserve for the next few years to a portfolio for the next generation.',
            caption: 'Our mandates, by what they are for and how much they can move',
            noteLabel: 'Investment risk',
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
            note: 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns.'
          }, { variant: { tone: 'sheet', narrow: 'brief' } }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'About investing with us',
            lead: 'If yours is not here, call the office and a principal will answer it.',
            items: [
              { question: 'Where is our money held?', answer: 'With an independent custodian, in your name. We manage the portfolio under your mandate; we never hold your money ourselves.' },
              { question: 'What if markets fall sharply?', answer: 'They will, from time to time. Your principal will write to you to explain what has happened and whether anything should change, and you can call at any time.' },
              { question: 'Can we exclude certain investments?', answer: 'Yes. Your mandate can set out anything you would rather not own, and we will hold to it.' }
            ]
          }, answered),
          b.place('cta.banner', introduction('Talk it through with a principal', 'We will explain the mandates, the costs and the risks, and answer whatever you ask.', HUGO), closing)
        ];
      }),

      kitPage({ key: 'reporting', title: 'Reporting and reviews', route: '/reporting/', description: 'What {siteName} sends you and when: quarterly reports and two review meetings a year.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'You will always know where things stand', lead: 'A written report every quarter, two meetings a year, and a principal you can ring in between.', image: sampleImage('quarterly-letter') }, { variant: { tone: 'inverse', layout: 'panorama' } }),
        b.place(
          'content.cycle',
          {
            eyebrow: 'The review year',
            heading: 'Plan, manage, report, review',
            lead: 'You agree the mandate before we invest. This is how we keep in touch from one spring to the next.',
            stages: [
              { title: 'Plan', timing: 'Each spring', description: 'We revisit what the money is for, the mandate and what you will need from it in the year ahead.' },
              { title: 'Manage', timing: 'Throughout the year', description: 'We manage the portfolio within your mandate and confirm each change in writing.', record: 'How the mandates differ', recordLink: pageLink('investments') },
              { title: 'Report', timing: 'Every quarter', description: 'We send a valuation and the costs in pounds, with a letter from Hugo explaining the quarter.', record: 'Read a quarterly letter', recordLink: pageLink('sample-letter') },
              { title: 'Review', timing: 'Twice a year', description: 'We read the plan together and agree what needs to change before we meet again.' }
            ],
            returnLabel: 'Next spring we begin with the decisions recorded at the last review.',
            actionLabel: '',
            actionLink: null
          },
          { variant: { tone: 'sheet', layout: 'journal' } }
        ),
        b.place('data.table', {
          eyebrow: 'What you receive',
          heading: 'Reports, meetings and records',
          lead: '',
          caption: '',
          levelColumn: '',
          table: table(
            [{ label: 'What' }, { label: 'How often' }, { label: 'In what form' }],
            [
              ['Valuation and letter', 'Every quarter', 'Printed or by secure message'],
              ['Review meeting', 'Twice a year, and whenever life changes', 'At our office, at home or by video'],
              ['Tax-year summary', 'Every year, for your accountant', 'Secure message'],
              ['Costs and charges, as amounts', 'Every quarter', 'In the report'],
              ['An up-to-date valuation', 'Whenever you ask', 'By telephone or secure message']
            ]
          ),
          note: ''
        }, { variant: { narrow: 'brief' } }),
        b.place('cta.banner', { ...introduction('Read a report with us', 'At your introductory meeting we can go through an example, from the covering letter to the list of charges.', HUGO), secondaryLabel: 'A quarterly letter', secondaryLink: pageLink('sample-letter') }, closing)
      ]),

      kitPage({
        key: 'sample-letter', title: 'A quarterly letter', route: '/sample-letter/',
        description: 'Read a sample quarterly letter from {siteName} and the record that travels with it. The family and the events in the letter are fictional.'
      }, (b) => [
        b.place('content.letter', {
          reference: 'A sample quarterly letter',
          date: '30 September',
          heading: 'The date of the move',
          headingLevel: 'h1',
          greeting: 'Dear Rose and Peter,',
          body: [
            'The good news in your note was that you have found a house with a garden. I remember how much you missed the apple trees when you moved to the flat.',
            'You asked me to check one date. The first payment to the builder has moved from January to November. We have brought it forward in the plan and set out both versions on the same page so you can see the difference.',
            'The money you took out for the deposit is on a separate line in the valuation. That explains the change we talked about on Friday. We made no changes to the holdings this quarter.',
            'I have left the cost of the kitchen open. We can fill it in together when the second estimate arrives.'
          ],
          closing: 'With best wishes,',
          portrait: sampleImage(HUGO.portrait),
          signName: HUGO.name,
          signRole: HUGO.role,
          linkLabel: 'Meet Hugo',
          link: personLink('hugo-ferreira'),
          printLabel: 'Print the letter',
          recordLabel: 'Our next dates',
          items: [
            { timing: 'By 10 October', title: 'The revised plan', detail: 'David will post the two versions together, with a copy for your daughter as you asked.' },
            { timing: '18 October', title: 'The second estimate', detail: 'Peter will call the office when the builder has been back to measure.' },
            { timing: '24 October', title: 'At your flat', detail: 'I will bring the report. We will check the November payment and agree the figure for the kitchen.' }
          ],
          note: 'This family and these events are fictional. The letter illustrates how we record a decision and the work still to do.'
        }, { variant: { tone: 'sheet', layout: 'beside' } }),
        b.place('content.media', {
          eyebrow: 'The quarterly papers',
          heading: 'What travels with the letter',
          body: ['The letter explains the decisions. The report lets you check the figures for yourself. We will go through both with you if you wish.'],
          points: [
            { text: 'The valuation, with money in and out on separate lines' },
            { text: 'The holdings and any changes to them' },
            { text: 'Each charge as an amount in pounds' }
          ],
          markers: 'numbers',
          image: sampleImage('quarterly-letter'),
          actionLabel: ACTION,
          actionLink: pageLink('contact'),
          linkLabel: 'How to read the report',
          link: { type: 'entry', target: 'en_readingyourreport' }
        }, { variant: { layout: 'media-end', tone: 'default' } })
      ]),

      kitPage({ key: 'fees', title: 'How we are paid', route: '/fees/', description: 'How {siteName} is paid: by you alone, on a schedule agreed at the outset.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'How we are paid', lead: 'By you, and by no one else. Your fee is settled at the outset and shown as an amount in every report.' }, { variant: { layout: 'compact' } }),
        b.place(
          'data.table',
          {
            eyebrow: '',
            heading: 'The fee on £3 million',
            lead: 'An example. The rate falls as the portfolio grows, and each rate applies only to the part in its band.',
            caption: '',
            table: table(
              [{ label: 'Part of the portfolio' }, { label: 'Rate, or how it is worked out' }, { label: 'Fee', align: 'end' }],
              [
                ['The first £1 million', '1%', '£10,000'],
                ['The next £1 million', '0.75%', '£7,500'],
                ['The remaining £1 million', '0.5%', '£5,000'],
                { group: 'In all' },
                ['Each year', 'Together the three bands cost 0.75% of the portfolio, above the £12,000 minimum.', '£22,500'],
                ['The first year', 'With £6,000 for setting up', '£28,500']
              ]
            ),
            levelColumn: '',
            totals: true,
            note: 'The annual fee is at least £12,000. For a larger portfolio, the fee in pounds rises while the percentage you pay overall falls.'
          },
          { variant: { tone: 'sheet', measure: 'steps' } }
        ),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'What each stage costs',
          lead: 'The amounts and rates on this page are examples.',
          plans: [
            { name: 'Introductory meetings', pricePrefix: '', price: 'No charge', period: '', priceNote: '', description: 'Two meetings to understand your family’s affairs and decide whether we should work together.', badge: '', features: ['At our office or at your home', 'No obligation'], actionLabel: '', actionLink: null },
            { name: 'Setting up', pricePrefix: '', price: '£6,000', period: 'once', priceNote: 'One fixed fee', description: 'Gathering your affairs together, the written plan and the mandate, and moving what needs moving.', badge: '', features: ['Your written plan', 'Your investment mandate', 'Transfers handled for you'], actionLabel: '', actionLink: null },
            { name: 'Ongoing service', pricePrefix: '', price: '1% to 0.5%', period: 'a year', priceNote: 'Of the portfolio we manage, in bands: the larger the portfolio, the lower the rate on each further part. At least £12,000 a year.', description: 'Management, planning, reports and reviews, with your principal when you need them.', badge: '', features: ['Quarterly reports', 'Two review meetings', 'A valuation whenever you ask'], actionLabel: '', actionLink: null }
          ],
          noteLabel: 'Not included in our fee',
          note: 'Fund, custody and dealing costs are paid to those providers, not to us, and shown as amounts in every report.'
        }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: 'If yours is not here, call the office and a principal will answer it.',
          items: [
            { question: 'What if we leave?', answer: 'You can end the arrangement at any time, in writing. The fee stops at the end of that month. Your investments are held in your name, and we will help move them.' },
            { question: 'Do you take commission?', answer: 'No. We are paid only by you, so nothing we recommend changes what we earn.' },
            { question: 'Can the fee be taken from the portfolio?', answer: 'Yes, if you prefer, or invoiced to you. We will show you the cost either way.' }
          ]
        }, answered),
        b.place('cta.banner', introduction('Ask for a proposal', 'After the introductory meetings we set out in writing what we would do and what it would cost, within two weeks. Nothing is charged until you agree it.'), closing)
      ]),

      searchPage('Search the office', 'Find a member of the office, an investment report or a letter.', ['Mandates', 'Reporting', 'Quarterly letter', 'Fees']),

      privacyPage({
        opening, phone: PHONE, email: EMAIL, office: OFFICE,
        question: 'One or two lines about the decision facing your family will do. If you would like to speak to a particular principal, include their name.',
        leaveOut: 'Please keep family papers, bank details and the names of other family members out of the form. We can agree how to exchange documents when we speak.'
      }),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'For the record', lead: 'Who regulates the office, the risk in what we do, and what to do if we fall short.' }, { variant: { layout: 'statement' } }),
        b.place('layout.split', {}, {
          ...sheet,
          slots: {
            primary: [registrationBlock(b)],
            secondary: [
              b.place('block.disclosure', { label: 'Investment risk', text: 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns.' }),
              b.place('block.disclosure', { label: 'If you are unhappy', text: 'Speak to your principal, or to another if you prefer. We acknowledge every complaint in writing within five working days and explain our decision. If we cannot agree, you can ask the independent complaints service for our profession to decide.' })
            ]
          },
          name: 'Registration, risk and complaints'
        }),
        b.place('layout.section', {}, { variant: { tone: 'default' }, slots: { content: [b.place('block.download', { heading: 'What we will ask you to read', headingLevel: 'h2', files: [
            clientDocument('Investment management agreement', 'The mandate we manage your portfolio under, what we charge and how either of us can end it.'),
            clientDocument('Costs and charges', 'Every fee and charge, ours and others’, with the minimum fee worked through.'),
            clientDocument('Privacy notice', 'What we keep about your family, why we keep it and for how long.')
          ] })] }, name: 'Documents' })
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request an introduction to {siteName}.' }, (b) => {
        // The office writes letters, so a visitor writes one to it: a greeting, a few lines and a name at the foot.
        return [
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Request an introduction',
            headingLevel: 'h1',
            contacts: contactItems({ phone: PHONE, email: EMAIL }).map(({ icon: _icon, ...item }) => item),
            lead: 'A principal replies within one working day. If someone referred you, you are welcome to say who.',
            endpoint: '',
            accessKey: '',
            fields: [
              { label: 'Dear', name: 'adviser', type: 'select', required: false, placeholder: 'all', options: ['Fiona', 'Hugo', 'Inès', 'David'] },
              { label: 'I am writing about', name: 'topic', type: 'select', required: false, placeholder: '', options: ['Investments', 'Planning for the family', 'After a business sale', 'A family trust', 'Something else'] },
              { label: 'In a few lines', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Please leave out account numbers and other confidential details. Sending this does not make you a client, and we cannot advise you until we have agreed terms.' },
              { label: 'Yours,', name: 'name', type: 'text', required: true, placeholder: 'Your name' },
              { label: 'Please write back to', name: 'email', type: 'email', required: true, placeholder: 'Your email address' },
              { label: 'or ring me on', name: 'phone', type: 'tel', required: false, placeholder: 'Your number' }
            ],
            submitLabel: 'Send the letter',
            nextSteps: 'A principal replies within one working day to arrange an introductory meeting, at our office or at your home.',
            privacyNotice: PRIVACY_LINE
          }, { variant: { tone: 'sheet', layout: 'letter' }, anchor: 'enquiry', name: 'Enquiry form' }),
          connect(b, b.place('team.grid', { eyebrow: '', heading: 'Who will read it', rosterLabel: '', lead: 'The office is at 3 Wharf Lane, Port Elstow, open Monday to Friday, 8.30am to 6pm.' }, { variant: { layout: 'roster' } }), 'people', 'people', PEOPLE_GRID_FIELDS)
        ];
      })
    ],
    collections: [
      {
        key: 'people',
        settings: peopleSettings('The principals and colleagues of {siteName}.'),
        entryLayout: 'tenure-person-office',
        archiveLayout: 'tenure-people-table',
        inMenu: true,
        entries: [
          person({ name: 'Fiona Calder', slug: 'fiona-calder', date: '2026-08-04', principal: true, role: 'Founding principal', focus: 'Families after the sale of a business, and the whole picture', motto: 'The money should serve the family, not the other way round.', areas: 'Wealth planning, Business sale', email: 'fiona@calderprivate.example', photo: 'p-fiona-calder', bio: ['Fiona founded the office to give a small number of families the attention she felt they rarely got elsewhere.', 'She leads the work with families who have sold a business, and chairs every spring review she is responsible for.'] }),
          person({ name: 'Hugo Ferreira', slug: 'hugo-ferreira', date: '2026-08-03', principal: true, role: 'Principal, investments', focus: 'Manages each family’s investments and writes the quarterly letters', motto: 'Most of investing is deciding what not to do.', areas: 'Investments, Retirement income', email: 'hugo@calderprivate.example', photo: 'p-hugo-ferreira', bio: ['Hugo is responsible for the office’s investment approach and manages the portfolios within each family’s mandate.', 'He writes the quarterly letters, and believes a decision you cannot explain in a paragraph is one you should not make.'] }),
          person({ name: 'Inès Moreau', slug: 'ines-moreau', date: '2026-08-02', principal: true, role: 'Principal, family and succession', focus: 'Gifts, trusts and the next generation', motto: 'The best gift is one the whole family understands.', areas: 'Family and succession, Trusts', email: 'ines@calderprivate.example', photo: 'p-ines-moreau', bio: ['Inès works with parents and grandparents on what to pass on and when, and with trustees on looking after family trusts.', 'She often meets the children of the families she advises, so the next generation knows the office before they need it.'] }),
          person({ name: 'David Chen', slug: 'david-chen', registered: false, date: '2026-08-01', principal: false, role: 'Investment analyst', focus: 'Research, reporting and the detail behind every report', motto: '', areas: 'Investments, Trusts', email: 'david@calderprivate.example', photo: 'p-david-chen', bio: ['David researches the funds and securities the office holds and prepares the quarterly reports, checking every figure before it reaches a family.'] })
        ]
      },
      {
        key: 'services',
        settings: servicesSettings('What {siteName} does: wealth planning, investment management, and family and succession.', { keeps: { type: 'string', label: 'What it looks after, for the list', multiline: true, description: 'A few things, one to a line. The list of services sets them large over its name.' } }),
        entryLayout: 'tenure-service-sheet',
        archiveLayout: 'tenure-service-braced',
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
              invitation: 'Meet Fiona, who would lead your plan',
              invitationText: 'Fiona would be your principal, with Hugo looking after the portfolio beside her.',
              adviserPortrait: sampleRef('p-fiona-calder'),
              inviteLabel: 'Write to Fiona',
              inviteLink: { type: 'email', target: 'fiona@calderprivate.example' },
              keeps: 'The company.\nThe house.\nThe flat in Lisbon.',
              holdings: looksAfter('The company', 'The house', 'The flat'),
              facts: [row('Begins with', 'Two introductory meetings'), row('You receive', 'A written plan, renewed each spring'), row('Fee', 'A fixed fee for setting up, then part of the ongoing service', pageLink('fees'))]
            },
            body: [
              'Most families who come to us have pensions, investments, property and perhaps a business, each looked after by someone different. Nobody holds the whole picture.',
              '## The company',
              'If it may be sold one day, we plan for the years on both sides of the sale: what it has to pay for, and what you would live on until then. Your accountant and solicitor are in the room.',
              '## The house, and the flat in Lisbon',
              'What each costs to keep, who uses it, and whether it may have to pay for something later. A home abroad needs an adviser there as well, and we work with them.',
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
              invitation: 'Meet Hugo, who runs the portfolios',
              invitationText: 'Hugo manages every mandate himself, and signs the letter that explains it.',
              adviserPortrait: sampleRef('p-hugo-ferreira'),
              inviteLabel: 'Write to Hugo',
              inviteLink: { type: 'email', target: 'hugo@calderprivate.example' },
              adviserLink: personLink('hugo-ferreira'),
              keeps: 'Two pensions.\nShares nobody has looked at since 1998.',
              holdings: looksAfter('Two pensions', 'Shares'),
              facts: [row('Held with', 'An independent custodian, in your name'), row('Reports', 'Every quarter'), row('Fee', 'A yearly percentage, shown as an amount', pageLink('fees'))]
            },
            body: [
              '## Two pensions',
              'We find out what each is invested in, what it costs and what it is for. Sometimes the right answer is to leave one where it is.',
              '## Shares nobody has looked at since 1998',
              'We find out what they are, and what tax a sale might bring. If a family wants to keep some because a parent chose them, that can go in the mandate.',
              '## How we manage it',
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
              invitation: 'Meet Inès, who works across generations',
              invitationText: 'Inès sits down with parents and children together, and keeps the trustees’ records.',
              adviserPortrait: sampleRef('p-ines-moreau'),
              inviteLabel: 'Write to Inès',
              inviteLink: { type: 'email', target: 'ines@calderprivate.example' },
              adviserLink: personLink('ines-moreau'),
              keeps: 'A trust your father set up.\nSchool fees for three.',
              holdings: looksAfter('A trust', 'School fees'),
              facts: [row('Covers', 'Gifts, trusts, family meetings, wills alongside your solicitor'), row('Works with', 'Your solicitor and accountant'), row('Fee', 'Part of the ongoing service', pageLink('fees'))]
            },
            body: [
              'Passing wealth on well is as much about conversations as documents. We help families decide what to give, when, and how to explain it.',
              '## A trust your father set up',
              'We read the deed with your solicitor, find out who the trustees are now and what they have to do, and keep their records.',
              '## School fees for three',
              'We work out what each year will cost, who would like to help, and how much they can give without going short themselves.',
              '## Meeting the next generation',
              'With your agreement, we will meet your children too, so that when the time comes they know who we are and how things are arranged.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'insights',
        settings: insightsSettings('Notes from {siteName}. General information, not personal advice.', { investing: 'Investing', family: 'Family', reporting: 'Reporting' }, LETTER_FIELDS),
        entryLayout: 'tenure-insight-reading',
        archiveLayout: 'tenure-insights-readings',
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
            values: {
              said: 'Do what you think best.',
              meant: 'But keep two years of spending in cash, and ask us before selling the company shares.'
            },
            body: [
              'Most people who hand over a portfolio say the first sentence. A discretionary mandate is the second one, written down.',
              'It is an agreement about how your portfolio will be run. You set the purpose and the limits; we make the decisions inside them without asking each time, and tell you what we did and why.',
              '## What to put in it',
              'What the money is for and when it will be needed. How far it may fall before you would want a conversation. Anything it must always hold, and anything you would rather it never did.',
              '## What it saves you',
              'You are not telephoned about every trade, and we are not left guessing. When we meet, we can both look at what was agreed.',
              '## When to change it',
              'At any review, and whenever your life does. A sale, a death in the family or a child’s first house is a reason to read it again.'
            ].join('\n\n')
          },
          {
            title: 'How to read your quarterly report',
            ...linkedEntry('reading-your-report'),
            terms: { categories: ['reporting'] },
            publishedAt: '2026-10-15',
            draft: false,
            authors: [{ credit: 'David Chen' }],
            excerpt: 'Three pages worth reading closely, and the question to ask before deciding whether it was a good quarter.',
            values: {
              said: 'The account ended the quarter £5,000 lower.',
              meant: 'The family took out £8,000.'
            },
            body: [
              'Read the first sentence alone and it was a poor quarter. Add the second and the investments gained £3,000, after costs. The figures are an example. What matters is asking for the second sentence.',
              'A good report should take ten minutes to read. These are the pages I would read first.',
              '## The letter',
              'What happened, what we did and why, on one page. Look for money you paid in or took out so you can distinguish it from a gain or a loss. [Read a sample letter](/sample-letter/).',
              '## The costs',
              'Every charge, as an amount and not only a percentage. Of everything in the report, it is what you can do most about.',
              '## The holdings',
              'What you own and how much of each. Ask about anything you do not recognise. There should be nothing in it that we cannot explain.'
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
            values: {
              said: 'We can help with the deposit.',
              meant: 'We would like it back when the house is sold.'
            },
            body: [
              'A parent can make a generous offer in a few words. The difficulty is in what each person believes the words mean.',
              'A child who heard a gift may already have made plans around it. A parent who meant a loan may be relying on the money in later life. Neither has been unreasonable, and nobody has said so yet.',
              '## Start with what it is for',
              'What the money is for, and what you hope it will and will not do for them, matters more than how much there is. The amount can wait.',
              '## Ask them to say it back',
              'Let each person describe the arrangement in their own words. Where the accounts differ, there is still something to settle.',
              '## Write it down',
              'A page is enough, signed by everyone it touches and kept where they can find it. If it is a loan, your solicitor should see it.',
              '## Have somebody else in the room',
              'It can be easier with a person there who is not family. We are often asked to be that person, and to say the dull parts.'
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
          { label: 'A quarterly letter', link: pageLink('sample-letter'), sub: true },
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
          ['Our work', [{ label: 'Services', link: collectionLink('services') }, { label: 'Investment approach', link: pageLink('investments') }, { label: 'Reporting and reviews', link: pageLink('reporting') }, { label: 'A quarterly letter', link: pageLink('sample-letter') }, { label: 'How we are paid', link: pageLink('fees') }, { label: 'Insights', link: collectionLink('insights') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        layout: 'letterhead',
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
