/**
 * The Planner kit (Tenure's flagship): Harrow & Lane Planning, a small fictional independent financial planning
 * firm for families, people near retirement and business owners.
 *
 * Route plan
 *   /                          Home                         static page (key `home`): plaque, figures, why
 *                                                           independent, the people, services, the cycle, insights
 *   /first-meeting/            Your first meeting           static page: the invitation and a printable list of questions
 *   /approach/                 How we work                  static page: the first meetings, the cycle, questions
 *   /services/                 Services index               collection `services` (structured), archive layout
 *   /services/<slug>/          Service (3 entries)          collection `services`, entry layout
 *   /investments/              Investment management        static page: approach, portfolio table, risk notice,
 *                                                           the review cycle, questions
 *   /people/                   Adviser directory            collection `people` (structured), archive layout
 *   /people/<slug>/            Adviser profile (6 entries)  collection `people`, entry layout
 *   /fees/                     Fees                         static page: how we are paid, worked examples
 *   /insights/                 Insights index               collection `insights` (editorial), archive layout
 *   /insights/<slug>/          Insight (3 entries)          collection `insights`, entry layout
 *   /search/                   Search                       static page, from the header
 *   /privacy/                  Privacy notice               static page, from the form and footer
 *   /disclosures/              Disclosures                  static page, footer only: registration, complaints,
 *                                                           documents
 *   /contact/                  Contact                      static page: the ledger, the form, its notice
 *
 * Linked from: the header (Services, with Investment management under it; How we work; People; Fees; Insights; the
 * action "Arrange a conversation"; the owner adds a client login with its address), the footer (grouped, plus
 * Disclosures and Privacy), Home (the people and services lists are connected to their collections, so a new entry
 * appears without editing Home).
 *
 * Honest content: the figures describe how the firm works (meetings, reviews), never results; no client counts,
 * assets, returns, awards, testimonials or provider names. Every regulated fact is a bracketed placeholder.
 */
import type { SiteKit } from '@catalogue/content';
import type { LinkValue } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { investmentTable } from '../defaults';
import { clientDocument } from '../layouts/index';
import { personId,
  personLink,
  EXAMPLE_NOTICE,
  connect,
  contactItems,
  footer,
  header,
  GUIDE_FIELDS,
  insightsSettings,
  peopleSettings,
  PEOPLE_DIRECTORY_FIELDS,
  PEOPLE_GRID_FIELDS,
  SERVICE_FIELDS,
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

const PHONE = '+44 20 7946 0321';
const EMAIL = 'hello@harrowlane.example';
const OFFICE = '14 Kestrel Row, Ambridge';
const muted = { variant: { tone: 'muted' } };
/** How this practice opens its inner pages, and the plaque every page closes on, standing on the footer. */
const opening = { variant: { layout: 'plaque' } };
/** The plaque on a photograph, as on Home, for the pages about meeting and living. */
const onPhoto = { variant: { tone: 'inverse', layout: 'photo' } };
const closing = { variant: { tone: 'inverse' } };

/** Where each person's own work is explained, beside the button on their profile. */
const WORK: Record<string, [string, LinkValue]> = {
  'eleanor-harrow': ['How retirement savings are invested', pageLink('investments')],
  'samuel-lane': ['How a plan is made', pageLink('approach')],
  'mira-desai': ['What the first meeting covers', pageLink('first-meeting')],
  'owen-price': ['How we work', pageLink('approach')],
  'grace-adeyemi': ['What each stage costs', pageLink('fees')],
  'tomasz-nowak': ['How we prepare your plan', pageLink('approach')],
};

/** A person at the firm, as a People entry. */
function person(o: { name: string; slug: string; date: string; role: string; focus: string; motto: string; areas: string; email: string; photo: string; bio: string[]; principal?: boolean ; registered?: boolean }) {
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
      invite: `Arrange a conversation with ${first}`,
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

/** The risk warning under the portfolios, for the owner to replace with their regulator's wording. */
const RISK = 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns.';

/** A service's slug, with the entry id its slug makes, so the home page can lead straight to it. */
const service = (slug: string) => ({ slug, entryId: personId(slug) });
/** A link to a service's own page: the entry is given the id its slug makes. */
const serviceLink = (slug: string) => ({ type: 'entry', target: personId(slug) });

export const PLANNER_KIT: SiteKit = siteKit(
  {
    id: 'planner',
    name: 'Financial planner',
    description:
      'For an independent financial planner or adviser. Opens on “Where do you want to get to?” over four pairs of shoes on a path, each a way in, then the planners by name. Includes a first meeting with a printable list of questions, portfolios by level of risk, fees with a worked bill, adviser profiles, articles and an enquiry form.',
    siteTypes: ['business'],
    variation: 'claret',
    tags: ['financial planner', 'financial adviser', 'financial advisor', 'retirement planning', 'pensions', 'investments', 'independent advice', 'fee schedule', 'adviser profiles', 'blog'],
    sampleSiteName: 'Harrow & Lane Planning',
    siteDescription: '{siteName} is an independent financial planning firm for families, people approaching retirement and business owners.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: independent financial planning, from a named planner who stays with you.' }, (b) => {
        // Where people are trying to get to, as four pairs of shoes about to set off: no adviser, no table.
        const hero = b.place('hero.routes', {
          eyebrow: '',
          heading: 'Where do you want to get to?',
          lead: 'Independent financial planning for families and business owners.',
          primaryLabel: 'Arrange a first conversation',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'How we work',
          secondaryLink: pageLink('approach'),
          // One life along the path, nearest first.
          image: sampleImage('shoes-path'),
          items: [
            { label: 'Helping the children', text: 'What to give, and when', link: serviceLink('families-and-protection') },
            { label: 'Selling the business', text: 'Before, during and after the sale', link: serviceLink('business-owners') },
            { label: 'Stopping work', text: 'What you can spend, and for how long', link: serviceLink('retirement-planning') },
            { label: 'Growing old at home', text: 'Later life, planned with Eleanor', link: personLink('eleanor-harrow') }
          ]
        }, { variant: { layout: 'path' }, overrides: { secondaryAction: { phone: { hidden: true } } } });
        const figures = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '1', unit: 'planner', label: 'by name, from the first meeting to every review', context: '', link: collectionLink('people'), linkLabel: 'Our planners' },
              { value: '2', unit: 'meetings', label: 'from the first conversation to your written plan', context: '', link: pageLink('approach'), linkLabel: 'How we work' },
              { value: '5', unit: 'portfolios', label: 'chosen by the risk you can live with', context: '', link: pageLink('investments'), linkLabel: 'How we invest' },
              { value: '0', unit: 'commission', label: 'you pay us, and no product does', context: '', link: pageLink('fees'), linkLabel: 'How we are paid' }
            ],
            note: ''
          },
          muted
        );
        const independent = b.place(
          'content.media',
          {
            eyebrow: 'Why independent',
            heading: 'Advice that answers to you, not to a product',
            body: [
              'We are not tied to any provider, so we can recommend whatever suits you from across the market, or recommend doing nothing at all.',
              'You will know our fee to the pound, and who else is paid what.'
            ],
            points: [{ text: 'A written plan, with the reasoning for every recommendation' }, { text: 'Fees agreed in advance, and no commission from a provider' }, { text: 'The same planner at every review' }],
            image: sampleImage('morning-street'),
            actionLabel: '',
            linkLabel: 'Read about our fees',
            link: pageLink('fees')
          },
          { variant: { layout: 'plaque-end' } }
        );
        // The people come straight after the figures: who the visitor would sit with is the first answer.
        const people = connect(
          b,
          b.place('team.grid', { eyebrow: 'Our people', heading: 'The people you will sit with', lead: 'You will meet everyone who works on your plan. Your planner leads the first meeting and every review after it.' }),
          'people',
          'people',
          PEOPLE_GRID_FIELDS
        );
        const services = connect(
          b,
          b.place('features.grid', { eyebrow: 'How we help', heading: 'Three things we do, and do thoroughly', lead: 'Most people come to us with one question and find the others follow. You will meet the planner named beside each.' }, { variant: { tone: 'muted', layout: 'ledger' } }),
          'items',
          'services',
          SERVICE_FIELDS,
          'asc'
        );
        // The second deep moment of the page: what the first meeting is, as particulars, with routes to prepare and book.
        const firstHour = b.place('cta.banner', {
          eyebrow: 'The first conversation',
          heading: 'What happens in the first hour',
          lead: 'We ask what matters to you, explain how we work and how we are paid, and say whether we can help. Nothing is decided in it.',
          primaryLabel: 'Arrange a first conversation',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'Prepare for a meeting',
          secondaryLink: pageLink('first-meeting'),
          contacts: [
            { label: 'Your time', value: 'One hour', link: NO_LINK },
            { label: 'Where we meet', value: 'At our office, or by video', link: NO_LINK },
            { label: 'What it costs', value: 'No charge', link: NO_LINK }
          ]
        }, { name: 'The first conversation', variant: { tone: 'inverse' } });
        const insights = b.place(
          'blog.posts',
          { eyebrow: 'Insights', heading: 'The questions people bring to a first meeting', lead: '', collection: '@collection:insights', count: 3, showExcerpt: true, showReadMore: false, archiveLabel: 'All insights', archiveLink: collectionLink('insights') },
          { variant: { layout: 'text' } }
        );
        const begin = b.place(
          'cta.banner',
          {
            eyebrow: 'Start with a conversation',
            heading: 'Tell us what is on your mind',
            lead: 'Call, write or use the form. One of our planners will reply.',
            primaryLabel: 'Send us a message',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: null
          },
          { variant: { tone: 'inverse' } }
        );
        return [hero, figures, people, services, independent, firstHour, insights, begin];
      }),

      kitPage({ key: 'approach', title: 'How we work', route: '/approach/', description: 'How {siteName} works: a first conversation with no charge, a written plan at the second meeting, and a review at least once a year.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Slowly at first, then for as long as you need us', lead: 'Good advice starts with listening. We write down what we heard so you can correct it, and we present our recommendation at the second meeting.', image: sampleImage('plan-meeting') }, onPhoto),
        b.place('content.steps', {
          eyebrow: 'Getting started',
          heading: 'From the first conversation to putting your plan in place',
          lead: 'Four stages, and the first conversation is free. We present a written recommendation at the second meeting, and nothing is done until you say so.',
          steps: [
            { title: 'A first conversation', timing: 'The first meeting', description: 'An hour, at our office or by video, with no charge. We ask what matters to you and explain how we work and how we are paid.' },
            { title: 'Gathering the details', timing: 'If you ask us to prepare a plan', description: 'We bring together the details of your pensions, savings and policies and ask about the plans you have in mind.' },
            { title: 'Your plan, on paper', timing: 'The second meeting', description: 'We present a written plan with the reasoning behind every recommendation, and the fee for putting it in place.' },
            { title: 'Putting it in place', timing: 'When you say you are ready', description: 'We do the paperwork and tell you as each step is done.' }
          ],
          actionLabel: '',
          actionLink: null
        }, { variant: { layout: 'first', numbering: 'plain' } }),
        b.place('content.cycle', {
          eyebrow: 'After that',
          heading: 'A review every year, and when life changes',
          lead: 'We meet each year to go through your plan. If something changes at home or at work, call us sooner.',
          stages: [
            { title: 'Review', timing: 'At least once a year', description: 'We meet to see what has changed in your life, your finances and the world.' },
            { title: 'Adjust', timing: 'Where something has changed', description: 'We redraft the parts that no longer fit, and give you the reasons.' },
            { title: 'Put it in place', timing: 'Once you agree', description: 'We arrange any change and tell you as each part is done.' }
          ],
          returnLabel: 'Then we meet again at the next review'
        }, muted),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'What people ask before they begin',
          openFirst: true,
          lead: 'If you have another question, ring us and ask to speak to a planner.',
          items: [
            { question: 'Do I need a lot of money to work with you?', answer: 'No. What matters is that there is a decision worth planning for. If we are not the right fit, we will say so in the first conversation and suggest where to go instead.' },
            { question: 'Will I always see the same person?', answer: 'Yes. Your planner leads every meeting and every review, with a colleague who knows your plan when they are away.' },
            { question: 'What do I need to bring to the first meeting?', answer: 'Nothing but your questions. If you go ahead, we will give you a short list of the documents we need.' },
            { question: 'Can you advise on my business as well?', answer: 'Yes, where your business and your own finances meet: extracting profits, pensions for directors, and planning for the day you step back.' }
          ]
        }),
        b.place('cta.banner', { heading: 'Ready for a first conversation?', lead: 'It carries no charge, and nothing is decided in it.', primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: 'What to expect', secondaryLink: pageLink('first-meeting') }, closing)
      ]),

      kitPage({
        key: 'first-meeting', title: 'Your first meeting', route: '/first-meeting/',
        description: 'Who you will meet at {siteName}, what we cover in the first hour and three questions to print and take with you.'
      }, (b) => [
        b.place('contact.meeting', {
          eyebrow: 'An hour with a planner',
          heading: 'Your first meeting',
          headingLevel: 'h1',
          lead: 'Come with a question, even if you are still working out how to put it. Bring someone with you if you like.',
          duration: 'One hour, no charge',
          location: `At ${OFFICE}, or by video`,
          hostName: 'Mira Desai',
          role: 'Senior planner for families',
          portrait: sampleImage('p-mira-desai'),
          actionLabel: 'Request a meeting',
          actionLink: pageLink('contact'),
          linkLabel: 'Meet Mira',
          link: personLink('mira-desai'),
          agenda: [
            { title: 'Start with the decision', text: 'For one family it is how to help a child buy a home. For another it is whether they can afford to give up a day’s work each week.' },
            { title: 'Find out who could help', text: 'Mira leads our work with families. If you are selling a business or thinking of retiring, we can arrange for you to meet a planner who works on that question.' },
            { title: 'Take the next step home', text: 'We send you a short note of what we discussed and a fee for any work we propose. There is nothing to sign at the meeting.' }
          ],
          note: 'Tell us when you book if you would like a quieter room, more time or a large-print copy of our note.'
        }),
        b.place('content.checklist', {
          eyebrow: 'Take a copy',
          heading: 'Three questions for your planner',
          lead: 'No paperwork to collect. Tick the questions as you ask them, or print a copy to bring along.',
          items: [
            { title: 'Who will work with me?', description: 'Ask who will write the plan, who you will see at a review and who you can call between meetings.' },
            { title: 'What will I pay?', description: 'Ask for a figure for the first year and another for the years after it. Ask which costs you would pay to someone else.' },
            { title: 'What can wait?', description: 'Ask which decisions have a date attached and which you can take more time over.' }
          ],
          note: 'Ask for a written copy of the answers if you would like one to share with your family.',
          progressLabel: 'Asked',
          printLines: 'three',
          printLabel: 'Print the questions',
          printListsOnly: true
        }, { variant: { layout: 'compact', tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Appointments', heading: 'Find a time to talk',
          lead: 'Send your name and a convenient time to call. Please leave account details and documents out of your message.',
          primaryLabel: 'Write to the office', primaryLink: pageLink('contact'),
          secondaryLabel: 'How we use your details', secondaryLink: pageLink('privacy')
        }, closing)
      ]),

      kitPage({ key: 'investments', title: 'Investment management', route: '/investments/', description: 'How {siteName} invests for clients: five portfolios, chosen by the risk you can live with, reviewed every year.' }, (b) => {
        return [
          b.place('intro.page', { eyebrow: 'How we invest', heading: 'Investment management', lead: 'Money invested for a purpose, in a portfolio you understand, at a level of risk you have chosen with your planner.', image: sampleImage('coastal-path') }, { variant: { layout: 'split' } }),
          b.place('data.table', { eyebrow: 'Portfolios', heading: 'Five portfolios, one way of thinking', lead: 'Each is a mix of the same building blocks in different proportions. Your planner will help you choose.', caption: 'Our portfolios, by what they are for and how much they can move', table: investmentTable(), levelColumn: 'Level of risk', levelWords: 'Lower, Medium, Higher', noteLabel: 'Investment risk', note: RISK }, { variant: { narrow: 'brief' } }),
          b.place(
            'content.media',
            {
              eyebrow: 'Our approach',
              heading: 'Fewer decisions, made carefully',
              body: ['We build portfolios from low-cost funds spread across the world, and we change them rarely. Time in the market, a sensible mix and low charges do most of the work.', 'Your portfolio is chosen for what the money is for, not for what the markets did last year.'],
              points: [],
              image: sampleImage('kitchen-table'),
              actionLabel: '',
              linkLabel: ''
            },
            { variant: { tone: 'muted', layout: 'plaque-end' } }
          ),
          b.place('content.cycle', {
            eyebrow: 'Reviews',
            heading: 'How your portfolio is looked after',
            lead: 'You choose the portfolio as part of your plan. Once you are ready to invest, this is when we check it and write to you.',
            stages: [
              { title: 'Rebalance', timing: 'Twice a year', description: 'We bring the mix back to where it should be when markets have moved it.' },
              { title: 'Report', timing: 'Every six months', description: 'A written report on how the portfolio has done, what it cost and what we changed.' },
              { title: 'Review', timing: 'Every year', description: 'We meet to check the portfolio still matches the plan and the life it is for.' }
            ],
            returnLabel: 'We agree the date of the next review before you leave.'
          }, { variant: { tone: 'inverse' } }),
          b.place('faq.list', {
            eyebrow: 'Questions',
            heading: 'About investing with us',
            lead: 'If yours is not here, ring us. A planner will answer it, usually the same day.',
            items: [
              { question: 'Who looks after my money day to day?', answer: 'Your investments are held by an independent custodian, in your name, not ours. We manage the portfolio; we never hold your money ourselves.' },
              { question: 'What if markets fall?', answer: 'They will, sometimes sharply. Your plan is built expecting it, and we will be in touch to explain what has happened and whether anything should change.' },
              { question: 'Can I see how my portfolio is doing?', answer: 'Yes. You receive a report every six months, and you can ask your planner for an up-to-date valuation whenever you want one.' }
            ]
          }, muted),
          b.place('cta.banner', { heading: 'Talk it through with a planner', lead: 'We will explain the portfolios, the charges and the risks across a table, with your own figures in front of us.', primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null }, closing)
        ];
      }),

      kitPage({ key: 'fees', title: 'Fees', route: '/fees/', description: 'How {siteName} is paid: by you alone, at fixed fees agreed in writing before any work begins.' }, (b) => [
        // The whole arrangement as one sentence a planner would say across the table; the schedule and a sum come after it.
        // A phone opens on the schedule itself, which is short enough there to be the whole answer.
        b.place('intro.page', { eyebrow: '', heading: 'How we are paid', lead: 'By you, and by no one else. The amounts on this page are examples.' }, { variant: { layout: 'compact' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: '',
          body: [
            { type: 'p', spans: [{ text: 'Our first conversation ' }, { text: 'costs nothing', strong: true }, { text: '. A financial plan is ' }, { text: 'from £1,800', strong: true }, { text: ', paid once. Putting it in place is ' }, { text: '£400 for each recommendation', strong: true }, { text: ' you choose to take up. Ongoing advice is ' }, { text: '£1,200 a\u00a0year', strong: true }, { text: ', and you can stop at any time.' }] },
            { type: 'p', spans: [{ text: 'Every fee is fixed, and you see it ahead of any work. No product provider pays us anything, so nothing we recommend changes what we earn.' }] }
          ]
        }, { variant: { layout: 'statement' }, name: 'The fees in a sentence', overrides: { root: { base: { paddingBlockStart: tok('space.md') }, phone: { hidden: true } } } }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'What each fee covers',
          lead: '',
          plans: [
            { name: 'First conversation', pricePrefix: '', price: 'No charge', period: '', priceNote: '', description: 'An hour to understand what you need and whether we can help.', badge: '', features: ['At our office or by video', 'No obligation'], actionLabel: '', actionLink: null },
            { name: 'Financial plan', pricePrefix: 'From', price: '£1,800', period: 'once', priceNote: 'Quoted after the first conversation', description: 'Your plan in writing, with the reasoning behind every recommendation.', badge: '', features: ['Two meetings', 'Cash-flow modelling', 'A written report'], actionLabel: '', actionLink: null },
            { name: 'Putting the plan in place', pricePrefix: '', price: '£400', period: 'each', priceNote: 'For each recommendation you choose to take up', description: 'Opening, moving or changing the accounts the plan recommends, and the paperwork with each provider.', badge: '', features: ['Only if you go ahead', 'Applications and transfers handled'], actionLabel: '', actionLink: null },
            { name: 'Ongoing advice', pricePrefix: '', price: '£1,200', period: 'a year', priceNote: 'Shown in every review; stop at any time', description: 'A full review at least once a year, and your planner when you need them.', badge: '', features: ['Yearly review meeting', 'Six-monthly reports', 'Your planner by telephone'], actionLabel: '', actionLink: null }
          ],
          noteLabel: 'Not included in our fees',
          note: 'Platform and fund charges are paid to those providers, not to us. We show them as amounts, not only percentages, in your plan and in every review.'
        }, muted),
        b.place('pricing.statement', {
          eyebrow: 'A worked example',
          heading: 'What one couple might pay',
          lead: 'They ask for a plan, take up two recommendations and stay with us for a year.',
          linkLabel: 'Start with a conversation',
          link: pageLink('first-meeting'),
          reference: 'Planning and advice',
          items: [
            { label: 'Their financial plan', amount: '£1,800', detail: 'A fixed price for the work agreed at the first meeting.' },
            { label: 'Two recommendations put in place', amount: '£800', detail: 'Two fees of £400.' },
            { label: 'A year of advice', amount: '£1,200', detail: 'Includes a review with their planner.' }
          ],
          printLabel: 'Print the example',
          totalLabel: 'The first year',
          total: '£3,800',
          note: 'Each year after, they pay £1,200 for advice alone. Platform and fund charges are separate. We show you the amounts before you agree to anything.'
        }, { variant: { tone: 'inverse' }, name: 'A worked example' }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: 'If yours is not here, ring us. A planner will answer it, usually the same day.',
          items: [
            { question: 'What if I stop ongoing advice?', answer: 'You can stop at any time. A message to your planner is enough. You pay for advice up to that date and nothing after it. Your investments stay in your name, and we will help you move them if you wish.' },
            { question: 'Can I pay from my investments?', answer: 'You can, if you prefer, but it is your choice, and we will show you what it would cost either way.' },
            { question: 'Is tax added to these fees?', answer: 'No. Where tax is due on our fee, it is already in the amount we quote you.' }
          ]
        }, { variant: { layout: 'ledger' } }),
        b.place('cta.banner', { eyebrow: 'Start with a conversation', heading: 'Ask us for a quote', lead: 'After a first conversation we send you the fee for your plan in writing within a week. Nothing is charged until you agree it.', primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: 'What to expect', secondaryLink: pageLink('first-meeting') }, closing)
      ]),

      searchPage('Search the practice', 'Look for a planner, a service or a note from our team.', ['Retirement', 'Fees', 'First meeting', 'Pensions']),

      privacyPage({
        opening, phone: PHONE, email: EMAIL, office: OFFICE,
        question: 'Tell us what has brought you here. A retirement date you have in mind or a change at work can give the planner a good place to start.',
        leaveOut: 'Please leave out account numbers, balances and pension statements. If we need paperwork later, we will explain how to share it.'
      }),

      kitPage({ key: 'disclosures', title: 'Disclosures', route: '/disclosures/', description: 'The regulatory information {siteName} publishes: registration, complaints and client documents.' }, (b) => {
        // One sheet of the questions a client may ask any planner, each answered where it is asked: the document that
        // answers it, or the words.
        const document = (title: string, description: string) => b.place('block.download', { heading: '', files: [clientDocument(title, description)] });
        const asked = (id: string, question: string, answer: string) =>
          b.el(id, 'div', { name: question, anchor: id, styles: {
            base: { layout: 'grid', columns: 1, rowGap: tok('space.md'), paddingBlock: tok('space.lg'), customCss: 'align-items: start; column-gap: var(--so-grid-gutter)' },
            desktop: { columns: 2 }
          } }, [b.text(`${id}-question`, 'h2', question, { styles: { base: { textStyle: tok('text.h1'), maxWidth: '12em' }, phone: { textStyle: tok('text.h2') } } }), answer]);
        const words = (id: string, text: string) => b.text(`${id}-answer`, 'p', text, { styles: { textStyle: tok('text.lead'), paddingBlockStart: tok('space.md'), customCss: 'border-style: solid none none; border-width: 1px 0 0; border-color: var(--so-color-text)' } });
        return [
          b.place('intro.page', { eyebrow: '', heading: 'Six questions to ask any planner', lead: 'Worth asking before you appoint anyone. These are our answers.' }, { variant: { layout: 'plaque' } }),
          b.place('layout.section', {}, { name: 'Questions and answers', slots: { content: [
            b.el('questions', 'div', { name: 'Questions and answers', styles: { layout: 'stack', gap: '0px' } }, [
              asked('registration', 'Are you allowed to advise me?', registrationBlock(b)),
              asked('documents', 'What will I be signing?', document('Client agreement', 'How we work together, what we charge and how either of us can end the arrangement.')),
              asked('fees', 'What will it cost me?', document('Guide to our fees', 'Every fee we charge, with a worked example from first meeting to second year.')),
              asked('risk', 'Could I lose money?', words('risk', `Yes. ${RISK}`)),
              asked('privacy', 'What will you keep about me?', document('Privacy notice', 'What we keep about you, why we keep it and for how long.')),
              asked('complaints', 'What if I am unhappy?', words('complaints', 'Tell your planner, or write to the office. We reply in writing within five working days to say who is looking into it, and send you our answer when they have finished. If you are still unhappy, you can take your complaint to the independent complaints service for our profession at no charge.'))
            ])
          ] } })
        ];
      }),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Arrange a first conversation with {siteName}.' }, (b) => {
        // The first conversation starts with the visitor's own question, so the form does too.
        return [
          b.place('contact.form', {
            eyebrow: '',
            heading: 'Arrange a first conversation',
            headingLevel: 'h1',
            contacts: contactItems({ phone: PHONE, email: EMAIL }).map(({ icon: _icon, ...item }) => item),
            lead: 'An hour with a planner, at our office or by video, with no charge.',
            endpoint: '',
            accessKey: '',
            fields: [
              { label: 'What would you like to start with?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Please leave out account numbers and other confidential details. Sending this does not make you a client, and we cannot advise you until we have agreed terms.' },
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              adviserQuestion(['Eleanor Harrow', 'Samuel Lane', 'Mira Desai', 'Owen Price', 'Grace Adeyemi', 'Tomasz Nowak'])
            ],
            submitLabel: 'Send',
            nextSteps: 'A planner replies within one working day to arrange a first conversation, at our office or by video.',
            privacyNotice: PRIVACY_LINE
          }, { variant: { tone: 'inverse', layout: 'question' }, anchor: 'enquiry', name: 'Enquiry form' }),
          b.place('layout.section', {}, { name: 'The office', slots: { content: [
            b.el('office', 'div', { name: 'The office', styles: { layout: 'stack', gap: tok('space.md') } }, [
              b.image('office-picture', sampleImage('two-chairs'), { name: 'The two chairs', styles: { base: { width: 'fill', aspectRatio: '5/2', objectFit: 'cover', objectPosition: '50% 62%' }, phone: { aspectRatio: '4/3' } } }),
              b.text('office-title', 'h2', '14 Kestrel Row, Ambridge', { styles: { textStyle: tok('text.h1') } }),
              b.text('office-hours', 'p', 'Monday to Friday, 9am to 5.30pm. One of these chairs is yours.', { styles: { textStyle: tok('text.lead') } })
            ])
          ] } })
        ];
      })
    ],
    collections: [
      {
        key: 'people',
        settings: peopleSettings('The planners and colleagues of {siteName}.'),
        entryLayout: 'tenure-person-names',
        archiveLayout: 'tenure-people-directory',
        inMenu: true,
        entries: [
          person({ name: 'Eleanor Harrow', slug: 'eleanor-harrow', date: '2026-08-06', role: 'Founding principal', principal: true, focus: 'Retirement income and later-life planning', motto: 'A plan you understand is a plan you will keep.', areas: 'Retirement, Later life', email: 'eleanor@harrowlane.example', photo: 'p-eleanor-harrow', bio: ['Eleanor founded the firm to give the kind of advice she would want for her own parents: patient, plain and written down.', 'She works with people in the years either side of retiring, on when they can stop, how much they can spend and what they want to leave.'] }),
          person({ name: 'Samuel Lane', slug: 'samuel-lane', date: '2026-08-05', role: 'Principal', principal: true, focus: 'Business owners, succession and exit', motto: 'Your business should fund your life, not the other way round.', areas: 'Business owners, Retirement', email: 'samuel@harrowlane.example', photo: 'p-samuel-lane', bio: ['Samuel advises owners and directors on the point where the company and the family finances meet.', 'He works closely with clients’ accountants and solicitors, and is happiest planning the long road to a sale or a handover.'] }),
          person({ name: 'Mira Desai', slug: 'mira-desai', date: '2026-08-04', role: 'Senior planner', principal: true, focus: 'Families, education costs and protection', motto: 'Start with what would worry you most.', areas: 'Families, Protection', email: 'mira@harrowlane.example', photo: 'p-mira-desai', bio: ['Mira works with families at every stage, from a first child to children leaving home.', 'She reviews the cover people already have before suggesting anything new.'] }),
          person({ name: 'Owen Price', slug: 'owen-price', date: '2026-08-03', role: 'Planner', focus: 'First plans and pensions for people in their thirties and forties', motto: '', areas: 'Retirement, Families', email: 'owen@harrowlane.example', photo: 'p-owen-price', bio: ['Owen helps people make their first proper plan, often when a new job, a home or a child has made the future feel closer.'] }),
          person({ name: 'Grace Adeyemi', slug: 'grace-adeyemi', date: '2026-08-02', role: 'Planner', focus: 'Protection for young families and the self-employed', motto: '', areas: 'Protection, Families', email: 'grace@harrowlane.example', photo: 'p-grace-adeyemi', bio: ['Grace looks after clients’ protection: life, illness and income cover, and making sure it is written in the right way.'] }),
          person({ name: 'Tomasz Nowak', slug: 'tomasz-nowak', registered: false, date: '2026-08-01', role: 'Paraplanner', focus: 'The research and reports behind every recommendation', motto: '', areas: 'Retirement, Business owners', email: 'tomasz@harrowlane.example', photo: 'p-tomasz-nowak', bio: ['Tomasz prepares the research, cash-flow models and written reports that sit behind each plan, and checks every recommendation before it reaches a client.'] })
        ]
      },
      {
        key: 'services',
        settings: servicesSettings('How {siteName} helps: planning for retirement, for families, and for business owners.', { meets: { type: 'string', label: 'Where it meets the next service', description: 'A decision that belongs to this service and the one after it. The list of services sets it between their names. Leave it empty on the last.' } }),
        entryLayout: 'tenure-service-photo',
        archiveLayout: 'tenure-service-meeting',
        inMenu: true,
        entries: [
          {
            title: 'Retirement planning',
            ...service('retirement-planning'),
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'Knowing when you can stop, what you can spend, and how to draw on what you have saved without running short.',
            featuredImage: sampleRef('garden-bench'),
            values: {
              suitedTo: 'People within fifteen years of retiring',
              meets: 'Helping a child with a deposit could mean working another year.',
              advisedBy: 'Eleanor Harrow and Owen Price',
              invitation: 'Talk to Eleanor about retiring',
              invitationText: 'Eleanor plans the years either side of stopping work. Owen prepares the figures with her.',
              adviserPortrait: sampleRef('p-eleanor-harrow'),
              inviteLabel: 'Write to Eleanor',
              inviteLink: { type: 'email', target: 'eleanor@harrowlane.example' },
              facts: [row('Usually begins', 'Ten to fifteen years before retiring'), row('You receive', 'A written plan and a yearly cash-flow review'), row('Fee', 'Fixed, and quoted first', pageLink('fees'))]
            },
            body: [
              'Retirement is a long stretch of life to pay for, and most of the important decisions are made in the few years before it begins.',
              '## What we look at',
              'Your pensions and savings together, the income you will need, when you could stop, and the order in which to draw on what you have so the tax you pay stays sensible.',
              '## What you receive',
              'A written plan showing what you can spend each year and how confident you can be in it, reviewed every year as life and the rules change.'
            ].join('\n\n')
          },
          {
            title: 'Families and protection',
            ...service('families-and-protection'),
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'Making sure the people who depend on you would be looked after, and that what you leave goes where you mean it to.',
            featuredImage: sampleRef('family-porch'),
            values: {
              suitedTo: 'Parents and couples at any stage',
              meets: 'Both children will inherit, and only the eldest works in the firm.',
              advisedBy: 'Mira Desai and Grace Adeyemi',
              invitation: 'Talk to Mira about your family',
              invitationText: 'Mira looks after families with children at home and parents to help. Grace arranges the protection.',
              adviserPortrait: sampleRef('p-mira-desai'),
              inviteLabel: 'Write to Mira',
              inviteLink: { type: 'email', target: 'mira@harrowlane.example' },
              facts: [row('Covers', 'Life and income protection, wills and gifts, education costs'), row('You receive', 'A written review of your cover and your plans'), row('Fee', 'Fixed, and quoted first', pageLink('fees'))]
            },
            body: [
              'Planning for a family is planning for things that might never happen and things that certainly will: school, a first home, the gap if one income stopped.',
              'We look at the cover you already have before suggesting anything new, and we work with your solicitor on wills and gifts so the plan holds together.'
            ].join('\n\n')
          },
          {
            title: 'Business owners',
            ...service('business-owners'),
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Where your company and your own finances meet: how you take money out, pensions for directors, and the day you step back.',
            featuredImage: sampleRef('joinery-workshop'),
            values: {
              suitedTo: 'Owners and directors of companies and partnerships',
              advisedBy: 'Samuel Lane',
              invitation: 'Talk to Samuel about your business',
              invitationText: 'Samuel works with owners who are planning to sell, hand over or simply work less.',
              adviserPortrait: sampleRef('p-samuel-lane'),
              inviteLabel: 'Write to Samuel',
              inviteLink: { type: 'email', target: 'samuel@harrowlane.example' },
              adviserLink: personLink('samuel-lane'),
              facts: [row('Covers', 'Profit extraction, director pensions, succession and sale'), row('Works with', 'Your accountant and solicitor'), row('Fee', 'Fixed, and quoted first', pageLink('fees'))]
            },
            body: [
              'For most owners, the business is both their income and their largest asset. We help you plan for both, alongside your accountant.',
              '## Stepping back',
              'Selling, passing the business on or simply working less all take years to plan well. The earlier we start, the more choices you keep.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'insights',
        settings: insightsSettings('Plain explanations from {siteName}. General information, not personal advice.', { retirement: 'Retirement', families: 'Families', business: 'Business owners', advice: 'Choosing advice' }, GUIDE_FIELDS),
        entryLayout: 'tenure-insight-guide',
        archiveLayout: 'tenure-insights-choices',
        inMenu: true,
        entries: [
          {
            title: 'Five questions to ask any financial planner, including us',
            slug: 'questions-to-ask-a-planner',
            terms: { categories: ['advice'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Eleanor Harrow' }],
            excerpt: 'How they are paid, who you will see, and what they will put in writing: the answers tell you most of what you need to know.',
            values: {
              one: 'A fee',
              other: 'a commission',
              potsHeading: 'Who is paying the planner?',
              potsFirst: 'You',
              potsSecond: 'The company whose product you buy',
              pots: [
                { title: 'A fee', first: 100, firstText: 'All of it, agreed before work starts', second: 0, secondText: 'Nothing' },
                { title: 'A commission', first: 0, firstText: 'Nothing you are billed for', second: 100, secondText: 'All of it, out of what you buy' },
                { title: 'Some of each', first: 50, firstText: 'Part of it', second: 50, secondText: 'Part of it' }
              ],
              potsStart: false,
              potsNote: 'Ask which of the three it is, and ask for the answer in writing.'
            },
            body: [
              'Choosing a planner is a long-term decision. These are the questions we would ask, and the ones we are glad to be asked.',
              '## How are you paid?',
              'A fee comes from you, and you can see it. A commission comes out of the product, so it is easy to miss, and it is worth knowing whether anything you might buy would change what the planner earns.',
              '## Who will I see?',
              'Find out whether the person you meet is the person who will advise you, and who covers when they are away.',
              '## What will I receive in writing?',
              'A plan should explain its reasoning, not just list products. Ask to see what one looks like, with the names taken out.',
              '## How often will we meet?',
              'Ongoing advice should mean a review at least once a year, with a report you can keep. If you only need help once, ask whether you can pay for that alone.',
              '## What do you not do?',
              'A good planner can say where their work stops, and who they would introduce you to.'
            ].join('\n\n')
          },
          {
            title: 'Drawing a retirement income: the order matters',
            slug: 'order-of-drawing-income',
            terms: { categories: ['retirement'] },
            publishedAt: '2026-10-21',
            draft: false,
            authors: [{ credit: 'Owen Price' }],
            excerpt: 'Which pot you spend first can change how much tax you pay and how long the money lasts.',
            values: {
              one: 'Savings',
              other: 'pension',
              potsHeading: 'You need £10,000 this year. Which pot does it come from?',
              potsFirst: 'Savings',
              potsSecond: 'Pension',
              pots: [
                { title: 'Before', first: 50, firstText: '£20,000', second: 100, secondText: '£40,000' },
                { title: 'Spend from savings', first: 25, firstText: '£10,000', second: 100, secondText: '£40,000' },
                { title: 'Spend from the pension', first: 50, firstText: '£20,000', second: 75, secondText: '£30,000' }
              ],
              potsStart: true,
              potsNote: 'An example, before tax, charges and any growth. Your own figures will differ.'
            },
            body: [
              'Either way the bills are paid, and either way £50,000 is left. What differs is which money it is, and that decides what you can do next.',
              'This is general information, not advice: the right order depends on your circumstances and on rules that change.',
              '## What savings are good for',
              'Savings can usually be spent at short notice, often with little tax to pay. Use them all first and a new roof has to come out of the pension, perhaps in a year when that costs more.',
              '## What a pension is good for',
              'Money left in a pension usually stays invested for later. What you take out often counts as income, so a large sum in a single year can be taxed more heavily than the same sum spread over several.',
              '## Why it is rarely all of either',
              'Many people take some from each, in amounts that change as other income begins. The order becomes a plan for each year rather than a rule.',
              '## What to have with you when you ask',
              '- What an ordinary year costs you, and what an expensive one costs\n- Each pot you could draw on, and roughly what it holds\n- Any income that is already certain, and the date it starts'
            ].join('\n\n')
          },
          {
            title: 'Taking money out of your company: a plain guide',
            slug: 'taking-money-out-of-your-company',
            terms: { categories: ['business'] },
            publishedAt: '2026-09-30',
            draft: false,
            authors: [{ credit: 'Samuel Lane' }],
            excerpt: 'Salary, dividends and pension contributions each work differently. A short guide to read before speaking to your accountant.',
            values: {
              one: 'Salary',
              other: 'dividends',
              potsHeading: 'Where does the money end up?',
              potsFirst: 'To spend now',
              potsSecond: 'For later',
              pots: [
                { title: 'Salary', first: 100, firstText: 'All of it, through the payroll', second: 0, secondText: 'Nothing' },
                { title: 'Dividends', first: 100, firstText: 'All of it, when there are profits', second: 0, secondText: 'Nothing' },
                { title: 'Pension contribution', first: 0, firstText: 'Nothing', second: 100, secondText: 'All of it, until you retire' }
              ],
              potsStart: false,
              potsNote: 'Before tax, which each of the three is charged in its own way. Your accountant can put figures to yours.'
            },
            body: [
              'Start with what the money is for. A bill due next week and an income in retirement ask different things of the business.',
              'This guide is general information: speak to your accountant and planner before acting.',
              '## Salary',
              'Regular and simple, and it counts towards some state benefits. The company pays it whether or not the year has been a good one.',
              '## Dividends',
              'Paid from profits after tax, and taxed again in your hands at their own rates. In a year without profits there is nothing to pay them from.',
              '## Pension contributions',
              'Paid by the company, often a sensible way to move money out for the long term. It cannot also pay this month’s bills.',
              '## What the company has to keep',
              'The balance at the bank tells only part of the story. Some of that money may already be promised: to the tax office, to suppliers, to the people you employ. Settle that figure first, then decide how to be paid.'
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
          { label: 'Services', link: collectionLink('services') },
          { label: 'Investment management', link: pageLink('investments'), sub: true },
          { label: 'How we work', link: pageLink('approach') },
          { label: 'Your first meeting', link: pageLink('first-meeting'), sub: true },
          { label: 'People', link: collectionLink('people') },
          { label: 'Fees', link: pageLink('fees') },
          { label: 'Insights', link: collectionLink('insights') }
        ],
        ctaLabel: 'Arrange a conversation',
        phone: PHONE,
        email: EMAIL,
        info: `${OFFICE}. Monday to Friday, 9am to 5.30pm`
      }),
    footer: (b) =>
      footer(b, {
        tagline: 'Independent financial planning for families, people approaching retirement and business owners.',
        disclosure: `${EXAMPLE_NOTICE} The value of investments can fall as well as rise, and you may get back less than you invest. The information on this site is general information, not personal advice.`,
        columns: [
          ['The firm', [{ label: 'How we work', link: pageLink('approach') }, { label: 'Your first meeting', link: pageLink('first-meeting') }, { label: 'People', link: collectionLink('people') }, { label: 'Fees', link: pageLink('fees') }, { label: 'Contact', link: pageLink('contact') }]],
          ['Advice', [{ label: 'Services', link: collectionLink('services') }, { label: 'Investment management', link: pageLink('investments') }, { label: 'Insights', link: collectionLink('insights') }]]
        ],
        phone: PHONE,
        email: EMAIL,
        office: OFFICE,
        layout: 'door',
        legal: [{ label: 'Disclosures', link: pageLink('disclosures') }]
      })
  }
);
