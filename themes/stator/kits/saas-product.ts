/**
 * The SaaS product kit: a site for a team software product, shown with Taskline, an invented project board.
 *
 * Route plan: Home `/`, Features `/features/` (a page listing the Feature collection, whose entries are pages at
 * `/feature/<slug>/`), Pricing `/pricing/`, Workflows `/workflows/` (written examples, whose entries are pages at
 * `/workflow/<slug>/`), FAQs `/faq/` and Contact `/contact/`. The Features and Workflows pages are ordinary pages, so
 * the design above their lists is the kit's; the collections have entry pages and no archive of their own.
 *
 * Nothing here is proof: no customers, ratings or counts. Prices are placeholders to be replaced with the owner's own.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { checks, paragraphs } from '../rich';

const FEATURES = '@collection:features';
const WORKFLOWS = '@collection:workflows';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} keeps a small team’s tasks, owners and dates on one board, with a timeline, reviews and a weekly summary.';
const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** The plans every plan list in the kit shows, in the one wording. Each paid plan has both rates: billed yearly costs a
 * quarter less than billed monthly, and every placement (the switch, the comparison, the FAQ) says which it shows. */
const PLANS = [
  { name: 'Starter', monthly: '$0', annual: '$0', description: 'For a small team getting its first projects in order.', badge: '', features: checks('Unlimited projects and tasks', 'Board, list and timeline views', 'Comments and attachments', 'Email reminders'), actionLabel: 'Start free', actionLink: pageLink('contact') },
  { name: 'Team', monthly: '$12', annual: '$9', description: 'For teams that plan ahead and review each other’s work.', badge: 'Recommended', features: checks('Everything in Starter', 'Reviews and approvals', 'Weekly summary by email', 'Guests with limited access'), actionLabel: 'Start 14-day trial', actionLink: pageLink('contact') },
  { name: 'Business', monthly: '$24', annual: '$18', description: 'For organisations that need control over who sees what.', badge: '', features: checks('Everything in Team', 'Single sign-on', 'Audit log', 'Priority support'), actionLabel: 'Talk to us', actionLink: pageLink('contact') }
];
const FREE_NOTE = 'free for up to 5 members';
/** A plan as the comparison shows it: the monthly rate (the switch's default), with the billing named beside it. */
const comparePlan = (p: (typeof PLANS)[number]) => ({ name: p.name, price: p.monthly, period: p.monthly === '$0' ? 'up to 5 members' : 'per member a month, billed monthly', actionLabel: p.actionLabel, actionLink: p.actionLink });

export const SAAS_PRODUCT_KIT: SiteKit = siteKit(
  {
    id: 'saas-product',
    name: 'SaaS product',
    description: 'A software product site: a hero over the product, features with their own pages, pricing with a comparison, written example workflows, questions and contact.',
    siteTypes: ['product', 'business'],
    tags: ['saas', 'software', 'product', 'app', 'subscription', 'startup', 'pricing'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.screenshot', {
          eyebrow: 'Project coordination for small teams',
          heading: 'Plan the work. See where it stands.',
          lead: '{siteName} keeps tasks, owners and dates on one board, so a team of five knows what is next without another meeting.',
          primaryLabel: 'See pricing',
          primaryLink: pageLink('pricing'),
          secondaryLabel: 'Tour the features',
          secondaryLink: pageLink('features'),
          image: sampleImage('taskline-hero'),
          frameTitle: '',
          caption: 'A board with invented sample tasks.'
        }),
        b.place('features.alternating', {
          eyebrow: 'What it does',
          heading: 'From plan to review',
          lead: 'Plan the dates, do the work, get it approved. Each step happens where the task lives.',
          items: [
            { eyebrow: 'Timeline', title: 'See the whole plan on one line', text: 'Tasks sit on a timeline with their dependencies. Move one, and everything that waits on it moves too.', image: sampleImage('taskline-timeline'), linkLabel: 'Explore all features', link: pageLink('features') },
            { eyebrow: 'Tasks', title: 'Everything about a task, in the task', text: 'The owner, the date, the checklist, the files and the discussion live in one panel, not across five tools.', image: sampleImage('taskline-task'), linkLabel: '', link: NO_LINK, side: 'start', phoneCrop: 'end' },
            { eyebrow: 'Review', title: 'Ask for a review without a meeting', text: 'Send work to a person, get an approval or a short list of changes back, and see what is still waiting.', image: sampleImage('taskline-review'), linkLabel: '', link: NO_LINK }
          ]
        }),
        b.place('content.steps', {
          eyebrow: 'A week in {siteName}',
          heading: 'Who decides what, and when',
          lead: 'A week of handoffs, so nobody has to ask where things stand.',
          steps: [
            { icon: 'calendar', title: 'Monday: the lead sets the week', description: 'A task leaves Backlog once it has an owner and a date, so everything past Backlog has both.' },
            { icon: 'list-checks', title: 'Midweek: owners hand off', description: 'A blocked task names who it waits on, and lands on that person’s list.' },
            { icon: 'circle-check', title: 'Friday: reviewers sign off', description: 'Approvals and change requests close the week, and the summary goes to everyone.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, muted),
        b.place('content.media', {
          eyebrow: 'Weekly summary',
          heading: 'A summary you do not have to write',
          body: ['Every Friday afternoon {siteName} writes up the week from the board itself, so nobody has to chase updates for a status meeting.'],
          points: [{ text: 'Finished, in progress and blocked, counted by project' }, { text: 'What slipped to next week, with its owner' }, { text: 'Sent by email on Friday afternoon, or read in the app' }],
          image: sampleImage('taskline-weekly'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'See the features',
          link: pageLink('features')
        }, { variant: { layout: 'media-end' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you start',
          lead: 'Short answers. The FAQs page has the rest.',
          items: [
            { question: 'Can I try it before paying?', answer: paragraphs('Yes. The Starter plan is free for up to five members, and the Team plan has a 14-day trial.') },
            { question: 'Who is it for?', answer: paragraphs('Teams of about three to thirty people who plan work in weeks, not years.') },
            { question: 'Can I move my tasks in?', answer: paragraphs('You can import tasks from a CSV file. Dates, owners and checklists come with them.') }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'See which plan fits your team', lead: 'Three plans, one comparison, no surprises at renewal.', primaryLabel: 'See pricing', primaryLink: pageLink('pricing'), secondaryLabel: 'Contact us', secondaryLink: pageLink('contact') }, dark)
      ]),
      kitPage({ key: 'features', title: 'Features', route: '/features/', description: 'What {siteName} does: boards, timelines, reviews and a weekly summary.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Features', heading: 'Four parts, one workspace', lead: 'Plan, track, review and report in one place. Open any part for the detail; the screens show an invented sample project.' }),
        b.place('blog.posts', { collection: FEATURES, heading: '', eyebrow: '', count: 8, columns: '2', showDate: false, showAuthor: false, showReadMore: true, readMoreLabel: 'Read more' }, { variant: { layout: 'grid' } }),
        b.place('tabs.showcase', {
          eyebrow: 'In the app',
          heading: 'Four screens you will use every day',
          tabs: [
            { label: 'Board', icon: 'layout-grid', heading: 'Where the week lives', copy: paragraphs('Columns for each stage, cards for each task with its owner and date. A blocked card says who it waits on.'), actionLabel: '', actionLink: NO_LINK, image: sampleImage('taskline-board-tab') },
            { label: 'Timeline', icon: 'calendar-days', heading: 'Where the plan lives', copy: paragraphs('Bars for each task across the weeks, with dependencies drawn between them.'), actionLabel: '', actionLink: NO_LINK, image: sampleImage('taskline-timeline-tab') },
            { label: 'Review', icon: 'clipboard-check', heading: 'Where work gets approved', copy: paragraphs('Everything waiting on you in one queue, with the note and the decision side by side.'), actionLabel: '', actionLink: NO_LINK, image: sampleImage('taskline-review-tab') },
            { label: 'Summary', icon: 'chart-bar', heading: 'Where the week ends', copy: paragraphs('Finished, in progress and blocked, by project, ready to read or email.'), actionLabel: '', actionLink: NO_LINK, image: sampleImage('taskline-weekly-tab') }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Ready to look at the plans?', lead: 'Compare what each includes.', primaryLabel: 'See pricing', primaryLink: pageLink('pricing'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Plans for {siteName}, with a comparison of what each includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Pricing', heading: 'Plans that grow with the team', lead: 'Start free. Pay per member when you need reviews, guests or control. Prices here are placeholders: replace them with your own.' }),
        b.place('pricing.toggle', { eyebrow: '', heading: '', lead: 'Prices are per member. The switch changes the amounts to the billing period you choose.', plans: PLANS.map((p) => ({ name: p.name, description: p.description, badge: p.badge, monthlyPrice: p.monthly, monthlyNote: p.monthly === '$0' ? FREE_NOTE : 'per member, billed monthly', annualPrice: p.annual, annualNote: p.annual === '$0' ? FREE_NOTE : 'per member a month, billed annually', features: p.features, actionLabel: p.actionLabel, actionLink: p.actionLink })) }),
        b.place('pricing.compare', {
          eyebrow: 'Compare',
          heading: 'What each plan includes',
          lead: `Projects, tasks and the three views are on every plan. Reviews, guests and admin controls arrive as you move up. This table shows monthly billing; the switch above shows the yearly rates.`,
          planOne: comparePlan(PLANS[0]),
          planTwo: comparePlan(PLANS[1]),
          planThree: comparePlan(PLANS[2]),
          planFour: { name: '', price: '', period: '', actionLabel: '', actionLink: NO_LINK },
          highlightLabel: 'Recommended',
          features: [
            { feature: 'Projects and tasks', detail: '', one: 'text', oneNote: 'Unlimited', two: 'text', twoNote: 'Unlimited', three: 'text', threeNote: 'Unlimited', four: 'text', fourNote: '' },
            { feature: 'Board, list and timeline views', detail: '', one: 'included', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
            { feature: 'Members', detail: 'People who can be given tasks', one: 'text', oneNote: 'Up to 5', two: 'text', twoNote: 'Unlimited', three: 'text', threeNote: 'Unlimited', four: 'text', fourNote: '' },
            { feature: 'Reviews and approvals', detail: '', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
            { feature: 'Weekly summary by email', detail: '', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
            { feature: 'Guests', detail: 'People outside the team, with limited access', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
            { feature: 'Single sign-on and audit log', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
            { feature: 'Support', detail: '', one: 'text', oneNote: 'Help centre', two: 'text', twoNote: 'Email', three: 'text', threeNote: 'Priority email', four: 'text', fourNote: '' }
          ],
          note: 'Placeholder plans and prices. Replace them with your own before publishing.'
        }, { variant: { tone: 'muted', highlight: 'two' } }),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: 'Questions about pricing',
          items: [
            { question: 'What does a member mean?', answer: paragraphs('A member is a person who can be given tasks. Guests do not count as members.') },
            { question: 'Can I change plan later?', answer: paragraphs('Yes. Changes apply from the next billing period, and a plan you leave stops being charged then.') },
            { question: 'Is there a discount for yearly billing?', answer: paragraphs('Yes. Billed yearly, each paid plan costs a quarter less than billed monthly: Team is $9 a member a month instead of $12.') }
          ]
        })
      ]),
      kitPage({ key: 'workflows', title: 'Workflows', route: '/workflows/', description: 'Written examples of how a small team could run its week in {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Workflows', heading: 'Two ways to run a week', lead: 'These are written examples, not customer stories: a way a team could set the product up, step by step.' }),
        b.place('blog.posts', { collection: WORKFLOWS, heading: '', eyebrow: '', count: 6, showDate: false, showAuthor: false, readMoreLabel: 'Read the example' }, { variant: { layout: 'image-left' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Try one on your own board', lead: 'Start on the free plan and set up a board the same way.', primaryLabel: 'See pricing', primaryLink: pageLink('pricing'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'faq', title: 'FAQs', route: '/faq/', description: 'Answers about {siteName}: plans, data, imports and support.' }, (b) => [
        b.place('intro.page', { eyebrow: 'FAQs', heading: 'Questions, answered plainly', lead: 'If something is missing, ask us.' }),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: '',
          items: [
            { question: 'Is there a free plan?', answer: paragraphs('Yes. Starter is free for up to five members and has no time limit.') },
            { question: 'How does the 14-day trial work?', answer: paragraphs('You start on the Team plan with every feature. At the end you choose a plan or drop back to Starter. We ask for no payment details to start.') },
            { question: 'Can I import from a spreadsheet?', answer: paragraphs('Yes. Import a CSV file with a title, an owner, a due date and a status for each task.') },
            { question: 'Can people outside the team see a project?', answer: paragraphs('On the Team and Business plans, you can invite guests to a project. They see only what you share with them.') },
            { question: 'Where is my data kept?', answer: paragraphs('Say here where the product stores data and how people can export or delete theirs. This is a placeholder: write your own answer.') },
            { question: 'How do I reach support?', answer: paragraphs('Use the contact page. Business plan members get a priority queue.') }
          ],
          structuredData: true
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Still have a question?', lead: 'Write to us and a person will reply.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}: sales, support and general questions.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Talk to a person', lead: 'Questions about plans, imports or anything else. Tell us what you are trying to do.' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Ways to reach us',
          items: [
            { icon: 'mail', label: 'Sales and plans', value: 'sales@taskline.example', link: { type: 'email', target: 'sales@taskline.example' } },
            { icon: 'life-buoy', label: 'Support', value: 'support@taskline.example', link: { type: 'email', target: 'support@taskline.example' } }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
      ])
    ],
    collections: [
      {
        key: 'features',
        settings: {
          name: 'Features',
          singularName: 'Feature',
          route: '/feature/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: { availability: { type: 'string', label: 'Available on', default: '' } },
          taxonomies: { categories: { label: 'Parts', terms: { plan: { label: 'Plan' }, track: { label: 'Track' }, review: { label: 'Review' } } } }
        },
        entryLayout: 'detail',
        entries: [
          {
            title: 'A board that stays current',
            terms: { categories: ['plan'] },
            publishedAt: '2026-01-08',
            draft: false,
            excerpt: 'Columns for each stage and a card for each task. Move a card and its status, date and notifications follow.',
            featuredImage: sampleRef('taskline-board-focus'),
            values: { availability: 'Every plan' },
            body: ['A board is the quickest way to see where work stands. Each column is a stage; each card is a task with one owner and one date.', '## Stages you name', 'Use the stages your team already uses, or start with Backlog, This week, In review and Done.', '## One owner per task', 'A card shows who has the task and when it is due, so a glance answers who is on it.', '## Moving a card', 'Dragging a card changes its status, and anyone following the task is told.'].join('\n\n')
          },
          {
            title: 'A timeline with dependencies',
            terms: { categories: ['plan'] },
            publishedAt: '2026-01-07',
            draft: false,
            excerpt: 'Tasks as bars across the weeks, with the order they depend on drawn between them.',
            featuredImage: sampleRef('taskline-timeline-focus'),
            values: { availability: 'Every plan' },
            body: ['The timeline shows the same tasks as the board, laid across weeks.', '## Dependencies', 'Say that one task waits for another and the timeline draws it. Move the first and the second moves with it.', 'In the picture, Build pricing page waits on Homepage hero design. The hero design moved two days later, and the pricing page moved with it; its first dates still show as an outline.', '## Today', 'A marker shows where the week stands, so slipping tasks are easy to see.'].join('\n\n')
          },
          {
            title: 'Reviews inside the task',
            terms: { categories: ['review'] },
            publishedAt: '2026-01-06',
            draft: false,
            excerpt: 'Send work to a person, and get an approval or a short list of changes back.',
            featuredImage: sampleRef('taskline-review-focus'),
            values: { availability: 'Team and Business plans' },
            body: ['Ask for a review from the task itself.', '## What the reviewer sees', 'The task, its files and its discussion, with two actions: approve, or request changes with a comment.', '## The queue', 'Everything waiting on you, and everything you are waiting on, appears in one list.'].join('\n\n')
          },
          {
            title: 'A weekly summary',
            terms: { categories: ['track'] },
            publishedAt: '2026-01-05',
            draft: false,
            excerpt: 'What finished, what is in progress and what is blocked, by project, every Friday.',
            featuredImage: sampleRef('taskline-weekly-focus'),
            values: { availability: 'Team and Business plans' },
            body: ['The summary is written from the work itself, so nobody has to compile it.', '## What it lists', 'Finished work, work in progress and blocked work, then the tasks moved to next week.', '## Where you read it', 'In the app, or by email to the people you choose.'].join('\n\n')
          }
        ]
      },
      {
        key: 'workflows',
        settings: {
          name: 'Workflows',
          singularName: 'Workflow',
          route: '/workflow/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          taxonomies: { categories: { label: 'Kinds of team', terms: { marketing: { label: 'Marketing' }, product: { label: 'Product' } } } }
        },
        entryLayout: 'detail',
        entries: [
          {
            title: 'Running a website relaunch',
            terms: { categories: ['marketing'] },
            publishedAt: '2026-01-12',
            draft: false,
            excerpt: 'A written example: a four-week relaunch planned on the timeline and delivered from the board.',
            featuredImage: sampleRef('taskline-timeline-focus'),
            body: ['This is a written example of one way to set up the product, not a report on a real team.', '## Week 0: the plan', 'List the pages and tasks, give each one owner, and set dates on the timeline.', '## Weeks 1 to 3: the work', 'Work from the board. Anything that waits on something else gets a dependency.', '## Week 4: review and launch', 'Send each page for review, and use the weekly summary to see what is still open.'].join('\n\n')
          },
          {
            title: 'Planning a two-week sprint',
            terms: { categories: ['product'] },
            publishedAt: '2026-01-13',
            draft: false,
            excerpt: 'A written example: planning on Monday, reviewing on Friday and carrying over what slipped.',
            featuredImage: sampleRef('taskline-board-focus'),
            body: ['This is a written example of one way to set up the product, not a report on a real team.', '## Monday', 'Pull the sprint’s tasks onto the board with an owner and a date each.', '## Each day', 'Move cards as they change. When a task is blocked, name who it waits on, and it lands on their list.', '## Friday', 'Read the weekly summary together and move unfinished tasks to next week.'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Features', link: pageLink('features'), sub: false },
          { label: 'Pricing', link: pageLink('pricing'), sub: false },
          { label: 'Workflows', link: pageLink('workflows'), sub: false },
          { label: 'FAQs', link: pageLink('faq'), sub: false },
          { label: 'Contact', link: pageLink('contact'), sub: false }
        ],
        ctaLabel: 'Start free',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Project coordination for small teams.',
        linksHeading: 'Product',
        links2Heading: 'Help',
        links: [
          { label: 'Features', link: pageLink('features'), column: '1' },
          { label: 'Pricing', link: pageLink('pricing'), column: '1' },
          { label: 'Workflows', link: pageLink('workflows'), column: '1' },
          { label: 'FAQs', link: pageLink('faq'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [{ label: 'sales@taskline.example', link: { type: 'email', target: 'sales@taskline.example' } }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
