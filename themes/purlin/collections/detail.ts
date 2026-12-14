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
  // Straight under the closing call, which ends on its own room: the rule and links, then the room before the footer.
  b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlockEnd: tok('space.md') } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: wide({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') }), phone: { gap: tok('space.xs') } } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { textStyle: tok('text.h4'), customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { textStyle: tok('text.h4'), customCss: TAP_TARGET } })
    ])
  ]);

/** The closing call on a job's page, in the kit's words: every Purlin kit's quote or booking page has the key `contact`. */
const CALL = (b: any) =>
  b.place('cta.banner', { eyebrow: 'Next step', heading: { $entry: 'field.askHeading' }, lead: { $entry: 'field.askText' }, primaryLabel: { $entry: 'field.askAction' }, primaryLink: pageLink('contact') });

/** Places a component with a condition on the entry it is shown for, which a placement's options do not carry. */
const placeWhen = (b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], cond: { when?: unknown; unless?: unknown }) => {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], cond);
  return id;
};

/**
 * A service's opening, set like the front of a service sheet: the type of job, the title and one line on the start
 * side of the sign's ground, and the call card beside it (the phone number first, then how the work is priced and where,
 * and the button to the request page), so the first screen says what the service is and how to ask for it. A service
 * with something to do at once (water running, a soft brake pedal) says it under the title. On a phone the card
 * follows. An entry whose collection gives it no card opens with the title alone.
 */
function serviceOpening(b: ContentBuilder): string[] {
  const intro = b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { variant: { tone: 'brand' }, overrides: { content: { base: { paddingBlock: '0px' } } } }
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
      variant: { tone: 'brand', divider: 'none', side: 'start' },
      overrides: {
        root: { base: { paddingBlock: tok('space.xl') }, phone: { paddingBlock: tok('space.md') } },
        // The title stands level with the middle of the card on a desktop; on a phone the card follows closely.
        container: { base: { 'var:primaryShare': 7, align: 'center' }, phone: { rowGap: tok('space.sm') } },
        primary: { phone: { gap: tok('space.sm') } }
      }
    },
    { when: { $entry: 'field.card' } }
  );
  // With no card the opening is the theme's page introduction, breadcrumb and all, on the sign's ground.
  const plain = placeWhen(
    b,
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { name: 'Title', variant: { tone: 'brand' } },
    { unless: { $entry: 'field.card' } }
  );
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
      // Across the container as a wide band, so it reads as the service's picture rather than a stray thumbnail.
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { width: 'fill', radius: tok('radius.sm'), aspectRatio: '21 / 9', objectFit: 'cover' }, phone: { aspectRatio: '4 / 3' } } })
    ])
  ]);
  return [scoped, excludedOnly, picture];
}

/**
 * A service whose name opens its scope: the title, the line, what is included and what is not in one section, so the
 * first screen answers "is this the job I need?". The call card and the rest of the sheet follow.
 */
function scopeOpening(b: ContentBuilder, layout: 'shutter' | 'union' | 'warmth'): string[] {
  const opening = b.place(
    'content.scope',
    {
      eyebrow: '',
      heading: { $entry: 'title' },
      headingLevel: 'h1',
      lead: { $entry: 'excerpt' },
      includedHeading: 'Included',
      included: { $entry: 'field.included' },
      excludedHeading: 'Not included',
      excluded: { $entry: 'field.excluded' },
      note: { $entry: 'field.note' },
      image: layout === 'union' ? { src: null, alt: '' } : { $entry: 'featuredImage' }
    },
    { name: 'Title and scope', variant: { layout, tone: layout === 'shutter' ? 'muted' : layout === 'warmth' ? 'sign' : 'default' }, overrides: layout === 'warmth' ? { container: { base: { 'var:scopeShare': 7 } } } : { root: layout === 'shutter' ? { base: { paddingBlockEnd: '0px' } } : { base: { paddingBlock: tok('space.xl') } } } }
  );
  // What to do first when the problem is happening now, straight under the door, or over the plumber's title, where it is seen before the list.
  const urgent = b.el('urgent', 'div', { name: 'If it is happening now', when: { $entry: 'field.urgent' }, collapseEmpty: true, styles: { base: { paddingBlockStart: layout === 'union' ? tok('space.md') : tok('space.lg') }, phone: { paddingBlockStart: tok('space.sm') } } }, [
    b.place('block.callout', { icon: 'info', eyebrow: '', heading: { $entry: 'field.urgentHeading' }, headingLevel: 'h2', text: { $entry: 'field.urgent' }, actionLabel: '' }, { overrides: { root: { base: { paddingBlock: tok('space.sm') } } } })
  ]);
  return layout === 'union' ? [urgent, opening] : [opening, urgent];
}

/** The phone number, where, how it is priced and when, as a card to stand beside the account. */
function callCard(b: ContentBuilder): string {
  return placeWhen(
    b,
    'contact.details',
    { eyebrow: '', heading: '', headingLevel: 'h2', lead: '', items: { $entry: 'field.card' }, actionLabel: { $entry: 'field.action' }, actionLink: pageLink('contact') },
    { name: 'Call card', variant: { tone: 'inverse', layout: 'desk' } },
    { when: { $entry: 'field.card' } }
  );
}

/** How a job runs, from the collection's steps: numbered, in a row on a desktop, on a soft band. */
function serviceSteps(b: ContentBuilder, variant: Record<string, string> = { tone: 'muted' }): string {
  return placeWhen(
    b,
    'content.steps',
    { eyebrow: '', heading: { $entry: 'field.stepsHeading' }, headingLevel: 'h2', lead: '', steps: { $entry: 'field.steps' }, actionLabel: '' },
    { name: 'How a job runs', variant },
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
    { name: 'Other services', variant: { layout: 'text' } },
    { when: { $entry: 'entryNavLabel' } }
  );
}

/** The account of the service in labelled sections. */
const serviceAccount = (b: ContentBuilder, cond: { when?: unknown; unless?: unknown }) =>
  placeWhen(b, 'content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'About the service', variant: { layout: 'record' }, overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl') } } } }, cond);

/** A service sheet for work booked in by the day: the name on a roller door, and the work under it. */
export const SERVICE_BOOKING_LAYOUT = collectionLayout(
  {
    id: 'service-booking',
    name: 'Service, booking first',
    description: 'A service for work that is booked in: its name lettered on a roller door with what is included and left out seen under it, then the account and how a booking runs beside a call card, a closing call and the other services.',
    tags: ['service', 'booking', 'garage', 'appointment', 'detail', 'scope'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      ...scopeOpening(b, 'shutter'),
      b.place('layout.split', {}, {
        name: 'Account and call card',
        variant: { tone: 'default', side: 'start' },
        overrides: { container: { base: { 'var:primaryShare': 7 } } },
        slots: { primary: [serviceAccount(b, { when: { $entry: 'body' } }), serviceSteps(b, { tone: 'default', layout: 'list' })], secondary: [callCard(b)] }
      }),
      serviceCall(b),
      otherServices(b)
    ])
  ]
);

/** A service sheet for a call-out and a quote: a pipe joint taken apart marks where the work stops. */
export const SERVICE_CALLOUT_LAYOUT = collectionLayout(
  {
    id: 'service-callout',
    name: 'Service, steps beside',
    description: 'A service for call-outs: its name over a pipe joint taken apart, what is included on one side and left out on the other, then the account and how a job runs beside its picture and a call card, a closing call and the other services.',
    tags: ['service', 'call-out', 'repair', 'trade', 'detail', 'scope'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      ...scopeOpening(b, 'union'),
      b.place('layout.split', {}, {
        name: 'Account and picture',
        variant: { tone: 'default', side: 'start' },
        overrides: { container: { base: { 'var:primaryShare': 7 } } },
        slots: {
          primary: [serviceAccount(b, { when: { $entry: 'body' } }), serviceSteps(b, { tone: 'default', layout: 'list' })],
          secondary: [b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover' } } }), callCard(b)]
        }
      }),
      serviceCall(b),
      otherServices(b)
    ])
  ]
);

/** A service sheet for equipment: its picture glows, and what is included stands on the cool side of the heat. */
export const SERVICE_SYSTEM_LAYOUT = collectionLayout(
  {
    id: 'service-system',
    name: 'Service, picture first',
    description: 'A service built round a piece of equipment: its name, what is included and what is left out beside its picture, with heat spreading from it, then the account and how the work runs beside a call card, a closing call and the other services.',
    tags: ['service', 'system', 'heating', 'installation', 'detail', 'scope'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      ...scopeOpening(b, 'warmth'),
      b.place('layout.split', {}, {
        name: 'Account and call card',
        variant: { tone: 'default', side: 'start' },
        overrides: { root: { base: { paddingBlockStart: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.xl') } }, container: { base: { 'var:primaryShare': 7 } } },
        slots: { primary: [serviceAccount(b, { when: { $entry: 'body' } }), serviceSteps(b, { tone: 'default', layout: 'list' })], secondary: [callCard(b)] }
      }),
      serviceCall(b),
      otherServices(b)
    ])
  ]
);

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
      serviceAccount(b, { when: { $entry: 'body' } }),
      serviceSteps(b),
      serviceCall(b),
      otherServices(b)
    ])
  ]
);

/**
 * A finished job's opening, set like a job sheet: the job type, title and one line on the start side of the sign's ground,
 * and "The job" (where, what, how big, what the pictures show: the entry's own facts) on a white sheet beside it, so
 * the first screen says what was done and where. An entry with no facts opens with the title alone.
 */
function jobOpening(b: ContentBuilder): string[] {
  const intro = b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { variant: { tone: 'brand' }, overrides: { content: { base: { paddingBlock: '0px' } } } }
  );
  // On a phone the rows sit closer, label and value still side by side, so the sheet stays short and the first
  // picture shows in the first screen under it.
  const sheet = b.place('block.facts', { heading: { $entry: 'field.sheetHeading' }, headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'The job', overrides: { row: { base: { gridTemplate: '8rem minmax(0, 1fr)' }, phone: { paddingBlock: tok('space.xs'), gridTemplate: '6rem minmax(0, 1fr)' } } } });
  const withSheet = placeWhen(
    b,
    'layout.split',
    {},
    {
      name: 'Title and the job',
      slots: { primary: [intro], secondary: [sheet] },
      variant: { tone: 'brand', divider: 'none', side: 'start' },
      overrides: {
        root: { base: { paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.lg') } },
        // On a phone the sheet follows the title closely, so the pictures come sooner.
        container: { base: { 'var:primaryShare': 7, align: 'center' }, phone: { rowGap: tok('space.md') } }
      }
    },
    { when: { $entry: 'field.facts' } }
  );
  // With no facts the opening is the theme's page introduction, breadcrumb and all, on the sign's ground.
  const plain = placeWhen(
    b,
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { name: 'Title', variant: { tone: 'brand' } },
    { unless: { $entry: 'field.facts' } }
  );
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
  // One picture across the container as a wide band (4:3 on a phone), where the gallery's pictures would have been.
  const featured = b.el('figure', 'div', { name: 'Picture', unless: { $entry: 'field.pictures' }, collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('frame', 'div', { name: 'Frame', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { width: 'fill', radius: tok('radius.sm'), aspectRatio: '16 / 9', objectFit: 'cover' }, phone: { aspectRatio: '4 / 3' } } })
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
    // On a phone a small picture beside each title, so the way on stays shorter than the job above it.
    { name: 'More jobs', variant: { layout: 'grid' }, overrides: { card: { phone: { layout: 'row', align: 'start', gap: tok('space.md') } }, cardImage: { phone: { width: '6rem', minWidth: '6rem', aspectRatio: '1 / 1' } } } },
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
      placeWhen(b, 'content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Account of the work', variant: { layout: 'record' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } } } }, { when: { $entry: 'body' } }),
      CALL(b),
      moreJobs(b)
    ])
  ]
);

/** A finished job that opens on its picture, edge to edge, with the title on a plate over it and the facts after. */
export const PROJECT_LIT_LAYOUT = collectionLayout(
  {
    id: 'project-lit',
    name: 'Project, picture first',
    description: 'A finished job that opens on its picture from edge to edge, the title on a plate over its corner, then the facts of the job, its other pictures, the account in labelled sections, a call to ask about a job like it, and more jobs.',
    tags: ['project', 'job', 'case study', 'portfolio', 'lighting', 'picture'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('project', 'article', { name: 'Project' }, [
      b.place('intro.page', { eyebrow: '', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, image: { $entry: 'featuredImage' }, showBreadcrumbs: true }, { name: 'Picture and title', variant: { tone: 'brand', layout: 'plate' }, overrides: { figure: { phone: { aspectRatio: '1 / 1' } } } }),
      placeWhen(b, 'block.facts', { heading: '', headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'The job', variant: { tone: 'muted' }, overrides: { row: { phone: { paddingBlock: tok('space.xs'), gridTemplate: '6rem minmax(0, 1fr)' } } } }, { when: { $entry: 'field.facts' } }),
      placeWhen(b, 'media.gallery', { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } }, { name: 'Pictures', overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: '0px' } }, image: { base: { aspectRatio: '4 / 3' } } } }, { when: { $entry: 'field.pictures' } }),
      placeWhen(b, 'content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Account of the work', variant: { layout: 'record' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } } } }, { when: { $entry: 'body' } }),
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
    styles: { base: { textStyle: tok('text.h3'), customCss: 'text-underline-offset: 4px' }, 'base:groupHover': { textDecorationLine: 'underline', textDecorationThickness: '1.5px' } }
  });
  const line = b.text('line', 'p', { $item: 'excerpt' }, { name: 'What was done', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: '40em' } } });
  // The card is one link; this cue says so at rest, in the words and arrow of the theme's text links. The hover underline
  // is the words' alone: the arrow is a span of its own beside them, which no underline of theirs reaches.
  const cue = b.el('cue', 'span', { name: 'Cue', styles: { base: { textStyle: tok('text.small'), fontWeight: 600, color: tok('color.brand'), paddingBlockStart: tok('space.2xs'), marginBlockStart: 'auto', customCss: 'white-space: nowrap' } } }, [
    b.text('cue-words', 'span', 'See the work', { name: 'Cue words', styles: { base: {}, 'base:groupHover': { textDecorationLine: 'underline' } } }),
    b.text('cue-arrow', 'span', '→', { name: 'Cue arrow', styles: { base: { marginInlineStart: tok('space.2xs') } } })
  ]);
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
      b.el('section', 'section', { name: 'Jobs', styles: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.md'), paddingInline: tok('container.gutter') } } }, [list]),
      b.place('cta.banner', { eyebrow: '', heading: 'Want work like this done?', lead: 'Tell us what you need and where. We will come back to you with the next step.', primaryLabel: 'Ask about work like this', primaryLink: pageLink('contact') })
    ];
  }
);

/**
 * A note's opening, set as every Purlin inner page opens: the breadcrumb back to the notes (and Home), the marked
 * category, the title and its summary on the sign's ground.
 */
function noteOpening(b: ContentBuilder): string {
  return b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true },
    { name: 'Title', variant: { tone: 'brand' } }
  );
}

/** The closing call on a note: advice read, the work offered. */
function noteCall(b: ContentBuilder): string {
  return b.place('cta.banner', {
    eyebrow: '',
    heading: 'Want us to take care of it?',
    lead: 'Tell us what needs doing and where. We will come back to you with the next step.',
    primaryLabel: 'Ask us about it',
    primaryLink: pageLink('contact')
  }, { name: 'Ask about the work', variant: { tone: 'muted' } });
}

export const NOTE_LAYOUT = collectionLayout(
  {
    id: 'note',
    name: 'Note',
    description: 'A short written note: a breadcrumb back to the notes, the category, title and summary on the sign’s color, the picture beside the date and the text, a call to ask about the work, and the previous and next notes.',
    tags: ['note', 'news', 'blog', 'seasonal', 'article'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('note', 'article', { name: 'Note' }, [
      noteOpening(b),
      b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('column', 'div', { name: 'Picture and text', styles: { base: wide({ layout: 'row', align: 'center', gap: tok('space.2xl') }), tablet: { layout: 'stack', align: 'stretch', gap: tok('space.lg') }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.lg') } } }, [
          // A note is a few lines, so its picture stands beside them on a desktop rather than over them as a job's does;
          // below that it comes first, across the column.
          b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { radius: tok('radius.sm'), aspectRatio: '3 / 2', objectFit: 'cover', customCss: 'flex: none; width: 54%' }, tablet: { customCss: 'flex: none; width: 100%' }, phone: { customCss: 'flex: none; width: 100%' } } }),
          // The date is the text's first line, set close above it, not a stray line between the picture and the text.
          b.el('text', 'div', { name: 'Text', styles: { base: column({ gap: tok('space.xs') }) } }, [
            b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
            b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
          ])
        ])
      ]),
      noteCall(b),
      MORE(b)
    ])
  ]
);

/**
 * Notes as ruled rows, newest first: the picture, then the season and date on one line over the title and summary, and
 * "Read the note" at the end edge, so a visitor reads down the titles. The whole row is one link.
 */
function noteRow(b: ContentBuilder): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: { base: { width: '16rem', customCss: 'flex: none', aspectRatio: '3 / 2', objectFit: 'cover', radius: tok('radius.sm') }, tablet: { width: '11rem' }, phone: { width: '5rem', aspectRatio: '1 / 1' } }
  });
  const meta = b.el('meta', 'p', { name: 'Category and date', styles: { base: { layout: 'row', wrap: true, align: 'center', gap: tok('space.sm'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
    b.text('kind', 'span', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
    b.text('date', 'span', { $item: 'publishedAt' }, { name: 'Date', when: { $item: 'publishedAt' } })
  ]);
  const title = b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-underline-offset: 4px' }, 'base:groupHover': { textDecorationLine: 'underline', textDecorationThickness: '1.5px' } } });
  const line = b.text('line', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: '34em' } } });
  // The hover underline is the words' alone: the arrow is a span of its own beside them, which no underline of theirs reaches.
  const cue = b.el('cue', 'span', { name: 'Cue', styles: { base: { textStyle: tok('text.small'), fontWeight: 600, color: tok('color.brand'), customCss: 'white-space: nowrap' } } }, [
    b.text('cue-words', 'span', 'Read the note', { name: 'Cue words', styles: { base: {}, 'base:groupHover': { textDecorationLine: 'underline' } } }),
    b.text('cue-arrow', 'span', '→', { name: 'Cue arrow', styles: { base: { marginInlineStart: tok('space.2xs') } } })
  ]);
  const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 0; min-width: 0' }, phone: { customCss: 'flex: none; min-width: 0' } } }, [meta, title, line]);
  // The words and the link to read on share what the picture leaves, or the whole row when a note has no picture.
  const copy = b.el('copy', 'div', { name: 'Words and link', styles: { base: { layout: 'row', align: 'center', gap: tok('space.xl'), customCss: 'flex: 1 1 0; min-width: 0' }, tablet: { gap: tok('space.lg') }, phone: { layout: 'stack', align: 'start', gap: tok('space.sm') } } }, [words, cue]);
  const row = b.el(
    'entry',
    'article',
    {
      name: 'Note',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: {
        base: { layout: 'row', align: 'center', gap: tok('space.xl'), paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default') },
        tablet: { gap: tok('space.lg') },
        phone: { align: 'start', gap: tok('space.md') }
      }
    },
    [picture, copy]
  );
  return b.el('item', 'li', { name: 'Note in the list' }, [row]);
}

export const NOTES_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'notes',
    name: 'Notes, in rows',
    description: 'Written notes as ruled rows: the picture, the category and date, the title and summary, and a link to read each, then a call to ask about the work.',
    tags: ['notes', 'news', 'blog', 'seasonal', 'index', 'archive'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const loop = b.repeat('entries', 'entries', [noteRow(b)], { name: 'Notes on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el('list', 'ol', { name: 'Notes', styles: { base: wide({ customCss: 'list-style: none; padding: 0' }) } }, [loop]);
    return [
      b.el('section', 'section', { name: 'Notes', styles: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [list]),
      noteCall(b)
    ];
  }
);

/** A planted bed at the foot of its box: the grass, and the soil the stakes go into. */
const BED = 'linear-gradient(to top, var(--so-color-inverse) 5rem, var(--so-color-brand) 5rem 5.6rem, transparent 5.6rem)';

/**
 * Notes on plant labels: each note is a label on a stake pushed into the bed, its picture at the top, the season and
 * date, the title and the line under it. The bed runs from edge to edge under every row of labels.
 */
function noteLabel(b: ContentBuilder): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: { base: { width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', radius: tok('radius.sm') } }
  });
  const meta = b.el('meta', 'p', { name: 'Category and date', styles: { base: { layout: 'row', wrap: true, align: 'center', gap: tok('space.sm'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
    b.text('kind', 'span', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { fontWeight: 600, color: tok('color.brand') } } }),
    b.text('date', 'span', { $item: 'publishedAt' }, { name: 'Date', when: { $item: 'publishedAt' } })
  ]);
  const title = b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), customCss: 'font-size: calc(var(--so-text-h3-size) * 1.25); line-height: 1.12; text-wrap: balance; text-underline-offset: 4px' }, 'base:groupHover': { textDecorationLine: 'underline', textDecorationThickness: '1.5px' } } });
  const line = b.text('line', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted') } } });
  const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingInline: tok('space.xs'), paddingBlockEnd: tok('space.sm') } } }, [meta, title, line]);
  const label = b.el(
    'entry',
    'article',
    {
      name: 'Label',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: { base: { layout: 'stack', gap: tok('space.sm'), padding: tok('space.sm'), background: tok('color.surface'), color: tok('color.text'), radius: tok('radius.lg'), customCss: 'flex: 1 1 auto' } }
    },
    [picture, words]
  );
  // The stake narrows from the label and comes to a point in the bed; the grass is the bed's top edge.
  const stake = b.el('stake', 'div', { name: 'Stake', styles: { base: { width: '4.5rem', height: '8rem', background: tok('color.surface'), customCss: 'flex: none; align-self: center; margin-block-start: -1px; clip-path: polygon(0 0, 100% 0, 88% 74%, 50% 100%, 12% 74%)' } } }, []);
  // The bed is the note's own ground: the first rows stand in theirs, the last in the section's, which runs to the edges.
  return b.el('item', 'li', { name: 'Note in the bed', styles: { base: { layout: 'stack', gap: '0px', paddingInline: tok('space.sm'), customCss: `min-width: 0; background-image: ${BED}` }, phone: { paddingInline: tok('container.gutter') } } }, [label, stake]);
}

export const NOTES_LABELS_LAYOUT = collectionLayout(
  {
    id: 'notes-labels',
    name: 'Notes, on plant labels',
    description: 'Written notes on plant labels standing in a bed: the picture, the category and date, the title and summary on each, then a call to ask about the work.',
    tags: ['notes', 'garden', 'blog', 'seasonal', 'index', 'archive'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const loop = b.repeat('entries', 'entries', [noteLabel(b)], { name: 'Notes on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el('list', 'ol', {
      name: 'Notes',
      styles: {
        base: { layout: 'grid', columns: 3, columnGap: '0px', rowGap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'list-style: none; padding: 0' },
        tablet: { columns: 2 },
        phone: { columns: 1 }
      }
    }, [loop]);
    return [
      b.el('section', 'section', { name: 'Notes', styles: { base: { background: tok('color.sign'), paddingBlockStart: tok('space.sm'), paddingInline: tok('container.gutter'), customCss: `background-image: ${BED}` }, phone: { paddingInline: '0px' } } }, [list]),
      noteCall(b)
    ];
  }
);
