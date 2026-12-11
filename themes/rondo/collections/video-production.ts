/**
 * The collection layouts of the Frame Current kit.
 *
 * `video-production-project`: the page of one film. Every film has the same structure whether or not it can be played
 * here: a title set across the page, the facts of the job in a ruled column beside the synopsis on a solid violet
 * field, the poster at 16:9, the credits in a rail beside the write-up, the stills, and the next and previous film.
 * The "Watch the film" action and the transcript link exist only when the entry's `watch` and `transcript` fields are
 * filled; with neither, the poster and the written case carry the page.
 *
 * Every element reads the entry through `{ $entry: field }` and vanishes when its field is empty.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short the link text. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** Where a child of the page's 12-column grid starts and how far it reaches; on a phone every child takes the full width. */
const step = (start: number, span: number, extra: Record<string, unknown> = {}) => ({
  base: { columnStart: start, columnSpan: span, ...extra },
  phone: { columnSpan: 'full' }
});

/** One 12-column grid, as wide as the site's content. */
const FRAME = {
  layout: 'grid',
  gridTemplate: 'site',
  rowGap: tok('space.xl'),
  width: 'fill',
  maxWidth: tok('container.content'),
  marginInline: 'auto'
};

/** The paper band each part of the page sits in, padded to the site's gutter. */
const band = (extra: Record<string, unknown> = {}) => ({
  paddingBlock: tok('space.2xl'),
  paddingInline: tok('container.gutter'),
  ...extra
});

const present = (field: string) => ({ $entry: field });

export const VIDEO_PRODUCTION_PROJECT_LAYOUT: CollectionLayout = collectionLayout(
  {
    id: 'video-production-project',
    name: 'Project: film',
    description:
      'A film’s page: a big title, the facts of the job beside the synopsis on a violet field, the 16:9 poster with a watch action only when there is a link, the credits beside the write-up, the stills and the next and previous film.',
    tags: ['project', 'film', 'video', 'case study', 'credits', 'poster', 'production'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    /** One labelled fact of the job: gone when the entry leaves it empty. */
    const fact = (key: string, label: string, field: string) =>
      b.el(
        `fact-${key}`,
        'div',
        { name: label, when: present(field), styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') } } },
        [
          b.text(`fact-${key}-label`, 'p', label, { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
          b.text(`fact-${key}-value`, 'p', { $entry: field }, { styles: { textStyle: tok('text.body') } })
        ]
      );

    // The opening: the title across the page, then the facts at the start and the synopsis stepped in on a violet field.
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: band({ paddingBlockEnd: tok('space.xl'), background: tok('color.background'), color: tok('color.text') }) } }, [
      b.el('opening-frame', 'div', { name: 'Opening grid', styles: { base: FRAME } }, [
        b.text('kicker', 'p', { $entry: 'categories' }, { name: 'Format', when: present('categories'), styles: step(1, 12, { textStyle: tok('text.eyebrow'), color: tok('color.muted') }) }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: step(1, 10, { textStyle: tok('text.display'), borderBlockStart: tok('border.strong'), paddingBlockStart: tok('space.lg') }) }),
        b.el(
          'facts',
          'div',
          { name: 'Facts of the job', collapseEmpty: true, styles: step(1, 4, { layout: 'stack', gap: tok('space.xs'), borderBlockStart: tok('border.strong') }) },
          [
            fact('client', 'Client', 'field.client'),
            fact('year', 'Year', 'field.year'),
            fact('runtime', 'Runtime', 'field.runtime'),
            fact('role', 'Our role', 'field.studioRole'),
            fact('delivered', 'Delivered as', 'field.deliverables')
          ]
        ),
        b.el(
          'logline',
          'div',
          {
            name: 'Synopsis',
            when: present('field.synopsis'),
            styles: step(6, 7, { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), background: tok('color.brand'), color: tok('color.on-brand'), alignSelf: 'start' })
          },
          [
            b.text('logline-label', 'p', 'Synopsis', { styles: { textStyle: tok('text.eyebrow') } }),
            b.text('logline-text', 'p', { $entry: 'field.synopsis' }, { styles: { textStyle: tok('text.lead') } })
          ]
        )
      ])
    ]);

    // The poster at 16:9, with the watch action and the transcript link beneath it when the entry has them.
    const poster = b.el('poster', 'section', { name: 'Poster', when: present('featuredImage'), styles: { base: band({ paddingBlock: tok('space.lg') }) } }, [
      b.el('poster-frame', 'figure', { name: 'Poster frame', styles: { base: { layout: 'stack', gap: tok('space.md'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('poster-image', { $entry: 'featuredImage' }, { name: 'Poster', styles: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', radius: tok('radius.sm') } }),
        b.el(
          'poster-actions',
          'div',
          { name: 'Watch and transcript', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.lg'), rowGap: tok('space.sm') } } },
          [
            b.link('watch', { $entry: 'field.watch' }, 'Watch the film', 'primary', { name: 'Watch the film', when: present('field.watch'), icon: 'play' }),
            b.link('transcript', { $entry: 'field.transcript' }, 'Read the transcript', 'text', { name: 'Transcript', when: present('field.transcript'), styles: { customCss: TAP_TARGET } })
          ]
        )
      ])
    ]);

    // The write-up in a stepped reading column, the credits in a rail beside it.
    const story = b.el('story', 'section', { name: 'Write-up', styles: { base: band({ paddingBlock: tok('space.2xl') }) } }, [
      b.el('story-frame', 'div', { name: 'Write-up grid', styles: { base: FRAME } }, [
        b.el(
          'credits',
          'aside',
          { name: 'Credits', when: present('field.credits'), styles: step(1, 4, { layout: 'stack', gap: tok('space.sm'), borderBlockStart: tok('border.strong'), paddingBlockStart: tok('space.md'), alignSelf: 'start' }) },
          [
            b.text('credits-label', 'h2', 'Credits', { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
            b.rich('credits-list', { $entry: 'field.credits' }, { name: 'Credits list', styles: { textStyle: tok('text.small') } })
          ]
        ),
        b.el('story-text', 'div', { name: 'Text', when: present('body'), styles: step(6, 7, { layout: 'stack', gap: tok('space.lg'), maxWidth: tok('container.reading') }) }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text' }),
          b.rich('terms', { $entry: 'terms.categories.links' }, { name: 'Format links', when: present('terms.categories.links'), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ])
      ])
    ]);

    // The stills: the entry's gallery, nothing at all for a film without any.
    const stills = b.place(
      'media.gallery',
      { eyebrow: 'Stills', heading: 'Frames from the film', images: { $entry: 'field.stills' } },
      { id: 'stills', name: 'Stills', variant: { tone: 'muted' } }
    );
    (b.nodes[stills] as { when?: unknown }).when = present('field.stills');

    const more = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: band({ paddingBlock: tok('space.xl') }) } }, [
      b.el(
        'more-row',
        'div',
        {
          name: 'Links',
          collapseEmpty: true,
          styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } }
        },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous film', when: present('prevEntry'), styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next film', when: present('nextEntry'), styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);

    return [b.el('article', 'article', { name: 'Film' }, [opening, poster, story, stills, more])];
  }
);

export const VIDEO_PRODUCTION_COLLECTION_LAYOUTS: CollectionLayout[] = [VIDEO_PRODUCTION_PROJECT_LAYOUT];
