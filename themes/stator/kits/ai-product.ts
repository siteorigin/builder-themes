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
import { tok } from '@catalogue/dsl';
import { contactForm, inSection } from './shared';
import { checks, linked, paragraphs } from '../rich';
import { DRAFTWISE_DOCS as DOCS, briefText, type DraftDoc } from './draftwise-samples';

const USE_CASES = '@collection:use-cases';
const EXAMPLES = '@collection:examples';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} turns a short brief into a structured first draft that you review, edit and make your own.';
const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** Where every Start free trial action goes: the product's own sign-up. A placeholder on a reserved example domain until
 * the owner sets theirs. Actions that open the plans say so ("See plans"). */
const TRIAL = { type: 'url', target: 'https://example.com/draftwise/trial' };

/** The Team plan's rate and smallest team: its note states the least a month costs, from both. */
const TEAM_RATE = 10;
const TEAM_MIN = 3;

/** The plans, in the one wording Home and Pricing both show. Prices are placeholders. Both plans start with the same
 * free trial, which the sections around them state once; a plan's note says only what its price leaves out. */
const PLANS = [
  { name: 'Individual', pricePrefix: '', price: '$12', period: 'per month', priceNote: '', description: 'For one person who writes work documents every week.', badge: '', features: checks('50 drafts a month', 'All templates', 'Review checklist', 'Export and copy'), actionLabel: 'Start free trial', actionLink: TRIAL },
  { name: 'Team', pricePrefix: '', price: `$${TEAM_RATE}`, period: 'per member, per month', priceNote: `${TEAM_MIN} members or more: from\u00a0$${TEAM_RATE * TEAM_MIN}\u00a0a\u00a0month`, description: 'For teams of three or more that share templates and a style guide.', badge: 'Recommended', features: checks('200 drafts a month per member', 'Everything in Individual', 'Shared templates', 'A style guide the drafts follow'), actionLabel: 'Start free trial', actionLink: TRIAL }
];

/** The limits every page that states them states the same way. */
const LIMITS = [
  { label: 'Review', value: 'Every draft needs a person to check it before use', link: NO_LINK },
  { label: 'Drafts per month', value: '50 on Individual, 200 per member on Team (sample limits)', link: NO_LINK },
  { label: 'Your briefs', value: 'Kept for 30 days, then deleted (sample)', link: NO_LINK },
  { label: 'Language', value: 'English only at the moment (sample)', link: NO_LINK }
];

/** The close of each use case: its worked example, named, on the Examples page (linked by address: a kit's entries get
 * their IDs only when a site is made, so one entry cannot link to another). */
const seeExample = (title: string) => `[Read “${title}” on the Examples page: the brief, the draft and the checklist →](/examples/)`;

const PROVENANCE = 'Written by hand to show the format. Not a live result and not a promise of what a draft will say.';

/** A draft as an example prints it: the title, then each paragraph or labelled section. */
const draftParagraphs = (d: DraftDoc) => [d.title, ...d.draft.map((x) => (x.h ? `${x.h}: ${x.p}` : x.p))];

/** An example entry's body: the brief, the draft, and what the review checklist says about it. */
const exampleBody = (d: DraftDoc) => [
  '## Brief', d.brief.map(([k, v]) => `- **${k}:** ${v}`).concat(d.points.length ? [`- **Key points:** ${d.points.join('; ')}`] : []).join('\n'),
  ...(d.source ? ['## The text it summarises (excerpt)', ...d.source] : []),
  '## Draft', `**${d.title}**`, ...d.draft.map((x) => (x.h ? `**${x.h}.** ${x.p}` : x.p)),
  '## What the review checklist says', d.checks.map((c) => `- **${c.label}:** ${c.detail}`).join('\n')
].join('\n\n');

export const AI_PRODUCT_KIT: SiteKit = siteKit(
  {
    id: 'ai-product',
    name: 'AI product',
    description: 'For an AI tool or assistant: leads with a product screenshot and a free trial, then use cases, how it works step by step, hand-written examples labelled as static, its limits, two-plan pricing, FAQs and a contact form.',
    siteTypes: ['product', 'business'],
    tags: ['ai', 'ai tool', 'assistant', 'writing', 'drafting', 'saas', 'free trial', 'startup', 'pricing'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.screenshot', {
          eyebrow: 'Drafting for work documents',
          heading: 'From a short brief to a first draft',
          lead: 'Write a short brief. Get a structured draft and a checklist of what to confirm before you send it.',
          primaryLabel: 'Start free trial',
          primaryLink: TRIAL,
          secondaryLabel: 'Read the example',
          secondaryLink: { ...pageLink('home'), anchor: 'example' },
          image: sampleImage('draftwise-hero'),
          frameTitle: '',
          caption: 'A sample, written by hand: the brief, the draft written from it, and a Wednesday deadline the brief did not ask for, waiting for your decision.'
        // A centred statement over the whole example, so Draftwise opens differently from the board-led SaaS kit and its
        // brief and draft show wide.
        }, { variant: { layout: 'centered' }, overrides: { media: { phone: { aspectRatio: '4/5', objectPosition: '0% 0%' } } } }),
        b.place('blog.posts', { collection: USE_CASES, eyebrow: 'Use cases', heading: 'The documents it drafts', lead: 'Each has its own template, and a page on what the draft includes and what you still check.', count: 3, columns: '3', showDate: false, showAuthor: false, showReadMore: true, readMoreLabel: 'What the draft includes' }, { variant: { layout: 'grid', tone: 'muted' } }),
        b.place('content.steps', {
          eyebrow: 'How it works',
          heading: 'Brief, draft, review',
          lead: 'Three steps. The last one is yours.',
          steps: [
            { icon: 'file-text', title: 'Write a brief', description: 'Pick a template, then say who it is for, what it must achieve and the points it has to include.' },
            { icon: 'pen-tool', title: 'Get a first draft', description: 'A draft in the template’s sections and the tone you chose, ready to edit in place.' },
            { icon: 'clipboard-check', title: 'Review it', description: 'A checklist names the dates and names to confirm and flags lines your brief did not ask for. You decide, then copy or export.' }
          ],
          actionLabel: 'How it works',
          actionLink: pageLink('how-it-works')
        }),
        b.place('demo.example', {
          eyebrow: 'The example, as text',
          heading: 'What went in, what came back',
          lead: 'The brief and draft from the screen at the top of the page, to read in full.',
          exampleLabel: 'Static example',
          provenance: PROVENANCE,
          inputLabel: 'Brief',
          input: briefText(DOCS.followup),
          outputLabel: 'First draft',
          output: paragraphs(...draftParagraphs(DOCS.followup)),
          moreLabel: 'See more examples',
          moreLink: pageLink('examples'),
          note: 'The review checklist flags one line the brief did not ask for: “reply to this email by Wednesday”. You keep it or take it out.'
        }, { anchor: 'example' }),
        // The limits, then the note that closes them, a block's gap apart (not the section's 16px between lines of text).
        inSection(b, [
          b.place('block.facts', { heading: 'Limits to know about', items: LIMITS }, { variant: { layout: 'grid' } }),
          b.place('block.callout', { icon: 'shield-check', heading: 'A draft can be wrong', text: 'Check every fact, name and date, and make sure it says what you mean, before you send it.', actionLabel: '', actionLink: NO_LINK }, { overrides: { root: { base: { marginBlockStart: tok('space.xl') }, phone: { marginBlockEnd: tok('space.lg') } } } })
        ], 'default', 'default', { join: true }),
        b.place('pricing.plans', { eyebrow: 'Pricing', heading: 'Try every feature free for 7 days', lead: 'Both plans start with the same trial; you choose one when it ends. Sample prices: replace them with your own.', plans: PLANS, linkLabel: 'Pricing and plan questions', link: pageLink('pricing') }, muted),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you try it',
          lead: 'Short answers. The FAQs page has the rest.',
          items: [
            { question: 'Can a draft contain mistakes?', answer: paragraphs('Yes. Check every fact, name and date before you use a draft. The review checklist lists what to confirm.') },
            { question: 'What happens to my brief?', answer: paragraphs('Briefs are kept for 30 days, then deleted. Drafts stay in your account until you delete them, and only people you share them with can see them. These are sample terms: replace them with your own.') },
            { question: 'Can I use my own templates?', answer: paragraphs('Yes. Add a template with the sections and tone you use, and drafts will follow it.') }
          ]
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Try it on a document you need this week', lead: 'The free trial includes every feature. You choose a plan when it ends.', primaryLabel: 'Start free trial', primaryLink: TRIAL, secondaryLabel: 'Read the examples', secondaryLink: pageLink('examples') }, dark)
      ]),
      kitPage({ key: 'use-cases', title: 'Use cases', route: '/use-cases/', description: 'The documents {siteName} helps with, and what each draft includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Use cases', heading: 'The documents it helps with', lead: 'Each use case has a template, and a short page on what a draft includes and what you still check.' }),
        b.place('blog.posts', { collection: USE_CASES, heading: '', eyebrow: '', count: 8, columns: '3', showDate: false, showAuthor: false, showReadMore: true, readMoreLabel: 'What the draft includes' }, { variant: { layout: 'grid' } }),
        b.place('content.media', {
          eyebrow: 'Templates',
          heading: 'A template sets the sections',
          body: ['Pick the kind of document and the draft comes back in its sections and tone. A follow-up says what was decided, who owns what and what to do next.', 'Add your own template when none of these fits.'],
          points: [{ text: 'Meeting follow-ups, project updates, policy summaries and customer emails' }, { text: 'Each template names its sections, in order' }, { text: 'Your own templates sit beside these' }],
          image: sampleImage('draftwise-templates'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'How it works',
          link: pageLink('how-it-works')
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Do you write something else?', lead: 'Tell us what you write and we will say honestly whether it fits.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'how-it-works', title: 'How it works', route: '/how-it-works/', description: 'How a draft is made in {siteName}, and what stays with you.' }, (b) => [
        b.place('intro.page', { eyebrow: 'How it works', heading: 'Brief, draft, review', lead: 'Three steps. The last one is yours.' }),
        b.place('content.steps-media', {
          eyebrow: '',
          heading: 'What each step looks like',
          lead: 'One meeting follow-up, from the brief to the review. Select a step to see its screen.',
          steps: [
            { title: 'Pick a template, write a brief', description: 'Choose the kind of document, then say who it is for, what it needs to achieve and the points it must include. A meeting follow-up has three sections: what was decided, who owns what and what to do next.', image: sampleImage('draftwise-brief') },
            { title: 'Get a first draft', description: 'The draft comes back beside your brief, each paragraph under the section it fills, in the tone you chose.', image: sampleImage('draftwise-draft') },
            { title: 'Review and edit', description: 'The checklist marks what matches your brief and flags a line it did not ask for. Keep it or take it out; once nothing is waiting, mark the draft reviewed, then copy or export it.', image: sampleImage('draftwise-review') }
          ]
        }),
        // The limits and the note that qualifies them, one group, as on Home.
        inSection(b, [
          b.place('block.facts', { heading: 'Limits to know about', items: LIMITS }, { variant: { layout: 'grid' } }),
          b.place('block.callout', { icon: 'shield-check', heading: 'What stays with you', text: 'You decide what is true, what is sent and who sees it. Do not put information in a brief that you would not be allowed to share.', actionLabel: '', actionLink: NO_LINK }, { ...muted, overrides: { root: { base: { marginBlockStart: tok('space.xl') } } } })
        ], 'default', 'default', { join: true }),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: 'Questions about drafts',
          items: [
            { question: 'Are the drafts always right?', answer: paragraphs('No. A draft is a starting point. It can contain mistakes, so check it before you use it.') },
            { question: 'Can I see what a draft is based on?', answer: paragraphs('A draft is based on your brief. The review checklist lists what to confirm against your own sources.') }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'See it on your own brief', lead: 'Or read the whole example first: the brief, the draft and what the checklist said.', primaryLabel: 'Start free trial', primaryLink: TRIAL, secondaryLabel: 'Read the examples', secondaryLink: pageLink('examples') }, dark)
      ]),
      kitPage({ key: 'examples', title: 'Examples', route: '/examples/', description: 'Static examples of briefs and the drafts written from them, written by hand.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Examples', heading: 'Briefs and the drafts they led to', lead: 'Every example here is written by hand to show a format. They are not live results.' }),
        b.place('blog.posts', { collection: EXAMPLES, heading: '', eyebrow: '', count: 8, showDate: false, showAuthor: false, showReadMore: true, readMoreLabel: 'Read the example' }, { variant: { layout: 'image-left' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Write your own brief', lead: 'Your trial starts with your own documents, not ours.', primaryLabel: 'Start free trial', primaryLink: TRIAL, secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Plans for {siteName}, with a free trial.' }, (b) => [
        // The page's title and the plans share the first band, so the prices are on the first screen.
        b.place('pricing.plans', {
          eyebrow: 'Pricing',
          heading: 'Try it free, then choose a plan',
          headingLevel: 'h1',
          lead: 'Both plans start with the same 7-day trial, with every feature. You choose a plan when it ends. Sample prices: replace them with your own.',
          plans: PLANS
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
            { question: 'What happens to my brief?', answer: paragraphs('Briefs are kept for 30 days, then deleted. Drafts stay in your account until you delete them, and only people you share them with can see them. These are sample terms: replace them with your own.') },
            { question: 'How does the free trial work?', answer: paragraphs('You get every feature for 7 days, and we ask for no payment details to start. At the end you choose a plan; your documents stay available to export either way.') },
            { question: 'Can I use my own templates?', answer: paragraphs('Yes. Add a template with the headings and tone you use, and drafts will follow it.') },
            { question: 'How do I reach a person?', answer: linked('Write to us from the ', { text: 'contact page', link: pageLink('contact') }, ' and tell us what you are trying to write.') }
          ],
          structuredData: true
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Still have a question?', lead: 'Write to us and a person will reply.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Talk to a person', lead: 'Questions about plans, privacy or whether it suits what you write.' }),
        b.place('contact.details', { eyebrow: '', heading: 'Ways to reach us', items: [
          { icon: 'mail', label: 'General questions', value: 'hello@draftwise.example', link: { type: 'email', target: 'hello@draftwise.example' } },
          { icon: 'life-buoy', label: 'Support', value: 'support@draftwise.example', link: { type: 'email', target: 'support@draftwise.example' } }
        ], lead: 'Questions about plans and privacy go to the general address; support helps with drafts and your account.', actionLabel: '', actionLink: NO_LINK }),
        contactForm(b, {
          heading: 'Ask us about {siteName}',
          lead: 'Tell us what you write and who reads it, and a person will reply by email.',
          topics: [['Plans and the trial', 'pricing'], ['Privacy and your briefs', 'privacy'], ['Whether it suits what you write', 'fit']],
          message: 'What are you trying to write?'
        })
      ])
    ],
    collections: [
      {
        key: 'use-cases',
        settings: { name: 'Use cases', singularName: 'Use case', route: '/use-case/', kind: 'editorial', pages: { detail: true, archive: false }, taxonomies: { categories: { label: 'Kinds', terms: { internal: { label: 'Internal' }, customer: { label: 'Customer-facing' } } } } },
        entryLayout: 'detail',
        entries: [
          { title: 'Meeting follow-ups', terms: { categories: ['internal'] }, publishedAt: '2026-01-07', draft: false, excerpt: 'Send what was decided and who owns what to everyone the same day, from your own notes.', featuredImage: sampleRef('draftwise-followup'), body: ['A follow-up records what was decided, who owns what and what happens next.', '## What you give it', 'Who was there, what the meeting was for and the points that were agreed.', '## What the draft includes', 'What was decided, who owns what and what to do next, in a short email.', '## What you still check', 'That each owner and date is right, and anything the checklist says your brief did not ask for.', seeExample('Following up after a planning meeting')].join('\n\n') },
          { title: 'Project updates', terms: { categories: ['internal'] }, publishedAt: '2026-01-06', draft: false, excerpt: 'Turn a list of what happened this week into an update people read to the end.', featuredImage: sampleRef('draftwise-update'), body: ['A project update tells people where things stand and what comes next.', '## What you give it', 'The project, who reads the update and three to five points.', '## What the draft includes', 'A one-line summary, then what is done and what is next.', '## What you still check', 'Dates, names and anything that commits the team to something.', seeExample('A weekly project update')].join('\n\n') },
          { title: 'Policy summaries', terms: { categories: ['internal'] }, publishedAt: '2026-01-05', draft: false, excerpt: 'Explain a long policy in a few lines that people can act on.', featuredImage: sampleRef('draftwise-policy'), body: ['A summary helps people who will not read the whole policy.', '## What you give it', 'The policy text, who needs to understand it and how long the summary can be.', '## What the draft includes', 'What changes, who it affects and where to read the full policy.', '## What you still check', 'That the summary does not leave out an obligation, and that it points to the full policy.', seeExample('Summarising a policy change')].join('\n\n') }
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
          { title: 'Following up after a planning meeting', terms: { categories: ['internal'] }, publishedAt: '2026-01-15', draft: false, excerpt: 'Three agreed points, and the short email written from them. The checklist flags one line the brief did not ask for.', featuredImage: sampleRef('draftwise-followup'), values: { provenance: PROVENANCE }, body: exampleBody(DOCS.followup) },
          { title: 'A weekly project update', terms: { categories: ['internal'] }, publishedAt: '2026-01-13', draft: false, excerpt: 'Where the website relaunch stands, for the leadership team, in three lines.', featuredImage: sampleRef('draftwise-update'), values: { provenance: PROVENANCE }, body: exampleBody(DOCS.update) },
          { title: 'Summarising a policy change', terms: { categories: ['internal'] }, publishedAt: '2026-01-14', draft: false, excerpt: 'A long remote work policy, and the summary written from it for all staff.', featuredImage: sampleRef('draftwise-policy'), values: { provenance: PROVENANCE }, body: exampleBody(DOCS.policy) },
          { title: 'Replying to a delayed order', terms: { categories: ['customer'] }, publishedAt: '2026-01-12', draft: false, excerpt: 'A customer email about a late order: what happened, when it arrives and how to change the day.', featuredImage: sampleRef('draftwise-email'), values: { provenance: PROVENANCE }, body: exampleBody(DOCS.email) }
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
        ctaLink: TRIAL,
        // The hero, the plans and the closing bands carry the filled trial action; the header's stays quiet beside them.
        ctaStyle: 'secondary'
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
