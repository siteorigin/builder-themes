/**
 * "Useful on Fridays" sample collections: a fictional weekly note of small, useful findings from a working writer.
 * Six editions, two topics. Nothing here claims a subscriber count or a reader's words.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

/** The renewals edition's own ID, so Home can open it. */
export const RENEWAL_EDITION = 'en_octavorenewals';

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
      {
        title: 'How to read a lease in ten minutes',
        terms: { categories: ['everyday-tools'] },
        publishedAt: '2026-12-04',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Six clauses to find first, three questions to ask about each, and the one you should never sign unread.',
        featuredImage: sampleRef('edition-lease'),
        values: { issue: 'No. 6' },
        body: md(
          'A lease is long because it has to be, not because every line matters equally. Most of what you need is in six places.',
          '## The six clauses to find first',
          '- How much, when and by what method the rent is paid.',
          '- How and when the rent can change.',
          '- What counts as damage and what counts as wear.',
          '- How much notice either side must give.',
          '- Who fixes what, and how quickly.',
          '- What happens to the deposit, and by when.',
          '## Three questions for each',
          'What does it say, in your own words? What would happen if it went wrong? What would you ask to change?',
          'If you cannot answer the second question for a clause, that is the clause to ask about before you sign.'
        )
      },
      {
        title: 'The one-page budget that survives a bad month',
        terms: { categories: ['small-money'] },
        publishedAt: '2026-11-27',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Three buckets, one line for surprises and a rule for what to cut first.',
        featuredImage: sampleRef('edition-budget'),
        values: { issue: 'No. 5' },
        body: md(
          'Most budgets fail in the first bad month, because they were built for an average month that never arrives.',
          'This one has three buckets: fixed, flexible and surprise. Fixed is what you cannot skip. Flexible is what you can. Surprise is a line with a number in it, even if the number is small.',
          'The rule: when a month goes wrong, cut the flexible bucket first and leave the surprise line alone, because that is the line that keeps the next bad month smaller.'
        )
      },
      {
        title: 'A short list of tools I would buy again',
        terms: { categories: ['everyday-tools'] },
        publishedAt: '2026-11-20',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Five things that have earned their drawer space, and one I would not.',
        featuredImage: sampleRef('edition-tools'),
        values: { issue: 'No. 4' },
        body: md(
          'This is not a recommendation list. It is what is still in use after a year of moving house twice.',
          '- A folding ruler that stays folded.',
          '- A pencil sharpener with a lid.',
          '- Scissors that cut paper and fabric and are kept for neither.',
          '- A torch with a magnet.',
          '- A tape measure with big numbers.',
          'The one I would not buy again is the multi-tool. It is fine at everything, which turns out to be the problem.'
        )
      },
      entry(RENEWAL_EDITION, {
        title: 'What to ask before you sign anything with a renewal date',
        terms: { categories: ['small-money'] },
        publishedAt: '2026-11-13',
        draft: false,
        authors: [{ credit: 'Iris Vane' }],
        excerpt: 'Subscriptions, warranties, memberships. One question about the date, and one about the exit.',
        featuredImage: sampleRef('edition-renewal'),
        values: { issue: 'No. 3' },
        body: md(
          'Anything that renews quietly is designed to be forgotten. The defence is boring and works: ask when it renews and ask how you stop it.',
          'If the answer to the second question is a phone call during office hours, treat that as part of the price.'
        )
      }),
      {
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
          'A good label has three parts: what it is, when it was made and what to do with it. Everything else is decoration.'
        )
      },
      {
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
          'Five things went. One came straight back, because I had cancelled the wrong one. That, honestly, is part of the report.'
        )
      }
    ]
  }
];
