/**
 * Collection layouts for the Little Oaks Early Learning kit (docs/CONTENT.md).
 *
 * - `preschool-age-group` (entry): one age group's page. A title band with the age range and breadcrumbs, the picture
 *   and the group's own text, then the practical-information panel read from the entry's `practical` list and an
 *   Arrange a visit action, then links to the neighbouring groups. Every part reads the entry (`{ $entry: field }`),
 *   so an entry with no picture, no highlights or no practical rows still makes a clear page.
 * - `preschool-age-groups` (archive): the index at /age-groups/, one ruled card for each group (range, name, one
 *   sentence, a link), then a plain note on who sets the ranges and the visit action.
 */
import { item, tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout, PackNode } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The page width the index sits in, centred (as the Builder's own starter archive does). */
const WIDTH = { maxWidth: tok('container.content'), marginInline: 'auto', width: 'fill' } as const;

export const PRESCHOOL_AGE_GROUP_LAYOUT = collectionLayout(
  {
    id: 'preschool-age-group',
    name: 'Age group',
    description: 'An age group page: its range and name, a picture and text, the practical-information panel, an Arrange a visit action and links to the other groups.',
    tags: ['preschool', 'daycare', 'age group', 'nursery', 'room'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const intro = b.place('intro.page', {
      eyebrow: { $entry: 'field.ageRange' },
      heading: { $entry: 'title' },
      lead: { $entry: 'excerpt' },
      showBreadcrumbs: true
    });
    const about = b.place('content.media', {
      eyebrow: { $entry: 'field.roomName' },
      heading: 'About this group',
      body: { $entry: 'body' },
      points: { $entry: 'field.highlights' },
      image: { $entry: 'featuredImage' },
      actionLabel: '',
      linkLabel: ''
    });
    const practical = b.place(
      'info.panel',
      {
        eyebrow: '',
        heading: 'Practical information',
        lead: 'Hours, fees and group sizes are set by the provider. Where one is not filled in yet, ask when you arrange a visit.',
        items: { $entry: 'field.practical' },
        actionLabel: 'Arrange a visit',
        actionLink: pageLink('contact')
      },
      { variant: { tone: 'muted' } }
    );
    const nav = b.el('more', 'nav', { name: 'Previous and next group', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'more-row',
        'div',
        {
          name: 'Links',
          collapseEmpty: true,
          styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default'), ...WIDTH } }
        },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous group', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next group', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);
    return [intro, about, practical, nav];
  }
);

export const PRESCHOOL_AGE_GROUPS_LAYOUT = collectionLayout(
  {
    id: 'preschool-age-groups',
    name: 'Age groups index',
    description: 'The age groups index: one ruled card for each group with its range, name, a sentence and a link, then a note and an Arrange a visit action.',
    tags: ['preschool', 'daycare', 'age group', 'nursery', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const muted = { color: tok('color.muted') };
    const picture = b.image('picture', { $item: 'featuredImage' } as never, {
      name: 'Picture',
      when: { $item: 'featuredImage' },
      styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.sm') } }
    });
    const range = b.text('range', 'p', item('field.ageRange'), {
      name: 'Age range',
      when: { $item: 'field.ageRange' },
      styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }
    });
    const title = b.text('title', 'h2', item('title'), {
      name: 'Name',
      styles: { base: { textStyle: tok('text.h3') } }
    });
    (b.nodes[title] as { link?: unknown }).link = item('entryLink');
    const summary = b.text('summary', 'p', item('excerpt'), { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: muted } });
    const more = b.link('more', item('entryLink'), item('field.routeLabel'), 'link', { name: 'Group link', when: { $item: 'field.routeLabel' } });
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') } } }, [range, title, summary, more]);
    const card = b.el(
      'card',
      'article',
      {
        name: 'Age group',
        styles: { base: { layout: 'stack', gap: tok('space.sm'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden' } }
      },
      [picture, words]
    );
    const loop = 'groups-loop';
    b.nodes[loop] = { id: loop, kind: 'repeat', name: 'Age groups on this page', list: { $archive: true }, children: [card] } as unknown as PackNode & never;
    const row = b.el(
      'row',
      'div',
      { name: 'Age groups', styles: { base: { layout: 'grid', columns: 3, gap: tok('space.xl'), ...WIDTH }, tablet: { columns: 2 }, phone: { columns: 1 } } },
      [loop]
    );
    const section = b.el('entries', 'section', { name: 'Entries', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [row]);
    const note = b.place(
      'cta.banner',
      {
        eyebrow: '',
        heading: 'Not sure which group fits?',
        lead: 'Age ranges are set by the provider and groups can overlap. Tell us your child’s age when you arrange a visit and we will talk it through with you.',
        primaryLabel: 'Arrange a visit',
        primaryLink: pageLink('contact')
      },
      { variant: { tone: 'muted', layout: 'start' } }
    );
    return [section, note];
  }
);

export const PRESCHOOL_DAYCARE_COLLECTION_LAYOUTS: CollectionLayout[] = [PRESCHOOL_AGE_GROUP_LAYOUT, PRESCHOOL_AGE_GROUPS_LAYOUT];
