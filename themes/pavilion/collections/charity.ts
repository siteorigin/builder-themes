/**
 * Collection layouts for the Open Hands Initiative kit (docs/CONTENT.md).
 *
 * Entry layouts, each reading its entry through `{ $entry: field }` so an entry with no picture, no activities or no
 * practical rows still makes a clear page:
 * - `charity-programme`: a programme's page. Title band (category, name, purpose), the picture with the text and the
 *   activities, the practical-information panel (read from the entry's `practical` list) with its participation
 *   action, and the neighbouring programmes as ruled cards.
 * - `charity-story`: a story: the programme it explains, title, summary, date, picture and text, a callout that links
 *   to the programme, and the other stories.
 * - `charity-role`: a volunteer role: title band, what the role involves, practical information and an Offer to
 *   volunteer action that goes to the volunteer form.
 *
 * Archive layouts (`{ $archive: true }` loops over the entries the page lists): `charity-programmes-index`,
 * `charity-stories-index` and `charity-roles-index`, each a title band, the entries and a closing action.
 */
import { item, tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout, PackNode } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { CARD_ROW, OPENING, OPENING_LINK, STEP_ACROSS_ON_PHONE, TAP_TARGET, agendaIntro, linkedTitle, entryNeighbours, TURNING_CARD, backBar, entryBody, entryListPanel } from './dated';


/** The page width the index sits in, centred. */
const WIDTH = { maxWidth: tok('container.content'), marginInline: 'auto', width: 'fill' } as const;

/**
 * The neighbouring entries as two ruled cards, the date-led family's (dated.ts), so every detail page of the theme
 * ends on the same neighbours. The Builder lists a collection newest first: the previous entry is the newer one.
 */
function neighbours(b: ContentBuilder, labels: { newer: string; older: string }): string {
  return entryNeighbours(b, labels);
}

const NO_LINK = { type: 'none', target: '' } as const;

/** What a session comes down to, beside its text: one ruled row for each thing the entry lists. */
const doingPanel = (b: ContentBuilder, heading: string, field: string): string =>
  entryListPanel(b, {
    key: 'doing',
    heading,
    field,
    row: [b.text('doing-text', 'p', { $item: 'text' }, { name: 'Text', styles: { fontWeight: 650 } })]
  });

/** What a role asks, beside its text, in the panel a programme's activities have. */
const tasksPanel = (b: ContentBuilder): string =>
  b.el('doing', 'section', { name: 'What you would do', when: { $entry: 'field.tasks' } as never, styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'grid-column: 2; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-column: 1; grid-row: auto' } } }, [
    b.text('doing-heading', 'h2', 'What you would do', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
    b.el('doing-panel', 'div', { name: 'Tasks', styles: { base: { paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), color: tok('color.text'), border: tok('border.default'), radius: tok('radius.md') } } }, [b.rich('doing-text', { $entry: 'field.tasks' }, { name: 'Tasks' })])
  ]);

/**
 * Another collection's entries under an index or an entry: the programmes a role belongs to, the stories behind the
 * programmes. One ruled panel of rows, each a thumbnail, a linked title and its summary, so it reads as a short list
 * beside the index's own picture cards, and a category with one entry keeps a full page.
 */
function feed(b: ContentBuilder, id: string, heading: string, collectionId: 'programmes' | 'stories'): string {
  const row = b.el(
    `${id}-row`,
    'li',
    { name: 'Entry', styles: { base: { layout: 'row', alignItems: 'center', gap: tok('space.lg'), paddingBlock: tok('space.md'), paddingInline: tok('space.md'), background: tok('color.surface') }, phone: { alignItems: 'start', gap: tok('space.md') } } },
    [
      b.image(`${id}-picture`, { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '9rem', aspectRatio: '4/3', objectFit: 'cover', radius: tok('radius.sm'), customCss: 'flex: none' }, phone: { width: '5rem', aspectRatio: '1/1', customCss: 'flex: none; align-self: flex-start' } } }),
      b.el(`${id}-words`, 'div', { name: 'Words', styles: { base: { customCss: 'flex: 1 1 0; min-width: 0; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: var(--so-space-xl); align-items: center' }, phone: { customCss: 'display: flex; flex-direction: column; align-items: stretch; row-gap: var(--so-space-2xs)' } } }, [
        linkedTitle(b, `${id}-title`, 0, 'h3'),
        b.text(`${id}-summary`, 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted') }, phone: { textStyle: tok('text.small') } } })
      ])
    ]
  );
  const loop = `${id}-loop`;
  b.nodes[loop] = { id: loop, kind: 'repeat', name: heading, list: { $query: { collectionId, limit: 3 }, empty: '' }, children: [row] } as unknown as PackNode & never;
  return b.el(`${id}-section`, 'section', { name: heading, styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
    b.el(`${id}-width`, 'div', { name: 'Width', styles: { base: { ...WIDTH, layout: 'stack', gap: tok('space.lg') } } }, [
      b.text(`${id}-heading`, 'h2', heading, { name: 'Heading', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
      b.el(`${id}-rows`, 'ul', { name: 'Entries', collapseEmpty: true, styles: { base: { width: 'fill', layout: 'stack', gap: '1px', background: tok('color.border'), radius: tok('radius.md'), customCss: 'outline: var(--so-border-default); outline-offset: -1px; overflow: hidden; margin-block: 0; padding: 0; list-style-type: none' } } }, [loop])
    ])
  ]);
}

/** The step every page about volunteering ends on. */
const offer = (b: ContentBuilder): string =>
  b.place(
    'cta.banner',
    {
      eyebrow: '',
      heading: 'Ready to offer your time?',
      lead: 'Send a short note and a coordinator will get back to you.',
      primaryLabel: 'Offer to volunteer',
      primaryLink: { ...pageLink('get-involved'), anchor: 'volunteer-form' }
    },
    { variant: { layout: 'band' } }
  );

export const CHARITY_PROGRAMME_LAYOUT = collectionLayout(
  {
    id: 'charity-programme',
    name: 'Programme',
    description: 'A programme page: its category, name and purpose, a picture with the text and the activities, the practical-information panel with its participation action, and links to the other programmes.',
    tags: ['charity', 'programme', 'community', 'nonprofit'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const back = backBar(b, 'All programmes', collectionLink('programmes'));
    const intro = b.place(
      'hero.split',
      {
        eyebrow: { $entry: 'categories' },
        heading: { $entry: 'title' },
        lead: { $entry: 'field.purpose' },
        primaryLabel: '',
        primaryLink: NO_LINK,
        secondaryLabel: '',
        secondaryLink: NO_LINK,
        dateLabel: '',
        dateDay: '',
        dateTime: '',
        facts: [],
        note: '',
        image: { $entry: 'featuredImage' }
      },
      { variant: { layout: 'aside', size: 'page' } }
    );
    const about = entryBody(b, undefined, doingPanel(b, 'On the day', 'field.activities'));
    const practical = b.place(
      'info.panel',
      {
        eyebrow: '',
        heading: 'Practical information',
        lead: 'Where and when, who it is for and how to take part.',
        items: { $entry: 'field.practical' },
        actionLabel: { $entry: 'field.participationLabel' },
        actionLink: { $entry: 'field.participationLink' }
      },
      { variant: { tone: 'muted' }, overrides: STEP_ACROSS_ON_PHONE }
    );
    const close = b.place(
      'cta.banner',
      {
        eyebrow: '',
        heading: 'Not sure it is for you?',
        lead: 'Ask us. We would rather answer a question than have you stay away.',
        primaryLabel: 'Contact us',
        primaryLink: pageLink('contact'),
        secondaryLabel: 'Other ways to get involved',
        secondaryLink: pageLink('get-involved')
      },
      { variant: { layout: 'band' } }
    );
    // The neighbours come before the closing band, so the band is the last thing above the footer.
    return [back, intro, practical, about, neighbours(b, { newer: 'Another programme', older: 'Another programme' }), close];
  }
);

export const CHARITY_STORY_LAYOUT = collectionLayout(
  {
    id: 'charity-story',
    name: 'Story',
    description: 'A story page: the programme it explains, a title, summary and date, the picture and text, a callout that links to the programme, and the other stories.',
    tags: ['charity', 'story', 'impact', 'news', 'nonprofit'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const band = b.el(
      'header',
      'header',
      { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), ...OPENING } } },
      [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
          b.link('back', collectionLink('stories'), 'All stories', 'plain', {
            name: 'Back to the stories',
            icon: 'arrow-left',
            iconPosition: 'start',
            styles: { textStyle: tok('text.small'), color: OPENING_LINK, fontWeight: 650, alignSelf: 'start', customCss: TAP_TARGET }
          }),
          b.text('programme', 'p', { $entry: 'field.programme' }, { name: 'Programme', when: { $entry: 'field.programme' }, styles: { textStyle: tok('text.eyebrow'), color: OPENING_LINK } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.on-opening-muted') } }),
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.on-opening-muted') } })
        ])
      ]
    );
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
      ])
    ]);
    const callout = b.place(
      'block.callout',
      {
        icon: 'info',
        eyebrow: { $entry: 'field.programme' },
        heading: 'About the programme',
        text: 'See what it is for, when it runs and how to take part.',
        actionLabel: 'View the programme',
        actionLink: { $entry: 'field.programmeLink' }
      },
      { variant: { tone: 'muted' } }
    );
    const calloutSection = b.place('layout.section', {}, { variant: { width: 'reading' }, slots: { content: [callout] } });
    const more = b.place('blog.posts', { eyebrow: '', heading: 'More stories', count: 2, columns: '2', showAuthor: false, showExcerpt: true }, { variant: { layout: 'text' } });
    return [band, content, calloutSection, more];
  }
);

export const CHARITY_ROLE_LAYOUT = collectionLayout(
  {
    id: 'charity-role',
    name: 'Volunteer role',
    description: 'A volunteer role page: its title and summary, what the role involves, practical information and an Offer to volunteer action.',
    tags: ['charity', 'volunteer', 'role', 'nonprofit'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const back = backBar(b, 'All roles', collectionLink('roles'));
    const intro = b.place(
      'hero.split',
      {
        eyebrow: { $entry: 'categories' },
        heading: { $entry: 'title' },
        lead: { $entry: 'excerpt' },
        primaryLabel: '',
        primaryLink: NO_LINK,
        secondaryLabel: '',
        secondaryLink: NO_LINK,
        dateLabel: '',
        dateDay: '',
        dateTime: '',
        facts: [],
        note: '',
        image: { $entry: 'featuredImage' }
      },
      { variant: { layout: 'media-start', size: 'page' } }
    );
    const about = entryBody(b, undefined, tasksPanel(b));
    const practical = b.place(
      'info.panel',
      {
        eyebrow: '',
        heading: 'Practical information',
        lead: '',
        items: { $entry: 'field.practical' },
        actionLabel: 'Offer to volunteer',
        actionLink: { ...pageLink('get-involved'), anchor: 'volunteer-form' }
      },
      { variant: { tone: 'muted' }, overrides: STEP_ACROSS_ON_PHONE }
    );
    const where = feed(b, 'where', 'The programmes volunteers keep going', 'programmes');
    return [back, intro, practical, about, neighbours(b, { newer: 'Another role', older: 'Another role' }), where, offer(b)];
  }
);


/** The line under the index's own heading (the page's h1 is the collection's name, which the generator draws). */
// Every index opens the same way (the dated indexes' opening): the lead tucked under the heading at the reading width.
function lead(b: ContentBuilder, text: string): string {
  return agendaIntro(b, text);
}

/** One archive card: an optional picture, category, title and summary, the whole card one link to the entry. */
function card(b: ContentBuilder, id: string, opts: { ratio: string; moreLabel: string; showDate?: boolean; facts?: string[] }): string {
  const parts: string[] = [];
  parts.push(
    b.image(`${id}-picture`, { $item: 'featuredImage' } as never, {
      name: 'Picture',
      when: { $item: 'featuredImage' },
      styles: { base: { aspectRatio: opts.ratio, objectFit: 'cover', customCss: TURNING_CARD.picture } }
    })
  );
  const text = [
    b.text(`${id}-category`, 'p', item('categories'), { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
    b.text(`${id}-title`, 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h3') }, 'cq-wide': { textStyle: tok('text.h2') } } })
  ];
  if (opts.showDate) {
    text.push(b.text(`${id}-date`, 'p', item('publishedAt'), { name: 'Date', datetime: item('publishedAt'), when: { $item: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }));
  }
  text.push(
    b.text(`${id}-excerpt`, 'p', item('excerpt'), { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted') } } }),
    ...(opts.facts ?? []).map((fact, at) =>
      b.text(`${id}-fact-${at}`, 'p', item(fact), { name: 'Detail', when: { $item: fact }, styles: { base: { textStyle: tok('text.small'), fontWeight: 650, ...(at ? {} : { marginBlockStart: tok('space.sm') }) } } })
    ),
    b.text(`${id}-more`, 'p', opts.moreLabel, { name: 'Cue', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, marginBlockStart: 'auto', paddingBlockStart: tok('space.sm') }, 'cq-wide': { marginBlockStart: '0' } } })
  );
  parts.push(b.el(`${id}-text`, 'div', { name: 'Card text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: TURNING_CARD.words }, 'cq-wide': { justify: 'center', gap: tok('space.sm'), paddingInline: tok('space.2xl') } } }, text));
  return b.el(id, 'article', {
    name: 'Entry',
    link: item('entryLink') as never,
    styles: { base: { background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden', height: '100%', containerType: 'inline-size', customCss: TURNING_CARD.card } }
  }, parts);
}

/** A section of cards, one for each entry the archive page lists, up to `columns` across (one on a phone), and a lone one across the page. */
function entries(b: ContentBuilder, cardId: string, columns: 2 | 3, name: string): string {
  const loop = `${cardId}-loop`;
  b.nodes[loop] = { id: loop, kind: 'repeat', name: `${name} on this page`, list: { $archive: true }, children: [cardId] } as unknown as PackNode & never;
  const grid = b.el(`${cardId}-grid`, 'div', { name, styles: { base: { ...WIDTH, customCss: CARD_ROW(columns) } } }, [loop]);
  return b.el(`${cardId}-section`, 'section', { name: `${name} list`, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [grid]);
}

export const CHARITY_PROGRAMMES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'charity-programmes-index',
    name: 'Programmes index',
    description: 'The programmes index: a title band, one ruled card for each programme with its picture, category, name and a line of detail, and a closing action.',
    tags: ['charity', 'programme', 'index', 'nonprofit'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const intro = lead(b, 'Each programme is open, local and run by volunteers. Choose one to see when it runs, who it is for and how to take part.');
    const list = entries(b, card(b, 'programme-card', { ratio: '3/2', moreLabel: 'View the programme', facts: ['field.audience', 'field.location'] }), 3, 'Programmes');
    const close = b.place(
      'cta.banner',
      { eyebrow: '', heading: 'Want to help one of them run?', lead: 'Every programme depends on volunteers. See the roles and how volunteering starts.', primaryLabel: 'Get involved', primaryLink: pageLink('get-involved') },
      { variant: { layout: 'band' } }
    );
    return [intro, list, feed(b, 'behind', 'From the people who run them', 'stories'), close];
  }
);

export const CHARITY_STORIES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'charity-stories-index',
    name: 'Stories index',
    description: 'The stories index: a title band, a card for each story with its picture, programme, title, date and summary, and a closing action.',
    tags: ['charity', 'story', 'index', 'nonprofit'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const intro = lead(b, 'Short explanations of how our programmes run, written by the people who run them.');
    const list = entries(b, card(b, 'story-card', { ratio: '16/9', moreLabel: 'Read the story', showDate: true }), 3, 'Stories');
    const close = b.place(
      'cta.banner',
      { eyebrow: '', heading: 'See it for yourself', lead: 'Every programme welcomes first-time visitors.', primaryLabel: 'View the programmes', primaryLink: collectionLink('programmes') },
      { variant: { layout: 'band' } }
    );
    return [intro, list, feed(b, 'about', 'The programmes they are about', 'programmes'), close];
  }
);

export const CHARITY_ROLES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'charity-roles-index',
    name: 'Volunteer roles index',
    description: 'The volunteer roles index: a title band, a section for each role with its time, title, summary, tasks and picture, and an Offer to volunteer action.',
    tags: ['charity', 'volunteer', 'role', 'index', 'nonprofit'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const intro = lead(b, 'Each role says what it involves and how much time it asks. If none fits, tell us what you could offer.');
    // A role is chosen by what it asks of you, so each has a section of its own: its time and its tasks beside its
    // picture, read from the entry. A category with one role is a whole page about that role.
    const wayIn = b.link('role-more', { $item: 'entryLink' } as never, 'See the role', 'plain', { name: 'Way in', styles: { textStyle: tok('text.body'), color: tok('color.brand'), fontWeight: 650, alignSelf: 'start', customCss: TAP_TARGET } });
    const roleTitle = linkedTitle(b, 'role-title', 0);
    (b.nodes[roleTitle] as unknown as { styles: { base: Record<string, unknown> } }).styles.base.textStyle = tok('text.h2');
    const role = b.el('role', 'article', { name: 'Role', styles: { base: { background: tok('color.surface'), radius: tok('radius.lg'), border: tok('border.default'), overflow: 'hidden', customCss: 'display: flex; align-items: stretch' }, phone: { customCss: 'flex-direction: column' } } }, [
      b.el('role-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), justify: 'center', paddingBlock: tok('space.2xl'), paddingInline: tok('space.2xl'), customCss: 'flex: 1 1 0; min-width: 0' }, tablet: { paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, phone: { paddingBlock: tok('space.lg'), paddingInline: tok('space.md') } } }, [
        b.text('role-time', 'p', { $item: 'field.commitment' }, { name: 'Time asked', when: { $item: 'field.commitment' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        roleTitle,
        b.text('role-summary', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
        b.rich('role-tasks', { $item: 'field.tasks' } as never, { name: 'What the role involves', when: { $item: 'field.tasks' } } as never),
        wayIn
      ]),
      b.image('role-picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { objectFit: 'cover', customCss: 'flex: 0 0 50%; width: 50%; min-height: 30rem; height: auto' }, phone: { aspectRatio: '3/2', customCss: 'flex: none; order: -1; width: 100%; min-height: 0; height: auto' } } })
    ]);
    const loop = 'role-loop';
    b.nodes[loop] = { id: loop, kind: 'repeat', name: 'Roles on this page', list: { $archive: true }, children: [role] } as unknown as PackNode & never;
    const list = b.el('roles', 'section', { name: 'Roles', collapseEmpty: true, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('roles-width', 'div', { name: 'Width', collapseEmpty: true, styles: { base: { ...WIDTH, layout: 'stack', gap: tok('space.xl') }, phone: { gap: tok('space.lg') } } }, [loop])
    ]);
    return [intro, list, offer(b)];
  }
);

export const CHARITY_COLLECTION_LAYOUTS: CollectionLayout[] = [
  CHARITY_PROGRAMME_LAYOUT,
  CHARITY_STORY_LAYOUT,
  CHARITY_ROLE_LAYOUT,
  CHARITY_PROGRAMMES_INDEX_LAYOUT,
  CHARITY_STORIES_INDEX_LAYOUT,
  CHARITY_ROLES_INDEX_LAYOUT
];
