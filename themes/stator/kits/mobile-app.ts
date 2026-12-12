/**
 * The mobile app kit: a site for a phone app, shown with Trailnote, an invented notes app for walks. It leads with the
 * app on a phone, shows store buttons only for the platforms that have a link, and puts what a buyer checks (the
 * versions it needs, whether it works offline) beside the download.
 *
 * Route plan: Home `/`, Features `/features/`, Screenshots `/screenshots/`, Support `/support/`, FAQs `/faq/`,
 * What's new `/whats-new/` (a page listing the Releases collection, whose entries are pages at `/release/<slug>/`) and
 * Contact `/contact/`.
 *
 * The store links are placeholders on a reserved example domain: replace them with the real store pages, and delete a
 * store row to reduce the app to one platform. Official store badge artwork is the owner's to supply (docs/builder-gaps).
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { contactForm, inSection } from './shared';
import { linked, paragraphs } from '../rich';

const RELEASES = '@collection:releases';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} is a notes app for walks: pin a note to the map, keep it on your phone and share the route.';
const onStage = { variant: { tone: 'stage' } };
const muted = { variant: { tone: 'muted' } };

const STORES = [
  { platform: 'ios', label: 'Download for iPhone', link: { type: 'url', target: 'https://example.com/trailnote/ios' } },
  { platform: 'android', label: 'Download for Android', link: { type: 'url', target: 'https://example.com/trailnote/android' } }
];

/** The install close every page that sells the app ends on: the store buttons, on the stage, or on the page where the
 * section above is the stage. */
const downloadBand = (b: ContentBuilder, anchor: string, tone: 'stage' | 'default' = 'stage') =>
  b.place('layout.section', {}, {
    anchor,
    variant: { tone },
    slots: {
      content: [
        b.text(`${anchor}-heading`, 'h2', 'Take it on your next walk', { name: 'Heading', styles: { textStyle: tok('text.h1'), marginBlockEnd: tok('space.lg') } }),
        b.place('block.stores', { stores: STORES, note: 'Needs iOS 16 or Android 10.' }, { variant: { tone } })
      ]
    }
  });

export const MOBILE_APP_KIT: SiteKit = siteKit(
  {
    id: 'mobile-app',
    name: 'Mobile app',
    description: 'For an iPhone and Android app: a deep green, rounded site that opens on two large phones beside the download buttons, then features beside phone screens, a screenshot gallery, support answers, FAQs, release notes and a contact form.',
    siteTypes: ['product', 'other'],
    tags: ['mobile app', 'app landing page', 'ios', 'android', 'iphone', 'app store', 'google play', 'screenshots', 'release notes'],
    siteDescription: DESCRIPTION,
    variation: 'field',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.device', {
          eyebrow: 'A notes app for walks',
          heading: 'Pin a note where you found it',
          lead: 'Write a note, add a photo and drop it on the map. {siteName} keeps your walks, with their notes, on your phone.',
          stores: STORES,
          storesNote: 'Needs iOS 16 or Android 10.',
          image: sampleImage('trailnote-map'),
          imageSecondary: sampleImage('trailnote-note'),
          caption: ''
        }, { variant: { tone: 'stage' } }),
        b.place('features.grid', {
          eyebrow: 'What it does',
          heading: 'Mark it, save it, share it',
          lead: 'A map you can write on, notes that stay with the place and walks you can share.',
          items: [
            { icon: 'map-pin', image: { assetId: null, alt: '' }, title: 'Notes on the map', description: 'Drop a pin and write what you saw. Add a photo and tags to find it again.', linkLabel: '', link: NO_LINK },
            { icon: 'download', image: { assetId: null, alt: '' }, title: 'Works without a signal', description: 'Save an area to your phone before you leave. Your notes work wherever you are.', linkLabel: '', link: NO_LINK },
            { icon: 'route', image: { assetId: null, alt: '' }, title: 'Share a walk', description: 'Send a link, a PDF or a route file to someone who wants to follow it.', linkLabel: 'All features', link: pageLink('features') }
          ]
        }, muted),
        b.place('content.media', {
          eyebrow: 'Offline maps',
          heading: 'Save the area, then leave the signal behind',
          body: ['Choose an area before you set out and {siteName} saves its map to your phone.'],
          points: [{ text: 'Saves over Wi-Fi only, if you choose' }, { text: 'Notes and photos work without a signal' }, { text: 'Share a walk once you are back online' }],
          image: sampleImage('trailnote-offline'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'See the screenshots',
          link: pageLink('screenshots')
        }, { variant: { layout: 'media-end', shape: 'phone' }, overrides: { container: { base: { 'var:pictureShare': 5 } } } }),
        inSection(b, [b.place('block.facts', {
          heading: 'What you need',
          items: [
            { label: 'Works on', value: 'iPhone and Android phones', link: NO_LINK },
            { label: 'Needs', value: 'iOS 16 or Android 10, or newer', link: NO_LINK },
            { label: 'Offline', value: 'Saved map areas and all your notes', link: NO_LINK },
            { label: 'Account', value: 'Not needed to write notes', link: NO_LINK }
          ]
        }, { variant: { layout: 'grid' } })], 'default', 'default', { join: true }),
        b.place('media.gallery', {
          eyebrow: 'On your phone',
          heading: 'One walk, start to finish',
          images: [
            { image: sampleImage('trailnote-walks'), caption: 'Choose a walk', action: 'image' },
            { image: sampleImage('trailnote-walking'), caption: 'Follow it on the map', action: 'image' },
            { image: sampleImage('trailnote-new'), caption: 'Pin what you find', action: 'image' },
            { image: sampleImage('trailnote-share'), caption: 'Share it', action: 'image' },
            { image: sampleImage('trailnote-pdf'), caption: 'Or print it', action: 'image' }
          ]
        }, { variant: { tone: 'muted', shape: 'screen', arrangement: 'strip' } }),
        downloadBand(b, 'download')
      ]),
      kitPage({ key: 'features', title: 'Features', route: '/features/', description: 'What {siteName} does: notes on the map, offline use and sharing.' }, (b) => [
        b.place('features.bento', {
          eyebrow: 'Features',
          heading: 'Made for the time between the trailhead and the car',
          headingLevel: 'h1',
          lead: 'Three groups of features, each built around being outdoors.',
          featured: { title: 'Notes tied to places', description: 'Write a note, attach a photo and tag it. Each note stays pinned to the place you wrote it, numbered on the map in the order you walked.', image: sampleImage('trailnote-note'), linkLabel: 'See the screenshots', link: pageLink('screenshots') },
          items: [
            { title: 'A map that comes with you', description: 'Save areas to your phone over Wi-Fi. When you have no signal, the map and your notes still open.', image: sampleImage('trailnote-offline'), linkLabel: '', link: NO_LINK },
            { title: 'Send a walk, not a screenshot', description: 'Anyone with the link can view the walk while sharing is on. Or export it as a PDF, or as a GPX route file for other apps.', image: sampleImage('trailnote-share'), linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'panels' } }),
        downloadBand(b, 'features-download', 'default')
      ]),
      kitPage({ key: 'screenshots', title: 'Screenshots', route: '/screenshots/', description: 'Screenshots of {siteName}.' }, (b) => [
        b.place('media.gallery', {
          eyebrow: 'Screenshots',
          heading: 'The app, screen by screen',
          headingLevel: 'h1',
          lead: 'One walk, from the map to sharing it. The walks and notes in them are samples.',
          images: [
            { image: sampleImage('trailnote-map'), caption: 'A walk on the map', action: 'image' },
            { image: sampleImage('trailnote-walking'), caption: 'On the way round', action: 'image' },
            { image: sampleImage('trailnote-new'), caption: 'Writing a note', action: 'image' },
            { image: sampleImage('trailnote-note'), caption: 'A pinned note', action: 'image' },
            { image: sampleImage('trailnote-walks'), caption: 'Your walks', action: 'image' },
            { image: sampleImage('trailnote-offline'), caption: 'Offline maps', action: 'image' },
            { image: sampleImage('trailnote-share'), caption: 'Sharing a walk', action: 'image' },
            { image: sampleImage('trailnote-pdf'), caption: 'Exporting a PDF', action: 'image' }
          ]
        }, { variant: { tone: 'stage', shape: 'screen', arrangement: 'strip' } }),
        // What each screen is for, in words: the page still says something to a reader who cannot see the pictures, and on
        // a site that starts without them.
        b.place('content.steps', {
          eyebrow: '',
          heading: 'What each screen is for',
          lead: '',
          steps: [
            { icon: 'map-pin', label: '', title: 'Map and notes', description: 'The walk with its numbered notes. Tap a number to read the note, or the green button to pin a new one where you stand.' },
            { icon: 'download', label: '', title: 'Offline maps', description: 'The areas saved on your phone, how much room each takes, and whether to wait for Wi-Fi.' },
            { icon: 'route', label: '', title: 'Sharing', description: 'One walk as a link, a three-page PDF or a route file. Turn sharing off and the link stops.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, muted),
        downloadBand(b, 'screenshots-download', 'default')
      ]),
      kitPage({ key: 'support', title: 'Support', route: '/support/', description: 'Help with {siteName}: common problems and how to reach us.' }, (b) => [
        // The question asked most, answered beside the screen it is about; the rest follow.
        b.place('content.media', {
          eyebrow: 'Support',
          heading: 'A saved map will not open?',
          headingLevel: 'h1',
          body: ['Nearly always, the area stopped saving halfway. Finish it once over Wi-Fi and it opens anywhere.'],
          points: [{ text: 'Open Offline maps from the bar at the foot of the app' }, { text: 'Find the area. A tick means it is on the phone; Save means it is not' }, { text: 'Tap Save again over Wi-Fi and leave the app open until the tick shows' }],
          image: sampleImage('trailnote-offline'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'stage', layout: 'media-end', shape: 'phone' }, overrides: { container: { base: { 'var:pictureShare': 6 } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Other fixes',
          lead: '',
          items: [
            { question: 'A photo is missing from a note.', answer: paragraphs('Check the app has permission to read your photos in your phone’s settings, then open the note again.') },
            { question: 'How do I move my notes to a new phone?', answer: paragraphs('Your walks and notes are kept on your phone and go into its own backup (iCloud or Google). Restore that backup on the new phone, then open the app. To keep a single walk, export it as a PDF or a route file first.') },
            { question: 'How do I delete a walk?', answer: paragraphs('Open the walk, then choose Delete. Its notes are deleted with it.') },
            { question: 'The share link does not open.', answer: paragraphs('Links work only while sharing is on for that walk. Turn it on again from the walk’s share screen.') },
            { question: 'The app takes up too much space.', answer: paragraphs('Open Offline maps and remove an area you have finished with. Its walks and notes stay; only the saved map goes.') },
            { question: 'How do I report a bug?', answer: linked('Write to us from the ', { text: 'contact page', link: pageLink('contact') }, ' or to the support address below. Tell us your phone, its software version and what you did.') }
          ]
        }, { variant: { tone: 'muted', layout: 'cards' } }),
        b.place('contact.details', { eyebrow: '', heading: 'Still stuck?', lead: 'Write to support with your phone, its software version and what you did, and a person will reply.', items: [{ icon: 'life-buoy', label: 'Support', value: 'support@trailnote.example', link: { type: 'email', target: 'support@trailnote.example' } }], actionLabel: '', actionLink: NO_LINK }, onStage)
      ]),
      kitPage({ key: 'faq', title: 'FAQs', route: '/faq/', description: 'Questions about {siteName}: platforms, privacy and what is included.' }, (b) => [
        b.place('faq.list', {
          eyebrow: 'FAQs',
          heading: 'Your walks, your maps, your privacy',
          headingLevel: 'h1',
          lead: 'About what it runs on, what it keeps and what it costs.',
          items: [
            { question: 'Which phones does it run on?', answer: paragraphs('iPhones with iOS 16 or newer and Android phones with Android 10 or newer.') },
            { question: 'Is there a version for my computer?', answer: paragraphs('No. It is a phone app. You can export a walk as a PDF to read on a computer.') },
            { question: 'What does it cost?', answer: paragraphs('It is free to download and use, with no purchases inside the app and no adverts. These are sample terms.') },
            { question: 'What does it do with my location?', answer: paragraphs('Only while the map is open or a walk is recording, and only if you allow it. Your walks are kept on your phone, and in its backup if you have backups on; they go nowhere else unless you share one. These are sample terms.') },
            { question: 'Can I export my notes?', answer: paragraphs('Yes. Export a walk with its notes as a PDF or a route file.') }
          ],
          structuredData: true
        }, { ...onStage, overrides: { container: { base: { 'var:headingShare': 5 } } } }),
        b.place('contact.details', { eyebrow: '', heading: 'Not answered here?', lead: 'Support has the fixes people look for most. Or write, and a person will reply.', items: [{ icon: 'life-buoy', label: 'Support', value: 'support@trailnote.example', link: { type: 'email', target: 'support@trailnote.example' } }], actionLabel: 'Open support', actionLink: pageLink('support') })
      ]),
      kitPage({ key: 'whats-new', title: 'What’s new', route: '/whats-new/', description: 'Release notes for {siteName}.' }, (b) => [
        // A release's picture is a phone screen: shown whole at its own proportions, beside the text, not cropped to 3:2,
        // and at three columns so it stays a phone's size beside one release's notes.
        b.place('blog.featured', { collection: RELEASES, eyebrow: '', heading: 'What’s new', headingLevel: 'h1', lead: 'The latest version of the app.', emptyText: 'Nothing is released yet. What changes in each version of the app will appear here.' }, { ...onStage, overrides: { card: { base: { 'var:pictureShare': 4 } }, cardImage: { base: { aspectRatio: '9/16' } } } }),
        b.place('blog.posts', { collection: RELEASES, heading: 'Earlier releases', count: 12, skipNewest: true, showAuthor: false, readMoreLabel: 'Read the notes' }, { variant: { layout: 'text' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact the makers of {siteName}.' }, (b) => [
        contactForm(b, {
          heading: 'Write to us',
          lead: 'For a bug, tell us your phone, its software version and what you did. We reply by email.',
          contacts: [['General', 'hello@trailnote.example'], ['Support', 'support@trailnote.example']],
          topics: [['Something is not working', 'bug'], ['An idea for the app', 'idea']],
          message: 'What happened, or what would you like it to do?'
        }, { tone: 'stage', layout: 'centered', title: true })
      ])
    ],
    collections: [
      {
        key: 'releases',
        settings: {
          name: 'Releases',
          singularName: 'Release',
          route: '/release/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: { version: { type: 'string', label: 'Version', default: '' }, kind: { type: 'string', label: 'Kind of change', default: '' } },
          taxonomies: {}
        },
        entryLayout: 'release',
        entries: [
          { title: 'Version 1.1.0: Share walks as a PDF', publishedAt: '2026-02-10', draft: false, excerpt: 'A walk and its notes can now be exported as a PDF.', featuredImage: sampleRef('trailnote-pdf'), values: { version: 'Version 1.1.0', kind: 'New' }, body: ['## What is new', 'On a walk’s share screen, choose PDF. The map of the walk and every note on it go into one printable file.', '## Fixed', 'A saved map area no longer shows as missing after the phone restarts.', '## Needs', 'iOS 16 or Android 10, as before.'].join('\n\n') },
          { title: 'Version 1.0.0: The first release', publishedAt: '2026-01-20', draft: false, excerpt: 'Notes on the map, offline areas and sharing a walk by link.', featuredImage: sampleRef('trailnote-map'), values: { version: 'Version 1.0.0', kind: 'First release' }, body: ['## What is in it', 'Notes pinned to the map, with photos and tags.', 'Map areas saved to your phone for use without a signal.', 'Sharing a walk by link.'].join('\n\n') }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        // The bar continues the stage the phones stand on.
        surface: 'stage',
        links: [
          { label: 'Features', link: pageLink('features'), sub: false },
          { label: 'Screenshots', link: pageLink('screenshots'), sub: false },
          { label: 'Support', link: pageLink('support'), sub: false },
          { label: 'FAQs', link: pageLink('faq'), sub: false },
          { label: 'What’s new', link: pageLink('whats-new'), sub: false }
        ],
        ctaLabel: 'Get the app',
        ctaLink: { ...pageLink('home'), anchor: 'download' },
        // The hero's store buttons and the closing band carry the filled actions; the header's stays quiet beside them.
        ctaStyle: 'secondary'
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'A notes app for walks.',
        linksHeading: 'App',
        links2Heading: 'Help',
        links: [
          { label: 'Features', link: pageLink('features'), column: '1' },
          { label: 'Screenshots', link: pageLink('screenshots'), column: '1' },
          { label: 'What’s new', link: pageLink('whats-new'), column: '1' },
          { label: 'Support', link: pageLink('support'), column: '2' },
          { label: 'FAQs', link: pageLink('faq'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [{ label: 'support@trailnote.example', link: { type: 'email', target: 'support@trailnote.example' } }],
        copyright: '© {year} {siteName}.'
      }, { variant: { tone: 'dark' } })
    ]
  }
);
