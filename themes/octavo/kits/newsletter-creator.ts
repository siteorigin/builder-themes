/**
 * Useful on Fridays: an independent weekly newsletter. Home states the promise and cadence, shows a real sample
 * edition before it asks for an address, lists the recent editions and the writer, and ends in the signup. The
 * archive needs no address. The route plan is:
 *   /                    Home (page)
 *   /editions/           Archive (collection index), with /editions/category/<topic>/
 *   /editions/<slug>/    Edition detail (entry)
 *   /about/              About (page)
 *   /subscribe/          Subscribe (page)
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, siteKit } from '@catalogue/content-dsl';
import { NEWSLETTER_COLLECTIONS } from './newsletter-data';
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';

const EDITIONS = '@collection:editions';

/** The signup, not connected to any form service until its owner connects one: it says so rather than claiming success. */
const signup = { endpoint: '', accessKey: '' };

// The archive's two topics: under Archive in the masthead and in the colophon.
const editionTopics = [
  navLink('topic-tools', 'Everyday tools', termLink('editions', 'categories', 'everyday-tools')),
  navLink('topic-money', 'Small money', termLink('editions', 'categories', 'small-money'))
];

export const NEWSLETTER_CREATOR_KIT: SiteKit = siteKit(
  {
    id: 'newsletter-creator',
    name: 'Useful on Fridays',
    description: 'An independent newsletter: its promise and a sample edition on Home, the archive, one page for each edition, About and Subscribe.',
    siteTypes: ['publication', 'personal'],
    tags: ['newsletter', 'email', 'writer', 'archive', 'creator'],
    siteDescription: '{siteName}: a short weekly note of small, useful things for ordinary life.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.centered', {
          eyebrow: 'Everyday tools and small money',
          heading: 'Three small, useful things, every Friday',
          lead: 'A short email about what is worth buying, keeping or reading twice.',
          primaryLabel: 'Read the sample',
          primaryLink: { type: 'anchor', target: 'sample' },
          secondaryLabel: '',
          secondaryLink: null,
          note: 'Written by Iris Vane. Free, and you can leave whenever you like.'
        }),
        b.place('edition.preview', {
          eyebrow: 'A sample edition',
          issue: 'No. 31',
          date: 'December 4, 2026',
          heading: 'How to read a lease in ten minutes',
          lead: 'Six clauses to find first, three questions to ask about each, and the one you should never sign unread.',
          // The edition's own opening, ending on its complete first list.
          body: [
            { type: 'p', spans: [{ text: 'A lease is long because it has to be, not because every line matters equally. Most of what you need is in six places.' }] },
            { type: 'h3', spans: [{ text: 'The six clauses to find first' }] },
            {
              type: 'ul',
              items: [
                [{ text: 'How much, when and by what method the rent is paid.' }],
                [{ text: 'How and when the rent can change.' }],
                [{ text: 'What counts as damage and what counts as wear.' }],
                [{ text: 'How much notice either side must give.' }],
                [{ text: 'Who fixes what, and how quickly.' }],
                [{ text: 'What happens to the deposit, and by when.' }]
              ]
            }
          ],
          actionLabel: 'Browse every edition',
          actionLink: collectionLink('editions')
        }, { anchor: 'sample' }),
        signupSection(b, { eyebrow: 'Fridays', heading: 'Get the next edition', lead: 'One email a week. It contains three short items and nothing you have to click. Each edition is also kept in the archive.', ...signup }, 'inverse'),
        b.place('blog.posts', { collection: EDITIONS, heading: 'Recent editions', eyebrow: '', count: 4, skip: 1, showExcerpt: true, showAuthor: false }, { variant: { layout: 'ledger' } }),
        b.place('content.text', {
          eyebrow: 'Who writes it',
          heading: 'Iris Vane',
          body: [
            'Useful on Fridays is written by Iris Vane, from a spare room, between other work. Each edition is one page of things she has tried and would try again.',
            'She replies to every message that has a question in it.'
          ]
        }),
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'What {siteName} is, and who writes it.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A short weekly note', lead: 'What it is, how it is made and how to leave.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'How it works',
          body: [
            'Each Friday, one email with three short items about everyday tools and small money. Each item says what it is, why it was worth including and what to do next.',
            'Every edition is kept in the archive, so you can read before you subscribe and after you leave.'
          ]
        }),
        signupSection(b, { eyebrow: 'Fridays', heading: 'Subscribe', lead: 'One short email each Friday: three small, useful things about everyday tools and small money, and a link to the archive. Nothing else is sent.', ...signup }, 'muted')
      ]),
      kitPage({ key: 'subscribe', title: 'Subscribe', route: '/subscribe/', description: 'Subscribe to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Subscribe', heading: 'Get it on Fridays', lead: 'One short email a week. No accounts, nothing to click.' }),
        signupSection(b, { eyebrow: '', heading: 'Subscribe by email', lead: 'You will get a confirmation first. Each edition links to the archive and to a way to leave.', ...signup }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you subscribe',
          lead: 'Short answers about how the weekly email works.',
          items: [
            { id: 'q1', question: 'How often does it arrive?', answer: 'Once a week, on Friday.' },
            { id: 'q2', question: 'What does it cost?', answer: 'Nothing.' },
            { id: 'q3', question: 'Can I read before I subscribe?', answer: 'Yes. Every edition is in the archive.' }
          ]
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: NEWSLETTER_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'Everyday tools and small money, every Friday.',
      links: [navLink('n1', 'Archive', collectionLink('editions')), ...underAbove(editionTopics), navLink('n2', 'About', pageLink('about'))],
      ctaLabel: 'Subscribe',
      ctaLink: pageLink('subscribe'),
      ctaStyle: 'secondary'
    }),
    footer: (b) => colophon(b, { tagline: 'A short weekly note of small, useful things.', linksHeading: 'Editions', links2Heading: 'The newsletter', links: [
      { id: 'f1', label: 'Every edition', link: collectionLink('editions'), column: '1' },
      ...editionTopics.map((t) => ({ ...t, id: `f-${t.id}`, column: '1' })),
      { id: 'f2', label: 'About', link: pageLink('about'), column: '2' },
      { id: 'f3', label: 'Subscribe', link: pageLink('subscribe'), column: '2' }
    ], contactHeading: '', contact: [], legal: [] })
  }
);
