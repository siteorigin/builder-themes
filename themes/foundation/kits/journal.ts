/**
 * The Journal kit: a site built around a blog. Home opens on the newest post, the journal itself is a collection
 * with four sample posts on Foundation's article layout, and About and Contact round it off.
 */
import type { SiteKit } from '@catalogue/content';
import { cardAndIndex, indexHeading, letterForm, OPEN_FACTS } from '../layouts/parts';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const JOURNAL = '@collection:journal';

export const JOURNAL_KIT: SiteKit = siteKit(
  {
    id: 'journal',
    name: 'Journal',
    description:
      'A blog-led site for a writer, studio or small publication: Home opens on the newest post in a frame, beside an index of the rest, then a newsletter signup, the journal is a collection of articles with categories and tags, About says why and who writes, and Contact takes letters and corrections.',
    siteTypes: ['publication', 'personal'],
    tags: ['blog', 'journal', 'newsletter', 'articles', 'writer', 'personal blog', 'magazine', 'editorial', 'news'],
    siteDescription: '{siteName}: notes on making calm, practical homes, from the people who design them.',
    // A pale blue page with the lead story on white: a publication, not a studio.
    variation: 'harbour',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The newest post opens the page, picture and words in one frame, with the rest as an index beside it: one feed, so
        // no post shows twice.
        b.place(
          'blog.posts',
          { collection: JOURNAL, heading: 'Notes on making a home work', headingLevel: 'h1', eyebrow: '', lead: 'What each project teaches us, written down.', count: 4 },
          { variant: { layout: 'featured' }, overrides: { root: { base: { paddingBlockEnd: tok('space.lg') } } } }
        ),
        // The way on from the four newest, for a reader who wants the rest.
        b.el('more-notes', 'div', { name: 'More notes', styles: { base: { paddingInline: tok('container.gutter') } } }, [
          b.el('more-notes-row', 'div', { name: 'Row', styles: { base: { layout: 'row', justify: 'end', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingBlockStart: tok('space.xs'), borderBlockStart: '1px solid color-mix(in srgb, currentColor 22%, transparent)' }, phone: { justify: 'start' } } }, [
            b.link('all-notes', collectionLink('journal'), 'All notes', 'text', { icon: 'arrow-right', iconPosition: 'end', styles: { base: { minHeight: '44px' } } })
          ])
        ]),
        // A block, so it goes in a section of its own, which gives it the page's gutters and room like its neighbours.
        // Not connected to any form service until the author connects it.
        b.place('layout.section', {}, { slots: { content: [b.place('block.signup', { headingLevel: 'h2', heading: 'A new note, now and then', lead: 'We write when a project teaches us something. No spam, and you can leave at any time.', endpoint: '', accessKey: '' })] } }),
        b.place('content.media', {
          eyebrow: 'Who writes this',
          heading: 'Written at the table, not from the showroom',
          body: ['The people who design the rooms write the notes: what worked, what we changed and what we would do differently next time.'],
          points: [],
          image: sampleImage('studio'),
          actionLabel: '',
          linkLabel: 'About us',
          link: pageLink('about')
        }, { variant: { layout: 'media-end', tone: 'muted' } })
      ]),
      // A publication's About: what it is for and who writes it, with no pictures of rooms to sell.
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who writes {siteName}.' }, (b) => [
        // The front page again, with a letter in place of the lead story and the writers as its index.
        cardAndIndex(b, [
          b.text('letter-title', 'h1', 'A notebook kept in public', { styles: { base: { textStyle: tok('text.display') }, tablet: { textStyle: tok('text.h2') } } }),
          b.rich('letter', [
            'Every project leaves something worth keeping: a measurement that mattered, a paint that behaved badly, a question we should have asked sooner. We used to leave these in a drawer. Now we write them up.',
            'Each note covers **one decision in one room**. If we change our minds later, we say so in the note itself and keep the date of the change.'
          ], { styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } } })
        ], [
          indexHeading(b, 'writers', 'Who holds the pen'),
          b.place('block.facts', {
            heading: '',
            items: [
              { label: 'Hannah Wells', value: 'Kitchens, small rooms and the questions worth asking before anything is drawn.' },
              { label: 'Sofia Alvarez', value: 'Color, paint and cloth, each tested on a real wall first.' },
              { label: 'Marcus Lee', value: 'Checks every measurement, price and date before a note goes out.' }
            ]
          }, { variant: { layout: 'stacked' }, overrides: { ...OPEN_FACTS, label: { base: { textStyle: tok('text.h3'), color: tok('color.text') } }, value: { base: { textStyle: tok('text.body'), color: tok('color.muted') } } } })
        ]),
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Where a note gets written',
          headingLevel: 'h2',
          lead: 'By the north window, the morning after a site visit, while the measurements are still in the notebook.',
          image: sampleImage('desk'),
          caption: 'The pen is for drafts. Dates and corrections go in blue.'
        }, { variant: { frame: 'plain' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } }, heading: { base: { textStyle: tok('text.h2') } }, container: { base: { rowGap: tok('space.xl') } } } }),
        b.place('blog.posts', { collection: JOURNAL, eyebrow: '', heading: 'Start with one of these', lead: '', count: 3 })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        // A letter to write, on the card, and the two addresses beside it.
        cardAndIndex(b, [
          letterForm(b, { heading: 'Write to the editors', lead: 'Spotted a mistake, or have a room you would like us to write about? We read every letter, and corrections are made in the note itself, with the date beside them.' })
        ], [
          // One picture with nothing round it, which is simply not there on a site without it.
          b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: [{ image: sampleImage('letters'), caption: '', action: 'none' }] }, {
            overrides: { root: { base: { paddingBlock: '0px', paddingInline: '0px', background: 'transparent' } }, grid: { base: { gridTemplate: 'minmax(0, 1fr)' } }, image: { base: { aspectRatio: '3/2' } } }
          }),
          b.place('block.facts', {
            heading: 'Or by email',
            items: [
              { label: 'Letters and questions', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
              { label: 'Corrections', value: 'corrections@example.com', link: { type: 'email', target: 'corrections@example.com' } }
            ]
          }, { variant: { layout: 'stacked' }, overrides: OPEN_FACTS })
        ])
      ])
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
              terms: { planning: { label: 'Planning' }, color: { label: 'Color' }, 'small-spaces': { label: 'Small spaces' } }
            },
            tags: {
              label: 'Tags',
              terms: { kitchens: { label: 'Kitchens' }, lighting: { label: 'Lighting' }, paint: { label: 'Paint' }, reading: { label: 'Reading' } }
            }
          }
        },
        entryLayout: 'article',
        archiveLayout: 'index',
        inMenu: true,
        entries: [
          {
            title: 'Start with the chair, not the sofa',
            terms: { categories: ['planning'], tags: ['reading'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'One chair you love tells you the size, the light and the color of everything around it. The sofa can wait.',
            featuredImage: sampleRef('cobalt-chair'),
            body: [
              'Most living rooms are planned around the largest thing in them. We like to begin with the one that gets used alone, for an hour, by someone who chose to sit there.',
              '## Find the hour first',
              'Sit in the empty room at the time you would use it most. The place you drift to, usually near the window and out of the way of the door, is where the chair goes.',
              '## Let it have the color',
              'A chair is small enough to be brave with. Give it the strongest color in the room and keep the walls, the rug and the curtains within a few shades of each other.',
              '## Then measure for the rest',
              'Leave a hand’s width behind the chair and room to walk past its feet. What remains is the true size of the sofa, and it is often smaller than the one you had in mind.'
            ].join('\n\n')
          },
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
            terms: { categories: ['color'], tags: ['paint', 'lighting'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'Why the same white looks warm in one room and gray in the next, and how to test it properly.',
            featuredImage: sampleRef('bedroom'),
            body: [
              'Every white carries a little of another color, and the light in a room brings it out.',
              '## Look at the undertone first',
              'Hold the swatches against a sheet of plain printer paper. Next to it, a warm white leans yellow or pink and a cool one leans blue or green, and that lean is what the room will exaggerate.',
              '## Test large, on two walls',
              'Paint each sample at least the size of a sheet of newspaper, one on the wall facing the window and one beside it. A small chip reads differently from a whole wall.',
              '## Look morning, evening and under lamps',
              'North light cools a white and evening lamps warm it. Live with the samples for a week, checking at the hours you use the room most, and only then decide.'
            ].join('\n\n')
          },
          {
            title: 'A reading corner in a square meter',
            terms: { categories: ['small-spaces'], tags: ['reading', 'lighting'] },
            publishedAt: '2026-07-21',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'A good chair, a good lamp and somewhere to put the cup down: the rest is optional.',
            featuredImage: sampleRef('reading'),
            body: [
              'You do not need a library. You need a chair you can sit in for an hour, a lamp behind your shoulder and a surface within reach.',
              '## The chair',
              'Choose one you can sit in with your feet on the floor and your back supported, about 75 centimeters wide. Angle it a little toward the room rather than square to the wall.',
              '## The lamp',
              'Put it behind and to the side of the shoulder you turn the page with, with the shade just above eye level when you sit, so the light falls on the page and not in your eyes.',
              '## The surface',
              'A small side table on the other side, at the height of the chair arm, takes a cup and a book. Shelves above it can wait.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', surface: 'inverse' })],
    footer: (b) => [b.place('shell.footer', {
      linksHeading: 'Read',
      contactHeading: 'Write to us',
      contact: [
        { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { label: 'corrections@example.com', link: { type: 'email', target: 'corrections@example.com' } }
      ], siteName: '{siteName}', tagline: 'Notes on making calm, practical homes.', copyright: '© {year} {siteName}.' })]
  }
);
