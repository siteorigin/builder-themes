/**
 * Cedar Community. An event opens with its date, a recurring meeting with the room ready for visitors.
 * The Events and Groups indexes use the agendas in dated.ts.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { ROW, TAP_TARGET, action, agendaIntro, agendaList, agendaPanel, emptyNote, entryNeighbours, linkedTitle, phoneOrder } from './dated';

const EVENTS = { type: 'collection', target: '@collection:events' };
const GROUPS = { type: 'collection', target: '@collection:groups' };

/**
 * What an event asks of whoever reads its notice, on the notice's own two columns: how to take part, as large as a
 * heading, over its one next step; and beside it what the event is, with who it is for under the text.
 *
 * The registration link is the owner's real destination; without one there is no Register button, and the taking-part
 * words say how to come. A question is always a link to the Contact page: the button while it is the only step, the
 * quieter route beside Register. Once the event has taken place, the one next step is the events still to come.
 */
function invitation(b: ContentBuilder): string {
  const ASK = 'Ask us about this event';
  const taking = b.el('taking-part', 'section', { name: 'Taking part', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start' } } }, [
    b.text('registration', 'h2', { $entry: 'field.registration' }, { name: 'Taking part', when: { $entry: 'field.registration' }, unless: { $entry: 'field.past' } as never, styles: { textStyle: tok('text.h3'), color: tok('color.brand') } } as never),
    b.el('steps', 'div', { name: 'Next step', styles: { base: { layout: 'row', wrap: true, align: 'center', gap: tok('space.md') } } }, [
      action(b, 'register', { $entry: 'field.destination' }, 'Register for this event', 'primary', { name: 'Registration link', when: { $entry: 'field.destination' }, unless: { $entry: 'field.past' } }),
      b.el('ask-either', 'div', { name: ASK, unless: { $entry: 'field.past' } as never, styles: { base: { customCss: 'display: contents' } } }, [
        b.link('ask-route', pageLink('contact'), ASK, 'link', { name: ASK, when: { $entry: 'field.destination' } as never, styles: { fontWeight: 650, customCss: TAP_TARGET } } as never),
        action(b, 'ask', pageLink('contact'), ASK, 'primary', { name: ASK, unless: { $entry: 'field.destination' } })
      ]),
      action(b, 'upcoming', EVENTS, 'See upcoming events', 'primary', { name: 'Upcoming events', when: { $entry: 'field.past' } })
    ])
  ]);
  const about = b.el('about', 'div', { name: 'About the event', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), maxWidth: tok('container.reading') } } }, [
    b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } }),
    b.text('audience', 'p', { $entry: 'field.audience' }, { name: 'Who it is for', when: { $entry: 'field.audience' }, unless: { $entry: 'field.past' } as never, styles: { fontWeight: 650 } } as never)
  ]);
  return b.el('invitation', 'div', { name: 'Invitation', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('invitation-width', 'div', { name: 'Width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: var(--so-space-2xl)' }, phone: { customCss: 'grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl)' } } }, [taking, about])
  ]);
}

export const EVENT_LAYOUT = collectionLayout(
  {
    id: 'community-faith-event',
    name: 'Event',
    description: 'An event as the notice by the door: its day on a large calendar leaf, the title, time and place beside it and its picture across the foot; then how to take part with the next step, beside what the event is and who it is for, and the events before and after it. A registration link shows only when the event has one, and an event marked as past says so on the leaf and leads to the events still to come.',
    tags: ['event', 'community', 'date', 'registration'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      // A past event says so on the leaf; its date stays as it was.
      b.place('hero.notice', {
        backLabel: 'All events',
        backLink: EVENTS,
        eyebrow: { $entry: 'categories' },
        heading: { $entry: 'title' },
        date: { $entry: 'field.starts' },
        ends: { $entry: 'field.ends' },
        place: { $entry: 'field.place' },
        past: { $entry: 'field.past' },
        image: { $entry: 'featuredImage' }
      }),
      invitation(b),
      // An event's entry date is its day, so its neighbours are the events just before and after it in time.
      entryNeighbours(b, { newer: 'Later event', older: 'Earlier event' }, true)
    ]),
    b.place(
      'cta.banner',
      { eyebrow: 'Every week', heading: 'Come on a Sunday too', lead: 'The weekly gathering runs from 10:30 to 11:45 am, with tea and coffee afterwards.', primaryLabel: 'See the gatherings', primaryLink: pageLink('gatherings'), secondaryLabel: '', secondaryLink: { type: 'none', target: '' } },
      { variant: { layout: 'band' } }
    )
  ]
);

/**
 * What it is like to come along. Under the photograph, a short invitation in the margin of the account.
 * Either column can stand alone. Keep the leader's name in the sentence, so a removed contact leaves no stub.
 */
function visit(b: ContentBuilder, group: boolean): string {
  const lead = group ? 'field.audience' : 'field.expect';
  const introduction = b.el('introduction', 'div', {
    name: group ? 'Who comes' : 'What to expect',
    collapseEmpty: true,
    styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'flex: 4 1 17rem; min-width: 0' } }
  }, [
    b.text('welcome', 'p', { $entry: lead }, {
      name: group ? 'Who comes' : 'What to expect',
      when: { $entry: lead },
      styles: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'text-wrap: pretty' }
    }),
    b.text('cost', 'p', { $entry: 'field.cost' }, { name: 'Cost', when: { $entry: 'field.cost' }, styles: { fontWeight: 650 } })
  ]);
  const account = b.el('account', 'div', {
    name: 'About the meeting',
    collapseEmpty: true,
    styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'flex: 7 1 26rem; min-width: 0; max-width: 30em', textStyle: tok('text.lead') } }
  }, [
    b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
    ...(group ? [
      b.el('host', 'p', { name: 'Group leader', when: { $entry: 'field.leader' } as never }, [
        b.text('leader', 'span', { $entry: 'field.leader' }, { name: 'Name', styles: { fontWeight: 650 } }),
        b.text('leads', 'span', ' leads this group.', { name: 'Role' })
      ])
    ] : [
      b.text('access', 'p', { $entry: 'field.access' }, { name: 'Getting in', when: { $entry: 'field.access' }, styles: { textStyle: tok('text.body') } }),
      b.text('contact', 'p', { $entry: 'field.contact' }, { name: 'Questions', when: { $entry: 'field.contact' }, styles: { textStyle: tok('text.body') } })
    ])
  ]);
  return b.el('visit', 'div', {
    name: 'Visiting',
    collapseEmpty: true,
    styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } }
  }, [
    b.el('visit-width', 'div', {
      name: 'Reading width',
      collapseEmpty: true,
      styles: {
        base: { marginInline: 'auto', customCss: 'max-width: 860px; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--so-space-lg) var(--so-space-2xl)' }
      }
    }, [introduction, account])
  ]);
}

export const GROUP_LAYOUT = collectionLayout(
  {
    id: 'community-faith-group',
    name: 'Group',
    description: 'An illustrated invitation with meeting times, room, enquiry link and how to join. The photograph leads into who comes, any cost, what happens and the name of the leader when there is one.',
    tags: ['group', 'community', 'meeting'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      b.place('hero.circle', {
        backLabel: 'All groups',
        backLink: GROUPS,
        heading: { $entry: 'title' },
        schedule: { $entry: 'field.meets' },
        place: { $entry: 'field.place' },
        arrangement: { $entry: 'field.arrangement' },
        actionLabel: 'Ask about this group',
        actionLink: pageLink('contact'),
        invitation: { $entry: 'field.howToJoin' },
        image: { $entry: 'featuredImage' }
      }),
      visit(b, true),
      entryNeighbours(b, { newer: 'Another group', older: 'Another group' }, false, 'centred')
    ]),
    b.place('cta.banner', {
      eyebrow: 'Find your own', heading: 'See every group', lead: 'Each one says who it is for, when it meets and whether to ask first.',
      primaryLabel: 'All groups', primaryLink: GROUPS, secondaryLabel: '', secondaryLink: { type: 'none', target: '' }
    }, { variant: { layout: 'band' } })
  ]
);

export const GATHERING_LAYOUT = collectionLayout(
  {
    id: 'community-faith-gathering',
    name: 'Regular gathering',
    description: 'An illustrated invitation with the regular time and place, who can come and a way to ask a question. Below the picture, visitors can read what to expect, any cost, how to get in and who to contact.',
    tags: ['gathering', 'visit', 'community', 'schedule'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      b.place('hero.circle', {
        backLabel: 'All gatherings',
        backLink: pageLink('gatherings'),
        heading: { $entry: 'title' },
        schedule: { $entry: 'field.schedule' },
        place: { $entry: 'field.venue' },
        arrangement: { $entry: 'field.arrangement' },
        actionLabel: 'Ask before you come',
        actionLink: pageLink('contact'),
        invitation: { $entry: 'field.audience' },
        image: { $entry: 'featuredImage' }
      }),
      visit(b, false),
      entryNeighbours(b, { newer: 'Another gathering', older: 'Another gathering' }, false, 'centred')
    ]),
    b.place('cta.banner', {
      eyebrow: 'Coming alone?', heading: 'Someone can meet you at the door', lead: 'Tell us which gathering you are coming to, and a welcomer will look out for you.',
      primaryLabel: 'Tell us you are coming', primaryLink: pageLink('contact'), secondaryLabel: 'Find the entrance', secondaryLink: pageLink('visit')
    }, { variant: { layout: 'band' } })
  ]
);

/** The events still to come, as the index lists them: from today on, leaving out any the owner has marked as over. */
const UPCOMING = [
  { field: 'field.starts', op: 'gte', value: 'today' },
  { field: 'field.past', op: 'ne', value: true }
];

/** An event row's parts, for the upcoming list and the past one (`p` keeps their node IDs apart). */
function eventRow(b: ContentBuilder, p: string, level: 'h2' | 'h3') {
  // One that is over keeps its linked title and steps back in the rest, so it never reads as a date to come to.
  const over = p !== '';
  return {
    rail: [
      b.text(`${p}when`, 'p', { $item: 'field.starts' }, { name: 'Starts', datetime: { $item: 'field.starts' }, when: { $item: 'field.starts' }, styles: { base: over ? { textStyle: tok('text.small'), color: tok('color.muted') } : { fontWeight: 650, color: tok('color.text') }, ...phoneOrder(ROW.date, true) } }),
      b.text(`${p}where`, 'p', { $item: 'field.place' }, { name: 'Where', when: { $item: 'field.place' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') }, ...phoneOrder(ROW.place, true) } })
    ],
    entry: [
      b.text(`${p}category`, 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }, ...phoneOrder(ROW.label, true) } }),
      linkedTitle(b, `${p}title`, ROW.title, level),
      b.text(`${p}summary`, 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.summary, true) } }),
      // Each event's own answer to whether to book, as on Home.
      b.text(`${p}taking-part`, 'p', { $item: 'field.registration' }, { name: 'Taking part', when: { $item: 'field.registration' }, styles: { base: { textStyle: tok('text.small'), ...(over ? { color: tok('color.muted') } : { fontWeight: 650, color: tok('color.text') }), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.closing, true) } })
    ]
  };
}

/**
 * The Events index: upcoming events, soonest first (the collection's archive settings), as an agenda. Each row's rail
 * carries the start written out and the place; beside it the category, the linked title, the summary and how to take
 * part. The finishing time is on the event's own page. While nothing is coming up it says so; under the agenda, the
 * most recent events that have taken place, so their pages stay reachable.
 */
export const EVENTS_LAYOUT = collectionLayout(
  {
    id: 'community-faith-events',
    name: 'Events',
    description: 'The events index: a line of introduction, then every upcoming event in one ruled list, soonest first, each row with its date, time and place on a rail down the start edge and its category, linked title, summary and how to take part beside them; a sentence while nothing is coming up; then the three most recent past events.',
    tags: ['events', 'agenda', 'calendar', 'community', 'index'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const upcoming = eventRow(b, '', 'h2');
    const past = eventRow(b, 'past-', 'h3');
    // Past by its date, so an event nobody has marked over still reaches this list once its day has gone.
    const PAST = { collectionId: 'events', where: [{ field: 'field.starts', op: 'lt', value: 'today' }] };
    const recent = b.el('past', 'section', { name: 'Past events', styles: { base: { paddingBlockEnd: tok('space.section'), paddingInline: tok('container.gutter') } } }, [
      b.el('past-width', 'div', { name: 'Past events width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'stack', gap: tok('space.md') } } }, [
        // Every kind: a category's archive draws this layout too, and a list cannot ask which category it is on.
        b.text('past-heading', 'h2', 'Recent events of every kind', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        agendaPanel(b, {
          prefix: 'past-',
          name: 'Recent events',
          source: { $query: { ...PAST, sort: [{ field: 'field.starts', direction: 'desc' }], limit: 3 } },
          empty: 'None yet. An event is listed here once its day has gone.',
          ...past
        })
      ])
    ]);
    return [
      agendaIntro(b, 'Everything coming up, soonest first, at local time where each event is held. Most events need no booking: each one says how to take part.'),
      emptyNote(b, 'none', { collectionId: 'events', where: UPCOMING }, 'Nothing is planned just now. New dates are added here as soon as they are set; ask us if you would like to hear about them.'),
      agendaList(b, { name: 'Events', railWidth: '13rem', picture: true, ...upcoming }),
      recent,
      b.place(
        'cta.banner',
        {
          eyebrow: 'Never been before?',
          heading: 'Sunday is the easiest place to start',
          lead: 'Come at 10:30, sit where you like and stay for tea. Nobody will ask you to do anything.',
          primaryLabel: 'See the gatherings',
          primaryLink: pageLink('gatherings'),
          secondaryLabel: '',
          secondaryLink: { type: 'none', target: '' }
        },
        { variant: { layout: 'band' } }
      )
    ];
  }
);

/**
 * The Groups index: every group in one ruled list, the rail carrying when and where it meets, beside it who it is
 * for, the linked title and the summary; a sentence while there are none; and a closing invitation to ask.
 */
export const GROUPS_LAYOUT = collectionLayout(
  {
    id: 'community-faith-groups',
    name: 'Groups',
    description: 'The groups index: a line of introduction, then every group in one ruled list, each row with when and where it meets on a rail down the start edge and its category, linked title, who it is for and summary beside them, then a closing invitation to ask.',
    tags: ['groups', 'community', 'index', 'meetings'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    agendaIntro(b, 'Small groups that meet through the week. Each one says who it is for, when it meets and how to join; most need no booking.'),
    emptyNote(b, 'none', { collectionId: 'groups' }, 'No groups are listed just now. Ask us about starting one, or about the weekly gathering.'),
    agendaList(b, {
      name: 'Groups',
      railWidth: '13rem',
      picture: true,
      rail: [
        b.text('meets', 'p', { $item: 'field.meets' }, { name: 'When it meets', when: { $item: 'field.meets' }, styles: { base: { fontWeight: 650, color: tok('color.text') }, ...phoneOrder(ROW.date, true) } }),
        b.text('where', 'p', { $item: 'field.place' }, { name: 'Where', when: { $item: 'field.place' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') }, ...phoneOrder(ROW.place, true) } })
      ],
      entry: [
        b.text('category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }, ...phoneOrder(ROW.label, true) } }),
        linkedTitle(b, 'title'),
        b.text('audience', 'p', { $item: 'field.audience' }, { name: 'Who it is for', when: { $item: 'field.audience' }, styles: { base: { textStyle: tok('text.small'), fontWeight: 650, color: tok('color.text') }, ...phoneOrder(ROW.people, true) } }),
        b.text('summary', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.summary, true) } }),
        b.text('joining', 'p', { $item: 'field.howToJoin' }, { name: 'How to join', when: { $item: 'field.howToJoin' }, styles: { base: { textStyle: tok('text.small'), fontWeight: 650, color: tok('color.text'), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.closing, true) } })
      ]
    }),
    b.place(
      'cta.banner',
      {
        eyebrow: 'Not sure where to start?',
        heading: 'Ask us which group fits',
        lead: 'Tell us a little about yourself, and we will suggest a group, or the Sunday gathering, to try first.',
        primaryLabel: 'Ask about the groups',
        primaryLink: pageLink('contact')
      },
      { variant: { layout: 'band' } }
    )
  ]
);

export const COMMUNITY_FAITH_COLLECTION_LAYOUTS: CollectionLayout[] = [EVENT_LAYOUT, GROUP_LAYOUT, GATHERING_LAYOUT, EVENTS_LAYOUT, GROUPS_LAYOUT];
