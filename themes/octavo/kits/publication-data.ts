/**
 * Field Notes Quarterly's sample collections: a small specialist publication about everyday design and places. Every
 * person, article and place is fictional and written for this kit; none claims a credential, a readership or an award.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleImage, sampleRef } from '@catalogue/content-dsl';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

/** The lead story's own ID, so the About page can open it. */
export const SHELTER_STORY = 'en_octavoshelterstory';
/** Targets for the issue index and the illustrated search page. */
export const STORIES = {
  map: 'en_octavomap',
  bench: 'en_octavobench',
  handles: 'en_octavohandles',
  drawer: 'en_octavodrawer',
  keys: 'en_octavokeys',
  evening: 'en_octavoevening',
  pencil: 'en_octavopencil',
  market: 'en_octavomarket'
} as const;

export const PUBLICATION_COLLECTIONS: KitCollection[] = [
  {
    key: 'articles',
    settings: {
      name: 'Articles',
      singularName: 'Article',
      kind: 'editorial',
      route: '/articles/',
      pageSize: 7,
      archivePreset: { layout: 'featured', columns: 3, show: { excerpt: true, date: true, author: true, categories: true } },
      rss: true,
      taxonomies: {
        categories: { label: 'Topics', terms: { objects: { label: 'Objects' }, streets: { label: 'Streets' }, rooms: { label: 'Rooms' } } },
        tags: { label: 'Contributors', terms: { 'nell-okafor': { label: 'Nell Okafor' }, 'tomas-reyes': { label: 'Tomas Reyes' }, 'dara-quill': { label: 'Dara Quill' } } }
      },
      // The magazine looks twice: a story can end on its opening picture again, as the story leaves it.
      fields: { later: { type: 'image', label: 'The same picture, later' } }
    },
    entryLayout: 'contributed-article',
    inMenu: true,
    entries: [
      entry(SHELTER_STORY, {
        title: 'What the bus shelter taught the town',
        terms: { categories: ['streets'], tags: ['nell-okafor'] },
        publishedAt: '2026-11-20',
        draft: false,
        authors: [{ credit: 'Nell Okafor' }],
        excerpt: 'A shelter with a bench, a roof and a lamp changed where people stood. A walk along one road to see what else it changed.',
        featuredImage: sampleRef('bus-shelter'),
        body: md(
          'Nobody planned the bench. The shelter was meant to keep rain off the timetable, and the bench was an afterthought, added to a drawing on a Friday.',
          'Within a month the stop had a regular. Not a person, exactly, but an arrangement: two neighbours who sat at the same hour, a boy who did his homework on the arm, a dog that waited for a bus it never boarded.',
          'None of that was on the drawing. The drawing showed a roof, two panes of glass, a post for the timetable and a note in the margin: *seat if budget allows*. The budget allowed, just, and the note became a plank of hardwood on two brackets.',
          '## The edges of a stop',
          'A stop is a small room with no walls. What makes it feel like a room is a roof to look up at, a seat to settle into and some light after dark. Take any one away and people stand at the kerb again, half-turned toward the road.',
          'Walk the length of the road and you can count the difference. Where there is only a post, people wait apart and look at their phones. Where there is a shelter, they wait together and look at the street.',
          '> A shelter is the only building on most roads that anyone may use, for as long as they like, without being asked why.',
          '### Three things the shelter changed',
          '- Where people stood: back from the kerb, under the roof, instead of at the edge of the road.',
          '- How long they stayed: long enough to finish a conversation, or a chapter.',
          '- Who they talked to: whoever else was waiting, which on a quiet road is usually a neighbour.',
          '## What a lamp is for',
          'The lamp was an accident of the electrical supply. It also made the shelter the one place on the road where you could read a page at five in the afternoon in November, and people did.',
          'A bench is the same argument at a smaller scale: it asks nothing of you, which is why it is rare. [More from Streets](/articles/category/streets/) looks at benches, markets and window frames.',
          'Before the town takes the next bench away, I hope someone will stand at that stop for an hour and ask the people there what they would miss.'
        )
      }),
      entry(STORIES.handles, {
        title: 'Door handles, ranked by how they feel at the end of a long day',
        terms: { categories: ['objects'], tags: ['tomas-reyes'] },
        publishedAt: '2026-11-06',
        draft: false,
        authors: [{ credit: 'Tomas Reyes' }],
        excerpt: 'Three kinds of handle, one bag of shopping and an afternoon of opening the same door. A field test with a table.',
        featuredImage: sampleRef('door-handles'),
        body: md(
          'A door handle is the part of a building you touch most often and think about least. This is a test of three of them, done the slow way: one door, a bag of shopping and forty openings each.',
          '## How we tested',
          'We fitted each handle to the same unlatched door and opened it while carrying a full shopping bag. On every tenth turn we tried with both hands full. Here is what we wrote down.',
          '- Whether the hand found the handle without looking.',
          '- Whether it could be worked with an elbow.',
          '- Whether it felt warm or cold when first touched.',
          '- Whether it was still pleasant on the fortieth opening.',
          '## The results',
          '| Handle | Found without looking | Works with an elbow | Feel on the fortieth opening |\n| --- | --- | --- | --- |\n| Lever | Yes | Yes | Neutral |\n| Round knob | Mostly | No | Tiring on a wet hand |\n| Long pull | Yes | Yes | Pleasant |',
          '## What we would choose',
          'The long pull, for doors that open often and for people who are carrying something. The lever is a close second and cheaper to fit. The round knob is lovely to look at and the hardest to use with a full hand, and we would keep it for cupboards.',
          'None of this is a rule. It is a reminder that a handle is judged by the forty-first opening, not the first.'
        )
      }),
      entry(STORIES.map, {
        title: 'A map you are allowed to write on',
        terms: { categories: ['objects'], tags: ['dara-quill'] },
        publishedAt: '2026-10-23',
        draft: false,
        authors: [{ credit: 'Dara Quill' }],
        excerpt: 'Why a paper map on the wall changes how a household plans a weekend, and what to draw on it first.',
        featuredImage: sampleRef('map-desk'),
        values: { later: sampleImage('marked-map', 'The same map pinned to a wall, with a ring round one building, a dotted line along the river and a question mark by a field, all in red pencil') },
        body: md(
          'A phone shows you where you are. A paper map shows you where everything else is, and that is a different kind of help.',
          'Pin a map of the neighbourhood to a wall near the door and give it a pencil on a string. Within a week it will have a life: a circle round the bakery that opens early, a dotted line along the quiet way home, a question mark by the field nobody has walked.',
          '## Start with three marks',
          'Mark where you live, mark one place you go every week and mark one place you have always meant to visit. The rest will follow, and you will find that the map is better when it is a little untidy.'
        )
      }),
      entry(STORIES.bench, {
        title: 'The quiet argument for benches',
        terms: { categories: ['streets'], tags: ['tomas-reyes'] },
        publishedAt: '2026-10-09',
        draft: false,
        authors: [{ credit: 'Tomas Reyes' }],
        excerpt: 'A short defence of sitting in public and wanting nothing.',
        featuredImage: sampleRef('park-bench'),
        body: md(
          'A bench is the cheapest invitation a street can make. It says you may stop here without buying anything, and that is more unusual than it sounds.',
          'Walk any high street and count the places where you can sit for ten minutes without a purchase. In most towns the answer is a handful, and they are often angled to face the traffic rather than each other.',
          'The best benches I know share three things: a back to lean on, a view of something that changes, and a neighbour within speaking distance. Take away any of them and the seat is for waiting, not for being.'
        )
      }),
      entry(STORIES.drawer, {
        title: 'Why every kitchen has a drawer nobody planned',
        terms: { categories: ['rooms'], tags: ['dara-quill'] },
        publishedAt: '2026-09-04',
        draft: false,
        authors: [{ credit: 'Dara Quill' }],
        excerpt: 'Batteries, string, a key to nothing. The unplanned drawer is a sign the room is working.',
        featuredImage: sampleRef('kitchen-drawer'),
        body: md(
          'Every designed kitchen has a drawer that was meant for cutlery and became something else. It holds string, a torch, three keys to doors nobody can name and a screwdriver that belongs to the garage.',
          'Architects tend to treat this drawer as a failure of storage planning. I think it is the opposite: the one place in the room that belongs to the household rather than the plan.',
          'If you are designing a kitchen for someone else, leave them one drawer with no divider. They will thank you in the way people thank you for a good chair, which is by not mentioning it.'
        )
      }),
      entry(STORIES.keys, {
        title: 'Where the keys go when you come home',
        terms: { categories: ['rooms'], tags: ['dara-quill'] },
        publishedAt: '2026-10-02',
        draft: false,
        authors: [{ credit: 'Dara Quill' }],
        excerpt: 'A hook, a bowl or a pocket, and what each one costs.',
        featuredImage: sampleRef('door-keys'),
        body: md(
          'There are three places for keys in this house, and for eleven years the keys have been in a fourth.',
          'The hook is the sensible one. It is by the door, at the height of a hand, and nobody has hung anything on it but an umbrella. The bowl is friendlier: it takes the keys, and then the post, and then everything else.',
          '## A week with each',
          'I tried them in turn. The hook lost two mornings, because a hook only works if you are not carrying anything. The bowl lost none, but it took a minute each time to find the keys in it. The coat pocket was perfect until it rained and I wore the other coat.',
          'The bowl won, once it was made too small to hold a letter. A place for keys has to be a place for nothing else.'
        )
      }),
      entry(STORIES.evening, {
        title: 'How a street decides it is evening',
        terms: { categories: ['streets'], tags: ['nell-okafor'] },
        publishedAt: '2026-09-18',
        draft: false,
        authors: [{ credit: 'Nell Okafor' }],
        excerpt: 'Not when the lamps come on. A slow walk to find out.',
        featuredImage: sampleRef('evening-street'),
        values: { later: sampleImage('night-street', 'The same street after dark: the windows are lit, a shutter is halfway down and somebody is wheeling the bicycle home') },
        body: md(
          'The lamps on our road come on at a set time, and nobody pays them any attention.',
          'Evening starts with a sound: the first shutter, halfway down, and then a pause while somebody inside remembers the sign. After that it moves along the road like a rumour.',
          '## Four signs, in order',
          '- A shutter comes down halfway.',
          '- Somebody carries a chair indoors.',
          '- The first kitchen window lights up.',
          '- People walk home on the side with the trees.',
          'By the time the lamps catch up, the street has already made up its mind.'
        )
      }),
      entry(STORIES.pencil, {
        title: 'The pencil on the desk',
        terms: { categories: ['objects'], tags: ['dara-quill'] },
        publishedAt: '2026-09-25',
        draft: false,
        authors: [{ credit: 'Dara Quill' }],
        excerpt: 'The oldest writing tool in the house, and why it stays.',
        featuredImage: sampleRef('pencil'),
        values: { later: sampleImage('pencil-stub', 'The same notebook with its lines crossed out and rubbed away, and the pencil worn down to a stub') },
        body: md(
          'Look under the sofa cushions of almost any house and you will find a pencil. It is the most frequently lost and most reliably replaced object in domestic life.',
          'What it offers is permission to be wrong. A pen commits. A pencil says you may change your mind.'
        )
      }),
      entry(STORIES.market, {
        title: 'Notes on a market before it opens',
        terms: { categories: ['streets'], tags: ['nell-okafor'] },
        publishedAt: '2026-08-28',
        draft: false,
        authors: [{ credit: 'Nell Okafor' }],
        excerpt: 'An hour in a market square at six in the morning, when the crates are stacked and the first awning is up.',
        featuredImage: sampleRef('market-morning'),
        body: md(
          'At six the square belongs to the pigeons and the people who set up. They move in a pattern that looks accidental and is not: crates first, then poles, then the striped cloth that makes the place look like itself.',
          'It is worth getting up for. A market is a building made of people and canvas, and you can only see how it is put together before it is finished.'
        )
      }),
      {
        title: 'Twenty-two window frames, four colours and one street meeting that nearly came to a vote',
        terms: { categories: ['streets'], tags: ['nell-okafor'] },
        publishedAt: '2026-08-14',
        draft: false,
        authors: [{ credit: 'Nell Okafor' }],
        excerpt: 'A paint chart went door to door for a summer. What each house argued for.',
        featuredImage: sampleRef('window-frames'),
        body: md(
          'It started with one green frame. Within a fortnight the house next door had asked what the colour was called, and by the summer the whole terrace was talking about a shared chart.',
          'The disagreement, when it came, was not about taste. It was about who gets to decide what a street looks like, and whether a window belongs to the house or to the road.',
          '## A chart on the corner shop wall',
          'The compromise was a pinned chart with four approved colours and a rule that nobody had to use one. Nine households did.'
        )
      },
      {
        title: 'Rooms that are only used once a year',
        terms: { categories: ['rooms'], tags: ['tomas-reyes'] },
        publishedAt: '2026-07-31',
        draft: false,
        authors: [{ credit: 'Tomas Reyes' }],
        excerpt: 'What it costs to keep a spare room waiting, and what it gives back.',
        featuredImage: sampleRef('spare-room'),
        body: md(
          'Most houses have a room that is kept for an occasion. It is dusted, it is warm in December and it is used, on average, once a year.',
          'I used to think this was wasteful. After visiting a dozen of them I changed my mind: a room kept for an occasion changes how a household talks about its own life.'
        )
      }
    ]
  },
  {
    key: 'contributors',
    settings: {
      name: 'Contributors',
      singularName: 'Contributor',
      kind: 'structured',
      route: '/contributors/',
      pageSize: 12,
      // The directory introduces each writer by a sentence of theirs: the first field, set large (base.css.ts, "People by what they say").
      archivePreset: { layout: 'image-left', imageShape: '3/4' },
      hasBody: true,
      fields: {
        line: { type: 'string', label: 'In their words' },
        role: { type: 'string', label: 'Role' }
      }
    },
    entryLayout: 'contributor',
    inMenu: true,
    entries: [
      {
        title: 'Nell Okafor',
        publishedAt: '2026-01-10',
        draft: false,
        excerpt: 'Writes about streets and the details that change how a place feels.',
        featuredImage: sampleRef('portrait-nell'),
        values: { line: 'A stop is a small room with no walls.', role: 'walks the streets' },
        body: md(
          'From [What the bus shelter taught the town](/articles/what-the-bus-shelter-taught-the-town/)',
          '> A stop is a small room with no walls.'
        )
      },
      {
        title: 'Tomas Reyes',
        publishedAt: '2026-01-10',
        draft: false,
        excerpt: 'Tests ordinary objects the slow way and writes down what he finds.',
        featuredImage: sampleRef('portrait-tomas'),
        values: { line: 'A bench is the cheapest invitation a street can make.', role: 'tries the handles' },
        body: md(
          'From [The quiet argument for benches](/articles/the-quiet-argument-for-benches/)',
          '> A bench is the cheapest invitation a street can make.'
        )
      },
      {
        title: 'Dara Quill',
        publishedAt: '2026-01-10',
        draft: false,
        excerpt: 'Writes short notes about rooms, drawers and the things households keep.',
        featuredImage: sampleRef('portrait-dara'),
        values: { line: 'A pen commits. A pencil says you may change your mind.', role: 'opens the drawers' },
        body: md(
          'From [The pencil on the desk](/articles/the-pencil-on-the-desk/)',
          '> A pen commits. A pencil says you may change your mind.'
        )
      }
    ]
  }
];
