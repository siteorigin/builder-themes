/**
 * Broadsheet's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's, so it improves in one place),
 * `{pageTitle}` is the new page's title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`:
 * Home), or no link and no label when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name. The
 * rest are the pages a publication has: three front pages (an issue, a newsletter, a research group), the index, back
 * issues, the masthead, letters, submissions, stockists, events, data, rates for sponsors, a subscription offer, a photo essay and a policy.
 *
 * A front page has one lead (REVIEW.md D11): a statement hero with no kicker, a lead story carrying its section label,
 * or a newsletter's sign-up. Every later section opens once, with one line, a heading or a label, so a component that
 * starts with a kicker over its heading has the kicker cleared here. Runs of entries stay on the page's ground, the
 * soft ground marks one section of another kind, and the dark ground is the footer's.
 */
import type { PageLayout } from '@catalogue/content';
import type { ResponsiveStyles } from '@shared/types';
import { pageLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { EARLIER_ISSUES } from '../issues';

/** The page's title, given to the section the page opens with, so the page starts on its own business. */
const title = { eyebrow: '', heading: '{pageTitle}', headingLevel: 'h1' };

/** A page's own title over its section front, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}, variant?: Record<string, string>) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props }, variant && { variant });

const muted = { variant: { tone: 'muted' } };

/**
 * The subscription notice's button. A banner starts with one that writes to an example address; content sends it to
 * the site's Subscribe page, and a site without one shows the notice with no button.
 */
const subscribe = { primaryLink: pageLink('subscribe') };

/** Example notices stay with the layouts so a blank form never promises a particular use of the answers. */
export const letterNotice = [{ type: 'p', spans: [{ text: 'We use your email to reply. If we’d like to print your letter, we’ll ask first.' }] }];

/** The same exchange can run in two columns after the postcard, or on the reading measure on its own page. */
export const readersLetters = [
  {
    quote: 'You can walk all nine bridges in a night, as Tomas Lindqvist did, if you have the knees for it. At seventy-six I walked one a week and stopped for a cup of tea at each end.',
    name: 'Nora Whitcombe',
    role: 'Harbor City',
    source: 'On “Nine Bridges,” Issue 14',
    replyBy: 'Tomas Lindqvist',
    reply: 'I wish I’d done the same. I reached the waterworks five minutes before the café opened and spent the longest five minutes of the walk standing still.'
  },
  {
    quote: 'My mother was the last person to leave the Wren Street library most nights. She took the register home to add up the day’s loans. It was my job to rule the line under the total.',
    name: 'Max Avery',
    role: 'West Hill',
    source: 'On “Reading Rooms,” Issue 14',
    replyBy: 'Priya Natarajan',
    reply: 'The registers are still there, in a cupboard with the old rubber stamps. The librarian showed me a Friday in June 1968 when 312 books went out in a day.'
  }
];

/**
 * A signup form in a section of its own on the reading measure, not connected to any service until the author connects
 * it. It opens with one line, its heading (REVIEW.md D11). One that leads its page takes the Content width, so its
 * headline has room past the form's measure.
 */
export const signupSection = (b: ContentBuilder, props: Record<string, unknown> = {}, opts: { anchor?: string; tone?: string; width?: string; spacing?: string; overrides?: Record<string, ResponsiveStyles> } = {}) => {
  const signup = b.place('block.signup', {
    endpoint: '',
    accessKey: '',
    privacyNotice: [{ type: 'p', spans: [{ text: 'We use your address for this newsletter. You can unsubscribe in any issue.' }] }],
    ...props
  });
  return b.place('layout.section', {}, { variant: { width: opts.width ?? 'reading', ...(opts.tone ? { tone: opts.tone } : {}), ...(opts.spacing ? { spacing: opts.spacing } : {}) }, slots: { content: [signup] }, ...(opts.overrides ? { overrides: opts.overrides } : {}), ...(opts.anchor ? { anchor: opts.anchor } : {}) });
};

export const seminarNote = 'Admission is free. The doors open at 17:30. For step-free access, use the elevator in the courtyard.';

/** One choice for each talk in the sample programme. The form stays unconnected until the organiser sets it up. */
const seminarChoices = defaultItems('content.schedule', 'items', () => ({})).map(({ title, date }, i) => ({
  id: `seminar-${i + 1}`,
  label: String(title),
  value: String(date)
}));

// The Questions page also covers delivery problems, gifts, permissions and corrections.
const readerQuestions = [
  ...defaultItems('faq.list', 'items', () => ({})),
  ...[
    ['My copy hasn’t arrived. What should I do?', 'Give it ten working days after the posting date. Then contact subscriptions with the issue number and your postcode so we can trace it or send a replacement.'],
    ['Can I change my delivery address?', 'Yes. Send the subscriptions desk both addresses by the twentieth of the month before the next issue.'],
    ['Can I give a gift subscription?', 'Yes. We can send the first copy to you to wrap, then post the rest of the year’s issues directly to the reader.'],
    ['Where can I get a single issue?', 'Ask at your local independent bookshop. For an older number, write to us with the cover title or the name of an essay.'],
    ['May I reprint a photograph or a map?', 'Write to the letters desk with the issue, page number and intended use. We’ll put you in touch with the photographer or cartographer.'],
    ['How do I report a mistake?', 'Send the passage and a source to the letters desk. We check it with the author and print any correction with the online piece and in the next issue.']
  ].map(([question, text]) => ({ question, answer: [{ type: 'p', spans: [{ text }] }] }))
];

export const BROADSHEET_LAYOUTS: PageLayout[] = [
  // The page starters the Builder asks every theme for by name.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title as a section front, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'The page’s title beside what you offer, then how it works as numbered steps.', category: 'services', tags: ['services', 'what we offer', 'subscription', 'membership'] }, (b) => [
    b.place('features.grid', title, { variant: { layout: 'sticky-split', size: 'page' } }),
    b.place('content.steps', {
      heading: 'From the order to your door',
      lead: 'Already reading online? Start a print subscription with the same email address.',
      steps: [
        { showIcon: true, icon: 'check', title: 'Choose a rate', description: 'A year covers four issues. Choose a subscription for yourself or send one as a gift.' },
        { showIcon: true, icon: 'mail', title: 'Tell us where to post it', description: 'Give us the reader’s name and postal address. The receipt goes to you, even for a gift.' },
        { showIcon: true, icon: 'book-open', title: 'Start reading', description: 'We email the archive link straight away. Your first printed copy arrives with the next issue.' }
      ],
      actionLabel: 'See the rates',
      actionLink: pageLink('subscribe')
    }, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'The page’s title beside the editor’s letter with its drop cap, then the staff box.', category: 'about', tags: ['about', 'story', 'masthead', 'who we are'] }, (b) => [
    b.place('content.text', title, { variant: { layout: 'default' } }),
    b.place('team.grid', { eyebrow: '' }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'The addresses for letters, tips and advertising as large as headlines under the page’s title, and a form for letters to the editor.', category: 'contact', tags: ['contact', 'letters', 'get in touch', 'form'] }, (b) => [
    b.place('contact.details', title, { variant: { layout: 'lines' } }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: letterNotice }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Subscribe', description: 'The rates side by side under the page’s title, and the questions readers ask before subscribing.', category: 'pricing', tags: ['pricing', 'subscribe', 'rates', 'plans', 'membership'] }, (b) => [
    b.place('pricing.plans', title),
    b.place('faq.list', {}, { variant: { tone: 'muted', layout: 'beside' } })
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'Searchable answers about subscriptions, delivery and permissions, followed by the desks that can help.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    b.place('faq.list', { ...title, lead: '', searchable: true, opening: 'first', items: readerQuestions }, { variant: { layout: 'beside' } }),
    b.place('contact.details', {
      heading: 'Still have a question?',
      lead: 'Write to the desk that handles it. If you’re unsure, send it to Letters.',
      items: defaultItems('contact.details', 'items', (_item, i) => ({
        note: [
          'Letters for publication, permissions and corrections.',
          'Send a lead for a story or tell us who to call.',
          'Ask about rates and dates for the next newsletter.',
          'For a missing issue, have your postcode ready.'
        ][i]
      }))
    }, { variant: { tone: 'muted', layout: 'desks' } })
  ]),

  // Front pages.
  // A statement hero, then the index it promises: no entry set larger than the section's heading.
  pageLayout({ id: 'home-issue', name: 'Home: the issue', description: 'The current issue’s cover line as a centred statement, its pieces as an index, the departments inside, and a subscription notice.', category: 'home', tags: ['home', 'magazine', 'quarterly', 'issue', 'journal'] }, (b) => [
    b.place('hero.centered', { primaryLabel: 'See the back issues', primaryLink: pageLink('issues'), secondaryLabel: 'Subscribe', secondaryLink: pageLink('subscribe') }),
    b.place('blog.posts', { count: 4 }, { variant: { layout: 'standard' } }),
    b.place('tabs.showcase', { eyebrow: '' }, muted),
    b.place('cta.banner', subscribe)
  ]),
  // The sign-up is the lead (its title, standfirst and field one opening), then the issues as a dated index, which the
  // collection keeps current.
  pageLayout({ id: 'home-newsletter', name: 'Home: newsletter', description: 'The sign-up as the page’s lead, then the issues as a dated index.', category: 'home', tags: ['home', 'newsletter', 'email', 'weekly', 'letter'] }, (b) => [
    signupSection(b, { headingLevel: 'h1', align: 'center' }, { anchor: 'signup', width: 'default' }),
    b.place('blog.posts', { heading: 'Recent issues', lead: '', count: 6 }, { variant: { layout: 'text' } })
  ]),
  // The lead story is the first section and carries its section label; more stories follow on the same ground.
  pageLayout({ id: 'home-front', name: 'Home: front page', description: 'A front page: the lead story set large over two columns of briefs, the latest from the index, and a notice.', category: 'home', tags: ['home', 'front page', 'news', 'reports', 'research'] }, (b) => [
    b.place('features.bento', { headingLevel: 'h1' }),
    b.place('blog.posts', { count: 6 }, { variant: { layout: 'grid' } }),
    b.place('cta.banner', subscribe)
  ]),

  // Other kinds of page.
  // One feed: a featured entry above an index of the latest would show the newest twice.
  pageLayout({ id: 'blog', name: 'Index', description: 'The latest entries as an index under the page’s title: datelines, headlines, standfirsts and bylines.', category: 'blog', tags: ['blog', 'news', 'journal', 'essays', 'archive', 'index'] }, (b) => [
    b.place('blog.posts', {
      ...title,
      lead: '',
      count: 10,
      filterBy: 'category',
      emptyMessage: 'New articles will appear here as they are published.'
    }, { variant: { layout: 'standard' } })
  ]),
  // Only Home is certain to exist. Further links can follow the titles and descriptions of the pages chosen.
  pageLayout({ id: 'directory', name: 'Site index', description: 'A page directory starting with Home, followed by the latest published articles. Add pages in reading order and their titles and summaries will follow.', category: 'other', tags: ['directory', 'index', 'pages', 'sitemap', 'contents'] }, (b) => [
    b.place('content.pages', { ...title, showImages: false, items: [{ pageLink: pageLink('home'), group: 'Start here' }] }),
    b.place('blog.posts', { heading: 'Latest articles', count: 8, filterBy: 'category' }, { variant: { layout: 'text', tone: 'muted' } })
  ]),
  pageLayout({ id: 'issues', name: 'Back issues', description: 'A searchable archive under the page’s title, its number larger than any headline, with its date and contents, and a subscription notice.', category: 'blog', tags: ['issues', 'archive', 'back issues', 'magazine', 'contents'] }, (b) => [
    b.place('blog.issues', {
      ...title,
      searchable: true,
      items: [...defaultItems('blog.issues', 'items', () => ({})), ...EARLIER_ISSUES]
    }, { variant: { layout: 'numerals' } }),
    b.place('cta.banner', subscribe, muted)
  ]),
  pageLayout({ id: 'team', name: 'Masthead', description: 'A ruled line for each person under the page’s title, and how a piece goes from pitch to print.', category: 'team', tags: ['team', 'people', 'staff', 'masthead', 'contributors'] }, (b) => [
    b.place('team.grid', title, { variant: { layout: 'directory' } }),
    b.place('content.steps', { eyebrow: '' }, muted)
  ]),
  pageLayout({ id: 'readers-letters', name: 'Readers’ letters', description: 'Correspondence and replies on the reading measure, followed by a form for writing to the editors.', category: 'other', tags: ['letters', 'reader', 'replies', 'correspondence', 'reviews', 'feedback'] }, (b) => [
    b.place('testimonials.grid', {
      ...title,
      lead: 'Two letters about the winter issue, with replies from the writers.',
      items: readersLetters
    }, { variant: { layout: 'single', tone: 'default' } }),
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: letterNotice }, muted)
  ]),
  pageLayout({ id: 'submissions', name: 'Submissions', description: 'A guide for contributors and a pitch form with room for a link to previous work.', category: 'other', tags: ['write for us', 'submissions', 'contribute', 'pitches', 'writers', 'commission'] }, (b) => {
    const idea = b.place('block.feature', {
      title: 'Where to begin',
      headingLevel: 'h2',
      description: 'Start with a place you know well and a question you can’t answer at your desk. Tell us who will let you in, what you’ve already seen and why you want to go back.'
    });
    const format = b.place('block.feature', {
      title: 'What to send',
      headingLevel: 'h2',
      description: 'We take pitches for essays, dispatches and reviews. Three hundred words about the piece and a link to something you’ve written will do.'
    });
    const terms = b.place('block.callout', {
      heading: 'On commission',
      headingLevel: 'h2',
      text: 'We agree a fee, length and deadline before you start. We pay on publication and send you ten copies of the issue.'
    });
    return [
      b.place('layout.spread', { heading: '{pageTitle}', headingLevel: 'h1', dateline: 'For contributors' }, {
        slots: { first: [idea], second: [format], third: [terms] }
      }),
      b.place('contact.form', {
        eyebrow: '',
        heading: 'Send a pitch',
        lead: 'An editor reads every proposal. We reply within three weeks.',
        formName: 'submissions',
        endpoint: '',
        accessKey: '',
        fields: [
          { label: 'Name', name: 'name', type: 'text', required: true },
          { label: 'Email', name: 'email', type: 'email', required: true },
          { label: 'Section', name: 'section', type: 'select', required: true, placeholder: 'Choose a section', options: [
            { id: 'essay', value: 'essay', label: 'Essay' },
            { id: 'dispatch', value: 'dispatch', label: 'Dispatch' },
            { id: 'review', value: 'review', label: 'Review' }
          ] },
          { label: 'Working title', name: 'title', type: 'text', required: true },
          { label: 'Your proposal', name: 'proposal', type: 'textarea', required: true, hint: 'Around 300 words, including a line on why you’re the person to write it.' },
          { label: 'Previous work', name: 'sample', type: 'url', required: false, hint: 'A link to a piece you’d like us to read.' }
        ],
        submitLabel: 'Send my pitch',
        successMessage: 'Your pitch has reached the editors. We’ll reply by email within three weeks.',
        privacyNotice: [{ type: 'p', spans: [{ text: 'Only the commissioning team reads your pitch. We use your email to discuss the proposal and won’t add you to a mailing list.' }] }]
      }, muted)
    ];
  }),
  pageLayout({ id: 'stockists', name: 'Stockists', description: 'A searchable list of shops and reading rooms, with a form for booksellers to ask about carrying the next issue.', category: 'other', tags: ['stockists', 'shops', 'stores', 'bookshops', 'trade', 'retailers', 'locations'] }, (b) => [
    b.place('content.stockists', { heading: '{pageTitle}', headingLevel: 'h1' }),
    b.place('contact.form', {
      eyebrow: '',
      heading: 'Stock the quarterly',
      lead: 'Tell us about your shop or reading room. We’ll send our trade terms and the date the next issue goes to press.',
      endpoint: '',
      accessKey: '',
      formName: 'trade',
      fields: [
        { label: 'Shop or reading room', name: 'shop', type: 'text', required: true },
        { label: 'Town or city', name: 'city', type: 'text', required: true },
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'What would you like to stock?', name: 'request', type: 'textarea', required: false }
      ],
      submitLabel: 'Ask for terms',
      successMessage: 'Thank you. We’ll send our trade terms to the address you gave us.',
      privacyNotice: [{ type: 'p', spans: [{ text: 'We use these details to answer your enquiry. We ask before listing your shop or publishing its address.' }] }]
    }, muted)
  ]),
  pageLayout({ id: 'events', name: 'Events', description: 'The programme, with dates, speakers, venues and an access note, followed by a form to request a seat.', category: 'other', tags: ['events', 'seminars', 'schedule', 'talks', 'readings', 'booking'] }, (b) => [
    b.place('content.schedule', { ...title, note: seminarNote }),
    b.place('contact.form', {
      eyebrow: '',
      heading: 'Request a seat',
      lead: 'Choose a talk and tell us where to send your confirmation. We keep the first row for anyone who needs it.',
      endpoint: '',
      accessKey: '',
      formName: 'seminars',
      fields: [
        { label: 'Talk', name: 'talk', type: 'select', required: true, placeholder: 'Choose a talk', options: seminarChoices },
        { label: 'Name', name: 'name', type: 'text', required: true },
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'Seating requests', name: 'seating', type: 'textarea', required: false }
      ],
      submitLabel: 'Request a seat',
      successMessage: 'We’ve received your request. We’ll email you to confirm your seat.',
      privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to arrange your visit and contact you about this talk. We delete the guest list after the event.' }] }]
    }, muted)
  ]),
  pageLayout({ id: 'data', name: 'Data', description: 'The page’s title, one figure printed large beside its bars, a table with its source in the margin, the totals as an index, and a note on method.', category: 'other', tags: ['data', 'tables', 'figures', 'research', 'sources'] }, (b) => [
    intro(b, { lead: 'Every table carries its source. Reuse any of them, with credit.' }, { layout: 'across', tone: 'default' }),
    b.place('data.bars', { chiefLabel: 'of every $80 print subscription goes to writers' }, { variant: { layout: 'lead' } }),
    b.place('data.table', { eyebrow: '' }, { variant: { layout: 'margin' } }),
    b.place('stats.row', { eyebrow: '' }, { variant: { tone: 'muted', layout: 'index' } }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How these figures were counted',
      body: [
        'The counts come from the contents pages of issues 12 to 14, made by one editor and checked by a second. A piece that runs in two parts is counted once, and a letter counts as one piece however short it is.',
        'The tables were last checked on December 4, 2026. If a figure looks wrong, write to letters@example.com, and the correction will be printed here with its date.'
      ]
    }, { variant: { layout: 'default' } })
  ]),
  pageLayout({ id: 'sponsor', name: 'Sponsorship', description: 'The rates on one sheet under the page’s title, the terms in figures, and a notice to ask about a date.', category: 'pricing', tags: ['sponsor', 'advertise', 'rates', 'media kit', 'newsletter'] }, (b) => [
    b.place('pricing.menu', {
      ...title,
      lead: 'Every notice is marked as the sponsor’s. Prices are in US dollars.',
      filterByCategory: true, filterLabel: 'Where your notice appears',
      items: [
        { category: 'In the letter', name: 'One letter', price: '$250', description: 'Your name at the top and a paragraph of up to 80 words near the end, with one link.', tags: '' },
        { category: 'In the letter', name: 'Four in a row', price: '$900', description: 'The same place in four letters, with a different paragraph each week if you like.', tags: 'Book four weeks ahead' },
        { category: 'In print', name: 'A full page', price: '$600', description: 'One page of an issue, facing the letters. Send the artwork or have us set the words.', tags: '' },
        { category: 'In print', name: 'The inside cover', price: '$850', description: 'The first page a reader turns to. One sponsor an issue.', tags: '' }
      ],
      note: 'Sponsors never see an essay before it is published, and nothing they sell is reviewed.'
    }, { variant: { layout: 'sheet' } }),
    b.place('stats.row', {
      eyebrow: '',
      heading: 'The terms in figures',
      lead: '',
      items: [
        { value: '1', unit: 'sponsor', label: 'In each letter, never more', context: '' },
        { value: '80', unit: 'words', label: 'For the sponsor’s paragraph, marked as theirs', context: '' },
        { value: '4', unit: 'weeks', label: 'Of notice to book a date', context: '' }
      ],
      note: ''
    }, muted),
    b.place('cta.banner', {
      heading: 'Ask about a date',
      lead: 'Tell us which issue you have in mind and give us a line about what you would like to say.',
      primaryLabel: 'Write to the advertising desk',
      primaryLink: { type: 'email', target: 'ads@example.com' },
      note: 'We’ll send the available dates and a sample issue.'
    }, { variant: { layout: 'brief' } })
  ]),
  pageLayout({ id: 'landing', name: 'Subscription offer', description: 'A page of its own for one offer, with no shared menu: the pitch, what comes with it, the rates, questions and one closing notice.', category: 'landing', tags: ['landing', 'subscribe', 'offer', 'campaign'], showHeader: false }, (b) => [
    // A page of its own, without the shared menu: its buttons go to its rates. The closing notice is the one section on
    // the soft ground; the dark ground stays the footer's.
    b.place('hero.centered', { primaryLabel: 'See the rates', primaryLink: { type: 'anchor', target: 'rates' } }, { variant: { layout: 'banner' } }),
    b.place('features.grid'),
    b.place('pricing.plans', { eyebrow: '' }, { anchor: 'rates' }),
    b.place('faq.list'),
    b.place('cta.banner', { heading: 'Start with the winter issue', lead: 'Read Crossings online today, with all thirteen earlier issues in the archive.', primaryLabel: 'See the rates', primaryLink: { type: 'anchor', target: 'rates' } }, muted)
  ]),
  pageLayout({ id: 'portfolio', name: 'Photo essay', description: 'The essay beside the page’s title, and the plates that go with it, each with its caption.', category: 'portfolio', tags: ['photo essay', 'gallery', 'pictures', 'portfolio', 'plates'] }, (b) => [
    // The essay opens on its words, so the page stands up before its pictures are in.
    b.place('content.text', {
      ...title,
      byline: 'Words and photographs by Kit Vale',
      dateline: 'The night shift, east span',
      body: [
        'The bridge closes at midnight, and the crew is on it ten minutes later. They work under two lamps on a trailer, in gloves thin enough to hold a rivet, and they talk less as the night goes on.',
        'The deck comes up in sections, each the size of a dining table. Under it the old beams are sound in most places and not in four of them, and those four are what the eleven nights are for.',
        'At half past five the lamps go off, the barriers are stacked against the parapet, and the first bus crosses a bridge that looks exactly as it did the evening before.'
      ]
    }, { variant: { layout: 'default' } }),
    b.place('media.gallery', { eyebrow: '', heading: 'The plates', lead: '', images: [{ image: { assetId: null, alt: '' }, caption: 'The east span at one in the morning, its deck boards lifted.' }] })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the text on the reading measure beside the title.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    b.place('content.text', {
      ...title,
      body: [
        '### Who we are',
        'The editors named on the masthead publish this website. Write to letters@example.com with any question about this policy, and an editor will answer it.',
        '### What we collect',
        'The email address you give to subscribe, so that we can send what you asked for, and the name, town and words of any letter you send through our form, so that we can print or answer it.',
        '### How long we keep it',
        'Your address until you unsubscribe, and letters we have not printed for one year. Write to us to have either removed sooner.'
      ]
    }, { variant: { layout: 'default' } })
  ])
];
