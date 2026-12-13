/**
 * "The Open Notebook" sample collections: a fictional interview podcast about how people keep their notes. Six
 * episodes, three guests and selected excerpts. No listener numbers, reviews or sponsors are claimed.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleImage, sampleRef } from '@catalogue/content-dsl';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

/** The newest episode's own ID, so Home can open it. */
export const GREEN_COVER_EPISODE = 'en_octavogreencover';
/** Targets for the show notes and selected transcripts. */
export const EPISODES = {
  labels: 'en_octavolabels',
  drawer: 'en_octavodrawerofnotes',
  dull: 'en_octavodulldays',
  cards: 'en_octavocards',
  first: 'en_octavofirst'
} as const;

export const GUESTS = {
  ada: 'en_octavoadarenner',
  joaquim: 'en_octavojoaquim',
  suri: 'en_octavosuri'
} as const;

export const PODCAST_COLLECTIONS: KitCollection[] = [
  {
    key: 'episodes',
    settings: {
      name: 'Episodes',
      singularName: 'Episode',
      kind: 'editorial',
      route: '/episodes/',
      pageSize: 12,
      archivePreset: { layout: 'image-left', imageShape: '1/1', show: { author: false } },
      rss: true,
      taxonomies: {
        categories: { label: 'Topics', terms: { habits: { label: 'Habits' }, tools: { label: 'Tools' }, archives: { label: 'Archives' } } },
        tags: { label: 'Guests', terms: { 'ada-renner': { label: 'Ada Renner' }, 'joaquim-bell': { label: 'Joaquim Bell' }, 'suri-hale': { label: 'Suri Hale' } } }
      },
      fields: { length: { type: 'string', label: 'Length' }, number: { type: 'string', label: 'Episode' }, square: { type: 'image', label: 'Square artwork for its own page, when the picture is wide' } }
    },
    entryLayout: 'episode',
    inMenu: true,
    entries: [
      entry(GREEN_COVER_EPISODE, {
        title: '6. The notebook that outlived three apps',
        terms: { categories: ['tools'], tags: ['ada-renner'] },
        publishedAt: '2026-12-03',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Ada Renner' }],
        excerpt: 'Ada Renner on keeping one paper notebook while everything around it changed. With part of the transcript.',
        featuredImage: sampleRef('two-microphones'),
        values: { length: '42 minutes', number: 'Episode 6', square: sampleImage('episode-art-table', 'Two microphones leaning in over an open notebook and two mugs on a round table') },
        body: md(
          '## In this episode',
          'Ada talks about the paper notebook she has kept through three different note apps, and what she has learned about what belongs on paper.',
          '## Notes',
          '- Why she writes the date at the top of every page.',
          '- The one rule for deciding what moves to a file.',
          '- What she does when a notebook is full.',
          '## Transcript (excerpt)',
          '**Ellis**\\\nWhat is the first thing you write in a new notebook?',
          '**Ada**\\\nThe date, and a sentence about why I started it. Not a plan, just a sentence.',
          '**Ellis**\\\nAnd when it is full?',
          '**Ada**\\\nI read it from the beginning, once, and write one page about it. Then it goes on the shelf.',
          '**Ellis**\\\nDo you ever take one down again?',
          '**Ada**\\\nMore than I open anything on my phone. I know roughly where things are. It was the year of the green cover, near the back, on the left.'
        )
      }),
      entry(EPISODES.labels, {
        title: '5. Labels, lists and the case for boring systems',
        terms: { categories: ['habits'], tags: ['joaquim-bell'] },
        publishedAt: '2026-11-19',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Joaquim Bell' }],
        excerpt: 'Joaquim Bell on why the least interesting filing system tends to survive.',
        featuredImage: sampleRef('episode-art-labels'),
        values: { length: '38 minutes', number: 'Episode 5' },
        body: md(
          '## In this episode',
          'Joaquim argues that a boring system beats a clever one, and shows what that looks like in a spare room.',
          '## Notes',
          '- Three labels do the work of thirty.',
          '- When to throw a list away.',
          '## The labels',
          '“Today” lives on the desk. “Waiting” sits by the telephone. “Keep” is the box you have to get a chair to reach. If “Keep” comes down twice in a week, something in it needs a new home.'
        )
      }),
      entry(EPISODES.drawer, {
        title: '4. What a drawer of old notes can tell you',
        terms: { categories: ['archives'], tags: ['suri-hale'] },
        publishedAt: '2026-11-05',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Suri Hale' }],
        excerpt: 'Suri Hale goes through a drawer of ten-year-old notes and reads them aloud. With part of the transcript.',
        featuredImage: sampleRef('episode-art-drawer'),
        values: { length: '47 minutes', number: 'Episode 4' },
        body: md(
          '## In this episode',
          'Suri opens a drawer of old notes for the first time in a decade and talks through what is in it.',
          '## Transcript (excerpt)',
          '**Ellis**\\\nWhat is the oldest thing in there?',
          '**Suri**\\\nA list of things to do before moving house. Two of them are still not done.',
          '**Ellis**\\\nDoes that bother you?',
          '**Suri**\\\nNo. It is the only proof that I lived there.'
        )
      }),
      entry(EPISODES.dull, {
        title: '3. Writing things down when nothing is happening',
        terms: { categories: ['habits'], tags: ['ada-renner'] },
        publishedAt: '2026-10-22',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Ada Renner' }],
        excerpt: 'Why the notes from dull days are the ones worth keeping.',
        featuredImage: sampleRef('episode-art-diary'),
        values: { length: '35 minutes', number: 'Episode 3' },
        body: md('## In this episode', 'Ada talks about the pages nobody plans to keep: the weather, the bus, what was for lunch. Read years later, they are the ones that bring a day back.', '## Notes', '- One line a day is enough.', '- Why she never goes back to fill in a gap.', '- The week she wrote only about the rain.')
      }),
      entry(EPISODES.cards, {
        title: '2. Index cards, still',
        terms: { categories: ['tools'], tags: ['joaquim-bell'] },
        publishedAt: '2026-10-08',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Joaquim Bell' }],
        excerpt: 'Joaquim Bell tips a box of index cards onto the floor and starts looking for pairs.',
        featuredImage: sampleRef('episode-art-cards'),
        values: { length: '31 minutes', number: 'Episode 2' },
        body: md(
          '## In this episode',
          'Joaquim shuffles a deck of index cards and explains why. A card holds one thought, can be moved, and shows at a glance when there is too much of it.',
          '## Notes',
          '- One idea to a card, and nothing on the back.',
          '- Sorting by hand, on the floor, once a month.',
          '- What goes in the box and what goes in the bin.',
          '## Transcript (excerpt)',
          '**Ellis**\\\nWhy leave the other side blank?',
          '**Joaquim**\\\nI want to see the whole thing on the floor. If I have to turn a card over, half the idea disappears.'
        )
      }),
      entry(EPISODES.first, {
        title: '1. Why keep notes at all',
        terms: { categories: ['habits'], tags: ['suri-hale'] },
        publishedAt: '2026-09-24',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }, { credit: 'Suri Hale' }],
        excerpt: 'Ellis puts the first question to Suri Hale. With part of the transcript.',
        featuredImage: sampleRef('episode-art-first'),
        values: { length: '28 minutes', number: 'Episode 1' },
        body: md('## In this episode', 'Ellis explains the premise of the show: one guest, one notebook, opened on the table. Then Suri is asked the question every guest will get.', '## Transcript (excerpt)', '**Ellis**\\\nWhat is the first thing you write in a new notebook?', '**Suri**\\\nNothing, for about a week. Then something I am sure I will not need.', '**Ellis**\\\nAnd do you?', '**Suri**\\\nAlways.')
      })
    ]
  },
  {
    key: 'guests',
    settings: {
      name: 'Guests',
      singularName: 'Guest',
      kind: 'structured',
      route: '/guests/',
      pageSize: 12,
      archivePreset: { layout: 'image-right', imageShape: '1/1' },
      hasBody: true,
      fields: { role: { type: 'string', label: 'What they keep' } }
    },
    entryLayout: 'guest',
    inMenu: true,
    entries: [
      entry(GUESTS.ada, {
        title: 'Ada Renner',
        publishedAt: '2026-10-22',
        draft: false,
        excerpt: 'The same paper notebook has outlasted three apps.',
        featuredImage: sampleRef('guest-ada'),
        values: { role: 'keeps one paper notebook' },
        body: md('Ellis asks every guest the same first question: what is the first thing you write in a new notebook?', '> The date, and a sentence about why I started it. Not a plan, just a sentence.')
      }),
      entry(GUESTS.joaquim, {
        title: 'Joaquim Bell',
        publishedAt: '2026-10-08',
        draft: false,
        excerpt: 'Believes in boring systems, index cards and a bin within reach.',
        featuredImage: sampleRef('guest-joaquim'),
        values: { role: 'keeps a box of index cards' },
        body: md('Ellis asks every guest the same first question: what is the first thing you write in a new notebook?', '> There isn’t one. A card has no first page, so there is nothing to be nervous about.')
      }),
      entry(GUESTS.suri, {
        title: 'Suri Hale',
        publishedAt: '2026-09-24',
        draft: false,
        excerpt: 'Reads ten-year-old notes aloud and finds out what they were about.',
        featuredImage: sampleRef('guest-suri'),
        values: { role: 'keeps ten years of old notes' },
        body: md('Ellis asks every guest the same first question: what is the first thing you write in a new notebook?', '> Nothing, for about a week. Then something I am sure I will not need.')
      })
    ]
  }
];
