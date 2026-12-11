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
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** Dates and times use tabular numerals (BRIEF.md). */
const TABULAR = 'font-variant-numeric: tabular-nums';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
const wide = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

/** The track groupings' links, as the programme offers them: the sessions' archive of one track (BRIEF: routes, not a filter UI). */
const trackLink = (term: string) => ({ type: 'collection', target: '@collection:sessions', term: { taxonomy: 'categories', id: term } }) as const;

/** The session's practical facts as one ruled panel: a hairline between rows, a row hidden while its field is empty. */
function factsPanel(b: ContentBuilder, prefix: string, read: (field: string) => { $entry: string } | { $item: string }): string {
  const row = (key: string, label: string, field: string, rich = false) =>
    b.el(`${prefix}-${key}`, 'div', { name: label, collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: tok('space.2xs'), paddingBlock: tok('space.sm'), paddingInline: tok('space.md'), background: tok('color.surface') } }, when: read(field) as never }, [
      b.text(`${prefix}-${key}-label`, 'span', label, { name: `${label} label`, styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'flex: 0 0 7rem' } }),
      rich
        ? b.rich(`${prefix}-${key}-value`, read(`${field}.links`) as never, { name: `${label} value`, styles: { customCss: 'flex: 1 1 14rem; min-width: 0' } })
        : b.text(`${prefix}-${key}-value`, 'span', read(field) as never, { name: `${label} value`, datetime: field === 'field.start' ? (read(field) as never) : undefined, styles: { customCss: `flex: 1 1 14rem; min-width: 0; ${TABULAR}` } })
    ]);
  // The hairlines are the panel's ground showing through a one-pixel gap, so a hidden row leaves no doubled rule.
  return b.el(`${prefix}-panel`, 'div', { name: 'Session facts', styles: { base: { background: tok('color.border'), border: tok('border.default'), radius: tok('radius.md'), customCss: 'display: grid; gap: 1px; overflow: hidden' } } }, [
    row('when', 'When', 'field.start'),
    row('length', 'Length', 'field.duration'),
    row('room', 'Room', 'field.room'),
    row('track', 'Track', 'categories'),
    row('speakers', 'Speakers', 'field.speakers', true)
  ]);
}

/** One session: the track, title and summary in a band, the facts in a ruled panel, the description, and the next steps. */
const SESSION_LAYOUT = collectionLayout(
  {
    id: 'conference-session',
    name: 'Conference session',
    description: 'A session of a programme: its track, title and summary, a ruled panel of when, how long, which room and who speaks (each speaker a link), a Register action and a way back to the programme, then the description.',
    tags: ['conference', 'session', 'talk', 'programme', 'agenda', 'event'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const band = b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.text('track', 'p', { $entry: 'categories' }, { name: 'Track', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } })
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        factsPanel(b, 'facts', (field) => ({ $entry: field })),
        b.text('zone', 'p', 'All times are Central European Time.', { name: 'Time zone', styles: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'margin-block-start: calc(-1 * var(--so-space-md))' } }),
        // The next steps follow the facts, before the description: a visitor who has the time and room can act at once.
        b.el('actions', 'div', { name: 'Actions', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md') } } }, [
          b.link('register', { type: 'page', target: '@page:register' }, 'Register', 'primary', { name: 'Register' }),
          b.link('programme', { type: 'collection', target: '@collection:sessions' }, 'Back to the programme', 'secondary', { name: 'Programme' })
        ]),
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })
      ])
    ]);
    return [b.el('article', 'article', { name: 'Session' }, [band, content])];
  }
);

/**
 * The programme: the sessions in time order (the collection sorts them by start), each a ruled row with its time,
 * linked title, speakers, track and room. Day grouping is not offered by a loop over the archive, so every row carries
 * its full date and time, and the track links above the list are archives of one track.
 */
const PROGRAMME_LAYOUT = collectionLayout(
  {
    id: 'conference-programme',
    name: 'Conference programme',
    description: 'The programme: a header with the dates, time zone and links to each track, then every session in time order as a ruled row with its date and time, title, speakers, track and room.',
    tags: ['conference', 'programme', 'agenda', 'schedule', 'sessions'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const band = b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: wide({ gap: tok('space.md') }) } }, [
        b.text('eyebrow', 'p', 'Both days', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('title', 'h2', 'Two days of sessions', { name: 'Title', styles: { textStyle: tok('text.h1') } }),
        b.text('lead', 'p', 'Every session in time order. All times are Central European Time. Choose a session for its room, its speakers and what it covers.', { name: 'Introduction', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } }),
        b.el('tracks', 'nav', { name: 'Tracks', ariaLabel: 'Sessions by track', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md') } } }, [
          b.link('all', { type: 'collection', target: '@collection:sessions' }, 'All sessions', 'secondary', { name: 'All sessions' }),
          b.link('track-practice', trackLink('community-practice'), 'Community practice', 'secondary', { name: 'Community practice' }),
          b.link('track-spaces', trackLink('shared-spaces'), 'Shared spaces', 'secondary', { name: 'Shared spaces' })
        ])
      ])
    ]);
    const meta = (id: string, field: string, label: string, extra: Record<string, unknown> = {}) =>
      b.text(id, 'span', { $item: field }, { name: label, when: { $item: field }, styles: { textStyle: tok('text.small'), color: tok('color.muted'), ...extra } });
    const row = b.el('row', 'article', { name: 'Session', styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') } } }, [
      b.text('when', 'p', { $item: 'field.start' }, { name: 'Date and time', datetime: { $item: 'field.start' }, when: { $item: 'field.start' }, styles: { textStyle: tok('text.small'), color: tok('color.brand'), customCss: `font-weight: 650; ${TABULAR}` } }),
      b.link('open', { $item: 'entryLink' }, { $item: 'title' }, 'link', { name: 'Session title', styles: { textStyle: tok('text.h3'), customCss: 'min-height: 44px; display: inline-flex; align-items: center' } }),
      b.el('speakers-line', 'p', { name: 'Speakers', collapseEmpty: true, when: { $item: 'field.speakers' }, styles: { base: { layout: 'row', wrap: true, gap: tok('space.xs') } } }, [
        meta('speakers', 'field.speakers', 'Speakers', { color: tok('color.text') })
      ]),
      b.el('detail', 'p', { name: 'Track, room and length', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md') } } }, [
        meta('track', 'categories', 'Track'),
        meta('room', 'field.room', 'Room'),
        meta('length', 'field.duration', 'Length')
      ]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } })
    ]);
    const loop = b.repeat('rows', 'unused', [row], { name: 'Sessions' });
    (b.nodes[loop] as unknown as { list: unknown }).list = { $archive: true };
    const list = b.el('list', 'div', { name: 'Sessions', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('list-column', 'div', { name: 'List column', styles: { base: wide({ gap: 0 }) } }, [loop])
    ]);
    return [b.el('programme', 'div', { name: 'Programme' }, [band, list])];
  }
);

/** One speaker: a portrait beside the name, role and organisation, the biography, and the way to the programme. */
const SPEAKER_LAYOUT = collectionLayout(
  {
    id: 'conference-speaker',
    name: 'Conference speaker',
    description: 'A speaker: a square portrait with the name, role and organisation in a band, the biography, and links to the programme and to registering.',
    tags: ['conference', 'speaker', 'person', 'profile', 'biography'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const band = b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ layout: 'row', wrap: true, align: 'center', gap: tok('space.xl') }) } }, [
        b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { aspectRatio: '1 / 1', objectFit: 'cover', radius: tok('radius.md'), customCss: 'width: 12rem; max-width: 100%' } }),
        b.el('who', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 18rem' } } }, [
          b.text('label', 'p', 'Speaker', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('name', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h1') } }),
          b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.lead') } }),
          b.text('organisation', 'p', { $entry: 'field.organisation' }, { name: 'Organisation', when: { $entry: 'field.organisation' }, styles: { color: tok('color.muted') } })
        ])
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Biography', when: { $entry: 'body' } }),
        b.el('actions', 'div', { name: 'Actions', styles: { base: { layout: 'row', wrap: true, gap: tok('space.md') } } }, [
          // The sessions collection is made after this one (it refers to the speakers), so its ID is named here, not its kit key.
          b.link('programme', { type: 'collection', target: 'sessions' }, 'See the programme', 'primary', { name: 'Programme' }),
          b.link('register', { type: 'page', target: '@page:register' }, 'Register', 'secondary', { name: 'Register' })
        ])
      ])
    ]);
    return [b.el('article', 'article', { name: 'Speaker' }, [band, content])];
  }
);

/** The speakers: an introduction, then the speakers as the team component's portrait grid, read from the collection. */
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
    const intro = b.place('intro.page', { eyebrow: 'Speakers', heading: 'Who is speaking', headingLevel: 'h2', lead: 'People who run community venues, local groups and public services, talking about their own work.' });
    const grid = b.place(
      'team.grid',
      { eyebrow: '', heading: '', lead: '' },
      { id: 'speakers-grid' }
    );
    (b.nodes[grid] as unknown as { listSources: unknown }).listSources = {
      people: {
        query: { collectionId: 'speakers', sort: [{ field: 'title', direction: 'asc' }] },
        fields: { name: 'title', role: 'field.organisation', bio: 'excerpt', portrait: 'featuredImage', link: 'entryLink' }
      }
    };
    return [intro, grid];
  }
);

export const CONFERENCE_COLLECTION_LAYOUTS: CollectionLayout[] = [SESSION_LAYOUT, PROGRAMME_LAYOUT, SPEAKER_LAYOUT, SPEAKERS_LAYOUT];
