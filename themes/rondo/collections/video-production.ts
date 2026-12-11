/**
 * The collection layouts of the Frame Current kit.
 *
 * `video-production-project`: the page of one film. Every film has the same structure whether or not it can be played
 * here: a title set across the page, the facts of the job in a ruled column beside the synopsis on a solid violet
 * field, the poster at 16:9, the credits in a rail beside the write-up, the stills, an enquiry row, and the next film
 * as the closing link with the previous one after it.
 * The "Watch the film" action and the transcript link exist only when the entry's `watch` and `transcript` fields are
 * filled; with neither, the poster and the written case carry the page.
 *
 * Every element reads the entry through `{ $entry: field }` and vanishes when its field is empty.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { OPENING_RULE, ROW_LINK, TAP_TARGET, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowTitle } from './parts';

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
      'A film’s page: a big title, the facts of the job beside the synopsis on a violet field, the 16:9 poster with a watch action only when there is a link, the credits beside the write-up, the stills, an enquiry row and the next and previous film.',
    tags: ['project', 'film', 'video', 'case study', 'credits', 'poster', 'production'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    /**
     * One labelled fact of the job: gone when the entry leaves it empty. A `ruled` fact sits under a rule of its own, the
     * `first` under the facts' heavy opening rule, and an `inline` one beside another on a shared line.
     */
    const RULES = {
      ruled: { paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') },
      first: { paddingBlock: tok('space.sm') },
      inline: { minWidth: '0' }
    };
    const fact = (key: string, label: string, field: string, place: keyof typeof RULES = 'ruled') =>
      b.el(
        `fact-${key}`,
        'div',
        { name: label, when: present(field), styles: { base: { layout: 'stack', gap: tok('space.2xs'), ...RULES[place] } } },
        [
          b.text(`fact-${key}-label`, 'p', label, { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
          b.text(`fact-${key}-value`, 'p', { $entry: field }, { styles: { textStyle: tok('text.body') } })
        ]
      );

    // The opening: the title across the page, then the facts at the start and the synopsis stepped in on a violet field.
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: band({ paddingBlockEnd: tok('space.xl'), background: tok('color.background'), color: tok('color.text') }) } }, [
      b.el('opening-frame', 'div', { name: 'Opening grid', styles: { base: FRAME } }, [
        // The format kicker sits close over the title, which keeps to ten columns; the heavy rule comes after them, opening
        // the facts.
        b.el('title-rule', 'div', { name: 'Title', styles: step(1, 12, { layout: 'stack', gap: tok('space.sm') }) }, [
          b.text('kicker', 'p', { $entry: 'categories' }, { name: 'Format', when: present('categories'), styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), maxWidth: '83%', overflowWrap: 'break-word' }, phone: { maxWidth: 'none' } } })
        ]),
        b.el(
          'facts',
          'div',
          { name: 'Facts of the job', collapseEmpty: true, styles: step(1, 4, { layout: 'stack', gap: tok('space.xs'), ...OPENING_RULE }) },
          [
            fact('client', 'Client', 'field.client', 'first'),
            // Runtime and year are short: they share one ruled line, side by side.
            b.el(
              'fact-when',
              'div',
              { name: 'Runtime and year', collapseEmpty: true, styles: { base: { layout: 'grid', gridTemplate: '1fr 1fr', columnGap: tok('space.md'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') }, phone: { gridTemplate: '1fr 1fr' } } },
              [fact('runtime', 'Runtime', 'field.runtime', 'inline'), fact('year', 'Year', 'field.year', 'inline')]
            ),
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
            // The page's one solid field, oversize type on it, as tall as its own words: the label close over the synopsis,
            // so a long list of facts beside it never pulls the two apart.
            styles: step(6, 7, { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), background: tok('color.field'), color: tok('color.on-brand'), alignSelf: 'start' })
          },
          [
            b.text('logline-label', 'p', 'Synopsis', { styles: { textStyle: tok('text.eyebrow') } }),
            b.text('logline-text', 'p', { $entry: 'field.synopsis' }, { styles: { textStyle: tok('text.h3') } })
          ]
        )
      ])
    ]);

    // The poster at 16:9, with the watch action and the transcript link beneath it when the entry has them. Each part
    // shows on its own: an entry with no poster still offers its film and transcript.
    const poster = b.el('poster', 'section', { name: 'Poster', collapseEmpty: true, styles: { base: band({ paddingBlock: tok('space.lg') }) } }, [
      b.el('poster-frame', 'figure', { name: 'Poster frame', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('poster-image', { $entry: 'featuredImage' }, { name: 'Poster', when: present('featuredImage'), styles: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover' } }),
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
          { name: 'Credits', when: present('field.credits'), styles: step(1, 4, { layout: 'stack', gap: tok('space.sm'), ...OPENING_RULE, paddingBlockStart: tok('space.md'), alignSelf: 'start' }) },
          [
            b.text('credits-label', 'h2', 'Credits', { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
            b.rich('credits-list', { $entry: 'field.credits' }, { name: 'Credits list', styles: { textStyle: tok('text.small') } })
          ]
        ),
        b.el('story-text', 'div', { name: 'Text', when: present('body'), styles: step(6, 7, { layout: 'stack', gap: tok('space.lg'), maxWidth: tok('container.reading') }) }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text' })
        ])
      ])
    ]);

    // The stills: the entry's gallery, each still whole as it was framed, nothing at all for a film without any.
    const stills = b.place(
      'media.gallery',
      { eyebrow: 'Stills', heading: 'Frames from the film', images: { $entry: 'field.stills' } },
      { id: 'stills', name: 'Stills', variant: { tone: 'muted', shape: 'natural' } }
    );
    (b.nodes[stills] as { when?: unknown }).when = present('field.stills');

    const enquire = enquiryRow(b, 'Planning a film like this?', 'Send a production brief', pageLink('contact'));
    const more = entryNav(b, 'Next film', 'Previous film', { label: 'All projects', link: collectionLink('projects') });

    return [b.el('article', 'article', { name: 'Film' }, [opening, poster, story, stills, enquire, more])];
  }
);

/**
 * The projects index: a stepped lead, then the films two to a line under the ink rule, unboxed: each a square 16:9
 * still, its format in the marker face, the title, runtime and year, the excerpt and a cue, the whole tile one link
 * to the film. The films wrap two to a line and grow to fill it, so an odd last film takes the whole line rather than leaving
 * half of one empty; on a phone they run one to a line.
 */
export const VIDEO_PRODUCTION_PROJECTS_LAYOUT: CollectionLayout = collectionLayout(
  {
    id: 'video-production-projects',
    name: 'Projects index: films',
    description: 'The index of films: a stepped lead, then the films two to a line under an ink rule, each a 16:9 still with its format, title, runtime and year, excerpt and a cue; the whole tile is one link to the film. A lone or odd last film keeps the same size, so a filter that leaves one film never turns it into a feature.',
    tags: ['projects', 'index', 'film', 'video', 'production'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const fact = (field: string, label: string) =>
      b.el(`film-fact-${field}`, 'div', { name: label, when: { $item: `field.${field}` }, styles: { base: { layout: 'row', gap: tok('space.xs'), align: 'center' } } }, [
        b.text(`film-fact-${field}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`film-fact-${field}-value`, 'dd', { $item: `field.${field}` }, { name: label, styles: { textStyle: tok('text.small'), marginInline: '0' } })
      ]);
    const film = b.el(
      'film',
      'article',
      {
        name: 'Film',
        ...ROW_LINK,
        styles: {
          base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0', customCss: 'flex: 0 0 calc(50% - var(--so-space-xl) / 2)' },
          phone: { customCss: 'flex: 0 0 100%' }
        }
      },
      [
        b.el('film-still', 'div', { name: 'Still', when: { $item: 'cardImage' }, styles: { base: { paddingBlockEnd: tok('space.xs') } } }, [
          b.image('film-image', { $item: 'cardImage' }, { name: 'Still', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' } })
        ]),
        b.text('film-format', 'p', { $item: 'categories' }, { name: 'Format', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        // The film's name at the size every Rondo index sets its titles; a half-width tile takes two lines of it.
        rowTitle(b, 'film-title', 'h2', 'text.h2'),
        b.el('film-facts', 'dl', { name: 'Runtime and year', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.2xs') } } }, [fact('runtime', 'Runtime'), fact('year', 'Year')]),
        b.text('film-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
        rowCue(b, 'film-link', 'About the film')
      ]
    );
    return [
      archiveLead(b, 'Demonstration films: the brief, our role, the credits and the stills.', { filters: true }),
      archiveList(b, 'Films on this page', film, {
        base: { layout: 'row', wrap: true, align: 'start', columnGap: tok('space.xl'), rowGap: tok('space.2xl'), paddingBlockStart: tok('space.xl') },
        phone: { rowGap: tok('space.xl') }
      }),
      archiveClose(b, 'Planning a film?', 'Send a production brief', pageLink('contact'))
    ];
  }
);

export const VIDEO_PRODUCTION_COLLECTION_LAYOUTS: CollectionLayout[] = [VIDEO_PRODUCTION_PROJECT_LAYOUT, VIDEO_PRODUCTION_PROJECTS_LAYOUT];
