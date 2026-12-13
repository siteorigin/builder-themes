/**
 * "Useful on Fridays" sample collections: a fictional weekly note of small, useful findings from a working writer.
 * Six editions, two topics. Nothing here claims a subscriber count or a reader's words.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

/** The letters the front page and reading list open. */
export const FRIDAYS = {
  keys: 'en_octavokeyring',
  budget: 'en_octavobudget',
  tools: 'en_octavotools',
  renewals: 'en_octavorenewals',
  labels: 'en_octavolabels',
  first: 'en_octavofirstletter'
} as const;

export const NEWSLETTER_COLLECTIONS: KitCollection[] = [
  {
    key: 'editions',
    settings: {
      name: 'Editions',
      singularName: 'Edition',
      kind: 'editorial',
      route: '/editions/',
      pageSize: 12,
      archivePreset: { layout: 'image-right', show: { author: false, categories: false } },
      rss: true,
      taxonomies: {
        categories: { label: 'Topics', terms: { 'everyday-tools': { label: 'Everyday tools' }, 'small-money': { label: 'Household money' } } }
      },
      fields: { issue: { type: 'string', label: 'Issue' } }
    },
    entryLayout: 'edition',
    inMenu: true,
    entries: [
      entry(FRIDAYS.keys, {
        title: 'Which key opens the blue door?',
        terms: { categories: ['everyday-tools'] },
        publishedAt: '2026-12-04',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'A drawer full of keys, a roll of paper tape and a wet Saturday afternoon.',
        featuredImage: sampleRef('edition-lease'),
        values: { issue: 'No. 6' },
        body: md(
          'The first time I got locked out, I took the spare key from the little blue tin at my sister’s house. It opened the front door of the flat I left six years ago.',
          '## A walk around the house',
          'On Saturday I put every loose key in a bowl by the front door. I started there and worked my way through the house, trying every key that looked likely.',
          'A strip of paper tape bent around the head of each one gave me just enough room to write a name. By lunchtime the bowl held three keys and one small mystery.',
          '## The blue door',
          'There is a toy house on the landing. You can put a letter through the slot and turn a little brass key to open the blue door. My niece had been posting things through it for two years.',
          'Behind the door I found a button, a drawing of my sister and the spare key to the flat I live in now.',
          'I took it straight round to my sister’s, folded it into the note she had left in the tin and circled the sentence about getting another one cut.'
        )
      }),
      entry(FRIDAYS.budget, {
        title: 'The month I counted the small change',
        terms: { categories: ['small-money'] },
        publishedAt: '2026-11-27',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Three old tins, a damp bus ticket and a puzzle about the cost of a loaf.',
        featuredImage: sampleRef('edition-budget'),
        values: { issue: 'No. 5' },
        body: md(
          'I put three tins by the kettle. On the lids I wrote bus, bread and other. For a month I tipped in the change from each trip.',
          'By Friday the bread tin was nearly full. I had bought two loaves. The bus tin held a single damp ticket.',
          '## What I had counted',
          'I paid for bread with a note. On the bus I used a pass. All I had measured was the patience of the woman at the bakery, who had changed a large note for me twice.',
          'The tins now hold buttons, drawing pins and other. Other, as usual, is full.'
        )
      }),
      entry(FRIDAYS.tools, {
        title: 'A short list of tools I would buy again',
        terms: { categories: ['everyday-tools'] },
        publishedAt: '2026-11-20',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Five things that earned their drawer space and the one I gave away.',
        featuredImage: sampleRef('edition-tools'),
        values: { issue: 'No. 4' },
        body: md(
          'I moved house twice in a year. On the second move I left the kitchen drawer until last. These five things earned their place in it.',
          '- A folding ruler that stays folded.',
          '- A pencil sharpener with a lid.',
          '- Scissors with one green handle, easy to spot on the table.',
          '- A torch with a magnet.',
          '- A tape measure with big numbers.',
          'The one I would not buy again is the multi-tool. It is fine at everything, which turns out to be the problem.'
        )
      }),
      entry(FRIDAYS.renewals, {
        title: 'The two questions on my calendar',
        terms: { categories: ['small-money'] },
        publishedAt: '2026-11-13',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'One for the date a subscription renews and one for the way out.',
        featuredImage: sampleRef('edition-renewal'),
        values: { issue: 'No. 3' },
        body: md(
          'I found the date on an old receipt. By the time I could remember the name of the club, my lunch break was over and the office had closed.',
          'Now I put two questions on the calendar as soon as I join anything.',
          '## When does it renew?',
          'For the swimming pool this was easy. The date was printed on the back of my card.',
          '## How do I stop it?',
          'If the answer is a phone call during office hours, I count the time as part of the price.'
        )
      }),
      entry(FRIDAYS.labels, {
        title: 'Labelling things for a future you who has forgotten',
        terms: { categories: ['everyday-tools'] },
        publishedAt: '2026-11-06',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'A label should say what it is, when you made it and what to do next.',
        featuredImage: sampleRef('edition-label'),
        values: { issue: 'No. 2' },
        body: md(
          'Future you is a reasonable person who has forgotten everything. Write to them.',
          'I opened the freezer last week and found a tub marked “For Tuesday”. It had been there through quite a few Tuesdays.',
          'My next label said “Red pepper soup. 6 November. Add a cup of water.” That is the whole system. What it is, when I made it and what to do next.'
        )
      }),
      entry(FRIDAYS.first, {
        title: 'The week I stopped renewing things by default',
        terms: { categories: ['small-money'] },
        publishedAt: '2026-10-30',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'A seven-day experiment, five cancellations and one mistake worth reporting.',
        featuredImage: sampleRef('edition-unplugged'),
        values: { issue: 'No. 1' },
        body: md(
          'For one week I let nothing renew without asking myself whether I would buy it again today.',
          'Five things went. One came straight back. It turns out that the magazine my sister and I buy for my mother is listed under my name. I had cancelled her copy.'
        )
      })
    ]
  }
];
