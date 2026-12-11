/**
 * The Engineering kit's collection layouts (themes/bramwell/kits/engineering.ts): an entry layout and an archive layout
 * for each of its three structured collections.
 *
 * - Capabilities: a header band, an "At a glance" ruled panel of the owner's facts (processes, materials, what it suits,
 *   an optional accreditation) in the start rail, the text in the wide column, then a quotation banner.
 * - Projects: the same frame; the panel holds the sector, the capabilities used and the scope, and the text carries the
 *   context, challenge, decisions and what changed.
 * - Resources: a record, not an article. The panel holds the format; the specification summary is its lead; a download
 *   button shows only while the record has a file reference, and says so plainly (and offers the quotation request)
 *   while it has not.
 *
 * Every element reads the entry through `{ $entry: field }` and shows only when its field has a value, so a record
 * without a fact leaves no empty row. Archive layouts repeat over the page's entries (`{ $archive: true }`) as ruled
 * rows hung from one hairline, never cards.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
/** The theme's gold square before a hand-built eyebrow, drawn as a background so it needs no extra element. */
import { EYEBROW_MARK } from './law-firm';
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

type Styles = Record<string, unknown>;

/** The page's content column, centred, as wide as the theme's content width. */
const column = (extra: Styles = {}): Styles => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

const field = (name: string) => ({ $entry: `field.${name}` });
const rowField = (name: string) => ({ $item: name.includes('.') || ['title', 'excerpt', 'entryLink', 'featuredImage'].includes(name) ? name : `field.${name}` });

/** The header band: the way back to the index, a small label, the entry's title, and its excerpt as the lead. */
function band(b: ContentBuilder, label: string, back: { label: string; collection: string }): string {
  return b.el(
    'header',
    'header',
    { name: 'Header band', styles: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text'), borderBlockEnd: tok('border.default') } },
    [
      b.el('header-column', 'div', { name: 'Header column', styles: column({ gap: tok('space.md') }) }, [
        b.link('back', collectionLink(back.collection), back.label, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: TAP_TARGET } }),
        b.text('label', 'p', label, { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: tok('container.reading') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
      ])
    ]
  );
}

/** One row of a ruled panel: the label beside its value, a hairline above, gone when the entry has no value. */
function fact(b: ContentBuilder, id: string, label: string, name: string): string {
  return b.el(`${id}-row`, 'div', { name: label, when: field(name), styles: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') } }, [
    b.text(`${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
    b.text(`${id}-value`, 'dd', field(name), { styles: { textStyle: tok('text.body'), customCss: 'margin: 0' } })
  ]);
}

/** A compact ruled panel: a heading, then label and value rows. */
function panel(b: ContentBuilder, id: string, heading: string, rows: string[]): string {
  return b.el(
    id,
    'aside',
    { name: heading, collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md') } },
    [
      b.text(`${id}-heading`, 'h2', heading, { styles: { textStyle: tok('text.h4') } }),
      b.el(`${id}-list`, 'dl', { name: 'Facts', collapseEmpty: true, styles: { layout: 'stack', customCss: 'margin: 0' } }, rows)
    ]
  );
}

/** The body in a two-part frame: the start rail (the panel and anything beside it) and the wide column. */
function frame(b: ContentBuilder, start: string[], end: string[]): string {
  return b.el('content', 'div', { name: 'Content', styles: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } }, [
    b.el('grid', 'div', { name: 'Rail and text', styles: column({ layout: 'grid', gridTemplate: '1fr 2fr', gap: tok('space.xl'), align: 'start' }) }, [
      b.el('rail', 'div', { name: 'Rail', styles: { layout: 'stack', gap: tok('space.lg') } }, start),
      b.el('main', 'div', { name: 'Text', styles: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading') } }, end)
    ])
  ]);
}

const picture = (b: ContentBuilder) =>
  b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } });

const text = (b: ContentBuilder) => b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } });

/** Previous and next entries, as Foundation's article layout has them. */
function neighbours(b: ContentBuilder): string {
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ])
  ]);
}

/** The quotation banner each entry page ends with. */
const quotation = (b: ContentBuilder, heading: string, lead: string) =>
  b.place('cta.banner', { eyebrow: '', note: '', heading, lead, primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { tone: 'brand' } });

/** A repeat over the entries the archive page lists. The content builder has no helper for it, so the node is written out. */
function loop(b: ContentBuilder, id: string, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', list: { $archive: true }, children, name: 'Entries' };
  return id;
}

/** The archive body (the Builder's own page title sits above it): a lead and a line in the start rail, then a ruled list, one row for each entry, hung from one hairline in the wide column. */
function archiveBody(b: ContentBuilder, lead: string, intro: string, row: string[]): string {
  const entries = loop(b, 'entries', [
    b.el('row', 'article', { name: 'Entry', styles: { layout: 'grid', gridTemplate: '1fr 2fr', gap: tok('space.md'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') } }, row)
  ]);
  return b.el('content', 'div', { name: 'Content', styles: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } }, [
    b.el('grid', 'div', { name: 'Rail and rows', styles: column({ layout: 'grid', gridTemplate: '1fr 2fr', gap: tok('space.xl'), align: 'start' }) }, [
      b.el('rail', 'div', { name: 'Rail', styles: { layout: 'stack', gap: tok('space.md') } }, [
        b.text('lead', 'p', lead, { name: 'Lead', styles: { textStyle: tok('text.lead') } }),
        b.text('intro', 'p', intro, { name: 'Introduction', styles: { textStyle: tok('text.body'), color: tok('color.muted') } })
      ]),
      b.el('list', 'div', { name: 'Rows', styles: { layout: 'stack', borderBlockEnd: tok('border.default') } }, [entries])
    ])
  ]);
}

/** The title of a row, as a link to the entry's page. */
const rowTitle = (b: ContentBuilder) => b.link('row-title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { textStyle: tok('text.h3') } });

const rowText = (b: ContentBuilder, id: string, name: string, extra: Styles = {}) =>
  b.text(id, 'p', rowField(name), { name, when: rowField(name), styles: { textStyle: tok('text.body'), color: tok('color.muted'), ...extra } });

export const ENGINEERING_COLLECTION_LAYOUTS: CollectionLayout[] = [
  // Capabilities.
  collectionLayout(
    {
      id: 'engineering-capability-entry',
      name: 'Capability',
      description: 'A header band, an "At a glance" panel of processes, materials and what the capability suits beside the text, and a quotation banner.',
      tags: ['capability', 'service', 'manufacturing', 'engineering'],
      target: 'entry',
      kind: 'structured'
    },
    (b) => [
      b.el('article', 'article', { name: 'Capability' }, [
        band(b, 'Capability', { label: 'All capabilities', collection: 'capabilities' }),
        frame(
          b,
          [
            panel(b, 'glance', 'At a glance', [
              fact(b, 'processes', 'Processes', 'processes'),
              fact(b, 'materials', 'Materials', 'materials'),
              fact(b, 'suited', 'Suited to', 'suitedTo'),
              fact(b, 'accreditation', 'Accreditation', 'accreditation')
            ])
          ],
          [picture(b), text(b)]
        ),
        neighbours(b),
        quotation(b, 'Have a drawing or a part to quote?', 'Send the quantity, the material and when you need it. We reply by email.')
      ])
    ]
  ),
  collectionLayout(
    {
      id: 'engineering-capability-archive',
      name: 'Capabilities index',
      description: 'A lead and a line in the start rail, then each capability as a ruled row: its name, a short description and the processes it covers.',
      tags: ['capabilities', 'index', 'manufacturing'],
      target: 'archive',
      kind: 'structured'
    },
    (b) => [
      b.el('archive', 'div', { name: 'Capabilities' }, [
        archiveBody(b, 'Four capabilities that run in one building, so a part can move from the saw to the inspection bench without leaving the site.', 'Each capability has its own page with the processes, materials and the kind of work it suits.', [
          rowTitle(b),
          b.el('row-text', 'div', { name: 'Description', styles: { layout: 'stack', gap: tok('space.xs') } }, [rowText(b, 'row-excerpt', 'excerpt'), rowText(b, 'row-processes', 'processes', { textStyle: tok('text.small') })])
        ])
      ])
    ]
  ),

  // Projects.
  collectionLayout(
    {
      id: 'engineering-project-entry',
      name: 'Project',
      description: 'A header band, a panel with the sector, the capabilities used and the scope beside the account of the work, and a quotation banner.',
      tags: ['project', 'case study', 'manufacturing', 'engineering'],
      target: 'entry',
      kind: 'structured'
    },
    (b) => [
      b.el('article', 'article', { name: 'Project' }, [
        band(b, 'Project', { label: 'All projects', collection: 'projects' }),
        frame(
          b,
          [
            panel(b, 'facts', 'The project', [
              fact(b, 'sector', 'Sector', 'sector'),
              fact(b, 'capabilities', 'Capabilities used', 'capabilitiesUsed'),
              fact(b, 'scope', 'Scope', 'scope')
            ])
          ],
          [picture(b), text(b)]
        ),
        neighbours(b),
        quotation(b, 'A similar part or assembly?', 'Describe it in the quotation request. If it is under a confidentiality agreement, say so and we will start from there.')
      ])
    ]
  ),
  collectionLayout(
    {
      id: 'engineering-project-archive',
      name: 'Projects index',
      description: 'A lead and a line in the start rail, then each project as a ruled row: its title, the sector and capabilities, and a one-line summary.',
      tags: ['projects', 'index', 'case studies'],
      target: 'archive',
      kind: 'structured'
    },
    (b) => [
      b.el('archive', 'div', { name: 'Projects' }, [
        archiveBody(b, 'Illustrative projects, each told as the situation, the problem, the decisions made and what changed.', 'Customer names and figures are left out. They show how we work, not what any customer achieved.', [
          rowTitle(b),
          b.el('row-text', 'div', { name: 'Description', styles: { layout: 'stack', gap: tok('space.xs') } }, [
            rowText(b, 'row-sector', 'sector', { textStyle: tok('text.small'), color: tok('color.brand') }),
            rowText(b, 'row-excerpt', 'excerpt')
          ])
        ])
      ])
    ]
  ),

  // Resources.
  collectionLayout(
    {
      id: 'engineering-resource-entry',
      name: 'Technical resource',
      description: 'A header band with the specification summary as its lead, a panel with the format, and a download button that is left out while the record has no file reference.',
      tags: ['resource', 'specification', 'download', 'datasheet'],
      target: 'entry',
      kind: 'structured'
    },
    (b) => [
      b.el('article', 'article', { name: 'Technical resource' }, [
        band(b, 'Technical resource', { label: 'All resources', collection: 'resources' }),
        frame(
          b,
          [
            panel(b, 'about', 'About this document', [fact(b, 'format', 'Format', 'format')]),
            // The action: shown only when the record has a file reference. Without one, the page says so and offers the
            // route that does exist, so no button goes nowhere.
            b.link('download', field('file'), 'Download the file', 'primary', { name: 'Download', when: field('file'), icon: 'download' }),
            b.text('no-file', 'p', 'There is no file attached to this record yet. Ask for it with a quotation request and we will send the current revision.', {
              name: 'No file yet',
              unless: field('file'),
              styles: { textStyle: tok('text.small'), color: tok('color.muted') }
            }),
            b.link('ask', pageLink('quote'), 'Ask for the file', 'secondary', { name: 'Ask for the file', unless: field('file') })
          ],
          [picture(b), text(b)]
        ),
        neighbours(b),
        quotation(b, 'Need a document like this with your parts?', 'Say which report or record you need in the quotation request, and in what format. We reply by email.')
      ])
    ]
  ),
  collectionLayout(
    {
      id: 'engineering-resource-archive',
      name: 'Resources index',
      description: 'A lead and a line in the start rail, then each technical resource as a ruled row: its title, format and specification summary, and a download link only for the records that have a file.',
      tags: ['resources', 'index', 'specifications', 'downloads'],
      target: 'archive',
      kind: 'structured'
    },
    (b) => [
      b.el('archive', 'div', { name: 'Resources' }, [
        archiveBody(b, 'Documents that help with a drawing package: how we prefer files supplied, the materials and finishes we run, and what an inspection report covers.', 'Open a document for its summary. Where a file is attached you can download it from the list or from its page.', [
          b.el('row-head', 'div', { name: 'Title and format', styles: { layout: 'stack', gap: tok('space.2xs') } }, [rowTitle(b), rowText(b, 'row-format', 'format', { textStyle: tok('text.small') })]),
          b.el('row-text', 'div', { name: 'Description', styles: { layout: 'stack', gap: tok('space.sm') } }, [
            rowText(b, 'row-summary', 'specSummary'),
            b.link('row-download', rowField('file'), 'Download', 'text', { name: 'Download', when: rowField('file'), icon: 'download' })
          ])
        ])
      ])
    ]
  )
];
