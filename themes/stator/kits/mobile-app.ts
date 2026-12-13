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
        b.place('block.stores', { stores: STORES, note: 'Needs iOS 16 or Android 10.' })
      ]
    }
  });

/** Questions placed on a ground of the page's own: no padding, rings or colour of their own. */
const BARE = { base: { paddingBlock: '0', paddingInline: '0', background: 'transparent', customCss: 'background-image: none' }, tablet: { paddingInline: '0' }, phone: { paddingBlock: '0', paddingInline: '0' } };

/** A phone as large as the page: what is inside it stays on the phone, what is beside it has been shared. */
function insideThePhone(b: ContentBuilder): string {
  const beside = b.place('faq.list', {
    eyebrow: '', heading: 'When you share', lead: '',
    items: [
      { question: 'Can I export my notes?', answer: paragraphs('Yes. Export a walk with its notes as a PDF or a route file.') },
      { question: 'Is there a version for my computer?', answer: paragraphs('No. It is a phone app. You can export a walk as a PDF to read on a computer.') }
    ],
    structuredData: true
  }, { variant: { tone: 'stage', layout: 'open' }, overrides: { root: BARE, container: { base: { rowGap: tok('space.lg') } }, list: { base: { rowGap: tok('space.lg') } } } });
  const inside = b.place('faq.list', {
    eyebrow: '', heading: 'On your phone', lead: '',
    items: [{ question: 'What does it do with my location?', answer: paragraphs('Only while the map is open or a walk is recording, and only if you allow it.', 'Your walks are kept on your phone, and in its backup if you have backups on; they go nowhere else unless you share one. These are sample terms.') }],
    structuredData: true
  }, { variant: { tone: 'default', layout: 'open' }, overrides: { root: BARE, container: { base: { rowGap: tok('space.md') } }, heading: { base: { color: tok('color.brand') } } } });
  return b.el('where', 'section', { name: 'Where walks go', styles: { base: { background: tok('color.stage'), color: tok('color.on-stage'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), customCss: 'overflow: clip' }, phone: { paddingBlockStart: tok('space.xl') } } }, [
    b.el('where-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('where-title', 'h1', 'Where do my walks go?', { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
      b.el('where-row', 'div', { name: 'Phone, and beside it', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.2xl'), align: 'center' }, tablet: { layout: 'stack', align: 'stretch', gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } } }, [
        // Beside the words it shares, the phone runs off the section's foot; above them it is whole.
        b.el('phone', 'div', { name: 'Phone', styles: {
          base: { background: tok('color.background'), color: tok('color.text'), paddingInline: tok('space.2xl'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), customCss: 'border-style: solid; border-color: var(--so-color-inverse); border-width: 14px 14px 0; border-radius: 4.5rem 4.5rem 0 0' },
          tablet: { customCss: 'border-width: 14px; border-radius: 4.5rem' },
          phone: { paddingInline: tok('space.lg'), paddingBlockEnd: tok('space.xl'), customCss: 'border-width: 10px; border-radius: 3.25rem' }
        } }, [
          b.el('phone-camera', 'div', { name: 'Camera', styles: { base: { width: '6.5rem', height: '1.75rem', marginInline: 'auto', marginBlockEnd: tok('space.xl'), background: tok('color.inverse'), customCss: 'border-radius: 999px' }, phone: { marginBlockEnd: tok('space.lg') } } }, []),
          inside,
          b.el('phone-walk', 'div', { name: 'A walk', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) auto', align: 'center', columnGap: tok('space.md'), marginBlockStart: tok('space.xl'), paddingInline: tok('space.lg'), paddingBlock: tok('space.md'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md') } } }, [
            b.text('phone-walk-name', 'p', 'Heron Hill loop', { name: 'Name', styles: { textStyle: tok('text.h3') } }),
            b.text('phone-walk-facts', 'p', '4.2\u00a0km, 3\u00a0notes', { name: 'Length and notes', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
          ])
        ]),
        b.el('where-shared', 'div', { name: 'Shared', styles: { base: { minWidth: '0', paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockEnd: tok('space.xl') } } }, [beside])
      ])
    ])
  ]);
}

/**
 * What's new: each release is its news, as large as the page allows, with the screen of the app it changed beside it at
 * a phone's own size, so the words are read first. The rows are the Releases collection, newest first.
 */
function changedParts(b: ContentBuilder): string {
  const query = { collectionId: 'releases', sort: [{ field: 'publishedAt', direction: 'desc' }] };
  const release = b.el('part', 'li', { name: 'Release' }, [
    b.el('part-link', 'div', { name: 'Link', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 8fr) minmax(0, 4fr)', columnGap: tok('space.2xl'), align: 'start' }, tablet: { columnGap: tok('space.xl') }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xl') } } as never }, [
      b.el('part-words', 'div', { name: 'What it brought', styles: { base: { layout: 'stack', gap: tok('space.lg') }, phone: { gap: tok('space.md') } } }, [
        b.text('part-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'overflow-wrap: break-word; text-wrap: balance' } }),
        b.el('part-notes', 'div', { name: 'Summary and date', styles: { base: { layout: 'stack', gap: tok('space.sm'), maxWidth: '34em' } } }, [
          b.text('part-excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead') } }),
          b.text('part-date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small') } })
        ])
      ]),
      // The whole screen, no larger than the phone it is on; on a phone the top of it, which holds the part that changed.
      b.image('part-picture', { $item: 'featuredImage' } as never, { name: 'The app', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', maxWidth: '23rem', aspectRatio: '9/16', objectFit: 'cover', objectPosition: '50% 0%', radius: tok('radius.lg') } } } as never)
    ])
  ]);
  const nodes = b.nodes as Record<string, unknown>;
  nodes['part-rows'] = { id: 'part-rows', kind: 'repeat', name: 'Releases', list: { $query: query }, children: [release] };
  nodes['part-none'] = { id: 'part-none', kind: 'repeat', name: 'When there are none', list: { $query: { ...query, limit: 1 }, empty: 'Nothing is released yet. What changes in each version of the app will appear here.' }, children: [] };
  return b.el('parts', 'section', { name: 'What’s new', styles: { base: { background: tok('color.stage'), color: tok('color.on-stage'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') } } }, [
    b.el('parts-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('parts-title', 'h1', 'What’s new', { name: 'Title', styles: { textStyle: tok('text.h3') } }),
      b.el('parts-none', 'div', { name: 'When there are none', collapseEmpty: true, styles: { base: { textStyle: tok('text.lead') } } }, ['part-none']),
      b.el('parts-list', 'ol', { name: 'Releases', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.section'), customCss: 'list-style-type: none; margin: 0; padding: 0' } } }, ['part-rows'])
    ])
  ]);
}

/** Features opens on a thing worth finding again: its photo in a map pin as large as the screen, standing on its note. */
function thingYouFound(b: ContentBuilder): string {
  const over = 'grid-column: 1; grid-row: 1';
  return b.el('found', 'section', { name: 'A thing you found', styles: { base: { overflow: 'clip', background: tok('color.surface-alt'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [
    b.el('found-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', align: 'center', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', textAlign: 'center' } } }, [
      b.text('found-title', 'h1', 'Where was that wild garlic?', { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
      // The pin is a square with one sharp corner, turned to point down; the photo lies in its round head.
      b.el('found-pin', 'div', { name: 'Pin', styles: { base: { layout: 'grid', width: 'clamp(20rem, 32vw, 30rem)', aspectRatio: '1/1', customCss: 'margin-block-end: clamp(3.75rem, 6.2vw, 5.75rem)' }, phone: { width: '17rem', customCss: 'margin-block-end: 3.25rem' } } }, [
        b.el('found-pin-shape', 'div', { name: 'Shape', styles: { base: { background: tok('color.stage'), customCss: `${over}; border-radius: 50% 50% 0 50%; transform: rotate(45deg)` } } }, []),
        b.image('found-photo', sampleImage('trailnote-garlic'), { name: 'What was found', styles: { base: { width: '100%', height: '100%', objectFit: 'cover', objectPosition: '29% 50%', customCss: `${over}; transform: scale(0.91); border-radius: 50%; min-width: 0; min-height: 0` } } })
      ]),
      b.el('found-note', 'div', { name: 'Its note', styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'center', maxWidth: '36rem' } } }, [
        b.text('found-place', 'p', 'Heron Hill loop, 0.6\u00a0km in', { name: 'Place', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
        b.text('found-name', 'h2', 'Wild garlic by the stile', { name: 'Note', styles: { textStyle: tok('text.h2'), color: tok('color.brand') } }),
        b.text('found-words', 'p', 'Smells strongly from the path. Pick only a few leaves.', { name: 'What was written', styles: { textStyle: tok('text.lead') } })
      ])
    ])
  ]);
}

/** What else the app does, each as the thing someone would want it for, with the screens one link away. */
function afterYouFoundIt(b: ContentBuilder): string {
  const uses = [
    ['Keep it', 'The note stays pinned where you stood, with your words, your photo and its tags. Tap its number on the map to read it again.'],
    ['Find it with no signal', 'Save the area over Wi-Fi before you leave. The map, your notes and your photos open without a signal.'],
    ['Show someone the way', 'Send the walk as a link, which you can turn off. Or export it as a PDF, or as a GPX route file for other apps.']
  ];
  return b.el('uses', 'section', { name: 'What you can do with it', styles: { base: { background: tok('color.stage'), color: tok('color.on-stage'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('uses-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.xl') } } }, [
      ...uses.map(([name, does], i) => b.el(`use-${i + 1}`, 'div', { name, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.text(`use-${i + 1}-name`, 'h2', name, { name: 'Use', styles: { base: { textStyle: tok('text.display') }, phone: { textStyle: tok('text.h1') } } }),
        b.text(`use-${i + 1}-does`, 'p', does, { name: 'How', styles: { textStyle: tok('text.lead'), maxWidth: '36em' } })
      ])),
      b.link('uses-link', pageLink('screenshots'), 'See the screenshots', 'plain', { name: 'Screenshots', styles: { textStyle: tok('text.lead'), customCss: 'align-self: start; padding-block: 0.6em; text-decoration: underline; text-underline-offset: 0.25em' } })
    ])
  ]);
}

/** What the app's screens are for: each one's name large, what it does beside it. */
function screensInWords(b: ContentBuilder): string {
  const screens = [
    ['Map and notes', 'The walk with its numbered notes. Tap a number to read the note, or the green button to pin a new one where you stand.'],
    ['Offline maps', 'The areas saved on your phone, how much room each takes, and whether to wait for Wi-Fi.'],
    ['Sharing', 'One walk as a link, a three-page PDF or a route file. Turn sharing off and the link stops.']
  ];
  return b.el('screens', 'section', { name: 'What each screen is for', styles: { base: { background: tok('color.surface-alt'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') } } }, [
    b.el('screens-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('screens-title', 'h2', 'What each screen is for', { name: 'Title', styles: { textStyle: tok('text.h3') } }),
      b.el('screens-list', 'dl', { name: 'Screens', styles: { base: { layout: 'stack', gap: tok('space.xl'), customCss: 'margin: 0' } } }, screens.map(([name, does], i) =>
        b.el(`screen-${i + 1}`, 'div', { name, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 6fr) minmax(0, 6fr)', columnGap: tok('space.2xl'), align: 'start' }, phone: { layout: 'stack', align: 'stretch', gap: tok('space.xs') } } }, [
          b.text(`screen-${i + 1}-name`, 'dt', name, { name: 'Screen', styles: { textStyle: tok('text.h2'), color: tok('color.brand') } }),
          b.text(`screen-${i + 1}-does`, 'dd', does, { name: 'What it is for', styles: { textStyle: tok('text.lead'), customCss: 'margin: 0' } })
        ])
      ))
    ])
  ]);
}

/** Contact opens on the easiest way to describe a fault: what was pressed, in order, as the app's own buttons. */
function lastTap(b: ContentBuilder): string {
  const taps = ['Offline maps', 'Riverside woods', 'Save'];
  return b.el('taps', 'section', { name: 'What did you tap last?', styles: { base: { background: tok('color.stage'), color: tok('color.on-stage'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockEnd: tok('space.2xl') } } }, [
    b.el('taps-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('taps-title', 'h1', 'What did you tap last?', { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
      b.el('taps-order', 'ol', { name: 'What was tapped, in order', styles: { base: { layout: 'row', align: 'center', customCss: 'list-style-type: none; margin: 0; padding: 0' }, tablet: { layout: 'stack', align: 'start' }, phone: { layout: 'stack', align: 'start' } } }, taps.map((tap, i) => {
        const last = i === taps.length - 1;
        return b.el(`tap-${i + 1}`, 'li', { name: tap, styles: { base: { layout: 'row', align: 'center' }, tablet: { layout: 'stack', align: 'start' }, phone: { layout: 'stack', align: 'start' } } }, [
          b.text(`tap-${i + 1}-button`, 'span', tap, { name: 'Button', styles: { textStyle: tok('text.h2'), background: tok(last ? 'color.stage-action' : 'color.surface'), color: tok(last ? 'color.on-stage-action' : 'color.text'), paddingInline: tok('space.xl'), paddingBlock: tok('space.md'), radius: tok('radius.lg') } }),
          ...(last ? [] : [b.el(`tap-${i + 1}-then`, 'div', { name: 'Then', styles: { base: { width: '3rem', height: '4px', background: tok('color.stage-action') }, tablet: { width: '4px', height: '1.5rem', marginInlineStart: tok('space.xl') }, phone: { width: '4px', height: '1.5rem', marginInlineStart: tok('space.xl') } } }, [])])
        ]);
      })),
      b.text('taps-note', 'p', 'For example, to save a map before a walk. What you pressed, in order, and what happened next tells us more than the name of the fault.', { name: 'Note', styles: { textStyle: tok('text.lead'), maxWidth: '34em' } })
    ])
  ]);
}

export const MOBILE_APP_KIT: SiteKit = siteKit(
  {
    id: 'mobile-app',
    name: 'Mobile app',
    description: 'For an iPhone and Android app: a deep green, rounded site that opens on two large phones beside the download buttons, then a picture held in a map pin on the features page, one walk in numbered screenshots, support answers, FAQs, release notes and a contact form.',
    siteTypes: ['product', 'other'],
    tags: ['mobile app', 'app landing page', 'ios', 'android', 'iphone', 'app store', 'google play', 'screenshots', 'release notes'],
    sampleSiteName: 'Trailnote',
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
        thingYouFound(b),
        afterYouFoundIt(b),
        downloadBand(b, 'features-download', 'default')
      ]),
      kitPage({ key: 'screenshots', title: 'Screenshots', route: '/screenshots/', description: 'Screenshots of {siteName}.' }, (b) => [
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'One walk, start to finish',
          headingLevel: 'h1',
          lead: 'Open any screen to see it full size. The walks and notes in them are samples.',
          images: [
            { image: sampleImage('trailnote-offline'), caption: 'Save the map at home', action: 'image' },
            { image: sampleImage('trailnote-walking'), caption: 'Follow it without a signal', action: 'image' },
            { image: sampleImage('trailnote-new'), caption: 'Write a note where you stand', action: 'image' },
            { image: sampleImage('trailnote-map'), caption: 'See the whole walk on the map', action: 'image' },
            { image: sampleImage('trailnote-note'), caption: 'Read a note again', action: 'image' },
            { image: sampleImage('trailnote-walks'), caption: 'Find the walk later', action: 'image' },
            { image: sampleImage('trailnote-share'), caption: 'Share it as a link', action: 'image' },
            { image: sampleImage('trailnote-pdf'), caption: 'Or as a PDF', action: 'image' }
          ]
        }, { variant: { tone: 'stage', shape: 'screen', arrangement: 'trail' } }),
        // What each screen is for, in words: the page still says something to a reader who cannot see the pictures, and on
        // a site that starts without them.
        screensInWords(b),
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
        b.place('contact.details', { eyebrow: '', heading: 'Still stuck?', showCopy: true, lead: 'Write to support with your phone, its software version and what you did, and a person will reply.', items: [{ icon: 'life-buoy', label: 'Support', value: 'support@trailnote.example', link: { type: 'email', target: 'support@trailnote.example' } }], actionLabel: '', actionLink: NO_LINK }, onStage)
      ]),
      kitPage({ key: 'faq', title: 'FAQs', route: '/faq/', description: 'Questions about {siteName}: platforms, privacy and what is included.' }, (b) => [
        insideThePhone(b),
        b.place('faq.list', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { question: 'Which phones does it run on?', answer: paragraphs('iPhones with iOS 16 or newer and Android phones with Android 10 or newer.') },
            { question: 'What does it cost?', answer: paragraphs('It is free to download and use, with no purchases inside the app and no adverts. These are sample terms.') },
            { question: 'How do I reach a person?', answer: linked('Support has the fixes people look for most, on the ', { text: 'support page', link: pageLink('support') }, '. Or write to ', { text: 'support@trailnote.example', link: { type: 'email', target: 'support@trailnote.example' } }, '.') }
          ],
          structuredData: true
        }, { variant: { layout: 'open' } })
      ]),
      kitPage({ key: 'whats-new', title: 'What’s new', route: '/whats-new/', description: 'Release notes for {siteName}.' }, (b) => [changedParts(b)]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact the makers of {siteName}.' }, (b) => [
        lastTap(b),
        contactForm(b, {
          heading: 'Write to us',
          lead: 'For a bug, tell us your phone, its software version and what you did. We reply by email.',
          contacts: [['General', 'hello@trailnote.example'], ['Support', 'support@trailnote.example']],
          topics: [['Something is not working', 'bug'], ['An idea for the app', 'idea']],
          topicLabel: 'What is it about?',
          first: 'topic',
          privacy: 'We use your details to reply and investigate the issue. You can leave out your home address and exact route.',
          message: 'What happened, or what would you like it to do?'
        }, { tone: 'default', layout: 'options' })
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
        siteName: '{siteName}', phoneMenu: 'sheet',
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
      }, { variant: { tone: 'inverse' } })
    ]
  }
);
