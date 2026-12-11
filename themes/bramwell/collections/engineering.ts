/**
 * The Engineering kit's collection layouts (themes/bramwell/kits/engineering.ts): an entry layout and an archive layout
 * for each of its three structured collections.
 *
 * The entries are the theme's one record grammar (./entry.ts):
 * - Capabilities: the owner's facts (processes, materials, what it suits, an optional accreditation) at a glance in the
 *   start rail with the quotation action, the picture and text in the wide column.
 * - Projects: the same frame; the rail holds the sector, the capabilities used and the scope, and the text carries the
 *   context, challenge, decisions and what the work produced.
 * - Resources: a record, not an article. The rail holds the format; a download button shows only while the record has a
 *   file reference, and says so plainly (and offers the quotation request) while it has not.
 *
 * Every element reads the entry through `{ $entry: field }` and shows only when its field has a value, so a record
 * without a fact leaves no empty row. Archive layouts repeat over the page's entries (`{ $archive: true }`) as ruled
 * rows hung from one hairline, never cards.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { entryLayout } from './entry';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';


type Styles = Record<string, unknown>;

/** The page's content column, centred, as wide as the theme's content width. */
const column = (extra: Styles = {}): Styles => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

const field = (name: string) => ({ $entry: `field.${name}` });

/** The record's one action: the quotation request. */
const quoteAction = (b: ContentBuilder) => [b.link('quote', pageLink('quote'), 'Request a quotation', 'primary', { name: 'Quotation' })];
const rowField = (name: string) => ({ $item: name.includes('.') || ['title', 'excerpt', 'entryLink', 'featuredImage'].includes(name) ? name : `field.${name}` });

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
  entryLayout({
    id: 'engineering-capability-entry',
    name: 'Capability',
    description: 'A capability in the theme\'s record grammar: the title band, processes, materials and what it suits at a glance with the quotation action beside the picture and text, the other capabilities and a quotation band.',
    tags: ['capability', 'service', 'manufacturing', 'engineering'],
    kicker: 'Capability',
    back: { label: 'All capabilities', collection: 'capabilities' },
    rail: {
      heading: 'At a glance',
      facts: [
        { label: 'Processes', field: 'field.processes' },
        { label: 'Materials', field: 'field.materials' },
        { label: 'Suited to', field: 'field.suitedTo' },
        { label: 'Accreditation', field: 'field.accreditation' }
      ],
      actions: quoteAction
    },
    picture: true,
    related: { eyebrow: 'Also in the shop', heading: 'Other capabilities', fields: { title: 'title', description: 'excerpt', link: 'entryLink' } },
    close: { heading: 'Have a drawing or a part to quote?', lead: 'Send the quantity, the material and when you need it. We reply by email.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), note: 'We reply by email.' }
  }),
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
  entryLayout({
    id: 'engineering-project-entry',
    name: 'Project',
    description: 'A project in the theme\'s record grammar: the title band, the sector, capabilities used and scope at a glance beside the picture and the account of the work, other projects and a quotation band.',
    tags: ['project', 'case study', 'manufacturing', 'engineering'],
    kicker: 'Example project',
    back: { label: 'All projects', collection: 'projects' },
    rail: {
      heading: 'The project',
      facts: [
        { label: 'Sector', field: 'field.sector' },
        { label: 'Capabilities used', field: 'field.capabilitiesUsed' },
        { label: 'Scope', field: 'field.scope' }
      ],
      actions: quoteAction
    },
    picture: true,
    related: { eyebrow: 'More work', heading: 'Other projects', fields: { title: 'title', tag: 'field.sector', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
    close: { heading: 'A similar part or assembly?', lead: 'Describe it in the quotation request. If it is under a confidentiality agreement, say so and we will start from there.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), note: 'We reply by email.' }
  }),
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
        archiveBody(b, 'Illustrative projects, each told as the situation, the problem, the decisions made and what the work produced.', 'Customer names and figures are left out. They show how we work, not what any customer achieved.', [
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
  entryLayout({
    id: 'engineering-resource-entry',
    name: 'Technical resource',
    description: 'A technical resource in the theme\'s record grammar: the title band with the specification summary, the format at a glance with a download button that is left out while the record has no file (and a way to ask for it instead), the text, other resources and a quotation band.',
    tags: ['resource', 'specification', 'download', 'datasheet'],
    kicker: 'Technical resource',
    back: { label: 'All resources', collection: 'resources' },
    rail: {
      heading: 'About this document',
      facts: [{ label: 'Format', field: 'field.format' }],
      // The action: shown only when the record has a file reference. Without one, the page says so and offers the route
      // that does exist, so no button goes nowhere.
      actions: (b) => [
        b.link('download', field('file'), 'Download the file', 'primary', { name: 'Download', when: field('file'), icon: 'download' }),
        b.link('ask', { ...pageLink('quote'), anchor: 'documents' }, 'Request this document', 'primary', { name: 'Request this document', unless: field('file') }),
        b.text('no-file', 'p', 'Sent on request: no file is attached here yet. We email the current revision.', {
          name: 'No file yet',
          unless: field('file'),
          styles: { textStyle: tok('text.small'), color: tok('color.muted') }
        })
      ]
    },
    picture: true,
    related: { eyebrow: 'Also', heading: 'Other resources', fields: { title: 'title', tag: 'field.format', description: 'field.specSummary', link: 'entryLink' } },
    close: { heading: 'Need a document like this with your parts?', lead: 'Say which report or record you need in the quotation request, and in what format. We reply by email.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), note: 'We reply by email.' }
  }),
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
