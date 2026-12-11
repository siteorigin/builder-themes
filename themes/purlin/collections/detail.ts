/**
 * Purlin's layouts for a collection's entries, for the pages a trade site is made of: a service, a finished job and a
 * short note. Each reads the entry it is shown for through `{ $entry: field }`, so a new collection starts with a clean
 * detail page that the author then edits like any page.
 *
 * Service and job pages begin the way a customer reads them: what it is, then where and when, then the picture.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

const wide = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });
const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), ...extra });

const MORE = (b: any) =>
  b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: wide({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ])
  ]);

/** The closing call on a job's page, in the kit's words: every Purlin kit's quote or booking page has the key `contact`. */
const CALL = (b: any) =>
  b.place('cta.banner', { eyebrow: 'Next step', heading: { $entry: 'field.askHeading' }, lead: 'Tell us what you need and where. We will come back to you with the next step.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact') });

const header = (b: any, background: unknown) =>
  b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background, color: tok('color.text') } } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: wide({ gap: tok('space.md') }) } }, [
      b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '20ch' } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
    ])
  ]);

/** Places a component with a condition on the entry it is shown for, which a placement's options do not carry. */
const placeWhen = (b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], cond: { when?: unknown; unless?: unknown }) => {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], cond);
  return id;
};

/**
 * A service's opening, set like the front of a service sheet: the type of job, the title and one line on the start
 * side of a soft band, and the call card beside it (the phone number first, then how the work is priced and where,
 * and the button to the request page), so the first screen says what the service is and how to ask for it. A service
 * with something to do at once (water running, a soft brake pedal) says it under the title. On a phone the card
 * follows. An entry whose collection gives it no card opens with the title alone.
 */
function serviceOpening(b: ContentBuilder): string[] {
  const intro = b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: false },
    { variant: { tone: 'muted' }, overrides: { root: { base: { paddingBlock: '0px' } } } }
  );
  const card = b.place(
    'contact.details',
    { eyebrow: '', heading: '', headingLevel: 'h2', lead: '', items: { $entry: 'field.card' }, actionLabel: { $entry: 'field.action' }, actionLink: pageLink('contact') },
    { name: 'Call card', variant: { tone: 'inverse', layout: 'desk' } }
  );
  // What to do first when the problem is happening now, under the title and before the card on a phone.
  const urgent = placeWhen(
    b,
    'block.callout',
    { icon: 'info', eyebrow: '', heading: { $entry: 'field.urgentHeading' }, headingLevel: 'h2', text: { $entry: 'field.urgent' }, actionLabel: '' },
    // Closer on a phone, so the card's phone, button and area still come into the first screen under it.
    { name: 'If it is happening now', overrides: { root: { phone: { paddingBlock: tok('space.sm'), paddingInline: tok('space.sm') } } } },
    { when: { $entry: 'field.urgent' } }
  );
  const withCard = placeWhen(
    b,
    'layout.split',
    {},
    {
      name: 'Title and call card',
      slots: { primary: [intro, urgent], secondary: [card] },
      variant: { tone: 'muted', divider: 'none', side: 'start' },
      overrides: {
        root: { base: { paddingBlock: tok('space.xl') }, phone: { paddingBlock: tok('space.md') } },
        // The title stands level with the middle of the card on a desktop; on a phone the card follows closely.
        container: { base: { 'var:primaryShare': 7, align: 'center' }, phone: { rowGap: tok('space.sm') } },
        primary: { phone: { gap: tok('space.sm') } }
      }
    },
    { when: { $entry: 'field.card' } }
  );
  const plain = header(b, tok('color.surface-alt'));
  (b.nodes[plain] as { unless?: unknown }).unless = { $entry: 'field.card' };
  // With no card, the note still shows: under the plain title band, in the page's container.
  const plainUrgent = b.el('urgent', 'div', { name: 'If it is happening now (no card)', unless: { $entry: 'field.card' }, collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.lg') } } }, [
    placeWhen(
      b,
      'block.callout',
      { icon: 'info', eyebrow: '', heading: { $entry: 'field.urgentHeading' }, headingLevel: 'h2', text: { $entry: 'field.urgent' }, actionLabel: '' },
      { name: 'If it is happening now' },
      { when: { $entry: 'field.urgent' } }
    )
  ]);
  return [withCard, plain, plainUrgent];
}

/**
 * What the service covers and leaves out, the price note under the lists and the service's picture beside them. Shown
 * when either list has a line (two placements, so a scope of exclusions alone still shows); a service with neither
 * shows its price note and picture alone, bounded at the start edge above the account.
 */
function serviceScope(b: ContentBuilder): string[] {
  const props = {
    eyebrow: '',
    heading: 'What it covers',
    headingLevel: 'h2',
    lead: '',
    includedHeading: 'Included',
    included: { $entry: 'field.included' },
    excludedHeading: 'Not included',
    excluded: { $entry: 'field.excluded' },
    note: { $entry: 'field.note' },
    image: { $entry: 'featuredImage' }
  };
  const opts = { name: 'Scope', overrides: { root: { base: { paddingBlockEnd: '0px' } } } };
  const scoped = placeWhen(b, 'content.scope', props, opts, { when: { $entry: 'field.included' } });
  const excludedOnly = b.el('scope-excluded', 'div', { name: 'Scope (exclusions only)', unless: { $entry: 'field.included' }, collapseEmpty: true }, [
    placeWhen(b, 'content.scope', props, opts, { when: { $entry: 'field.excluded' } })
  ]);
  const picture = b.el('figure', 'div', { name: 'Picture', unless: { $entry: 'field.included' }, collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('frame', 'div', { name: 'Frame', unless: { $entry: 'field.excluded' }, collapseEmpty: true, styles: { base: wide({ gap: tok('space.md') }) } }, [
      // The price note still shows when both lists are empty.
      b.text('price-note', 'p', { $entry: 'field.note' }, { name: 'Price note', when: { $entry: 'field.note' }, styles: { textStyle: tok('text.body'), color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: '40rem', radius: tok('radius.sm'), aspectRatio: '4 / 3', objectFit: 'cover' } })
    ])
  ]);
  return [scoped, excludedOnly, picture];
}

/** How a job runs, from the collection's steps: numbered, in a row on a desktop, on a soft band. */
function serviceSteps(b: ContentBuilder): string {
  return placeWhen(
    b,
    'content.steps',
    { eyebrow: '', heading: { $entry: 'field.stepsHeading' }, headingLevel: 'h2', lead: '', steps: { $entry: 'field.steps' }, actionLabel: '' },
    { name: 'How a job runs', variant: { tone: 'muted' } },
    { when: { $entry: 'field.steps' } }
  );
}

/** The closing call: for a visitor who has read this far and is not sure the service is the one they need. */
function serviceCall(b: ContentBuilder): string {
  return b.place('cta.banner', {
    eyebrow: '',
    heading: { $entry: 'field.askHeading' },
    lead: { $entry: 'field.askText' },
    primaryLabel: { $entry: 'field.action' },
    primaryLink: pageLink('contact')
  });
}

/** The rest of the way: the collection's other services as ruled rows (the list leaves out the one it is on). */
function otherServices(b: ContentBuilder): string {
  return placeWhen(
    b,
    'blog.posts',
    { eyebrow: '', heading: { $entry: 'field.othersHeading' }, headingLevel: 'h2', lead: '', collection: '', count: 8, showExcerpt: true, showDate: false, showAuthor: false, showCategories: true, showReadMore: true, readMoreLabel: 'See what is covered' },
    { name: 'Other services', variant: { layout: 'text' }, overrides: { root: { base: { paddingBlockStart: '0px' } } } },
    { when: { $entry: 'entryNavLabel' } }
  );
}

export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service',
    description: 'A service as a service sheet: the title beside a call card (phone, how it is priced, where), what it includes and leaves out with its picture, the account in labelled sections, how a job runs, a closing call and the other services.',
    tags: ['service', 'trade', 'repair', 'installation', 'detail', 'scope', 'what is included'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      ...serviceOpening(b),
      ...serviceScope(b),
      b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'About the service', variant: { layout: 'record' }, overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl') } } } }),
      serviceSteps(b),
      serviceCall(b),
      otherServices(b)
    ])
  ]
);

/**
 * A finished job's opening, set like a job sheet: the job type, title and one line on the start side of a soft band,
 * and "The job" (where, what, how big, what the pictures show: the entry's own facts) on a white sheet beside it, so
 * the first screen says what was done and where. An entry with no facts opens with the title alone.
 */
function jobOpening(b: ContentBuilder): string[] {
  const intro = b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: false },
    { variant: { tone: 'muted' }, overrides: { root: { base: { paddingBlock: '0px' } } } }
  );
  // On a phone the rows sit closer, so the first picture shows in the first screen under the sheet.
  const sheet = b.place('block.facts', { heading: { $entry: 'field.sheetHeading' }, headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'The job', overrides: { row: { base: { gridTemplate: '8rem 1fr' }, phone: { paddingBlock: tok('space.xs'), gridTemplate: '1fr' } } } });
  const withSheet = placeWhen(
    b,
    'layout.split',
    {},
    {
      name: 'Title and the job',
      slots: { primary: [intro], secondary: [sheet] },
      variant: { tone: 'muted', divider: 'none', side: 'start' },
      overrides: {
        root: { base: { paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.lg') } },
        // On a phone the sheet follows the title closely, so the pictures come sooner.
        container: { base: { 'var:primaryShare': 7, alignItems: 'end' }, phone: { rowGap: tok('space.md') } }
      }
    },
    { when: { $entry: 'field.facts' } }
  );
  const plain = header(b, tok('color.surface-alt'));
  (b.nodes[plain] as { unless?: unknown }).unless = { $entry: 'field.facts' };
  return [withSheet, plain];
}

/**
 * The job's pictures straight under the opening: its own pictures with their captions (a before and an after share
 * the width as a pair), or, when it has none, its featured picture across the page.
 */
function jobPictures(b: ContentBuilder): string[] {
  const pictures = placeWhen(
    b,
    'media.gallery',
    { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } },
    // 4:3, a little deeper than the cards' 3:2, so the work itself fills the frame.
    { name: 'Pictures', overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: '0px' } }, image: { base: { aspectRatio: '4 / 3' } } } },
    { when: { $entry: 'field.pictures' } }
  );
  // One picture is sized to be looked at, not to fill the screen: 4:3, at most 52rem, at the start edge with the story.
  const featured = b.el('figure', 'div', { name: 'Picture', unless: { $entry: 'field.pictures' }, collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('frame', 'div', { name: 'Frame', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: '52rem', radius: tok('radius.sm'), aspectRatio: '4 / 3', objectFit: 'cover' } })
    ])
  ]);
  return [pictures, featured];
}

/**
 * The rest of the way: more of the same collection's jobs as pictured cards (the list leaves out the job it is on),
 * shown while the collection has another entry to go to.
 */
function moreJobs(b: ContentBuilder): string {
  return placeWhen(
    b,
    'blog.posts',
    { eyebrow: '', heading: { $entry: 'field.moreHeading' }, headingLevel: 'h2', lead: '', collection: '', count: 3, columns: '3', imageShape: '3/2', showExcerpt: false, showDate: false, showAuthor: false, showCategories: true, showReadMore: true, readMoreLabel: { $entry: 'field.cue' } },
    // The call above ends on its own room, so the list starts straight under it.
    { name: 'More jobs', variant: { layout: 'grid' }, overrides: { root: { base: { paddingBlockStart: '0px' } } } },
    { when: { $entry: 'entryNavLabel' } }
  );
}

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'A finished job as a job sheet: the title beside the facts of the job, its pictures (a before and an after as a pair), the account in labelled sections, a call to ask about a job like it, and more jobs.',
    tags: ['project', 'job', 'case study', 'portfolio', 'work', 'before and after'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('project', 'article', { name: 'Project' }, [
      ...jobOpening(b),
      ...jobPictures(b),
      b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Account of the work', variant: { layout: 'record' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } } } }),
      CALL(b),
      moreJobs(b)
    ])
  ]
);

/**
 * One finished job in a list: its picture cropped to 3:2, the job type under a hairline, the title, and one line of
 * what was done, all one link to the job's page.
 */
function workCard(b: ContentBuilder): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: { base: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover', radius: tok('radius.sm'), transition: 'opacity' }, 'base:groupHover': { opacity: 0.9 } }
  });
  const mark = b.el('mark', 'span', { name: 'Marker', styles: { base: { width: '0.6em', height: '0.6em', background: tok('color.accent'), customCss: 'flex: none' } } }, []);
  const kind = b.el('kind', 'p', { name: 'Job type', when: { $item: 'categories' }, styles: { base: { layout: 'row', align: 'center', gap: tok('space.xs'), textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }, [
    mark,
    b.text('kind-text', 'span', { $item: 'categories' }, { name: 'Job type' })
  ]);
  const title = b.text('title', 'h2', { $item: 'title' }, {
    name: 'Title',
    styles: { base: { textStyle: tok('text.h3') }, 'base:groupHover': { textDecorationLine: 'underline', customCss: 'text-decoration-thickness: 1.5px; text-underline-offset: 4px' } }
  });
  const line = b.text('line', 'p', { $item: 'excerpt' }, { name: 'What was done', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: '40em' } } });
  // The card is one link; this cue says so at rest, in the words and arrow of the theme's text links.
  const cue = b.text('cue', 'span', 'See the work →', {
    name: 'Cue',
    styles: { base: { textStyle: tok('text.small'), fontWeight: 600, color: tok('color.brand'), paddingBlockStart: tok('space.2xs'), marginBlockStart: 'auto' }, 'base:groupHover': { textDecorationLine: 'underline' } }
  });
  // The label fills the card, so the cues of a row of cards line up at its foot however the summaries wrap.
  const body = b.el('body', 'div', { name: 'Label', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex-grow: 1' } } }, [kind, title, line, cue]);
  const card = b.el(
    'entry',
    'article',
    {
      name: 'Job',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default'), customCss: 'height: 100%' } }
    },
    [picture, body]
  );
  return b.el('item', 'li', { name: 'Job in the list' }, [card]);
}

export const WORK_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'work',
    name: 'Jobs, pictured',
    description: 'The finished jobs as pictured cards two across, each with its job type, title and one line of what was done, then a call to ask about a job like them.',
    tags: ['projects', 'jobs', 'portfolio', 'work', 'index', 'archive'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const loop = b.repeat('entries', 'entries', [workCard(b)], { name: 'Jobs on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el(
      'list',
      'ul',
      {
        name: 'Jobs',
        styles: {
          base: { layout: 'grid', columns: 2, columnGap: tok('space.xl'), rowGap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'list-style: none; padding: 0' },
          phone: { columns: 1 }
        }
      },
      [loop]
    );
    return [
      b.el('section', 'section', { name: 'Jobs', styles: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.md'), paddingInline: tok('container.gutter') } } }, [list]),
      b.place('cta.banner', { eyebrow: 'Next step', heading: 'Want work like this done?', lead: 'Tell us what you need and where. We will come back to you with the next step.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact') })
    ];
  }
);

/**
 * A note's opening, set as every Purlin inner page opens: the breadcrumb back to the notes (and Home), the marked
 * category, the title and its summary on a soft band.
 */
function noteOpening(b: ContentBuilder): string {
  return b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { name: 'Title', variant: { tone: 'muted' } }
  );
}

/** The closing call on a note: advice read, the work offered. */
function noteCall(b: ContentBuilder): string {
  return b.place('cta.banner', {
    eyebrow: 'Next step',
    heading: 'Want us to take care of it?',
    lead: 'Tell us what needs doing and where. We will come back to you with the next step.',
    primaryLabel: 'Get in touch',
    primaryLink: pageLink('contact')
  }, { name: 'Ask about the work', variant: { tone: 'muted' } });
}

export const NOTE_LAYOUT = collectionLayout(
  {
    id: 'note',
    name: 'Note',
    description: 'A short written note: a breadcrumb back to the notes, the category, title and summary on a soft band, the date, picture and text in one reading column, a call to ask about the work, and the previous and next notes.',
    tags: ['note', 'news', 'blog', 'seasonal', 'article'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('note', 'article', { name: 'Note' }, [
      noteOpening(b),
      b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: wide({ gap: tok('space.lg') }) } }, [
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
          b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: tok('container.reading'), radius: tok('radius.sm'), aspectRatio: '3 / 2', objectFit: 'cover' } }),
          b.el('text', 'div', { name: 'Text', styles: { base: column() } }, [b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })])
        ])
      ]),
      noteCall(b),
      MORE(b)
    ])
  ]
);
