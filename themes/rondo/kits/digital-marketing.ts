/**
 * Good Measure: a practical digital marketing agency. Rondo's kit for a business that sells strategy and delivery
 * across four channels and wants a discovery conversation. Fictional business, people and clients; no results,
 * figures, ratings or logos are stated anywhere, and each case leaves its result empty until an owner supplies one.
 *
 * Route plan (every route is exactly one thing):
 *   /                       static page   Home
 *   /services/              collection    Services (archive: tall blocks side by side); detail pages /services/<slug>/
 *   /case-studies/          collection    Case studies (archive: blocks of words and picture); /case-studies/<slug>/
 *   /industries/            collection    Industries (archive); detail pages /industries/<slug>/
 *   /about/                 static page   About
 *   /contact/               static page   Contact (the half hour by the clock, the enquiry form, five questions)
 * Menus (header and footer links are filled by the Builder, pages first, then the collections marked inMenu):
 *   Home, About, Contact, Services, Case studies, Industries. The header's action is "Book a call".
 *
 * Home order (spec ID 21): outcome proposition, service disciplines, example engagement, contextual evidence (cases,
 * then the measured panel in words, not numbers), industries, working process, team, discovery call.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

/** A secondary section (process, team, what you receive): its head a step down, so the work stays the page's lead. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.subhead') } } };
/** The same for a section with a lead: the lead drops to body size, so the head still leads it. */
const SECONDARY_SECTION = { ...SECONDARY_HEAD, lead: { base: { textStyle: tok('text.body') } } };

const EMAIL = { type: 'email', target: 'hello@example.com' };
const NO_LINK = { type: 'none', target: '' };

/** The four services as the enquiry form offers them. */
const SERVICE_NAMES = ['Search and content', 'Paid media', 'Email and lifecycle', 'Analytics'];
const choice = (label: string, i: number) => ({ id: `choice-${i + 1}`, label, value: label });

export const DIGITAL_MARKETING_KIT: SiteKit = siteKit(
  {
    id: 'digital-marketing',
    name: 'Good Measure',
    description:
      'For a digital marketing agency (SEO, paid ads, email and analytics): it leads with the services and the process, with case studies that describe the work before any figures, an industries index, an about page and a discovery-call form.',
    variation: 'volt',
    siteTypes: ['business'],
    tags: ['digital marketing', 'marketing agency', 'seo', 'ppc', 'paid ads', 'email marketing', 'analytics', 'case studies'],
    siteDescription: '{siteName} is a small digital marketing agency: search and content, paid media, email and lifecycle, and the reporting that ties them together.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: search, paid media, email and measurement, planned together and on one page a month.' }, (b) => [
        // 1. The same pear on a phone, a shelter and a bus, shown whole, and the agency's own advertisement beside them.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Marketing your finance team can follow',
          lead: 'Search, paid media and email. One page a month that says what each of them earned.',
          primaryLabel: 'Request a discovery call',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          image: sampleImage('gm-placements')
        }, { variant: { tone: 'brand', layout: 'advert' }, overrides: { container: { base: { 'var:copyShare': 5 } }, media: { base: { objectPosition: '50% 45%' } } } }),
        // 2. The four channels, stepping down the page in colour.
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'Four channels, one plan',
          lead: 'Most clients begin with one and add another when the first is steady.',
          items: [
            { icon: 'search', title: 'Search and content', description: 'Be the answer when someone nearby types the question.', linkLabel: 'How search works here', link: collectionLink('services') },
            { icon: 'megaphone', title: 'Paid media', description: 'Fewer campaigns, each with an aim and a date to switch it off.', linkLabel: 'How we buy media', link: collectionLink('services') },
            { icon: 'mail', title: 'Email and lifecycle', description: 'Letters to people who already bought, sent when they are useful.', linkLabel: 'How we write email', link: collectionLink('services') },
            { icon: 'chart-line', title: 'Analytics', description: 'Tracking that agrees with your till, in accounts you own.', linkLabel: 'How we count', link: collectionLink('services') }
          ]
        }, { variant: { layout: 'stair' } }),
        b.place(
          'stats.row',
          {
            eyebrow: 'How we keep score',
            heading: 'What gets measured, and who can check it',
            lead: 'A result appears in a case only once the client has checked the figures and agreed to publish them.',
            items: [
              { value: 'Before', unit: '', label: 'A written baseline', context: 'Enquiries, orders and sign-ups as your own records show them, noted before anything changes' },
              { value: 'Monthly', unit: '', label: 'A review and a one-page note', context: 'What moved against the baseline, what did not, and which page or campaign we change next' },
              { value: 'Yours', unit: '', label: 'Every figure checkable at its source', context: 'Analytics, ad and email accounts stay in your name, so you can check any number yourself' }
            ],
            note: ''
          },
          // Its values are words (principles, not figures), so they are set at section-heading size rather than the stat
          // scale the component keeps for real numbers, and the process below keeps the page's large numerals.
          { variant: { layout: 'three-columns', tone: 'inverse', opening: 'inset' }, overrides: { ...SECONDARY_SECTION, value: { base: { textStyle: tok('text.h2') } } } }
        ),
        b.place(
          'blog.posts',
          {
            eyebrow: 'Case studies',
            heading: 'The decisions behind three campaigns',
            lead: 'Fictional case studies, written the way we write a real one: where the work started, what changed and who did it.',
            collection: '@collection:cases',
            count: 3,
            columns: '3',
            imageShape: '3/2',
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: true
          },
          // The first case leads, the other two beside it: one case to read, two to compare.
          { variant: { layout: 'featured' } }
        ),
        // 4. Industries, as titles alone.
        b.place(
          'blog.posts',
          {
            eyebrow: 'Industries',
            heading: 'Three kinds of business we know well',
            lead: 'We work with owner-run businesses whose marketing grew by accident. These are the three kinds we see most, and the first thing we usually look at in each.',
            collection: '@collection:sectors',
            count: 3,
            showExcerpt: false,
            showDate: false,
            showAuthor: false,
            showCategories: false
          },
          { variant: { layout: 'text', opening: 'split' }, overrides: SECONDARY_SECTION }
        ),
        // 5. The discovery call.
        b.place('cta.banner', {
          eyebrow: 'Discovery call',
          heading: 'Thirty minutes on what is and is not working',
          lead: 'By video or phone. You describe the problem, we say what we would look at first. No deck, no obligation.',
          primaryLabel: 'Request a discovery call',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK
        }, { variant: { layout: 'strip' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} works, and the three people who do it.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'If we cannot explain it, we do not run it',
          lead: '{siteName} started because too many owner-run businesses were paying for marketing nobody could explain to them. So the three of us do the work, and then account for it.'
        }, { variant: { tone: 'brand', layout: 'block' } }),
        b.place(
          'content.media',
          {
            eyebrow: 'How we work',
            heading: 'It starts on a table, with cards',
            body: [
              'Every channel you pay for goes on the table as a card, with what it costs and what it brings in. Twenty minutes later everyone can see which card nobody can defend.',
              'The cards that stay become the plan: what we will do, **why that first**, and how we will know. When a plan changes, the reason goes in the same document.'
            ],
            points: [
              { text: 'You own every account: analytics, ads and email' },
              { text: 'We say so when something is not worth doing' },
              { text: 'Reports are written to be read aloud' }
            ],
            image: sampleImage('gm-workshop'),
            actionLabel: 'See the services',
            actionLink: collectionLink('services'),
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'Strategy, channels, numbers',
          lead: 'Three people, and the same three do the work.',
          people: [
            { portrait: sampleImage('gm-person-2'), name: 'Daniel Okafor', role: 'Founder and strategist', bio: 'Ran marketing for owner-run businesses before starting {siteName}. Leads the discovery calls and writes the plans.', link: NO_LINK },
            { portrait: sampleImage('gm-person-1'), name: 'Priya Raman', role: 'Channel lead', bio: 'Plans and runs paid media and email. Keeps a list of every test and the reason it was run.', link: NO_LINK },
            { portrait: sampleImage('gm-person-3'), name: 'Sasha Brenner', role: 'Analyst', bio: 'Sets up tracking and writes the monthly note. Distrusts any chart that cannot be read aloud.', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted', opening: 'inset' } }),
        b.place(
          'content.steps',
          {
            eyebrow: 'How an engagement runs',
            heading: 'Month by month, and you can leave after any of them',
            lead: 'Nothing here needs a contract longer than a month. We would rather earn the next month than lock it in.',
            steps: [
              { title: 'Discovery call', icon: 'phone', description: 'Thirty minutes. You describe the business and the problem; we ask what you have already tried and say honestly whether we are the right people.' },
              { title: 'Workshop and baseline', icon: 'clipboard-list', description: 'A half day with the people who touch marketing. We map the channels, record where things stand and agree what “working” would look like.' },
              { title: 'Plan and first move', icon: 'compass', description: 'A written plan for the first three months, with the first change chosen and the reason for choosing it.' },
              { title: 'Run and report', icon: 'chart-line', description: 'We do the work, you see every account, and a short monthly note says what changed, what we learned and what we will do next.' }
            ],
            // No action here: the discovery call is the page's closing field, one section down.
            actionLabel: '',
            actionLink: NO_LINK
          },
          // The steps in a row, so the home does not run the industries' ruled list straight into another.
          { variant: { tone: 'inverse' } }
        ),
        b.place(
          'features.grid',
          {
            eyebrow: 'What we will not do',
            heading: 'Four things we turn down',
            lead: '',
            items: [
              { icon: 'x', title: 'Promising a result', description: 'Nobody can honestly do it. We offer a baseline, a plan and honest reporting.', linkLabel: '', link: NO_LINK },
              { icon: 'x', title: 'Holding your accounts', description: 'Your analytics, ad and email accounts stay in your name from the first day.', linkLabel: '', link: NO_LINK },
              { icon: 'x', title: 'Marking up ad spend', description: 'You pay the platforms directly. Our fee is for the work, not a cut of the budget.', linkLabel: '', link: NO_LINK },
              { icon: 'x', title: 'Flattering reports', description: 'The monthly note includes what did not work, and what we are doing about it.', linkLabel: '', link: NO_LINK }
            ]
          },
          { variant: { layout: 'large' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'Say hello',
          heading: 'Talk first, propose second',
          lead: 'We will say what we would look at first, even if the answer is that you do not need us.',
          primaryLabel: 'Request a discovery call',
          primaryLink: pageLink('contact'),
          secondaryLabel: ''
        }, { variant: { layout: 'strip' } })
      ]),

      // Not in the menu: the header's action is the way here, so the row is not two routes to one page.
      kitPage({ key: 'contact', title: 'Contact', inMenu: false, route: '/contact/', description: 'Request a discovery call with {siteName}.' }, (b) => {
        // The half hour itself: what it is in one line, then what happens in each ten minutes of it.
        const opening = b.place(
          'intro.page',
          { eyebrow: 'Discovery call', heading: 'Thirty minutes.', lead: 'By video or phone, with Daniel, who writes the plans. Bring last month’s numbers.' },
          { variant: { tone: 'brand', layout: 'split' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } }, heading: { base: { textStyle: tok('text.h1') } } } }
        );
        const agenda = b.place(
          'stats.row',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { value: '0:00', unit: '', label: 'You talk', context: 'You describe the business, and what you spend on marketing now' },
              { value: '0:10', unit: '', label: 'We ask', context: 'We ask what you have tried and look at last month’s numbers together' },
              { value: '0:20', unit: '', label: 'We answer', context: 'We say what we would look at first, or that you do not need us' }
            ],
            note: ''
          },
          { variant: { layout: 'three-columns', tone: 'inverse' }, overrides: { root: { base: { paddingBlock: tok('space.xl') } }, value: { base: { textStyle: tok('text.display') } }, figure: { base: { paddingBlock: tok('space.md') } } } }
        );
        const form = b.place('contact.form', {
          eyebrow: '',
          heading: 'Ask for a time',
          lead: 'Never send logins or passwords. When work begins, you add us as a user.',
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'Business', name: 'business', type: 'text', required: true, placeholder: '' },
            { label: 'Website (optional)', name: 'website', type: 'url', required: false, placeholder: 'https://', hint: 'Leave it blank if you do not have one yet.' },
            { label: 'Which service interests you (optional)', name: 'service', type: 'select', required: false, placeholder: '', options: [...SERVICE_NAMES, 'Not sure yet'].map(choice) },
            { label: 'What are you trying to change', name: 'challenge', type: 'textarea', required: true, placeholder: '', hint: 'A few sentences is plenty: what you sell, what is not working, what you have already tried.' }
          ],
          endpoint: '',
          accessKey: '',
          directHeading: 'Rather write?',
          details: [{ label: 'Email', value: 'hello@example.com', link: EMAIL }],
          actionNote: 'We reply within two working days with a few times for a call.',
          submitLabel: 'Send my enquiry',
          successMessage: 'Thank you. We will reply within two working days with a few times for a call.',
          errorMessage: 'We could not confirm that your message arrived. Try again in a moment, or email us.'
        }, { overrides: { container: { base: { 'var:introShare': 4 } } } });
        return [
          opening,
          agenda,
          form,
          b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'What people ask before they write',
              lead: 'If yours is not here, ask it on the call.',
              items: [
                { question: 'Do you need logins to our accounts before we talk?', answer: [{ type: 'p', spans: [{ text: 'No. Last month’s numbers are enough for the call. When work begins you add us as users to accounts you own; passwords never need to travel in an email or a form.' }] }] },
                { question: 'Will you promise results?', answer: [{ type: 'p', spans: [{ text: 'No, and be wary of anyone who does. We promise a written baseline, a plan with reasons, and reporting that includes what did not work.' }] }] },
                { question: 'How is the work priced?', answer: [{ type: 'p', spans: [{ text: 'A monthly fee for the work, agreed after the discovery call and fixed for the quarter. Ad spend is separate, paid by you to the platforms and never marked up.' }] }] },
                { question: 'How long is an engagement?', answer: [{ type: 'p', spans: [{ text: 'Plans are written for three months and reviewed monthly. You can stop at the end of any month.' }] }] },
                { question: 'Can you work alongside our own team or another agency?', answer: [{ type: 'p', spans: [{ text: 'Yes. Many engagements are one discipline next to people who already do the rest. We will say in the plan who owns what.' }] }] }
              ]
            },
            { variant: { tone: 'muted' } }
          )
        ];
      })
    ],

    collections: [
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/services/',
          kind: 'structured',
          description: 'Search and content, paid media, email and lifecycle, and analytics from {siteName}.',
          fields: {
            channel: { type: 'string', label: 'Channel', default: '' },
            audience: { type: 'string', label: 'Who it is for', default: '' },
            scope: { type: 'string', label: 'What it covers', default: '' },
            nextStep: { type: 'string', label: 'Next step', default: '' },
            exampleFormat: {
              type: 'enum',
              label: 'Example: what it is',
              default: 'none',
              options: [
                { value: 'none', label: 'No example (show the picture)' },
                { value: 'search', label: 'A search result' },
                { value: 'advert', label: 'An advert' },
                { value: 'email', label: 'An email' },
                { value: 'event', label: 'A measured event' }
              ]
            },
            exampleLine: { type: 'string', label: 'Example: the line above', default: '', description: 'A web address, “Sponsored”, or who an email is from.' },
            exampleTitle: { type: 'string', label: 'Example: its title', default: '', description: 'The result’s title, the advert’s headline, the subject or the event’s name.' },
            exampleText: { type: 'string', label: 'Example: its text', default: '', multiline: true },
            exampleImage: { type: 'image', label: 'Example: its picture', default: { assetId: null, alt: '' }, description: 'For an advert or an email.' },
            exampleItems: {
              type: 'list',
              label: 'Example: what an event sends',
              itemLabel: 'Detail',
              titleField: 'name',
              default: [],
              fields: { name: { type: 'string', label: 'Name', default: '' }, what: { type: 'string', label: 'What it says', default: '' } }
            },
            exampleFoot: { type: 'string', label: 'Example: the last line', default: '', multiline: true, description: 'How the page opens, how the email ends, or the rule for an event.' },
            exampleCredit: { type: 'string', label: 'Example: whose it is', default: '' }
          },
          cardFields: ['channel', 'audience']
        },
        entryLayout: 'digital-marketing-service',
        archiveLayout: 'digital-marketing-services',
        inMenu: true,
        entries: [
          {
            title: 'Search and content',
            publishedAt: '2026-09-04',
            draft: false,
            excerpt: 'Pages, guides and local listings that answer what your customers already type into a search box.',
            featuredImage: sampleRef('gm-board'),
            values: {
              channel: 'Organic search',
              audience: 'Businesses whose customers already search for what they sell and cannot find them.',
              scope: 'A search audit, a page and keyword plan, briefs for what gets written, and editing of what goes live.',
              nextStep: 'A discovery call, then a written audit scope you can say yes or no to.',
              exampleFormat: 'search',
              exampleLine: 'ledgerandlamp.example › guides › first-meeting',
              exampleTitle: 'What should I bring to a first meeting with a bookkeeper?',
              exampleText: 'Bank statements, the shoebox of receipts and last year’s return, if you can find it. What each one is for, and what can wait.',
              exampleFoot: 'Bring the shoebox. Nobody sorts it first, and sorting it is our job.',
              exampleCredit: 'Made for Ledger & Lamp, a fictional bookkeeping practice.'
            },
            body: [
              '## What you get',
              'An audit that says what is blocking you, a plan listing pages to fix, pages to write and pages to retire, and a brief for each piece of writing. We can write it, or edit what you or your team writes.',
              '## How we work',
              'Start with the pages that already almost work. Fix those, then write new ones in the order that matches how your customers buy. Every change goes in a log with the reason beside it.'
            ].join('\n\n')
          },
          {
            title: 'Paid media',
            publishedAt: '2026-08-21',
            draft: false,
            excerpt: 'Search and social adverts with a budget you control, a reason for every campaign and a stop rule agreed in advance.',
            featuredImage: sampleRef('gm-campaign'),
            values: {
              channel: 'Paid search and paid social',
              audience: 'Teams with something to sell now and a budget they would like to stop guessing about.',
              scope: 'Account set-up or a rebuild, campaign structure, advert copy and landing page briefs, and weekly care of the account.',
              nextStep: 'A discovery call, then a review of any existing accounts with you in the room.',
              exampleFormat: 'advert',
              exampleLine: 'Sponsored · parcelunion.example',
              exampleTitle: 'Six parcels. One van.',
              exampleText: 'Send them together before noon and they travel together.',
              exampleImage: sampleImage('gm-case-parcelunion'),
              exampleCredit: 'Made for Parcel Union, a fictional parcel service.'
            },
            body: [
              '## What you get',
              'Campaigns built around a stated aim, adverts and landing page briefs, and a short note each week on what changed. You hold the ad accounts and the card; we hold a user seat.',
              '## How we work',
              'We agree a stop rule before launch: the point at which a campaign is paused rather than defended. Tests are written down before they run, so a result cannot be explained after the fact.'
            ].join('\n\n')
          },
          {
            title: 'Email and lifecycle',
            publishedAt: '2026-08-07',
            draft: false,
            excerpt: 'A customer list that is yours, consent that is recorded, and a small number of messages worth opening.',
            featuredImage: sampleRef('gm-letters'),
            values: {
              channel: 'Email, newsletter and automation',
              audience: 'Businesses with customers they could be writing to and a list kept in more than one place.',
              scope: 'List clean-up and consent, a sending calendar, templates, a welcome sequence, and the first few campaigns written with you.',
              nextStep: 'A discovery call, then a look at the lists and tools you already have.',
              exampleFormat: 'email',
              exampleLine: 'Fieldstone Garden Centre',
              exampleTitle: 'Your tulips can go in now',
              exampleText: 'You bought bulbs from us in September. The ground has cooled, so this is the week. Plant them three times as deep as they are tall, pointed end up, and leave them alone until spring.',
              exampleImage: sampleImage('gm-case-fieldstone'),
              exampleFoot: 'You get this because you asked us to remind you. One click stops it.',
              exampleCredit: 'Made for Fieldstone, a fictional garden centre.'
            },
            body: [
              '## What you get',
              'One list with a clear record of who agreed to hear from you, a calendar your team can keep to, and a set of templates that look like the business. A welcome sequence for new customers, written plainly.',
              '## How we work',
              'We begin with the list, because everything else depends on it. Then a calendar of fewer, better messages. We write the first campaigns beside you so your team learns the rhythm, then hand over or carry on, as you prefer.'
            ].join('\n\n')
          },
          {
            title: 'Analytics',
            publishedAt: '2026-07-24',
            draft: false,
            excerpt: 'Tracking that respects consent, set up once, and a single page that tells you what happened and what to do next.',
            featuredImage: sampleRef('gm-workshop'),
            values: {
              channel: 'Measurement',
              audience: 'Anyone who has analytics installed and could not explain what it is telling them.',
              scope: 'A tracking plan, consent-aware set-up, a short list of questions the business needs answered, and a reporting page built around them.',
              nextStep: 'A discovery call, then an account walk-through in which you stay logged in and we look over your shoulder.',
              exampleFormat: 'event',
              exampleLine: 'When somebody asks for a first meeting',
              exampleTitle: 'meeting_requested',
              exampleItems: [
                { id: 'item_1', name: 'guide_read', what: 'The guide they came from' },
                { id: 'item_2', name: 'partner', what: 'Which of the two partners they asked for' },
                { id: 'item_3', name: 'consent', what: 'Whether they agreed to be counted' }
              ],
              exampleFoot: 'Counted once, when the form says it was sent. No consent, no count.',
              exampleCredit: 'Made for Ledger & Lamp, a fictional bookkeeping practice.'
            },
            body: [
              '## What you get',
              'A tracking plan that names what is measured and why, a clean, consent-aware set-up, and one reporting page built from the three or four questions you actually need answered. No dashboard for its own sake.',
              '## How we work',
              'We start from the decisions, not the tools: what would you do differently if you knew this? Then we measure only what feeds a decision. Everything is documented, and the accounts are yours throughout.'
            ].join('\n\n')
          }
        ]
      },

      {
        key: 'cases',
        settings: {
          name: 'Case studies',
          singularName: 'Case study',
          route: '/case-studies/',
          kind: 'editorial',
          description: 'Fictional case studies from {siteName}: the baseline, the activity and who owned it. Results appear only when a client supplies them.',
          taxonomies: {
            categories: {
              label: 'Services used',
              terms: {
                search: { label: 'Search and content' },
                paid: { label: 'Paid media' },
                email: { label: 'Email and lifecycle' },
                analytics: { label: 'Analytics' }
              }
            }
          },
          fields: {
            period: { type: 'string', label: 'Period', default: '' },
            sector: { type: 'string', label: 'Sector', default: '' },
            baseline: { type: 'string', label: 'Baseline (what was true at the start, in words)', default: '', multiline: true },
            activity: { type: 'string', label: 'Activity (what was done)', default: '', multiline: true },
            pathOne: { type: 'string', label: 'The customer’s path: first step', default: '', description: 'Where the client’s customers start now, in a word or two. The index writes the steps across the page.' },
            pathTwo: { type: 'string', label: 'The customer’s path: second step', default: '' },
            pathThree: { type: 'string', label: 'The customer’s path: third step', default: '' },
            owner: { type: 'string', label: 'Who did what', default: '', multiline: true },
            result: { type: 'string', label: 'Result (only what the client has verified and agreed to publish)', default: '', multiline: true },
            stopped: {
              type: 'list',
              label: 'What we stopped',
              itemLabel: 'Thing stopped',
              titleField: 'what',
              default: [],
              fields: { what: { type: 'string', label: 'What it was', default: '' } }
            },
            kept: { type: 'string', label: 'The one thing we kept (a few words)', default: '' },
            exampleNote: { type: 'string', label: 'Example note (shown beside "Case study"; leave empty for a real case)', default: '' }
          },
          browse: { filters: ['terms.categories'] }
        },
        entryLayout: 'digital-marketing-case',
        archiveLayout: 'digital-marketing-cases',
        inMenu: true,
        entries: [
          {
            title: 'Fieldstone Garden Centre',
            terms: { categories: ['email', 'search'] },
            publishedAt: '2026-10-12',
            draft: false,
            authors: [{ credit: 'Priya Raman' }, { credit: 'Sasha Brenner' }],
            excerpt: 'One customer list instead of three, a seasonal email plan and a corrected local listing for a garden centre with a busy spring and a quiet autumn.',
            featuredImage: sampleRef('gm-case-fieldstone'),
            values: {
              period: 'March to September 2026',
              sector: 'Garden centres and independent retail',
              baseline: 'A customer list kept in three places, an email sent about once a year, and no record of which flyers or posts had brought anyone in.',
              activity: 'Asked every address for consent again, fixed the opening hours, and put a tracked care-guide link on each plant label.',
              pathOne: 'Plant label',
              pathTwo: 'Care guide',
              owner: 'Priya Raman ran email and listings. Sasha Brenner set up tracking. The garden centre’s manager approved every message before it went out.',
              result: '',
              stopped: [{ what: 'The till export' }, { what: 'The paper sign-up sheet' }, { what: 'The manager’s inbox' }],
              kept: 'One customer list',
              exampleNote: 'Fictional example'
            },
            body: [
              'Fieldstone is a fictional, family-run garden centre, and this is a demonstration case written the way we would write a real one.',
              '## What we found first',
              'Spring brought the crowds and autumn brought almost nobody. The customer list lived in a till export, a paper sign-up sheet and the manager’s personal inbox. Nothing recorded who had agreed to hear from the shop.',
              '## What we decided',
              'We chose three things in order: one list, one calendar, one honest listing. Adverts were left alone, because there was nothing yet to point them at.',
              '## How the work ran',
              'The lists were merged and anyone without a clear consent was asked again. A calendar of emails covered the year, each tied to something the shop already did: bulb week, the spring sale, the autumn planting weekend. Plant labels carried a short line and a web address for the care guide.',
              '## Who runs it now',
              'The garden centre runs the calendar itself, and checks its listing and opening hours each spring before the season starts.'
            ].join('\n\n')
          },
          {
            title: 'Ledger & Lamp',
            terms: { categories: ['search', 'analytics'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Daniel Okafor' }, { credit: 'Sasha Brenner' }],
            excerpt: 'Every client came by recommendation, so the partners’ most common first-meeting questions became jargon-free guides for people searching for a bookkeeper.',
            featuredImage: sampleRef('gm-case-ledgerlamp'),
            values: {
              period: 'January to June 2026',
              sector: 'Bookkeeping and professional services',
              baseline: 'A five-page website that described the practice and nothing else. Clients arrived by recommendation only, and nobody had written down the questions they ask in the first meeting.',
              activity: 'Interviewed the partners, ranked the questions by how often they come up, and tracked which guide each enquiry came from.',
              pathOne: 'Search',
              pathTwo: 'First-meeting guide',
              pathThree: 'Enquiry',
              owner: 'Daniel Okafor planned the content. The partners chose which questions to answer first and wrote the first drafts. Sasha Brenner set up the tracking plan and the monthly note.',
              result: '',
              stopped: [{ what: 'The blog' }, { what: 'The news page' }, { what: 'The calendar of big ideas' }],
              kept: 'Ten questions, answered',
              exampleNote: 'Fictional example'
            },
            body: [
              'Ledger & Lamp is a fictional two-partner bookkeeping practice, used here to show how we plan content for a service business.',
              '## What we found first',
              'Every client came by recommendation. That worked until a partner went on leave and the enquiries slowed to nothing. The website said who they were and not what they could explain.',
              '## What we decided',
              'The partners already answer the same ten questions in every first meeting. Those answers, written down, would be the content. No blog, no news page, no calendar of “thought leadership”.',
              '## How the work ran',
              'We interviewed the partners, wrote the questions into a plan and edited their drafts into guides a worried freelancer could follow at midnight. Each guide ends on one clear next step. Enquiries from each page were tracked from day one.',
              '## The next guide',
              'The partners add a guide a month, written from the next question a client asks in a first meeting.'
            ].join('\n\n')
          },
          {
            title: 'Parcel Union',
            terms: { categories: ['paid', 'analytics'] },
            publishedAt: '2026-07-14',
            draft: false,
            authors: [{ credit: 'Priya Raman' }, { credit: 'Daniel Okafor' }],
            excerpt: 'A paid search account of dozens of campaigns with no stated aim, cut back to the one offer the business could fulfil, with a stop rule for each advert written before it ran.',
            featuredImage: sampleRef('gm-case-parcelunion'),
            values: {
              period: 'April to July 2026',
              sector: 'Delivery and subscription services',
              baseline: 'An account of dozens of campaigns with no stated aim, one landing page for every advert, and a monthly budget nobody could justify line by line.',
              activity: 'Closed most of the account, wrote the landing page twice to test one against the other, and set every end date before the start.',
              pathOne: 'Advert',
              pathTwo: 'One landing page',
              pathThree: 'Booking',
              owner: 'Priya Raman rebuilt and ran the account. Daniel Okafor wrote the landing page briefs and the stop rules. The operations lead at Parcel Union decided which offer to lead with.',
              result: '',
              stopped: [{ what: 'Dozens of campaigns' }, { what: 'One page for every advert' }, { what: 'The unexplained budget' }],
              kept: 'One offer, with a stop rule',
              exampleNote: 'Fictional example'
            },
            body: [
              'Parcel Union is a fictional parcel consolidation service. This case shows how we approach a paid media account that has grown by accident.',
              '## What we found first',
              'Dozens of campaigns, each created for a good reason at the time, none with a stated aim. Every advert pointed at the same page. When the budget was questioned, no one could say what any of it was for.',
              '## What we decided',
              'We would do less. One offer, the one operations could fulfil reliably, and a single question for each campaign: what would make us turn it off?',
              '## How the work ran',
              'We paused most of the account in stages, rebuilt around the chosen offer and wrote the stop rules before launch. Two versions of the landing page were drawn on paper first, then built, so the test was about the message and not the layout.',
              '## When it stops',
              'Each campaign runs until its stop rule, and the monthly note says which rule came closest to being used.'
            ].join('\n\n')
          }
        ]
      },

      {
        key: 'sectors',
        settings: {
          name: 'Industries',
          singularName: 'Industry',
          route: '/industries/',
          kind: 'structured',
          description: 'The kinds of business {siteName} works with, the problem each usually has and where we start.',
          fields: {
            shortName: { type: 'string', label: 'Sector', default: '', description: 'The sector in a word or two, shown beside "Industry" at the top of its page.' },
            problem: { type: 'string', label: 'The usual problem', default: '', multiline: true },
            firstMove: { type: 'string', label: 'Where we start', default: '', multiline: true },
            services: { type: 'string', label: 'Services that usually apply', default: '', multiline: true }
          },
          cardFields: ['shortName'],
        },
        entryLayout: 'digital-marketing-sector',
        archiveLayout: 'digital-marketing-sectors',
        inMenu: true,
        entries: [
          {
            title: 'Garden centres and shops',
            featuredImage: sampleRef('gm-case-fieldstone'),
            publishedAt: '2026-09-18',
            draft: false,
            excerpt: 'Busy seasons, thin shoulders and a customer list scattered between the till and somebody’s inbox.',
            values: {
              shortName: 'Retail',
              problem: 'Trade arrives in bursts, so marketing happens in bursts too. The customer list is spread between the till, a sign-up sheet and personal email.',
              firstMove: 'Bring the lists together with consent recorded, then plan a calendar that follows the shop’s own year.',
              services: 'Email and lifecycle, then search and content for local listings.'
            },
            body: [
              '## What we usually find',
              'A good shop with a loyal local following and no way of writing to them. Opening hours that differ between the website, the listing and the door.',
              '## What we do first',
              'We tidy what exists before adding anything. One list, one set of facts about the business, and one calendar that follows the seasons the shop already works to.'
            ].join('\n\n')
          },
          {
            title: 'Accountants and advisers',
            featuredImage: sampleRef('gm-case-ledgerlamp'),
            publishedAt: '2026-08-30',
            draft: false,
            excerpt: 'Clients who arrive by recommendation, a website that says who you are and not what you can explain.',
            values: {
              shortName: 'Professional services',
              problem: 'Work arrives by recommendation, so it stops when a partner is away. The website describes the firm and does not answer the questions clients ask first.',
              firstMove: 'Write down the ten questions asked in every first meeting, and turn the answers into pages worth finding.',
              services: 'Search and content, then analytics so enquiries can be traced to a page.'
            },
            body: [
              '## What we usually find',
              'Expert people who are poor at advertising themselves, and a website last edited when the firm moved offices.',
              '## What we do first',
              'We interview the partners. The questions clients ask are the content plan, and it is nearly always better than anything a marketing workshop would invent.'
            ].join('\n\n')
          },
          {
            title: 'Delivery and logistics',
            featuredImage: sampleRef('gm-case-parcelunion'),
            publishedAt: '2026-08-02',
            draft: false,
            excerpt: 'An advertising account that grew by accident, and a promise operations may not be able to keep.',
            values: {
              shortName: 'Logistics',
              problem: 'Campaigns multiply faster than anyone can explain them, and what the adverts promise is not always what operations can deliver.',
              firstMove: 'Choose the one offer operations can keep, rebuild the account around it, and agree when each campaign gets turned off.',
              services: 'Paid media, then analytics.'
            },
            body: [
              '## What we usually find',
              'Several accounts, many campaigns, one landing page, and a monthly spend that no one wants to be the first to question.',
              '## What we do first',
              'We pause what has no stated aim, then rebuild around a single offer. The first test is always about the message, never the layout.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        ctaLabel: 'Book a call',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Search, paid media, email and measurement, on one plan, with one set of numbers.',
        contactHeading: 'Contact',
        contact: [{ label: 'Request a discovery call', link: pageLink('contact') }, { label: 'hello@example.com', link: EMAIL }],
        copyright: '© {year} {siteName}.',
        legal: [],
        social: []
      })
    ]
  }
);
