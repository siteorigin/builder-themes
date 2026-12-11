/**
 * Northpoint Technology's collection layouts: the entry and index layouts of its two collections, Services and Projects
 * (themes/bramwell/kits/it-services.ts).
 *
 * Both are structured records, laid out the Bramwell way: a header band, then a ruled rail on the start side (the facts
 * of the record in a compact panel) beside the text. Every fact is read through `{ $entry: 'field.<name>' }` and hides
 * itself when the entry leaves it empty, so no row ever shows an empty label. A project's lead picture, when it has
 * one, sits above its text at 3:2; without one the page is simply text. The Builder puts the collection's name above an
 * index layout as the page's one h1, so the index layouts open with a plain sentence, not a second title.
 */
import type { ResponsiveStyles } from '@shared/types';
import type { CollectionLayout } from '@catalogue/content';
import { item, tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { EYEBROW_MARK } from './law-firm';

type B = ContentBuilder;

/** A link that fills a 44px tap target (WCAG 2.5.5), however short its words. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

/** The rail layout: one stack on a phone and tablet, the facts (a third) beside the text (two thirds) from desktop. */
const RAIL: ResponsiveStyles = {
  base: { layout: 'stack', gap: tok('space.xl') },
  desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.3xl'), align: 'start' }
};

/** A full-width band whose content hangs in the 1200px column. */
function band(b: B, id: string, name: string, kids: string[], opts: { background?: string; tag?: 'section' | 'header' } = {}): string {
  return b.el(
    id,
    opts.tag ?? 'section',
    { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), ...(opts.background ? { background: tok(opts.background) } : {}) } } },
    [b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: column({ gap: tok('space.lg') }) } }, kids)]
  );
}

/** A repeat over the archive page's entries: written straight into the tree (the builder's own helper repeats a component property). */
function loop(b: B, id: string, list: Record<string, unknown>, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', list, children };
  return id;
}

/** One ruled fact of a record: its label and its value, absent when the entry has no value. */
function fact(b: B, id: string, label: string, field: string): string {
  return b.el(
    id,
    'div',
    {
      name: label,
      when: { $entry: field },
      styles: { base: { layout: 'row', wrap: true, justify: 'space-between', align: 'baseline', columnGap: tok('space.lg'), rowGap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') } }
    },
    [
      b.text(`${id}-label`, 'dt', label, { styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      b.text(`${id}-value`, 'dd', { $entry: field }, { styles: { textStyle: tok('text.body'), marginInlineStart: 0, textAlign: 'start' } })
    ]
  );
}

interface Facts {
  heading: string;
  rows: Array<{ id: string; label: string; field: string }>;
}

/** The closing band of a record page: the one enquiry route. */
function closing(b: B, heading: string, lead: string): string {
  return b.place(
    'cta.banner',
    { note: 'We reply by email.', eyebrow: 'Talk to us', heading, lead, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact'), secondaryLabel: '' },
    { variant: { tone: 'brand' } }
  );
}

interface Entry {
  id: string;
  name: string;
  description: string;
  tags: string[];
  /** The small label over the title: what kind of record this is. */
  kicker: string;
  crumb: string;
  crumbTo: string;
  facts: Facts;
  /** The field of a one-sentence summary shown above the text, if the collection has one. */
  lead?: string;
  /** Whether a featured picture leads the text. */
  picture?: boolean;
  closing: { heading: string; lead: string };
}

function recordEntry(o: Entry): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'entry', kind: 'structured' }, (b) => {
    const header = band(
      b,
      'header',
      'Header band',
      [
        b.link('crumb', collectionLink(o.crumbTo), o.crumb, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: TAP_TARGET } }),
        b.text('kicker', 'p', o.kicker, { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: tok('container.reading') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
      ],
      { background: 'color.surface-alt', tag: 'header' }
    );
    const rail = b.el('rail', 'aside', { name: 'Rail', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
      b.text('rail-heading', 'h2', o.facts.heading, { styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.el('facts', 'dl', { name: 'Facts', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, o.facts.rows.map((r) => fact(b, r.id, r.label, r.field))),
      b.el('actions', 'div', { name: 'Actions', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.sm') } } }, [
        b.link('enquire', pageLink('contact'), 'Discuss your business needs', 'primary')
      ])
    ]);
    const text = b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading') } } }, [
      ...(o.picture ? [b.image('image', { $entry: 'featuredImage' }, { name: 'Lead picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.lg') } })] : []),
      ...(o.lead ? [b.text('lead', 'p', { $entry: o.lead }, { name: 'Summary', when: { $entry: o.lead }, styles: { textStyle: tok('text.lead') } })] : []),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
    ]);
    const main = band(b, 'main', 'Content', [b.el('layout', 'div', { name: 'Rail and text', styles: RAIL }, [rail, text])]);
    return [b.el('record', 'article', { name: o.name }, [header, main, closing(b, o.closing.heading, o.closing.lead)])];
  });
}

const ROW_STYLES: ResponsiveStyles = {
  base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.sm'), borderBlockStart: tok('border.default'), color: tok('color.text'), textDecorationLine: 'none' },
  desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.3xl'), align: 'start' },
  'base:hover': { background: tok('color.surface') }
};

/** The rows of an index: one ruled, linked row for each entry, a sentence above and the enquiry route below. */
function recordArchive(o: { id: string; name: string; description: string; tags: string[]; heading: string; lead: string; tagField?: string; detailField?: string; picture?: boolean; closing: { heading: string; lead: string } }): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'archive', kind: 'structured' }, (b) => {
    const intro = band(b, 'intro', 'Introduction', [
      b.text('heading', 'h2', o.heading, { name: 'Heading', styles: { textStyle: tok('text.h2'), maxWidth: tok('container.reading') } }),
      b.text('lead', 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
    ]);
    const head = b.el('row-head', 'div', { name: 'Title', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text('row-title', 'h2', item('title'), { styles: { textStyle: tok('text.h3') } }),
      ...(o.tagField ? [b.text('row-tag', 'p', item(o.tagField), { when: item(o.tagField), styles: { textStyle: tok('text.small'), color: tok('color.brand') } })] : [])
    ]);
    const about = b.el('row-text', 'div', { name: 'About', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
      b.text('row-excerpt', 'p', item('excerpt'), { when: item('excerpt'), styles: { textStyle: tok('text.body') } }),
      ...(o.detailField ? [b.text('row-detail', 'p', item(o.detailField), { when: item(o.detailField), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })] : [])
    ]);
    const row = o.picture
      ? b.el(
          'row',
          'div',
          {
            name: o.name,
            link: item('entryLink'),
            styles: {
              base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.lg'), paddingInline: tok('space.sm'), borderBlockStart: tok('border.default'), color: tok('color.text'), textDecorationLine: 'none' },
              desktop: { layout: 'grid', gridTemplate: '2fr 3fr', columnGap: tok('space.2xl'), align: 'center' },
              'base:hover': { background: tok('color.surface') }
            }
          },
          [
            b.image('row-image', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } }),
            b.el('row-body', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [head, about])
          ]
        )
      : b.el('row', 'div', { name: o.name, link: item('entryLink'), styles: ROW_STYLES }, [head, about]);
    const list = band(b, 'list', o.name, [
      b.el('rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack', borderBlockEnd: tok('border.default') } } }, [loop(b, 'each', { $archive: true }, [row])])
    ]);
    return [b.el('index', 'div', { name: o.name }, [intro, list, closing(b, o.closing.heading, o.closing.lead)])];
  });
}

const ENQUIRY_LEAD = 'Tell us what is happening in the business. We reply by email, usually with a question or two, and suggest a call if it would help.';

export const IT_SERVICE_ENTRY = recordEntry({
  id: 'it-services-service-entry',
  name: 'Service',
  description: 'A service page: a header band, a ruled rail with how it is delivered and who it suits beside the text, and the enquiry route at the end.',
  tags: ['service', 'it', 'managed services'],
  kicker: 'Service',
  crumb: 'All services',
  crumbTo: 'services',
  facts: {
    heading: 'The service at a glance',
    rows: [
      { id: 'fact-delivery', label: 'How it is delivered', field: 'field.delivery' },
      { id: 'fact-suits', label: 'Suits', field: 'field.suits' },
      { id: 'fact-covers', label: 'Typically covers', field: 'field.covers' }
    ]
  },
  closing: { heading: 'Talk it through with us', lead: ENQUIRY_LEAD }
});

export const IT_SERVICE_ARCHIVE = recordArchive({
  id: 'it-services-service-archive',
  name: 'Services',
  description: 'A sentence on how the services fit together and a ruled row for each: its name and how it is delivered beside what it covers.',
  tags: ['service', 'it', 'index'],
  heading: 'Five services, from daily support to a written plan',
  lead: 'Some are recurring, some are projects, and most businesses use more than one. Each page says what the service covers and where it stops.',
  tagField: 'field.delivery',
  detailField: 'field.covers',
  closing: { heading: 'Not sure which one you need?', lead: ENQUIRY_LEAD }
});

export const IT_PROJECT_ENTRY = recordEntry({
  id: 'it-services-project-entry',
  name: 'Project',
  description: 'A project page: a header band, a ruled rail with who it was for and what we did beside the text, a lead picture at 3:2 when there is one, and the enquiry route at the end.',
  tags: ['project', 'case study', 'it'],
  kicker: 'Example project',
  crumb: 'All projects',
  crumbTo: 'projects',
  facts: {
    heading: 'The project at a glance',
    rows: [
      { id: 'fact-client', label: 'Example client', field: 'field.client' },
      { id: 'fact-sector', label: 'Sector', field: 'categories' },
      { id: 'fact-work', label: 'The work', field: 'field.work' },
      { id: 'fact-engagement', label: 'Engagement', field: 'field.engagement' }
    ]
  },
  picture: true,
  closing: { heading: 'Facing something similar?', lead: ENQUIRY_LEAD }
});

export const IT_PROJECT_ARCHIVE = recordArchive({
  id: 'it-services-project-archive',
  name: 'Projects',
  description: 'A sentence on what the examples are and a ruled row for each project: its picture at 3:2 beside its title, sector and summary.',
  tags: ['project', 'case study', 'it', 'index'],
  heading: 'Three examples of the work, described as it happened',
  lead: 'Each project says what the situation was, what we did and what changed, without numbers we cannot stand behind.',
  tagField: 'categories',
  picture: true,
  closing: { heading: 'Facing something similar?', lead: ENQUIRY_LEAD }
});

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
