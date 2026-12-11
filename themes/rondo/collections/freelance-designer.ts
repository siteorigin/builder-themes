/**
 * The collection layouts of the Alex Rowan kit: the project page. It opens the way a case study should, with the
 * title set large across the page, the standfirst stepped in beneath it and a ruled row of project facts (client, role,
 * year, scope, collaborators), each of which vanishes when the entry leaves it empty. A wide picture follows, then the
 * narrative in a stepped reading column beside a mono label, two detail pictures, an enquiry panel and the links to
 * the previous and next project.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const FREELANCE_DESIGNER_CASE_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-case',
    name: 'Project case study',
    description:
      'A project page that opens with a large title, a stepped standfirst and a ruled row of facts (client, role, year, scope, collaborators); then a wide picture, the narrative beside a mono label, two detail pictures, an enquiry panel and previous and next links.',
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
          base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.background'), color: tok('color.text') }
        }
      },
      [
        b.el('opening-column', 'div', { name: 'Opening column', styles: { base: wide({ gap: tok('space.xl') }) } }, [
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Disciplines', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          // The title spans most of the page; the standfirst steps in beneath it from the sixth column.
          b.el('title-row', 'div', { name: 'Title', styles: { base: { layout: 'grid', columns: 12 }, phone: { columns: 1 } } }, [
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), columnSpan: '11' } })
          ]),
          b.el('standfirst-row', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 12 }, phone: { columns: 1 } } }, [
            b.text('excerpt', 'p', { $entry: 'excerpt' }, {
              name: 'Summary',
              when: { $entry: 'excerpt' },
              styles: { textStyle: tok('text.lead'), color: tok('color.muted'), columnStart: '6', columnSpan: '7' }
            })
          ]),
          b.el(
            'facts',
            'div',
            {
              name: 'Project facts',
              collapseEmpty: true,
              styles: {
                base: {
                  layout: 'grid',
                  gridTemplate: 'repeat(auto-fit, minmax(13rem, 1fr))',
                  gap: tok('space.lg'),
                  paddingBlockStart: tok('space.lg'),
                  borderBlockStart: tok('border.strong')
                }
              }
            },
            [fact('client', 'Client', 'field.client'), fact('role', 'Role', 'field.role'), fact('year', 'Year', 'field.year'), fact('scope', 'Scope', 'field.scope'), fact('collaborators', 'Collaborators', 'field.collaborators')]
          )
        ])
      ]
    );

    const picture = b.el('picture', 'div', { name: 'Cover', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter') } } }, [
      b.el('picture-column', 'div', { name: 'Cover column', collapseEmpty: true, styles: { base: wide() } }, [
        b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill' } })
      ])
    ]);

    // The narrative steps in: a mono label in the first columns, the text from the fifth.
    const story = b.el('story', 'div', { name: 'Narrative', when: { $entry: 'body' }, styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('story-grid', 'div', { name: 'Narrative grid', styles: { base: wide({ layout: 'grid', columns: 12, gap: tok('space.xl') }), phone: { columns: 1 } } }, [
        b.text('story-label', 'p', 'The project', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted'), columnStart: '1', columnSpan: '3' } }),
        b.el('story-column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading'), columnStart: '5', columnSpan: '8' } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
        ])
      ])
    ]);

    // Two detail pictures with mono captions, the second stepped down; each figure is gone with its picture.
    const figure = (id: string, field: string, span: string, start: string, offset: boolean) =>
      b.el(
        `${id}`,
        'figure',
        {
          name: id === 'detail-one' ? 'First detail' : 'Second detail',
          when: { $entry: `field.${field}` },
          styles: { base: { layout: 'stack', gap: tok('space.sm'), columnSpan: span, columnStart: start, ...(offset ? { marginBlockStart: tok('space.3xl') } : {}) } }
        },
        [
          b.image(`${id}-image`, { $entry: `field.${field}` }, { name: 'Picture', styles: { width: 'fill' } }),
          b.text(`${id}-caption`, 'figcaption', { $entry: `field.${field}Caption` }, { name: 'Caption', when: { $entry: `field.${field}Caption` }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } })
        ]
      );
    const details = b.el('details', 'div', { name: 'Details', collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('details-grid', 'div', { name: 'Details grid', collapseEmpty: true, styles: { base: wide({ layout: 'grid', columns: 12, gap: tok('space.xl') }), phone: { columns: 1 } } }, [
        figure('detail-one', 'detailOne', '7', '1', false),
        figure('detail-two', 'detailTwo', '5', '8', true)
      ])
    ]);

    const enquiry = b.place(
      'cta.banner',
      {
        eyebrow: 'Your project',
        heading: 'Making something of your own?',
        lead: 'Tell me what it is and who it is for. A few lines are enough to start.',
        primaryLabel: 'Discuss a project',
        primaryLink: pageLink('contact'),
        secondaryLabel: '',
        secondaryLink: { type: 'none', target: '' }
      },
      { variant: { layout: 'start' } }
    );

    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: wide({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong') }) } },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous project', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next project', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);

    return [b.el('case', 'article', { name: 'Project' }, [opening, picture, story, details, enquiry, nav])];
  }
);

export const FREELANCE_DESIGNER_COLLECTION_LAYOUTS: CollectionLayout[] = [FREELANCE_DESIGNER_CASE_LAYOUT];
