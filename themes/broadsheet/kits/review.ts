/**
 * The Review kit: a quarterly of long essays about cities (The Lantern Review in the theme's brief). Home is the
 * current issue: its lead essay as the page's lead, under the issue line and beside the editor's note, then its essays,
 * the issue itself (its cover beside its contents) and the free newsletter, then its dispatches and reviews, then a
 * subscription notice on the soft ground (REVIEW.md D11, D60). The essays
 * are a collection on the Essay layout (a drop cap and a pull quote), filed by department and by issue; each issue's
 * lead essay is filed under a department of its own, so it leads Home once and the Essays below it are the others,
 * with no filter to change when the next issue comes out (the lead is the newest of its department); Issues lists
 * every issue with its contents; About is the masthead; Subscribe has the rates and the questions; Letters is how to
 * write in.
 */
import type { GraphNode, LinkValue } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { signupSection } from '../layouts';

const ESSAYS = '@collection:essays';
/** The current issue's tag: its pieces on Home and Issues, and the archive the cover links to. */
const CURRENT_ISSUE = 'issue-14';
const ISSUE_14: LinkValue = { ...collectionLink('essays'), term: { taxonomy: 'tags', id: CURRENT_ISSUE } };
/** The subjects the issue's index lists, each a tag of the essays. */
const SUBJECTS: Array<[id: string, label: string]> = [['books', 'Books'], ['bridges', 'Bridges'], ['libraries', 'Libraries'], ['night-work', 'Night work'], ['rivers', 'Rivers']];

/** The index at the back of the issue, set as large as its headlines: each subject with the pieces filed under it, and
 *  the page each starts on. */
const indexSection = (b: ContentBuilder) => {
  const nodes = b.nodes as Record<string, GraphNode>;
  const subjects = SUBJECTS.map(([id, label]) => {
    const line = b.el(`${id}-line`, 'p', { name: 'Piece', styles: { base: { layout: 'row', gap: tok('space.md'), justify: 'space-between', align: 'baseline', textStyle: tok('text.lead') } } }, [
      b.link(`${id}-title`, { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); text-wrap: pretty' } }),
      b.text(`${id}-page`, 'span', { $item: 'field.startPage' }, { name: 'Page', when: { $item: 'field.startPage' }, styles: { color: tok('color.brand'), customCss: 'flex: none; font-variant-numeric: lining-nums tabular-nums; word-break: keep-all; white-space: nowrap' } })
    ]);
    nodes[`${id}-loop`] = {
      id: `${id}-loop`,
      kind: 'repeat',
      name: `Pieces on ${label.toLowerCase()}`,
      list: { $query: { collectionId: ESSAYS, where: [{ field: 'terms.tags', op: 'contains', value: id }], sort: [{ field: 'title' }] }, empty: 'Nothing yet.' },
      children: [line]
    } as GraphNode;
    return b.el(`${id}-subject`, 'div', { name: label, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.xl'), align: 'baseline' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xs') } } }, [
      b.text(`${id}-heading`, 'h3', label, { name: 'Subject', styles: { base: { textStyle: tok('text.display'), customCss: 'font-style: italic; font-weight: 400; font-size: calc(var(--so-text-display-size) * 1.5); line-height: 1; margin-inline-start: -0.04em' }, tablet: { customCss: 'font-size: var(--so-text-display-size); line-height: 1' }, phone: { customCss: 'font-size: calc(var(--so-text-display-size) * 1.25); line-height: 1' } } }),
      b.el(`${id}-pieces`, 'div', { name: 'Pieces', styles: { base: { layout: 'stack', gap: '0' } } }, [`${id}-loop`])
    ]);
  });
  return b.el('index', 'section', { name: 'Index', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
    b.el('index-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('index-heading', 'h2', 'Index to Issue 14', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      b.el('index-subjects', 'div', { name: 'Subjects', styles: { base: { layout: 'stack', gap: tok('space.xl') }, phone: { gap: tok('space.2xl') } } }, subjects)
    ])
  ]);
};
const SUBSCRIBE = { label: 'Subscribe from $6 a month', link: pageLink('subscribe') };
/** Where a subscription is taken: the address the footer gives for subscriptions. */
const SUBSCRIPTIONS_DESK: LinkValue = { type: 'email', target: 'subscriptions@example.com' };

/** One of the theme's drawn product pictures (media/index.ts), for a product in the sample shop. */
const cover = (id: string, alt: string) => [{ assetId: `@media:${id}`, alt }];

/** An issue in the sample shop: a paperback, posted with the country's postage included, at the current issue's cover
 * price ($22) or the back-issue rate the Subscribe page and the back-issue table give ($18). */
const backIssue = (handle: string, title: string, description: string, picture: string, alt: string, price = '18.00') => ({
  handle,
  title,
  description,
  images: cover(picture, alt),
  vendor: '{siteName}',
  price,
  currencyCode: 'USD'
});

/** A line of an issue's contents: the piece's title, a comma, and its writer in italics. */
const piece = (title: string, writer: string) => [{ text: `${title}, ` }, { text: writer, em: true }];

/** The current issue's contents, the same on Home and on Issues. */
const CONTENTS_14 = [
  piece('What the river keeps, and the people who take it back by hand', 'Ruth Ainsley'),
  piece('Nine Bridges', 'Tomas Lindqvist'),
  piece('Reading Rooms', 'Priya Natarajan'),
  piece('Eleven nights on the Orchard Street bridge', 'Daniel Reyes'),
  piece('At the swing bridge, waiting for the tide', 'Joel Okafor'),
  piece('A city you can walk across', 'Samuel Petrakis')
];

/** The current issue's cover, at the end of every piece in it. */
const CROSSINGS = sampleImage('issue-14-cover', 'The cover of Issue 14, Crossings: a white bridge drawn on red');

/**
 * How an essay gets into print, as the proof it comes back on: one run of prose, with each editor's name written in over
 * the line in red, above a caret, where their work is mentioned. In the markup a name follows its job, so it reads aloud
 * as a sentence does.
 */
function proofSection(b: ContentBuilder): string {
  const words = { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: inherit; letter-spacing: 0' };
  const insertion = (id: string, job: string, name: string) =>
    b.el(`${id}-insert`, 'span', { name, styles: { base: { customCss: 'display: inline-flex; flex-direction: column-reverse; align-items: flex-start; vertical-align: text-bottom; margin-block-start: -2.5rem; line-height: normal; white-space: nowrap' }, phone: { customCss: 'display: inline-flex; flex-direction: column-reverse; align-items: flex-start; vertical-align: text-bottom; margin-block-start: 0; line-height: normal; white-space: nowrap' } } }, [
      b.text(`${id}-job`, 'span', job, { name: 'Job', styles: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: normal; letter-spacing: 0' } }),
      b.icon(`${id}-caret`, 'chevron-up', { name: 'Caret', styles: { base: { color: tok('color.brand'), width: '1.125rem', height: '1.125rem', customCss: 'margin-block: -0.35rem -0.3rem; margin-inline-start: 0.5rem' } } }),
      b.text(`${id}-name`, 'span', name, { name: 'Name', styles: { base: { textStyle: tok('text.lead'), color: tok('color.brand'), customCss: 'font-style: italic; line-height: 1.1; margin-inline-end: -1.5rem' } } })
    ]);
  // Set open on a desktop, as a proof is. On a phone only a line with a name over it opens, to make room for the name.
  const paragraph = (id: string, parts: (string | [string, string])[]) =>
    b.el(id, 'p', { name: 'Paragraph', styles: { base: { textStyle: tok('text.h3'), customCss: 'line-height: 3.75rem' }, phone: { customCss: 'line-height: 1.5' } } },
      parts.map((part, i) => (typeof part === 'string' ? b.text(`${id}-${i}`, 'span', part, { name: 'Text', styles: words }) : insertion(`${id}-${i}`, part[0], part[1])))
    );
  return b.el('proof', 'section', { name: 'From pitch to print', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section'), background: tok('color.surface-alt') } } }, [
    b.el('proof-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: '50rem', marginInline: 'auto' } } }, [
      b.text('proof-heading', 'h2', 'What happens to your essay', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), paddingBlockEnd: tok('space.lg'), customCss: 'text-wrap: balance' } } }),
      paragraph('proof-pitch', ['Send us three hundred words on the piece and why you are the one to write it. Our ', ['editor reads', 'Joan Halloran'], ' every pitch. We answer within three weeks, yes or no.']),
      paragraph('proof-terms', ['If it is yes, an editor calls to settle the length, the deadline and the fee before you write a word. Our ', ['managing editor', 'Ines Calder'], ' keeps the schedule.']),
      paragraph('proof-edits', ['There are two rounds of edits. Our ', ['deputy editor', 'Samuel Petrakis'], ' edits the lead essay, and our ', ['research editor', 'Priya Natarajan'], ' checks the final draft line by line against your notes.']),
      paragraph('proof-print', ['Our ', ['art director', 'Owen Brandt'], ' designs the issue and commissions its maps and plates. Our ', ['publisher takes', 'Leo Hartmann'], ' it to the family press upstate that prints us.']),
      paragraph('proof-paid', ['Your essay runs in the next issue. You are paid on publication and sent ten copies.']),
      b.link('proof-link', pageLink('letters'), 'Write to the editors', 'text', { name: 'Link', icon: 'arrow-right', iconPosition: 'end', styles: { textStyle: tok('text.lead'), marginBlockStart: tok('space.md') } })
    ])
  ]);
}

/** The essay whose first lines About prints as they came in: its entry, so one batch can make it and link to it. */
const SWING_BRIDGE = 'en_reviewswingbridge';

/** Its opening as the writer sent it: the words the Review kept, which are the essay's first paragraph to the letter, and
 * the ones it cut, in order. */
const DRAFT: ReadonlyArray<readonly [kept: string, cut: string]> = [
  ['', 'I had pictured a hut.'],
  [' The control room sits on ', 'what I can only call'],
  [' a steel stalk above the bridge, and from it you can see ', 'the cathedral, two gasworks and'],
  [' a mile of river in both directions. The keeper ', 'makes very strong tea and'],
  [' watches it the way other people watch the weather. ', 'I asked if it was ever dull. It was a long time before either of us spoke.']
];

/** A draft with its cuts ruled through in the issue's red, large enough to lead the page, and whose it is under it. */
function draftSection(b: ContentBuilder): string {
  const cut = 'text-decoration: line-through; text-decoration-color: var(--so-color-brand); text-decoration-thickness: 0.09em';
  return b.el('draft', 'section', { name: 'A draft with its cuts', ariaLabel: 'The opening of an essay as it was sent, with our cuts', styles: { base: { paddingInline: tok('container.gutter') } } }, [
    b.el('draft-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingBlockStart: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.xl'), gap: tok('space.md') } } }, [
      b.el('draft-text', 'p', { name: 'Draft', styles: { base: { textStyle: tok('text.h1'), customCss: 'margin: 0; line-height: 1.32; text-wrap: pretty' }, phone: { textStyle: tok('text.h3'), customCss: 'margin: 0; line-height: 1.45' } } },
        DRAFT.flatMap(([kept, out], i) => [
          ...(kept ? [b.text(`kept-${i}`, 'span', kept, { name: 'Kept' })] : []),
          b.text(`cut-${i}`, 'span', out, { name: 'Cut', styles: { color: tok('color.muted'), customCss: cut } })
        ])),
      b.el('draft-source', 'p', { name: 'Whose it is', styles: { base: { textStyle: tok('text.lead'), customCss: 'margin: 0; font-style: italic' } } }, [
        b.text('draft-writer', 'span', 'How Joel Okafor sent it. What was left opens ', {}),
        b.link('draft-link', { type: 'entry', target: SWING_BRIDGE }, 'At the swing bridge, waiting for the tide', 'plain', { styles: { color: tok('color.brand'), customCss: 'text-decoration: underline; text-underline-offset: 0.2em' } })
      ])
    ])
  ]);
}

/** The essays' plates are twice as wide as they are tall, and are drawn to be seen whole. */
const PLATES: NonNullable<Parameters<ContentBuilder['place']>[2]>['overrides'] = { cardImage: { base: { aspectRatio: '2/1' } } };

/** Under the postcard, what a letter adds after its signature: the three other desks, in one sentence. */
function postscript(b: ContentBuilder): string {
  const size = (css: string) => ({ base: { textStyle: tok('text.h2'), customCss: css }, phone: { textStyle: tok('text.h3'), customCss: css } });
  const say = (id: string, text: string) => b.text(`ps-${id}`, 'span', text, { name: 'Text', styles: size('font-weight: 400; line-height: inherit') });
  // A row of two with nothing between them, so the full stop stands against its address.
  const desk = (id: string, address: string, stop = '') => {
    const link = b.link(`ps-${id}`, { type: 'email', target: address }, address, 'link', { name: 'Address', styles: size('display: inline; font-weight: 400; line-height: inherit') });
    return stop ? b.el(`ps-${id}-end`, 'span', { name: 'Address and full stop', styles: { base: { customCss: 'display: inline-flex; align-items: baseline' } } }, [link, say(`${id}-stop`, stop)]) : link;
  };
  return b.el('postscript', 'section', { name: 'Postscript', ariaLabel: 'Other addresses', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('ps-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('ps-sentence', 'p', { name: 'Sentence', styles: { base: { textStyle: tok('text.h2'), maxWidth: '58rem', customCss: 'font-weight: 400; line-height: 1.5; text-wrap: pretty' }, phone: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; line-height: 1.7; text-wrap: pretty' } } }, [
        b.text('ps-mark', 'span', 'P.S.', { name: 'P.S.', styles: { base: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'font-style: italic; line-height: inherit' }, phone: { textStyle: tok('text.h3'), customCss: 'font-style: italic; line-height: inherit' } } }),
        say('tip', 'A tip goes to'), desk('tips', 'tips@example.com'),
        say('ad', 'and an advertisement to'), desk('ads', 'ads@example.com', '.'),
        say('sub', 'Anything about a subscription goes to'), desk('subs', 'subscriptions@example.com', '.')
      ])
    ])
  ]);
}

export const REVIEW_KIT: SiteKit = siteKit(
  {
    id: 'review',
    name: 'Review',
    description: 'For a literary magazine or quarterly of long essays: Home opens on the lead essay over a drawing of a bridge, with the current issue below, then essays filed by department and issue, back issues, the masthead, subscription rates, a letters form and search. Comes with a sample shop of back issues, print subscriptions and a tote.',
    tags: ['magazine', 'literary magazine', 'quarterly', 'essays', 'long-form', 'journal', 'subscriptions', 'back issues', 'literary', 'review'],
    siteTypes: ['publication'],
    siteDescription: '{siteName} is a quarterly of long essays about cities: the people who run them, mend them and keep them open late.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The front page is the current issue's cover opened out across the first screen: its red, its bridge drawn on to
        // the page's edges, and the newest lead essay as its cover line, the page's h1.
        b.place('blog.featured', {
          eyebrow: 'Issue 14, Winter 2026',
          heading: 'Crossings',
          headingLevel: 'h2',
          titleLevel: 'h1',
          lead: '',
          coverImage: sampleImage('crossings-bridge'),
          showCategory: false,
          collection: ESSAYS,
          category: 'lead',
          tag: CURRENT_ISSUE
        }, { variant: { layout: 'cover' } }),
        // The issue's contents by department, newest first, on the same ground. Each section opens with one line, the
        // department's name, so its entries do not repeat it.
        b.place('blog.posts', { collection: ESSAYS, category: 'essays', tag: CURRENT_ISSUE, showCategories: false, heading: 'Essays', lead: '', count: 2, columns: '2' }, { variant: { layout: 'grid' }, overrides: PLATES }),
        // The issue as a reader holds it, as a magazine's front page shows the current number: its cover, with its number,
        // season, title and the pieces inside beside it, the title leading to the issue's pieces (REVIEW.md D60).
        b.place('blog.issues', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: defaultItems('blog.issues', 'items', (issue, i) => ({
            ...issue,
            number: '14',
            date: 'Winter 2026',
            title: 'Crossings',
            link: ISSUE_14,
            cover: sampleImage('issue-14-cover', 'The cover of Issue 14, Crossings: a white bridge drawn on red'),
            contents: [
              {
                type: 'ul',
                items: CONTENTS_14
              }
            ]
          })).slice(0, 1)
        }),
        // The free letter, between the issue and the shorter pieces: a reader who is not ready to subscribe can still
        // hear from the editors.
        signupSection(b, {
          heading: 'The newsletter',
          headingLevel: 'h2',
          lead: 'A letter from the editors each Friday: what we published that week, and what we are reading. Free.',
          submitLabel: 'Sign up',
          alternativeLabel: 'Or write to letters@example.com',
          alternativeLink: { type: 'email', target: 'letters@example.com' },
          align: 'center'
        }, { tone: 'muted' }),
        b.place('blog.posts', { collection: ESSAYS, category: 'dispatches', tag: CURRENT_ISSUE, showCategories: false, heading: 'Dispatches', lead: '', count: 2 }, { variant: { layout: 'standard' }, overrides: PLATES }),
        b.place('blog.posts', { collection: ESSAYS, category: 'reviews', tag: CURRENT_ISSUE, showCategories: false, heading: 'Reviews', lead: '', count: 2 }, { variant: { layout: 'standard' }, overrides: PLATES }),
        b.place('cta.banner', {
          heading: 'Every essay online, and the paperbacks if you want them',
          lead: 'Online from $6 a month, with every essay the day it is published. In print for $80 a year: four sewn paperbacks, posted in the first week of each season. Cancel any time.',
          primaryLabel: SUBSCRIBE.label,
          primaryLink: SUBSCRIBE.link
        }, { variant: { layout: 'default', tone: 'muted' } })
      ]),
      kitPage({ key: 'issues', title: 'Issues', route: '/issues/', description: 'The current issue of {siteName} and the contents of recent ones.' }, (b) => [
        // Every issue there has been, on its shelf, with room at the end for the next: the width of the page, its ledge the
        // edge between the picture and the page. A phone stands at the end of the shelf, with the latest.
        b.el('shelf', 'section', { name: 'The issues on a shelf', ariaLabel: 'The issues so far' }, [
          b.image('shelf-picture', sampleImage('review-shelf', 'The spines of fourteen issues on a shelf, numbered 1 to 14. The latest, Crossings, leans on the others beside an empty space.'), { name: 'Shelf', styles: { base: { width: 'fill', maxWidth: '120rem', height: 'auto', maxHeight: '80vh', objectFit: 'cover', objectPosition: '50% 100%', marginInline: 'auto' }, phone: { aspectRatio: '1/1', maxHeight: 'none', objectPosition: '92% 100%' } } })
        ]),
        // Then its issues: each one's number as large as a headline, with its season, its title and its pieces
        // under it, in ruled columns. The current issue links to its pieces; the back issues are listed with theirs.
        b.place('blog.issues', {
          eyebrow: '',
          heading: 'Four issues a year, each built around one subject',
          headingLevel: 'h1',
          lead: 'Subscribers read every one of them in full online.',
          items: defaultItems('blog.issues', 'items', (issue, i) =>
            i === 0
              ? {
                  link: ISSUE_14,
                  contents: [
                    {
                      type: 'ul',
                      items: CONTENTS_14
                    }
                  ]
                }
              : issue
          )
        }, { variant: { layout: 'numerals' }, overrides: { root: { base: { paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.xl') } } } }),
        b.place('cta.banner', {
          heading: 'The next issue is posted in March',
          lead: 'Subscribe in print by 20 February and the spring issue is posted to you; online, every back issue is yours while you wait.',
          primaryLabel: SUBSCRIBE.label,
          primaryLink: SUBSCRIBE.link
        }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who makes {siteName}, and what it publishes.' }, (b) => [
        // What the Review does to an essay, done in front of the reader.
        draftSection(b),
        // Then the page about the magazine: the headline holds the start column and the text runs beside
        // it across the column rule, from its drop initial.
        b.place('content.text', {
          eyebrow: '',
          heading: 'Essays about cities, by writers who stayed long enough',
          headingLevel: 'h1',
          body: [
            'Each issue leads with three essays, then a few shorter dispatches and a book review or two. Each piece starts with a person whose work keeps some part of a city going: a bridge keeper, a librarian, a crew that resurfaces a road between midnight and six.',
            'We ask our writers to spend a season with them before they write a word. Most come back with more than they can use, and the essays are better for what was left out.',
            'Every essay is checked against the writer’s notes and recordings before it goes to print.',
            'We take no advertising inside the issue. Subscriptions pay for the writing, the printing and the post.',
            'If you have a story about the place where you live, the pitch guide below says how to send it.'
          ]
        }, { variant: { layout: 'default' } }),
        proofSection(b)
      ]),
      kitPage({ key: 'subscribe', title: 'Subscribe', route: '/subscribe/', description: 'Subscribe to {siteName}: online, in print or as a gift.' }, (b) => [
        // The page opens on the year itself, as it stands on a shelf: the last three covers, then the empty place the
        // next issue takes.
        b.place('layout.section', {}, {
          variant: { tone: 'default' },
          overrides: { root: { base: { paddingBlock: tok('space.xl') } } },
          slots: {
            content: [
              b.el('shelf-intro', 'div', { name: 'Introduction', styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlockEnd: tok('space.lg') } } }, [
                b.text('shelf-label', 'p', 'Subscribe', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
                b.text('shelf-heading', 'h1', 'Every issue, and the archive behind it', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } } })
              ]),
              b.el('shelf', 'div', { name: 'Shelf', styles: { base: { layout: 'grid', columns: 4, gap: tok('space.md') }, phone: { columns: 2, gap: tok('space.sm') } } }, [
                ...([
                  ['issue-12-cover', 'The cover of Issue 12, Common ground: a grid of garden plots on ochre'],
                  ['issue-13-cover', 'The cover of Issue 13, Departures: railway sleepers drawn on dark green'],
                  ['issue-14-cover', 'The cover of Issue 14, Crossings: a white bridge drawn on red']
                ] as const).map(([id, alt]) => b.image(`shelf-${id}`, sampleImage(id, alt), { name: 'Cover', styles: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover' } })),
                b.el('shelf-next', 'div', { name: 'The next issue', styles: { base: { layout: 'stack', justify: 'space-between', gap: tok('space.sm'), aspectRatio: '4/5', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), border: '1px solid currentColor' }, tablet: { paddingBlock: tok('space.sm'), paddingInline: tok('space.sm') }, phone: { paddingBlock: tok('space.sm'), paddingInline: tok('space.sm') } } }, [
                  b.text('shelf-next-label', 'p', 'No. 15, Spring', { name: 'Issue', styles: { textStyle: tok('text.eyebrow') } }),
                  b.el('shelf-next-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
                    b.text('shelf-next-title', 'p', 'Yours in March', { name: 'Title', styles: { base: { textStyle: tok('text.h2') }, tablet: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.h3') } } }),
                    b.text('shelf-next-note', 'p', 'In print by 20 February', { name: 'Note', styles: { textStyle: tok('text.small') } })
                  ])
                ])
              ])
            ]
          }
        }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'Online, in print, or as a gift',
          lead: 'Every subscription includes all fourteen issues online. Prices are in US dollars, with postage in the US included.',
          headingLevel: 'h2',
          // Each rate is taken by email to the subscriptions desk until the author connects a shop, and says so.
          plans: defaultItems('pricing.plans', 'plans', (plan, i) => ({
            ...(i === 2 ? { description: 'A year of the quarterly for someone else, starting with the issue you choose.' } : {}),
            actionLabel: ['Subscribe online by email', 'Subscribe in print by email', 'Give a year by email'][i] ?? plan.actionLabel,
            actionLink: SUBSCRIPTIONS_DESK
          }))
        }, { variant: { layout: 'lines' }, overrides: { root: { base: { paddingBlockStart: tok('space.2xl') } }, heading: { base: { textStyle: tok('text.h3') } } } }),
        b.place('faq.list', {
          items: defaultItems('faq.list', 'items', (item) =>
            item.question === 'When will my first issue arrive?'
              ? { answer: [{ type: 'p', spans: [{ text: 'Issues are posted in the first week of March, June, September and December. Subscribe on or before the twentieth of the month before, and the next one is yours; after that, your first is the one that follows, and you can read the current issue online the day you join.' }] }] }
              : /pitch/i.test(String(item.question))
                ? { answer: [{ type: 'p', spans: [{ text: 'We do. Send three hundred words about the place and the person at its centre, and say why you are the one to write it. We reply to every pitch within three weeks.' }] }] }
                : {}
          )
        }, { variant: { tone: 'muted', layout: 'notice' } })
      ]),
      kitPage({ key: 'letters', title: 'Letters', route: '/letters/', description: 'Write to the editors of {siteName}.' }, (b) => [
        // The page is a postcard to the editors: the letter on its ruled lines, and across the rule the current issue's
        // cover as the stamp, over who it is from. Not connected to any form service until the author connects it.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Write back to any essay',
          headingLevel: 'h1',
          lead: 'Agree, disagree or tell us what we missed. Say which essay you are answering. Letters we print carry the writer’s name and town, and may be cut for length.',
          stamp: sampleImage('issue-14-cover', 'The cover of Issue 14, Crossings: a white bridge drawn on red'),
          fields: [
            { label: 'Dear editors,', name: 'letter', type: 'textarea', required: true, placeholder: '', options: [] },
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '', options: [] },
            { label: 'Town', name: 'town', type: 'text', required: false, placeholder: '', options: [] },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', options: [] }
          ],
          submitLabel: 'Send the letter',
          privacyNotice: [{ type: 'p', spans: [{ text: 'Or email your letter to ' }, { text: 'letters@example.com', link: { type: 'email', target: 'letters@example.com' } }, { text: '. We keep your name and town only to print what you allow.' }] }],
          endpoint: '',
          accessKey: ''
        }, { variant: { layout: 'postcard', tone: 'muted' }, overrides: { root: { base: { paddingBlockStart: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } } } }),
        postscript(b)
      ]),
      // The search page the masthead's start side links to (REVIEW.md D13); it is not in the menu.
      kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Search {siteName}.' }, (b) => [
        b.place('site.search', { eyebrow: '', heading: 'Search the Review', headingLevel: 'h1', lead: '', placeholder: 'A title, a writer or a line' }, { overrides: { root: { base: { paddingBlock: tok('space.2xl') } }, heading: { base: { textStyle: tok('text.h3') } }, form: { base: { maxWidth: 'none' } } } }),
        indexSection(b)
      ])
    ],
    collections: [
      {
        key: 'essays',
        settings: {
          name: 'Essays',
          singularName: 'Essay',
          route: '/essays/',
          kind: 'editorial',
          // Each piece is filed under its department and its issue; the issue's tag archive is its contents.
          taxonomies: {
            categories: { label: 'Departments', terms: { lead: { label: 'Lead essay' }, essays: { label: 'Essays' }, dispatches: { label: 'Dispatches' }, reviews: { label: 'Reviews' } } },
            tags: {
              label: 'Tags',
              terms: { 'issue-14': { label: 'Issue 14' }, bridges: { label: 'Bridges' }, rivers: { label: 'Rivers' }, libraries: { label: 'Libraries' }, 'night-work': { label: 'Night work' }, books: { label: 'Books' } }
            }
          },
          // The line the Essay layout lifts out of the piece and sets large before the text.
          fields: {
            pullQuote: { type: 'string', label: 'Pull quote', default: '', multiline: true },
            // The colophon the essay ends on: how it was made, and the cover of the issue it ran in.
            note: { type: 'string', label: 'About the piece', default: '', multiline: true },
            cover: { type: 'image', label: 'Cover of its issue', default: { assetId: null, alt: '' } },
            startPage: { type: 'string', label: 'Page it starts on', default: '' }
          }
        },
        entryLayout: 'essay',
        archiveLayout: 'contents',
        inMenu: true,
        entries: [
          {
            title: 'What the river keeps, and the people who take it back by hand',
            featuredImage: sampleRef('essay-river'),
            terms: { categories: ['lead'], tags: ['issue-14', 'rivers'] },
            publishedAt: '2026-12-06',
            draft: false,
            authors: [{ credit: 'Ruth Ainsley' }],
            excerpt: 'Ruth Ainsley spent four seasons with the volunteers who rebuild a riverbank in woven willow, and found a kind of civic life that keeps no minutes.',
            values: { pullQuote: 'The bank does not care who paid for it. It only knows whether somebody came back after the last flood.', note: 'Ruth Ainsley went out with the volunteers from October to the following September. They asked her to bring gloves.', cover: CROSSINGS, startPage: '8' },
            body: [
              'The river is lowest in October, and that is when the volunteers come down to the bank. They arrive in ones and twos from half past seven, park on the verge by the old pumping station, and carry the tools down the steps in the order they will need them: the stakes first, then the mallets, then the bundles of willow cut the afternoon before.',
              'Nobody is in charge, exactly. A retired surveyor named Alan keeps the tide table and decides which stretch to work on, and a woman who runs the bakery on the high street brings a flask and a tin of something, and between them the morning gets organized. By nine there are usually eleven or twelve people standing in the shallows.',
              'The willow has to go in within a few days of cutting. Left longer, it dries and will not root.',
              '## A wall that grows',
              'The method is older than anyone on the bank. Stakes go in a foot apart along the line of the old edge, and the green rods are woven between them, low and tight, like the side of a basket. The river does the rest: silt settles behind the weave, the stakes root, and by the second summer the bank has a living face again.',
              'It is slow work, and it is never finished. Every winter flood takes a little back. The volunteers keep a notebook, sealed in a plastic bag, in which they record what they rebuilt and what the river took, and the two columns have been close to even for nine years.',
              '## Who comes back',
              'I asked almost everyone why they did it, and almost nobody gave the same answer twice. Some came for the river, some for the company, one man because his doctor told him to get out of the house. What they had in common was that they came back, week after week, to a job that would need doing again next year.',
              'The council pays for the willow and the insurance. Everything else is given: the tools, the flasks, the lifts from the station, the mornings. When the river rose in February and took forty yards of the new weave, the notebook records the loss in one line, and the next entry is dated the following Saturday. The bank does not care who paid for it. It only knows whether somebody came back after the last flood.'
            ].join('\n\n')
          },
          {
            title: 'Nine Bridges',
            featuredImage: sampleRef('essay-nine'),
            terms: { categories: ['essays'], tags: ['issue-14', 'bridges', 'night-work'] },
            publishedAt: '2026-12-05',
            draft: false,
            authors: [{ credit: 'Tomas Lindqvist' }],
            excerpt: 'One night in October, from the rail bridge at the river’s mouth to the road bridge by the waterworks: what nine crossings say about the city that argued over each of them.',
            values: { pullQuote: 'A bridge is an argument that two places belong to each other. Every one of these nine was opposed by somebody.', note: 'Tomas Lindqvist walked the nine bridges between ten at night and seven in the morning, and went home by bus.', cover: CROSSINGS, startPage: '22' },
            body: [
              'I started at the rail bridge a little after ten, because the last freight train crosses at a quarter to eleven and I wanted to feel it go over. The bridge shook, and so did I, and then the river was quiet again and I set off upstream.',
              'There are nine bridges between the mouth of the river and the waterworks, and you can walk all of them in a night if you do not stop for long. I stopped for a long time at most of them.',
              'The oldest of the nine is the stone bridge on Mill Lane, built in 1841. The newest, the cycle bridge, opened in 2019. A bridge is an argument that two places belong to each other. Every one of these nine was opposed by somebody.',
              'The newspapers of the day are full of letters: the bridge would bring the wrong people across, it would cost too much, it would spoil the view. Reading them now, what is striking is how often the people who lost the argument ended up using the bridge every day.',
              'By three in the morning I was on the swing bridge, talking to the keeper about tides. By five I was at the waterworks, watching the first bus cross the last bridge, and the city had joined itself together again for another day.'
            ].join('\n\n')
          },
          {
            title: 'Reading Rooms',
            featuredImage: sampleRef('essay-reading'),
            terms: { categories: ['essays'], tags: ['issue-14', 'libraries', 'night-work'] },
            publishedAt: '2026-12-04',
            draft: false,
            authors: [{ credit: 'Priya Natarajan' }],
            excerpt: 'Four branch libraries still stay open until ten. A season at their desks with the people who use them after dark, and the staff who keep the lights on.',
            values: { pullQuote: 'After eight o’clock the library stops being a place to borrow books and becomes a place to be.', note: 'Priya Natarajan is the Review’s research editor. She returned every book.', cover: CROSSINGS, startPage: '36' },
            body: [
              'The Wren Street library closes its doors at ten, and at a quarter to the librarian walks the floor saying the same thing to everyone, quietly, by name. Most of them already have their coats on.',
              'Four branches in the city still keep these hours. They were kept on, the story goes, because nobody remembered to cut them, and now that the evening readers are counted, nobody wants to.',
              'After eight o’clock the library stops being a place to borrow books and becomes a place to be. The evening hours cost the city about the same as one bus route for a year.',
              'I spent a season at the desks: students with nowhere quiet at home, night-shift workers waiting for a shift, an old man who reads the same newspaper every night and returns it to its rail.',
              'The staff know all of them. What they do after eight is not quite in any job description, and it is the part of the work they talk about most.'
            ].join('\n\n')
          },
          {
            title: 'Eleven nights on the Orchard Street bridge',
            featuredImage: sampleRef('essay-eleven'),
            terms: { categories: ['dispatches'], tags: ['issue-14', 'bridges', 'night-work'] },
            publishedAt: '2026-12-03',
            draft: false,
            authors: [{ credit: 'Daniel Reyes' }],
            excerpt: 'The crew who rebuilt the bridge’s east span worked from midnight to six. Notes from the deck, between the welding and the first bus.',
            values: { note: 'Daniel Reyes wore a borrowed hard hat for all eleven nights, and has been asked to give it back.', cover: CROSSINGS, startPage: '50' },
            body: [
              'The bridge closes to traffic at midnight, and the crew arrive ten minutes later in two vans and a flatbed. By half past, the floodlights are up and the east span looks like a stage set.',
              'I went back on eleven nights over a month. The work changed every time; the rhythm never did. Tea at two, a break at four, and at a quarter to six everything packed away so the first bus could cross on time.'
            ].join('\n\n')
          },
          {
            // Fixed, for About's link; the kit's type leaves it out.
            ...({ entryId: SWING_BRIDGE } as object),
            title: 'At the swing bridge, waiting for the tide',
            featuredImage: sampleRef('essay-swing'),
            terms: { categories: ['dispatches'], tags: ['issue-14', 'bridges', 'rivers'] },
            publishedAt: '2026-12-02',
            draft: false,
            authors: [{ credit: 'Joel Okafor' }],
            excerpt: 'The keeper on the Mill Cut opens the span eleven times on a busy day. A shift in the control room, watching the water.',
            values: { note: 'Joel Okafor spent one shift in the control room, from the morning tide to the evening one.', cover: CROSSINGS, startPage: '58' },
            body: [
              'The control room sits on a steel stalk above the bridge, and from it you can see a mile of river in both directions. The keeper watches it the way other people watch the weather.',
              'Every opening is logged by hand in a ledger that goes back to 1964. On the day I visited there were seven, and the keeper knew five of the boats by name.'
            ].join('\n\n')
          },
          {
            title: 'A city you can walk across',
            featuredImage: sampleRef('essay-walk'),
            terms: { categories: ['reviews'], tags: ['issue-14', 'books'] },
            publishedAt: '2026-12-01',
            draft: false,
            authors: [{ credit: 'Samuel Petrakis' }],
            excerpt: 'Hannah Cole’s The Walking Map argues that a city is the size of the walk its oldest residents can still manage. It is a better argument than it first sounds.',
            values: { note: 'Samuel Petrakis is the Review’s deputy editor. He measured his own walk before writing this: eleven minutes.', cover: CROSSINGS, startPage: '66' },
            body: [
              'Hannah Cole begins with her grandmother, who at ninety could still walk from her flat to the market and back, and measured her city by that walk. Everything inside it was home; everything beyond it was somewhere else.',
              'The book stretches that idea further than it will go in places, but its best chapters, on benches, crossings and the width of pavements, should be read by anyone who draws a street plan.'
            ].join('\n\n')
          }
        ]
      }
    ],
    // The shop the editor shows until the author connects a store (REVIEW.md D59): the back issues, the two ways to
    // take a year in print, and the tote, at the Subscribe page's rates, each with its drawn picture (media/index.ts).
    shopSamples: {
      products: [
        backIssue('issue-14-crossings', 'Issue 14: Crossings', 'Winter 2026. The people who keep a city’s meeting places working: the night crew on the Orchard Street bridge, the keeper of the Mill Cut, and four branch libraries that stay open until ten.', 'issue-14', 'The cover of Issue 14, Crossings', '22.00'),
        backIssue('issue-13-departures', 'Issue 13: Departures', 'Autumn 2026. Stations, ferry piers and the last bus out: what a city looks like from the places people leave it.', 'issue-13', 'The cover of Issue 13, Departures'),
        backIssue('issue-12-common-ground', 'Issue 12: Common ground', 'Summer 2026. Allotments, parks and the squares no one owns, and the people who argue over them.', 'issue-12', 'The cover of Issue 12, Common ground'),
        {
          handle: 'a-year-in-print',
          title: 'A year in print',
          description: 'Four sewn paperbacks, posted in the first week of each season, with every issue online. Postage abroad is $24 a year more.',
          images: cover('year-in-print', 'Four issues of the quarterly fanned out'),
          vendor: '{siteName}',
          price: '80.00',
          currencyCode: 'USD',
          options: [{ name: 'First issue', values: ['Issue 15, Spring 2027', 'Issue 14, Winter 2026'] }]
        },
        {
          handle: 'a-year-as-a-gift',
          title: 'A year as a gift',
          description: 'A year of the quarterly for someone else, starting with the issue you choose, and a card with your note in the first parcel.',
          images: cover('gift', 'An issue with a gift card tucked against it'),
          vendor: '{siteName}',
          price: '80.00',
          currencyCode: 'USD',
          options: [{ name: 'First issue', values: ['Issue 15, Spring 2027', 'Issue 14, Winter 2026'] }]
        },
        {
          handle: 'the-review-tote',
          title: 'The Review tote',
          description: 'Heavy canvas, sewn two streets from the office, wide enough for an issue and a week’s shopping.',
          images: cover('tote', 'A natural canvas tote printed with the magazine’s name'),
          vendor: '{siteName}',
          price: '18.00',
          currencyCode: 'USD',
          options: [{ name: 'Colour', values: ['Natural', 'Black'] }]
        }
      ],
      collections: [
        { handle: 'all', title: 'All', description: 'Everything in the shop.', products: ['issue-14-crossings', 'issue-13-departures', 'issue-12-common-ground', 'a-year-in-print', 'a-year-as-a-gift', 'the-review-tote'] },
        { handle: 'back-issues', title: 'Back issues', description: 'Every issue we still have in print, the newest first.', products: ['issue-14-crossings', 'issue-13-departures', 'issue-12-common-ground'] },
        { handle: 'subscriptions', title: 'Subscriptions', description: 'A year of the quarterly in print, for you or for someone else.', products: ['a-year-in-print', 'a-year-as-a-gift'] },
        { handle: 'things-we-make', title: 'Things we make', description: 'What we make besides the magazine.', products: ['the-review-tote'] }
      ]
    }
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        // The sections in the order a reader looks for them; the nameplate leads Home.
        links: [
          { label: 'Essays', link: collectionLink('essays') },
          { label: 'Issues', link: pageLink('issues') },
          { label: 'About', link: pageLink('about') },
          { label: 'Letters', link: pageLink('letters') }
        ],
        // The nameplate's sides (REVIEW.md D13), each for a task the section row does not offer: search and the current
        // issue (the issue's tag, where the row's Issues is the list of them) at the start; the outlined action at the
        // end. Letters is in the row, so the masthead carries no second door to it. Search shows once the site has a
        // search page.
        showSearch: true,
        startLabel: 'Issue 14',
        startLink: ISSUE_14,
        ctaLabel: 'Subscribe',
        ctaLink: pageLink('subscribe')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'March, June, September, December',
        linksHeading: 'Read',
        links2Heading: 'The magazine',
        links: [
          { label: 'Essays', link: collectionLink('essays'), column: '1' },
          { label: 'Issues', link: pageLink('issues'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '2' },
          { label: 'Subscribe', link: pageLink('subscribe'), column: '2' },
          { label: 'Letters', link: pageLink('letters'), column: '2' }
        ],
        contact: [
          { label: 'letters@example.com', link: { type: 'email', target: 'letters@example.com' } },
          { label: 'subscriptions@example.com', link: { type: 'email', target: 'subscriptions@example.com' } },
          { label: 'Above the hardware store, Wren Street', link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}. A quarterly of long essays about cities, in print and by post.'
      }, { variant: { layout: 'statement' } })
    ]
  }
);
