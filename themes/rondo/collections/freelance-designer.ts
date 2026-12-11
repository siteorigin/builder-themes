/**
 * The collection layouts of the Alex Rowan kit: the project page. It opens the way a case study should, with the
 * title set large across the page, the standfirst stepped in beneath it and a ruled row of project facts (client, role,
 * year, scope, collaborators), each of which vanishes when the entry leaves it empty. A wide picture follows, then the
 * narrative in a stepped reading column beside a mono label, two detail pictures with sentence captions, an enquiry
 * row and the next project as the closing link, the previous one after it.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowFact, rowFacts, rowTitle } from './parts';

export const FREELANCE_DESIGNER_CASE_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-case',
    name: 'Project case study',
    description:
      'A project page that opens with a large title, a stepped standfirst and a ruled row of facts (client, role, year, scope, collaborators); then a wide picture, the narrative beside a mono label, two detail pictures, an enquiry row and the next and previous projects.',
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

    /** One labelled fact of the project: gone when its value is empty. */
    const fact = (id: string, label: string, field: string) =>
      b.el(`fact-${id}`, 'div', { name: label, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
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
          // The disciplines in the marker face, as every Rondo index and entry sets an entry's categories.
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
              // phone.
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
            [fact('client', 'Client', 'field.client'), fact('role', 'Role', 'field.role'), fact('year', 'Year', 'field.year'), fact('scope', 'Scope', 'field.scope'), fact('collaborators', 'Collaborators', 'field.collaborators')]
          )
        ])
      ]
    );

    // The gap above the cover belongs to the cover, so with no cover the narrative follows the facts at one step.
    const picture = b.el('picture', 'div', { name: 'Cover', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('picture-column', 'div', { name: 'Cover column', collapseEmpty: true, styles: { base: wide() } }, [
        b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
      ])
    ]);

    // The narrative steps in: a mono label in the first columns, the text from the fifth. The parts after the cover are
    // padded above only, so the solid enquiry panel at the end owns the gap before it.
    const story = b.el('story', 'div', { name: 'Narrative', when: { $entry: 'body' }, styles: { base: { paddingBlockStart: tok('space.3xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('story-grid', 'div', { name: 'Narrative grid', styles: { base: wide({ layout: 'grid', columns: 12, gap: tok('space.xl') }), phone: { columns: 1, rowGap: tok('space.sm') } } }, [
        b.text('story-label', 'p', 'The project', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted'), columnStart: '1', columnSpan: '3' } }),
        b.el('story-column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading'), columnStart: '5', columnSpan: '8' } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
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

    const enquiry = enquiryRow(b, 'Making something of your own?', 'Discuss a project', pageLink('contact'), true);
    const nav = entryNav(b, 'Next project', 'Previous project', { label: 'All work', link: collectionLink('projects') });

    return [b.el('case', 'article', { name: 'Project' }, [opening, picture, story, details, enquiry, nav])];
  }
);

/**
 * The selected-work index: a stepped lead, then a ruled project index. Each project is a row parted by a rule: its
 * cover at about five twelfths of the width beside the words (the disciplines, the title, the excerpt,
 * role, year and client as mono facts, and a cue), the whole row one link to the project; on a phone the cover sits above.
 */
export const FREELANCE_DESIGNER_WORK_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-work',
    name: 'Selected work index',
    description: 'The index of projects: a stepped lead, then a ruled project index, each row a square-cornered cover beside the disciplines, the title, the excerpt, role, year and client; the whole row is one link to the project.',
    tags: ['work', 'index', 'portfolio', 'projects', 'designer'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
      b.text('row-disciplines', 'p', { $item: 'categories' }, { name: 'Disciplines', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      // The title leads its row at the size every Rondo index uses; a title with a subtitle ("Common Ground: an app
      // for ...") takes two lines, which the cover's height beside it holds.
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowFacts(b, 'row-facts', [rowFact(b, 'row-fact-role', 'Role', 'field.role'), rowFact(b, 'row-fact-year', 'Year', 'field.year'), rowFact(b, 'row-fact-client', 'Client', 'field.client')]),
      rowCue(b, 'row-link', 'View the project')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Cover', when: { $item: 'cardImage' }, styles: { base: { width: '42%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
      b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Project',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [picture, words]
    );
    return [
      archiveLead(b, 'Each project told the way it happened, for a fictional client.', { filters: true }),
      archiveList(b, 'Projects on this page', row),
      archiveClose(b, 'Making something of your own?', 'Discuss a project', pageLink('contact'))
    ];
  }
);

export const FREELANCE_DESIGNER_COLLECTION_LAYOUTS: CollectionLayout[] = [FREELANCE_DESIGNER_CASE_LAYOUT, FREELANCE_DESIGNER_WORK_LAYOUT];
