/**
 * Useful on Fridays: an independent weekly newsletter. Home states the promise and cadence, shows a real sample
 * edition and the recent ones before it asks for an address, and ends by asking the writer's own question of the
 * signup: how do I stop it? The archive needs no address. The route plan is:
 *   /                    Home (page)
 *   /editions/           Archive (collection index), with /editions/category/<topic>/
 *   /editions/<slug>/    Edition detail (entry)
 *   /about/              About (page)
 *   /subscribe/          Subscribe (page)
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import type { LinkValue } from '@shared/types';
import { NEWSLETTER_COLLECTIONS, RENEWAL_EDITION } from './newsletter-data';
import { entryLink } from './entry';
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';

const EDITIONS = '@collection:editions';

/** The signup, not connected to any form service until its owner connects one: it says so rather than claiming success. */
// Each signup also says where to write, so a reader has a way in before the owner connects a form service.
const signup = {
  endpoint: '',
  accessKey: '',
  privacyNotice: ['Your address is used only to send this newsletter, and every email has a link to unsubscribe. To join by email instead, write to [iris@usefulonfridays.example](mailto:iris@usefulonfridays.example).']
};

// Where a reader writes to the writer: the About page's "Write to Iris", linked from the colophon on every page.
const WRITE: LinkValue = { type: 'page', target: '@page:about', anchor: 'write' };
const EMAIL = 'iris@usefulonfridays.example';

// The archive's two topics: under Archive in the masthead and in the colophon.
const editionTopics = [
  navLink('topic-tools', 'Everyday tools', termLink('editions', 'categories', 'everyday-tools')),
  navLink('topic-money', 'Household money', termLink('editions', 'categories', 'small-money'))
];

export const NEWSLETTER_CREATOR_KIT: SiteKit = siteKit(
  {
    id: 'newsletter-creator',
    name: 'Useful on Fridays',
    description: 'For an independent email newsletter writer: Home states the weekly promise and shows a recent edition and the ones before it, then a piece of the writer’s own advice that leads into the signup. Includes an archive of editions by topic, a page for every edition, About with how to leave and write back, and a Subscribe page with questions answered.',
    siteTypes: ['publication', 'personal'],
    tags: ['newsletter', 'email newsletter', 'writer', 'weekly', 'archive', 'creator', 'subscribe'],
    // The newsletter's own look: cream letter paper, one cobalt ink and Sora.
    variation: 'modern',
    siteDescription: '{siteName}: a weekly email about everyday tools and household money.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The promise printed in cobalt across the letter paper, the post lying open on it, and a page of the letter beside it.
        b.place('edition.preview', {
          promiseKicker: 'A free weekly email',
          promise: 'Useful things, sent on Fridays',
          promiseLead: 'What to buy, what to keep and what to read before you sign.',
          promiseLabel: 'Get the Friday email',
          promiseLink: { type: 'anchor', target: 'signup' },
          promiseNote: '',
          promiseImage: sampleImage('airmail', 'A large open airmail envelope with red scissors, a tape measure, two keys and a folded letter spilling out of it'),
          eyebrow: 'From the archive',
          issue: 'No. 6',
          date: 'December 4, 2026',
          heading: 'How to read a lease in ten minutes',
          lead: 'Six clauses matter. Find them first.',
          body: [],
          actionLabel: 'Browse every edition',
          actionLink: collectionLink('editions')
        }, { anchor: 'sample', variant: { layout: 'opening', ink: 'third' }, overrides: { container: { base: { 'var:pictureShare': 9 } }, promiseImage: { base: { aspectRatio: '4 / 3' } } } }),
        // The editions before the one above, each with the object it is about.
        b.place('blog.posts', { collection: EDITIONS, skip: 1, heading: 'Earlier Fridays', eyebrow: '', columns: '3', count: 4, hideWhenEmpty: true, showExcerpt: true, showAuthor: false, showCategories: false, actionLabel: 'Every edition', actionLink: collectionLink('editions') }, { variant: { layout: 'grid', tone: 'muted', thumbnail: 'square' }, overrides: { cardImage: { base: { aspectRatio: '4 / 3' } } } }),
        // Iris's own advice, from the edition on renewals (newsletter-data.ts), and then the same question asked of her.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'How do I stop it?',
          headingLevel: 'h2',
          lead: 'Ask that before you sign. If the answer is a phone call during office hours, treat that as part of the price.',
          image: sampleImage('telephone', 'A red telephone with its receiver off the hook, waiting, and its cord looped across the page'),
          caption: '',
          primaryLabel: '',
          secondaryLabel: 'Read the edition',
          secondaryLink: entryLink(RENEWAL_EDITION)
        }, { variant: { layout: 'scene', tone: 'cover-3' }, overrides: { content: { base: { 'var:skyShare': 36 } }, figure: { base: { 'var:pictureFocus': 100 } } } }),
        signupSection(b, { eyebrow: '', heading: 'And this one?', lead: 'One useful email every Friday. The link at its foot stops it, or reply and Iris takes you off by hand.', ...signup }, 'cover', 'signup', 'poster')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'What {siteName} is, and who writes it.' }, (b) => [
        // Her standard, as six objects: the list is the one in "A short list of tools I would buy again" (newsletter-data.ts).
        b.place('content.media', {
          eyebrow: '',
          heading: 'Five of these are still in the drawer',
          headingLevel: 'h1',
          body: [
            'The multi-tool went. It is fine at everything, which turns out to be the problem.',
            'That is how this newsletter works. I live with a thing first, then tell you whether I would buy it again.'
          ],
          points: [],
          image: sampleImage('six-tools', 'A folding ruler, a pencil sharpener, scissors, a torch and a tape measure laid side by side, and a multi-tool apart from them'),
          caption: '',
          credit: '',
          linkLabel: 'Read about everyday tools',
          link: termLink('editions', 'categories', 'everyday-tools')
        }, { variant: { layout: 'spread' } }),
        // Then a letter: what the newsletter is, in the writer's own voice, on the paper it arrives on.
        b.place('content.text', {
          eyebrow: '',
          heading: 'Hello, I’m Iris',
          body: [
            'Every Friday I send one email about something I have tried: a tool that earned its drawer, a form that was worth reading twice, a bill I argued with.',
            'I write it from a spare room, between other work. Nothing goes in until I have lived with it for a while, and I say so when I change my mind.',
            'Every edition stays in the archive, so you can read before you subscribe and after you leave.',
            { type: 'h3', spans: [{ text: 'If it stops being useful' }] },
            'There is a link to unsubscribe at the foot of every edition, and nothing more is sent once you use it. You can also reply and say so, and I will take you off by hand.',
            'Iris Vane'
          ]
        }, { variant: { layout: 'letter' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'What should I try next?',
          lead: 'There is a place going in the drawer. Questions and corrections are welcome too. Replies usually take me about a week.',
          image: sampleImage('empty-place', 'A drawer with scissors, a tape measure and a torch in their places, and one empty place in the shape of a multi-tool'),
          items: [{ id: 'c1', icon: 'mail', label: 'Iris reads these herself', value: EMAIL, link: { type: 'email', target: EMAIL } }]
        }, { anchor: 'write', variant: { layout: 'across' } }),
        signupSection(b, { eyebrow: 'Fridays', heading: 'Subscribe', lead: 'One email each Friday, about everyday tools or household money. Nothing else is sent.', ...signup }, 'muted')
      ]),
      kitPage({ key: 'subscribe', title: 'Subscribe', route: '/subscribe/', description: 'Subscribe to {siteName}.' }, (b) => [
        signupSection(b, { eyebrow: '', heading: 'See you on Friday?', headingLevel: 'h1', lead: 'One email a week, about everyday tools or household money. No account to make and no app to install.', ...signup }, 'cover', undefined, 'poster'),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you subscribe',
          lead: '',
          // The letters kept, standing across the seam between the promise and the answers.
          image: sampleImage('letters', 'A bundle of letters tied with red string, with a folding ruler and a torch'),
          items: [
            { id: 'q1', question: 'How often does it arrive?', answer: ['Once a week.', 'On Friday morning.'] },
            { id: 'q2', question: 'What does it cost?', answer: ['Nothing.', 'It is free, and there is no paid edition.'] },
            { id: 'q3', question: 'What can I read before I subscribe?', answer: ['All of it.', 'Every edition is in the archive, from the first one on.'] },
            { id: 'q4', question: 'How do I leave?', answer: ['One link.', 'It is at the foot of every edition. You can also reply and ask.'] }
          ]
        }, { variant: { layout: 'answers' } })
      ])
    ],
    collections: NEWSLETTER_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'Everyday tools and household money, by Iris Vane.',
      links: [navLink('n1', 'Archive', collectionLink('editions')), ...underAbove(editionTopics), navLink('n2', 'About', pageLink('about'))],
      ctaLabel: 'Subscribe',
      ctaLink: pageLink('subscribe'),
      ctaStyle: 'secondary',
      // The letterhead: the page's own paper, on every page.
      surface: 'background'
    }),
    footer: (b) => colophon(b, { tagline: 'Everyday tools and household money, by Iris Vane.', linksHeading: 'Editions', links2Heading: 'The newsletter', links: [
      { id: 'f1', label: 'Every edition', link: collectionLink('editions'), column: '1' },
      ...editionTopics.map((t) => ({ ...t, id: `f-${t.id}`, column: '1' })),
      { id: 'f2', label: 'About', link: pageLink('about'), column: '2' },
      { id: 'f3', label: 'Subscribe', link: pageLink('subscribe'), column: '2' }
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Write to Iris', link: WRITE }], legal: [] })
  }
);
