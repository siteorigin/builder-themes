/**
 * Collection layouts for the Common Ground Forum kit (docs/CONTENT.md): the session page, the programme (the sessions'
 * index) and the speaker page and index. They are built from elements bound to the entry (`{ $entry }`) or to the
 * row of a loop (`{ $item }`), on the theme's tokens, so a session reads like the rest of the site's ruled panels.
 *
 * Relations. A session names its speakers through a reference field, so its page links to each of them. The Builder
 * has no reverse relation: a loop's query takes literal values, so one layout cannot ask "the sessions that name
 * this speaker". A speaker's page therefore sends to the programme, where every session shows its speakers
 * (docs/builder-gaps.md, "Reverse relations in entry layouts").
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import { ROW, TAP_TARGET, action, agendaIntro, agendaList, emptyNote, entryBody, entryOpening, entryReturn, linkedTitle, phoneOrder } from './dated';

/** Dates and times use tabular numerals (BRIEF.md). */
const TABULAR = 'font-variant-numeric: tabular-nums';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

/** The programme, and one track's sessions (the sessions' archive of one track). */
const PROGRAMME = { type: 'collection', target: '@collection:sessions' } as const;
const trackLink = (term: string) => ({ type: 'collection', target: '@collection:sessions', term: { taxonomy: 'categories', id: term } }) as const;

/** The forum's time zone, said once beside every time (the sessions' times are stored in it). */
const ZONE = 'Central European Time (CET)';

/**
 * One session: the way back to the programme, the track and title, and beside them when, in which time zone, how
 * long, which room and who speaks (each speaker a link) in a ruled panel, with Register and the venue directly under
 * it; then the description, and a way back to the whole programme.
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
          b.link('venue', pageLink('venue'), 'Venue and travel', 'link', { name: 'Venue and travel', styles: { fontWeight: 650, customCss: TAP_TARGET } })
        ],
        note: 'Check the Register page for ticketing updates.'
      }),
      entryBody(b),
      // Not previous and next: the Builder orders sessions of one day by title, not by time, so the way on is the
      // programme itself, which is in time order. At the reading width, under the description.
      entryReturn(b, 'Every session, in time order', 'Full programme', PROGRAMME, 'reading')
    ])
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
      b.link(id, link as never, label, 'link', { name: label, styles: { fontWeight: 650, customCss: TAP_TARGET } });
    // The page's own heading names what is listed (Programme, or a track); these are the ways to narrow or widen it.
    const routes = b.el('tracks', 'nav', { name: 'Tracks', ariaLabel: 'Browse by track', styles: { base: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.lg'), rowGap: 0 } } }, [
      b.text('tracks-label', 'span', 'Browse by track:', { name: 'Tracks label', styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: 650 }, phone: { customCss: 'flex: 1 1 100%' } } }),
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
          b.text('when', 'p', { $item: 'field.start' }, { name: 'Starts', datetime: { $item: 'field.start' }, when: { $item: 'field.start' }, styles: { base: { fontWeight: 650, color: tok('color.text'), customCss: TABULAR }, ...phoneOrder(ROW.date, true) } }),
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
      })
    ];
  }
);

/**
 * One speaker: the way back to the speakers, a portrait beside the name, role and organisation, the biography, and a
 * ruled card to the programme, where every session names its speakers (the Builder has no reverse relation, so a
 * speaker's own sessions cannot be listed here).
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
    const band = b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      // On the page's start edge at the content width, as the session pages and every other detail page are.
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ layout: 'row', wrap: true, align: 'center', gap: tok('space.xl'), maxWidth: tok('container.content') }) } }, [
        b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { aspectRatio: '1 / 1', objectFit: 'cover', radius: tok('radius.md'), customCss: 'width: 12rem; max-width: 100%' } }),
        b.el('who', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 18rem' } } }, [
          b.link('back', { type: 'collection', target: '@collection:speakers' }, 'All speakers', 'plain', {
            name: 'Back to the speakers',
            icon: 'arrow-left',
            iconPosition: 'start',
            styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, customCss: TAP_TARGET }
          }),
          b.text('label', 'p', 'Speaker', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('name', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h1') } }),
          b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.lead') } }),
          b.text('organisation', 'p', { $entry: 'field.organisation' }, { name: 'Organisation', when: { $entry: 'field.organisation' }, styles: { color: tok('color.muted') } })
        ])
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column-width', 'div', { name: 'Content width', styles: { base: column({ maxWidth: tok('container.content') }) } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading') } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Biography', when: { $entry: 'body' } })
        ])
      ])
    ]);
    // The sessions collection is made after this one (it refers to the speakers), so its ID is named here, not its kit key.
    const sessions = entryReturn(b, 'Their sessions, with times and rooms', 'See them in the programme', { type: 'collection', target: 'sessions' }, 'reading');
    return [b.el('article', 'article', { name: 'Speaker' }, [band, content, sessions])];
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
        query: { collectionId: 'speakers', sort: [{ field: 'title', direction: 'asc' }] },
        fields: { name: 'title', role: 'field.organisation', bio: 'excerpt', portrait: 'featuredImage', link: 'entryLink' },
        empty: 'Speakers are announced here as they are confirmed.'
      }
    };
    return [intro, grid];
  }
);

export const CONFERENCE_COLLECTION_LAYOUTS: CollectionLayout[] = [SESSION_LAYOUT, PROGRAMME_LAYOUT, SPEAKER_LAYOUT, SPEAKERS_LAYOUT];
