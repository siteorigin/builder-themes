/**
 * "The Open Notebook" sample collections: a fictional interview podcast about how people keep their notes. Six
 * episodes, three guests and two original sample transcripts. No listener numbers, reviews or sponsors are claimed.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';

const md = (...blocks: string[]) => blocks.join('\n\n');

export const PODCAST_COLLECTIONS: KitCollection[] = [
  {
    key: 'episodes',
    settings: {
      name: 'Episodes',
      singularName: 'Episode',
      kind: 'editorial',
      route: '/episodes/',
      pageSize: 12,
      archivePreset: { layout: 'image-right', imageShape: '1/1', show: { author: false } },
      rss: true,
      taxonomies: {
        categories: { label: 'Topics', terms: { habits: { label: 'Habits' }, tools: { label: 'Tools' }, archives: { label: 'Archives' } } },
        tags: { label: 'Guests', terms: { 'nell-okafor': { label: 'Nell Okafor' }, 'tomas-reyes': { label: 'Tomas Reyes' }, 'dara-quill': { label: 'Dara Quill' } } }
      },
      fields: { length: { type: 'string', label: 'Length' }, number: { type: 'string', label: 'Episode' } }
    },
    entryLayout: 'episode',
    inMenu: true,
    entries: [
      {
        title: 'The notebook that outlived three apps',
        terms: { categories: ['tools'], tags: ['nell-okafor'] },
        publishedAt: '2026-12-03',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'Nell Okafor on keeping one paper notebook while everything around it changed.',
        featuredImage: sampleRef('episode-art'),
        values: { length: '42 minutes', number: 'Episode 6' },
        body: md(
          '## In this episode',
          'Nell talks about the paper notebook she has kept through three different note apps, and what she has learned about what belongs on paper.',
          '## Notes',
          '- Why she writes the date at the top of every page.',
          '- The one rule for deciding what moves to a file.',
          '- What she does when a notebook is full.',
          '## Transcript (excerpt)',
          '**Ellis:** What is the first thing you write in a new notebook?',
          '**Nell:** The date, and a sentence about why I started it. Not a plan, just a sentence.',
          '**Ellis:** And when it is full?',
          '**Nell:** I read it from the beginning, once, and write one page about it. Then it goes on the shelf.',
          'This is a sample transcript for a fictional episode.'
        )
      },
      {
        title: 'Labels, lists and the case for boring systems',
        terms: { categories: ['habits'], tags: ['tomas-reyes'] },
        publishedAt: '2026-11-19',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'Tomas Reyes on why the least interesting filing system tends to survive.',
        values: { length: '38 minutes', number: 'Episode 5' },
        body: md(
          '## In this episode',
          'Tomas argues that a boring system beats a clever one, and shows what that looks like in a spare room.',
          '## Notes',
          '- Three labels that do the work of thirty.',
          '- When to throw a list away.',
          'This is a sample show note for a fictional episode.'
        )
      },
      {
        title: 'What a drawer of old notes can tell you',
        terms: { categories: ['archives'], tags: ['dara-quill'] },
        publishedAt: '2026-11-05',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'Dara Quill goes through a drawer of ten-year-old notes and reads them aloud.',
        featuredImage: sampleRef('episode-art-drawer'),
        values: { length: '47 minutes', number: 'Episode 4' },
        body: md(
          '## In this episode',
          'Dara opens a drawer of old notes for the first time in a decade and talks through what is in it.',
          '## Transcript (excerpt)',
          '**Ellis:** What is the oldest thing in there?',
          '**Dara:** A list of things to do before moving house. Two of them are still not done.',
          'This is a sample transcript for a fictional episode.'
        )
      },
      {
        title: 'Writing things down when nothing is happening',
        terms: { categories: ['habits'], tags: ['nell-okafor'] },
        publishedAt: '2026-10-22',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'Why the notes from dull days are the ones worth keeping.',
        values: { length: '35 minutes', number: 'Episode 3' },
        body: md('## In this episode', 'A short conversation about noticing and recording dull days.', 'This is a sample show note for a fictional episode.')
      },
      {
        title: 'Index cards, still',
        terms: { categories: ['tools'], tags: ['tomas-reyes'] },
        publishedAt: '2026-10-08',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'Why a stack of cards is still a good way to think.',
        featuredImage: sampleRef('episode-art-cards'),
        values: { length: '31 minutes', number: 'Episode 2' },
        body: md('## In this episode', 'Tomas shuffles a deck of index cards and explains why.', 'This is a sample show note for a fictional episode.')
      },
      {
        title: 'Why keep notes at all',
        terms: { categories: ['habits'], tags: ['dara-quill'] },
        publishedAt: '2026-09-24',
        draft: false,
        authors: [{ credit: 'Ellis Marlow' }],
        excerpt: 'The first episode: what this show is for and who is on it.',
        values: { length: '28 minutes', number: 'Episode 1' },
        body: md('## In this episode', 'Ellis explains the premise of the show and asks Dara the first question.', 'This is a sample show note for a fictional episode.')
      }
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
      archivePreset: { layout: 'image-left', imageShape: '1/1' },
      hasBody: true,
      fields: { role: { type: 'string', label: 'Role' } }
    },
    entryLayout: 'person',
    inMenu: true,
    entries: [
      {
        title: 'Nell Okafor',
        publishedAt: '2026-10-22',
        draft: false,
        excerpt: 'Keeps one paper notebook at a time. On “The notebook that outlived three apps” and “Writing things down when nothing is happening”.',
        featuredImage: sampleRef('portrait-nell'),
        values: { role: 'Guest, two episodes' },
        body: md('Nell keeps one paper notebook at a time and talks about why.', '[Her episodes](/episodes/tag/nell-okafor/)')
      },
      {
        title: 'Tomas Reyes',
        publishedAt: '2026-10-08',
        draft: false,
        excerpt: 'Believes in boring systems. On “Labels, lists and the case for boring systems” and “Index cards, still”.',
        featuredImage: sampleRef('portrait-tomas'),
        values: { role: 'Guest, two episodes' },
        body: md('Tomas believes in boring systems and index cards.', '[His episodes](/episodes/tag/tomas-reyes/)')
      },
      {
        title: 'Dara Quill',
        publishedAt: '2026-09-24',
        draft: false,
        excerpt: 'Reads old notes aloud. On “Why keep notes at all” and “What a drawer of old notes can tell you”.',
        featuredImage: sampleRef('portrait-dara'),
        values: { role: 'Guest, two episodes' },
        body: md('Dara reads old notes aloud and finds out what they were about.', '[Her episodes](/episodes/tag/dara-quill/)')
      }
    ]
  }
];
