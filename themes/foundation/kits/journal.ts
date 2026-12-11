/**
 * The Journal kit: a site built around a blog. Home leads with the latest posts, the journal itself is a collection
 * with three sample posts on Foundation's article layout, and About and Contact round it off.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleRef, siteKit } from '@catalogue/content-dsl';

const JOURNAL = '@collection:journal';

export const JOURNAL_KIT: SiteKit = siteKit(
  {
    id: 'journal',
    name: 'Journal',
    description:
      'A blog-led site for a writer, studio or small publication: Home leads with the latest posts and a newsletter signup, the journal is a collection of articles with categories and tags, and About and Contact round it off.',
    siteTypes: ['publication', 'personal'],
    tags: ['blog', 'journal', 'newsletter', 'articles', 'writer', 'personal blog', 'magazine', 'editorial', 'news'],
    siteDescription: '{siteName}: notes on making calm, practical homes, from the people who design them.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.centered', {
          eyebrow: 'The journal',
          heading: 'Notes on making a home work',
          lead: 'Room by room, material by material: what we learn on every project, written down.',
          primaryLabel: 'Read the journal',
          primaryLink: collectionLink('journal'),
          secondaryLabel: 'About us',
          secondaryLink: pageLink('about'),
          note: ''
        }),
        b.place('blog.posts', { collection: JOURNAL, heading: 'Latest from the journal', eyebrow: '' }, { variant: { tone: 'muted' } }),
        b.place('block.signup', { endpoint: '', accessKey: '' })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', layout: 'about', description: 'Who writes {siteName}.' }),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', layout: 'contact', description: 'Write to {siteName}.' })
    ],
    collections: [
      {
        key: 'journal',
        settings: {
          name: 'Journal',
          singularName: 'Post',
          route: '/journal/',
          kind: 'editorial',
          // The groupings the ready-made Posts blog starts with, with the terms the sample posts are filed under.
          taxonomies: {
            categories: {
              label: 'Categories',
              terms: { planning: { label: 'Planning' }, colour: { label: 'Colour' }, 'small-spaces': { label: 'Small spaces' } }
            },
            tags: {
              label: 'Tags',
              terms: { kitchens: { label: 'Kitchens' }, lighting: { label: 'Lighting' }, paint: { label: 'Paint' }, reading: { label: 'Reading' } }
            }
          }
        },
        entryLayout: 'article',
        inMenu: true,
        entries: [
          {
            title: 'Three questions to ask before you plan a kitchen',
            terms: { categories: ['planning'], tags: ['kitchens', 'lighting'] },
            publishedAt: '2026-10-14',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'Before choosing a single cabinet, settle how you cook, who else is in the room and where the light falls.',
            featuredImage: sampleRef('kitchen'),
            body: [
              'A kitchen plan starts long before the catalogue. These are the questions we ask first.',
              '## How do you actually cook?',
              'Daily meals for one need different space from weekend cooking for ten. Be honest about which it is.',
              '## Who else is in the room?',
              'Homework, guests, the dog: a kitchen is rarely just for cooking. Plan where they will be.',
              '## Where does the light fall?',
              'Put the work where the daylight is, and plan the lamps for the evenings.'
            ].join('\n\n')
          },
          {
            title: 'Choosing a white that stays white',
            terms: { categories: ['colour'], tags: ['paint', 'lighting'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'Why the same white looks warm in one room and grey in the next, and how to test it properly.',
            featuredImage: sampleRef('bedroom'),
            body: [
              'Every white carries a little of another colour, and the light in a room brings it out.',
              'Paint large samples on two walls, look at them morning and evening for a week, and only then decide.'
            ].join('\n\n')
          },
          {
            title: 'A reading corner in a square metre',
            terms: { categories: ['small-spaces'], tags: ['reading', 'lighting'] },
            publishedAt: '2026-07-21',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'A good chair, a good lamp and somewhere to put the cup down: the rest is optional.',
            featuredImage: sampleRef('reading'),
            body: 'You do not need a library. You need a chair you can sit in for an hour, a lamp behind your shoulder and a surface within reach.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}' })],
    footer: (b) => [b.place('shell.footer', { siteName: '{siteName}', tagline: 'Notes on making calm, practical homes.', copyright: '© {year} {siteName}.' })]
  }
);
