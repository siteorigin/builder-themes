/**
 * Tenure's page layouts: whole pages of its sections, offered when a page is added, for a private-client firm.
 * Each placement gives only what differs from the component's own defaults (its sample copy stays the component's),
 * `{pageTitle}` is the new page's title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home),
 * or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 * The rest are Tenure's own recipes. Every page alternates paper and linen, ends on the deep plaque that stands on the footer, and
 * works without pictures; nothing here states a figure, a client, a credential or a regulator's number, and every
 * regulated fact is a bracketed placeholder for the owner.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { feeTable, investmentTable } from '../defaults';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };

/** The quiet ending every page has: a conversation on the deep plaque, never a sale. */
const conversation = (b: ContentBuilder, props: Record<string, unknown> = {}) =>
  b.place('cta.banner', { primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: '', secondaryLink: null, contacts: [], ...props }, { variant: { tone: 'inverse' } });

/** A document a firm gives its clients, listed until the owner adds the file: its size a placeholder, no link. */
export const clientDocument = (title: string, description: string) => ({ title, format: 'PDF', size: '[size]', description, file: null });

/**
 * The Disclosures page: registration, how to complain and the notice the firm's work needs, then the documents clients
 * are given. Each kit gives the notice and documents of its own profession; the layout's are a financial adviser's.
 */
export function disclosures(
  b: ContentBuilder,
  o: { notice?: { label: string; text: string }; documents?: Array<ReturnType<typeof clientDocument>>; documentsHeading?: string } = {}
): string[] {
  return [
    intro(b, { lead: 'The information our regulator asks us to publish, in one place. Please ask if anything here is unclear.' }),
    b.place('layout.split', {}, {
      slots: {
        primary: [b.place('block.registration', { links: [{ label: 'Check the public register', link: { type: 'none', target: '' } }] })],
        secondary: [
          b.place('block.disclosure', { label: 'How to complain', text: 'If you are unhappy with our service, tell us first and we will respond in writing within [number] days. If you are still unhappy you can refer your complaint to [the independent complaints service]. [Replace with your complaints procedure.]' }),
          b.place('block.disclosure', o.notice ? { label: o.notice.label, text: o.notice.text } : {})
        ]
      },
      name: 'Registration, complaints and notices'
    }),
    // The block sits flush in the linen section, which gives it its ground and its edges.
    b.place('layout.section', {}, {
      variant: { tone: 'muted' },
      slots: {
        content: [
          b.place('block.download', {
            heading: o.documentsHeading ?? 'Documents to read before we meet',
            headingLevel: 'h2',
            files: o.documents ?? [
              clientDocument('Client agreement', 'How we work together, what we charge and how either of us can end the arrangement.'),
              clientDocument('Guide to our fees', 'Every fee we charge, with worked examples.'),
              clientDocument('Privacy notice', 'What we keep about you, why we keep it and for how long.')
            ]
          })
        ]
      },
      name: 'Documents'
    })
  ];
}

export const TENURE_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, the services as a ruled list with who advises on each, and how the work runs.', category: 'services', tags: ['services', 'what we do', 'advice', 'planning'] }, (b) => [
    intro(b),
    b.place('features.grid', { eyebrow: '' }),
    b.place('content.steps', {}, muted),
    conversation(b)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the firm’s story beside a picture, the people, and a way to begin.', category: 'about', tags: ['about', 'story', 'team', 'who we are', 'firm'] }, (b) => [
    intro(b),
    b.place('content.media', { eyebrow: 'The firm', image: sampleImage('private-office'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end', tone: 'muted' } }),
    b.place('team.grid', {}),
    conversation(b)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch as a ledger, and an enquiry form that says sending it makes no client relationship.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', lead: 'A sentence or two is plenty. Sending it does not make you a client, and we cannot advise until we have agreed terms, so please leave out account numbers and other confidential details.' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Fees', description: 'An introduction, how the firm is paid as a ruled schedule, worked examples in a table, and the questions people ask about fees.', category: 'pricing', tags: ['pricing', 'fees', 'charges', 'how we are paid'] }, (b) => [
    intro(b, { lead: 'By you, and by no one else. [Say how you are paid: every fee agreed in writing before we begin, and whether anyone else pays you for what you recommend.]' }),
    b.place('pricing.plans', { eyebrow: '', heading: 'What each stage costs', lead: '', noteLabel: 'Not included in our fees', note: 'Charges paid to others, such as platform and fund charges, are not ours. We show them as amounts before you agree to anything. [Say whether VAT is added to your fees.]' }),
    b.place('data.table', { eyebrow: 'A worked example', heading: 'What one client might pay', lead: 'From a first conversation to the second year, with the amounts in brackets for the firm to replace with its own.', caption: 'One client’s fees, stage by stage', table: feeTable(), levelColumn: '', totals: true, note: 'Charges paid to others are on top of these, and shown before you agree to anything.' }, { variant: { tone: 'muted', narrow: 'rows', measure: 'reading' } }),
    b.place('faq.list', {
      eyebrow: '',
      heading: 'Questions about fees',
      items: [
        { question: 'What if I stop?', answer: '[Say what happens: for example, ongoing advice stops at the end of the month you tell us, and you pay nothing after it.]' },
        { question: 'Does anyone else pay you?', answer: '[Say whether you take commission or any payment from product providers. If you take none, say so plainly.]' },
        { question: 'Is [VAT] added?', answer: '[Say whether your fees include VAT, or have VAT added at [rate].]' }
      ]
    }),
    conversation(b, {
      heading: 'Ask us for a quote',
      lead: '[Say what happens next: for example, after a first conversation we send the fee in writing within [number] working days, and nothing is charged until you agree it.]',
      contacts: [
        { label: 'Telephone', value: '[telephone]', link: { type: 'none', target: '' } },
        { label: 'Email', value: '[email]', link: { type: 'none', target: '' } },
        { label: 'Office hours', value: '[days and hours]', link: { type: 'none', target: '' } }
      ]
    })
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' }), conversation(b)]),

  // Tenure's home: the plaque, the figures under it, why independent, the people, the services, the process.
  pageLayout(
    {
      id: 'tenure-home',
      name: 'Home',
      description: 'The plaque on a photograph, the figures strip under it, the people as the proposition, the services with who advises on each, the planning cycle and a way to begin.',
      category: 'home',
      tags: ['home', 'financial planning', 'advice', 'private client']
    },
    (b) => [
      b.place('hero.split', { image: sampleImage('private-office'), primaryLabel: 'Arrange a first conversation', primaryLink: pageLink('contact'), secondaryLabel: 'How we work', secondaryLink: pageLink('approach') }),
      b.place('stats.row', {}, muted),
      b.place('team.grid', {}),
      b.place('features.grid', {}, muted),
      b.place('content.cycle', {}),
      conversation(b)
    ]
  ),

  // The way the firm works.
  pageLayout(
    { id: 'tenure-approach', name: 'How we work', description: 'An introduction, the first meetings as numbered steps, the yearly review that follows, the questions people ask and a way to begin.', category: 'services', tags: ['approach', 'process', 'how we work', 'steps', 'review'] },
    (b) => [intro(b), b.place('content.steps', {}), b.place('content.cycle', {}, muted), b.place('faq.list', {}), conversation(b)]
  ),

  // One service in depth, with the notice its figures need.
  pageLayout(
    { id: 'tenure-investments', name: 'Investment management', description: 'How the firm invests: the approach beside a picture, the portfolios in a ruled table with their level of risk, with the risk warning under it, the review cycle and the questions.', category: 'services', tags: ['investments', 'portfolios', 'risk', 'service'] },
    (b) => [
      intro(b, { eyebrow: 'Service' }),
      b.place('content.media', { eyebrow: 'Our approach', image: sampleImage('reading-corner'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
      b.place('data.table', { eyebrow: 'Portfolios', heading: 'Five portfolios, one way of thinking', table: investmentTable(), levelColumn: 'Level of risk', levelWords: 'Lower, Medium, Higher' }, muted),
      b.place('content.cycle', {
        eyebrow: 'Reviews',
        heading: 'How your portfolio is looked after',
        lead: 'Chosen with your plan and placed when you are ready, the portfolio is then looked after on a steady rhythm.',
        stages: [
          { title: 'Rebalance', timing: 'Twice a year', description: 'We bring the mix back to where it should be when markets have moved it.' },
          { title: 'Report', timing: 'Every six months', description: 'A written report on how the portfolio has done, what it cost and what we changed.' },
          { title: 'Review', timing: 'Every year', description: 'We meet to check the portfolio still matches the plan and the life it is for.' }
        ],
        returnLabel: 'Then the cycle begins again'
      }),
      b.place('faq.list', {}, muted),
      conversation(b)
    ]
  ),

  pageLayout({ id: 'tenure-people', name: 'People', description: 'An introduction, the principals and colleagues, how they work together and a way to begin.', category: 'team', tags: ['team', 'people', 'advisers', 'who we are'] }, (b) => [
    intro(b),
    b.place('team.directory', { eyebrow: '', heading: '', lead: '' }),
    b.place('content.text', {}, muted),
    conversation(b)
  ]),

  // The regulatory page every firm needs, with every regulated fact a placeholder.
  pageLayout(
    { id: 'tenure-disclosures', name: 'Disclosures', description: 'The firm’s registration, the notices its regulator requires, the documents clients are given and how to complain.', category: 'other', tags: ['disclosures', 'regulatory', 'legal', 'complaints', 'documents'] },
    (b) => disclosures(b)
  ),

  // For an estate practice: a calm page for the family of someone who has died.
  pageLayout(
    { id: 'tenure-after-a-death', name: 'After a death', description: 'A gentle page for families: what to do in the first days, what happens over the following months, the documents to gather and a way to talk to someone.', category: 'services', tags: ['bereavement', 'estate', 'probate', 'executor', 'after a death'] },
    (b) => [
      intro(b, { eyebrow: 'When someone has died', lead: 'There is no need to do everything at once. This page sets out what matters in the first days and what can wait.' }),
      b.place(
        'content.steps',
        {
          eyebrow: 'The first days',
          heading: 'What needs doing first',
          lead: '',
          steps: [
            { icon: 'circle-check', title: 'Register the death', timing: '', description: 'With the register office, usually within a few days. The doctor or hospital will explain how.' },
            { icon: 'circle-check', title: 'Look for a will', timing: '', description: 'At home, with the family’s papers, or with the practice that wrote it. It may name the executors and any funeral wishes.' },
            { icon: 'circle-check', title: 'Arrange the funeral', timing: '', description: 'With a funeral director. The cost can usually be paid from the estate once the bank is told.' },
            { icon: 'circle-check', title: 'Keep things safe', timing: '', description: 'Lock the home, keep post and papers together, and tell close family. Nothing else is urgent.' }
          ]
        },
        { variant: { numbering: 'plain' } }
      ),
      b.place(
        'content.steps',
        {
          eyebrow: 'The months after',
          heading: 'How an estate is settled',
          lead: 'Most estates take between six months and a year. We tell you what is happening at each stage.',
          steps: [
            { icon: 'circle-check', title: 'Finding out what there is', timing: 'The first weeks', description: 'Writing to banks, pensions and insurers to value everything the person owned, and anything they owed.' },
            { icon: 'circle-check', title: 'Applying for the grant', timing: 'Once the value is known', description: 'The legal permission for the executors to deal with the estate, with any tax account the estate needs.' },
            { icon: 'circle-check', title: 'Settling debts and tax', timing: 'Once the grant is issued', description: 'Paying what the estate owes, and any tax, before anything is passed on.' },
            { icon: 'circle-check', title: 'Passing it on', timing: 'When the debts and tax are settled', description: 'Distributing the estate as the will directs, with accounts showing every sum in and out.' }
          ]
        },
        { variant: { tone: 'muted' } }
      ),
      b.place('faq.list', { heading: 'Questions families ask' }),
      conversation(b, { heading: 'Talk to someone', lead: 'Call or write when you are ready. The first conversation carries no charge and nothing is decided in it.' })
    ]
  )
];
