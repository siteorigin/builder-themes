/**
 * The Journal kit: a site built around a blog. Home opens on the newest post, the journal itself is a collection
 * with four sample posts on Foundation's article layout, and About and Contact round it off.
 */
import type { SiteKit } from '@catalogue/content';
import { cardAndIndex, indexHeading, OPEN_FACTS, OPEN_FORM } from '../layouts/parts';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const JOURNAL = '@collection:journal';

/** The sheet a letter is written on: wide margins, and no more page than a letter needs. */
const LETTER_PAPER = { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: '60rem', marginInline: 'auto', background: tok('color.surface'), color: tok('color.text'), radius: tok('radius.frame'), shadow: tok('shadow.frame'), paddingBlock: tok('space.3xl'), paddingInline: '7rem' };

/** What the editors write themselves, in the notebook's blue. */
const BY_HAND = { textStyle: tok('text.h3'), color: tok('color.brand'), maxWidth: '30em', customCss: 'font-style: italic; font-weight: 400; font-size: 1.25rem; line-height: 1.6' };

/** A small picture stuck in the sheet's top corner, level with the greeting it leaves room for. */
const STAMP = {
  base: { width: '8.5rem', aspectRatio: '4/5', objectFit: 'cover', customCss: 'align-self: flex-end; margin-block-end: -13.5rem; rotate: 2.5deg' },
  tablet: { width: '6rem', customCss: 'align-self: flex-end; margin-block-end: -10.4rem; rotate: 2.5deg' },
  phone: { width: '5.5rem', customCss: 'align-self: flex-end; margin-block-end: -1rem; rotate: 2.5deg' }
};

/** The form with no boxes: each answer is written on the paper's own lines. */
const WRITTEN_ON = {
  root: OPEN_FORM.root,
  inner: OPEN_FORM.inner,
  heading: { base: { textStyle: tok('text.h1') } },
  field: {
    base: {
      textStyle: tok('text.lead'),
      background: 'transparent',
      radius: '0px',
      paddingInline: '0px',
      paddingBlock: '0px',
      customCss: 'border-width: 0; line-height: 2.5rem; min-height: 2.5rem; background-image: linear-gradient(to top, color-mix(in srgb, var(--so-color-text) 55%, transparent) 1px, transparent 1px); background-size: 100% 2.5rem'
    }
  }
};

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
        b.el('more-notes', 'div', { name: 'More notes', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } }, [
          b.el('more-notes-row', 'div', { name: 'Row', styles: { base: { layout: 'row', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
            b.link('all-notes', collectionLink('journal'), 'All notes', 'text', { icon: 'arrow-right', iconPosition: 'end', styles: { base: { minHeight: '44px' } } })
          ])
        ]),
        b.place('content.media', {
          eyebrow: 'Who writes this',
          heading: 'Written at the table, not from the showroom',
          body: ['The people who design the rooms write the notes: what worked, what we changed and what we would do differently next time.'],
          points: [],
          image: sampleImage('studio'),
          actionLabel: '',
          linkLabel: 'About us',
          link: pageLink('about')
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        // A block, so it goes in a section of its own, which gives it the page's gutters and room like its neighbours.
        // Not connected to any form service until the author connects it.
        b.place('layout.section', {}, { slots: { content: [b.place('block.signup', { headingLevel: 'h2', heading: 'A new note, now and then', lead: 'We write when a project teaches us something. No spam, and you can leave at any time.', endpoint: '', accessKey: '' })] }, overrides: { root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } } })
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
          caption: 'The pencil is for drafts. Dates and corrections go in blue.'
        }, { variant: { frame: 'plain' }, overrides: { root: { base: { paddingBlock: tok('space.2xl') } }, heading: { base: { textStyle: tok('text.h2') } }, container: { base: { rowGap: tok('space.xl') } } } }),
        b.place('blog.posts', { collection: JOURNAL, eyebrow: '', heading: 'Start with one of these', lead: '', count: 3 })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        // A letter, begun for you: who it is to, the page to write it on, and where to sign.
        b.place('layout.section', {}, {
          slots: {
            content: [
              b.el('letter', 'div', { name: 'Letter', styles: { base: LETTER_PAPER, tablet: { paddingInline: tok('space.2xl') }, phone: { paddingInline: tok('space.md'), paddingBlock: tok('space.xl') } } }, [
                // Where the stamp goes.
                b.image('stamp', sampleImage('letters'), { name: 'Stamp', styles: STAMP }),
                b.place('block.signup', {
                  eyebrow: '',
                  headingLevel: 'h1',
                  heading: 'Dear Hannah, Sofia and Marcus,',
                  lead: '',
                  fields: [
                    { label: 'Your letter', name: 'message', type: 'textarea', required: true, placeholder: '' },
                    { label: 'Signed', name: 'name', type: 'text', required: true, placeholder: '' },
                    { label: 'Write back to me at', name: 'email', type: 'email', required: true, placeholder: '' }
                  ],
                  submitLabel: 'Send the letter',
                  endpoint: '',
                  accessKey: ''
                }, { overrides: WRITTEN_ON }),
                b.el('postscript', 'div', { name: 'Postscript', styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'start' } } }, [
                  b.text('postscript-text', 'p', 'P.S. If it is a mistake you have found, Marcus checks every one, and we mend the note itself with the date beside it. Send it to', { name: 'Postscript text', styles: { base: BY_HAND } }),
                  b.link('postscript-address', { type: 'email', target: 'corrections@example.com' }, 'corrections@example.com', 'link', { name: 'Corrections address', styles: { base: { ...BY_HAND, customCss: `${BY_HAND.customCss}; display: inline-flex; align-items: center; min-height: 44px` } } })
                ])
              ])
            ]
          },
          overrides: { root: { base: { paddingBlock: tok('space.2xl') }, phone: { paddingInline: tok('space.sm'), paddingBlock: tok('space.md') } } }
        })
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
          },
          // What the notebook keeps in its margin beside a note.
          fields: {
            drawing: { type: 'image', label: 'Drawing', default: { assetId: null, alt: '' }, description: 'A sketch made while deciding. It stands in the margin of the note and opens it in the index.' },
            crossedOut: { type: 'string', label: 'First thought', default: '', description: 'What you were going to do, before you changed your mind. It is shown crossed out.' },
            changed: { type: 'string', label: 'Changed since', default: '', multiline: true, description: 'What you did instead, or would say differently now, with the date. Left empty, the margin says nothing.' }
          }
        },
        entryLayout: 'notebook',
        archiveLayout: 'spread',
        inMenu: true,
        entries: [
          {
            title: 'Start with the chair, not the sofa',
            terms: { categories: ['planning'], tags: ['reading'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'I drew the sofa first. By the time I got to the blue chair, the only place left for it was in the path of the door.',
            featuredImage: sampleRef('cobalt-chair'),
            values: { drawing: sampleRef('drawn-chair'), crossedOut: 'Against the wall.', changed: 'December 3: a hand’s width out, turned to the light.' },
            body: [
              'So I rubbed out the sofa. On the second plan there was just the window, the swing of the door and a little blue bean for the chair.',
              '## Where the book goes',
              'Try this with a book open on your knees. Sit with your back to the window and your head casts a shadow across the page. Turn sideways and the light comes across both pages. That small turn takes rather a lot of room behind the chair.',
              'I’d allowed a hand’s width at the back. Once I sat down I wanted the same again at the side, for a cup I could reach without looking up.',
              '## Now draw the sofa',
              'Leave the book open on the arm and walk in from the hall with a basket of washing. The bit of floor you cross belongs to the door. The bit you can still see along the far wall is how much sofa to buy.'
            ].join('\n\n')
          },
          {
            title: 'Three questions to ask before you plan a kitchen',
            terms: { categories: ['planning'], tags: ['kitchens', 'lighting'] },
            publishedAt: '2026-10-14',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'The dog was missing from my first kitchen plan. So was the child doing spelling at the table.',
            featuredImage: sampleRef('school-morning'),
            values: { drawing: sampleRef('drawn-kitchen'), crossedOut: 'Cutlery here.', changed: 'October 20: move it to the stove. The dog sleeps here.' },
            body: [
              'I’d drawn the room at dinnertime. To find a home for the cutlery drawer I had to start again at breakfast.',
              '## What did you make this morning?',
              'Walk me through the toast. Where did you put the bread down to butter it? Where did the crumbs go? I draw the route with a pencil, all the way to the bin.',
              '## Who else was there?',
              'Pull the cutlery drawer right out. It takes up roughly the space of a sleeping dog. And a chair pulled back from the table takes up the rest. We moved the drawer next to the stove.',
              '## Where was the light?',
              'The brightest patch was at the end of the table. It seemed a pity to give it to the toaster when somebody was trying to tell a b from a d. We left that end free for the schoolbooks.'
            ].join('\n\n')
          },
          {
            title: 'Choosing a white that stays white',
            terms: { categories: ['color'], tags: ['paint', 'lighting'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Sofia Alvarez' }],
            excerpt: 'I painted the same white on two walls of one room. By lunchtime I could not have told you they came out of the same tin.',
            featuredImage: sampleRef('test-patches'),
            values: { drawing: sampleRef('drawn-white'), crossedOut: 'Give it three days.', changed: 'October 9: give it a week. It rained for all three.' },
            body: [
              'Every white carries a little of another color, and the light in a room brings it out. The name on the tin will not warn you.',
              '## Look at the undertone first',
              'Hold the swatches against a sheet of plain printer paper. Next to it, a warm white leans yellow or pink and a cool one leans blue or green, and that lean is what the room will exaggerate.',
              '## Test large, on two walls',
              'Paint each sample at least the size of a sheet of newspaper, one on the wall facing the window and one beside it. Do not tidy the edges. A small chip reads differently from a whole wall, and a neat one is harder to disbelieve.',
              '## Look morning, evening and under lamps',
              'North light cools a white and evening lamps warm it. Live with the squares for a week, checking at the hours you use the room most, and only then decide. The one you stop noticing is the one to buy.'
            ].join('\n\n')
          },
          {
            title: 'A reading corner in a square meter',
            terms: { categories: ['small-spaces'], tags: ['reading', 'lighting'] },
            publishedAt: '2026-07-21',
            draft: false,
            authors: [{ credit: 'Hannah Wells' }],
            excerpt: 'There was room on the landing for a chair and a lamp. The trouble was finding somewhere to put a cup of tea.',
            featuredImage: sampleRef('landing-chair'),
            values: { drawing: sampleRef('drawn-corner'), crossedOut: 'A smaller chair.', changed: 'August 2: turn it instead. The table fits in the corner.' },
            body: [
              'On squared paper the seat looked enormous. I kept shaving a little off each arm until I’d drawn a chair I wouldn’t want to sit in.',
              '## Cut the chair out',
              'I traced the original chair at the same scale onto a scrap of paper, cut it out and turned it in the square. Two little triangles of floor appeared, one behind each arm.',
              'The narrow one took the foot of the lamp. In the other I drew a circle the size of a saucer, then a slightly bigger one for the table.',
              '## Try it with your eyes on the page',
              'Sit back, open a book and reach for the cup. If you have to lean forward, pull the table a little closer. That last inch is much easier to find with your hand than with a ruler.'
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
