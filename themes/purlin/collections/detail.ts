/**
 * Purlin's layouts for a collection's entries, for the pages a trade site is made of: a service, a finished job and a
 * short note. Each reads the entry it is shown for through `{ $entry: field }`, so a new collection starts with a clean
 * detail page that the author then edits like any page.
 *
 * Service and job pages begin the way a customer reads them: what it is, then where and when, then the picture.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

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

/** The closing call on a detail page: every Purlin kit's quote or booking page has the key `contact`. */
const CALL = (b: any) =>
  b.place('cta.banner', { eyebrow: 'Next step', heading: 'Ask about this job', lead: 'Tell us what you need and where. We will come back to you with the next step.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact') });

const header = (b: any, background: unknown) =>
  b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background, color: tok('color.text') } } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: wide({ gap: tok('space.md') }) } }, [
      b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '20ch' } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
    ])
  ]);

export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service',
    description: 'A service page: the category and title, a plain summary, the picture, and the details in one reading column.',
    tags: ['service', 'trade', 'repair', 'installation', 'detail'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      header(b, tok('color.surface-alt')),
      b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('columns', 'div', { name: 'Details and picture', styles: { base: wide({ layout: 'row', wrap: true, gap: tok('space.xl'), align: 'start' }) } }, [
          b.el('text', 'div', { name: 'Details', styles: { base: column({ customCss: 'flex: 1 1 22rem; min-width: 0' }) } }, [b.rich('body', { $entry: 'body' }, { name: 'Details', when: { $entry: 'body' } })]),
          b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { radius: tok('radius.lg'), aspectRatio: '4 / 3', customCss: 'flex: 1 1 18rem; min-width: 0; max-width: 28rem; object-fit: cover' } })
        ])
      ]),
      CALL(b),
      MORE(b)
    ])
  ]
);

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'A finished job: the title, what was asked and what was done, a wide picture, then the account of the work and the date.',
    tags: ['project', 'job', 'case study', 'portfolio', 'work', 'gallery'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('project', 'article', { name: 'Project' }, [
      header(b, tok('color.background')),
      b.el('figure', 'div', { name: 'Picture', styles: { base: { paddingInline: tok('container.gutter') } } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', radius: tok('radius.lg'), aspectRatio: '2 / 1' } })
      ]),
      b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('column', 'div', { name: 'Content column', styles: { base: wide({ gap: tok('space.lg') }) } }, [
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Completed', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
          b.el('text', 'div', { name: 'Account of the work', styles: { base: column() } }, [b.rich('body', { $entry: 'body' }, { name: 'Account of the work', when: { $entry: 'body' } })])
        ])
      ]),
      CALL(b),
      MORE(b)
    ])
  ]
);

export const NOTE_LAYOUT = collectionLayout(
  {
    id: 'note',
    name: 'Note',
    description: 'A short written note: the category, title, summary and date in a header, then the text in one reading column.',
    tags: ['note', 'news', 'blog', 'seasonal', 'article'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('note', 'article', { name: 'Note' }, [
      header(b, tok('color.background')),
      b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: wide({ gap: tok('space.lg') }) } }, [
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
          b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: tok('container.reading'), radius: tok('radius.lg'), aspectRatio: '3 / 2' } }),
          b.el('text', 'div', { name: 'Text', styles: { base: column() } }, [b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })])
        ])
      ]),
      MORE(b)
    ])
  ]
);
