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
import { entryLayout } from './entry';

type B = ContentBuilder;

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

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

/** The closing band of a record page: the one enquiry route. */
function closing(b: B, heading: string, lead: string): string {
  return b.place(
    'cta.banner',
    { note: 'We reply by email.', eyebrow: 'Talk to us', heading, lead, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact'), secondaryLabel: '' },
    { variant: { tone: 'brand' } }
  );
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
  name: 'Services',
  description: 'A sentence on how the services fit together and a ruled row for each: its name and how it is delivered beside what it covers.',
  tags: ['service', 'it', 'index'],
  heading: 'Five services, from daily support to a written plan',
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
  name: 'Projects',
  description: 'A sentence on what the examples are and a ruled row for each project: its picture at 3:2 beside its title, sector and summary.',
  tags: ['project', 'case study', 'it', 'index'],
  heading: 'Three examples of the work, described as it happened',
  lead: 'Each project says what the situation was, what we did and what the work produced, without numbers we cannot stand behind.',
  tagField: 'categories',
  picture: true,
  closing: { heading: 'Facing something similar?', lead: ENQUIRY_LEAD }
});

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
