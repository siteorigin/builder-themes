/**
 * Vantage's collection layouts: what a collection's entries start with. News is an article under the page's own
 * opening; an offer (a service, a course, a hire item, a class) is an inner page with its facts and the way to ask.
 */
import type { CollectionLayout } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { neighbours } from './parts';

/** The reading column every entry's text sits in, on the page's ground under the opening. */
const column = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], children: string[]) =>
  b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', gap: tok('space.md') } } }, children)
  ]);

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'News or article',
    description: 'The page’s opening on mist with the trail back to the index, the title and the excerpt; the date and the text in one reading column; links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'guide', 'updates'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [
      b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.image('picture', { $entry: 'featuredImage' }, { name: 'Featured picture', when: { $entry: 'featuredImage' } }),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [intro, content, neighbours(b)])];
  }
);

export const OFFER_LAYOUT = collectionLayout(
  {
    id: 'offer',
    name: 'Service, course or item',
    description: 'An inner page for one thing you offer: the opening with its name and a sentence, its picture and description in a reading column, and the way back to the others.',
    tags: ['service', 'course', 'class', 'hire', 'product', 'offer'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true }, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [
      b.image('picture', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' } }),
      b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })
    ]);
    return [b.el('offer', 'article', { name: 'Offer' }, [intro, content, neighbours(b)])];
  }
);

export const VANTAGE_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, OFFER_LAYOUT];
