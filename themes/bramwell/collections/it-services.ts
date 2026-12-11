/**
 * Northpoint Technology's collection layouts: the entry and index layouts of its two collections, Services and Projects
 * (themes/bramwell/kits/it-services.ts).
 *
 * The entries are the theme's one record grammar (./entry.ts): a header band, then a ruled rail on the start side (the
 * facts of the record and its action) beside the text. Every fact is read through `{ $entry: 'field.<name>' }` and hides
 * itself when the entry leaves it empty, so no row ever shows an empty label. A project's lead picture, when it has
 * one, sits above its text at 3:2; without one the page is simply text. The Builder puts the collection's name above an
 * index layout as the page's one h1, so the index layouts open with a plain sentence, not a second title.
 */
import type { ResponsiveStyles } from '@shared/types';
import type { CollectionLayout } from '@catalogue/content';
import { item, tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { ARCHIVE_ROW, ARCHIVE_ROWS, RAIL_SPAN, TEXT_SPAN, cell, entryLayout } from './entry';

type B = ContentBuilder;

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

/** A repeat over the archive page's entries: written straight into the tree (the builder's own helper repeats a component property). */
function loop(b: B, id: string, list: Record<string, unknown>, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', list, children };
  return id;
}

/** The closing band of a record page: the one enquiry route. */
function closing(b: B, heading: string, lead: string): string {
  return b.place(
    'cta.banner',
    { note: '', eyebrow: 'Talk to us', heading, lead, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact'), secondaryLabel: '' },
    { variant: { tone: 'brand' } }
  );
}

/** The theme's one index row (collections/entry.ts). */
const ROW_STYLES: ResponsiveStyles = ARCHIVE_ROW;

/** The rows of an index: one ruled, linked row for each entry, a sentence above and the enquiry route below. */
function recordArchive(o: { id: string; name: string; description: string; tags: string[]; lead: string; tagField?: string; detailField?: string; picture?: boolean; cue: string; closing: { heading: string; lead: string } }): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'archive', kind: 'structured' }, (b) => {
    const head = b.el('row-head', 'div', { name: 'Title', styles: cell({ layout: 'stack', gap: tok('space.2xs'), minWidth: '0' }, o.picture ? {} : RAIL_SPAN) }, [
      b.text('row-title', 'h2', item('title'), { styles: { textStyle: tok('text.h3') } }),
      ...(o.tagField ? [b.text('row-tag', 'p', item(o.tagField), { when: item(o.tagField), styles: { textStyle: tok('text.small'), color: tok('color.brand') } })] : [])
    ]);
    const about = b.el('row-text', 'div', { name: 'About', styles: cell({ layout: 'stack', gap: tok('space.xs'), minWidth: '0' }, o.picture ? {} : TEXT_SPAN) }, [
      b.text('row-excerpt', 'p', item('excerpt'), { when: item('excerpt'), styles: { textStyle: tok('text.body') } }),
      ...(o.detailField ? [b.text('row-detail', 'p', item(o.detailField), { when: item(o.detailField), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })] : []),
      // The whole row opens the entry; this says so at rest, where there is no hover to show it.
      b.text('row-cue', 'span', o.cue, { name: 'Cue', styles: { textStyle: tok('text.small'), fontWeight: '600', color: tok('color.brand') } })
    ]);
    const row = o.picture
      ? b.el(
          'row',
          'div',
          {
            name: o.name,
            link: item('entryLink'),
            // The shared index row, with the picture in the four-column rail and the words in the eight beside it.
            styles: { ...ARCHIVE_ROW, base: { ...ARCHIVE_ROW.base, gap: tok('space.md') } }
          },
          [
            b.image('row-image', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: cell({ width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') }, RAIL_SPAN) }),
            // The words start on the rail's line whether or not the entry has a picture.
            b.el('row-body', 'div', { name: 'Text', styles: cell({ layout: 'stack', gap: tok('space.sm'), minWidth: '0' }, TEXT_SPAN, { desktop: { columnStart: '5' } }) }, [head, about])
          ]
        )
      : b.el('row', 'div', { name: o.name, link: item('entryLink'), styles: ROW_STYLES }, [head, about]);
    // The lead reads as the page heading's own sentence (the Builder draws the heading, the collection's name), close
    // under it, then the rows: the same opening as every other index in the theme.
    const list = b.el('list', 'section', { name: o.name, styles: { base: { paddingBlockStart: '0', paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('list-column', 'div', { name: `${o.name} column`, styles: { base: column({ gap: tok('space.lg') }) } }, [
        b.text('lead', 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } }),
        b.el('rows', 'div', { name: 'Rows', styles: ARCHIVE_ROWS }, [loop(b, 'each', { $archive: true }, [row])])
      ])
    ]);
    return [b.el('index', 'div', { name: o.name }, [list, closing(b, o.closing.heading, o.closing.lead)])];
  });
}

const ENQUIRY_LEAD = 'Tell us what is happening in the business. We reply by email, usually with a question or two, and suggest a call if it would help.';

const enquire = (b: B) => [b.link('enquire', pageLink('contact'), 'Discuss your business needs', 'primary', { name: 'Enquiry' })];

export const IT_SERVICE_ENTRY = entryLayout({
  id: 'it-services-service-entry',
  name: 'Service',
  description: 'A service page in the theme\'s record grammar: the title band, how it is delivered and who it suits at a glance with the enquiry action beside the text, the other services and the enquiry route at the end.',
  tags: ['service', 'it', 'managed services'],
  kicker: 'Service',
  back: { label: 'All services', collection: 'services' },
  rail: {
    heading: 'The service at a glance',
    facts: [
      { label: 'How it is delivered', field: 'field.delivery' },
      { label: 'Suits', field: 'field.suits' },
      { label: 'Typically covers', field: 'field.covers' }
    ],
    actions: enquire
  },
  related: { eyebrow: 'Also', heading: 'Other services', fields: { title: 'title', tag: 'field.delivery', description: 'excerpt', link: 'entryLink' } },
  close: { eyebrow: 'Talk to us', heading: 'Talk it through with us', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_SERVICE_ARCHIVE = recordArchive({
  id: 'it-services-service-archive',
  cue: 'See the service →',
  name: 'Services',
  description: 'A sentence on how the services fit together and a ruled row for each: its name and how it is delivered beside what it covers.',
  tags: ['service', 'it', 'index'],
  lead: 'Some are recurring, some are projects, and most businesses use more than one. Each page says what the service covers and where it stops.',
  tagField: 'field.delivery',
  detailField: 'field.covers',
  closing: { heading: 'Not sure which one you need?', lead: ENQUIRY_LEAD }
});

export const IT_PROJECT_ENTRY = entryLayout({
  id: 'it-services-project-entry',
  name: 'Project',
  description: 'A project page in the theme\'s record grammar: the title band, who it was for and what we did at a glance beside the lead picture and the account, other projects and the enquiry route at the end.',
  tags: ['project', 'case study', 'it'],
  kicker: 'Example project',
  back: { label: 'All projects', collection: 'projects' },
  rail: {
    heading: 'The project at a glance',
    facts: [
      { label: 'Example client', field: 'field.client' },
      { label: 'Sector', field: 'categories' },
      { label: 'The work', field: 'field.work' },
      { label: 'Engagement', field: 'field.engagement' }
    ],
    actions: enquire
  },
  picture: true,
  related: { eyebrow: 'More work', heading: 'Other projects', fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
  close: { eyebrow: 'Talk to us', heading: 'Facing something similar?', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_PROJECT_ARCHIVE = recordArchive({
  id: 'it-services-project-archive',
  cue: 'Read the project →',
  name: 'Projects',
  description: 'A sentence on what the examples are and a ruled row for each project: its picture at 3:2 beside its title, sector and summary.',
  tags: ['project', 'case study', 'it', 'index'],
  lead: 'Each project says what the situation was, what we did and what the work produced, without numbers we cannot stand behind.',
  tagField: 'categories',
  picture: true,
  closing: { heading: 'Facing something similar?', lead: ENQUIRY_LEAD }
});

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
