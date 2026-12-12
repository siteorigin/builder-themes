/**
 * The Accountant kit: Clearbrook Accounting, an accounting and bookkeeping practice for independent and owner-managed
 * businesses.
 *
 * Route plan
 *   /                     Home                static page (kit page `home`)
 *   /services/            Services index      collection `services` (archive layout accountant-service-archive)
 *   /services/<slug>/     Service detail      collection `services` (entry layout accountant-service-entry)
 *   /who-we-help/         Who we help         static page (`who-we-help`), three client-type sections with anchors
 *                                             #freelancers, #owner-managed and #new-businesses
 *   /getting-started/     Getting started     static page (`getting-started`), the three-stage onboarding
 *   /team/                Team                static page (`team`); the three people are a static team.grid, not a collection
 *   /faqs/                FAQs                static page (`faqs`)
 *   /contact/             Contact             static page (`contact`), the consultation request form
 *   /privacy/             Privacy             static page (`privacy`), footer only
 *
 * Links to each route: the header menu (Services, Who we help, Getting started, Team, FAQs) and its action
 * button (Contact); the footer (the same, plus Privacy). Home links to Services (hero, service list), to the three
 * Who we help anchors (client-type routes), to Getting started (onboarding), to Team and FAQs, and to Contact (hero,
 * closing banner). Every service page links back to Contact and across to its siblings.
 *
 * No accreditations, outcomes or prices are stated: pricing is agreed with each client, so the kit has no pricing page.
 * The enquiry form never asks for passwords, identity numbers or financial records.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';

/** A link to a section of the Who we help page. */
const clientLink = (anchor: string) => ({ ...pageLink('who-we-help'), anchor });

/** The rows of a collection's entries as the items of a list, each linking to its page. */
const ROWS = { title: 'title', tag: 'field.rhythm', description: 'excerpt', link: 'entryLink' };

/** Places a component whose `items` list shows a collection's published entries, so a new entry reaches the page by itself. */
function connected(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], collectionId: string): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], { listSources: { items: { query: { collectionId, sort: [{ field: 'publishedAt', direction: 'asc' }] }, fields: ROWS } } });
  return id;
}

const SERVICE_FIELDS = {
  rhythm: { type: 'string', label: 'How often it recurs' },
  facts: {
    type: 'list',
    label: 'At a glance',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } }
  }
};

const PEOPLE = [
  { portrait: sampleImage('p-james-whitlow'), name: 'James Whitlow', role: 'Partner, accounts and tax', bio: 'Leads year-end accounts and tax returns, and the first conversation with most new clients.' },
  { portrait: sampleImage('p-priya-nair'), name: 'Priya Nair', role: 'Client onboarding manager', bio: 'Looks after the first month: setting up software, agreeing routines and making sure every client knows who to ask.' },
  { portrait: sampleImage('p-mei-tanaka'), name: 'Mei Tanaka', role: 'Bookkeeping lead', bio: 'Runs the monthly bookkeeping and payroll, and is usually the person who asks the question about the receipt.' }
];

const QUESTIONS = [
  { question: 'Which businesses do you work with?', answer: 'Mostly freelancers, sole proprietors and owner-managed businesses with a small team, plus newer businesses setting up their books. If your situation is more complex than we can handle well, we will say so in the first conversation.' },
  { question: 'What happens at the first consultation?', answer: 'A conversation of about half an hour. We ask how the business runs, how you keep records now and what is worrying you. You ask us whatever you like. If we can help, we explain what we would do and how it would work. Nothing is agreed until you have it in writing.' },
  { question: 'How is the work priced?', answer: 'It depends on what you need, so we agree it with you in writing before any work starts. We do not publish prices on this site.' },
  { question: 'Which accounting software do you use?', answer: 'We work with the main cloud accounting packages, and can set one up for you or take over one you already use. Tell us what you have at the first conversation.' },
  { question: 'How do I send you documents?', answer: 'Once you are a client we agree a secure way to share records. Please do not send financial records, passwords or identity numbers through this website’s form.' },
  { question: 'Can you help if my bookkeeping or filings are behind?', answer: 'Often, yes. Tell us roughly how far behind you are, and we will explain how we would catch up, what we would need from you and how long it is likely to take, before any work begins.' }
];

/** A link straight to one entry: a row that names a service opens that service. */
const entry = (entryId: string) => ({ type: 'entry', target: entryId });
/** An entry with an ID of its own, so that a row on Home can name it. The kit type leaves `entryId` out. */
type KitEntry = NonNullable<SiteKit['collections']>[number]['entries'][number];
const known = (entryId: string, fields: KitEntry): KitEntry => ({ ...fields, entryId }) as KitEntry;

export const ACCOUNTANT_KIT: SiteKit = siteKit(
  {
    id: 'accountant',
    name: 'Accountant',
    description:
      'For accountants and bookkeepers who serve freelancers and small businesses: leads with a service-led hero, routes by kind of client straight after it, then a services index with services as a collection, a three-stage onboarding, the team, FAQs and a consultation request form.',
    siteTypes: ['business'],
    variation: 'ledger',
    tags: ['accountant', 'accounting firm', 'bookkeeping', 'bookkeeper', 'tax returns', 'payroll', 'small business', 'professional services'],
    siteDescription: '{siteName} provides bookkeeping, payroll, year-end accounts and tax returns for independent and owner-managed businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} provides bookkeeping, payroll, year-end accounts and tax returns for independent and owner-managed businesses.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Accounting and bookkeeping',
          heading: 'Accounting for independent businesses',
          lead: 'We keep the books, run the payroll, file what is due and explain what the numbers mean. Freelancers are welcome too.',
          primaryLabel: 'Request a consultation',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          factsHeading: '',
          // The kit opens on what the firm does: the four services as one large index, each a way into them.
          facts: [
            { label: 'Bookkeeping', value: '', link: entry('en_bookkeeping') },
            { label: 'Accounts and tax', value: '', link: entry('en_accounts') },
            { label: 'Payroll', value: '', link: entry('en_payroll') },
            { label: 'Reports you can read', value: '', link: entry('en_reports') }
          ]
        }, { variant: { panel: 'index', layout: 'column' } }),
        // The kit routes by kind of client first: three cells across straight under the hero, on the muted ground, before
        // the numbered services index.
        b.place('features.grid', {
          eyebrow: 'Who we help',
          heading: 'Start with the kind of business you run',
          lead: 'The work looks different for a freelancer, a business with staff and a business in its first year. Pick the one that sounds like you.',
          items: [
            { icon: 'user', title: 'Freelancers and sole proprietors', tag: 'Bookkeeping, tax returns', description: 'Records, tax returns and a clear view of what you can take out of the business.', linkLabel: 'How we help', link: clientLink('freelancers') },
            { icon: 'users', title: 'Owner-managed businesses with staff', tag: 'Bookkeeping, payroll, accounts, reports', description: 'Monthly books, payroll, year-end accounts and a regular look at the numbers.', linkLabel: 'How we help', link: clientLink('owner-managed') },
            { icon: 'sprout', title: 'New and first-year businesses', tag: 'Set-up, bookkeeping, first accounts', description: 'Setting up your records properly from the start, and knowing what the first year asks of you.', linkLabel: 'How we help', link: clientLink('new-businesses') }
          ]
        }, { variant: { layout: 'default', tone: 'muted' } }),
        connected(
          b,
          'features.grid',
          { eyebrow: 'Services', heading: 'What we do for you', lead: 'Take one, or take them together. Each is agreed in writing before work starts.' },
          { variant: { layout: 'index' } },
          'services'
        ),
        b.place('content.steps', {
          eyebrow: 'Getting started',
          heading: 'Three stages from first call to a regular routine',
          lead: '',
          steps: [
            { title: 'A first conversation', description: 'About half an hour. We ask how the business runs and what you need, and you ask us anything.', outcome: 'Whether we can help, and how' },
            { title: 'An agreement in writing', description: 'What we will do, how often, who does what, and what it will cost. You read it and decide.', outcome: 'A written agreement to read and decide on' },
            { title: 'Setting up and settling in', description: 'We set up software and routines, take on the first month’s records, and check that everything works for you.', outcome: 'Software and a routine set up with you' }
          ],
          actionLabel: 'How getting started works',
          actionStyle: 'secondary',
          actionLink: pageLink('getting-started')
        }, { variant: { tone: 'inverse' } }),
        b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'The people who will look after your books',
          lead: 'You will know who to ask, and they will know your business.',
          people: PEOPLE
        }),
        b.place('faq.list', {
          eyebrow: 'Practical questions',
          heading: 'Before you get in touch',
          lead: '',
          items: QUESTIONS.slice(0, 4)
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Consultation',
          heading: 'Tell us about your business',
          lead: 'Request a consultation and tell us what you need. We will arrange a conversation to see how we can help.',
          primaryLabel: 'Request a consultation',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'Read all the questions',
          secondaryLink: pageLink('faqs'),
          note: 'We reply by email.'
        }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'who-we-help', title: 'Who we help', route: '/who-we-help/', description: 'The kinds of business {siteName} works with: freelancers, owner-managed businesses with staff, and new businesses.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Who we help', heading: 'Three kinds of business we work with', lead: 'Most of our clients fit one of these. If yours does not, ask: we will say whether we are the right firm.' }),
        b.place('content.media', {
          eyebrow: 'Freelancers and sole proprietors',
          heading: 'You are the business, and the paperwork is yours too',
          body: [
            'You do the work, send the invoices and, at some point in the year, deal with the tax return. What you want is for the records to be straightforward and the deadlines not to surprise you.',
            'We keep your records tidy, prepare your tax return from them, and explain in plain words where the figures come from.'
          ],
          points: [{ text: 'Regular bookkeeping, monthly or quarterly' }, { text: 'Tax return prepared and filed on your behalf' }, { text: 'A clear picture of what the business has earned' }],
          image: sampleImage('home-study'),
          actionLabel: '',
          linkLabel: 'What each service covers',
          link: collectionLink('services')
        }, { anchor: 'freelancers', variant: { layout: 'media-end' } }),
        b.place('content.media', {
          eyebrow: 'Owner-managed businesses with staff',
          heading: 'Payroll, books and accounts that run to a routine',
          body: [
            'Once you have people on the payroll, the routine matters. Someone has to run the pay, keep the books and prepare the accounts, and you need to see the numbers without chasing them.',
            'We agree a calendar with you, run it, and send a short report each month so that you know where things stand.'
          ],
          points: [{ text: 'Monthly bookkeeping and payroll' }, { text: 'Year-end accounts and tax returns' }, { text: 'A regular, plain-language report on the numbers' }],
          image: sampleImage('working-hands'),
          actionLabel: '',
          linkLabel: 'What each service covers',
          link: collectionLink('services')
        }, { anchor: 'owner-managed', variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'New and first-year businesses',
          heading: 'Set up the records properly once',
          body: [
            'The first year sets the habits. Which software, how you keep receipts, when you set money aside for tax: these are easier to decide at the start than to fix later.',
            'We help you set up a simple routine, keep the first year’s books, and prepare your first accounts, explaining each step as we go.'
          ],
          points: [{ text: 'Choosing and setting up accounting software' }, { text: 'A routine you can keep to' }, { text: 'First-year bookkeeping and accounts' }],
          image: sampleImage('ledger-desk'),
          actionLabel: '',
          linkLabel: 'What each service covers',
          link: collectionLink('services')
        }, { anchor: 'new-businesses', variant: { layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Not sure which one you are?', lead: 'Tell us how the business works now and we will say which kind of help fits.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'getting-started', title: 'Getting started', route: '/getting-started/', description: 'How becoming a client of {siteName} works, in three stages.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Getting started', heading: 'How becoming a client works', lead: 'Three stages, with nothing agreed until you have read it.' }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Three stages',
          lead: 'From the first call to a routine that runs on the dates we agree.',
          steps: [
            { title: 'A first conversation', description: 'We talk by phone or video. We ask how the business runs, how you keep your records now and what is worrying you. If we can help, we say what we would do. If we are not the right firm, we say that too.', outcome: 'Whether we can help, and how', duration: 'About half an hour' },
            { title: 'An agreement in writing', description: 'We send you a short agreement: the work we will do, how often, who does what, and what it will cost. Take your time. Nothing starts until you have said yes.', outcome: 'A written agreement to read and decide on' },
            { title: 'Setting up and settling in', description: 'We set up the software and agree how records reach us. We take on the first month together and check that the routine suits you. After that, you hear from us on the dates we agreed.', outcome: 'Software and a routine set up with you', duration: 'The first month' }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }),
        b.place(
          'layout.split',
          {},
          {
            variant: { tone: 'muted' },
            name: 'Before the first conversation',
            slots: {
              primary: [
                b.place('block.facts', {
                  heading: 'Useful to have to hand at the first conversation',
                  items: [
                    { label: 'The business', value: 'What it does, and whether it is a sole proprietorship, partnership or company' },
                    { label: 'Your records', value: 'How you keep them now, and which software you use, if any' },
                    { label: 'What is coming up', value: 'Any filing deadlines or payroll dates in the next few months' },
                    { label: 'What you want help with', value: 'Bookkeeping, payroll, accounts, tax returns, reports, or not sure yet' }
                  ]
                })
              ],
              secondary: [
                b.place('block.callout', {
                  eyebrow: '',
                  heading: 'Please keep sensitive details to yourself for now',
                  text: 'You do not need to send financial records, account numbers, passwords or identity numbers to make an enquiry. We will agree a secure way to share records once you are a client.',
                  actionLabel: ''
                })
              ]
            }
          }
        ),
        b.place('cta.banner', { eyebrow: '', heading: 'Ready for the first conversation?', lead: 'Request a consultation and tell us a little about the business. The conversation is where stage one begins.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'team', title: 'Team', route: '/team/', description: 'The people at {siteName} who will look after your books.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Team', heading: 'The people who look after your books', lead: 'A small practice, so you know who you are dealing with.' }),
        b.place('team.grid', { eyebrow: 'People', heading: 'Who you will work with', lead: '', people: PEOPLE }),
        b.place('content.text', {
          eyebrow: 'How we work',
          heading: 'One named person for each client',
          body: [
            'Every client has one person who knows the business and answers the questions. If that person is away, someone else on the team is briefed to cover.',
            'We explain what we are doing and why, in plain words, and we tell you early if something looks wrong.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Meet us for a conversation', lead: 'Request a consultation and tell us about the business.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Practical questions about working with {siteName}: who we help, how the first conversation works, pricing and documents.' }, (b) => [
        b.place('intro.page', { eyebrow: 'FAQs', heading: 'Practical questions', lead: 'What people usually ask before they get in touch.' }),
        b.place('faq.list', { eyebrow: '', heading: 'Working with us', lead: '', items: QUESTIONS }),
        b.place('cta.banner', { eyebrow: '', heading: 'Another question?', lead: 'Ask it when you request a consultation, or tell us in the form.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request a consultation with {siteName}: tell us which service you need and how big the business is.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Request a consultation', lead: 'Tell us which service you are interested in and a little about the business.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Your request',
          lead: 'We only need enough to arrange a conversation. Please do not include account numbers, passwords or identity numbers.',
          steps: [
            { title: 'We reply by email', text: 'To arrange a first conversation at a time that suits you.' },
            { title: 'A first conversation', text: 'About half an hour, by phone or video. We ask how the business runs and what you need, and you ask us anything.' },
            { title: 'An agreement in writing', text: 'What we will do, how often and what it will cost. Nothing starts until you have said yes.' }
          ],
          contacts: [
            { icon: 'mail', label: 'Email', value: 'hello@clearbrook.example', link: { type: 'email', target: 'hello@clearbrook.example' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0172', link: { type: 'tel', target: '+15550172' } }
          ],
          fields: [
            { group: 'Your details', label: 'Name', name: 'name', type: 'text', required: true },
            { label: 'Email', name: 'email', type: 'email', required: true },
            { label: 'Phone', name: 'phone', type: 'tel', required: false },
            { label: 'Business name', name: 'business', type: 'text', required: false },
            {
              group: 'What you need',
              label: 'Which services interest you?',
              name: 'services',
              type: 'checkboxes',
              required: true,
              options: [
                { label: 'Bookkeeping', value: 'bookkeeping' },
                { label: 'Annual accounts and tax returns', value: 'accounts-and-tax' },
                { label: 'Payroll', value: 'payroll' },
                { label: 'Management reports and planning', value: 'reports' },
                { label: 'Not sure yet', value: 'not-sure' }
              ]
            },
            {
              label: 'How many people work in the business?',
              name: 'size',
              type: 'select',
              required: true,
              placeholder: 'Choose one',
              options: [
                { label: 'Just me', value: 'solo' },
                { label: '2 to 10', value: '2-10' },
                { label: '11 to 50', value: '11-50' },
                { label: 'More than 50', value: '50-plus' }
              ]
            },
            {
              label: 'After our first email, how should we arrange the conversation?',
              name: 'reply',
              type: 'choice',
              required: false,
              options: [
                { label: 'By email', value: 'email' },
                { label: 'Call me', value: 'phone' }
              ]
            },
            { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, hint: 'For example, a deadline coming up or the software you use now.' }
          ],
          provider: 'endpoint',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Request a consultation',
          whatNext: 'We reply by email.',
          successMessage: 'Thank you. We have your request and will reply by email to arrange a conversation.',
          errorMessage: 'Your request did not send. Please try again, or email us directly.',
          privacyNotice: ['We use these details only to reply to your request. Our privacy notice, linked in the footer, says more.']
        })
      ]),
      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details you send through this site.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'Privacy notice', lead: 'What this website does with the details you send us.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Your request',
          body: [
            'When you send a request through this website, we receive the details you enter in the form. We use them to reply to you and to decide whether and how we can help.',
            'The form does not ask for passwords, identity numbers or financial records, and you should not send them. Once you are a client, we agree a secure way to share records.',
            'To ask what we hold about you, or to have it removed, email us at the address on the contact page.'
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/services/',
          kind: 'structured',
          hasBody: true,
          pageSize: 24,
          fields: SERVICE_FIELDS as never,
          description: 'Bookkeeping, annual accounts and tax returns, payroll, and management reports from {siteName}.',
          // The index lists the services in the order the Home page numbers them.
          archiveSort: { field: 'publishedAt', direction: 'asc' }
        },
        entryLayout: 'accountant-service-entry',
        archiveLayout: 'accountant-service-archive',
        inMenu: false,
        entries: [
          known('en_bookkeeping', {
            title: 'Bookkeeping',
            slug: 'bookkeeping',
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'Regular, accurate records kept up to date, so you can see where the business stands without waiting for year end.',
            values: {
              rhythm: 'Monthly or quarterly',
              facts: [
                { label: 'Suited to', value: 'Businesses with regular transactions and nobody to keep the books' },
                { label: 'Recurring support', value: 'Available monthly or quarterly' },
                { label: 'Useful for the first conversation', value: 'How you keep records now, the software you use, and a rough idea of monthly transactions' }
              ]
            },
            body: [
              '## What it covers',
              'We record sales, purchases and bank transactions, match them to receipts and invoices, and keep the books tidy in your accounting software. We work from the records you already keep, or help you set up a simpler way to keep them.',
              '## How it works',
              'You tell us how you like to work. Some clients send receipts and statements through a shared folder each month. Others prefer us to take over the day-to-day entries entirely. Either way, we agree a routine, a calendar and who does what before we start.',
              'When something is unclear, we ask. We do not guess at a transaction we cannot match to a record.',
              '## What you will see',
              'A short summary each month or quarter: what came in, what went out, what is outstanding, and any questions we still have about unclear items.',
              '## What it does not include',
              'Payroll, year-end accounts and tax returns are separate services, though many clients take them together. If you are behind with your bookkeeping, tell us at the first conversation and we will explain how we would catch up.'
            ].join('\n\n')
          }),
          known('en_accounts', {
            title: 'Annual accounts and tax returns',
            slug: 'accounts-and-tax-returns',
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'Year-end accounts and tax returns prepared from your records and filed on time, with questions asked early rather than late.',
            values: {
              rhythm: 'Once a year',
              facts: [
                { label: 'Suited to', value: 'Sole proprietors, partnerships and owner-managed companies' },
                { label: 'Recurring support', value: 'Available as a yearly service, with or without bookkeeping' },
                { label: 'Useful for the first conversation', value: 'Your year-end date, the type of business, and whether the last filing is complete' }
              ]
            },
            body: [
              '## What it covers',
              'We prepare your year-end accounts from your bookkeeping, and prepare and file the tax returns that go with them for your type of business.',
              '## How it works',
              'Before your year end we send a short checklist of what we will need. Once the year closes, we review the records, query anything that does not add up, and prepare draft accounts for you to read before anything is filed.',
              '## What we do not promise',
              'We prepare returns accurately from the records you give us, and we explain how each figure was reached. We do not promise a particular tax result: that depends on your circumstances and on the rules that apply to you.',
              '## If your records are incomplete',
              'We tell you what is missing and agree how to fill the gaps. You always see the accounts before they are filed.'
            ].join('\n\n')
          }),
          known('en_payroll', {
            title: 'Payroll',
            slug: 'payroll',
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Running payroll for you: pay runs, payslips and the filings that go with them, on the schedule you pay your people.',
            values: {
              rhythm: 'Every pay run',
              facts: [
                { label: 'Suited to', value: 'Businesses with employees, from the first hire' },
                { label: 'Recurring support', value: 'Available weekly, every two weeks or monthly' },
                { label: 'Useful for the first conversation', value: 'How many people you pay, how often, and what you use for payroll now' }
              ]
            },
            body: [
              '## What it covers',
              'We calculate pay, produce payslips, and prepare the payroll filings and payments that are due to the authorities.',
              '## How it works',
              'You send us changes by an agreed day each pay period: new starters, leavers, hours worked, and any one-off payments. We run the payroll and send it to you for approval, then issue payslips and prepare the filings.',
              '## What we need from you',
              'Accurate details for each employee, an approval from you before each run, and early notice of anything unusual.',
              '## Where it stops',
              'We do the calculations and filings from the information you give us. Decisions about contracts and employment terms stay with you, and for legal questions about employment we suggest you speak to an employment lawyer.'
            ].join('\n\n')
          }),
          known('en_reports', {
            title: 'Management reports and planning',
            slug: 'management-reports',
            draft: false,
            publishedAt: '2026-09-04',
            excerpt: 'A regular, plain-language report on the numbers, and a conversation about what they mean for the next few months.',
            values: {
              rhythm: 'Monthly',
              facts: [
                { label: 'Suited to', value: 'Owners who want to see the numbers regularly and talk them through' },
                { label: 'Recurring support', value: 'Available monthly or quarterly, alongside bookkeeping' },
                { label: 'Useful for the first conversation', value: 'The questions you would like the numbers to answer' }
              ]
            },
            body: [
              '## What it covers',
              'A short report from your up-to-date books: income, costs, what is owed to you and what you owe, and how the picture compares with earlier months.',
              '## How it works',
              'After each bookkeeping cycle we send the report and arrange a short call to go through it. You ask questions, we explain the figures, and together we note anything to act on.',
              '## What it is not',
              'It is not a forecast for lenders or investors, and it does not replace your own judgment about the business. It is a clear, regular view of where you are.'
            ].join('\n\n')
          })
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        ctaStyle: 'secondary',
        links: [
          { label: 'Services', link: collectionLink('services') },
          { label: 'Who we help', link: pageLink('who-we-help') },
          { label: 'Getting started', link: pageLink('getting-started') },
          { label: 'Team', link: pageLink('team') },
          { label: 'FAQs', link: pageLink('faqs') }
        ],
        ctaLabel: 'Request a consultation',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Bookkeeping, payroll, accounts and tax returns for independent and owner-managed businesses.',
        linksHeading: 'Work',
        links2Heading: 'Practice',
        links: [
          { label: 'Services', link: collectionLink('services'), column: '1' },
          { label: 'Who we help', link: pageLink('who-we-help'), column: '1' },
          { label: 'Getting started', link: pageLink('getting-started'), column: '1' },
          { label: 'Team', link: pageLink('team'), column: '2' },
          { label: 'FAQs', link: pageLink('faqs'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [
          { term: 'Email', label: 'hello@clearbrook.example', link: { type: 'email', target: 'hello@clearbrook.example' } },
          { term: 'Phone', label: '+1 555 0172', link: { type: 'tel', target: '+15550172' } }
        ],
        copyright: '© {year} {siteName}.',
        legal: [{ label: 'Privacy', link: pageLink('privacy') }]
      })
    ]
  }
);
