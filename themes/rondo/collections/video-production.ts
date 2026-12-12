/**
 * The collection layouts of the Frame Current kit.
 *
 * `video-production-project`: the page of one film. Every film has the same structure whether or not it can be played
 * here: a still from edge to edge, the title's ground climbing into it, the facts of the job in a ruled column beside
 * the synopsis on the solid field, the film in order as stills cut edge to edge, the credits in a rail beside the write-up,
 * an enquiry row, and the next film as the closing link with the previous one after it.
 * The "Watch the film" action and the transcript link exist only when the entry's `watch` and `transcript` fields are
 * filled; with neither, the still and the written case carry the page.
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

/**
 * The title's ground climbs a line into the still above it, running off the page's start edge: the opening Rondo's film
 * pages share with the kit's Home.
 */
const RISE = 'margin-block-start: calc(-1 * (var(--so-text-display-size) + var(--so-space-xl))); border-image: linear-gradient(var(--so-color-background) 0 0) fill 0 / 0 / 0 0 0 100vmax';

const present = (field: string) => ({ $entry: field });

export const VIDEO_PRODUCTION_PROJECT_LAYOUT: CollectionLayout = collectionLayout(
  {
    id: 'video-production-project',
    name: 'Project: film',
    description:
      'A film’s page: a still from edge to edge with the title climbing into it, the facts of the job beside the synopsis on a solid field, a watch action only when there is a link, the stills in order with their times, the credits beside the write-up, an enquiry row and the next and previous film.',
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
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: '0', paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), color: tok('color.text') } } }, [
      b.el('opening-frame', 'div', { name: 'Opening grid', styles: { base: FRAME } }, [
        // The format kicker sits close over the title, which keeps to ten columns; the heavy rule comes after them, opening
        // the facts.
        b.el('title-rule', 'div', { name: 'Title', styles: { ...step(1, 9, { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.lg'), paddingInlineEnd: tok('space.xl'), background: tok('color.background'), position: 'relative', customCss: RISE }) } }, [
          b.text('kicker', 'p', { $entry: 'categories' }, { name: 'Format', when: present('categories'), styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), overflowWrap: 'break-word' } } })
        ]),
        b.el(
          'facts',
          'div',
          { name: 'Facts of the job', collapseEmpty: true, styles: { ...step(1, 4, { layout: 'stack', gap: tok('space.xs'), ...OPENING_RULE }), tablet: { columnSpan: 'full' } } },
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
            // so a long list of facts beside it never pulls the two apart. On a tablet it takes the whole line, under them.
            styles: { ...step(6, 7, { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), background: tok('color.field'), color: tok('color.on-field'), alignSelf: 'start' }), tablet: { columnSpan: 'full' } }
          },
          [
            b.text('logline-label', 'p', 'Synopsis', { styles: { textStyle: tok('text.eyebrow') } }),
            b.text('logline-text', 'p', { $entry: 'field.synopsis' }, { styles: { textStyle: tok('text.h3') } })
          ]
        )
      ])
    ]);

    // The still first, edge to edge at a cinema's proportion.
    const poster = b.el('poster', 'div', { name: 'Poster', when: present('featuredImage') }, [
      b.image('poster-image', { $entry: 'featuredImage' }, { name: 'Poster', styles: { base: { width: 'fill', aspectRatio: '21/9', objectFit: 'cover' }, phone: { aspectRatio: '4/3' } } })
    ]);
    // The watch action and the transcript link, each there only when the entry has it.
    const watch = b.el('poster-actions', 'div', { name: 'Watch and transcript', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.lg') } } }, [
      b.el('poster-actions-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.lg'), rowGap: tok('space.sm'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.link('watch', { $entry: 'field.watch' }, 'Watch the film', 'primary', { name: 'Watch the film', when: present('field.watch'), icon: 'play' }),
        b.link('transcript', { $entry: 'field.transcript' }, 'Read the transcript', 'text', { name: 'Transcript', when: present('field.transcript'), styles: { customCss: TAP_TARGET } })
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

    // The film as it runs: its stills in order, each beside what is heard there and when, cut edge to edge. Nothing at
    // all for a film without any.
    const stills = b.place('media.sequence', { eyebrow: '', heading: '', frames: { $entry: 'field.stills' } }, { id: 'stills', name: 'The film in order', variant: { emphasis: 'text' } });
    (b.nodes[stills] as { when?: unknown }).when = present('field.stills');

    const enquire = enquiryRow(b, 'What is yours about?', 'Send a production brief', pageLink('contact'), 'line');
    const more = entryNav(b, 'Next film', 'Previous film', { label: 'All projects', link: collectionLink('projects') }, 'band');

    return [b.el('article', 'article', { name: 'Film' }, [poster, opening, watch, stills, story, enquire, more])];
  }
);

/**
 * The projects index: a stepped lead, then one film to a screen, each a still at a cinema's proportion across the page with
 * its format and title under the start of it and the excerpt, runtime and year under the end, the whole of it one link.
 */
export const VIDEO_PRODUCTION_PROJECTS_LAYOUT: CollectionLayout = collectionLayout(
  {
    id: 'video-production-projects',
    name: 'Projects index: films',
    description: 'The index of films: a stepped lead, then one film to a screen, each a wide still over its format, title, excerpt, runtime and year; the whole of it is one link to the film.',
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
          base: { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.sm'), minWidth: '0' },
          phone: { columns: 1 }
        }
      },
      [
        b.el('film-still', 'div', { name: 'Still', when: { $item: 'cardImage' }, styles: { base: { columnSpan: '12' }, phone: { columnSpan: '1' } } }, [
          b.image('film-image', { $item: 'cardImage' }, { name: 'Still', styles: { base: { width: 'fill', aspectRatio: '21 / 9', objectFit: 'cover' }, phone: { aspectRatio: '16 / 9' } } })
        ]),
        b.el('film-name', 'div', { name: 'Title', styles: { base: { columnStart: '1', columnSpan: '7', layout: 'stack', gap: tok('space.xs'), minWidth: '0', paddingBlockStart: tok('space.md') }, phone: { columnSpan: '1' } } }, [
          b.text('film-format', 'p', { $item: 'categories' }, { name: 'Format', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          rowTitle(b, 'film-title', 'h2', 'text.h1')
        ]),
        b.el('film-words', 'div', { name: 'Text', styles: { base: { columnStart: '8', columnSpan: '5', layout: 'stack', gap: tok('space.sm'), minWidth: '0', paddingBlockStart: tok('space.md') }, phone: { columnStart: '1', columnSpan: '1', paddingBlockStart: '0' } } }, [
          b.text('film-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
          b.el('film-facts', 'dl', { name: 'Runtime and year', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.2xs') } } }, [fact('runtime', 'Runtime'), fact('year', 'Year')]),
          rowCue(b, 'film-link', 'About the film')
        ])
      ]
    );
    return [
      archiveLead(b, 'Demonstration films: the brief, our role, the credits and the stills.', { filters: true, flush: true }),
      archiveList(b, 'Films on this page', film, {
        base: { layout: 'stack', gap: tok('space.3xl'), customCss: 'border: 0' },
        phone: { gap: tok('space.2xl') }
      }),
      archiveClose(b, 'Where would we be filming?', 'Send a production brief', pageLink('contact'), 'field')
    ];
  }
);

export const VIDEO_PRODUCTION_COLLECTION_LAYOUTS: CollectionLayout[] = [VIDEO_PRODUCTION_PROJECT_LAYOUT, VIDEO_PRODUCTION_PROJECTS_LAYOUT];
