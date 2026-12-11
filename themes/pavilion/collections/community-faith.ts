/**
 * Collection layouts for the Cedar Community kit (docs/CONTENT.md): the page of one event, one group and one regular
 * gathering, and the Events index. They are built from the date-led entry family (dated.ts): an opening on the soft
 * ground with the way back, the title, and beside it the facts as one ruled panel with the next step directly under
 * it; then the picture and the text; then the previous and next entries as two ruled cards. The Events index is an
 * agenda: one ruled list, each row's date and place on a rail down the start edge.
 *
 * Every fact row hides when its field is empty, so an entry with no picture, no registration link or no named leader
 * is still a complete page. A fact row reads one custom field (`field.<name>`), so the layouts go with the collections
 * the kit declares (kits/community-faith.ts).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { action, agendaIntro, agendaList, entryBody, entryNeighbours, entryOpening, linkedTitle, phoneOrder } from './dated';

const EVENTS = { type: 'collection', target: '@collection:events' };
const GROUPS = { type: 'collection', target: '@collection:groups' };

/** The whole entry page: the opening with its facts and next step, the picture and text, and the neighbouring entries. */
function entryPage(
  b: ContentBuilder,
  opts: Omit<Parameters<typeof entryOpening>[1], 'actions'> & {
    neighbours: { newer: string; older: string; byTime?: boolean };
    actions: (b: ContentBuilder) => string[];
    details?: Parameters<typeof entryBody>[1];
  }
): string[] {
  const { neighbours, actions, details, ...opening } = opts;
  return [
    b.el('article', 'article', { name: 'Article' }, [
      entryOpening(b, { ...opening, actions: actions(b) }),
      entryBody(b, details),
      entryNeighbours(b, neighbours, neighbours.byTime)
    ])
  ];
}

export const EVENT_LAYOUT = collectionLayout(
  {
    id: 'community-faith-event',
    name: 'Event',
    description: 'An event: the way back to the events, its title, and beside it when it starts, where, when it finishes, who it is for and how to take part in a ruled panel with the next step under it; then its picture and text, and the events before and after it. Rows without a value hide; a registration link shows only when the event has one, and an event marked as past says so and leads to the events still to come.',
    tags: ['event', 'community', 'date', 'registration'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(b, {
      // An event's entry date is its day, so its neighbours are the events just before and after it in time.
      neighbours: { newer: 'Later event', older: 'Earlier event', byTime: true },
      back: { label: 'All events', link: EVENTS },
      eyebrow: { $entry: 'categories' },
      // A past event says so in words beside its title; its date stays in the facts as it was.
      status: [
        b.text('past', 'p', 'This event has taken place', {
          name: 'Past event',
          when: { $entry: 'field.past' } as never,
          styles: {
            alignSelf: 'start',
            paddingBlock: tok('space.2xs'),
            paddingInline: tok('space.sm'),
            radius: tok('radius.sm'),
            border: tok('border.default'),
            background: tok('color.surface'),
            textStyle: tok('text.small'),
            color: tok('color.muted'),
            fontWeight: 650
          }
        })
      ],
      factsName: 'Event details',
      facts: [
        // Local events: the time is the venue's own, said once beside the start.
        { label: 'Starts', field: 'field.starts', kind: 'time', suffix: 'local time at the venue' },
        { label: 'Where', field: 'field.place' },
        { label: 'Finishes', field: 'field.ends', kind: 'time' },
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'Taking part', field: 'field.registration' }
      ],
      // The registration link is the owner's real destination; without one there is no Register button, and the
      // Taking part row says how to come. A question for the organisers is always a link to the Contact page. Once
      // the event has taken place, the one next step is the events still to come.
      // The site header's button is the page's one filled action, so these are outlined.
      actions: (e) => [
        action(e, 'register', { $entry: 'field.destination' }, 'Register for this event', 'secondary', { name: 'Registration link', when: { $entry: 'field.destination' }, unless: { $entry: 'field.past' } }),
        action(e, 'ask', pageLink('contact'), 'Ask us about this event', 'secondary', { name: 'Ask about this event', unless: { $entry: 'field.past' } }),
        action(e, 'upcoming', EVENTS, 'See upcoming events', 'secondary', { name: 'Upcoming events', when: { $entry: 'field.past' } })
      ]
    })
);

export const GROUP_LAYOUT = collectionLayout(
  {
    id: 'community-faith-group',
    name: 'Group',
    description: 'A group: the way back to the groups, its title, and beside it who it is for, when and where it meets, what it costs and how to join in a ruled panel with a way to ask; then who leads it, its picture and text, and the other groups. Who leads it hides when no leader is named.',
    tags: ['group', 'community', 'meeting'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(b, {
      neighbours: { newer: 'Another group', older: 'Another group' },
      back: { label: 'All groups', link: GROUPS },
      eyebrow: { $entry: 'categories' },
      factsName: 'Group details',
      facts: [
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'Meets', field: 'field.meets' },
        { label: 'Where', field: 'field.place' },
        { label: 'Cost', field: 'field.cost' },
        { label: 'How to join', field: 'field.howToJoin' }
      ],
      // Who leads it is for once a visitor is interested; the opening keeps to what decides coming along.
      details: { heading: 'Who leads it', when: 'field.leader', facts: [{ label: 'Led by', field: 'field.leader', kind: 'rich' }] },
      actions: (e) => [action(e, 'ask', pageLink('contact'), 'Ask about this group', 'secondary', { name: 'Ask about this group' })]
    })
);

export const GATHERING_LAYOUT = collectionLayout(
  {
    id: 'community-faith-gathering',
    name: 'Regular gathering',
    description: 'A regular gathering: the way back to the gatherings, its title, and beside it when and where it happens, who it is for and what it costs in a ruled panel with a way to ask; then what to expect, getting in and who to ask first under Before you come, its picture and text, and the other gatherings.',
    tags: ['gathering', 'visit', 'community', 'schedule'],
    target: 'entry',
    kind: 'structured'
  },
  (b) =>
    entryPage(b, {
      neighbours: { newer: 'Another gathering', older: 'Another gathering' },
      back: { label: 'All gatherings', link: pageLink('gatherings') },
      eyebrow: 'Regular gathering',
      // What decides a visit beside the title; what to expect, access and who to ask under their own heading below.
      factsName: 'Gathering details',
      facts: [
        { label: 'When', field: 'field.schedule' },
        { label: 'Where', field: 'field.venue' },
        { label: 'Who it is for', field: 'field.audience' },
        { label: 'Cost', field: 'field.cost' }
      ],
      details: {
        heading: 'Before you come',
        facts: [
          { label: 'What to expect', field: 'field.expect' },
          { label: 'Getting in', field: 'field.access' },
          { label: 'Ask first', field: 'field.contact' }
        ]
      },
      actions: (e) => [action(e, 'ask', pageLink('contact'), 'Ask before you come', 'secondary', { name: 'Ask before you come' })]
    })
);

/**
 * The Events index: upcoming events, soonest first (the collection's archive settings), as an agenda. Each row's rail
 * carries the start written out and the place; beside it the category, the linked title and the summary. The
 * finishing time is on the event's own page.
 */
export const EVENTS_LAYOUT = collectionLayout(
  {
    id: 'community-faith-events',
    name: 'Events',
    description: 'The events index: a line of introduction, then every upcoming event in one ruled list, soonest first, each row with its date, time and place on a rail down the start edge and its category, linked title and summary beside them.',
    tags: ['events', 'agenda', 'calendar', 'community', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    agendaIntro(b, 'Everything coming up, soonest first, at local time where each event is held. Most events need no booking: each page says how to take part.'),
    agendaList(b, {
      name: 'Events',
      rail: [
        b.text('when', 'p', { $item: 'field.starts' }, { name: 'Starts', datetime: { $item: 'field.starts' }, when: { $item: 'field.starts' }, styles: { base: { fontWeight: 650, color: tok('color.text') }, ...phoneOrder(1, true) } }),
        b.text('where', 'p', { $item: 'field.place' }, { name: 'Where', when: { $item: 'field.place' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') }, ...phoneOrder(4) } })
      ],
      entry: [
        b.text('category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }, ...phoneOrder(3) } }),
        linkedTitle(b, 'title', 2),
        b.text('summary', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: tok('container.reading') }, ...phoneOrder(5, true) } })
      ]
    })
  ]
);

export const COMMUNITY_FAITH_COLLECTION_LAYOUTS: CollectionLayout[] = [EVENT_LAYOUT, GROUP_LAYOUT, GATHERING_LAYOUT, EVENTS_LAYOUT];
