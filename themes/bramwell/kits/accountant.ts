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
 *   /about/               About               static page (`about`), with a sample engagement
 *   /team/                Team                static page (`team`), three contacts linked from Home
 *   /case-studies/        Worked examples     static page (`case-studies`), #receipt, #rota and #notebook
 *   /faqs/                FAQs                static page (`faqs`)
 *   /contact/             Contact             static page (`contact`), the consultation request form
 *   /privacy/             Privacy             static page (`privacy`), footer only
 *
 * The header groups the examples under Who we help and the team under About. Each client type goes
 * straight to its example, then to the relevant service. The footer includes every page and Privacy.
 *
 * No accreditations, outcomes or prices are stated: pricing is agreed with each client, so the kit has no pricing page.
 * The enquiry form never asks for passwords, identity numbers or financial records.
 */
import { privacyNotice, privacyPage } from './privacy';
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { entryTitle } from '../collections/entry';
import { entry, known } from './entries';
import { wordsOnPicture } from './openings';

/** A link to a section of the Who we help page. */
const clientLink = (anchor: string) => ({ ...pageLink('who-we-help'), anchor });

const exampleLink = (anchor: string) => ({ ...pageLink('case-studies'), anchor });

const COLUMN = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };

const ON_FIELD = { background: tok('color.on-field'), color: tok('color.field'), borderColor: tok('color.on-field') };

/** The four services as one large numbered index, each a way into its own page. */
function theIndex(b: ContentBuilder): string {
  const service = (id: string, number: string, title: string, entryId: string) =>
    b.el(id, 'div', { name: title, link: entry(entryId), interactionGroup: true, styles: { base: { color: 'inherit', textDecorationLine: 'none', borderBlockEnd: tok('border.default'), customCss: 'display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); align-items: baseline; padding-block: 1.25rem' } } }, [
      b.text(`${id}-number`, 'span', number, { name: 'Number', styles: { textStyle: tok('text.body'), fontWeight: '600' } }),
      b.text(`${id}-title`, 'h2', title, { name: 'Service', styles: entryTitle({ textStyle: tok('text.h2') }) })
    ]);
  return b.el('index', 'section', { name: 'The services', styles: { base: { background: tok('color.surface'), color: tok('color.text'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('index-column', 'div', { name: 'The services', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter)' }, phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } } }, [
      service('index-books', '01', 'Bookkeeping', 'en_bookkeeping'),
      service('index-accounts', '02', 'Accounts and tax', 'en_accounts'),
      service('index-payroll', '03', 'Payroll', 'en_payroll'),
      service('index-reports', '04', 'Reports you can read', 'en_reports')
    ])
  ]);
}

/** The three kinds of client by the first thing a bookkeeper asks: who gets paid? Each answer is as large as its band. */
function whoGetsPaid(b: ContentBuilder): string[] {
  const about = (id: string, title: string, text: string, example: string, label: string, ink?: ReturnType<typeof tok>) =>
    b.el(`${id}-about`, 'div', { name: title, styles: { base: { layout: 'stack', gap: tok('space.sm') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
      b.text(`${id}-title`, 'h2', title, { name: 'Kind of business', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '4' } } }),
      b.el(`${id}-words`, 'div', { name: 'What we do', styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' }, desktop: { columnSpan: '8' } } }, [
        b.text(`${id}-text`, 'p', text, { name: 'What we do', styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' } }),
        b.link(`${id}-link`, exampleLink(example), label, 'text', { name: 'Case study', icon: 'arrow-right', ...(ink ? { styles: { color: ink } } : {}) })
      ])
    ]);
  const band = (id: string, name: string, anchor: string | undefined, styles: Record<string, unknown>, children: string[]) =>
    b.el(id, 'section', { name, ...(anchor ? { anchor } : {}), styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), ...styles }, desktop: { paddingBlock: tok('space.2xl') } } }, [b.el(`${id}-column`, 'div', { name, styles: { base: { ...COLUMN, gap: tok('space.xl') } } }, children)]);
  return [
    b.el('paid', 'section', { name: 'Introduction', styles: { base: { background: tok('color.field'), color: tok('color.on-field'), paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('paid-column', 'div', { name: 'Introduction', styles: { base: { ...COLUMN, gap: tok('space.xs') } } }, [
        b.text('paid-title', 'h1', 'Who gets paid?', { name: 'Heading', styles: { textStyle: tok('text.h1') } }),
        b.text('paid-lead', 'p', 'We ask this first. The answer decides most of the work.', { name: 'Lead', styles: { textStyle: tok('text.lead') } })
      ])
    ]),
    band('you', 'Freelancers and sole proprietors', 'freelancers', { background: tok('color.field'), color: tok('color.on-field') }, [
      b.text('you-answer', 'p', 'You.', { name: 'Answer', styles: { fontWeight: '700', customCss: 'font-size: clamp(9rem, 40vw, 34rem); line-height: 0.74; letter-spacing: -0.065em; padding-block: 0.04em 0.12em' } }),
      about('you', 'Freelancers and sole proprietors', 'You do the work, send the invoices and, at some point in the year, face the tax return. We keep your records tidy, prepare and file the return from them, and show you where each figure came from.', 'receipt', 'The baker’s card receipt', tok('color.on-field'))
    ]),
    band('staff', 'Owner-managed businesses with staff', 'owner-managed', { background: tok('color.inverse'), color: tok('color.on-inverse') }, [
      b.el('staff-answer', 'p', { name: 'Answer', styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.75rem, 8.6vw, 7.5rem); line-height: 1; text-wrap: pretty' } } }, [
        b.text('staff-names', 'span', 'Ana, Ben, Carys, Dev, Elin, Femi, Grace, Hugo, Iris, Jon and Kit.', { name: 'Everybody' }),
        b.text('staff-you', 'span', 'Then you.', { name: 'The owner', styles: { color: tok('color.accent'), customCss: 'display: block' } })
      ]),
      about('staff', 'Owner-managed businesses with staff', 'Once people rely on you for their wages, the routine matters. We run the payroll to a calendar agreed with you, keep the books and the year-end accounts, and send a report each month that you can read over coffee.', 'rota', 'The shop’s changing rota', tok('color.on-inverse'))
    ]),
    band('new', 'New and first‑year businesses', 'new-businesses', { background: tok('color.surface-alt'), color: tok('color.text') }, [
      b.text('new-answer', 'p', 'Nobody, yet.', { name: 'Answer', styles: { fontWeight: '300', customCss: 'font-size: clamp(3.75rem, 17vw, 15rem); line-height: 0.95; letter-spacing: -0.055em; margin-inline-start: -0.03em' } }),
      about('new', 'New and first‑year businesses', 'Which software, where the receipts go, when to set money aside for tax: all easier to decide now than to fix later. We set up a routine you can keep to, look after the first year’s books and prepare your first accounts, explaining each step.', 'notebook', 'The repairer’s notebook')
    ])
  ];
}

/** Becoming a client, told by the letter in the middle of it: what will be done, how often, what it costs, and the line it waits for. */
function theEngagementLetter(b: ContentBuilder): string[] {
  const clause = (id: string, title: string, example: string) =>
    b.el(id, 'div', { name: title, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text(`${id}-title`, 'h3', title, { name: 'Clause', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
      b.text(`${id}-example`, 'p', example, { name: 'Example', styles: { textStyle: tok('text.lead'), maxWidth: '32em', customCss: 'text-wrap: pretty' } })
    ]);
  return [
    b.el('talk', 'section', { name: 'First, we talk', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('talk-column', 'div', { name: 'First, we talk', styles: { base: { ...COLUMN, gap: tok('space.md') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
        b.text('talk-title', 'h1', 'First, we talk', { name: 'Heading', styles: { base: { textStyle: tok('text.display') }, desktop: { columnSpan: '7' } } }),
        b.text('talk-text', 'p', 'About half an hour, by phone or video. How the business runs, how you keep your records now, any dates coming up. If we are not the right firm, we say so.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ]),
    b.el('letter', 'section', { name: 'Then we write it down', styles: { base: { background: tok('color.field'), color: tok('color.on-field'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), overflow: 'hidden' }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('letter-column', 'div', { name: 'Then we write it down', styles: { base: { ...COLUMN, gap: tok('space.xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('letter-words', 'div', { name: 'Introduction', styles: { base: { layout: 'stack', gap: tok('space.sm') }, desktop: { columnSpan: '4' } } }, [
          b.text('letter-title', 'h2', 'Then we write it down', { name: 'Heading', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
          b.text('letter-text', 'p', 'It is called an engagement letter. A page or two, in plain words. Take it away and read it twice.', { name: 'Text', styles: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: pretty' } })
        ]),
        b.el('letter-sheets', 'div', { name: 'The letter', styles: { base: { background: tok('color.surface-alt'), customCss: 'rotate: 1.6deg; box-shadow: 0 1px 2px rgb(0 0 0 / 20%)' }, phone: { customCss: 'rotate: 0.7deg' }, desktop: { columnSpan: '8' } } }, [
          b.el('letter-sheet', 'div', { name: 'First page', styles: { base: { background: tok('color.background'), color: tok('color.text'), layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), customCss: 'rotate: -2.4deg; box-shadow: 0 1px 3px rgb(0 0 0 / 22%), 0 18px 40px rgb(0 0 0 / 12%)' }, phone: { customCss: 'rotate: -1.1deg' }, desktop: { paddingBlockStart: tok('space.2xl'), gap: tok('space.xl') } } }, [
            b.el('letter-clauses', 'div', { name: 'What it says', styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingInline: tok('space.md') }, desktop: { gap: tok('space.xl'), paddingInline: tok('space.2xl') } } }, [
              b.text('letter-example', 'p', 'An example: a café with six staff', { name: 'Whose letter', styles: { textStyle: tok('text.body'), fontWeight: '600' } }),
              clause('letter-what', 'What we will do', 'Keep your books, pay your staff and prepare the accounts at the end of the year.'),
              clause('letter-often', 'How often', 'Books every month. Payroll every fortnight. Accounts once a year.'),
              clause('letter-cost', 'What it will cost', 'One amount, written here in figures, with anything that would change it.')
            ]),
            b.text('letter-yes', 'p', 'Nothing starts until you say yes.', { name: 'What it waits for', styles: { base: { background: tok('color.accent'), color: tok('color.inverse'), textStyle: tok('text.h1'), paddingBlock: tok('space.md'), paddingInline: tok('space.md'), customCss: 'text-wrap: balance' }, desktop: { paddingBlock: tok('space.lg'), paddingInline: tok('space.2xl') } } })
          ])
        ])
      ])
    ]),
    b.el('month', 'section', { name: 'Then one month together', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('month-column', 'div', { name: 'Then one month together', styles: { base: { ...COLUMN, gap: tok('space.md') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
        b.text('month-title', 'h2', 'Then one month, side by side', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '7' } } }),
        b.text('month-text', 'p', 'We set up the software, agree how your records reach us and take on the first month together. If some part of the routine does not suit you, this is when we change it.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ]),
    b.el('keep', 'section', { name: 'What not to send', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('keep-column', 'div', { name: 'What not to send', styles: { base: { ...COLUMN } } }, [
        b.text('keep-text', 'p', 'Until then, keep your account numbers, passwords and identity numbers to yourself. You do not need to send any of them to ask us a question.', { name: 'Text', styles: { textStyle: tok('text.h3'), fontWeight: '400', maxWidth: '38em', customCss: 'line-height: 1.45; text-wrap: pretty' } })
      ])
    ])
  ];
}

/** The team as the answer to "who do I ask?": a face in the line like a word, and the question to bring
 * them. Each line is a block, not a paragraph: the Builder keeps pictures out of paragraphs. */
function whoToAsk(b: ContentBuilder): string[] {
  const ask = (id: string, picture: string, name: string, question: string) =>
    b.el(id, 'div', { name, styles: { base: { customCss: 'display: block; text-wrap: pretty' } } }, [
      b.text(`${id}-ask`, 'span', 'Ask', { name: 'Ask' }),
      b.el(`${id}-who`, 'div', { name, styles: { base: { customCss: 'display: inline-block; max-width: 100%; overflow-wrap: anywhere' } } }, [
        // The name follows in the same line, so the picture says nothing of its own.
        b.image(`${id}-face`, { ...sampleImage(picture), decorative: true }, { name: 'Face', styles: { base: { objectFit: 'cover', objectPosition: '50% 18%', customCss: 'display: inline-block; width: 1.5em; height: 1.18em; vertical-align: -0.24em; margin-inline: 0.04em 0' } } }),
        b.text(`${id}-name`, 'span', name, { name: 'Name' })
      ]),
      b.text(`${id}-question`, 'span', question, { name: 'What to ask' })
    ]);
  const does = (id: string, name: string, role: string, text: string) =>
    b.el(id, 'div', { name, anchor: id, styles: { base: { layout: 'stack', gap: tok('space.2xs') }, desktop: { columnSpan: '4' } } }, [
      b.text(`${id}-name`, 'h3', name, { name: 'Name', styles: { textStyle: tok('text.h2') } }),
      b.text(`${id}-role`, 'p', role, { name: 'Role', styles: { textStyle: tok('text.lead'), fontWeight: '600' } }),
      b.text(`${id}-text`, 'p', text, { name: 'What they do', styles: { textStyle: tok('text.lead'), maxWidth: '32em', marginBlockStart: tok('space.xs'), customCss: 'text-wrap: pretty' } })
    ]);
  return [
    b.el('ask', 'section', { name: 'Who to ask', styles: { base: { background: tok('color.field'), color: tok('color.on-field'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('ask-column', 'div', { name: 'Who to ask', styles: { base: { ...COLUMN, gap: tok('space.lg') } } }, [
        b.text('ask-title', 'h1', 'Who do I ask?', { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
        b.el('ask-lines', 'div', { name: 'Ask one of us', styles: { base: { textStyle: tok('text.display'), layout: 'stack', gap: '0.42em', customCss: 'font-size: clamp(2.5rem, 7vw, 5.6rem); line-height: 1.2; text-wrap: pretty' } } }, [
          ask('ask-mei', 'p-mei-tanaka', 'Mei', 'what you earned last month.'),
          ask('ask-james', 'p-james-whitlow', 'James', 'whether to buy the van now or in April.'),
          ask('ask-priya', 'p-priya-nair', 'Priya', 'how to stop typing everything twice.')
        ])
      ])
    ]),
    b.el('yours', 'section', { name: 'Your usual contact', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('yours-column', 'div', { name: 'Your usual contact', styles: { base: { ...COLUMN, gap: tok('space.md') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
        b.text('yours-title', 'h2', 'Or start with your usual contact', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '7' } } }),
        b.text('yours-text', 'p', 'You’ll have one person to call about anything on this list. When they take a holiday, we tell you who’s covering the desk and bring that person up to date.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ]),
    b.el('desks', 'section', { name: 'What each of us does', styles: { base: { background: tok('color.surface-alt'), color: tok('color.text'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('desks-column', 'div', { name: 'What each of us does', styles: { base: { ...COLUMN, gap: tok('space.xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        does('desk-mei', 'Mei Tanaka', 'Bookkeeping lead', 'Runs the monthly books and the payroll. If a figure looks wrong, Mei rings you that week.'),
        does('desk-james', 'James Whitlow', 'Partner, accounts and tax', 'Prepares the year-end accounts and tax returns, and has the first conversation with most new clients.'),
        does('desk-priya', 'Priya Nair', 'Client onboarding manager', 'Spends the first month with you, from choosing software to getting a receipt from your pocket to us.')
      ])
    ])
  ];
}

const SERVICE_FIELDS = {
  rhythm: { type: 'string', label: 'How often it recurs' },
  facts: {
    type: 'list',
    label: 'At a glance',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } }
  },
  exampleTitle: { type: 'string', label: 'What the worked example is' },
  example: {
    type: 'list',
    label: 'Worked example',
    itemLabel: 'Line',
    titleField: 'label',
    description: 'The sum the page opens with, one line at a time. Leave it empty and the page opens with the name alone.',
    fields: { label: { type: 'string', label: 'What it is', required: true }, amount: { type: 'string', label: 'Amount' } }
  },
  resultLabel: { type: 'string', label: 'What the total is' },
  result: { type: 'string', label: 'Total' },
  exampleNote: { type: 'string', label: 'What you do with it', multiline: true }
};

const PEOPLE = [
  { portrait: sampleImage('p-james-whitlow'), name: 'James Whitlow', role: 'Partner, accounts and tax', bio: 'Leads year-end accounts and tax returns, and the first conversation with most new clients.', link: { ...pageLink('team'), anchor: 'desk-james' } },
  { portrait: sampleImage('p-priya-nair'), name: 'Priya Nair', role: 'Client onboarding manager', bio: 'Sets up software, agrees the routine and makes sure you know who to ask in the first month.', link: { ...pageLink('team'), anchor: 'desk-priya' } },
  { portrait: sampleImage('p-mei-tanaka'), name: 'Mei Tanaka', role: 'Bookkeeping lead', bio: 'Runs the monthly bookkeeping and payroll, and is usually the person who asks the question about the receipt.', link: { ...pageLink('team'), anchor: 'desk-mei' } }
];

const QUESTIONS = [
  { question: 'Which businesses do you work with?', answer: 'Mostly freelancers, sole proprietors and owner-managed businesses with a small team, plus newer businesses setting up their books. If your situation is more complex than we can handle well, we will say so in the first conversation.' },
  { question: 'What happens at the first consultation?', answer: 'A conversation of about half an hour. We ask how the business runs, how you keep records now and what is worrying you. You ask us whatever you like. If we can help, we explain what we would do and how it would work. Nothing is agreed until you have it in writing.' },
  { question: 'How is the work priced?', answer: 'It depends on what you need, so we agree it with you in writing before any work starts. We do not publish prices on this site.' },
  { question: 'Which accounting software do you use?', answer: 'We work with the main cloud accounting packages, and can set one up for you or take over one you already use. Tell us what you have at the first conversation.' },
  { question: 'How do I send you documents?', answer: 'Once you are a client we agree a secure way to share records. Please do not send financial records, passwords or identity numbers through this website’s form.' },
  { question: 'Can you help if my bookkeeping or filings are behind?', answer: 'Often, yes. Tell us roughly how far behind you are, and we will explain how we would catch up, what we would need from you and how long it is likely to take, before any work begins.' }
];

export const ACCOUNTANT_KIT: SiteKit = siteKit(
  {
    id: 'accountant',
    name: 'Accountant',
    description:
      'An accounting practice for independent businesses. Includes a service directory, three worked examples, a sample agreement, a team page, FAQs and a consultation request.',
    siteTypes: ['business'],
    variation: 'ledger',
    tags: ['accountant', 'accounting firm', 'bookkeeping', 'bookkeeper', 'tax returns', 'payroll', 'small business', 'professional services'],
    sampleSiteName: 'Clearbrook Accounting',
    siteDescription: '{siteName} provides bookkeeping, payroll, year-end accounts and tax returns for independent and owner-managed businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} provides bookkeeping, payroll, year-end accounts and tax returns for independent and owner-managed businesses.' }, (b) => [
        // The kit opens on what most people bring: a year of receipts in a tin.
        wordsOnPicture(b, 'tin', {
          name: 'A year in a biscuit tin', picture: 'receipt-tin', ink: '#17160F', paint: '#FFD03A', shape: '9/5', frame: '100% 60%', crop: '92% 50%', measure: '51vw', size: 'clamp(3.25rem, 6vw, 5.25rem)',
          heading: 'Accounting for independent businesses',
          lead: 'We keep the books, run the payroll, file what is due and explain what the numbers mean. Freelancers are welcome too.',
          action: 'Request a consultation', page: 'contact', ground: { background: tok('color.field'), color: tok('color.on-field') },
          button: { base: { background: '#17160F', color: '#FFFFFF', borderColor: '#17160F' }, tablet: ON_FIELD, phone: ON_FIELD }
        }),
        theIndex(b),
        // Each client type leads to its own band and then to a worked example.
        b.place('features.grid', {
          eyebrow: 'Who we help',
          heading: 'Start with the kind of business you run',
          lead: 'The work looks different for a freelancer, a business with staff and a business in its first year. Pick the one that sounds like you.',
          items: [
            { icon: 'user', title: 'Freelancers and sole proprietors', tag: 'Bookkeeping, tax returns', description: 'Records, tax returns and a clear view of what you can take out of the business.', linkLabel: 'How we help', link: clientLink('freelancers') },
            { icon: 'users', title: 'Owner-managed businesses with staff', tag: 'Bookkeeping, payroll, accounts, reports', description: 'Monthly books, payroll, year-end accounts and a regular look at the numbers.', linkLabel: 'How we help', link: clientLink('owner-managed') },
            { icon: 'sprout', title: 'New and first‑year businesses', tag: 'Set-up, bookkeeping, first accounts', description: 'Setting up your records properly from the start, and knowing what the first year asks of you.', linkLabel: 'How we help', link: clientLink('new-businesses') }
          ]
        }, { variant: { layout: 'default', tone: 'muted' } }),
        b.place('team.grid', {
          eyebrow: '',
          heading: 'The people who will look after your books',
          lead: 'You will know who to ask, and they will know your business.',
          people: PEOPLE
        }, { variant: { layout: 'wide' } }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'From the first call to the first month',
          lead: '',
          steps: [
            { title: 'A first conversation', description: 'About half an hour. We ask how the business runs and what you need, and you ask us anything.', outcome: 'Whether we can help, and how' },
            { title: 'The engagement letter', description: 'What we will do, how often, who does what, and what it will cost. You read it and decide.', outcome: 'A letter to read and sign, or not' },
            { title: 'Setting up and settling in', description: 'We set up software and routines, take on the first month’s records, and check that everything works for you.', outcome: 'Software and a routine set up with you' }
          ],
          actionLabel: 'Read about the first month',
          actionStyle: 'secondary',
          actionLink: pageLink('getting-started')
        }, { variant: { tone: 'inverse', layout: 'across' } }),
        b.place('faq.list', {
          eyebrow: '',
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
          secondaryLabel: 'More questions and answers',
          secondaryLink: pageLink('faqs'),
          note: 'We reply by email.'
        }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'who-we-help', title: 'Who we help', route: '/who-we-help/', description: 'The kinds of business {siteName} works with: freelancers, owner-managed businesses with staff, and new businesses.' }, (b) => [
        ...whoGetsPaid(b),
        b.place('cta.banner', { eyebrow: '', heading: 'Not sure which one you are?', lead: 'Tell us what you do now and what you would like to hand over.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: 'All case studies', secondaryLink: pageLink('case-studies'), note: 'We reply by email.' }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'getting-started', title: 'Getting started', route: '/getting-started/', description: 'How becoming a client of {siteName} works, in three stages.' }, (b) => [
        ...theEngagementLetter(b),
        b.place('cta.banner', { eyebrow: '', heading: 'Ready for the first conversation?', lead: 'Request a consultation and tell us a little about the business. That half hour is where it all starts.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: 'About the practice', secondaryLink: pageLink('about'), note: 'We reply by email.' }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} keeps in touch between year ends, who checks your figures and how we agree the work.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About the practice',
          heading: 'A year is a long time to remember a receipt',
          lead: 'When did you buy the flour? Which van was in for repairs? We keep in touch throughout the year so we can ask while the answers are still fresh.',
          image: sampleImage('ledger-desk')
        }, { variant: { tone: 'field', layout: 'split' } }),
        b.place('content.text', {
          eyebrow: 'Between year ends',
          heading: 'One person who knows your business',
          body: [
            'If Tuesday is market day, we’ll ring on Wednesday. If you take on extra staff every December, we’ll check the payroll dates with you in November.',
            'One of us gets to know the business and keeps a short record of the routine. If your usual contact is away, the person covering the desk can pick up where you left off.',
            { type: 'p', spans: [{ text: 'Meet ' }, { text: 'the people behind the books', link: pageLink('team') }, { text: ' and see who to ask about a payslip, a filing or a change of software.' }] }
          ]
        }),
        b.place('pricing.scope', {
          eyebrow: 'An example agreement',
          heading: 'Keeping the monthly books',
          lead: 'The engagement letter sets out the work on both sides of the desk. Here is one way to divide it.',
          feeLabel: 'What it costs',
          fee: 'Agreed in writing',
          basis: 'We quote once we know how you take payments, how many records arrive each month and which jobs you want to keep.',
          includedHeading: 'We look after',
          included: [
            { text: 'Recording sales and purchases' },
            { text: 'Matching payments to the bank statement' },
            { text: 'A monthly summary and a list of open questions' }
          ],
          extrasHeading: 'You look after',
          extras: [
            { text: 'Passing on invoices and receipts by the agreed day' },
            { text: 'Identifying payments we cannot match' },
            { text: 'Checking the summary and telling us what needs a second look' }
          ],
          note: 'We agree payroll and year-end work separately.',
          actionLabel: 'See the bookkeeping service', actionLink: entry('en_bookkeeping')
        }, { variant: { layout: 'columns', tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '', heading: 'Where do your receipts go?',
          lead: 'A tin, a folder on your phone or the pocket of a jacket is a perfectly good place to start the conversation.',
          primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'),
          secondaryLabel: 'Read the case studies', secondaryLink: pageLink('case-studies'), note: ''
        }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'case-studies', title: 'Case studies', route: '/case-studies/', description: 'Three worked examples of everyday bookkeeping, payroll and reporting for small businesses.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Case studies',
          heading: 'A receipt, a rota and a notebook',
          lead: 'Three everyday questions from businesses of different sizes. The examples are fictional so we can show the work without sharing anyone’s records.',
          factsHeading: 'Choose an example',
          facts: [
            { label: 'A baker working alone', value: 'Bookkeeping', link: exampleLink('receipt') },
            { label: 'A shop with staff', value: 'Payroll', link: exampleLink('rota') },
            { label: 'A new repair business', value: 'Reporting', link: exampleLink('notebook') }
          ]
        }, { variant: { layout: 'column-end', panel: 'index', size: 'compact' } }),
        b.place('content.media', {
          eyebrow: '01  /  Working alone',
          heading: 'Was that flour paid for twice?',
          body: [
            'A baker pays for an extra delivery by card on Saturday. On Monday an invoice arrives for the same sacks. The invoice goes into one folder and the card slip into another.',
            'Mei matches the delivery number on both pieces of paper. She records one purchase, attaches both records and marks the invoice as paid. Next month the baker can see the two documents together.'
          ],
          points: [],
          image: sampleImage('cafe-owner'), smallScreen: 'copy',
          linkLabel: 'How we keep the books', link: entry('en_bookkeeping')
        }, { anchor: 'receipt', name: 'A baker’s receipts', variant: { layout: 'media-end' } }),
        b.place('data.table', {
          eyebrow: '02  /  A business with staff',
          heading: 'Who worked the late shift?',
          lead: 'The shop rota shows who was due in. A note behind the till says two people swapped. Mei and the manager agree a single record for the next pay run.',
          caption: 'How the shop checks a change to the rota',
          table: {
            columns: [
              { id: 'col_stage', label: 'When' },
              { id: 'col_person', label: 'Who' },
              { id: 'col_action', label: 'What they record' }
            ],
            rows: [
              { id: 'row_shift', cells: { col_stage: [{ text: 'At close' }], col_person: [{ text: 'Shift lead' }], col_action: [{ text: 'The hours each person worked' }] } },
              { id: 'row_week', cells: { col_stage: [{ text: 'End of the week' }], col_person: [{ text: 'Manager' }], col_action: [{ text: 'Any changes, checked with the staff involved' }] } },
              { id: 'row_pay', cells: { col_stage: [{ text: 'Before pay day' }], col_person: [{ text: 'Mei' }], col_action: [{ text: 'The hours used in the draft payroll for approval' }] } }
            ]
          },
          note: 'The manager signs off the draft against the same sheet.',
          source: 'What the payroll service covers', sourceLink: entry('en_payroll')
        }, { anchor: 'rota', name: 'The shop rota', variant: { tone: 'muted' } }),
        b.place('content.brief', {
          eyebrow: '03  /  A new business', reference: 'First monthly report',
          heading: 'Which jobs are still unpaid?',
          lead: 'A repairer keeps a notebook of every job that leaves the bench. A tick means the customer collected the item. It also used to mean the bill was paid. James separates the two questions in the first report.',
          facts: [
            { label: 'On collection', value: 'Record the job number and date.' },
            { label: 'On payment', value: 'Match the payment to the job number.' },
            { label: 'At month end', value: 'List the jobs collected but still unpaid.' }
          ],
          actionLabel: 'Explore the reporting service', actionLink: entry('en_reports')
        }, { anchor: 'notebook', name: 'The repair book' }),
        b.place('cta.banner', {
          eyebrow: '', heading: 'What needs unpicking?',
          lead: 'Describe the part of the routine that takes longest. Keep the actual records with you for now.',
          primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'),
          secondaryLabel: 'How we get started', secondaryLink: pageLink('getting-started'), note: ''
        }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'team', title: 'Team', route: '/team/', description: 'The people at {siteName} who will look after your books.' }, (b) => [
        ...whoToAsk(b),
        b.place('cta.banner', { eyebrow: '', heading: 'Who would you like to speak to?', lead: 'Tell us what you need help with and we’ll put you in touch with the right person.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: 'How we share the work', secondaryLink: pageLink('about'), note: 'We reply by email.' }, { variant: { tone: 'close' } })
      ]),
      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Practical questions about working with {siteName}: who we help, how the first conversation works, pricing and documents.' }, (b) => [
        b.place('faq.list', { eyebrow: '', heading: 'Practical questions', headingLevel: 'h1', lead: 'What people usually ask before they get in touch.', items: QUESTIONS }, { variant: { layout: 'register', tone: 'field' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Another question?', lead: 'Include it in your message. We can cover it on the first call.', primaryLabel: 'Request a consultation', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'inverse', layout: 'line' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request a consultation with {siteName}: tell us which service you need and how big the business is.' }, (b) => [
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Request a consultation',
          headingLevel: 'h1',
          lead: 'Start with the work, then tell us who you are. Please do not include account numbers, passwords or identity numbers.',
          stepsHeading: 'From tick to first month',
          steps: [
            { title: 'We reply by email', text: 'To arrange a first conversation at a time that suits you.' },
            { title: 'A first conversation', text: 'About half an hour, by phone or video. We ask how the business runs and what you need, and you ask us anything.' },
            { title: 'The engagement letter', text: 'What we will do, how often and what it will cost. Nothing starts until you have said yes.' }
          ],
          contacts: [
            { icon: 'mail', label: 'Email', value: 'hello@clearbrook.example', link: { type: 'email', target: 'hello@clearbrook.example' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0172', link: { type: 'tel', target: '+15550172' } }
          ],
          fields: [
            {
              label: 'Tick what you want to hand\u00a0over',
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
            { group: 'Your details', label: 'Name', name: 'name', type: 'text', required: true },
            { label: 'Email', name: 'email', type: 'email', required: true },
            { label: 'Phone', name: 'phone', type: 'tel', required: false },
            { label: 'Business name', name: 'business', type: 'text', required: false },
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
          privacyNotice: privacyNotice('We use your answers to arrange a consultation. Please leave financial records out of the form.')
        }, { variant: { layout: 'guided' } })
      ]),
      privacyPage('hello@clearbrook.example', 'What we ask when you request a consultation and how to keep your records separate.', [
        { title: 'Your consultation request', body: ['We ask for contact details, the services you are interested in and a little about the business, including its size. We use this to prepare for a first conversation. We reply by email and use your preference to arrange a time.'] },
        { title: 'Your records', body: ['Keep passwords, identity numbers, statements and tax records out of the form. If you become a client, we agree a secure way to share records with you.'] }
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
              exampleTitle: 'An example: one bank account, one month.',
              example: [
                { label: 'What your books say you have', amount: '7,068.20' },
                { label: 'The van’s service, paid and never written down', amount: '−600.00' },
                { label: 'A card payment with no receipt', amount: '−48.00' },
                { label: 'Bank charges', amount: '−12.00' }
              ],
              resultLabel: 'What the bank says',
              result: '6,408.20',
              exampleNote: 'We find the difference, then ask you about the receipt.',
              facts: [
                { label: 'Suited to', value: 'Anyone with regular transactions and nobody to write them down' },
                { label: 'Recurring support', value: 'Available monthly or quarterly' },
                { label: 'Bring this to the first conversation', value: 'How you keep records now, the software you use, and a rough idea of monthly transactions' }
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
              exampleTitle: 'An example: a small company’s year.',
              example: [
                { label: 'Sales', amount: '148,200' },
                { label: 'What it cost to make them', amount: '−61,350' },
                { label: 'Wages', amount: '−38,400' },
                { label: 'Rent, van and everything else', amount: '−21,050' }
              ],
              resultLabel: 'Profit, before tax',
              result: '27,400',
              exampleNote: 'You read every line of this before any of it is filed.',
              facts: [
                { label: 'Suited to', value: 'Sole proprietors, partnerships and owner-managed companies' },
                { label: 'Recurring support', value: 'Available as a yearly service, with or without bookkeeping' },
                { label: 'Bring this to the first conversation', value: 'Your year-end date, the type of business, and whether the last filing is complete' }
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
              exampleTitle: 'An example: one person, one month.',
              example: [
                { label: 'Basic pay', amount: '2,400.00' },
                { label: 'An extra shift', amount: '120.00' },
                { label: 'A day’s unpaid leave', amount: '−100.00' },
                { label: 'Tax and other deductions', amount: '−410.00' }
              ],
              resultLabel: 'In the bank on Friday',
              result: '2,010.00',
              exampleNote: 'You approve the run before anybody is paid.',
              facts: [
                { label: 'Suited to', value: 'Anyone with staff, from the first hire' },
                { label: 'Recurring support', value: 'Available weekly, every two weeks or monthly' },
                { label: 'Bring this to the first conversation', value: 'How many people you pay, how often, and what you use for payroll now' }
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
            excerpt: 'A monthly report on the numbers, and a conversation about what they mean for the next few months.',
            values: {
              rhythm: 'Monthly',
              exampleTitle: 'An example: one month at a small bakery.',
              example: [
                { label: 'What you planned to make', amount: '4,200' },
                { label: 'Better sales than you planned', amount: '1,350' },
                { label: 'Flour went up', amount: '−620' },
                { label: 'Overtime', amount: '−480' }
              ],
              resultLabel: 'What you made',
              result: '4,450',
              exampleNote: 'Then we ring you, and talk about the flour.',
              facts: [
                { label: 'Suited to', value: 'Owners who want to see the numbers regularly and talk them through' },
                { label: 'Recurring support', value: 'Available monthly or quarterly, alongside bookkeeping' },
                { label: 'Bring this to the first conversation', value: 'The questions you would like the numbers to answer' }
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
          { label: 'Case studies', link: pageLink('case-studies'), sub: true },
          { label: 'Getting started', link: pageLink('getting-started') },
          { label: 'About', link: pageLink('about') },
          { label: 'Team', link: pageLink('team'), sub: true },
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
          { label: 'Case studies', link: pageLink('case-studies'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '2' },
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
