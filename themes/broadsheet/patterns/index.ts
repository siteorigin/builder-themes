/**
 * Broadsheet's patterns: the arrangements its pages are made of, filled for a purpose and offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults, and a
 * button's page with its label, so a site without that page gets neither. Every section opens once, with one line
 * (REVIEW.md D11): a component that starts with a kicker over its heading has the kicker cleared here.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';
import { letterNotice, seminarNote, signupSection } from '../layouts';

const muted = { variant: { tone: 'muted' } };
/** The subscription notice's button, to the site's Subscribe page. */
const subscribe = { primaryLink: pageLink('subscribe') };

export const BROADSHEET_PATTERNS: Pattern[] = [
  // Openings.
  // A front page has one lead: the issue's lead story, under its issue line, is it, with no statement hero over it.
  pattern({ id: 'issue-front', name: 'Issue front', description: 'A lead headline with a signed editor’s note and a drop initial.', category: 'hero', tags: ['hero', 'issue', 'front page', 'magazine', 'cover', 'lead story'] }, (b) => [
    b.place('blog.featured', {
      eyebrow: 'From the current issue',
      titleLevel: 'h1',
      headingLevel: 'h2',
      signature: 'Joan Halloran, editor'
    }, { variant: { layout: 'text', initial: 'tall' } })
  ]),
  pattern({ id: 'lead-essay', name: 'Lead essay', description: 'A headline and standfirst beside a large picture, then the essay’s opening with a drop cap.', category: 'hero', tags: ['hero', 'essay', 'feature', 'long read', 'opening'] }, (b) => [
    b.place('hero.split'),
    // The opening of the same piece: the byline over the text, a drop cap on the first paragraph.
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      byline: 'By Ruth Ainsley',
      dateline: 'October, North Bank',
      body: [
        'The river is lowest in October, and that is when the volunteers come down to the bank with their boots and a trailer of cut willow. They work from the water side, standing in the shallows, driving stakes in a line a foot apart and weaving the green rods between them.',
        'The willow is cut the same week it goes in. Left more than a few days, it will not take root.',
        'By spring the stakes have rooted and the weave has filled with silt. By the second summer it is a bank again, and nobody walking the path above would know that it had ever gone.'
      ]
    })
  ]),

  // The article.
  pattern({ id: 'article-with-pull-quote', name: 'Article with a pull quote', description: 'The text with a drop cap, a line from it lifted out in italic in the same column, then the text continuing.', category: 'content', tags: ['article', 'essay', 'pull quote', 'long read', 'text'] }, (b) => [
    b.place('content.text', {
      eyebrow: '',
      heading: 'What the river keeps',
      byline: 'By Ruth Ainsley',
      dateline: 'Winter 2026',
      body: [
        'The river is lowest in October. Below the old pumping station, Alan and the others are driving stakes into the mud a foot apart, and weaving the green rods between them like the side of a basket.',
        'The council pays for the willow and the insurance. The tools, the lifts from the station and the mornings are all given. I asked Alan what would happen to the bank if the council stopped paying.'
      ]
    }),
    b.place('content.pullquote', { source: 'Alan, a retired surveyor' }),
    // The next paragraph continues the same article, so it starts without another initial.
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      body: [
        'Alan keeps a notebook in a plastic bag in his coat. Down one side of the page he writes how much of the bank the volunteers repaired. Down the other he writes how much the river took.',
        'In February the river took forty yards in a night. The next entry in the book is the time of the tide on Saturday.'
      ]
    })
  ]),
  pattern({ id: 'dispatches', name: 'Dispatches', description: 'Shorter pieces from the field, each with its category, title and text beside a large picture.', category: 'content', tags: ['dispatches', 'features', 'briefs', 'series'] }, (b) => [b.place('features.alternating')]),
  pattern({ id: 'contents-and-notice', name: 'Contents and a notice', description: 'An index of recent entries with a year filter, then a subscription notice.', category: 'content', tags: ['blog', 'index', 'latest', 'contents', 'subscribe'] }, (b) => [
    b.place('blog.posts', { heading: 'In the latest issues', count: 8, filterBy: 'year' }, { variant: { layout: 'standard' } }),
    b.place('cta.banner', subscribe, muted)
  ]),
  pattern({ id: 'season-list', name: 'New books', description: 'A publisher’s spring list with three paperbacks, each ready for its cover, and a desk for review copies.', category: 'content', tags: ['books', 'shelf', 'catalogue', 'publisher', 'press', 'review copies'] }, (b) => [
    b.place('blog.shelf', {
      heading: 'New this spring',
      lead: 'Three short books about a city after the last train home. Each in paperback, with a fold-out map.',
      items: [
        { number: 'March', title: 'The night porter', note: 'By Isobel Lawrence' },
        { number: 'April', title: 'Behind the station clock', note: 'By Rosa Chen' },
        { number: 'May', title: 'A city wakes', note: 'By Peter Evans' }
      ]
    }, { variant: { layout: 'catalogue', format: 'book' } }),
    b.place('cta.banner', {
      heading: 'Request a review copy',
      lead: 'Tell us which title you’d like, where you write and where we should post the book.',
      primaryLabel: 'Email the press desk',
      primaryLink: { type: 'email', target: 'press@example.com' }
    }, { variant: { layout: 'brief', tone: 'muted' } })
  ]),
  pattern({ id: 'back-issues', name: 'Back issues', description: 'Three recent issues with their numbers, dates and contents, then a notice to subscribe for the next.', category: 'content', tags: ['issues', 'archive', 'back issues', 'contents'] }, (b) => [
    b.place('blog.issues', { eyebrow: '' }),
    b.place('cta.banner', subscribe, muted)
  ]),
  pattern({ id: 'reading-rooms', name: 'Reading rooms', description: 'A two-column directory of public reading copies and back issues, with an area filter.', category: 'content', tags: ['libraries', 'reading rooms', 'stockists', 'locations', 'directory'] }, (b) => [
    b.place('content.stockists', {
      heading: 'Read a copy here',
      lead: 'These libraries and reading rooms keep a copy on the shelf. You can read it there without a library card.',
      areaLabel: 'Area',
      items: [
        { name: 'The Lamplight Reading Room', area: 'Old Town', address: '4 Market Square', stock: 'Current issue at the desk' },
        { name: 'City Library', area: 'Old Town', address: '9 Bell Street', stock: 'All issues in the local history room' },
        { name: 'The Long Table Reading Room', area: 'North Hill', address: '38 Academy Road', stock: 'Current issue in the periodicals room' },
        { name: 'Academy Library', area: 'North Hill', address: '2 College Lane', stock: 'Bound volumes at the reference desk' }
      ],
      note: 'Please leave the copy on the shelf for the next reader.'
    }, { variant: { layout: 'columns' } })
  ]),
  pattern({ id: 'seminars', name: 'Seminar dates', description: 'A compact calendar of talks, with speakers, venues, an access note and a single email link to request a seat.', category: 'content', tags: ['events', 'schedule', 'seminars', 'talks', 'readings', 'dates'] }, (b) => [
    b.place('content.schedule', {
      note: seminarNote,
      actionLabel: 'Request a seat by email',
      actionLink: { type: 'email', target: 'lab@example.com' }
    }, { variant: { layout: 'index' } })
  ]),
  pattern({ id: 'further-reading', name: 'Further reading', description: 'Three annotated references on one subject, set on the same measure as an article.', category: 'content', tags: ['sources', 'reading list', 'annotations', 'references', 'essays', 'notes'] }, (b) => [
    b.place('content.sources', {
      heading: 'Three pieces on bridges',
      items: [
        { title: 'Nine Bridges', credit: 'Tomas Lindqvist, Issue 14', note: 'Start at the mouth of the river just before the last freight train crosses.' },
        { title: 'Eleven nights on the Orchard Street bridge', credit: 'Daniel Reyes, Issue 14', note: 'What happens in the six hours between the last bus and the first one.' },
        { title: 'At the swing bridge, waiting for the tide', credit: 'Joel Okafor, Issue 14', note: 'A shift with the keeper who opens the span eleven times on a busy day.' }
      ]
    }, { variant: { layout: 'stacked' } })
  ]),
  pattern({ id: 'table-and-method', name: 'Table and method', description: 'A plain table with its source, then a short note on how the figures were counted.', category: 'content', tags: ['data', 'table', 'figures', 'method', 'research'] }, (b) => [
    b.place('data.table', { eyebrow: '' }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How we counted',
      body: ['The counts come from the contents pages of issues 12 to 14, made by one editor and checked by a second. A piece that runs in two parts is counted once, and a letter counts as one piece however short it is.']
    }, { variant: { layout: 'stacked' } })
  ]),

  // Letters and the masthead.
  pattern({ id: 'letters-page', name: 'Letters page', description: 'Readers’ letters in columns parted by rules, then the form for writing one.', category: 'social-proof', tags: ['letters', 'readers', 'testimonials', 'form'] }, (b) => [
    b.place('testimonials.grid', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: letterNotice })
  ]),
  pattern({ id: 'staff-box', name: 'Staff box', description: 'The masthead’s staff list, then how a piece goes from pitch to print.', category: 'social-proof', tags: ['team', 'masthead', 'staff', 'contributors', 'writers'] }, (b) => [
    b.place('team.grid', { eyebrow: '' }),
    b.place('content.steps', { eyebrow: '' }, muted)
  ]),
  pattern({ id: 'by-the-numbers', name: 'By the numbers', description: 'Large figures side by side on a soft band, each with the sentence that explains it.', category: 'social-proof', tags: ['stats', 'numbers', 'figures'] }, (b) => [b.place('stats.row', { eyebrow: '' }, muted)]),

  // Sponsorships and subscriptions.
  pattern({ id: 'sponsor-series', name: 'Sponsor a series', description: 'Three ways to sponsor a run of readings, with dates, rates and a booking link under each.', category: 'conversion', tags: ['sponsor', 'sponsorship', 'advertising', 'events', 'bookings', 'rates'] }, (b) => [
    b.place('pricing.series', {
      heading: 'Sponsor the spring readings',
      lead: 'We name the sponsor in the programme and thank them at the start of the evening.',
      items: [
        { name: 'One evening', unit: 'Reading', count: 1, price: '$180', description: 'Choose a date from March to May.', actionLabel: 'Ask for dates', actionLink: { type: 'email', target: 'events@example.com' } },
        { name: 'A pair of readings', unit: 'Reading', count: 2, price: '$320', description: 'Two consecutive Thursdays with the same notice in both programmes.', actionLabel: 'Book two evenings', actionLink: { type: 'email', target: 'events@example.com' } },
        { name: 'The season', unit: 'Reading', count: 6, price: '$840', description: 'All six readings, with a place on the printed calendar.', actionLabel: 'Enquire about the season', actionLink: { type: 'email', target: 'events@example.com' } }
      ],
      note: 'Please send the wording for your notice at least two weeks before the first event.'
    }, { variant: { layout: 'compact' } })
  ]),
  pattern({ id: 'annual-rates', name: 'Monthly and annual rates', description: 'Three subscription offers in thin frames, with the annual rates selected and a note on delivery.', category: 'conversion', tags: ['subscription', 'membership', 'pricing', 'monthly', 'annual', 'renewal'] }, (b) => [
    b.place('pricing.toggle', {
      startPeriod: 'annual',
      note: [{ type: 'p', spans: [{ text: 'Write to the subscriptions desk for a delivery quote outside the US.' }] }]
    }, { variant: { layout: 'boxes' } })
  ]),
  pattern({ id: 'compare-rates', name: 'Compare subscriptions', description: 'A ruled table of rates, with a switch to show just the differences and a button under each plan.', category: 'conversion', tags: ['subscription', 'membership', 'pricing', 'compare', 'plans'] }, (b) => [
    b.place('pricing.compare', { allowFiltering: true })
  ]),
  pattern({ id: 'rates-and-questions', name: 'Rates and questions', description: 'The rates box, then the questions readers ask before subscribing.', category: 'conversion', tags: ['pricing', 'subscribe', 'rates', 'faq'] }, (b) => [
    b.place('pricing.plans', { eyebrow: '' }),
    b.place('faq.list', {}, muted)
  ]),
  pattern({ id: 'signup', name: 'Newsletter sign-up', description: 'The email sign-up on the reading measure, in a section of its own.', category: 'conversion', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, (b) => [signupSection(b, { headingLevel: 'h2', align: 'center' })]),
  // The soft ground marks a closing notice; the dark ground is the footer's.
  pattern({ id: 'closing-notice', name: 'Closing notice', description: 'A subscription notice on the soft ground, to end a page.', category: 'conversion', tags: ['cta', 'subscribe', 'notice', 'closing'] }, (b) => [b.place('cta.banner', subscribe, muted)]),

  // Recordings and pictures.
  pattern({ id: 'oral-history', name: 'From the sound archive', description: 'A recorded interview with chapter times, a speed control and the transcript open beneath it.', category: 'media', tags: ['audio', 'oral history', 'talk', 'recording', 'episode', 'transcript'] }, (b) => [
    b.place('media.audio', {
      eyebrow: 'Oral history',
      heading: 'The ferry before the bridge',
      lead: 'In the autumn of 1996 we took a tape recorder to the landing stage and spent a morning with the last ferry master.',
      title: 'The six o’clock crossing',
      artist: 'John Hale in conversation with Alice Reed',
      showSpeed: true,
      chapters: [
        { start: '0:00', label: 'The first bell of the morning' },
        { start: '3:18', label: 'Taking the sheep to market' },
        { start: '7:42', label: 'A year of building the bridge' }
      ],
      openTranscript: true,
      transcriptLabel: 'Opening transcript',
      transcript: [
        { type: 'p', spans: [{ text: 'Alice Reed: I can see a bell on the other bank. How do I call you from this side?' }] },
        { type: 'p', spans: [{ text: 'John Hale: See that bit of string hanging down by the post? Pull it. That rings in my kitchen.' }] }
      ]
    })
  ]),
  pattern({ id: 'contact-sheet', name: 'Contact sheet', description: 'Six uncut photographs on square mats, with captions and a credit under each. Open any picture to browse the set.', category: 'media', tags: ['pictures', 'photographs', 'photography', 'prints', 'gallery'] }, (b) => [
    b.place('media.gallery', {
      heading: 'Orchard Street, after midnight',
      lead: 'Eleven nights of work on the bridge, photographed from the footway by Mara Lindqvist.',
      images: [
        'The first night, before the deck comes up.',
        'Marking the old boards in chalk.',
        'The midnight bus at the east barrier.',
        'Tea in the hut under the west pier.',
        'The last rivet on the last night.',
        'The first crossing on the new deck.'
      ].map((caption) => ({ image: { assetId: null, alt: '' }, caption, credit: 'Mara Lindqvist', action: 'image' }))
    }, { variant: { layout: 'grid' } })
  ]),
  pattern({ id: 'picture-strip', name: 'Photographer’s selection', description: 'A scrolling selection with captions, credits and a full-size viewer. Each photograph keeps its shape.', category: 'media', tags: ['pictures', 'photography', 'carousel', 'slideshow', 'portfolio'] }, (b) => [
    b.place('media.carousel', {
      heading: 'A walk along the towpath',
      lead: 'One mile of the canal, from the first lock to the old mill.',
      openImages: true,
      slides: ['Lock gates at dawn.', 'The shed where they keep the paint.', 'A kingfisher on the rail.', 'The turning basin behind the mill.'].map((caption) => ({
        image: { assetId: null, alt: '' }, caption, credit: 'Nora Lee'
      }))
    })
  ]),
  pattern({ id: 'photo-essay', name: 'Photo essay', description: 'Pictures with their captions, then the essay that goes with them.', category: 'media', tags: ['gallery', 'photo essay', 'pictures'] }, (b) => [
    b.place('media.gallery', { eyebrow: '' }),
    b.place('content.text', { eyebrow: '', heading: '' })
  ]),

  // Shop.
  pattern({ id: 'back-issue-list', name: 'Back issue catalogue', description: 'One issue per row with an uncropped cover, price and order button. Sort by date or price and filter the collection.', category: 'commerce', tags: ['shop', 'books', 'catalogue', 'issues', 'editions', 'shopify'] }, (b) => [
    b.place('shop.product-grid', {
      heading: 'Back issues in print',
      lead: 'Choose a single issue or order several together. We post on Tuesdays and Fridays.',
      source: 'collection', sort: 'newest', pictureFit: 'whole', quickAdd: true, pageSize: 8
    }, { variant: { layout: 'list' }, slots: { filters: [b.place('shop.collection-filters', { compactSort: true })] } })
  ]),
  pattern({ id: 'shop-index', name: 'Shop directory', description: 'A numbered index of departments with an initial for each. Suits collections without pictures.', category: 'commerce', tags: ['shop', 'index', 'directory', 'collections', 'shopify'] }, (b) => [
    b.place('shop.collection-grid', { heading: 'Departments', lead: '', count: 12 }, { variant: { layout: 'index' } })
  ]),

  // Columns with blocks in them.
  pattern({ id: 'weekend-desk', name: 'Weekend desk', description: 'Three editable columns for a lead story, a letter and a diary note.', category: 'layout', tags: ['newspaper', 'briefs', 'desks', 'columns', 'weekend', 'spread'] }, (b) => {
    const story = b.place('block.feature', {
      title: 'The last boat home',
      description: 'The timetable says ten, but the crew stays on until midnight. On Friday we went back to watch them tie up. The captain handed us a bucket and a brush.'
    });
    const letter = b.place('block.testimonial', {
      quote: 'I still have the ticket from my first crossing. It cost my mother a penny to take her bicycle and nothing at all to take me.',
      name: 'Ada Walker',
      role: 'East Bank',
      disclosure: ''
    });
    const notice = b.place('block.callout', {
      heading: 'At the landing',
      text: 'Bring a photograph or a ticket stub to the old ferry office on Sunday between ten and two. We’ll scan it for the archive while you wait.'
    });
    return [b.place('layout.spread', { heading: 'The weekend desk', dateline: 'Saturday, 5 December' }, {
      slots: { first: [story], second: [letter], third: [notice] },
      overrides: { columns: { base: { 'var:firstShare': 5 } } }
    })];
  }),
  pattern({ id: 'facts-and-note', name: 'Facts beside an editor’s note', description: 'Two columns: the publication’s facts on one side, an editor’s note on the other.', category: 'layout', tags: ['split', 'facts', 'callout', 'note', 'columns'] }, (b) => {
    const facts = b.place('block.facts');
    const note = b.place('block.callout');
    return [b.place('layout.split', {}, { overrides: { container: { base: { 'var:primaryShare': 4 } } }, slots: { primary: [facts], secondary: [note] } })];
  })
];
