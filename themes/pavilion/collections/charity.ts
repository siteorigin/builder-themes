/**
 * Collection layouts for the Open Hands Initiative kit (docs/CONTENT.md).
 *
 * Entry layouts, each reading its entry through `{ $entry: field }` so an entry with no picture, no activities or no
 * practical rows still makes a clear page:
 * - `charity-programme`: a programme's page. Title band (category, name, purpose), the picture with the text and the
 *   activities, the practical-information panel (read from the entry's `practical` list) with its participation
 *   action, and links to the neighbouring programmes.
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

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The page width the index sits in, centred. */
const WIDTH = { maxWidth: tok('container.content'), marginInline: 'auto', width: 'fill' } as const;

/** Previous and next entries of the collection, each a full fingertip tall. */
function neighbours(b: ContentBuilder, what: string): string {
  return b.el('more', 'nav', { name: `Previous and next ${what}`, ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el(
      'more-row',
      'div',
      { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default'), ...WIDTH } } },
      [
        b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: `Previous ${what}`, when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
        b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: `Next ${what}`, when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
      ]
    )
  ]);
}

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
    const intro = b.place('intro.page', {
      eyebrow: { $entry: 'categories' },
      heading: { $entry: 'title' },
      lead: { $entry: 'field.purpose' },
      showBreadcrumbs: true
    });
    const about = b.place(
      'content.media',
      {
        eyebrow: '',
        heading: 'What happens',
        body: { $entry: 'body' },
        points: { $entry: 'field.activities' },
        image: { $entry: 'featuredImage' },
        actionLabel: '',
        linkLabel: ''
      },
      { variant: { layout: 'media-end' } }
    );
    const practical = b.place(
      'info.panel',
      {
        eyebrow: '',
        heading: 'Practical information',
        lead: 'Where and when, who it is for and how to take part. Questions first? Ask us on the contact page.',
        items: { $entry: 'field.practical' },
        actionLabel: { $entry: 'field.participationLabel' },
        actionLink: { $entry: 'field.participationLink' }
      },
      { variant: { tone: 'muted' } }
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
    return [intro, practical, about, neighbours(b, 'programme'), close];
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
      { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } },
      [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
          b.text('programme', 'p', { $entry: 'field.programme' }, { name: 'Programme', when: { $entry: 'field.programme' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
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
    return [band, content, calloutSection, more, neighbours(b, 'story')];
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
    const intro = b.place('intro.page', {
      eyebrow: { $entry: 'categories' },
      heading: { $entry: 'title' },
      lead: { $entry: 'excerpt' },
      showBreadcrumbs: true
    });
    const about = b.place(
      'content.media',
      {
        eyebrow: '',
        heading: 'What the role involves',
        body: { $entry: 'body' },
        points: { $entry: 'field.tasks' },
        image: { $entry: 'featuredImage' },
        actionLabel: '',
        linkLabel: ''
      },
      { variant: { layout: 'media-end' } }
    );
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
      { variant: { tone: 'muted' } }
    );
    return [intro, practical, about, neighbours(b, 'role')];
  }
);


/** The line under the index's own heading (the page's h1 is the collection's name, which the generator draws). */
function lead(b: ContentBuilder, text: string): string {
  const line = b.text('lead', 'p', text, { name: 'Introduction', styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), ...WIDTH } } });
  return b.el('lead-section', 'section', { name: 'Introduction section', styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [line]);
}

/** One archive card: an optional picture, category, title and summary, the whole card one link to the entry. */
function card(b: ContentBuilder, id: string, opts: { ratio: string | null; moreLabel: string; showDate?: boolean }): string {
  const parts: string[] = [];
  if (opts.ratio) {
    parts.push(
      b.image(`${id}-picture`, { $item: 'featuredImage' } as never, {
        name: 'Picture',
        when: { $item: 'featuredImage' },
        styles: { base: { width: 'fill', aspectRatio: opts.ratio, objectFit: 'cover' } }
      })
    );
  }
  const text = [
    b.text(`${id}-category`, 'p', item('categories'), { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
    b.text(`${id}-title`, 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } })
  ];
  if (opts.showDate) {
    text.push(b.text(`${id}-date`, 'p', item('publishedAt'), { name: 'Date', datetime: item('publishedAt'), when: { $item: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }));
  }
  text.push(
    b.text(`${id}-excerpt`, 'p', item('excerpt'), { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted') } } }),
    b.text(`${id}-more`, 'p', opts.moreLabel, { name: 'Cue', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, marginBlockStart: 'auto', paddingBlockStart: tok('space.sm') } } })
  );
  parts.push(b.el(`${id}-text`, 'div', { name: 'Card text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), flexGrow: 1 } } }, text));
  return b.el(id, 'article', {
    name: 'Entry',
    link: item('entryLink') as never,
    styles: { base: { layout: 'stack', background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden', height: '100%' } }
  }, parts);
}

/** A section of cards, one for each entry the archive page lists, in `columns` columns (one on a phone). */
function entries(b: ContentBuilder, cardId: string, columns: number, name: string): string {
  const loop = `${cardId}-loop`;
  b.nodes[loop] = { id: loop, kind: 'repeat', name: `${name} on this page`, list: { $archive: true }, children: [cardId] } as unknown as PackNode & never;
  const grid = b.el(`${cardId}-grid`, 'div', { name, styles: { base: { layout: 'grid', columns, gap: tok('space.lg'), ...WIDTH }, tablet: { columns: Math.min(columns, 2) }, phone: { columns: 1 } } }, [loop]);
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
    const list = entries(b, card(b, 'programme-card', { ratio: '4/3', moreLabel: 'View the programme' }), 3, 'Programmes');
    const close = b.place(
      'cta.banner',
      { eyebrow: '', heading: 'Want to help one of them run?', lead: 'Every programme depends on volunteers. See the roles and how volunteering starts.', primaryLabel: 'Get involved', primaryLink: pageLink('get-involved') },
      { variant: { layout: 'band' } }
    );
    return [intro, list, close];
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
    const list = entries(b, card(b, 'story-card', { ratio: '3/2', moreLabel: 'Read the story', showDate: true }), 3, 'Stories');
    const close = b.place(
      'cta.banner',
      { eyebrow: '', heading: 'See it for yourself', lead: 'Every programme welcomes first-time visitors.', primaryLabel: 'View the programmes', primaryLink: collectionLink('programmes') },
      { variant: { layout: 'band' } }
    );
    return [intro, list, close];
  }
);

export const CHARITY_ROLES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'charity-roles-index',
    name: 'Volunteer roles index',
    description: 'The volunteer roles index: a title band, a card for each role with its category, title and summary, and an Offer to volunteer action.',
    tags: ['charity', 'volunteer', 'role', 'index', 'nonprofit'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const intro = lead(b, 'Each role says what it involves and how much time it asks. If none fits, tell us what you could offer.');
    const list = entries(b, card(b, 'role-card', { ratio: null, moreLabel: 'See the role' }), 2, 'Roles');
    const close = b.place(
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
    return [intro, list, close];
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
