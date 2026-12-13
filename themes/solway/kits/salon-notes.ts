import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';

/** A pinned note for the gallery. Other pages take the latest notes in publication order. */
export const LENGTH_NOTE = 'en_chairlength';

const notes: (KitCollection['entries'][number] & { entryId: string })[] = [
  {
    entryId: LENGTH_NOTE,
    title: 'How short is a trim?',
    slug: 'how-short-is-a-trim',
    draft: false,
    publishedAt: '2026-11-23',
    authors: [{ credit: 'Marisol Reyes' }],
    terms: { categories: ['cuts'] },
    excerpt: 'One person’s tidy-up is another person’s big change. Here’s how I check the length with you at the mirror.',
    featuredImage: sampleRef('salon-work-1'),
    body: [
      'A client once showed me a photograph of a bob and said, “I’d like this, but I need it to go up for work.” We spent the first few minutes putting her hair into a ponytail.',
      'That told me which lengths at the front had to stay. We could take much more off the back than she’d imagined.',
      '## Start with the bit you want to keep',
      'Tuck it behind your ear. Tie it up. Point to the curl that always sits just where you like it. You can show me a lot before either of us reaches for a comb.',
      '## Show me where it should fall',
      'A finger against your collar or your chin gives us a mark that we can both see. If your hair springs up as it dries, show me where you want the ends to sit when it’s dry.',
      '## And the picture?',
      'Bring it. Tell me what caught your eye, even if it’s only the line at the back. Then we’ll hold up a section of your own hair in the mirror and agree how much comes off.'
    ].join('\n\n')
  },
  {
    entryId: 'en_chaircolour',
    title: 'Bring two pictures of your colour',
    slug: 'two-pictures-of-your-colour',
    draft: false,
    publishedAt: '2026-11-16',
    authors: [{ credit: 'Tom Ashby' }],
    terms: { categories: ['colour'] },
    excerpt: 'A favourite photo and one taken on an ordinary morning make a good pair for a colour consultation.',
    featuredImage: sampleRef('salon-work-6'),
    body: [
      'When someone shows me a photograph of a colour they love, my first question is where to look. Is it the light around the face? The darker roots? The warm ends?',
      '## Find a picture of a good hair day',
      'It can be a picture of you, even one from years ago. Pick out the bit you remember liking. I often hear “that little streak by my temple” or “the way it looked when I put it up”.',
      '## Take another by a window',
      'Wear your hair as you usually do. If you can see the roots and the ends together, so much the better. We’ll look at both pictures with your hair down in the daylight here.',
      '## Tell me when you’d like to come back',
      'If a visit every few months suits you, say so. We can talk about where to put the lighter strands and what you’re likely to see at the parting between visits.'
    ].join('\n\n')
  },
  {
    entryId: 'en_chairoccasion',
    title: 'What time do you need to leave?',
    slug: 'planning-occasion-hair',
    draft: false,
    publishedAt: '2026-11-09',
    authors: [{ credit: 'Nia Okafor' }],
    terms: { categories: ['styling'] },
    excerpt: 'When I’m planning hair for an occasion, I start with the train, the taxi or the walk to the ceremony.',
    featuredImage: sampleRef('salon-work-5'),
    body: [
      'A wedding at two can mean a train at eleven, a family photograph at ten or a long breakfast with friends. Tell me which one is on your day.',
      '## Work backwards together',
      'Give me the time you need to walk out of the salon. Let me know if anyone else is coming in for styling too. There are two chairs here, so knowing the order helps us plan a quiet morning.',
      '## Bring the things that go in your hair',
      'If you have a favourite slide or a comb, bring it to the consultation. We can check which way the teeth point and try it with your hair up. A picture of the neckline of your outfit helps too.',
      '## Leave room to get dressed',
      'Think about what needs to come off over your head. A shirt with buttons is an easy thing to forget until you’re standing in the hall in a jumper with a very tidy braid.'
    ].join('\n\n')
  }
];

export const SALON_NOTES: KitCollection = {
  key: 'journal',
  settings: {
    kind: 'editorial',
    name: 'Chair notes',
    singularName: 'Note',
    route: '/notes/',
    pages: { archive: true, detail: true },
    taxonomies: {
      categories: { label: 'Topics', terms: { cuts: { label: 'Cuts' }, colour: { label: 'Colour' }, styling: { label: 'Styling' } } }
    },
    termArchives: false
  },
  entryLayout: 'article',
  archiveLayout: 'journal',
  entries: notes
};
