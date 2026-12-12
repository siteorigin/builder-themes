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
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import type { LinkValue } from '@shared/types';
import { NEWSLETTER_COLLECTIONS } from './newsletter-data';
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';

const EDITIONS = '@collection:editions';

/** The signup, not connected to any form service until its owner connects one: it says so rather than claiming success. */
const signup = { endpoint: '', accessKey: '' };

// Where a reader writes to the writer: the About page's "Write to Iris", linked from the colophon on every page.
const WRITE: LinkValue = { type: 'page', target: '@page:about', anchor: 'write' };
const EMAIL = 'iris@usefulonfridays.example';

// The archive's two topics: under Archive in the masthead and in the colophon.
const editionTopics = [
  navLink('topic-tools', 'Everyday tools', termLink('editions', 'categories', 'everyday-tools')),
  navLink('topic-money', 'Small money', termLink('editions', 'categories', 'small-money'))
];

export const NEWSLETTER_CREATOR_KIT: SiteKit = siteKit(
  {
    id: 'newsletter-creator',
    name: 'Useful on Fridays',
    description: 'For an independent email newsletter writer: Home states the weekly promise and shows a whole sample edition before the signup. Includes an archive of editions by topic, a page for every edition, About with how to leave and write back, and a Subscribe page with questions answered.',
    siteTypes: ['publication', 'personal'],
    tags: ['newsletter', 'email newsletter', 'writer', 'weekly', 'archive', 'creator', 'subscribe'],
    // The newsletter's own look: cobalt, Sora, and its letter in white.
    variation: 'modern',
    siteDescription: '{siteName}: a short weekly note of small, useful things for ordinary life.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The promise on the cobalt field and a whole edition beside it, as the letter a subscriber gets.
        b.place('edition.preview', {
          promiseKicker: 'A free weekly email',
          promise: 'One small, useful thing, every Friday',
          promiseLead: 'What is worth buying, keeping or reading twice, in one short letter.',
          promiseLabel: 'Get the Friday email',
          promiseLink: { type: 'anchor', target: 'signup' },
          promiseNote: '',
          promiseImage: sampleImage('envelope', 'An open envelope, a folded map and two keys, drawn on cobalt blue'),
          eyebrow: 'A sample edition',
          issue: 'No. 31',
          date: 'December 4, 2026',
          heading: 'How to read a lease in ten minutes',
          lead: 'Six clauses to find first, three questions to ask about each, and the one you should never sign unread.',
          // The whole edition, so the sample keeps every promise its deck makes.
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
            },
            { type: 'h3', spans: [{ text: 'Three questions for each' }] },
            { type: 'p', spans: [{ text: 'What does it say, in your own words? What would happen if it went wrong? What would you ask to change?' }] },
            { type: 'p', spans: [{ text: 'If you cannot answer the second question for a clause, that is the clause to ask about before you sign.' }] }
          ],
          actionLabel: 'Browse every edition',
          actionLink: collectionLink('editions')
        }, { anchor: 'sample', variant: { layout: 'opening' } }),
        signupSection(b, { eyebrow: 'Fridays', heading: 'Get the next edition', lead: 'One email a week: one short piece, and nothing you have to click. Each edition is also kept in the archive.', ...signup }, 'inverse', 'signup'),
        b.place('blog.posts', { collection: EDITIONS, heading: 'Recent editions', eyebrow: '', count: 4, hideWhenEmpty: true, showExcerpt: true, showAuthor: false }, { variant: { layout: 'ledger' } }),
        b.place('content.text', {
          eyebrow: 'Who writes it',
          heading: 'Iris Vane',
          body: [
            `Useful on Fridays is written by Iris Vane, from a spare room, between other work. Each edition is one page of things she has tried and would try again. She answers every question: write to [${EMAIL}](mailto:${EMAIL}).`
          ]
        }, { variant: { tone: 'muted', layout: 'passage' } }),
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'What {siteName} is, and who writes it.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'A short weekly note', lead: 'What it is, who writes it, how to leave and how to write back.' }, { variant: { tone: 'cover' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'How it works',
          body: [
            'Each Friday, one email with one short piece about everyday tools or small money: what it is, why it was worth including and what to do next.',
            'Every edition is kept in the archive, so you can read before you subscribe and after you leave.',
            'It is written by Iris Vane, who tries each thing before it goes in.'
          ]
        }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'How to leave',
          body: [
            'Every edition ends with a link to unsubscribe, and nothing more is sent once you use it.',
            'You can also reply to any edition and say so, and Iris will take you off by hand.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Write to Iris',
          lead: 'Questions, corrections and things worth trying are all welcome. She replies to every message that has a question in it.',
          items: [
            { id: 'c1', icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { id: 'c2', icon: 'clock', label: 'Replies', value: 'Usually within a week', link: { type: 'none', target: '' } }
          ]
        }, { anchor: 'write' }),
        signupSection(b, { eyebrow: 'Fridays', heading: 'Subscribe', lead: 'One short email each Friday: one small, useful piece about everyday tools or small money, and a link to the archive. Nothing else is sent.', ...signup }, 'muted')
      ]),
      kitPage({ key: 'subscribe', title: 'Subscribe', route: '/subscribe/', description: 'Subscribe to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Subscribe', heading: 'Get it on Fridays', lead: 'One short email a week. No accounts, nothing to click.' }, { variant: { tone: 'cover' } }),
        signupSection(b, { eyebrow: '', heading: 'Subscribe by email', lead: 'Each edition links to the archive and to a way to leave.', ...signup }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you subscribe',
          lead: 'Short answers about how the weekly email works.',
          items: [
            { id: 'q1', question: 'How often does it arrive?', answer: 'Once a week, on Friday.' },
            { id: 'q2', question: 'What does it cost?', answer: 'Nothing.' },
            { id: 'q3', question: 'Can I read before I subscribe?', answer: 'Yes. Every edition is in the archive.' },
            { id: 'q4', question: 'How do I leave?', answer: 'Every edition ends with a link to unsubscribe. You can also reply and ask.' }
          ]
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: NEWSLETTER_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'Everyday tools and small money, by Iris Vane.',
      links: [navLink('n1', 'Archive', collectionLink('editions')), ...underAbove(editionTopics), navLink('n2', 'About', pageLink('about'))],
      ctaLabel: 'Subscribe',
      ctaLink: pageLink('subscribe'),
      ctaStyle: 'secondary',
      // On the same cobalt as the opening under it, on every page.
      surface: 'cover'
    }),
    footer: (b) => colophon(b, { tagline: 'A short weekly note of small, useful things, by Iris Vane.', linksHeading: 'Editions', links2Heading: 'The newsletter', links: [
      { id: 'f1', label: 'Every edition', link: collectionLink('editions'), column: '1' },
      ...editionTopics.map((t) => ({ ...t, id: `f-${t.id}`, column: '1' })),
      { id: 'f2', label: 'About', link: pageLink('about'), column: '2' },
      { id: 'f3', label: 'Subscribe', link: pageLink('subscribe'), column: '2' }
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Write to Iris', link: WRITE }], legal: [] })
  }
);
