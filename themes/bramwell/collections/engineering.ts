/**
 * The Engineering kit's collection layouts (themes/bramwell/kits/engineering.ts): an entry layout and an archive layout
 * for each of its three structured collections.
 *
 * - Capabilities: the work at the point where tool meets metal and the instruction being carried out, then the owner's
 *   facts (processes, materials, what it suits, an optional accreditation) on a plate beside the text.
 * - Projects: told from the point where the shop stops and asks: the job in hand, the sentence that stops it on a striped
 *   band, what came of it, and what to quote when ordering again. The index names each by the unit it is supplied in.
 * - Resources: one roller and its bracket run through all of them: the part, the words you would write about it, then the
 *   text. A download button shows only while the record has a file; until then the page offers a way to ask for it.
 *
 * Every element reads the entry through `{ $entry: field }` and shows only when its field has a value, so a record
 * without a fact leaves no empty row. Archive layouts repeat over the page's entries (`{ $archive: true }`), each
 * collection in a form of its own: spreads, large words, pictures edge to edge.
 */
import { tok } from '@catalogue/dsl';
import { pageLink } from '@catalogue/content-dsl';
import { closingBand, column, each, entryLayout, linkedNames, FIELD_GROUND, inFieldInk, INTRO_GROUND, OTHERS, QUIET, wayBack, ENTRY_LINK, entryTitle, RING_INSIDE, type B } from './entry';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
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
  const stage = b.el('stage', 'div', { name: 'Capability', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0', color: 'inherit', textDecorationLine: 'none' }, ...RING_INSIDE } }, [
    b.image('stage-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover' } } }),
    b.text('stage-instruction', 'p', { $item: 'field.instruction' } as never, { name: 'Instruction', when: { $item: 'field.instruction' } as never, styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.body'), fontWeight: '600' } } }),
    b.text('stage-title', 'h3', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.small'), color: tok('color.muted') }) })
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

/** The stripes painted on a shop floor where you stop, drawn in the ground's own ink. */
const HATCH = 'background-image: repeating-linear-gradient(-45deg, currentColor 0 0.75rem, transparent 0.75rem 1.5rem)';
/** The ground the accent is made to be read on, in every look. */
const DARK_GROUND = { background: tok('color.inverse'), color: tok('color.on-inverse') };
const STOP_GROUND = { background: tok('color.accent'), color: tok('color.inverse') };

/** The job in hand, then the one sentence that stops it: where a shop that knows its trade puts the part down and asks. */
function whereWeStop(b: B): string[] {
  return [
    b.image('seen', field('seen') as never, { name: 'What stopped it', when: field('seen') as never, styles: { base: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', objectPosition: '62% 40%', customCss: 'display: block' }, tablet: { aspectRatio: '2/1' }, desktop: { aspectRatio: '5/2', maxHeight: '44rem' } } }),
    b.el('header', 'header', { name: 'The job in hand', styles: { base: { ...INTRO_GROUND, paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('header-column', 'div', { name: 'The job in hand', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.el('header-name', 'div', { name: 'Name', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'between', columnGap: tok('space.lg') } } }, [
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } }),
          wayBack(b, 'projects', 'All projects')
        ]),
        b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'The job in hand', when: { $entry: 'excerpt' } as never, styles: { base: { textStyle: tok('text.h2'), fontWeight: '400', maxWidth: '31em', customCss: 'text-wrap: pretty' }, phone: { textStyle: tok('text.lead') } } })
      ])
    ]),
    b.el('stop', 'section', { name: 'Where we stop', when: field('stop'), styles: { base: { ...STOP_GROUND } } }, [
      b.el('stop-hatch', 'div', { name: 'Stripes', styles: { base: { customCss: `height: 1.5rem; ${HATCH}` }, desktop: { customCss: `height: 2.25rem; ${HATCH}` } } }, []),
      b.el('stop-band', 'div', { name: 'Where we stop', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
        b.el('stop-column', 'div', { name: 'Where we stop', styles: { base: column() } }, [
          b.text('stop-words', 'p', field('stop'), { name: 'Where we stop', styles: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.5rem, 6.6vw, 6rem); line-height: 1; letter-spacing: -0.045em; text-wrap: balance' } })
        ])
      ])
    ])
  ];
}

/** What came of stopping, as one column to read, and what to quote when the same job comes round again. */
function afterStopping(b: B): string[] {
  const line = (name: string, label: string) =>
    b.el(`job-${name}`, 'div', { name: label, when: field(name), styles: { base: { layout: 'stack', gap: '0' } } }, [
      b.text(`job-${name}-label`, 'dt', label, { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      b.text(`job-${name}-value`, 'dd', field(name), { name: label, styles: { textStyle: tok('text.body'), fontWeight: '600', marginInline: '0', customCss: 'text-wrap: pretty' } })
    ]);
  return [
    b.el('main', 'div', { name: 'What came of it', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-grid', 'div', { name: 'Account and job', styles: { base: column({ gap: tok('space.2xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('text', 'div', { name: 'Account', styles: { base: { minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.rich('body', { $entry: 'body' } as never, { name: 'Account', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
        ]),
        b.el('job', 'aside', { name: 'The job', ariaLabel: 'The job', styles: { base: { layout: 'stack', gap: tok('space.lg') }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
          b.image('picture', { $entry: 'featuredImage' } as never, { name: 'Picture', when: { $entry: 'featuredImage' } as never, styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' } } }),
          b.el('job-lines', 'dl', { name: 'The job', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' } } }, [line('sector', 'For'), line('scope', 'Ordered as')]),
          linkedNames(b, 'capabilities', 'Capabilities used')
        ])
      ])
    ]),
    b.el('again', 'section', { name: 'Ordering it again', when: field('again'), styles: { base: { ...STOP_GROUND, paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('again-column', 'div', { name: 'Ordering it again', styles: { base: column({ gap: tok('space.sm') }) } }, [
        b.text('again-heading', 'h2', 'When you order it again', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.text('again-words', 'p', field('again'), { name: 'What to quote', styles: { textStyle: tok('text.h2'), fontWeight: '400', maxWidth: '26em', customCss: 'text-wrap: pretty' } })
      ])
    ])
  ];
}

/** The other projects, each by the sentence that stopped it. */
function otherStops(b: B): string[] {
  const other = b.el('other', 'div', { name: 'Project', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.xs'), color: 'inherit', textDecorationLine: 'none', minWidth: '0' } } }, [
    b.text('other-title', 'h3', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.body'), color: tok('color.muted'), customCss: 'text-wrap: balance' }) }),
    b.text('other-stop', 'p', { $item: 'field.stop' } as never, { name: 'Where we stopped', when: { $item: 'field.stop' } as never, styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } })
  ]);
  return [
    b.el('others', 'section', { name: 'Other projects', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'Other projects', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('others-heading', 'h2', 'Other places we would stop', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.el('others-row', 'div', { name: 'Projects', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: var(--so-space-xl) var(--so-grid-gutter)' } } }, [each(b, 'others-each', 'Projects', OTHERS(2), other)])
      ])
    ])
  ];
}

/** The projects by the unit a customer needs them in: by the block, by the section, by the visit. */
function projectsArchive(): CollectionLayout {
  return collectionLayout({
    id: 'engineering-project-archive',
    name: 'Projects index',
    description: 'Each project named by the unit it is supplied in (by the block, by the section, by the visit) as large as the page allows, with its title and one sentence beside it, then the quotation band.',
    tags: ['projects', 'index', 'case studies'],
    target: 'archive',
    kind: 'structured'
  }, (b) => {
    const project = b.el('project', 'div', { name: 'Project', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none' }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
      b.text('project-unit', 'p', { $item: 'field.supplied' } as never, { name: 'Supplied', when: { $item: 'field.supplied' } as never, styles: { base: { textStyle: tok('text.display'), color: tok('color.accent'), customCss: 'font-size: clamp(3.25rem, 9.2vw, 7.5rem); line-height: 0.96; letter-spacing: -0.05em' }, desktop: { columnSpan: '8' } } }),
      b.el('project-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0', maxWidth: '30em' }, desktop: { columnSpan: '4', customCss: 'padding-block-end: 0.75rem' } } }, [
        b.text('project-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }) }),
        b.text('project-summary', 'p', { $item: 'field.line' } as never, { name: 'In a sentence', when: { $item: 'field.line' } as never, styles: { textStyle: tok('text.body'), customCss: QUIET } })
      ])
    ]);
    return [
      b.el('index', 'section', { name: 'Projects', styles: { base: { ...DARK_GROUND, paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
        b.el('index-column', 'div', { name: 'Projects', styles: { base: column({ gap: tok('space.2xl') }), desktop: { gap: tok('space.3xl') } } }, [
          b.text('lead', 'p', 'Three example jobs, by how the work would reach you. No customer is named and no result is claimed: they show where we would stop and ask.', { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: `text-wrap: pretty; ${QUIET}` } }),
          each(b, 'each', 'Projects', { $archive: true }, project)
        ])
      ]),
      closingBand(b, QUOTE_CLOSE, false, true)
    ];
  });
}

/** The paper a part needs, beside the part: the same roller and bracket each time, and what would be written about it. */
function theWordsToWrite(b: B): string[] {
  return [
    b.el('header', 'header', { name: 'Name', styles: { base: { ...INTRO_GROUND, paddingBlock: tok('space.md'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Name', styles: { base: column({ layout: 'row', wrap: true, align: 'center', justify: 'between', columnGap: tok('space.lg') }) } }, [
        b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } }),
        wayBack(b, 'resources', 'All resources')
      ])
    ]),
    b.image('picture', { $entry: 'featuredImage' } as never, { name: 'The part', when: { $entry: 'featuredImage' } as never, styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' }, tablet: { aspectRatio: '2/1' }, desktop: { aspectRatio: '9/4', maxHeight: '46rem' } } }),
    b.el('example', 'section', { name: 'What you would write', when: field('example'), styles: { base: { ...STOP_GROUND, paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.xl') } } }, [
      b.el('example-column', 'div', { name: 'What you would write', styles: { base: column({ gap: tok('space.sm') }) } }, [
        b.text('example-where', 'p', field('where'), { name: 'Where it goes', when: field('where'), styles: { textStyle: tok('text.body'), fontWeight: '600' } }),
        b.text('example-words', 'p', field('example'), { name: 'What you would write', styles: { textStyle: tok('text.h1'), fontWeight: '400', customCss: 'font-size: clamp(1.75rem, 4vw, 3.75rem); line-height: 1.12; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; text-wrap: pretty; white-space: pre-line' } })
      ])
    ])
  ];
}

/** The rest of it, as a column to read, and how to have it as a document. */
function theRestOfIt(b: B): string[] {
  return [
    b.el('main', 'div', { name: 'The rest of it', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('main-grid', 'div', { name: 'Text and document', styles: { base: column({ gap: tok('space.2xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('text', 'div', { name: 'Text', styles: { base: { minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
        ]),
        // The button shows only when the record has a file; without one the page says so and offers the way that exists.
        b.el('document', 'aside', { name: 'The document', ariaLabel: 'The document', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start' }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
          b.text('document-heading', 'h2', 'A copy for purchasing', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
          b.text('document-about', 'p', field('specSummary'), { name: 'What it covers', when: field('specSummary'), styles: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } }),
          b.text('document-format', 'p', field('format'), { name: 'Format', when: field('format'), styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
          b.link('download', field('file'), 'Download the file', 'primary', { name: 'Download', when: field('file'), icon: 'download' }),
          b.link('ask', { ...pageLink('quote'), anchor: 'documents' }, 'Request this document', 'primary', { name: 'Request this document', unless: field('file') }),
          linkedNames(b, 'capabilities', 'Related capabilities')
        ])
      ])
    ])
  ];
}

/** A resource as a picture of the part and the words that go with it: on the index, and under the others. */
function paperwork(b: B, id: string): string {
  return b.el(id, 'div', { name: 'Resource', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none', minWidth: '0' } } }, [
    b.image(`${id}-picture`, { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' } } }),
    b.text(`${id}-title`, 'h3', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }) }),
    b.text(`${id}-words`, 'p', { $item: 'field.example' } as never, { name: 'What you would write', when: { $item: 'field.example' } as never, styles: { textStyle: tok('text.body'), customCss: `${QUIET}; white-space: pre-line` } })
  ]);
}

/** The same paper for the same part, the other two pieces of it. */
function restOfThePaper(b: B): string[] {
  return [
    b.el('others', 'section', { name: 'The rest of the paperwork', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'The rest of the paperwork', styles: { base: column({ gap: tok('space.lg') }) } }, [
        b.text('others-heading', 'h2', 'The same part, and the rest of its paperwork', { name: 'Heading', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
        b.el('others-row', 'div', { name: 'Resources', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--so-space-xl) 4px' } } }, [each(b, 'others-each', 'Resources', OTHERS(2), paperwork(b, 'other'))])
      ])
    ])
  ];
}

/** One roller and its bracket, and every piece of paper that gets them made. */
function resourcesArchive(): CollectionLayout {
  return collectionLayout({
    id: 'engineering-resource-archive',
    name: 'Resources index',
    description: 'One part, and the paperwork that gets it made: a sentence about it as large as a heading, then each resource as a picture of the part edge to edge with the words you would write under it, then the quotation band.',
    tags: ['resources', 'index', 'specifications', 'downloads'],
    target: 'archive',
    kind: 'structured'
  }, (b) => [
    b.el('index', 'section', { name: 'Resources', styles: { base: { ...DARK_GROUND, paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('index-words', 'div', { name: 'The part', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') }, desktop: { paddingBlockEnd: tok('space.2xl') } } }, [
        b.el('index-column', 'div', { name: 'The part', styles: { base: column({ gap: tok('space.md') }) } }, [
          b.text('lead', 'p', 'Take one roller and its bracket. This is the paper it needs.', { name: 'Lead', styles: { textStyle: tok('text.display'), maxWidth: '15em', customCss: 'letter-spacing: -0.04em; text-wrap: balance' } }),
          b.text('lead-more', 'p', 'The same small part runs through every page here, so you can see what a drawing, a finish and an inspection report each have to say about it.', { name: 'More', styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: `text-wrap: pretty; ${QUIET}` } })
        ])
      ]),
      b.el('papers', 'div', { name: 'Resources', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px' }, tablet: { customCss: 'grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl)' }, phone: { customCss: 'grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl)' } } }, [each(b, 'each', 'Resources', { $archive: true }, paper(b))])
    ]),
    closingBand(b, QUOTE_CLOSE, false, true)
  ]);
}

/** On the index the pictures run to the window's edges, so the words under each keep the page's margin themselves. */
function paper(b: B): string {
  return b.el('paper', 'div', { name: 'Resource', ...ENTRY_LINK, styles: { base: { layout: 'stack', gap: tok('space.md'), color: 'inherit', textDecorationLine: 'none', minWidth: '0' }, ...RING_INSIDE } }, [
    b.image('paper-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover' }, tablet: { aspectRatio: '5/2' }, phone: { aspectRatio: '4/3' } } }),
    b.el('paper-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingInline: tok('container.gutter') } } }, [
      b.text('paper-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }) }),
      b.text('paper-example', 'p', { $item: 'field.example' } as never, { name: 'What you would write', when: { $item: 'field.example' } as never, styles: { textStyle: tok('text.lead'), color: tok('color.accent'), customCss: 'white-space: pre-line; text-wrap: pretty' } })
    ])
  ]);
}

/** The capabilities as one column of metal down the page's edge, each picture meeting the next, with its name beside it. */
function capabilitiesArchive(): CollectionLayout {
  return collectionLayout({
    id: 'engineering-capability-archive',
    name: 'Capabilities index',
    description: 'One unbroken column of pictures from the edge of the page, each capability\'s name, a short description and its processes beside its own, then the quotation band.',
    tags: ['capabilities', 'index', 'manufacturing'],
    target: 'archive',
    kind: 'structured'
  }, (b) => {
    const row = b.el('row', 'div', { name: 'Capability', ...ENTRY_LINK, styles: { base: { layout: 'stack', color: 'inherit', textDecorationLine: 'none' }, desktop: { customCss: 'display: grid; grid-template-columns: 62% minmax(0, 1fr); align-items: center' }, ...RING_INSIDE } }, [
      b.image('row-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover' }, desktop: { aspectRatio: '16/9' } } }),
      b.el('row-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0', paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl') }, desktop: { customCss: 'grid-column: 2', paddingBlock: tok('space.lg') } } }, [
        b.text('row-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.h1'), customCss: 'text-wrap: balance' }) }),
        b.text('row-summary', 'p', { $item: 'excerpt' } as never, { name: 'Summary', when: { $item: 'excerpt' } as never, styles: { textStyle: tok('text.lead'), maxWidth: '26em', customCss: 'text-wrap: pretty' } }),
        b.text('row-processes', 'p', { $item: 'field.processes' } as never, { name: 'Processes', when: { $item: 'field.processes' } as never, styles: { textStyle: tok('text.body'), maxWidth: '28em', customCss: `text-wrap: pretty; ${QUIET}` } })
      ])
    ]);
    return [
      b.el('index', 'section', { name: 'Capabilities', styles: { base: { ...DARK_GROUND, layout: 'stack' } } }, [each(b, 'each', 'Capabilities', { $archive: true }, row)]),
      closingBand(b, QUOTE_CLOSE, false, true)
    ];
  });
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
  capabilitiesArchive(),

  // Projects.
  entryLayout({
    id: 'engineering-project-entry',
    name: 'Project',
    description: 'A project told from the point where the shop stops and asks: the job in hand, one decisive sentence on a striped band from edge to edge, the account of what came of it beside the job\'s facts, what to quote when ordering again, the other projects by their own sentences and a quotation band.',
    tags: ['project', 'case study', 'manufacturing', 'engineering'],
    kicker: 'Example project',
    head: whereWeStop,
    main: afterStopping,
    others: otherStops,
    rail: { heading: 'The job' },
    close: { heading: 'A similar part or assembly?', lead: 'Describe it in the quotation request. If it is under a confidentiality agreement, say so and we will start from there.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), note: 'We reply by email.' }
  }),
  projectsArchive(),

  // Resources.
  entryLayout({
    id: 'engineering-resource-entry',
    name: 'Technical resource',
    description: 'A technical resource told through one part: the part from edge to edge, a band under it with the words you would write about it, then the text beside a copy to download, or to ask for while the record has no file, the other resources by the same part and a quotation band.',
    tags: ['resource', 'specification', 'download', 'datasheet'],
    kicker: 'Technical resource',
    head: theWordsToWrite,
    main: theRestOfIt,
    others: restOfThePaper,
    rail: { heading: 'About this document' },
    close: { heading: 'Need a document like this with your parts?', lead: 'Say which report or record you need in the quotation request, and in what format. We reply by email.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote') }
  }),
  resourcesArchive()
];
