/** The Alex Rowan portfolio, from the artwork a client can change to the finished pieces in use. */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { WIDTH, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow } from './parts';

export const FREELANCE_DESIGNER_CASE_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-case',
    name: 'Project case study',
    description:
      'Try the variations of a design in one frame, then see the finished work, read the story and look closely at two details. Project credits, an enquiry and the neighbouring projects close the page.',
    tags: ['project', 'case study', 'portfolio', 'work', 'designer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const opening = b.place(
      'media.variants',
      {
        heading: { $entry: 'title' },
        headingLevel: 'h1',
        items: { $entry: 'field.variants' },
        changes: { $entry: 'field.changes' },
        stays: { $entry: 'field.stays' }
      },
      { id: 'opening', name: 'Make another one' }
    );

    // The whole photograph shows how the flat artwork looks out in the world.
    const cover = b.image('cover', { $entry: 'featuredImage' }, {
      name: 'Finished work',
      when: { $entry: 'featuredImage' },
      styles: { width: 'fill' }
    });

    const story = b.el('story', 'div', {
      name: 'Narrative',
      collapseEmpty: true,
      styles: {
        base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 6fr)', columnGap: tok('space.3xl'), align: 'start' },
        tablet: { gridTemplate: 'minmax(0, 4fr) minmax(0, 7fr)', columnGap: tok('space.xl') },
        phone: { gridTemplate: '1fr', rowGap: tok('space.xl') }
      }
    }, [
      b.text('excerpt', 'p', { $entry: 'excerpt' }, {
        name: 'Summary',
        when: { $entry: 'excerpt' },
        styles: { base: { textStyle: tok('text.subhead'), maxWidth: '16em', customCss: 'text-wrap: balance' }, tablet: { textStyle: tok('text.h3') } }
      }),
      b.rich('body', { $entry: 'body' }, {
        name: 'Text',
        when: { $entry: 'body' },
        styles: { base: { maxWidth: tok('container.reading'), columnStart: '2' }, phone: { columnStart: '1' } }
      })
    ]);

    // The details take turns at the two page edges. Each keeps its own caption directly underneath.
    const detail = (id: string, field: string, name: string, edge: 'start' | 'end') =>
      b.el(id, 'figure', {
        name,
        when: { $entry: `field.${field}` },
        styles: {
          base: { layout: 'stack', gap: tok('space.sm'), width: '75%', alignSelf: edge },
          phone: { width: 'fill' }
        }
      }, [
        b.image(`${id}-image`, { $entry: `field.${field}` }, { name: 'Picture', styles: { width: 'fill' } }),
        b.text(`${id}-caption`, 'figcaption', { $entry: `field.${field}Caption` }, {
          name: 'Caption',
          when: { $entry: `field.${field}Caption` },
          styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: tok('container.reading') }
        })
      ]);

    const fact = (id: string, label: string, field: string) =>
      b.el(`fact-${id}`, 'div', {
        name: label,
        when: { $entry: field },
        styles: {
          base: { layout: 'stack', gap: tok('space.xs') },
          phone: { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 3fr)', gap: tok('space.sm') }
        }
      }, [
        b.text(`fact-${id}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`fact-${id}-value`, 'dd', { $entry: field }, { name: label, styles: { textStyle: tok('text.body'), marginInline: '0' } })
      ]);

    const credits = b.el('facts', 'dl', {
      name: 'Project credits',
      collapseEmpty: true,
      styles: {
        base: { layout: 'grid', columns: 3, gap: tok('space.xl') },
        tablet: { columns: 2 },
        phone: { columns: 1, gap: tok('space.md') }
      }
    }, [
      fact('client', 'Client', 'field.client'),
      fact('category', 'Disciplines', 'categories'),
      fact('year', 'Year', 'field.year'),
      fact('role', 'Role', 'field.role'),
      fact('scope', 'Scope', 'field.scope'),
      fact('collaborators', 'Collaborators', 'field.collaborators')
    ]);

    const work = b.el('work', 'div', {
      name: 'Project in use',
      collapseEmpty: true,
      styles: {
        base: {
          layout: 'stack',
          width: 'fill',
          maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))',
          marginInline: 'auto',
          paddingInline: tok('container.gutter'),
          paddingBlockStart: tok('space.3xl'),
          gap: tok('space.3xl')
        },
        phone: { paddingBlockStart: tok('space.xl'), gap: tok('space.2xl') }
      }
    }, [
      cover,
      story,
      detail('detail-one', 'detailOne', 'First detail', 'start'),
      detail('detail-two', 'detailTwo', 'Second detail', 'end'),
      credits
    ]);

    const enquiry = enquiryRow(b, 'What are you putting into the world? Tell me about it.', 'Write to me', pageLink('contact'), 'letter');
    const nav = entryNav(b, 'Next project', 'Previous project', { label: 'All work', link: collectionLink('projects') }, 'pair');

    return [b.el('case', 'article', { name: 'Project' }, [opening, work, enquiry, nav])];
  }
);

/**
 * The selected-work index: each project as its whole series, the artworks flat and touching from edge to edge, so what
 * changes between them is the first thing seen, then its title and that change in one line. The whole project is one link. A
 * project with no series shows its cover.
 */
export const FREELANCE_DESIGNER_WORK_LAYOUT = collectionLayout(
  {
    id: 'freelance-designer-work',
    name: 'Selected work index',
    description: 'The index of projects: a lead, then each project as its whole series, the artworks side by side from edge to edge over its title and what changes between them; the whole project is one link. A project with no series shows its cover.',
    tags: ['work', 'index', 'portfolio', 'projects', 'designer'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const artwork = (id: string, field: string, name: string) =>
      b.el(`row-${id}`, 'div', { name, when: { $item: `field.${field}` }, styles: { base: { minWidth: '0', customCss: 'flex: 1 1 0' } } }, [
        b.image(`row-${id}-image`, { $item: `field.${field}` }, { name, styles: { width: 'fill', aspectRatio: '2 / 3', objectFit: 'cover' } })
      ]);
    const row = b.el('row', 'article', { name: 'Project', ...ROW_LINK, styles: { base: { layout: 'stack', minWidth: '0' } } }, [
      b.el('row-series', 'div', { name: 'The series', when: { $item: 'field.seriesOne' }, styles: { base: { layout: 'row', gap: '0' } } }, [artwork('series-one', 'seriesOne', 'First artwork'), artwork('series-two', 'seriesTwo', 'Second artwork'), artwork('series-three', 'seriesThree', 'Third artwork')]),
      b.el('row-single', 'div', { name: 'Cover, without a series', unless: { $item: 'field.seriesOne' } }, [
        b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', when: { $item: 'cardImage' }, styles: { base: { width: 'fill', aspectRatio: '2 / 1', objectFit: 'cover' }, phone: { aspectRatio: '1 / 1' } } })
      ]),
      b.el('row-words', 'div', { name: 'Text', styles: { base: { paddingBlockStart: tok('space.lg'), paddingInline: tok('container.gutter') }, phone: { paddingBlockStart: tok('space.sm') } } }, [
        b.el('row-words-frame', 'div', { name: 'Text (content)', styles: { base: { ...WIDTH, layout: 'grid', gridTemplate: '1fr 1fr 1fr', columnGap: tok('space.xl'), rowGap: tok('space.2xs') }, phone: { gridTemplate: '1fr' } } }, [
          b.el('row-title-area', 'div', { name: 'Title', styles: { base: { columnSpan: '2', minWidth: '0' }, phone: { columnSpan: '1' } } }, [
            b.text('row-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h1'), minWidth: '0', overflowWrap: 'break-word', customCss: 'text-underline-offset: 0.12em; text-decoration-thickness: 0.04em' }, phone: { textStyle: tok('text.h2') }, 'base:groupHover': { textDecorationLine: 'underline' } } })
          ]),
          b.text('row-changes', 'p', { $item: 'field.changes' }, { name: 'What changes', when: { $item: 'field.changes' }, styles: { base: { textStyle: tok('text.lead'), color: tok('color.brand'), alignSelf: 'end' } } }),
          b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt, when nothing changes', when: { $item: 'excerpt' }, unless: { $item: 'field.changes' }, styles: { base: { alignSelf: 'end' } } })
        ])
      ])
    ]);
    return [
      archiveLead(b, 'Each one is a family: look for what changes, and what never does.', { filters: true, flush: true, note: 'Fictional commissions, drawn as examples.' }),
      archiveList(b, 'Projects on this page', row, { base: { layout: 'stack', gap: tok('space.3xl') }, phone: { gap: tok('space.2xl') } }, true),
      archiveClose(b, 'Your book, tin or screen could be the fourth.', 'Write to me', pageLink('contact'), 'letter')
    ];
  }
);

export const FREELANCE_DESIGNER_COLLECTION_LAYOUTS: CollectionLayout[] = [FREELANCE_DESIGNER_CASE_LAYOUT, FREELANCE_DESIGNER_WORK_LAYOUT];
