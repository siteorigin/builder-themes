/**
 * The Newsletter kit: a weekly email letter by one writer about gardening and the weather (Fieldnotes in the theme's
 * brief). Home's lead is the sign-up (its title, standfirst and field one opening) beside a sun print from the writer's
 * garden, the picture that can only be this letter's; a letter can have one of its own.
 * Then come the jobs the last four letters gave, whole and ready to do, each with its letter's print let into its first
 * lines; the Archive collection keeps them current, so nobody pastes a letter onto Home each week (REVIEW.md D11). About,
 * Sponsor and Questions round it off. Every sign-up form waits for the author to connect a mailing service.
 */
import type { GraphNode, LinkValue } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleRef, siteKit } from '@catalogue/content-dsl';
import { signupSection } from '../layouts';

const ISSUES = '@collection:issues';

/** What readers ask, with the writer's answers. */
const QUESTIONS: Array<[id: string, question: string, answer: string]> = [
  ['cost', 'Is it free?', 'Yes, and it will stay free. Most letters carry a short paragraph from a sponsor, marked as theirs, which pays for the mailing service.'],
  ['delivery', 'When does it arrive?', 'Every Friday at seven in the morning, Eastern time. If it has not come by eight, look in your spam folder and mark it as safe.'],
  ['garden', 'Where is the garden?', 'On a windy hill a mile from the sea, in USDA zone 7, on heavy clay. If your garden is colder, drier or sandier, the timings will be different and the reasons will be the same.'],
  ['write', 'Can I write to you?', 'Yes. Reply to any letter you receive, or use the email address below. I answer what I can, and some questions turn into letters of their own, with your name left out unless you ask for it in.'],
  ['stop', 'How do I stop it?', 'Every letter ends with a link that stops them. One click, no questions, and no letter asking you to stay.']
];

/** The letters by the weather each was written in: the line from the notebook, then the letter it belongs to. */
const weatherSection = (b: ContentBuilder) => {
  const row = b.el('weather-row', 'article', { name: 'Letter', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 2fr)', columnGap: tok('space.2xl'), rowGap: tok('space.sm'), align: 'baseline', paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } }, [
    b.text('weather-line', 'p', { $item: 'field.notebook' }, { name: 'Weather', styles: { base: { textStyle: tok('text.story'), customCss: 'font-style: italic; font-weight: 400; text-wrap: pretty' } } }),
    b.el('weather-letter', 'div', { name: 'Letter', styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0' } } }, [
      b.link('weather-title', { $item: 'entryLink' }, { $item: 'title' }, 'link', { name: 'Title', styles: { textStyle: tok('text.lead'), customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); text-wrap: balance' } }),
      b.text('weather-date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
    ])
  ]);
  (b.nodes as Record<string, GraphNode>)['weather-loop'] = {
    id: 'weather-loop',
    kind: 'repeat',
    name: 'Letters by their weather',
    list: { $query: { collectionId: ISSUES, where: [{ field: 'field.notebook', op: 'exists' }], sort: [{ field: 'publishedAt', direction: 'desc' }] }, empty: 'No letters yet. The first will be listed here by the morning it was written.' },
    children: [row]
  } as GraphNode;
  return b.el('weather', 'section', { name: 'By the weather', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.section'), background: tok('color.surface-alt') } } }, [
    b.el('weather-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('weather-heading', 'h2', 'Or find it by the weather', { name: 'Heading', styles: { textStyle: tok('text.h2'), paddingBlockEnd: tok('space.md') } }),
      'weather-loop'
    ])
  ]);
};
/** The sign-up form at the top of Home, which the header's button and other pages' notices go to. */
const SIGNUP: LinkValue = { ...pageLink('home'), anchor: 'signup' };
const WRITER = 'Ada Whitlock';
/** A sun print is square, on every screen. */
const PRINT = { media: { base: { aspectRatio: '1/1' } } };
/** What works until a mailing service is connected. */
const BY_EMAIL = {
  alternativeLabel: 'Or write to letters@example.com',
  alternativeLink: { type: 'email', target: 'letters@example.com' },
  privacyNotice: [{ type: 'p', spans: [{ text: 'I use your email for this letter. Unsubscribe any Friday.' }] }]
};
/**
 * The sign-up on the other pages: a section of its own that opens with one line, its heading at the level of the
 * page's other sections, beside the note and its field, as on Home.
 */
const SIGNUP_COPY = { ...BY_EMAIL, heading: 'Get the letter on Friday', headingLevel: 'h2', lead: 'Five minutes on what grew, what failed and what to try in your garden this weekend.', submitLabel: 'Sign up', align: 'spread' };

/** The letter About is: its first sentence, which is the whole garden, as large as a headline; then the rest, signed. */
function gardenSection(b: ContentBuilder): string {
  return b.el('garden', 'section', { name: 'The garden and the letter', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('garden-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.xl') } } }, [
      b.text('garden-sentence', 'p', 'I garden a third of an acre on a hill that faces the sea wind, on clay that is wet for half the year and baked hard for the rest.', { name: 'First sentence', styles: { base: { textStyle: tok('text.display'), customCss: 'font-weight: 400; line-height: 1.12; text-wrap: pretty' }, phone: { textStyle: tok('text.h1'), customCss: 'font-weight: 400; line-height: 1.15; text-wrap: pretty' } } }),
      b.el('garden-letter', 'div', { name: 'Letter and signature', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.2xl'), align: 'end' }, tablet: { gridTemplate: 'minmax(0, 4fr) minmax(0, 8fr)' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xl') } } }, [
        b.rich('letter', [
          'I have kept a weather notebook here every morning for eleven years. The letter began as notes to a neighbor who had just moved in and asked what would grow. It turned out that a lot of people wanted to know what would grow, and why it had not.',
          'I write about my own garden and nobody else’s. When I am wrong about something, the next letter says so.',
          'Most weeks I lay something from the garden on blue paper and leave it in the sun, and the print goes at the top of the letter. When there has been no sun, there is no print.',
          'There is no shop and no course, and there never will be. The letter is free. Most weeks it carries a short paragraph from a sponsor, marked as theirs, and that pays for the mailing service.'
        ], { name: 'Letter', styles: { base: { textStyle: tok('text.lead'), customCss: 'grid-column: 2; grid-row: 1' }, phone: { customCss: 'grid-column: auto; grid-row: auto' } } }),
        b.el('garden-sign', 'div', { name: 'Signature', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'grid-column: 1; grid-row: 1' }, phone: { customCss: 'grid-column: auto; grid-row: auto' } } }, [
          b.text('signature', 'p', WRITER, { name: 'Name', styles: { textStyle: tok('text.h1'), customCss: 'font-style: italic; font-weight: 400' } }),
          b.link('garden-address', { type: 'email', target: 'letters@example.com' }, 'letters@example.com', 'link', { name: 'Address', styles: { textStyle: tok('text.lead'), customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2))' } })
        ])
      ])
    ])
  ]);
}

/**
 * What goes into a letter, told by last Friday's: from the top of the garden to the fence at the bottom, each passage a
 * step lower and a step further in, the way the cold went.
 */
function slopeSection(b: ContentBuilder): string {
  const passages = [
    ['The week’s weather', 'Tuesday, seven in the morning. Clear, no wind.', '29°F at the top of the garden. 24°F by the compost bins.'],
    ['What I saw', 'Green lawn up here, white lawn down there.', 'Same grass, same night, forty feet apart.'],
    ['Why it happens', 'Cold air runs downhill like water.', 'It pools where the fence stops it, and the dahlias there go first.'],
    ['One job for the weekend', 'Move the tender plants up the slope.', 'Before the next clear night, not after it.']
  ];
  return b.el('slope', 'section', { name: 'What goes into a letter', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('slope-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.xl') } } }, [
      b.el('slope-intro', 'div', { name: 'Heading and introduction', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text('slope-heading', 'h2', 'What goes into the Friday letter', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } } }),
        b.text('slope-lead', 'p', 'Last week’s, from the top of the garden down to the fence.', { name: 'Introduction', styles: { textStyle: tok('text.lead'), customCss: 'font-style: italic' } })
      ]),
      ...passages.map(([part, line, detail], i) =>
        b.el(`slope-${i + 1}`, 'div', { name: part, styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '34rem', marginInlineStart: `${i * 16}%` }, tablet: { marginInlineStart: `${i * 10}%` }, phone: { marginInlineStart: `${i}rem` } } }, [
          b.text(`slope-${i + 1}-line`, 'p', line, { name: 'Line', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } } }),
          b.text(`slope-${i + 1}-detail`, 'p', detail, { name: 'Detail', styles: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } })
        ])
      ),
      b.el('slope-more', 'div', { name: 'More letters', styles: { base: { marginInlineStart: '48%' }, tablet: { marginInlineStart: '30%' }, phone: { marginInlineStart: '3rem' } } }, [
        b.link('slope-link', collectionLink('issues'), 'Read every letter', 'text', { name: 'Link', icon: 'arrow-right', iconPosition: 'end' })
      ])
    ])
  ]);
}

/**
 * The job each of the last four letters gave, as a paragraph a reader can go and do, with the letter's print let into its
 * first lines. A letter that gave none is left to the Archive.
 */
function jobsSection(b: ContentBuilder): string {
  const words = { base: { textStyle: tok('text.h2'), customCss: 'font-weight: 400; text-wrap: pretty' }, phone: { textStyle: tok('text.story'), customCss: 'font-weight: 400; text-wrap: pretty' } };
  const job = b.el('job', 'article', { name: 'Letter', styles: { base: { customCss: 'display: flow-root' } } }, [
    b.image('job-print', { $item: 'featuredImage' }, { name: 'Print', when: { $item: 'featuredImage' }, styles: { base: { aspectRatio: '1/1', objectFit: 'cover', width: '8rem', float: 'left', marginInlineEnd: tok('space.lg'), marginBlockStart: '0.6rem', marginBlockEnd: tok('space.xs') }, phone: { width: '5rem', marginInlineEnd: tok('space.md'), marginBlockStart: '0.35rem' } } }),
    b.text('job-words', 'p', { $item: 'field.weekend' }, { name: 'This weekend', when: { $item: 'field.weekend' }, styles: words }),
    b.el('job-letter', 'p', { name: 'Letter and date', styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.md'), rowGap: '0', paddingBlockStart: tok('space.sm') } } }, [
      b.link('job-link', { $item: 'entryLink' }, { $item: 'title' }, 'link', { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2))' } }),
      b.text('job-date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
    ])
  ]);
  (b.nodes as Record<string, GraphNode>)['jobs-loop'] = {
    id: 'jobs-loop',
    kind: 'repeat',
    name: 'The last four letters',
    list: { $query: { collectionId: ISSUES, where: [{ field: 'field.weekend', op: 'exists' }], sort: [{ field: 'publishedAt', direction: 'desc' }], limit: 4 }, empty: 'The first letter goes out on Friday.' },
    children: [job]
  } as GraphNode;
  return b.el('jobs', 'section', { name: 'Jobs for the weekend', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('jobs-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: '53rem', marginInline: 'auto' }, phone: { gap: tok('space.2xl') } } }, [
      b.text('jobs-heading', 'h2', 'The last four weekends', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      'jobs-loop'
    ])
  ]);
}

/**
 * What a sponsor buys, drawn as the days themselves: one Friday is the word once, a month is the word four times and a
 * fifth, fainter, for the months that have one. The price stands at the end of the same line.
 */
function fridaysSection(b: ContentBuilder): string {
  const day = 'font-weight: 400; font-style: italic; line-height: 1.1; white-space: nowrap';
  const rate = (id: string, name: string, days: string[], price: string, text: string, maybe = '') =>
    b.el(id, 'li', { name, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
      b.el(`${id}-line`, 'div', { name: 'Days and price', styles: { base: { layout: 'row', align: 'baseline', justify: 'space-between', columnGap: tok('space.xl') }, phone: { columnGap: tok('space.md') } } }, [
        b.el(`${id}-days`, 'p', { name: 'Days', styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.lg'), minWidth: '0', color: tok('color.brand') }, phone: { columnGap: tok('space.sm') } } }, [
          ...days.map((word, i) => b.text(`${id}-day-${i + 1}`, 'span', word, { name: 'Day', styles: { base: { textStyle: tok('text.display'), customCss: day }, tablet: { textStyle: tok('text.h1'), customCss: day }, phone: { textStyle: tok('text.h1'), customCss: day } } })),
          ...(maybe ? [b.text(`${id}-maybe`, 'span', maybe, { name: 'The fifth', styles: { base: { textStyle: tok('text.lead'), customCss: 'font-style: italic' } } })] : [])
        ]),
        b.text(`${id}-price`, 'p', price, { name: 'Price', styles: { base: { textStyle: tok('text.display'), customCss: 'flex: none; line-height: 1.1; font-variant-numeric: lining-nums' }, tablet: { textStyle: tok('text.h1'), customCss: 'flex: none; line-height: 1.1; font-variant-numeric: lining-nums' }, phone: { textStyle: tok('text.h1'), customCss: 'flex: none; line-height: 1.1; font-variant-numeric: lining-nums' } } })
      ]),
      b.text(`${id}-name`, 'h3', name, { name: 'Name', styles: { textStyle: tok('text.h3') } }),
      b.text(`${id}-text`, 'p', text, { name: 'What it is', styles: { base: { textStyle: tok('text.body'), maxWidth: '36rem', customCss: 'text-wrap: pretty' } } })
    ]);
  return b.el('fridays', 'section', { name: 'What a Friday costs', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('fridays-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('fridays-heading', 'h2', 'What a Friday costs', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      b.el('fridays-rates', 'ul', { name: 'Rates', styles: { base: { layout: 'stack', gap: tok('space.2xl'), customCss: 'list-style: none; margin: 0; padding: 0' } } }, [
        rate('rate-one', 'One letter', ['Friday'], '$250', 'Your name at the top and a paragraph of up to 80 words near the end, with one link.'),
        rate('rate-month', 'A month of letters', ['Friday', 'Friday', 'Friday', 'Friday'], '$900', 'One each Friday, four or five in a row, with a different paragraph each week if you like. Book at least four weeks ahead.', 'and a fifth, if there is one'),
        rate('rate-archive', 'The archive page', ['All month'], '$150', 'A line with your name and link at the top of the archive, for one calendar month.')
      ]),
      b.text('fridays-note', 'p', 'Prices are in US dollars. I take sponsors whose work has to do with gardens, weather or the outdoors, and turn down the rest. A sponsor’s products are never reviewed in the letter.', { name: 'Note', styles: { base: { textStyle: tok('text.lead'), maxWidth: '44rem', customCss: 'font-style: italic; text-wrap: pretty' } } })
    ])
  ]);
}

/** The invitation to sponsors, exactly as long as the paragraph they buy: eighty words, on the dark ground their paragraph has in the letter. */
function eightyWords(b: ContentBuilder): string {
  return b.el('eighty', 'section', { name: 'An invitation in eighty words', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
    b.el('eighty-column', 'div', { name: 'Paragraph', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingInline: tok('space.3xl'), paddingBlock: tok('space.3xl'), background: tok('color.inverse'), color: tok('color.on-inverse') }, phone: { paddingInline: tok('space.lg'), paddingBlock: tok('space.xl') } } }, [
      b.text('eighty-heading', 'h2', 'Eighty words', { name: 'Heading', styles: { base: { textStyle: tok('text.lead'), color: tok('color.accent'), customCss: 'font-style: italic' } } }),
      b.text('eighty-words', 'p', 'This paragraph is as long as yours can be. Write it yourself and I will mark it as yours. There is one sponsor in a letter, never more, and a letter goes out every Friday morning, fifty-two a year. I need four weeks to book a date. Tell me which Fridays you have in mind, or which month, and a line about what you do. I reply within a week. That makes eighty words, so choose yours like good seeds.', { name: 'Invitation', styles: { base: { textStyle: tok('text.h1'), maxWidth: '62rem', customCss: 'font-weight: 400; line-height: 1.22; text-wrap: pretty' }, tablet: { textStyle: tok('text.h2'), customCss: 'font-weight: 400; line-height: 1.3; text-wrap: pretty' }, phone: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: 1.4; text-wrap: pretty' } } }),
      b.el('eighty-address', 'div', { name: 'Address', styles: { base: { textStyle: tok('text.h3'), color: tok('color.accent') } } }, [
        b.link('eighty-link', { type: 'email', target: 'sponsor@example.com' }, 'sponsor@example.com', 'plain', { name: 'Email', styles: { customCss: 'display: inline-block; padding-block: 0.5rem; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em' } })
      ])
    ])
  ]);
}

export const NEWSLETTER_KIT: SiteKit = siteKit(
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'For one writer’s weekly email newsletter: Home opens on the sign-up form beside a print of fennel, with a job from each recent letter, then an archive of numbered issues, About, sponsorship rates, reader questions and search. The sample letters are about gardening and the weather.',
    tags: ['newsletter', 'email newsletter', 'weekly', 'writer', 'blog', 'personal blog', 'sponsorship', 'gardening'],
    variation: 'newsprint',
    siteTypes: ['publication', 'personal'],
    siteDescription: '{siteName} is a weekly letter about gardening and the weather, written from one garden and sent every Friday morning.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The sign-up is the page's lead: the title in one column and, across from it, the writer's own invitation
        // with the field under it, one opening. The header's button comes here.
        signupSection(
          b,
          {
            heading: 'Dear gardener, here is your job for the weekend',
            headingLevel: 'h1',
            lead: 'A five-minute letter from a garden by the sea: what grew, what failed, and what to do about it before Monday.',
            signature: WRITER,
            // A sun print needs the sun and this garden, so it is the letter's own letterhead.
            image: { assetId: sampleRef('print-fennel'), alt: 'A sun print of a tall fennel stem gone to seed, ivory on navy' },
            imageCaption: 'Sun print: fennel, gone to seed',
            promise: 'Free, every Friday at seven',
            submitLabel: 'Sign up',
            ...BY_EMAIL,
            align: 'spread'
          },
          {
            anchor: 'signup',
            width: 'default',
            tone: 'inverse',
            // The band ends where the print does, so the fennel grows out of its edge, and the field is in the first screen.
            overrides: { root: { base: { paddingBlock: tok('space.xl') } } }
          }
        ),
        // What the opening promises: the jobs the last four letters gave. The collection keeps them current.
        jobsSection(b)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who writes {siteName}, and from where.' }, (b) => [
        // Home's navy again, as the head of a letter: the title on it, then the letter itself.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'One garden, one writer, every Friday',
          lead: 'A letter about what grows, what does not and what the weather had to do with it.',
          image: { assetId: sampleRef('print-sea-holly'), alt: 'A sun print of a forked stem of sea holly, two spiny heads and jagged leaves, ivory on navy' },
          printed: true
        }, { variant: { tone: 'inverse' }, overrides: PRINT }),
        gardenSection(b),
        slopeSection(b),
        signupSection(b, SIGNUP_COPY, { tone: 'muted', width: 'default' })
      ]),
      kitPage({ key: 'sponsor', title: 'Sponsor', route: '/sponsor/', description: 'Sponsor an issue of {siteName}.' }, (b) => [
        // The page opens on what a sponsor buys: last Friday's letter on its own paper, with the paragraph that is theirs
        // the one dark block in it. The sheet runs off the band's edge, as a letter runs on.
        b.place('layout.split', {}, {
          variant: { tone: 'inverse' },
          overrides: { root: { base: { paddingBlockEnd: '0' } }, container: { base: { 'var:primaryShare': 5, align: 'start', width: 'fill' } } },
          slots: {
            primary: [
              b.text('sponsor-label', 'p', 'Sponsor', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.accent') } }),
              b.text('sponsor-heading', 'h1', 'One sponsor a letter, marked as theirs', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } } }),
              b.text('sponsor-lead', 'p', 'The dark paragraph is yours: up to 80 words near the end, after the weekend’s job. Nothing else in the letter is for sale.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '26rem', customCss: 'font-style: italic' } } }),
              b.text('sponsor-example', 'p', 'An example, with a made-up sponsor.', { name: 'Note', styles: { base: { textStyle: tok('text.small'), paddingBlockEnd: tok('space.xl') } } })
            ],
            secondary: [
              b.el('letter-sheet', 'div', { name: 'The letter', styles: { base: { layout: 'stack', width: 'fill', gap: tok('space.md'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('space.xl'), background: tok('color.background'), color: tok('color.text') }, phone: { paddingInline: tok('space.lg'), paddingBlockStart: tok('space.lg') } } }, [
                b.el('letter-head', 'div', { name: 'Letter head', styles: { base: { layout: 'row', justify: 'space-between', wrap: true, gap: tok('space.sm'), paddingBlockEnd: tok('space.sm'), borderBlockEnd: tok('border.default') } } }, [
                  b.text('letter-number', 'p', 'No. 118', { name: 'Number', styles: { textStyle: tok('text.eyebrow') } }),
                  b.text('letter-date', 'p', 'Friday, December 4', { name: 'Date', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } })
                ]),
                b.text('letter-title', 'p', 'Where the cold goes at night', { name: 'Title', styles: { textStyle: tok('text.h2') } }),
                b.text('letter-job', 'p', 'This weekend: if a frost pocket is where you have put the fuchsias, the lemon verbena or anything else that sulks below freezing, lift them into pots and move them up the slope before the next clear night.', { name: 'Text', styles: { textStyle: tok('text.body') } }),
                b.place('block.callout', {
                  heading: 'This week’s sponsor: Tern Hand Tools',
                  headingLevel: 'h2',
                  text: 'Tern makes three trowels and a hand fork in a workshop by the harbor, and sharpens them for nothing, for as long as you own them. Send yours in January, when the ground is frozen and you will not miss it, and it comes back before the first seed tray.'
                }, { variant: { tone: 'inverse' } }),
                b.text('letter-next', 'p', 'Next week: the seed catalogs are in, and the three pages of each I read before anything else.', { name: 'Text', styles: { textStyle: tok('text.body') } }),
                b.text('letter-signature', 'p', WRITER, { name: 'Signature', styles: { textStyle: tok('text.story'), customCss: 'font-style: italic; font-weight: 400' } })
              ])
            ]
          }
        }),
        fridaysSection(b),
        eightyWords(b)
      ]),
      kitPage({ key: 'faq', title: 'Questions', route: '/questions/', description: 'Questions readers ask about {siteName}.' }, (b) => [
        // Two people writing to each other: each question comes from the start side in a reader's italic, and the reply
        // steps in under it from the other, signed once at the end.
        b.el('correspondence', 'section', { name: 'Readers’ questions', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.section'), paddingBlockEnd: tok('space.section'), background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
          b.el('correspondence-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
            b.text('questions-title', 'h1', 'The letter goes both ways', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), paddingBlockEnd: tok('space.md'), customCss: 'font-size: calc(var(--so-text-display-size) * 1.55); line-height: 0.98; max-width: 9em; text-wrap: balance' }, phone: { paddingBlockEnd: '0', customCss: 'font-size: var(--so-text-display-size)' } } }),
            ...QUESTIONS.map(([id, question, answer]) =>
              b.el(id, 'div', { name: question, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 10fr)', rowGap: tok('space.2xs') }, phone: { customCss: 'grid-template-columns: 2.5rem minmax(0, 1fr)' } } }, [
                b.text(`${id}-question`, 'h2', question, { name: 'Reader’s question', styles: { base: { textStyle: tok('text.h1'), color: tok('color.accent'), customCss: 'grid-column: 1 / -1; font-style: italic; font-weight: 400' }, phone: { textStyle: tok('text.h2') } } }),
                b.text(`${id}-answer`, 'p', answer, { name: 'Reply', styles: { base: { textStyle: tok('text.lead'), customCss: 'grid-column: 2; max-width: 36rem; text-wrap: pretty' }, phone: { textStyle: tok('text.body'), customCss: 'grid-column: 2' } } })
              ])
            ),
            b.el('sign-off', 'div', { name: 'Signature and address', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 10fr)', paddingBlockStart: tok('space.md') }, phone: { customCss: 'grid-template-columns: 2.5rem minmax(0, 1fr)' } } }, [
              b.el('sign-off-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: 'grid-column: 2' }, phone: { customCss: 'grid-column: 2' } } }, [
                b.text('signature', 'p', WRITER, { name: 'Signature', styles: { textStyle: tok('text.h1'), customCss: 'font-style: italic; font-weight: 400' } }),
                b.text('invitation', 'p', 'If your question is not here, reply to any letter or write to me. I read every one.', { name: 'Invitation', styles: { textStyle: tok('text.body'), customCss: 'max-width: 30rem; text-wrap: pretty' } }),
                b.link('address', { type: 'email', target: 'letters@example.com' }, 'letters@example.com', 'link', { name: 'Email address', styles: { textStyle: tok('text.lead'), color: tok('color.on-inverse'), customCss: 'display: inline-flex; align-items: center; align-self: start; min-height: 44px' } })
              ])
            ])
          ])
        ]),
        signupSection(b, SIGNUP_COPY, { tone: 'muted', width: 'default' })
      ]),
      // The search page the masthead's start side links to (REVIEW.md D13); it is not in the menu.
      kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Search {siteName}.' }, (b) => [
        b.place('site.search', { eyebrow: '', heading: 'Search the letters', headingLevel: 'h1', lead: 'Every letter in the archive. Search by a plant, a month or a line you remember.', placeholder: 'A plant, a month or a line' }),
        weatherSection(b)
      ])
    ],
    collections: [
      {
        key: 'issues',
        settings: {
          name: 'Archive',
          singularName: 'Letter',
          route: '/archive/',
          kind: 'editorial',
          taxonomies: {
            categories: { label: 'Seasons', terms: { autumn: { label: 'Autumn' }, winter: { label: 'Winter' } } },
            tags: { label: 'Tags', terms: { frost: { label: 'Frost' }, rain: { label: 'Rain' }, soil: { label: 'Soil' }, bulbs: { label: 'Bulbs' }, leaves: { label: 'Leaves' } } }
          },
          // What a letter has beside its text, which its layout sets in their places on the sheet.
          fields: {
            greeting: { type: 'string', label: 'Greeting', default: 'Dear gardener,' },
            notebook: { type: 'string', label: 'From the weather notebook', default: '', multiline: true },
            weekend: { type: 'string', label: 'This weekend', default: '', multiline: true },
            postscript: { type: 'string', label: 'Postscript', default: '', multiline: true },
            printCaption: { type: 'string', label: 'About the print', default: '', multiline: true }
          }
        },
        // Layouts of the letter's own: its print at the head of each letter, and beside its date in the archive.
        entryLayout: 'print-letter',
        archiveLayout: 'prints',
        inMenu: true,
        entries: [
          {
            title: 'No. 118: Where the cold goes at night',
            featuredImage: sampleRef('print-tools'),
            terms: { categories: ['winter'], tags: ['frost'] },
            publishedAt: '2026-12-04',
            draft: false,
            authors: [{ credit: WRITER }],
            excerpt: 'Why one corner of the garden loses its dahlias in October while the rest hold on until November, how to find your frost pocket without a thermometer, and what to move before the next clear night.',
            values: {
              notebook: 'Tuesday, 7 a.m. 29°F at the top of the garden, 24°F by the compost bins. Clear, no wind.',
              weekend: 'If a frost pocket is where you have put the fuchsias, the lemon verbena or anything else that sulks below freezing, lift them into pots and move them up the slope, or under the eaves of the house, before the next clear night.',
              postscript: 'P.S. Next week: the seed catalogs are in, and the three pages of each I read before anything else.',
              printCaption: 'From my coat pocket on Tuesday. The rosemary is for the kitchen.'
            },
            body: [
              'On Tuesday morning the lawn at the top of the garden was green and the lawn at the bottom was white. Same grass, same night, forty feet apart. If you have ever wondered why one corner of your garden loses its dahlias in October while the rest hold on until November, this is why.',
              'Cold air is heavy. On a still, clear night the ground gives up its heat to the sky, the air just above it chills, and that chilled air slides downhill like water, pooling in every hollow it finds. Gardeners call these hollows frost pockets, and most gardens have one.',
              'Mine is the corner by the compost bins, where the fence stops the cold from draining any further.',
              'You can find yours without a thermometer. Go out early on the next clear, still morning after a cold night and look for the place where the frost lies longest. That is where the cold collects, and that is where the tender plants should not go.',
              'If you are planning a hedge, think about where it stops. A hedge across the bottom of a slope makes a dam for cold air. Leave a gap at the lowest point and the cold will drain through it and away.'
            ].join('\n\n')
          },
          {
            title: 'No. 117: Leave the leaves',
            featuredImage: sampleRef('print-leaves'),
            terms: { categories: ['autumn'], tags: ['leaves', 'soil'] },
            publishedAt: '2026-11-27',
            draft: false,
            authors: [{ credit: WRITER }],
            excerpt: 'Why I stopped raking the borders, what the blackbirds found under the leaves, and the one place I still clear them.',
            values: {
              notebook: 'Tuesday, 7 a.m. 41°F, gray and dry. Four blackbirds under the hedge, all of them busy.',
              weekend: 'Rake the lawn, and tip the leaves onto the borders instead of into a bag.',
              postscript: 'P.S. Next week: why one end of the garden freezes first.',
              printCaption: 'Picked up on the way to the compost. The holes were there already.'
            },
            body: [
              'For years I raked every leaf off the borders by the middle of November and felt good about it. Then I stopped, one wet autumn when I had no time, and the borders did better the next spring than they ever had.',
              'Leaves left on the soil break down over the winter into exactly what the soil needs. The worms pull them under. The blackbirds turn them over looking for what lives beneath, and by March most of them have gone.',
              'The one place I still clear them is the lawn: left there, they smother the grass and leave yellow patches.'
            ].join('\n\n')
          },
          {
            title: 'No. 116: The wettest November in the notebook',
            terms: { categories: ['autumn'], tags: ['rain', 'soil'] },
            publishedAt: '2026-11-20',
            draft: false,
            authors: [{ credit: WRITER }],
            excerpt: 'Five inches of rain in three weeks, and what it means for clay: stay off the beds, and let the worms do the digging.',
            values: {
              notebook: 'Wednesday, 7 a.m. 44°F. Five inches in the gauge since the first, and water standing on the lower lawn.',
              weekend: 'Lay a plank across any bed you must work on, and spread your weight. Everything else can wait for a dry week.',
              postscript: 'P.S. There is no print this week. It takes twenty minutes of sun to make one, and there were not twenty minutes.'
            },
            body: [
              'The rain gauge has been emptied every morning for three weeks, and the notebook says this is the wettest November in the eleven years I have kept it.',
              'On clay, the worst thing you can do now is walk on the beds. Wet clay squashes flat and stays flat, and the air that roots need is squeezed out of it until spring.'
            ].join('\n\n')
          },
          {
            title: 'No. 115: Planting garlic by the soil, not the calendar',
            featuredImage: sampleRef('print-garlic'),
            terms: { categories: ['autumn'], tags: ['bulbs', 'soil'] },
            publishedAt: '2026-11-13',
            draft: false,
            authors: [{ credit: WRITER }],
            excerpt: 'The packet says October. The soil says when it is ready. How to tell, and why it matters more than the date.',
            values: {
              notebook: 'Wednesday, 7 a.m. 46°F. Rain in the night, sun by ten.',
              weekend: 'Do the finger test on Saturday morning. If it comes out cool and damp, plant the cloves a hand apart with their points up.',
              printCaption: 'My first print for the letter: last summer’s last bulb, roots and all.'
            },
            body: [
              'Garlic wants a cold spell to split into cloves, and it wants to have rooted before the ground freezes. Between those two is a window that moves a little every year.',
              'The test is simple: push a finger into the soil to the second knuckle. If it comes out cool and only damp, plant. If it comes out wet and sticky, wait a week.'
            ].join('\n\n')
          },
          {
            title: 'No. 114: The first frost, nine days early',
            terms: { categories: ['autumn'], tags: ['frost'] },
            publishedAt: '2026-11-06',
            draft: false,
            authors: [{ credit: WRITER }],
            excerpt: 'It came on a clear night after a warm day, as it always does. What it took, what it left, and how I knew it was coming.',
            values: {
              notebook: 'Thursday, 7 a.m. 30°F, after 61°F the afternoon before. Still and clear.',
              weekend: 'Lift the dahlias now their leaves have gone black, and dry the tubers somewhere the frost cannot follow.',
              postscript: 'P.S. Next week: garlic, and how to tell when the ground is ready for it.'
            },
            body: [
              'The first frost came nine days earlier than the notebook’s average, on a clear night after a still, warm afternoon. Those are the nights to watch for.',
              'It took the dahlias and the last of the beans, and left the kale sweeter than it was the day before.'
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
        // The archive first: it is what a visitor comes back for. The nameplate leads Home.
        links: [
          { label: 'Archive', link: collectionLink('issues') },
          { label: 'About', link: pageLink('about') },
          { label: 'Questions', link: pageLink('faq') }
        ],
        // The nameplate's sides (REVIEW.md D13), each for a task the section row does not offer: search and support (a
        // letter's sponsorship) at the start, and the outlined action, the sign-up, at the end. Sponsorship is a
        // reader's or a business's way to support the letter, not a section to read, so it leaves the row for the
        // utility side. Search shows once the site has a search page.
        showSearch: true,
        startLabel: 'Sponsor a letter',
        startLink: pageLink('sponsor'),
        ctaLabel: 'Subscribe',
        ctaLink: SIGNUP,
        // The sheet the sun prints are made on: on Home the nameplate, the greeting and the fennel are one piece of it.
        surface: 'inverse'
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: WRITER,
        tagline: 'Until Friday,',
        linksHeading: 'The letter',
        links: [
          { label: 'Archive', link: collectionLink('issues'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Sponsor', link: pageLink('sponsor'), column: '1' },
          { label: 'Questions', link: pageLink('faq'), column: '1' }
        ],
        contact: [
          { label: 'letters@example.com', link: { type: 'email', target: 'letters@example.com' } },
          { label: 'sponsor@example.com', link: { type: 'email', target: 'sponsor@example.com' } }
        ],
        copyright: '© {year} {siteName}. A weekly letter about gardening and the weather, written and sent by one person.'
      }, { variant: { layout: 'signoff' } })
    ]
  }
);
