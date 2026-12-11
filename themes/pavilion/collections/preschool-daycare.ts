/**
 * Collection layouts for the Little Oaks Early Learning kit (docs/CONTENT.md).
 *
 * - `preschool-age-group` (entry): one age group's page. A title band with the age range and breadcrumbs, the picture
 *   and the group's own text, then the practical-information panel read from the entry's `practical` list and an
 *   Arrange a visit action, then the neighbouring groups (younger, then older) as ruled cards. Every part reads the entry (`{ $entry: field }`),
 *   so an entry with no picture, no highlights or no practical rows still makes a clear page.
 * - `preschool-age-groups` (archive): the index at /age-groups/, one ruled card for each group (range, name, one
 *   sentence, a link), then a plain note on who sets the ranges and the visit action.
 */
import { item, tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout, PackNode } from '@catalogue/content';
import { STEP_ACROSS_ON_PHONE, entryNeighbours } from './dated';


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
        lead: 'The room, the routine and how settling in works. Hours, fees and group sizes are explained in full at a visit.',
        items: { $entry: 'field.practical' },
        actionLabel: 'Arrange a visit',
        actionLink: pageLink('contact')
      },
      { variant: { tone: 'muted' }, overrides: STEP_ACROSS_ON_PHONE }
    );
    // The neighbouring groups as two ruled cards, youngest to oldest (the kit dates the youngest group newest).
    const nav = entryNeighbours(b, { newer: 'Younger group', older: 'Older group' });
    return [intro, practical, about, nav];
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
    const summary = b.text('summary', 'p', item('excerpt'), { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: muted } });
    // The whole card is the group's link (as the programme cards are), so this is its cue, not a second link.
    const more = b.text('more', 'p', item('field.routeLabel'), {
      name: 'Group cue',
      when: { $item: 'field.routeLabel' },
      styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, marginBlockStart: 'auto', paddingBlockStart: tok('space.sm') } }
    });
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), flexGrow: 1 } } }, [range, title, summary, more]);
    const card = b.el(
      'card',
      'article',
      {
        name: 'Age group',
        link: item('entryLink') as never,
        styles: { base: { layout: 'stack', gap: tok('space.sm'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden', height: '100%' } }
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
    // The cards follow the index's own heading directly, as the other indexes' leads do.
    const section = b.el('entries', 'section', { name: 'Entries', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [row]);
    const note = b.place(
      'cta.banner',
      {
        eyebrow: '',
        heading: 'Not sure which group fits?',
        lead: 'Age ranges can overlap. Tell us your child’s age when you arrange a visit and we will talk it through with you.',
        primaryLabel: 'Arrange a visit',
        primaryLink: pageLink('contact')
      },
      { variant: { layout: 'band' } }
    );
    return [section, note];
  }
);

export const PRESCHOOL_DAYCARE_COLLECTION_LAYOUTS: CollectionLayout[] = [PRESCHOOL_AGE_GROUP_LAYOUT, PRESCHOOL_AGE_GROUPS_LAYOUT];
