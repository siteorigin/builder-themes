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
 *   /report/                static page   A sample monthly note about the Parcel Union offer
 *   /journal/               collection    How the work gets done, in the team's words
 *   /search/, /privacy/     static pages  Footer links
 *
 * Menu: About, Sample report, Services, Case studies, Industries, Journal. The wordmark links home.
 * The header’s action leads to the discovery call request.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { journal } from './journal';
import { footerLinks, notice, utilityPages } from './practical';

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
      'A digital agency with a campaign across three formats, service and industry guides, case studies, a sample monthly report, a journal and a discovery call form.',
    variation: 'volt',
    siteTypes: ['business'],
    tags: ['reporting', 'journal', 'digital marketing', 'marketing agency', 'seo', 'ppc', 'paid ads', 'email marketing', 'analytics', 'case studies'],
    sampleSiteName: 'Good Measure',
    siteDescription: '{siteName} is a small digital marketing agency: search and content, paid media, email and lifecycle, and the reporting that ties them together.',
    pages: [
      kitPage({ key: 'home', title: 'Home', inMenu: false, route: '/', description: '{siteName}: search, paid media, email and measurement, planned together and on one page a month.' }, (b) => [
        // 1. The same pear on a phone, a poster and a bus, standing on the agency's lime over the whole first screen.
        b.place('hero.cutout', {
          eyebrow: '',
          heading: 'Marketing your finance team can follow',
          lead: 'Search, paid media and email. One page a month on what changed, what it cost and what to do next.',
          primaryLabel: 'Request a discovery call',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See a sample report',
          secondaryLink: pageLink('report'),
          image: sampleImage('gm-pears')
        }, { variant: { tone: 'brand' }, overrides: { media: { base: { objectPosition: '0% 0%' }, phone: { objectPosition: '45% 0%' } } } }),
        // 2. The four channels, stepping down the page in colour.
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'Three channels and a way to measure them',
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
          lead: 'By video or phone. You describe the problem, we say what we would look at first. Allow thirty minutes.',
          primaryLabel: 'Request a discovery call',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK
        }, { variant: { layout: 'strip' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} works, and the three people who do it.' }, (b) => [
        // The rule the agency is named for, over what is left of one campaign after a week outside.
        b.place('intro.page', {
          eyebrow: '',
          heading: 'If we cannot explain it, we do not run it',
          lead: '',
          image: sampleImage('gm-pieces'),
          phoneImage: sampleImage('gm-pieces-tall')
        }, { variant: { tone: 'brand', layout: 'named' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'One pear, and a reason for every place it went',
          body: [
            'The newspaper, because the shop’s regulars read it. The bag, because it walks past the other shops. The sticker, because it sits on the fruit. Nobody could give a reason for the banner on the motorway, so there was no banner on the motorway.',
            'That is the whole method. Every place you pay to be gets one sentence saying **why it is there**, and what would make us take it down. You own every account, and the monthly report is written to be read aloud.'
          ]
        }),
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
            actionLabel: 'Read a sample monthly note',
            actionLink: pageLink('report')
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
              { icon: 'x', title: 'Holding your accounts', description: 'You keep the ad, analytics and email accounts in your own name.', linkLabel: '', link: NO_LINK },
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
            { label: 'What are you trying to change?', name: 'challenge', type: 'textarea', required: true, placeholder: '', hint: 'A few sentences is plenty: what you sell, what is not working, what you have already tried.' }
          ],
          endpoint: '',
          accessKey: '',
          directHeading: 'Rather write?',
          details: [{ label: 'Email', value: 'hello@example.com', link: EMAIL }],
          actionNote: 'We reply within two working days with a few times for a call.',
          privacyNotice: notice('We use these details to prepare for your call and arrange a time.'),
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
      }),
      kitPage({
        key: 'report', title: 'Sample report', route: '/report/',
        description: 'A sample monthly note from {siteName}. See how a marketing decision is checked against the booking desk.'
      }, (b) => [
        b.place('portfolio.brief', {
          eyebrow: 'Sample monthly report', heading: 'Can the van take another booking?', headingLevel: 'h1',
          lead: 'One route, one offer and one decision for the next month.',
          body: ['Parcel Union is a fictional delivery business. This example shows the questions behind the figures. The booking desk would check the numbers before we put them in writing.'],
          drop: false,
          items: [
            { label: 'Account', value: 'Parcel Union' },
            { label: 'Period', value: 'July 2026' },
            { label: 'Prepared by', value: 'Sasha Brenner' },
            { label: 'Channel', value: 'Paid search' }
          ]
        }, { variant: { layout: 'strip', scale: 'title' } }),
        b.place('data.table', {
          eyebrow: '01 / Evidence', heading: 'Follow a booking back to the ad',
          lead: 'A request can be declined or moved. We count a confirmed collection once, on the date the depot accepts it.',
          rowHeaders: true, caption: 'Checks for the six-parcel offer',
          table: {
            columns: [
              { id: 'col_step', label: 'Step' },
              { id: 'col_record', label: 'Where we look' },
              { id: 'col_question', label: 'What to check' },
              { id: 'col_owner', label: 'Who signs off' }
            ],
            rows: [
              ['Search', 'Search terms', 'Did the advert run outside the delivery area?', 'Priya'],
              ['Visit', 'Offer page', 'Can a customer see which postcodes qualify?', 'Daniel'],
              ['Request', 'Booking form', 'Did the same person ask for two different days?', 'Sasha'],
              ['Collection', 'Depot diary', 'Which requests have a van and a time?', 'Route planner']
            ].map(([step, record, question, owner], i) => ({
              id: `row_${i + 1}`,
              cells: { col_step: [{ text: step }], col_record: [{ text: record }], col_question: [{ text: question }], col_owner: [{ text: owner }] }
            }))
          }
        }, { variant: { narrow: 'stack', tone: 'muted', density: 'compact' } }),
        b.place('content.text', {
          eyebrow: '02 / Decision', heading: 'Keep the postcode check.',
          body: [
            'The first page led with the size of the load. The second led with the postcodes on the route. The depot needs both details to say yes, but the postcode can save a customer filling in the rest of the form.',
            'Next month, lead with the postcodes. Ask the depot to flag requests it turns down and give the reason. Pause the advert for any route that fills up.'
          ],
          note: 'Review with the route planner before the next round of bookings.',
          actionLabel: 'Read the case studies', actionLink: collectionLink('cases')
        }, { variant: { tone: 'inverse', layout: 'end' } }),
        b.place('blog.featured', {
          eyebrow: 'Measurement notes', collection: '@collection:journal', category: 'measurement',
          showDate: true, showAuthor: true, showReadMore: true, readMoreLabel: 'Read the note'
        }, { variant: { panel: 'accent', layout: 'image-right' } }),
        b.place('cta.banner', {
          eyebrow: 'Discovery call', heading: 'Bring last month’s report.',
          lead: 'We’ll spend half an hour on the decision you need to make next.',
          primaryLabel: 'Ask for a time', primaryLink: pageLink('contact'), secondaryLabel: ''
        }, { variant: { layout: 'line' } })
      ]),
      ...utilityPages(EMAIL.target,
        'Your name, business, website and outline help us prepare for the call. We use your email to arrange it and send the notes afterwards. Keep passwords and customer records out of your message.')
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
              exampleLine: 'Sponsored by parcelunion.example',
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
            report: { type: 'link', label: 'Report', default: NO_LINK, description: 'A supporting report for this campaign. Leave blank to omit the link.' },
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
            campaignLine: { type: 'string', label: 'The line the campaign ran on (optional)', default: '', description: 'A few words from the advert, email or page itself. It stands under the picture.' },
            exampleNote: { type: 'string', label: 'Example note (shown beside the client’s name; leave empty for a real case)', default: '' }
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
              campaignLine: 'Your tulips can go in now.',
              stopped: [{ what: 'Till export' }, { what: 'Paper sign-ups' }, { what: 'Personal inbox' }],
              kept: 'One customer list',
              exampleNote: 'Fictional example'
            },
            body: [
              '## Permission first',
              'The three lists became one, and everyone on it without a clear yes was asked again. Adverts were left alone: there was nothing yet to point them at.',
              '## When to write',
              'The shop’s own year is the calendar: bulb week, the spring sale, the autumn planting weekend. Each plant label carries a short line and the address of its care guide, so the person holding the pot is the person who signs up.',
              'The manager runs it now, and checks the opening hours before every season.'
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
              campaignLine: 'Bring the shoebox.',
              stopped: [{ what: 'Blog' }, { what: 'News page' }, { what: 'Content calendar' }],
              kept: 'Ten plain answers',
              exampleNote: 'Fictional example'
            },
            body: [
              '## What people actually ask',
              'The partners already answer the same ten questions in every first meeting. Written down, those answers are the content: guides a worried freelancer can follow at midnight, each with one clear next step.',
              '## The next question',
              'The partners write down the next question a client asks them, and that is next month’s guide. Every enquiry says which guide came before it.'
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
              campaignLine: 'Six parcels. One van.',
              report: pageLink('report'),
              stopped: [{ what: 'Spare campaigns' }, { what: 'Duplicate adverts' }, { what: 'Open-ended spend' }],
              kept: 'One delivery offer',
              exampleNote: 'Fictional example'
            },
            body: [
              '## What fits in the van',
              'The route planner chose an offer the drivers could deliver. We built the same page twice. One version led with the size of the load, the other with the postcodes on the route.',
              '## When to stop',
              'When a route fills up, that advert stops. The monthly note sets out what we can check on the site and what only the depot can tell us.'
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
      },
      journal('Working notes from {siteName} on writing an offer, planning a test and reading the results.', [
        {
          title: 'What counts as a booking?',
          author: 'Sasha Brenner', date: '2026-11-24', subject: 'Measurement', picture: 'gm-workshop',
          excerpt: 'The booking desk and the website can both be right and still give you different totals.',
          body: [
            'Try this before the next monthly meeting. Put a blank booking slip on the table. Ask the people who run the site and the people who answer the phone when they would tick it off.',
            'On the site it might be the moment a customer asks for a slot. On the phone it might be the moment a driver confirms it. Now give the customer a new date. Does anyone tick the slip twice?',
            '## Put the definition on the page',
            'Our report has room under each figure for the event, the source and the person who checked it. A line marked “requests received” can sit beside “slots confirmed”. The space between those lines is a useful place to start asking questions.'
          ]
        },
        {
          title: 'A label that lives outdoors',
          author: 'Priya Raman', date: '2026-10-20', subject: 'Search', picture: 'gm-case-fieldstone',
          excerpt: 'A care guide for a garden centre gets its first reading beside a pot, on a phone, with one hand free.',
          body: [
            'We took a printout of the Fieldstone plant label into the yard. The path from label to page was short. The distance from the top of the page to the answer was another matter.',
            '## Start with the question in the yard',
            'The first screen gave a history of the nursery. Anyone looking at a plant with a dry patch on its leaves had to scroll past a photograph, a welcome and a list of opening hours.',
            'We moved the common questions to the top, in the words the staff hear on the shop floor. The photographer came back to take a close picture of a leaf. That picture earned its place next to the answer.'
          ]
        },
        {
          title: 'Write the last day first',
          author: 'Daniel Okafor', date: '2026-08-11', subject: 'Planning', picture: 'gm-board',
          excerpt: 'The first appointment in a new campaign diary is the one where we decide whether to stop.',
          body: [
            'The Parcel Union offer had a real limit. On some routes there was space in the van and on others there wasn’t. An ad could still look busy long after a round had filled up.',
            '## Who can call time?',
            'Before we wrote the page, we put the name of the route planner beside the end date on the board. She knew when a collection could still be promised. Priya knew which ads were running.',
            'In the final box we wrote the message a visitor would see if the round closed. That gave the person taking down the offer a page to put in its place.'
          ]
        }
      ])
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        ctaLabel: 'Request a call',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        legal: footerLinks(),
        siteName: '{siteName}',
        tagline: 'Search, paid media, email and measurement, on one plan, with one set of numbers.',
        contactHeading: 'Contact',
        contact: [{ label: 'Request a discovery call', link: pageLink('contact') }, { label: 'hello@example.com', link: EMAIL }],
        copyright: '© {year} {siteName}.',
        social: []
      })
    ]
  }
);
