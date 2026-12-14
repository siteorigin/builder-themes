/**
 * Vantage's collection layouts: what a collection's entries start with. News is an article under the page's own
 * opening; a service or hire item, and a course or class, are inner pages with their facts and the next step; the
 * directory lists a collection's entries as rows. The kits' service and course collections declare the fields these
 * read (kits/offers.ts).
 */
import type { CollectionLayout } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, neighbours, TAP_TARGET } from './parts';

/**
 * The reading column every entry's text sits in, on the page's ground under the opening: at the start of the content
 * width, so its first line stands under the title's, never centred away from it.
 */
const column = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], children: string[]) =>
  b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('measure', 'div', { name: 'Content width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), gap: tok('space.md') } } }, children)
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
const fact = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], id: string, term: string, field: string) =>
  b.el(id, 'div', { name: term, when: { $entry: field } as never, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 4fr) minmax(0, 8fr)', columnGap: tok('space.md'), paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') }, phone: { gridTemplate: 'minmax(0, 1fr)', rowGap: tok('space.2xs') } } }, [
    b.text(`${id}-term`, 'dt', term, { name: `${term} label`, styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'margin: 0; font-weight: 600' } }),
    b.text(`${id}-value`, 'dd', { $entry: field } as never, { name: term, styles: { textStyle: tok('text.body'), customCss: 'margin: 0; font-variant-numeric: tabular-nums' } })
  ]);

/** The entry's way on: its own next step (a quote, a date, a place), the one primary action on the page. */
const nextStep = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0]) =>
  b.link('next-step', { $entry: 'field.next' } as never, { $entry: 'field.nextLabel' } as never, 'primary', { name: 'Next step', when: { $entry: 'field.next' } as never, icon: 'arrow-right', iconPosition: 'end', styles: { customCss: 'align-self: flex-start; margin-block-start: var(--so-space-md)' } });

/**
 * A service, or an item for hire: the page a directory row leads to. Its name and, in the bold turn, its price; the
 * short note over the name; its picture brought close in the circle on the band's edge (or its fact in the disc, with
 * no picture); then its description and its next step. The trail leads back to the directory page it belongs to.
 * Reads the Vantage service fields: note, fact, price, next and nextLabel.
 */
export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service or hire item',
    description: 'An inner page for one thing you offer: its name with its price in bold under it, its picture close in a circle on the opening’s edge or its fact in a disc, its description, and the next step. The trail leads back to the directory.',
    tags: ['service', 'hire', 'equipment', 'product', 'offer', 'directory'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const intro = b.place('intro.page', { eyebrow: { $entry: 'field.note' }, heading: { $entry: 'title' }, turn: { $entry: 'field.price' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, detailFact: { $entry: 'field.fact' }, showBreadcrumbs: true } as never, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } }), nextStep(b)]);
    return [b.el('offer', 'article', { name: 'Service' }, [intro, content, neighbours(b)])];
  }
);

/**
 * A course or a class: its name with when it runs in the bold turn and its level in the disc (with no picture), then
 * the facts a person decides by (level, where, how long, the fee, who teaches it) as a short list, its description and
 * the way to ask for a place. Reads the Vantage course fields: level, when, place, duration, fee, tutor, next, nextLabel.
 */
export const COURSE_LAYOUT = collectionLayout(
  {
    id: 'course',
    name: 'Course or class',
    description: 'An inner page for one course: its level or ages over its name, with when it runs in bold under it and its picture in a disc on the opening’s edge, then its place, length, fee and tutor as a short list, its description and the way to ask for a place.',
    tags: ['course', 'class', 'lesson', 'workshop', 'school', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const intro = b.place('intro.page', { eyebrow: { $entry: 'field.level' }, heading: { $entry: 'title' }, turn: { $entry: 'field.when' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, showBreadcrumbs: true } as never, { variant: { tone: 'muted', layout: 'default' } });
    const facts = b.el('facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0px', borderBlockStart: tok('border.default'), customCss: 'margin: 0' } } }, [
      fact(b, 'place', 'Where', 'field.place'),
      fact(b, 'duration', 'How long', 'field.duration'),
      fact(b, 'fee', 'Fee', 'field.fee'),
      fact(b, 'tutor', 'Tutor', 'field.tutor')
    ]);
    const content = column(b, [facts, b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } }), nextStep(b)]);
    return [b.el('course', 'article', { name: 'Course' }, [intro, content, neighbours(b)])];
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

export const VANTAGE_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, SERVICE_LAYOUT, COURSE_LAYOUT, DIRECTORY_LAYOUT];
