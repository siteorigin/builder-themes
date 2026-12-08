/**
 * The Newsletter kit: a weekly email letter by one writer about gardening and the weather (Fieldnotes in the theme's
 * brief). Home asks for the reader's address first, then prints this week's letter in full; the Archive is a
 * collection of numbered past letters; About, Sponsor and Questions round it off. Every sign-up form waits for the
 * author to connect a mailing service.
 */
import type { LinkValue } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, siteKit } from '@catalogue/content-dsl';
import { signupSection } from '../layouts';

const ISSUES = '@collection:issues';
/** The sign-up form at the top of Home, which the header's button and other pages' notices go to. */
const SIGNUP: LinkValue = { ...pageLink('home'), anchor: 'signup' };
const WRITER = 'Ada Whitlock';
const SIGNUP_COPY = { eyebrow: 'By email', heading: 'Get the letter on Friday', lead: 'One email a week and nothing else. Every letter ends with a link to stop them, and it works the first time.', submitLabel: 'Sign up' };

export const NEWSLETTER_KIT: SiteKit = siteKit(
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'A weekly email letter by one writer: a sign-up and this week’s letter on Home, an archive of numbered issues, About, sponsorship rates and questions.',
    tags: ['newsletter', 'email', 'weekly', 'writer', 'letter', 'blog'],
    siteDescription: '{siteName} is a weekly letter about gardening and the weather, written from one small garden and sent every Friday morning.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place(
          'hero.centered',
          {
            eyebrow: 'A letter from the garden',
            heading: 'Weather, soil, and one job worth doing before Monday',
            lead: 'Every Friday morning, a letter from a small garden on a windy hill: what the week’s weather did, what I planted and what I lost, and what to do this weekend. Free, and about five minutes long.',
            note: `By ${WRITER}, every Friday at seven`
          },
          { variant: { layout: 'default' } }
        ),
        signupSection(b, SIGNUP_COPY, { anchor: 'signup', tone: 'muted' }),
        // This week's letter, in full. When the next one goes out, this one moves to the archive.
        b.place('content.text', {
          eyebrow: 'No. 118, December 4, 2026',
          heading: 'Where the cold goes at night',
          body: [
            'On Tuesday morning the lawn at the top of the garden was green and the lawn at the bottom was white. Same grass, same night, forty feet apart. If you have ever wondered why one corner of your garden loses its dahlias in October while the rest hold on until November, this is why.',
            'Cold air is heavy. On a still, clear night the ground gives up its heat to the sky, the air just above it chills, and that chilled air slides downhill like water, pooling in every hollow it finds. Gardeners call these hollows frost pockets, and most gardens have one.',
            '> Mine is the corner by the compost bins, where the fence stops the cold from draining any further.',
            'You can find yours without a thermometer. Go out early on the next clear, still morning after a cold night and look for the place where the frost lies longest. That is where the cold collects, and that is where the tender plants should not go.',
            '### What to do this weekend',
            'If a frost pocket is where you have put the fuchsias, the lemon verbena or anything else that sulks below freezing, lift them into pots and move them up the slope, or under the eaves of the house, before the next clear night.',
            'And if you are planning a hedge, think about where it stops. A hedge across the bottom of a slope makes a dam for cold air. Leave a gap at the lowest point and the cold will drain through it and away.',
            'Next week: the seed catalogs are in, and the three pages of each I read before anything else.'
          ]
        }, { variant: { layout: 'stacked' } }),
        b.place('blog.posts', { collection: ISSUES, eyebrow: 'The archive', heading: 'Earlier letters', lead: '', count: 3, showCategories: false, showAuthor: false }, { variant: { layout: 'standard' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who writes {siteName}, and from where.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'One garden, one writer, every Friday',
          lead: 'A letter about what grows, what does not and what the weather had to do with it.'
        }),
        b.place('content.text', {
          eyebrow: WRITER,
          heading: '',
          body: [
            'I garden a third of an acre on a hill that faces the sea wind, on clay that is wet for half the year and baked hard for the rest. I have kept a weather notebook here every morning for eleven years.',
            'The letter began as notes to a neighbor who had just moved in and asked what would grow. It turned out that a lot of people wanted to know what would grow, and why it had not.',
            '> I write about my own garden and nobody else’s. When I am wrong about something, the next letter says so.',
            'There is no shop and no course, and there never will be. The letter is free. Most weeks it carries a short paragraph from a sponsor, marked as theirs, and that pays for the mailing service.'
          ]
        }),
        b.place('features.grid', {
          eyebrow: 'From the notebook',
          heading: 'What goes into the Friday letter',
          lead: '',
          items: [
            { icon: 'sun', title: 'The week’s weather', description: 'What the notebook says: rain, frost, wind and sun, and how this week compares with the same week in other years.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'shovel', title: 'The work', description: 'What I did in the garden, what worked and what I would do differently.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'sprout', title: 'One plant', description: 'A single plant looked at closely: where it likes to grow and what it will put up with.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'calendar', title: 'This weekend', description: 'One job worth doing before Monday, and why now rather than next month.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { layout: 'four-columns' } }),
        signupSection(b, SIGNUP_COPY, { tone: 'muted' })
      ]),
      kitPage({ key: 'sponsor', title: 'Sponsor', route: '/sponsor/', description: 'Sponsor an issue of {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Sponsorship',
          heading: 'One sponsor a letter, marked as theirs',
          lead: 'The sponsor’s name goes at the top of the letter and a short paragraph near the end, in their words and clearly labeled.'
        }),
        b.place('pricing.menu', {
          eyebrow: '',
          heading: 'Rates',
          lead: 'Prices are in US dollars.',
          items: [
            { category: 'In the letter', name: 'One Friday', price: '$250', description: 'Your name at the top and a paragraph of up to 80 words near the end, with one link.', tags: '' },
            { category: 'In the letter', name: 'A month of Fridays', price: '$900', description: 'Four or five letters in a row, with a different paragraph each week if you like.', tags: 'Book at least four weeks ahead' },
            { category: 'On the site', name: 'The archive page', price: '$150 a month', description: 'A line with your name and link at the top of the archive, for a calendar month.', tags: '' }
          ],
          note: 'I take sponsors whose work has to do with gardens, weather or the outdoors, and turn down the rest. A sponsor’s products are never reviewed in the letter.'
        }),
        b.place('stats.row', {
          eyebrow: 'The terms',
          heading: 'The arrangement in figures',
          lead: '',
          items: [
            { value: '1', unit: 'sponsor', label: 'In a letter, never more', context: '' },
            { value: '80', unit: 'words', label: 'For the sponsor’s paragraph, written by you and marked as yours', context: '' },
            { value: '52', unit: 'letters', label: 'A year, one every Friday morning', context: '' },
            { value: '4', unit: 'weeks', label: 'The notice I need to book a date', context: '' }
          ],
          note: ''
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Booking',
          heading: 'Ask about a Friday',
          lead: 'Write with the Fridays or the month you have in mind and a line about what you do. I reply within a week.',
          primaryLabel: 'Email about a date',
          primaryLink: { type: 'email', target: 'sponsor@example.com' }
        }, { variant: { layout: 'default' } })
      ]),
      kitPage({ key: 'faq', title: 'Questions', route: '/questions/', description: 'Questions readers ask about {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Questions', heading: 'What readers ask before signing up', lead: 'If yours is not here, reply to any letter, or write to letters@example.com if you have not signed up yet. I read every one.' }),
        b.place('faq.list', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { question: 'Is it free?', answer: ['Yes, and it will stay free. Most letters carry a short paragraph from a sponsor, marked as theirs, which pays for the mailing service.'] },
            { question: 'When does it arrive?', answer: ['Every Friday at seven in the morning, Eastern time. If it has not come by eight, look in your spam folder and mark it as safe.'] },
            { question: 'Where is the garden?', answer: ['On a windy hill a mile from the sea, in USDA zone 7, on heavy clay. If your garden is colder, drier or sandier, the timings will be different and the reasons will be the same.'] },
            { question: 'Can I write to you?', answer: ['Yes. Reply to any letter you receive, or use the email address above. I answer what I can, and some questions turn into letters of their own, with your name left out unless you ask for it in.'] },
            { question: 'How do I stop it?', answer: ['Every letter ends with a link that stops them. One click, no questions, and no letter asking you to stay.'] }
          ]
        }),
        signupSection(b, SIGNUP_COPY, { tone: 'muted' })
      ])
    ],
    collections: [
      {
        key: 'issues',
        settings: {
          name: 'Archive',
          singularName: 'Letter',
          route: '/archive/',
          kind: 'editorial',
          taxonomies: {
            categories: { label: 'Seasons', terms: { autumn: { label: 'Autumn' }, winter: { label: 'Winter' } } },
            tags: { label: 'Tags', terms: { frost: { label: 'Frost' }, rain: { label: 'Rain' }, soil: { label: 'Soil' }, bulbs: { label: 'Bulbs' }, leaves: { label: 'Leaves' } } }
          }
        },
        entryLayout: 'article',
        archiveLayout: 'index',
        inMenu: true,
        entries: [
          {
            title: 'No. 117: Leave the leaves',
            terms: { categories: ['autumn'], tags: ['leaves', 'soil'] },
            publishedAt: '2026-11-27',
            draft: false,
            author: WRITER,
            excerpt: 'Why I stopped raking the borders, what the blackbirds found under the leaves, and the one place I still clear them.',
            body: [
              'For years I raked every leaf off the borders by the middle of November and felt good about it. Then I stopped, one wet autumn when I had no time, and the borders did better the next spring than they ever had.',
              'Leaves left on the soil break down over the winter into exactly what the soil needs. The worms pull them under. The blackbirds turn them over looking for what lives beneath, and by March most of them have gone.',
              '> The one place I still clear them is the lawn: left there, they smother the grass and leave yellow patches.',
              'This weekend: rake the lawn, and tip the leaves onto the borders instead of into a bag.'
            ].join('\n\n')
          },
          {
            title: 'No. 116: The wettest November in the notebook',
            terms: { categories: ['autumn'], tags: ['rain', 'soil'] },
            publishedAt: '2026-11-20',
            draft: false,
            author: WRITER,
            excerpt: 'Five inches of rain in three weeks, and what it means for clay: stay off the beds, and let the worms do the digging.',
            body: [
              'The rain gauge has been emptied every morning for three weeks, and the notebook says this is the wettest November in the eleven years I have kept it.',
              'On clay, the worst thing you can do now is walk on the beds. Wet clay squashes flat and stays flat, and the air that roots need is squeezed out of it until spring.',
              'This weekend: lay a plank across any bed you must work on, and spread your weight. Everything else can wait for a dry week.'
            ].join('\n\n')
          },
          {
            title: 'No. 115: Planting garlic by the soil, not the calendar',
            terms: { categories: ['autumn'], tags: ['bulbs', 'soil'] },
            publishedAt: '2026-11-13',
            draft: false,
            author: WRITER,
            excerpt: 'The packet says October. The soil says when it is ready. How to tell, and why it matters more than the date.',
            body: [
              'Garlic wants a cold spell to split into cloves, and it wants to have rooted before the ground freezes. Between those two is a window that moves a little every year.',
              'The test is simple: push a finger into the soil to the second knuckle. If it comes out cool and only damp, plant. If it comes out wet and sticky, wait a week.'
            ].join('\n\n')
          },
          {
            title: 'No. 114: The first frost, nine days early',
            terms: { categories: ['autumn'], tags: ['frost'] },
            publishedAt: '2026-11-06',
            draft: false,
            author: WRITER,
            excerpt: 'It came on a clear night after a warm day, as it always does. What it took, what it left, and how I knew it was coming.',
            body: [
              'The first frost came nine days earlier than the notebook’s average, on a clear night after a still, warm afternoon. Those are the nights to watch for.',
              'It took the dahlias and the last of the beans, and left the kale sweeter than it was the day before.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        // The archive first: it is what a visitor comes back for. The nameplate leads Home.
        links: [
          { label: 'Archive', link: collectionLink('issues') },
          { label: 'About', link: pageLink('about') },
          { label: 'Sponsor', link: pageLink('sponsor') },
          { label: 'Questions', link: pageLink('faq') }
        ],
        ctaLabel: 'Subscribe free',
        ctaLink: SIGNUP,
        // The hero and the signup bands carry the filled button; the masthead's stays quiet.
        ctaStyle: 'secondary'
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'A weekly letter about gardening and the weather, sent every Friday morning.',
        linksHeading: 'The letter',
        links: [
          { label: 'Archive', link: collectionLink('issues'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Sponsor', link: pageLink('sponsor'), column: '1' },
          { label: 'Questions', link: pageLink('faq'), column: '1' }
        ],
        contact: [
          { label: 'letters@example.com', link: { type: 'email', target: 'letters@example.com' } },
          { label: 'sponsor@example.com', link: { type: 'email', target: 'sponsor@example.com' } }
        ],
        copyright: '© {year} {siteName}. Written and sent by one person.'
      })
    ]
  }
);
