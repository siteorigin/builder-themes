/**
 * The collection layouts of the Alex Rowan kit: the project page. It opens the way a case study should, with the
 * title set large across the page, the standfirst stepped in beneath it and a ruled row of project facts (client, role,
 * year, scope, collaborators), each of which vanishes when the entry leaves it empty. A tall picture follows,
 * held at the page's start edge beside the narrative, two detail pictures with sentence captions, an enquiry
 * row and the next project as the closing link, the previous one after it.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowTitle } from './parts';

export const FREELANCE_DESIGNER_CASE_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-case',
    name: 'Project case study',
    description:
      'A project page that opens with a large title, a stepped standfirst and a ruled row of facts (client, role, year, scope, collaborators); then a tall picture held beside the narrative, two detail pictures, an enquiry row and the next and previous projects.',
    tags: ['project', 'case study', 'portfolio', 'work', 'designer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const wide = (extra: Record<string, unknown> = {}) => ({
      layout: 'stack',
      width: 'fill',
      maxWidth: tok('container.content'),
      marginInline: 'auto',
      ...extra
    });

    /** One labelled fact of the project: gone when its value is empty. A `whole` one takes the line on a phone. */
    const fact = (id: string, label: string, field: string, whole = false) =>
      b.el(`fact-${id}`, 'div', { name: label, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.xs') }, ...(whole ? { phone: { columnSpan: '2' } } : {}) } }, [
        b.text(`fact-${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`fact-${id}-value`, 'p', { $entry: field }, { name: label, styles: { textStyle: tok('text.body') } })
      ]);

    const opening = b.el(
      'opening',
      'header',
      {
        name: 'Opening',
        styles: {
          base: { paddingBlockStart: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.background'), color: tok('color.text') }
        }
      },
      [
        b.el('opening-column', 'div', { name: 'Opening column', styles: { base: wide({ gap: tok('space.xl') }) } }, [
          // The disciplines in the label face, as every Rondo index and entry sets an entry's categories.
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Disciplines', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          // The title spans most of the page; the standfirst steps in beneath it from the sixth column.
          b.el('title-row', 'div', { name: 'Title', styles: { base: { layout: 'grid', columns: 12 }, phone: { columns: 1 } } }, [
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), columnSpan: '11' } })
          ]),
          b.el('standfirst-row', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 12 }, phone: { columns: 1 } } }, [
            b.text('excerpt', 'p', { $entry: 'excerpt' }, {
              name: 'Summary',
              when: { $entry: 'excerpt' },
              styles: { textStyle: tok('text.lead'), color: tok('color.text'), columnStart: '6', columnSpan: '7' }
            })
          ]),
          b.el(
            'facts',
            'div',
            {
              name: 'Project facts',
              collapseEmpty: true,
              // One line of facts on a desktop, a column for each fact there is, sized by its words: a short fact (the
              // year, the role) keeps its own width and the long ones (client, scope, collaborators) share the rest,
              // so none is squeezed into a narrow column. On a tablet as many equal columns as fit; two to a line on a
              // phone, the collaborators, a sentence, across both.
              styles: {
                base: {
                  layout: 'grid',
                  gridTemplate: 'repeat(auto-fit, minmax(10rem, 1fr))',
                  gap: tok('space.lg'),
                  paddingBlockStart: tok('space.lg'),
                  ...OPENING_RULE
                },
                desktop: { columnGap: tok('space.xl'), customCss: 'grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: auto' },
                phone: { gridTemplate: 'repeat(2, minmax(0, 1fr))' }
              }
            },
            [fact('client', 'Client', 'field.client'), fact('role', 'Role', 'field.role'), fact('year', 'Year', 'field.year'), fact('scope', 'Scope', 'field.scope'), fact('collaborators', 'Collaborators', 'field.collaborators', true)]
          )
        ])
      ]
    );

    // The narrative reads beside the cover, a tall crop that stays in view down the page's start edge while the text
    // scrolls; with no cover the text keeps its place. On a phone the cover comes first.
    const story = b.el('story', 'div', { name: 'Narrative', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('story-grid', 'div', { name: 'Narrative grid', collapseEmpty: true, styles: { base: wide({ layout: 'grid', columns: 12, gap: tok('space.xl') }), phone: { columns: 1, rowGap: tok('space.xl') } } }, [
        b.el('picture', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { columnStart: '1', columnSpan: '6', position: 'sticky', top: 'calc(var(--so-header-offset, 4.5rem) + 1.5rem)', alignSelf: 'start', customCss: 'margin-inline-start: calc(-1 * var(--so-container-gutter))' }, phone: { columnSpan: '1', position: 'static', customCss: 'margin-inline-start: 0' } } }, [
          b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover picture', styles: { base: { width: 'fill', aspectRatio: '4 / 5', objectFit: 'cover', customCss: 'max-height: calc(100svh - 8rem)' }, phone: { aspectRatio: '4 / 3' } } })
        ]),
        b.el('story-column', 'div', { name: 'Reading column', when: { $entry: 'body' }, styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading'), columnStart: '7', columnSpan: '6' }, phone: { columnStart: '1', columnSpan: '1' } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text' })
        ])
      ])
    ]);

    // Two detail pictures with sentence captions, the second stepped down; each figure is gone with its picture.
    const figure = (id: string, field: string, span: string, start: string, offset: boolean) =>
      b.el(
        `${id}`,
        'figure',
        {
          name: id === 'detail-one' ? 'First detail' : 'Second detail',
          when: { $entry: `field.${field}` },
          // The step down is a desktop move; stacked on a phone, the grid's gap alone parts the two.
          styles: { base: { layout: 'stack', gap: tok('space.sm'), columnSpan: span, columnStart: start, ...(offset ? { marginBlockStart: tok('space.3xl') } : {}) }, ...(offset ? { phone: { customCss: 'margin-block-start: 0' } } : {}) }
        },
        [
          b.image(`${id}-image`, { $entry: `field.${field}` }, { name: 'Picture', styles: { width: 'fill' } }),
          b.text(`${id}-caption`, 'figcaption', { $entry: `field.${field}Caption` }, { name: 'Caption', when: { $entry: `field.${field}Caption` }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ]
      );
    const details = b.el('details', 'div', { name: 'Details', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.3xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('details-grid', 'div', { name: 'Details grid', collapseEmpty: true, styles: { base: wide({ layout: 'grid', columns: 12, gap: tok('space.xl') }), phone: { columns: 1 } } }, [
        figure('detail-one', 'detailOne', '7', '1', false),
        figure('detail-two', 'detailTwo', '5', '8', true)
      ])
    ]);

    const enquiry = enquiryRow(b, 'What are you putting into the world? Tell me about it.', 'Write to me', pageLink('contact'), 'letter');
    const nav = entryNav(b, 'Next project', 'Previous project', { label: 'All work', link: collectionLink('projects') }, 'pair');

    return [b.el('case', 'article', { name: 'Project' }, [opening, story, details, enquiry, nav])];
  }
);

/**
 * The selected-work index, led by type: each project's title at display size over its disciplines and excerpt, a small
 * square cover at the end of its row, the whole row one link to the project; on a phone the cover follows the words.
 */
export const FREELANCE_DESIGNER_WORK_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-work',
    name: 'Selected work index',
    description: 'The index of projects: a stepped lead, then a large print for each project: its cover standing on a solid field of colour, its title, disciplines and excerpt beside it; the whole row is one link to the project.',
    tags: ['work', 'index', 'portfolio', 'projects', 'designer'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0', paddingBlockStart: tok('space.md') } } }, [
      b.text('row-disciplines', 'p', { $item: 'categories' }, { name: 'Disciplines', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      rowTitle(b, 'row-title', 'h2', 'text.h1'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowCue(b, 'row-link', 'View the project')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Cover', when: { $item: 'cardImage' }, styles: { base: { width: '58%', flexShrink: 0, paddingBlockStart: tok('space.2xl'), paddingInlineStart: tok('space.2xl'), background: tok('color.field') }, tablet: { paddingBlockStart: tok('space.xl'), paddingInlineStart: tok('space.xl') }, phone: { width: 'fill', paddingBlockStart: tok('space.lg'), paddingInlineStart: tok('space.lg') } } }, [
      b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Project',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'stretch', gap: tok('space.xl'), paddingBlockEnd: tok('space.2xl') },
          tablet: { align: 'start' },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [words, picture]
    );
    return [
      archiveLead(b, 'Each project told the way it happened, for a fictional client.', { filters: true, flush: true }),
      archiveList(b, 'Projects on this page', row),
      archiveClose(b, 'Your book, tin or screen could be the fourth.', 'Write to me', pageLink('contact'), 'letter')
    ];
  }
);

export const FREELANCE_DESIGNER_COLLECTION_LAYOUTS: CollectionLayout[] = [FREELANCE_DESIGNER_CASE_LAYOUT, FREELANCE_DESIGNER_WORK_LAYOUT];
