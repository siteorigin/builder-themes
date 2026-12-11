/**
 * The AI product kit: a site for a writing assistant, shown with Draftwise, an invented tool that turns a brief into a
 * first draft. It is honest about what it shows: the examples are written by hand and labelled as static, drafts are
 * called drafts, and every action says the same thing, a free trial. The Waitlist page layout swaps the trial for a
 * waitlist when the product is not open yet.
 *
 * Route plan: Home `/`, Use cases `/use-cases/` (a page listing the Use cases collection, whose entries are pages at
 * `/use-case/<slug>/`), How it works `/how-it-works/`, Examples `/examples/` (a page listing the Examples collection,
 * whose entries are pages at `/example/<slug>/`), Pricing `/pricing/`, FAQs `/faq/` and Contact `/contact/`.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { inSection } from './shared';
import { checks, paragraphs } from '../rich';

const USE_CASES = '@collection:use-cases';
const EXAMPLES = '@collection:examples';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} turns a short brief into a structured first draft that you review, edit and make your own.';
const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

export const AI_PRODUCT_KIT: SiteKit = siteKit(
  {
    id: 'ai-product',
    name: 'AI product',
    description: 'A site for an AI writing or drafting tool: a product hero, a labelled static example, use cases, how it works, pricing with a free trial and an honest note on review.',
    siteTypes: ['product', 'business'],
    tags: ['ai', 'assistant', 'drafting', 'writing', 'software', 'product', 'trial'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.screenshot', {
          eyebrow: 'Drafting for work documents',
          heading: 'From a short brief to a first draft',
          lead: 'Tell {siteName} who it is for and what it needs to say. Get a structured draft to review, edit and send.',
          primaryLabel: 'Start free trial',
          primaryLink: pageLink('pricing'),
          secondaryLabel: 'See an example',
          secondaryLink: { ...pageLink('home'), anchor: 'example' },
          image: sampleImage('draftwise-hero'),
          frameTitle: 'Brief and first draft',
          caption: 'An invented brief and the draft written from it.'
        }, { overrides: { media: { phone: { aspectRatio: '1/1', objectPosition: '100% 0%' } } } }),
        b.place('demo.example', {
          eyebrow: 'One example',
          heading: 'What a draft looks like',
          lead: 'A brief, then the draft it produced. The text is an example written by hand.',
          exampleLabel: 'Static example',
          provenance: 'Written by hand to show the format. Not a live result and not a promise of what a draft will say.',
          inputLabel: 'Brief',
          input: ['Audience: the website relaunch team.', 'Goal: follow up on Tuesday’s planning meeting.', 'Tone: short and friendly.', 'Key points: launch moves to 14 March; Sam owns the pricing page; copy review is now on Thursday.'].join('\n'),
          outputLabel: 'First draft',
          output: paragraphs('Follow-up: website relaunch planning', 'Thanks for Tuesday. The launch moves to 14 March, so the copy review is now this Thursday.', 'Sam owns the pricing page from here. If a date does not work for you, reply to this email by Wednesday.'),
          moreLabel: 'See more examples',
          moreLink: pageLink('examples'),
          note: ''
        }, { anchor: 'example' }),
        b.place('features.grid', {
          eyebrow: 'You stay in charge',
          heading: 'A draft is where the work starts',
          lead: 'Everything is built so a person reads, checks and decides.',
          items: [
            { icon: 'clipboard-check', image: { assetId: null, alt: '' }, title: 'A review checklist', description: 'Each draft comes with things to check: facts, names, dates and your style guide.', linkLabel: '', link: NO_LINK },
            { icon: 'pen-tool', image: { assetId: null, alt: '' }, title: 'Edit in place', description: 'Shorten a sentence or make it plainer, one selection at a time. Nothing changes without you.', linkLabel: '', link: NO_LINK },
            { icon: 'file-text', image: { assetId: null, alt: '' }, title: 'Templates for common documents', description: 'Start from a project update, a meeting follow-up or a policy summary.', linkLabel: 'See the use cases', link: pageLink('use-cases') }
          ]
        }, muted),
        b.place('content.media', {
          eyebrow: 'Templates',
          heading: 'Start from the document you need',
          body: ['Pick a template for the kind of document, add your brief and get a draft in that structure.', 'Add your own templates when the ones provided do not fit.'],
          points: [{ text: 'Project updates, meeting follow-ups and policy summaries' }, { text: 'Each template sets the headings and the tone' }, { text: 'Add your own when these do not fit' }],
          image: sampleImage('draftwise-templates'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'See the use cases',
          link: pageLink('use-cases')
        }, { variant: { layout: 'media-end' } }),
        inSection(b, [b.place('block.callout', { icon: 'shield-check', heading: 'Always read it before you use it', text: 'A draft can be wrong. Check every fact, name and date, and make sure it says what you mean, before you send it.', actionLabel: 'How it works', actionLink: pageLink('how-it-works') })], 'default'),
        b.place('cta.banner', { eyebrow: '', heading: 'Try it on a document you need this week', lead: 'The free trial includes every feature.', primaryLabel: 'Start free trial', primaryLink: pageLink('pricing'), secondaryLabel: 'Read the examples', secondaryLink: pageLink('examples') }, dark)
      ]),
      kitPage({ key: 'use-cases', title: 'Use cases', route: '/use-cases/', description: 'The documents {siteName} helps with, and what each draft includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Use cases', heading: 'The documents it helps with', lead: 'Each use case has a template, and a short page on what a draft includes and what you still check.' }),
        b.place('blog.posts', { collection: USE_CASES, heading: '', eyebrow: '', count: 8, showDate: false, showAuthor: false, readMoreLabel: 'Read more' }, { variant: { layout: 'grid' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Do you write something else?', lead: 'Tell us what you write and we will say honestly whether it fits.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'how-it-works', title: 'How it works', route: '/how-it-works/', description: 'How a draft is made in {siteName}, and what stays with you.' }, (b) => [
        b.place('intro.page', { eyebrow: 'How it works', heading: 'Brief, draft, review', lead: 'Three steps. The last one is yours.' }),
        b.place('content.steps-media', {
          eyebrow: '',
          heading: 'What each step looks like',
          lead: 'Select a step to see the screen it happens on.',
          steps: [
            { title: 'Pick a template, write a brief', description: 'Choose the kind of document, then say who it is for, what it needs to achieve and the points it must include.', image: sampleImage('draftwise-templates') },
            { title: 'Get a first draft', description: 'You receive a structured draft with a heading and sections, in the tone you chose.', image: sampleImage('draftwise-hero') },
            { title: 'Review and edit', description: 'Work through the review checklist, change what needs changing and export or copy the result.', image: sampleImage('draftwise-review') }
          ]
        }),
        inSection(b, [b.place('block.facts', { heading: 'Limits to know about', items: [
          { label: 'Review', value: 'Every draft needs a person to check it before use', link: NO_LINK },
          { label: 'Drafts per month', value: '50 on Individual, 200 per member on Team (sample limits)', link: NO_LINK },
          { label: 'Your briefs', value: 'Kept for 30 days, then deleted (sample)', link: NO_LINK },
          { label: 'Language', value: 'English only at the moment (sample)', link: NO_LINK }
        ] }, { variant: { layout: 'grid' } })], 'default'),
        inSection(b, [b.place('block.callout', { icon: 'shield-check', heading: 'What stays with you', text: 'You decide what is true, what is sent and who sees it. Do not put information in a brief that you would not be allowed to share.', actionLabel: '', actionLink: NO_LINK }, muted)], 'default'),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: 'Questions about drafts',
          items: [
            { question: 'Are the drafts always right?', answer: paragraphs('No. A draft is a starting point. It can contain mistakes, so check it before you use it.') },
            { question: 'Can I see what a draft is based on?', answer: paragraphs('A draft is based on your brief. The review checklist lists what to confirm against your own sources.') }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'See it on your own brief', lead: '', primaryLabel: 'Start free trial', primaryLink: pageLink('pricing'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'examples', title: 'Examples', route: '/examples/', description: 'Static examples of briefs and the drafts written from them, written by hand.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Examples', heading: 'Briefs and the drafts they led to', lead: 'Every example here is written by hand to show a format. They are not live results.' }),
        b.place('blog.posts', { collection: EXAMPLES, heading: '', eyebrow: '', count: 8, showDate: false, showAuthor: false, readMoreLabel: 'Read the example' }, { variant: { layout: 'image-left' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Write your own brief', lead: 'Your trial starts with your own documents, not ours.', primaryLabel: 'Start free trial', primaryLink: pageLink('pricing'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Plans for {siteName}, with a free trial.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Pricing', heading: 'Try it free, then choose a plan', lead: 'The free trial includes every feature. Prices here are placeholders: replace them with your own.' }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: '',
          lead: '',
          plans: [
            { name: 'Individual', pricePrefix: '', price: '$12', period: 'per month', priceNote: 'Free trial for 7 days', description: 'For one person who writes work documents every week.', badge: '', features: checks('50 drafts a month', 'All templates', 'Review checklist', 'Export and copy'), actionLabel: 'Start free trial', actionLink: pageLink('contact') },
            { name: 'Team', pricePrefix: '', price: '$10', period: 'per member, per month', priceNote: 'Free trial for 7 days', description: 'For teams that share templates and a style guide.', badge: 'Recommended', features: checks('200 drafts a month per member', 'Everything in Individual', 'Shared templates', 'A style guide the drafts follow'), actionLabel: 'Start free trial', actionLink: pageLink('contact') }
          ]
        }),
        b.place('faq.list', { lead: '', eyebrow: '', heading: 'Questions about pricing', items: [
          { question: 'What happens when the trial ends?', answer: paragraphs('You choose a plan to keep using it. Your documents stay available to export either way.') },
          { question: 'Can I cancel?', answer: paragraphs('Yes, at any time. A cancelled plan stays active until the end of the period you paid for.') }
        ] }, muted)
      ]),
      kitPage({ key: 'faq', title: 'FAQs', route: '/faq/', description: 'Answers about {siteName}: accuracy, privacy, plans and support.' }, (b) => [
        b.place('intro.page', { eyebrow: 'FAQs', heading: 'Questions, answered plainly', lead: 'About what a draft is, what happens to your brief and how the trial works.' }),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: '',
          items: [
            { question: 'What is a draft?', answer: paragraphs('A first version of a document, written from your brief. It is meant to be reviewed and edited by you.') },
            { question: 'Can a draft contain mistakes?', answer: paragraphs('Yes. Check every fact, name and date before you use a draft. The review checklist reminds you what to confirm.') },
            { question: 'What happens to my brief?', answer: paragraphs('Say here how briefs and drafts are stored, who can see them and how to delete them. This is a placeholder: write your own answer.') },
            { question: 'How does the free trial work?', answer: paragraphs('You get every feature for 7 days. At the end you choose a plan. Change this to match your own trial.') },
            { question: 'Can I use my own templates?', answer: paragraphs('Yes. Add a template with the headings and tone you use, and drafts will follow it.') },
            { question: 'How do I reach a person?', answer: paragraphs('Use the contact page and tell us what you are trying to write.') }
          ],
          structuredData: true
        })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Talk to a person', lead: 'Questions about plans, privacy or whether it suits what you write.' }),
        b.place('contact.details', { eyebrow: '', heading: 'Ways to reach us', items: [
          { icon: 'mail', label: 'General questions', value: 'hello@draftwise.example', link: { type: 'email', target: 'hello@draftwise.example' } },
          { icon: 'life-buoy', label: 'Support', value: 'support@draftwise.example', link: { type: 'email', target: 'support@draftwise.example' } }
        ], actionLabel: '', actionLink: NO_LINK }),
        b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
      ])
    ],
    collections: [
      {
        key: 'use-cases',
        settings: { name: 'Use cases', singularName: 'Use case', route: '/use-case/', kind: 'editorial', pages: { detail: true, archive: false }, taxonomies: { categories: { label: 'Kinds', terms: { internal: { label: 'Internal' }, customer: { label: 'Customer-facing' } } } } },
        entryLayout: 'detail',
        entries: [
          { title: 'Project updates', terms: { categories: ['internal'] }, publishedAt: '2026-01-05', draft: false, excerpt: 'Turn a list of what happened this week into an update people read to the end.', featuredImage: sampleRef('draftwise-templates'), body: ['A project update tells people what changed, what is next and what is blocked.', '## What you give it', 'The project, who reads the update and three to five points.', '## What the draft includes', 'A short summary, then sections for progress, next steps and risks.', '## What you still check', 'Dates, names and anything that commits the team to something.'].join('\n\n') },
          { title: 'Meeting follow-ups', terms: { categories: ['internal'] }, publishedAt: '2026-01-06', draft: false, excerpt: 'Send decisions and actions to everyone the same day, from your own notes.', featuredImage: sampleRef('draftwise-review'), body: ['A follow-up records what was decided and who does what.', '## What you give it', 'Your notes from the meeting and the people who attended.', '## What the draft includes', 'Decisions, actions with owners and a line on what is still open.', '## What you still check', 'That each action has the right owner and date.'].join('\n\n') },
          { title: 'Policy summaries', terms: { categories: ['internal'] }, publishedAt: '2026-01-07', draft: false, excerpt: 'Explain a long policy in a page that people can act on.', featuredImage: sampleRef('draftwise-templates'), body: ['A summary helps people who will not read the whole policy.', '## What you give it', 'The policy text and who needs to understand it.', '## What the draft includes', 'What changes, who it affects and what to do next.', '## What you still check', 'That the summary does not leave out an obligation, and that it points to the full policy.'].join('\n\n') }
        ]
      },
      {
        key: 'examples',
        settings: {
          name: 'Examples',
          singularName: 'Example',
          route: '/example/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: { provenance: { type: 'string', label: 'Where it comes from', default: '' } },
          taxonomies: { categories: { label: 'Kinds', terms: { internal: { label: 'Internal' }, customer: { label: 'Customer-facing' } } } }
        },
        entryLayout: 'example',
        entries: [
          { title: 'Announcing a new onboarding process', terms: { categories: ['internal'] }, publishedAt: '2026-01-12', draft: false, excerpt: 'A brief for an internal announcement, and the draft written from it.', featuredImage: sampleRef('draftwise-hero'), values: { provenance: 'Written by hand to show the format. Not a live result.' }, body: ['## Brief', 'Audience: operations managers. Goal: announce the new onboarding process. Tone: plain and direct. Points: starts 3 February; one checklist instead of three; questions go to the people team.', '## Draft', '**Introducing our new onboarding process**', 'From 3 February, every new starter follows one checklist instead of three. It covers equipment, accounts and the first week’s meetings, in the order they happen.', 'Managers: you will get the checklist the day a start date is confirmed. Questions go to the people team.'].join('\n\n') },
          { title: 'Following up after a planning meeting', terms: { categories: ['internal'] }, publishedAt: '2026-01-13', draft: false, excerpt: 'Notes from a short meeting, and the follow-up written from them.', featuredImage: sampleRef('draftwise-review'), values: { provenance: 'Written by hand to show the format. Not a live result.' }, body: ['## Brief', 'Notes: agreed to move the review to Thursday; Priya to share the draft by Tuesday; budget question still open.', '## Draft', '**Follow-up: planning meeting**', 'We agreed to move the review to Thursday. Priya will share the draft by Tuesday. The budget question is still open and will be raised at the review.'].join('\n\n') },
          { title: 'Replying to a delayed order', terms: { categories: ['customer'] }, publishedAt: '2026-01-14', draft: false, excerpt: 'A brief for a customer email about a delay, and the draft written from it.', values: { provenance: 'Written by hand to show the format. Not a live result.' }, body: ['## Brief', 'Audience: a customer whose order is late. Goal: say what happened and when it will arrive. Tone: apologetic but brief.', '## Draft', '**About your order**', 'Your order has been delayed and will now arrive by Friday. We are sorry for the wait. If Friday does not work for you, reply to this email and we will arrange another day.'].join('\n\n') },
          { title: 'Summarising a policy change', terms: { categories: ['internal'] }, publishedAt: '2026-01-15', draft: false, excerpt: 'A paragraph from a long policy, and the summary written from it.', featuredImage: sampleRef('draftwise-review'), values: { provenance: 'Written by hand to show the format. Not a live result.' }, body: ['## Brief', 'Summarise the new remote-work policy for all staff in under 100 words.', '## Draft', '**Remote work: what is changing**', 'From 1 March, you can work remotely up to three days a week, agreed with your manager. Core hours stay 10 to 3. Tell your manager which days you will be away from the office. Full details are in the policy.'].join('\n\n') }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Use cases', link: pageLink('use-cases'), sub: false },
          { label: 'How it works', link: pageLink('how-it-works'), sub: false },
          { label: 'Examples', link: pageLink('examples'), sub: false },
          { label: 'Pricing', link: pageLink('pricing'), sub: false },
          { label: 'FAQs', link: pageLink('faq'), sub: false }
        ],
        ctaLabel: 'Start free trial',
        ctaLink: pageLink('pricing')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Drafts for work documents, reviewed by you.',
        linksHeading: 'Product',
        links2Heading: 'Help',
        links: [
          { label: 'Use cases', link: pageLink('use-cases'), column: '1' },
          { label: 'How it works', link: pageLink('how-it-works'), column: '1' },
          { label: 'Examples', link: pageLink('examples'), column: '1' },
          { label: 'Pricing', link: pageLink('pricing'), column: '2' },
          { label: 'FAQs', link: pageLink('faq'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [{ label: 'hello@draftwise.example', link: { type: 'email', target: 'hello@draftwise.example' } }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
