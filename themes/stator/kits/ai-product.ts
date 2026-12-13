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
import { kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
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
const stage = { variant: { tone: 'stage', frame: 'panel' } };

/** Where every Start free trial action goes: the product's own sign-up. A placeholder on a reserved example domain until
 * the owner sets theirs. Actions that open the plans say so ("See plans"). */
const TRIAL = { type: 'url' as const, target: 'https://example.com/draftwise/trial' };

/** The Team plan's rate and smallest team: its note states the least a month costs, from both. */
const TEAM_RATE = 10;
const TEAM_MIN = 3;

/** The plans, in the one wording Home and Pricing both show. Prices are placeholders. Both plans start with the same
 * free trial, which the sections around them state once; a plan's note says only what its price leaves out. */
const PLANS = [
  { name: 'Individual', pricePrefix: '', price: '$12', period: 'a\u00a0month', priceNote: '', description: 'For one person who writes work documents every week.', badge: '', features: checks('50 drafts a month', 'All templates', 'Review checklist', 'Export and copy'), actionLabel: 'Start free trial', actionLink: TRIAL },
  { name: 'Team', pricePrefix: '', price: `$${TEAM_RATE}`, period: 'per member a\u00a0month', priceNote: `${TEAM_MIN} members or more: from\u00a0$${TEAM_RATE * TEAM_MIN}\u00a0a\u00a0month`, description: 'For teams of three or more that share templates and a style guide.', badge: 'Recommended', features: checks('200 drafts a month per member', 'Everything in Individual', 'Shared templates', 'A style guide the drafts follow'), actionLabel: 'Start free trial', actionLink: TRIAL }
];

/** The limits every page that states them states the same way. */
const LIMITS = [
  { label: 'Review', value: 'Every draft needs a person to check it before use', link: NO_LINK },
  { label: 'Drafts per month', value: '50 on Individual, 200 per member on Team (sample limits)', link: NO_LINK },
  { label: 'Your briefs', value: 'Kept for 30 days, then deleted (sample)', link: NO_LINK },
  { label: 'Language', value: 'English only at the moment (sample)', link: NO_LINK }
];

/** The close of each use case: its worked example, named, on the Examples page (linked by address: a kit's entries get
 * their IDs only when a site is made, so one entry cannot link to another). The arrow follows the link, out of the
 * underline the link's words carry. */
const seeExample = (title: string) => `[Read “${title}” on the Examples page: the brief, the draft and the checklist](/examples/) →`;

/** A use case's brief in pieces: words, then the marked words someone puts their own in place of. */
const brief = (...pieces: [string, string][]) => pieces.map(([words, swap]) => ({ words, swap }));

const PROVENANCE = 'Written by hand to show the format. Not a live result and not a promise of what a draft will say.';

/** A draft as an example prints it: the title, then each paragraph or labelled section. */
const draftParagraphs = (d: DraftDoc, check = '') => paragraphs(d.title, ...d.draft.map((x) => (x.h ? `${x.h}: ${x.p}` : x.p))).map((p) => {
  // The words to check are bold where they stand in the draft, which the example draws as the same highlighter mark.
  const text = p.spans[0].text;
  const at = check ? text.indexOf(check) : -1;
  return at < 0 ? p : { ...p, spans: [{ text: text.slice(0, at) }, { text: check, strong: true }, { text: text.slice(at + check.length) }].filter((s) => s.text) };
});

/** A draft's lines for its example's page: each sentence, and the words it came from. */
const draftLines = (d: DraftDoc) => d.lines.map(([text, from = '']) => ({ text, from }));

/** An example entry's body, after its lines: the whole brief, and what the review checklist says about the draft. */
const exampleBody = (d: DraftDoc) => [
  '## Brief', d.brief.map(([k, v]) => `- **${k}:** ${v}`).concat(d.points.length ? [`- **Key points:** ${d.points.join('; ')}`] : []).join('\n'),
  ...(d.source ? ['## The text it summarises (excerpt)', ...d.source] : []),
  '## What the review checklist says', d.checks.map((c) => `- **${c.label}:** ${c.detail}`).join('\n')
].join('\n\n');

/** Keep the sentence in normal inline flow. Only the two words under the marker travel together. */
function markedSentence(b: ContentBuilder, id: string, name: string, sentence: string, style: 'text.lead' | 'text.h2') {
  const options = { name, styles: { textStyle: tok(style), customCss: 'text-wrap: balance' } };
  const match = /\bup to\b/.exec(sentence);
  if (!match) return b.text(id, 'p', sentence, options);
  return b.el(id, 'p', options, [
    b.text(`${id}-before`, 'span', sentence.slice(0, match.index), { name: 'Before the mark' }),
    b.text(`${id}-mark`, 'span', match[0].replace(' ', '\u00a0'), { name: 'Marked words', styles: {
      customCss: 'background-image: linear-gradient(transparent 46%, var(--so-color-highlight) 46% 88%, transparent 88%); padding-inline: 0.06em; margin-inline: -0.06em'
    } }),
    b.text(`${id}-after`, 'span', sentence.slice(match.index + match[0].length), { name: 'After the mark' })
  ]);
}

/** The policy, its summary and the reader's check share one column. On a phone each margin note comes first. */
function policyReview(b: ContentBuilder) {
  const { source, draft } = DOCS.policy;
  const row = (id: string, heading: string, note: string, content: string[]) =>
    b.el(id, 'div', { name: heading, styles: {
      base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr)', columnGap: tok('space.2xl'), align: 'start' },
      phone: { layout: 'stack', align: 'stretch', gap: tok('space.md') }
    } }, [
      b.el(`${id}-note`, 'div', { name: 'Instructions', styles: { layout: 'stack', gap: tok('space.xs'), maxWidth: '22em' } }, [
        b.text(`${id}-heading`, 'h2', heading, { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.text(`${id}-text`, 'p', note, { name: 'Instructions', styles: { color: tok('color.muted') } })
      ]),
      b.el(`${id}-example`, 'div', { name: 'Example', styles: { layout: 'stack', gap: tok('space.sm') } }, content)
    ]);

  return b.el('policy-review', 'section', { name: 'How it works', styles: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.section') } }, [
    b.el('policy-column', 'div', { name: 'Policy summary', styles: {
      base: { layout: 'stack', gap: tok('space.3xl'), maxWidth: tok('container.content'), marginInline: 'auto' },
      phone: { gap: tok('space.2xl') }
    } }, [
      row('policy', 'Your brief', 'Choose the Policy summary template. Write a brief asking for a summary of this policy for all staff, in under 100 words.', [
        markedSentence(b, 'clause', 'Remote work policy', source[0], 'text.lead'),
        b.text('agreement', 'p', source[1], { name: 'Manager agreement', styles: { textStyle: tok('text.lead') } })
      ]),
      row('draft', 'The first draft', 'Your draft comes back section by section. Here’s the opening sentence.', [
        markedSentence(b, 'summary', 'Opening sentence', draft[0].p, 'text.h2'),
        b.text('provenance', 'p', 'We write our examples by hand.', { name: 'About the examples', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ]),
      row('review', 'Your review', 'Compare the draft with the policy. Is the weekly limit still clear?', [
        b.text('check', 'p', 'Both say “up\u00a0to”. Three days is the most you can work remotely each week. You and your manager can agree on fewer.', { name: 'What to check', styles: { textStyle: tok('text.lead'), maxWidth: '30em' } }),
        b.text('export', 'p', 'Make any edits, then mark the draft as reviewed. You can now copy or export it.', { name: 'Finishing the draft', styles: { maxWidth: '32em' } }),
        b.el('actions', 'div', { name: 'Next steps', styles: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.lg'), rowGap: tok('space.xs'), marginBlockStart: tok('space.sm') } }, [
          b.link('trial', TRIAL, 'Start free trial', 'primary', { name: 'Trial' }),
          b.link('examples', pageLink('examples'), 'Read the examples', 'text', { name: 'Examples' })
        ])
      ])
    ])
  ]);
}

/**
 * What happens to a visitor's writing, as two lengths: the brief, which stops short, and the draft, which runs off the
 * page. No scale and no dates, since only the brief has an end.
 */
function briefAndDraft(b: ContentBuilder): string {
  const FROM_EDGE = 'max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2)';
  const band = (id: 'brief' | 'draft', word: string, fate: string, ground: string, ink: string, width: string, phone: string) =>
    b.el(`life-${id}`, 'div', { name: word, styles: {
      base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) auto', columnGap: tok('space.lg'), align: 'baseline', width, background: tok(ground), color: tok(ink), paddingInlineStart: FROM_EDGE, paddingInlineEnd: id === 'draft' ? FROM_EDGE : tok('space.xl'), paddingBlock: tok('space.lg') },
      phone: { layout: 'stack', gap: tok('space.2xs'), width: phone, paddingInlineStart: tok('container.gutter'), paddingInlineEnd: tok('space.md'), paddingBlock: tok('space.md') }
    } }, [
      b.text(`life-${id}-word`, 'dt', word, { name: 'What', styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: max(1em, min(9vw, 8.5rem)); line-height: 1' }, phone: { customCss: 'font-size: 17vw; line-height: 1' } } }),
      b.text(`life-${id}-fate`, 'dd', fate, { name: 'What happens to it', styles: { base: { textStyle: tok('text.h3'), customCss: 'margin: 0' } } })
    ]);
  return b.el('life', 'section', { name: 'What happens to your writing', styles: { base: { layout: 'stack', gap: tok('space.xl'), paddingBlockStart: tok('space.2xl'), customCss: 'overflow: clip' }, phone: { gap: tok('space.lg'), paddingBlockStart: tok('space.xl') } } }, [
    b.el('life-title-row', 'div', { name: 'Title row', styles: { base: { paddingInline: tok('container.gutter') } } }, [
      b.text('life-title', 'h1', 'What happens to your writing?', { name: 'Title', styles: { base: { textStyle: tok('text.h2'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } })
    ]),
    b.el('life-list', 'dl', { name: 'Brief and draft', styles: { base: { layout: 'stack', customCss: 'margin: 0' } } }, [
      band('brief', 'Brief', 'Deleted after 30\u00a0days', 'color.stage', 'color.on-stage', '66%', '74%'),
      band('draft', 'Draft', 'Yours until you delete\u00a0it', 'color.text', 'color.background', '100%', '100%')
    ])
  ]);
}

/** Contact opens on the question that shapes a draft: three of the sample documents, with only their readers marked. */
function whoReadsIt(b: ContentBuilder): string {
  const pieces = [['A project update for ', 'the leadership team'], ['A policy summary for ', 'all staff'], ['An email to ', 'a customer whose order is late']];
  return b.el('readers', 'section', { name: 'Who reads it', styles: { base: { background: tok('color.background'), color: tok('color.text'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
    b.el('readers-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.lg') } } }, [
      b.text('readers-title', 'h1', 'Who are you writing for?', { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
      b.el('readers-pieces', 'div', { name: 'Three pieces of writing', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        ...pieces.map(([before, reader], i) => b.el(`piece-${i + 1}`, 'p', { name: 'Piece of writing', styles: { textStyle: tok('text.h2') } }, [
          b.text(`piece-${i + 1}-what`, 'span', before, { name: 'What it is' }),
          b.text(`piece-${i + 1}-reader`, 'span', reader, { name: 'Its reader', styles: { customCss: 'background-image: linear-gradient(var(--so-color-highlight), var(--so-color-highlight)); padding-inline: 0.12em; margin-inline: -0.06em' } })
        ])),
        b.text('piece-other', 'p', 'Or something quite different', { name: 'Anything else', styles: { textStyle: tok('text.h2') } })
      ])
    ])
  ]);
}

export const AI_PRODUCT_KIT: SiteKit = siteKit(
  {
    id: 'ai-product',
    name: 'AI product',
    description: 'For an AI tool or assistant: a bold white and highlighter yellow site that opens on a brief and the draft it became, then use cases, how it works step by step, hand-written examples labelled as static, its limits, two-plan pricing, FAQs and a contact form.',
    siteTypes: ['product', 'business'],
    tags: ['ai', 'ai tool', 'assistant', 'writing', 'drafting', 'saas', 'free trial', 'startup', 'pricing'],
    sampleSiteName: 'Draftwise',
    siteDescription: DESCRIPTION,
    variation: 'marker',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'From a short brief to a first draft',
          lead: 'See what the draft added. Keep it or take it out before you send.',
          primaryLabel: 'Start free trial',
          primaryLink: TRIAL,
          secondaryLabel: 'Read an example', secondaryPlace: 'picture',
          secondaryLink: { ...pageLink('home'), anchor: 'example' },
          image: sampleImage('draftwise-hero'),
          imagePhone: sampleImage('draftwise-hero-phone')
        }, { variant: { layout: 'above' } }),
        b.place('blog.posts', { collection: USE_CASES, eyebrow: 'Use cases', heading: 'The documents it drafts', lead: 'Each has its own template, and a page on what the draft includes and what you still check.', count: 3, columns: '3', phoneRow: true, showDate: false, showAuthor: false, showReadMore: true, readMoreLabel: 'What the draft includes' }, { variant: { layout: 'grid', tone: 'muted' } }),
        b.place('demo.example', {
          eyebrow: 'A worked example',
          heading: 'What went in, what came back',
          lead: 'A customer email this time: one fact in the brief, and one promise the draft made up.',
          exampleLabel: 'Static example',
          provenance: PROVENANCE,
          inputLabel: 'Brief',
          input: briefText(DOCS.email),
          outputLabel: 'First draft',
          output: draftParagraphs(DOCS.email, 'we will arrange another day'),
          moreLabel: 'See more examples',
          moreLink: pageLink('examples'),
          checkLabel: 'Not in the brief',
          checkQuote: 'we will arrange another day',
          check: 'A promise the brief never made. Ask the warehouse first, or take it out.',
          note: ''
        }, { anchor: 'example' }),
        // The limits, then the note that closes them, a block's gap apart (not the section's 16px between lines of text).
        inSection(b, [
          b.place('block.facts', { heading: 'Limits to know about', items: LIMITS }, { variant: { layout: 'grid' } }),
          b.place('block.callout', { icon: 'shield-check', heading: 'A draft can be wrong', text: 'Check every fact, name and date, and make sure it says what you mean, before it goes out.', actionLabel: '', actionLink: NO_LINK }, { overrides: { root: { base: { marginBlockStart: tok('space.xl') }, phone: { marginBlockEnd: tok('space.lg') } } } })
        ], 'default', 'default', { join: true }),
        b.place('pricing.plans', { eyebrow: 'Pricing', heading: 'Try every feature free for 7 days', lead: 'Both plans start with the same trial; you choose one when it ends. Prices are samples.', plans: PLANS, linkLabel: 'Pricing and plan questions', link: pageLink('pricing') }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Try it on a document you need this week', lead: 'The free trial includes every feature. You choose a plan when it ends.', primaryLabel: 'Start free trial', primaryLink: TRIAL, secondaryLabel: 'Read the examples', secondaryPlace: 'copy', secondaryLink: pageLink('examples') }, dark)
      ]),
      kitPage({ key: 'use-cases', title: 'Use cases', route: '/use-cases/', description: 'The documents {siteName} helps with, and what each draft includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Use cases', heading: 'The documents it helps with', lead: 'Each use case has a template, and a short page on what a draft includes and what you still check.' }, { variant: { tone: 'default', layout: 'marked' } }),
        b.place('content.media', {
          eyebrow: 'Templates',
          heading: 'A template sets the sections',
          body: ['Pick the kind of document and the draft comes back in its sections and tone. A follow-up says what was decided, who owns what and the next step.', 'Add your own template when none of these fits.'],
          points: [{ text: 'Meeting follow-ups, project updates, policy summaries and customer emails' }, { text: 'Each template names its sections, in order' }, { text: 'Your own templates sit beside these' }],
          image: sampleImage('draftwise-templates'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'How it works',
          link: pageLink('how-it-works')
        }, { variant: { layout: 'media-end', tone: 'default' } }),
        b.place('blog.posts', { collection: USE_CASES, heading: 'Start from one of these', eyebrow: '', count: 8, showDate: false, showAuthor: false, showCategories: false, showReadMore: true, readMoreLabel: 'What the draft includes' }, { variant: { layout: 'text', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Do you write something else?', lead: 'Tell us what you write and we will say honestly whether it fits.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, stage)
      ]),
      kitPage({ key: 'how-it-works', title: 'How it works', route: '/how-it-works/', description: 'How a draft is made in {siteName}, and what stays with you.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'You can work remotely up to three days a week.',
          markedWords: 'up to',
          lead: 'Does that mean you get three days every week?'
        }, { variant: { tone: 'default', layout: 'marked' }, overrides: { lead: { base: { color: tok('color.muted') } } } }),
        policyReview(b),
        inSection(b, [
          b.place('block.facts', { heading: 'Limits to know about', headingLevel: 'h2', items: LIMITS }, { overrides: { heading: { base: { textStyle: tok('text.h3') } } } }),
          b.text('privacy', 'p', 'If you don’t have permission to share it, leave it out of your brief.', { name: 'What to leave out', styles: { textStyle: tok('text.h3') } })
        ], 'default', 'default', { join: true }),
        b.place('faq.list', { lead: '',
          eyebrow: '',
          heading: 'Questions about drafts',
          items: [
            { question: 'Are the drafts always right?', answer: paragraphs('No. A draft is a starting point. It can contain mistakes, so check it before you use it.') },
            { question: 'Can I see what a draft is based on?', answer: paragraphs('A draft is based on your brief. The review checklist lists what to confirm against your own sources.') }
          ]
        }, muted)
      ]),
      kitPage({ key: 'examples', title: 'Examples', route: '/examples/', description: 'Static examples of briefs and the drafts written from them, written by hand.' }, (b) => [
        b.place('demo.example', {
          eyebrow: 'Examples',
          heading: 'The brief, then the draft it led to',
          headingLevel: 'h1',
          lead: 'Every example here is written by hand to show a format. They are not live results.',
          exampleLabel: 'Static example',
          provenance: 'Following up after a planning meeting',
          inputLabel: 'Brief',
          input: briefText(DOCS.followup),
          outputLabel: 'First draft',
          output: draftParagraphs(DOCS.followup, 'Please reply by Wednesday.'),
          moreLabel: '',
          moreLink: NO_LINK,
          checkLabel: 'Not in the brief',
          checkQuote: 'Please reply by Wednesday.',
          check: 'Nobody asked for a reply by a day. Keep the line if it helps, or take it out.',
          note: ''
        }, { variant: { tone: 'stage' } }),
        b.place('demo.example', {
          eyebrow: '',
          heading: 'A long policy, in brief',
          lead: '',
          exampleLabel: 'Static example',
          provenance: 'Summarising a policy change',
          inputLabel: 'Brief',
          input: briefText(DOCS.policy),
          outputLabel: 'First draft',
          output: draftParagraphs(DOCS.policy, 'Full details are in the policy.'),
          moreLabel: '',
          moreLink: NO_LINK,
          checkLabel: 'To confirm',
          checkQuote: 'Full details are in the policy.',
          check: 'The policy also covers equipment, expenses and security. Check that no duty was left out.',
          note: ''
        }),
        b.place('blog.posts', { collection: EXAMPLES, heading: 'Read them in full', eyebrow: '', lead: 'The brief, the draft and every line of the checklist.', count: 8, showDate: false, showAuthor: false, readMoreLabel: 'Read the example' }, { variant: { layout: 'text', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Write your own brief', lead: 'Your trial starts with your own documents, not ours.', primaryLabel: 'Start free trial', primaryLink: TRIAL, secondaryLabel: '' }, stage)
      ]),
      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Plans for {siteName}, with a free trial.' }, (b) => [
        // The page's title and the plans share the first band, so the prices are on the first screen.
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'Try it free, then choose a plan',
          headingLevel: 'h1',
          lead: 'Seven days with every feature, whichever you choose. Prices are samples.',
          plans: PLANS
        }, { variant: { tone: 'stage', layout: 'statement' } }),
        b.place('faq.list', { lead: '', eyebrow: '', heading: 'Questions about pricing', items: [
          { question: 'What happens when the trial ends?', answer: paragraphs('You choose a plan to keep using it. Your documents stay available to export either way.') },
          { question: 'Can I cancel?', answer: paragraphs('Yes, at any time. A cancelled plan stays active until the end of the period you paid for.') }
        ] }, muted)
      ]),
      kitPage({ key: 'faq', title: 'FAQs', route: '/faq/', description: 'Answers about {siteName}: accuracy, privacy, plans and support.' }, (b) => [
        briefAndDraft(b),
        b.place('faq.list', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { question: 'Can a draft contain mistakes?', answer: paragraphs('Yes. Check every fact, name and date before you use a draft. The review checklist reminds you what to confirm.') },
            { question: 'What happens to my brief?', answer: paragraphs('Briefs are kept for 30 days, then deleted. Drafts stay in your account until you delete them, and only people you share them with can see them. These are sample terms.') },
            { question: 'What is a draft?', answer: paragraphs('A first version of a document, written from your brief. It is meant to be reviewed and edited by you.') },
            { question: 'How does the free trial work?', answer: paragraphs('You get every feature for 7 days, and we ask for no payment details to start. At the end you choose a plan; your documents stay available to export either way.') },
            { question: 'Can I use my own templates?', answer: paragraphs('Yes. Add a template with the headings and tone you use, and drafts will follow it.') },
            { question: 'How do I reach a person?', answer: linked('Write to us from the ', { text: 'contact page', link: pageLink('contact') }, ' and tell us what you are trying to write.') }
          ],
          structuredData: true
        }, { variant: { layout: 'open' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        whoReadsIt(b),
        contactForm(b, {
          heading: 'Tell us about yours',
          lead: 'Say what it is and who reads it. A person will tell you by email whether {siteName} helps.',
          contacts: [['General questions, plans and privacy', 'hello@draftwise.example'], ['Help with a draft or your account', 'support@draftwise.example']],
          topics: [['Plans and the trial', 'pricing'], ['Privacy and your briefs', 'privacy'], ['Whether it suits what you write', 'fit']],
          privacy: 'We use your email to reply. Describe the document in general terms and leave out private drafts and client details.',
          message: 'What are you trying to write?'
        }, { tone: 'stage', layout: 'page' })
      ])
    ],
    collections: [
      {
        key: 'use-cases',
        settings: { name: 'Use cases', singularName: 'Use case', route: '/use-case/', kind: 'editorial', pages: { detail: true, archive: false }, fields: { brief: { type: 'list', label: 'Brief', itemLabel: 'Piece', titleField: 'swap', fields: { words: { type: 'string', label: 'Words before', default: '' }, swap: { type: 'string', label: 'Words to swap (marked), with any punctuation', default: '' } } } }, taxonomies: { categories: { label: 'Kinds', terms: { internal: { label: 'Internal' }, customer: { label: 'Customer-facing' } } } } },
        entryLayout: 'brief',
        entries: [
          { title: 'Meeting follow-ups', terms: { categories: ['internal'] }, publishedAt: '2026-01-07', draft: false, excerpt: 'Send what was decided and who owns what to everyone the same day, from your own notes.', featuredImage: sampleRef('draftwise-followup'), values: { brief: brief(['We met to', 'plan the website relaunch.'], ['We agreed that', 'the launch moves to 14 March,'], ['', 'Sam owns the pricing page'], ['and', 'copy review is on Thursday.'], ['Keep it', 'short and friendly.']) }, body: ['A follow-up records what was decided, who owns what and the next step.', '## What the draft includes', 'What was decided, who owns what and the next step, in a short email.', '## What you still check', 'That each owner and date is right, and anything the checklist says your brief did not ask for.', seeExample('Following up after a planning meeting')].join('\n\n') },
          { title: 'Project updates', terms: { categories: ['internal'] }, publishedAt: '2026-01-06', draft: false, excerpt: 'Turn a list of what happened this week into an update people read to the end.', featuredImage: sampleRef('draftwise-update'), values: { brief: brief(['An update on', 'the website relaunch'], ['for', 'the leadership team.'], ['Tell them', 'homepage copy is approved,'], ['', 'pricing waits on final prices'], ['and', 'we still launch on 14 March.']) }, body: ['A project update tells people where things stand and what comes next.', '## What the draft includes', 'A one-line summary, then what is done and what is next.', '## What you still check', 'Dates, names and anything that commits the team to something.', seeExample('A weekly project update')].join('\n\n') },
          { title: 'Policy summaries', terms: { categories: ['internal'] }, publishedAt: '2026-01-05', draft: false, excerpt: 'Explain a long policy in a few lines that people can act on.', featuredImage: sampleRef('draftwise-policy'), values: { brief: brief(['Here is', 'the remote work policy.'], ['Explain it to', 'all staff'], ['in', 'under 100 words.']) }, body: ['A summary helps people who will not read the whole policy.', '## What the draft includes', 'What changes, who it affects and where to read the full policy.', '## What you still check', 'That the summary does not leave out an obligation, and that it points to the full policy.', seeExample('Summarising a policy change')].join('\n\n') }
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
          fields: {
            provenance: { type: 'string', label: 'Where it comes from', default: '' },
            lines: { type: 'list', label: 'Lines of the draft', itemLabel: 'Line', titleField: 'text', fields: { text: { type: 'string', label: 'Line', required: true, multiline: true }, from: { type: 'string', label: 'What it came from (empty when nothing asked for it)', default: '', multiline: true } } }
          },
          taxonomies: { categories: { label: 'Kinds', terms: { internal: { label: 'Internal' }, customer: { label: 'Customer-facing' } } } }
        },
        entryLayout: 'example',
        entries: [
          { title: 'Following up after a planning meeting', terms: { categories: ['internal'] }, publishedAt: '2026-01-15', draft: false, excerpt: 'Three agreed points, and the short email written from them. The checklist flags one line the brief did not ask for.', featuredImage: sampleRef('draftwise-followup'), values: { provenance: PROVENANCE, lines: draftLines(DOCS.followup) }, body: exampleBody(DOCS.followup) },
          { title: 'A weekly project update', terms: { categories: ['internal'] }, publishedAt: '2026-01-13', draft: false, excerpt: 'Where the website relaunch stands, for the leadership team, in three lines.', featuredImage: sampleRef('draftwise-update'), values: { provenance: PROVENANCE, lines: draftLines(DOCS.update) }, body: exampleBody(DOCS.update) },
          { title: 'Summarising a policy change', terms: { categories: ['internal'] }, publishedAt: '2026-01-14', draft: false, excerpt: 'A long remote work policy, and the summary written from it for all staff.', featuredImage: sampleRef('draftwise-policy'), values: { provenance: PROVENANCE, lines: draftLines(DOCS.policy) }, body: exampleBody(DOCS.policy) },
          { title: 'Replying to a delayed order', terms: { categories: ['customer'] }, publishedAt: '2026-01-12', draft: false, excerpt: 'A customer email about a late order: what happened, when it arrives and how to change the day.', featuredImage: sampleRef('draftwise-email'), values: { provenance: PROVENANCE, lines: draftLines(DOCS.email) }, body: exampleBody(DOCS.email) }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}', phoneMenu: 'words',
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
