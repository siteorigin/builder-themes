/**
 * Vantage's collection layouts: what a collection's entries start with. News is an article under the page's own
 * opening; a service or hire item, and a course or class, are inner pages with their facts and the next step; the
 * directory lists a collection's entries as rows. The kits' service and course collections declare the fields these
 * read (kits/offers.ts).
 */
import type { CollectionLayout } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { connectList, TIMETABLE_ROW } from '../kits/offers';
import { archiveLoop, neighbours, TAP_TARGET } from './parts';

/**
 * The reading column every entry's text sits in, on the page's ground under the opening: at the start of the content
 * width, so its first line stands under the title's, never centred away from it.
 */
const column = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], children: string[]) =>
  b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('measure', 'div', { name: 'Content width', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('column', 'div', { name: 'Reading column', collapseEmpty: true, styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), gap: tok('space.md') } } }, children)
    ])
  ]);

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'News or article',
    description: 'The page’s opening on mist with the trail back to the index, the title and the excerpt, and the entry’s picture brought close in a circle on its edge; the date and the text in one reading column under the title; links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'guide', 'updates'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The picture is the opening's detail, on the band's edge, so the text starts on the first screen.
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, showBreadcrumbs: true }, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [
      b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [intro, content, neighbours(b)])];
  }
);

/** One fact of an entry's own, as a term and its value, shown only while the entry gives it. */
const fact = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], id: string, term: string, field: string, linked = false) =>
  b.el(id, 'div', { name: term, when: { $entry: field } as never, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 4fr) minmax(0, 8fr)', columnGap: tok('space.md'), paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') }, phone: { gridTemplate: 'minmax(0, 3fr) minmax(0, 7fr)', columnGap: tok('space.sm') } } }, [
    b.text(`${id}-term`, 'dt', term, { name: `${term} label`, styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'margin: 0; font-weight: 600' } }),
    linked ? b.el(`${id}-value`, 'dd', { name: term, styles: { customCss: 'margin: 0' } }, [
      b.rich(`${id}-links`, { $entry: `${field}.links` }, { name: 'Profile links' })
    ]) : b.text(`${id}-value`, 'dd', { $entry: field } as never, { name: term, styles: { textStyle: tok('text.body'), customCss: 'margin: 0; font-variant-numeric: tabular-nums' } })
  ]);

/**
 * The entry's way on (a quote, a date, a place) is the arrival's button, beside its description: the next step stands in
 * the first screen with the answer, rather than after the prose (app review A1-13).
 */
const nextStep = { carryTitle: { $entry: 'field.carry' }, actionLabel: { $entry: 'field.nextLabel' }, actionLink: { $entry: 'field.next' } };

/**
 * A service, or an item for hire: the page a directory row leads to. Its name and, in the bold turn, its price; the
 * short note over the name; its picture brought close in the circle on the band's edge (or its fact in the disc, with
 * no picture); its excerpt and its next step beside the name; then its description. The trail leads back to the directory page it belongs to.
 * Reads the Vantage service fields: note, fact, price, next and nextLabel.
 */
export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service or hire item',
    description: 'An inner page for one thing you offer: its name with its price in bold under it, its summary and the next step beside them, its picture close in a circle on the opening’s edge or its fact in a disc, then its description. The trail leads back to the directory.',
    tags: ['service', 'hire', 'equipment', 'product', 'offer', 'directory'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const intro = b.place('intro.page', { otherLabel: { $entry: 'field.otherLabel' }, otherLink: { $entry: 'field.otherLink' }, eyebrow: { $entry: 'field.note' }, heading: { $entry: 'title' }, turn: { $entry: 'field.price' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, detailFact: { $entry: 'field.fact' }, showBreadcrumbs: true, showRule: false, ...nextStep } as never, { variant: { tone: 'muted', layout: 'split' } });
    const content = column(b, [b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })]);
    return [b.el('offer', 'article', { name: 'Service' }, [intro, content, neighbours(b)])];
  }
);

/**
 * A complete view of a piece alongside the materials, process and optional prices. Keep the owner’s original
 * proportions. At phone width put the decision before the photograph, even for a very tall print.
 */
export const WORK_LAYOUT = collectionLayout(
  {
    id: 'work', name: 'Work and materials', target: 'entry', kind: 'structured',
    description: 'A complete picture beside the story of the work, with optional prices for different quantities and a way to commission a piece.',
    tags: ['portfolio', 'work', 'commission', 'service', 'prices']
  },
  (b) => {
    const intro = b.place('intro.page', {
      eyebrow: { $entry: 'field.note' }, heading: { $entry: 'title' }, headingLevel: 'h1', turn: '',
      lead: { $entry: 'excerpt' }, showBreadcrumbs: true, detailFact: { $entry: 'field.fact' }, ...nextStep
    } as never, { variant: { tone: 'muted', layout: 'split' } });
    const prices = ['price', 'secondPrice', 'thirdPrice'].map((key, index) =>
      b.text('price-' + index, 'p', { $entry: 'field.' + key } as never, {
        name: 'Price ' + (index + 1), when: { $entry: 'field.' + key } as never,
        styles: { base: { textStyle: tok('text.h3'), paddingBlock: tok('space.md'), borderBlockEnd: tok('border.default'), customCss: 'margin: 0; font-variant-numeric: tabular-nums' } }
      })
    );
    const copy = b.el('copy', 'div', { name: 'Terms', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), maxWidth: tok('container.reading'), customCss: 'min-width: 0' } } }, [
      b.el('prices', 'div', { name: 'Prices', collapseEmpty: true }, prices),
      b.text('basis', 'p', { $entry: 'field.basis' }, { name: 'Price basis', when: { $entry: 'field.basis' }, styles: { textStyle: tok('text.small'), customCss: 'margin: 0' } })
    ]);
    const picture = b.image('work-picture', { $entry: 'featuredImage' }, {
      name: 'Complete work', when: { $entry: 'featuredImage' },
      styles: { base: { width: 'fill', objectFit: 'contain', customCss: 'height: auto; max-height: 80svh; grid-column: 2; grid-row: 1 / span 2' } }
    });
    const work = b.el('work', 'div', { name: 'Work and materials', collapseEmpty: true, styles: {
      base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }
    } }, [b.el('measure', 'div', { name: 'Work width', collapseEmpty: true, styles: {
      base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.xl'), rowGap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', align: 'start' },
      tablet: { layout: 'stack', gap: tok('space.lg') }, phone: { layout: 'stack' }
    } }, [
      copy, picture,
      b.rich('body', { $entry: 'body' }, { name: 'Process', when: { $entry: 'body' }, styles: { base: { maxWidth: tok('container.reading') } } })
    ])]);
    // Read the same action again after the proof and the complete picture.
    const ask = b.el('enquire', 'div', { name: 'Enquiry after the work', when: { $entry: 'field.next' } }, [
      b.place('intro.page', {
        heading: { $entry: 'title' }, headingLevel: 'h2', titleSize: 'compact', ...nextStep
      }, { variant: { tone: 'muted', layout: 'split' } })
    ]);
    return [b.el('piece', 'article', { name: 'Work' }, [intro, work, ask, neighbours(b)])];
  }
);

/** A dated course. The tutor is a reference and the optional practice sheet comes from the course itself. */
export const COURSE_LAYOUT = collectionLayout(
  {
    id: 'course',
    name: 'Course or class',
    description: 'An inner page for one course: its prerequisites over its name, its summary and the way to ask for a place beside them, and its picture in a disc on the opening’s edge; then its place, length, fee and linked tutor, its description and a take-home sheet.',
    tags: ['course', 'class', 'lesson', 'workshop', 'school', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const intro = b.place('intro.page', { session: { $entry: 'field.when' }, eyebrow: { $entry: 'field.level' }, heading: { $entry: 'title' }, turn: '', headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, showBreadcrumbs: true, showRule: false, ...nextStep } as never, { variant: { tone: 'muted', layout: 'split' } });
    const facts = b.el('facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0px', borderBlockStart: tok('border.default'), customCss: 'margin: 0' } } }, [
      fact(b, 'date', 'When', 'field.when'),
      fact(b, 'fee', 'Fee', 'field.fee'),
      fact(b, 'place', 'Where', 'field.place'),
      fact(b, 'duration', 'How long', 'field.duration'),
      fact(b, 'tutor', 'Tutor and courses', 'field.tutor', true)
    ]);
    const sheet = b.place('block.download', {
      heading: '', files: [], showSheet: false, sheetTitle: { $entry: 'title' }, sheet: { $entry: 'field.sheet' }
    });
    // Continue the arrival’s split. A narrow screen puts the sheet after the session details.
    const details = b.el('details', 'div', {
      name: 'Session details', collapseEmpty: true,
      styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.reading') } }
    }, [facts, b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })]);
    const content = b.el('content', 'div', {
      name: 'Course information', collapseEmpty: true,
      styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } }
    }, [
      b.el('measure', 'div', {
        name: 'Session and practice', collapseEmpty: true,
        styles: {
          base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', gap: tok('grid.gutter'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', align: 'start' },
          tablet: { gridTemplate: 'minmax(0, 1fr)' }
        }
      }, [details, b.el('practice', 'div', {
        name: 'Practice sheet', when: { $entry: 'field.sheet' },
        styles: { base: { layout: 'stack', gap: tok('space.md'), borderBlockStart: tok('border.default'), paddingBlock: tok('space.lg') } }
      }, [
        b.text('sheet-title', 'h2', 'Take-home sheet', { name: 'Heading', styles: { textStyle: tok('text.h3'), customCss: 'margin: 0' } }),
        b.text('instructions', 'p', { $entry: 'field.sheet' }, { name: 'Practice', styles: { textStyle: tok('text.body'), customCss: 'margin: 0; white-space: pre-line' } }),
        sheet
      ])])
    ]);
    return [b.el('course', 'article', { name: 'Course' }, [intro, content, neighbours(b)])];
  }
);

// Tutors are made first so a course can choose one. Read the later collection by its project ID.
export const TUTOR_LAYOUT = collectionLayout(
  {
    id: 'tutor', name: 'Tutor and courses', target: 'entry', kind: 'structured',
    description: 'A tutor’s introduction and the dated courses that name them as tutor.',
    tags: ['tutor', 'courses', 'profile', 'teaching']
  },
  (b) => {
    const intro = b.place('intro.page', {
      eyebrow: 'Tutor', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' },
      detail: { $entry: 'featuredImage' }, showBreadcrumbs: true,
      actionLabel: 'All courses', actionLink: { type: 'page', target: '@page:courses' }
    }, { variant: { tone: 'muted', layout: 'split' } });
    const profile = column(b, [b.rich('body', { $entry: 'body' }, { name: 'About the tutor', when: { $entry: 'body' } })]);
    const courses = connectList(b, b.place('features.grid', {
      eyebrow: '', heading: 'Courses with this tutor', lead: '', items: [], visual: 'pictures', relatedSlug: { $entry: 'slug' }
    }), 'courses', { ...TIMETABLE_ROW, related: 'field.tutor.links' }, { sortBy: 'field.when', empty: 'No dates are listed yet.' });
    return [intro, profile, courses, neighbours(b)];
  }
);

/**
 * The directory index, the old circle blog made a list: each entry a row with its date on a continuous column of mist,
 * its picture in a small circle on the column's edge, half on the mist and half on white, and its title and excerpt
 * beside it; the title is the link. On a phone the date is a strip of mist over the row and the circle starts the
 * row. With no picture the circle is left out and the words close up to the column. Custom CSS here names only site
 * tokens, as Studio requires.
 */
export const DIRECTORY_LAYOUT = collectionLayout(
  {
    id: 'directory',
    name: 'Directory',
    description: 'Each entry a row: its date on a column of mist, its picture in a small circle on the column’s edge, its title and excerpt beside it. For guides and news read by title.',
    tags: ['archive', 'index', 'list', 'directory', 'guides', 'news', 'blog'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const row = b.el('entry', 'article', {
      name: 'Entry',
      styles: {
        base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 9fr)', columnGap: '0px', borderBlockEnd: tok('border.default'), customCss: 'align-items: stretch' },
        phone: { gridTemplate: 'minmax(0, 1fr)' }
      }
    }, [
      b.el('date-column', 'div', { name: 'Date column', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, phone: { paddingBlock: tok('space.xs'), paddingInline: tok('space.md') } } }, [
        b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), customCss: 'margin: 0; font-weight: 600; font-variant-numeric: tabular-nums' } })
      ]),
      b.el('words', 'div', {
        name: 'Copy',
        styles: {
          base: { layout: 'row', gap: tok('space.lg'), align: 'center', paddingBlock: tok('space.lg'), customCss: 'min-width: 0' },
          phone: { gap: tok('space.md'), align: 'start', paddingBlock: tok('space.md') }
        }
      }, [
        b.image('picture', { $item: 'featuredImage' }, {
          name: 'Picture',
          when: { $item: 'featuredImage' },
          styles: {
            base: { aspectRatio: '1/1', objectFit: 'cover', customCss: 'flex: none; width: var(--so-space-detail-sm); height: auto; border-radius: 50%; margin-inline-start: calc(var(--so-space-detail-sm) / -2); box-shadow: 0 0 0 6px var(--so-color-background)' },
            phone: { customCss: 'width: calc(var(--so-space-detail-sm) * 0.8); margin-inline-start: 0; box-shadow: none' }
          }
        }),
        b.el('text', 'div', { name: 'Title and excerpt', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'min-width: 0; flex: 1; padding-inline-start: var(--so-space-md)' }, phone: { customCss: 'padding-inline-start: 0' } } }, [
          b.el('title', 'div', { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'margin: 0; text-wrap: balance' } }, [
            b.link('title-link', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title link', styles: { customCss: TAP_TARGET } })
          ]),
          b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted'), customCss: 'margin: 0; max-width: 36em' } })
        ])
      ])
    ]);
    return [
      // With nothing published the column and its rule go too, rather than a lone rule under the heading.
      b.el('entries', 'section', { name: 'Entries', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
        b.el('entries-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', borderBlockStart: tok('border.default') } } }, [
          archiveLoop(b, 'loop', 'Entries on this page', [row])
        ])
      ])
    ];
  }
);

export const VANTAGE_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, SERVICE_LAYOUT, WORK_LAYOUT, COURSE_LAYOUT, TUTOR_LAYOUT, DIRECTORY_LAYOUT];
