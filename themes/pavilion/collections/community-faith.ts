/**
 * Collection layouts for the Cedar Community kit (docs/CONTENT.md): the page of one event, one group and one regular
 * gathering. Each is a header band (category, title, summary) over one ruled panel of facts (when, where, who it is for,
 * how to join, cost), then the entry's picture and text in a reading column, then links to the neighbouring entries.
 *
 * Every fact row hides when its field is empty, so an entry with no picture, no registration link or no named leader
 * is still a complete page. A fact row reads one custom field (`field.<name>`), so the layouts go with the collections
 * the kit declares (kits/community-faith.ts).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short the link text is. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

type Fact = {
  /** Row label, such as "When". */
  label: string;
  /** The entry field the value reads: `field.<name>`. */
  field: string;
  /** `time`: the value is a date field, so it is a <time> with its stored value; `rich`: a reference's linked titles. */
  kind?: 'time' | 'rich';
  /** The field the row's presence follows when it is not the value's own (a reference's IDs, not its titles). */
  when?: string;
};

/** One ruled panel of fact rows: a hairline between rows is the 1px gap over the border colour. */
function factsPanel(b: ContentBuilder, key: string, name: string, facts: Fact[]): string {
  const rows = facts.map((f, i) => {
    const id = `${key}-${i}`;
    const value =
      f.kind === 'rich'
        ? b.rich(`${id}-value`, { $entry: `${f.field}.links` }, { name: f.label, styles: { customCss: 'flex: 3 1 16rem; min-width: 0' } })
        : b.text(`${id}-value`, 'p', { $entry: f.field }, {
            name: f.label,
            ...(f.kind === 'time' ? { datetime: { $entry: f.field } } : {}),
            styles: { customCss: 'flex: 3 1 16rem; min-width: 0; margin: 0' }
          });
    const label = b.text(`${id}-label`, 'p', f.label, {
      name: `${f.label} label`,
      styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'flex: 1 1 9rem; margin: 0; font-weight: 650' }
    });
    return b.el(
      id,
      'div',
      {
        name: `${f.label} row`,
        collapseEmpty: true,
        styles: {
          base: {
            layout: 'row',
            wrap: true,
            columnGap: tok('space.lg'),
            rowGap: tok('space.2xs'),
            paddingBlock: tok('space.md'),
            paddingInline: tok('space.lg'),
            background: tok('color.surface')
          }
        },
        when: { $entry: f.when ?? f.field }
      },
      [label, value]
    );
  });
  return b.el(
    key,
    'div',
    {
      name,
      collapseEmpty: true,
      styles: {
        base: {
          layout: 'stack',
          gap: '1px',
          width: 'fill',
          background: tok('color.border'),
          border: tok('border.default'),
          radius: tok('radius.md'),
          customCss: 'overflow: hidden'
        }
      }
    },
    rows
  );
}

/** The whole entry page, from the header band to the previous/next links. `extra` (the next step) follows the facts. */
function entryPage(
  b: ContentBuilder,
  facts: Fact[],
  opts: { factsName: string; extra?: (b: ContentBuilder) => string[] }
): string[] {
  const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
  const band = b.el(
    'header',
    'header',
    { name: 'Header band', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } },
    [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } })
      ])
    ]
  );
  const panel = b.el('facts', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('facts-column', 'div', { name: 'Facts column', collapseEmpty: true, styles: { base: column({ gap: tok('space.lg') }) } }, [
      factsPanel(b, 'facts-panel', opts.factsName, facts),
      ...(opts.extra ? opts.extra(b) : [])
    ])
  ]);
  const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } }),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
    ])
  ]);
  const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el(
      'more-row',
      'div',
      { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } },
      [
        b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
        b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
      ]
    )
  ]);
  return [b.el('article', 'article', { name: 'Article' }, [band, panel, content, nav])];
}

export const EVENT_LAYOUT = collectionLayout(
  {
    id: 'community-faith-event',
    name: 'Event',
    description: 'An event: its date and time, place, who it is for and how to take part in a ruled panel, then its picture and text. Rows without a value hide, and a registration link shows only when the event has one.',
    tags: ['event', 'community', 'date', 'registration'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(
      b,
      [
        { label: 'When', field: 'field.starts', kind: 'time' },
        { label: 'Finishes', field: 'field.ends', kind: 'time' },
        { label: 'Where', field: 'field.place' },
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'Taking part', field: 'field.registration' }
      ],
      {
        factsName: 'Event details',
        // The registration link is the owner's real destination; without one nothing shows, and the row above says so.
        // Either way the page ends on a next step: a question for the organisers is always a link to the Contact page.
        extra: (e) => [
          e.el('next-step', 'div', { name: 'Next step', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md'), align: 'center' } } }, [
            e.link('register', { $entry: 'field.destination' }, 'Register for this event', 'primary', { name: 'Registration link', when: { $entry: 'field.destination' }, styles: { customCss: TAP_TARGET } }),
            e.link('ask', pageLink('contact'), 'Ask us about this event', 'secondary', { name: 'Ask about this event', styles: { customCss: TAP_TARGET } })
          ])
        ]
      }
    )
);

export const GROUP_LAYOUT = collectionLayout(
  {
    id: 'community-faith-group',
    name: 'Group',
    description: 'A group: who it is for, when and where it meets, what it costs, how to join and who leads it, in a ruled panel, then its picture and text. The leader row hides when no leader is named.',
    tags: ['group', 'community', 'meeting'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(
      b,
      [
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'When it meets', field: 'field.meets' },
        { label: 'Where', field: 'field.place' },
        { label: 'Cost', field: 'field.cost' },
        { label: 'How to join', field: 'field.howToJoin' },
        { label: 'Led by', field: 'field.leader', kind: 'rich' }
      ],
      { factsName: 'Group details' }
    )
);

export const GATHERING_LAYOUT = collectionLayout(
  {
    id: 'community-faith-gathering',
    name: 'Regular gathering',
    description: 'A regular gathering: when and where it happens, who it is for, what to expect, access and how to ask, in a ruled panel, then its picture and text.',
    tags: ['gathering', 'visit', 'community', 'schedule'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(
      b,
      [
        { label: 'When', field: 'field.schedule' },
        { label: 'Where', field: 'field.venue' },
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'What to expect', field: 'field.expect' },
        { label: 'Getting in', field: 'field.access' },
        { label: 'Cost', field: 'field.cost' },
        { label: 'Ask first', field: 'field.contact' }
      ],
      { factsName: 'Gathering details' }
    )
);

export const COMMUNITY_FAITH_COLLECTION_LAYOUTS: CollectionLayout[] = [EVENT_LAYOUT, GROUP_LAYOUT, GATHERING_LAYOUT];
