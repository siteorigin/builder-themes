/**
 * Barrow's layouts for guides and stories, one for each way they are read. Each places the theme's Guide component
 * (components/content.guide) bound to the entry, and ends on a quiet line of who wrote it and when, then the entries
 * before and after it. Every element reads the entry through `{ $entry: field }`, and leaves with its field.
 */
import type { CollectionLayout } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link a fingertip tall, its words on the line's start, however short the title it carries. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** What follows the last line. It takes its colour from the ground it stands on. */
const foot = (b: ContentBuilder): string =>
  b.el('foot', 'div', { name: 'After the text', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
    b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small') } } }, [
      b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
      b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
      b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
    ]),
    b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small') } }),
    b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { layout: 'stack', align: 'start' } } }, [
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } })
    ])
  ]);

const guide = (id: string, layout: string, name: string, description: string, tags: string[]): CollectionLayout =>
  collectionLayout({ id, name, description, tags, target: 'entry', kind: 'editorial' }, (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      b.place(
        'content.guide',
        { heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, image: { $entry: 'featuredImage' }, body: { $entry: 'body' } },
        { name: 'Guide', variant: { layout }, slots: { foot: [foot(b)] } }
      )
    ])
  ]);

export const GUIDE_LAYOUTS: CollectionLayout[] = [
  guide('guide-plain', 'plain', 'Guide in plain language', 'The title and a line under it, then one open field of colour in which each term stands large beside its explanation, closed by the picture. For explaining words, parts or choices.', ['guide', 'explainer', 'glossary', 'advice']),
  guide('guide-label', 'label', 'Care label', 'A portrait at the outside edge beside a column of short notes. Headings draw a line above each instruction. For fabric care, fit and repairs.', ['guide', 'clothing', 'details', 'care', 'repair']),
  guide('guide-room', 'room', 'Guide with room', 'A large title, the picture running off the page at one side and the text well clear of it at the other, with measurements set as large as furniture. For advice about objects and space.', ['guide', 'advice', 'measurements', 'home']),
  guide('guide-counter', 'counter', 'Guide to follow', 'A dark page with the steps set large enough to read from across a counter and the amounts marked in colour. For recipes and instructions.', ['guide', 'recipe', 'instructions', 'steps']),
  guide('guide-landscape', 'landscape', 'Place', 'A picture the width of the page, the name very large under it, then the story in one reading column. For places, farms, makers and journeys.', ['story', 'place', 'producer', 'maker'])
];
