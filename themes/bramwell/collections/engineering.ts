/**
 * The Engineering kit's collection layouts (themes/bramwell/kits/engineering.ts): an entry layout and an archive layout
 * for each of its three structured collections.
 *
 * - Capabilities: the work at the point where tool meets metal and the instruction being carried out, then the owner's
 *   facts (processes, materials, what it suits, an optional accreditation) on a plate beside the text.
 * - Projects: the theme's record (./entry.ts); the rail holds the sector, the capabilities used and the scope, and the text carries the
 *   context, challenge, decisions and what the work produced.
 * - Resources: a record, not an article. The rail holds the format; a download button shows only while the record has a
 *   file reference, and says so plainly (and offers the quotation request) while it has not.
 *
 * Every element reads the entry through `{ $entry: field }` and shows only when its field has a value, so a record
 * without a fact leaves no empty row. Archive layouts repeat over the page's entries (`{ $archive: true }`), each
 * collection in a form of its own: spreads, pictures, columns.
 */
import { tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import { archiveLayout, column, each, entryLayout, FIELD_GROUND, inFieldInk, OTHERS, wayBack, type B } from './entry';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';


const field = (name: string) => ({ $entry: `field.${name}` }) as never;

/** The record's one action: the quotation request. */
const quoteAction = (b: ContentBuilder) => [b.link('quote', pageLink('quote'), 'Request a quotation', 'primary', { name: 'Quotation' })];
/** Every index ends on the quotation request, as every record page does. */
const QUOTE_CLOSE = {
  heading: 'Have a drawing or a part to quote?',
  lead: 'Send the quantity, the material and when you need it. We reply by email, and you can send the drawings once we have.',
  primaryLabel: 'Request a quotation',
  primaryLink: pageLink('quote'),
  note: ''
};

/** The work itself, close enough to touch, and under it the instruction being carried out. */
function atTheTool(b: B): string[] {
  return [
    b.image('picture', { $entry: 'featuredImage' } as never, {
      name: 'At the tool',
      when: { $entry: 'featuredImage' } as never,
      styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover' }, tablet: { aspectRatio: '2/1' }, desktop: { aspectRatio: '9/4', maxHeight: '36rem' } }
    }),
    b.el('header', 'header', { name: 'Opening', styles: { base: { ...FIELD_GROUND, paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Name and instruction', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.el('header-name', 'div', { name: 'Name', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'between', columnGap: tok('space.lg') } } }, [
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
          wayBack(b, 'capabilities', 'All capabilities')
        ]),
        b.text('instruction', 'p', field('instruction'), { name: 'Instruction', when: field('instruction'), styles: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.75rem, 7.6vw, 6.75rem); line-height: 1; letter-spacing: -0.045em; font-variant-numeric: tabular-nums; text-wrap: balance' } }),
        b.text('pictured', 'p', field('pictured'), { name: 'What is in the picture', when: field('pictured'), styles: { textStyle: tok('text.lead'), maxWidth: '40em', customCss: 'text-wrap: pretty' } })
      ])
    ])
  ];
}

/** Four rivets, one in each corner of the plate. */
const RIVETS = ['0.9rem 0.9rem', 'calc(100% - 0.9rem) 0.9rem', '0.9rem calc(100% - 0.9rem)', 'calc(100% - 0.9rem) calc(100% - 0.9rem)']
  .map((at) => `radial-gradient(circle at ${at}, currentColor 3px, transparent 3.5px)`).join(', ');

/** The account of the capability, beside the plate a machine would carry: what is done, to what, for what. */
function plateAndText(b: B): string[] {
  const line = (name: string, label: string) =>
    b.el(`plate-${name}`, 'div', { name: label, when: field(name), styles: { base: { layout: 'stack', gap: '0' } } }, [
      b.text(`plate-${name}-label`, 'dt', label, { name: 'Label', styles: { textStyle: tok('text.small') } }),
      b.text(`plate-${name}-value`, 'dd', field(name), { name: label, styles: { textStyle: tok('text.lead'), fontWeight: '600', marginInline: '0', customCss: 'text-wrap: pretty' } })
    ]);
  return [
    b.el('main', 'div', { name: 'The capability', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-grid', 'div', { name: 'Text and plate', styles: { base: column({ gap: tok('space.2xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('plate', 'aside', { name: 'Plate', ariaLabel: 'At a glance', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start', ...FIELD_GROUND, paddingBlock: tok('space.2xl'), paddingInline: tok('space.xl'), radius: tok('radius.md'), customCss: `background-image: ${RIVETS}` }, desktop: { columnSpan: '5', order: '2', position: 'sticky', top: '7rem' } } }, [
          b.el('plate-lines', 'dl', { name: 'Plate', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' } } }, [line('processes', 'Processes'), line('materials', 'Materials'), line('suitedTo', 'Suited to'), line('accreditation', 'Accreditation')]),
          ...inFieldInk(b, quoteAction(b))
        ]),
        b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.h2'), maxWidth: '22em', customCss: 'text-wrap: pretty' } }),
          b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
        ])
      ])
    ])
  ];
}

/** Every capability in the order a part meets them, each by its own picture and instruction. */
function throughTheShop(b: B): string[] {
  const stage = b.el('stage', 'div', { name: 'Capability', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0', color: 'inherit', textDecorationLine: 'none' }, 'base:hover': { textDecorationLine: 'underline' } } }, [
    b.image('stage-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover' } } }),
    b.text('stage-instruction', 'p', { $item: 'field.instruction' } as never, { name: 'Instruction', when: { $item: 'field.instruction' } as never, styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.body'), fontWeight: '600' } } }),
    b.text('stage-title', 'h3', { $item: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
  ]);
  return [
    b.el('stages', 'section', { name: 'Through the shop', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('stages-column', 'div', { name: 'Through the shop', styles: { base: column({ gap: tok('space.lg') }) } }, [
        b.text('stages-heading', 'h2', 'The same part, through one building', { name: 'Heading', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
        b.el('stages-row', 'div', { name: 'Capabilities', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--so-space-xl) 4px' }, phone: { customCss: 'grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-lg) 4px' } } }, [each(b, 'stages-each', 'Capabilities', OTHERS(4, { excludeCurrent: false }), stage)])
      ])
    ])
  ];
}

export const ENGINEERING_COLLECTION_LAYOUTS: CollectionLayout[] = [
  // Capabilities.
  entryLayout({
    id: 'engineering-capability-entry',
    name: 'Capability',
    description: 'A capability at the point where tool meets metal: the cut, the fold, the fit or the check from edge to edge, the instruction being carried out set large on the strong field under it, a plate of the processes, materials and work it suits beside the account, then every capability as one part passes through them.',
    tags: ['capability', 'service', 'manufacturing', 'engineering'],
    kicker: 'Capability',
    head: atTheTool,
    main: plateAndText,
    others: throughTheShop,
    rail: { heading: 'At a glance' },
    close: { heading: 'Have a drawing or a part to quote?', lead: 'Send the quantity, the material and when you need it. We reply by email.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote') }
  }),
  archiveLayout({
    id: 'engineering-capability-archive',
    name: 'Capabilities index',
    description: 'A lead, then each capability as a large picture beside its name, a short description and the processes it covers, then the quotation band.',
    tags: ['capabilities', 'index', 'manufacturing'],
    lead: 'Four capabilities that run in one building, so a part can move from the saw to the inspection bench without leaving the site. Each page lists the processes, materials and the kind of work it suits.',
    form: 'spreads',
    facts: [{ label: 'Processes', field: 'field.processes' }],
    cue: 'See the capability',
    close: QUOTE_CLOSE
  }),

  // Projects.
  entryLayout({
    id: 'engineering-project-entry',
    prose: { as: 'stages' },
    name: 'Project',
    description: 'A project in the theme\'s record grammar: the title and summary, the sector, capabilities used and scope at a glance beside the picture and the account of the work, other projects and a quotation band.',
    tags: ['project', 'case study', 'manufacturing', 'engineering'],
    kicker: 'Example project',
    opening: 'picture',
    facts: 'end',
    relatedAs: 'columns',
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
  archiveLayout({
    id: 'engineering-project-archive',
    name: 'Projects index',
    description: 'A lead, then the projects as pictures side by side, each opening its account: the sector, the title and a one-line summary, then the quotation band.',
    tags: ['projects', 'index', 'case studies'],
    lead: 'Illustrative projects, each told as the situation, the problem, the decisions made and what the work produced. Customer names and figures are left out: they show how we work, not what any customer achieved.',
    form: 'pictures',
    tag: 'field.sector',
    cue: 'Read the project',
    close: QUOTE_CLOSE
  }),

  // Resources.
  entryLayout({
    id: 'engineering-resource-entry',
    prose: { as: 'sheet' },
    name: 'Technical resource',
    description: 'A technical resource in the theme\'s record grammar: the title and summary with the specification summary, the format at a glance with a download button that is left out while the record has no file (and a way to ask for it instead), the text, other resources and a quotation band.',
    tags: ['resource', 'specification', 'download', 'datasheet'],
    kicker: 'Technical resource',
    opening: 'statement',
    back: { label: 'All resources', collection: 'resources' },
    rail: {
      heading: 'About this document',
      facts: [{ label: 'Format', field: 'field.format' }],
      // The action: shown only when the record has a file reference. Without one, the page says so and offers the route
      // that does exist, so no button goes nowhere.
      actions: (b) => [
        b.link('download', field('file'), 'Download the file', 'primary', { name: 'Download', when: field('file'), icon: 'download' }),
        b.link('ask', { ...pageLink('quote'), anchor: 'documents' }, 'Request this document', 'primary', { name: 'Request this document', unless: field('file') }),
        b.text('no-file', 'p', 'Ask for the current revision and we send the PDF by email.', {
          name: 'No file yet',
          unless: field('file'),
          styles: { textStyle: tok('text.small'), color: tok('color.muted') }
        })
      ]
    },
    picture: true,
    related: { eyebrow: 'Also', heading: 'Other resources', fields: { title: 'title', tag: 'field.format', description: 'field.specSummary', link: 'entryLink' } },
    close: { heading: 'Need a document like this with your parts?', lead: 'Say which report or record you need in the quotation request, and in what format. We reply by email.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote') }
  }),
  archiveLayout({
    id: 'engineering-resource-archive',
    name: 'Resources index',
    description: 'A lead, then the technical resources side by side on the strong field, each opening its page: the format, the title and the specification summary, then the quotation band. Each page offers the file, or a way to ask for it.',
    tags: ['resources', 'index', 'specifications', 'downloads'],
    lead: 'Documents that help with a drawing package: how we prefer files supplied, the materials and finishes we run, and what an inspection report covers. Each page has the file where one is attached, or a way to ask us for the current revision.',
    form: 'columns',
    strong: true,
    tag: 'field.format',
    summary: 'field.specSummary',
    cue: 'View document details',
    close: QUOTE_CLOSE
  })
];
