/**
 * Collection layouts for the Common Ground Forum kit (docs/CONTENT.md): the session page, the programme (the sessions'
 * index) and the speaker page and index. They are built from elements bound to the entry (`{ $entry }`) or to the
 * row of a loop (`{ $item }`), on the theme's tokens, so a session reads like the rest of the site's ruled panels.
 *
 * Relations. A session names its speakers through a reference field. The Builder has no reverse relation, and a
 * reference gives only its entries' titles (docs/builder-gaps.md, "Reverse relations in entry layouts"), so a session
 * also keeps its speakers' introductions and a speaker their sessions, as lists of their own.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { ENTRY_COLUMNS, ENTRY_COLUMNS_PHONE, entryListPanel, OPENING, OPENING_INK, OPENING_LINK, ROW, TAP_TARGET, action, agendaIntro, agendaList, emptyNote, entryBody, entryOpening, entryReturn, linkedTitle, phoneOrder } from './dated';

/** Dates and times use tabular numerals (BRIEF.md). */
const TABULAR = 'font-variant-numeric: tabular-nums';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

/** The programme, and one track's sessions (the sessions' archive of one track). */
const PROGRAMME = { type: 'collection', target: '@collection:sessions' } as const;
const trackLink = (term: string) => ({ type: 'collection', target: '@collection:sessions', term: { taxonomy: 'categories', id: term } }) as const;

/** The forum's time zone, said once beside every time (the sessions' times are stored in it). */
const ZONE = 'Central European Time (CET)';

/** The forum's people, in the order their names sort. */
const ALL_SPEAKERS = { collectionId: 'speakers', sort: [{ field: 'title', direction: 'asc' }] };
const SPEAKER_FIELDS = { name: 'title', role: 'field.organisation', bio: 'excerpt', portrait: 'featuredImage', link: 'entryLink' };

/** The next step every page of the programme ends on. */
const comeAlong = (b: ContentBuilder): string =>
  b.place(
    'cta.banner',
    {
      eyebrow: '',
      heading: 'Come for a day, or for both',
      lead: 'The Register page has the days, the hours and what to bring. The venue page says how to get here.',
      primaryLabel: 'Registration details',
      primaryLink: pageLink('register'),
      secondaryLabel: 'Venue and travel',
      secondaryLink: pageLink('venue')
    },
    { variant: { layout: 'band' } }
  );

/** The people who lead a session, beside its description: a portrait, the name (its page's link), role and organisation. */
const speakersPanel = (b: ContentBuilder): string =>
  entryListPanel(b, {
    key: 'led-by',
    heading: 'Led by',
    field: 'field.introductions',
    rowLayout: 'row',
    row: [
      b.image('led-by-portrait', { $item: 'portrait' } as never, {
        name: 'Portrait',
        when: { $item: 'portrait' } as never,
        styles: { aspectRatio: '1 / 1', objectFit: 'cover', radius: tok('radius.sm'), customCss: 'flex: none; width: clamp(5.5rem, 10vw, 8.5rem)' }
      }),
      b.el('led-by-who', 'div', { name: 'Who', styles: { base: { layout: 'stack', gap: tok('space.2xs'), customCss: 'flex: 1 1 0; min-width: 0' } } }, [
        b.link('led-by-name', { $item: 'link' } as never, { $item: 'name' } as never, 'link', { name: 'Name', styles: { textStyle: tok('text.h4'), customCss: TAP_TARGET } }),
        b.text('led-by-role', 'p', { $item: 'role' }, { name: 'Role', when: { $item: 'role' }, styles: { textStyle: tok('text.small'), color: tok('color.text'), fontWeight: 650 } }),
        b.text('led-by-organisation', 'p', { $item: 'organisation' }, { name: 'Organisation', when: { $item: 'organisation' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ]
  });

/**
 * The other sessions of this one's track, in time order, each with its day, time, people and room. A query cannot read
 * the entry's own track, so there is one list for each and the page shows the one it belongs to (a condition
 * compares the track's label, a query its ID).
 */
const moreOfTheTrack = (b: ContentBuilder): string[] =>
  (
    [
      ['community-practice', 'Community practice', 'More on community practice'],
      ['shared-spaces', 'Shared spaces', 'More on shared spaces']
    ] as const
  ).map(([term, label, heading]) => {
    const list = b.place(
      'content.schedule',
      { eyebrow: '', heading, lead: '', items: [], actionLabel: 'Full programme', actionLink: PROGRAMME },
      { id: `more-${term}`, variant: { tone: 'muted' } }
    );
    (b.nodes[list] as unknown as { listSources: unknown }).listSources = {
      items: {
        query: { collectionId: 'sessions', where: [{ field: 'terms.categories', op: 'eq', value: term }], sort: [{ field: 'field.start', direction: 'asc' }], excludeCurrent: true, limit: 4 },
        fields: { day: 'field.start', time: 'field.start', length: 'field.duration', title: 'title', link: 'entryLink', people: 'field.speakers', details: 'excerpt', place: 'field.room' },
        empty: ''
      }
    };
    return b.el(`more-${term}-group`, 'div', { name: heading, when: { ref: { $entry: 'terms.categories' }, eq: label } as never }, [list]);
  });

/**
 * One session: the way back to the programme, the track and title, and beside them when, in which time zone, how
 * long, which room and who speaks (each speaker a link) in a ruled panel, with Register and the venue directly under
 * it; then the description beside the people who lead it, the other sessions of its
 * track, a way back to the whole programme and how to come.
 */
const SESSION_LAYOUT = collectionLayout(
  {
    id: 'conference-session',
    name: 'Conference session',
    description: 'A session of a programme: the way back to the programme, its track and title, and beside them a ruled panel of when (with the time zone), how long, which room and who speaks (each speaker a link) with the registration details and the venue under it; then the description, and a way back to the whole programme.',
    tags: ['conference', 'session', 'talk', 'programme', 'agenda', 'event'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('article', 'article', { name: 'Session' }, [
      entryOpening(b, {
        back: { label: 'Programme', link: PROGRAMME },
        eyebrow: { $entry: 'categories' },
        factsName: 'Session details',
        facts: [
          { label: 'Starts', field: 'field.start', kind: 'time', suffix: 'CET' },
          { label: 'Length', field: 'field.duration' },
          { label: 'Room', field: 'field.room' },
          { label: 'Speakers', field: 'field.speakers', kind: 'rich' }
        ],
        // The forum's Register page says honestly whether ticketing is open yet, so the action promises details, not a
        // ticket. It is the header's Register under another name, so it is outlined: the header's stays the one filled
        // action on the page. The venue is a quieter link beside it.
        actions: [
          action(b, 'register', pageLink('register'), 'Registration details', 'secondary', { name: 'Registration details' }),
          b.link('venue', pageLink('venue'), 'Venue and travel', 'link', { name: 'Venue and travel', styles: { color: OPENING_LINK, fontWeight: 650, customCss: TAP_TARGET } })
        ],
        note: 'Check the Register page for ticketing updates.'
      }),
      entryBody(b, undefined, speakersPanel(b)),
      // Not previous and next: the Builder orders sessions of one day by title, not by time.
      ...moreOfTheTrack(b)
    ]),
    comeAlong(b)
  ]
);

/**
 * The programme: every session in time order (the collection sorts them by start), as an agenda. The Builder draws
 * the page's heading (Programme, or the track's name on a track's page); under it a line of introduction with the
 * time zone and the routes to each track, then one ruled list. Each row's rail carries the start written out and the
 * room and length; beside it the track, the linked title, the speakers and the summary. A loop over the archive
 * cannot group by day, so every row carries its full date.
 */
const PROGRAMME_LAYOUT = collectionLayout(
  {
    id: 'conference-programme',
    name: 'Conference programme',
    description: 'The programme: a line with the time zone and links to each track, then every session in time order in one ruled list, each row with its date, time, room and length on a rail down the start edge and its track, linked title, speakers and summary beside them.',
    tags: ['conference', 'programme', 'agenda', 'schedule', 'sessions'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const route = (id: string, link: unknown, label: string) =>
      b.link(id, link as never, label, 'link', { name: label, styles: { color: OPENING_LINK, fontWeight: 650, customCss: TAP_TARGET } });
    // The page's own heading names what is listed (Programme, or a track); these are the ways to narrow or widen it.
    const routes = b.el('tracks', 'nav', { name: 'Tracks', ariaLabel: 'Browse by track', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.lg'), rowGap: 0 }, phone: { customCss: 'display: flex; flex-direction: column; align-items: flex-start' } } }, [
      b.text('tracks-label', 'span', 'Browse by track:', { name: 'Tracks label', styles: { base: { textStyle: tok('text.small'), color: tok('color.on-opening-muted'), fontWeight: 650 }, phone: { customCss: 'flex: 1 1 100%' } } }),
      route('track-practice', trackLink('community-practice'), 'Community practice'),
      route('track-spaces', trackLink('shared-spaces'), 'Shared spaces'),
      route('all', PROGRAMME, 'Full programme')
    ]);
    const meta = (id: string, field: string, label: string) =>
      b.text(id, 'span', { $item: field }, { name: label, when: { $item: field }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });
    return [
      agendaIntro(b, `In time order across both days. All times are ${ZONE}.`, [routes]),
      emptyNote(b, 'none', { collectionId: 'sessions' }, 'Sessions are added here as they are confirmed. Write to the organisers to hear when the programme is published.'),
      agendaList(b, {
        name: 'Sessions',
        rail: [
          b.text('when', 'p', { $item: 'field.start' }, { name: 'Starts', datetime: { $item: 'field.start' }, when: { $item: 'field.start' }, styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: `${TABULAR}; text-wrap: balance` }, ...phoneOrder(ROW.date, true) } }),
          // Room and length stay together as one part, so a phone row never strands a duration on its own line.
          b.el('where', 'p', { name: 'Room and length', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md') }, ...phoneOrder(ROW.place, true) } }, [
            meta('room', 'field.room', 'Room'),
            meta('length', 'field.duration', 'Length')
          ])
        ],
        entry: [
          b.text('track', 'p', { $item: 'categories' }, { name: 'Track', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }, ...phoneOrder(ROW.label, true) } }),
          linkedTitle(b, 'title'),
          b.text('speakers', 'p', { $item: 'field.speakers' }, { name: 'Speakers', when: { $item: 'field.speakers' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.text'), fontWeight: 650 }, ...phoneOrder(ROW.people, true) } }),
          b.text('summary', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.summary, true) } })
        ]
      }),
      comeAlong(b)
    ];
  }
);

/**
 * One speaker: the way back to the speakers, a portrait beside the name, role and organisation, the biography beside
 * the sessions they lead (a list the entry keeps), a way into the whole programme, the other speakers and how to come.
 */
const SPEAKER_LAYOUT = collectionLayout(
  {
    id: 'conference-speaker',
    name: 'Conference speaker',
    description: 'A speaker: the way back to the speakers, a square portrait with the name, role and organisation in a band, the biography, and a link to the programme where their sessions are listed.',
    tags: ['conference', 'speaker', 'person', 'profile', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const band = b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), ...OPENING, customCss: OPENING_INK } } }, [
      // On the page's start edge at the content width, as the session pages and every other detail page are.
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ layout: 'row', wrap: true, align: 'center', gap: tok('space.xl'), maxWidth: tok('container.content') }) } }, [
        b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { aspectRatio: '1 / 1', objectFit: 'cover', radius: tok('radius.md'), customCss: 'width: 18rem; max-width: 100%' } }),
        b.el('who', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 18rem' } } }, [
          b.link('back', { type: 'collection', target: '@collection:speakers' }, 'All speakers', 'plain', {
            name: 'Back to the speakers',
            icon: 'arrow-left',
            iconPosition: 'start',
            styles: { textStyle: tok('text.small'), color: OPENING_LINK, fontWeight: 650, customCss: TAP_TARGET }
          }),
          b.text('label', 'p', 'Speaker', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: OPENING_LINK } }),
          b.text('name', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h1') } }),
          b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.lead') } }),
          b.text('organisation', 'p', { $entry: 'field.organisation' }, { name: 'Organisation', when: { $entry: 'field.organisation' }, styles: { color: tok('color.on-opening-muted') } })
        ])
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column-width', 'div', { name: 'Content width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...ENTRY_COLUMNS }, phone: ENTRY_COLUMNS_PHONE } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading'), customCss: 'grid-column: 1; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-row: auto' } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Biography', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } })
        ]),
        entryListPanel(b, {
          key: 'talks',
          heading: 'Hear them at',
          field: 'field.talks',
          row: [
            b.text('talk-when', 'p', { $item: 'when' }, { name: 'When', when: { $item: 'when' }, styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: TABULAR } }),
            b.text('talk-title', 'h3', { $item: 'title' }, { name: 'Session', styles: { textStyle: tok('text.h4') } }),
            b.text('talk-room', 'p', { $item: 'room' }, { name: 'Room', when: { $item: 'room' }, styles: { textStyle: tok('text.small'), color: tok('color.text'), fontWeight: 650 } })
          ]
        })
      ])
    ]);
    // The sessions collection is made after this one (it refers to the speakers), so its ID is named here, not its kit key.
    const sessions = entryReturn(b, 'Their sessions, with times and rooms', 'See them in the programme', { type: 'collection', target: 'sessions' });
    const others = b.place('team.grid', { eyebrow: '', heading: 'Also speaking', lead: '' }, { id: 'others', variant: { tone: 'muted' } });
    (b.nodes[others] as unknown as { listSources: unknown }).listSources = {
      people: { query: { ...ALL_SPEAKERS, excludeCurrent: true, limit: 4 }, fields: SPEAKER_FIELDS, empty: '' }
    };
    return [b.el('article', 'article', { name: 'Speaker' }, [band, content, sessions]), others, comeAlong(b)];
  }
);

/**
 * The speakers: a line of introduction under the page's own heading (which the Builder draws), then the speakers as the
 * team component's portrait grid, read from the collection, with a sentence while there are none.
 */
const SPEAKERS_LAYOUT = collectionLayout(
  {
    id: 'conference-speakers',
    name: 'Conference speakers',
    description: 'The speakers index: a short introduction, then every speaker as a square portrait with name, organisation and a one-line summary, each linking to their page.',
    tags: ['conference', 'speakers', 'people', 'team'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const intro = agendaIntro(b, 'People who run community venues, local groups and public services, talking about their own work. Each name opens their page.');
    const grid = b.place(
      'team.grid',
      { eyebrow: '', heading: '', lead: '' },
      { id: 'speakers-grid' }
    );
    (b.nodes[grid] as unknown as { listSources: unknown }).listSources = {
      people: {
        query: ALL_SPEAKERS,
        fields: SPEAKER_FIELDS,
        empty: 'Speakers are announced here as they are confirmed.'
      }
    };
    return [intro, grid, comeAlong(b)];
  }
);

export const CONFERENCE_COLLECTION_LAYOUTS: CollectionLayout[] = [SESSION_LAYOUT, PROGRAMME_LAYOUT, SPEAKER_LAYOUT, SPEAKERS_LAYOUT];
