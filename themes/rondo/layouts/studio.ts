/** Pages a studio can add without setting up a collection. All project lists here are editable in place. */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { toRichText } from '@shared/richtext';
import { defaultItems } from '../defaults';
import { campaign, covers, crew, dance, enquiryNotice, ferryFrames, ferrySequence, foldedPrint, markStair, planning, register, tins } from '../work';

const title = '{pageTitle}';

function close(b: ContentBuilder, heading: string, primaryLabel: string, layout = 'default') {
  return b.place('cta.banner', {
    eyebrow: '', heading, lead: '', primaryLabel, primaryLink: pageLink('contact')
  }, { variant: { layout } });
}

const picture = (id: string, caption: string) => ({ image: sampleImage(id), caption, action: 'image' });

export const STUDIO_LAYOUTS: PageLayout[] = [
  pageLayout({
    id: 'studio-home',
    name: 'Identity studio',
    description: 'A home page that opens on a printed bag, steps through the work and services, then invites a brief.',
    category: 'home', tags: ['studio', 'brand', 'identity', 'design', 'agency', 'marks']
  }, (b) => [
    markStair(b),
    register(b, 'Out in the world', 'h2', 3),
    b.place('content.text', {
      eyebrow: 'At the studio', heading: 'We start with the smallest thing.',
      body: toRichText('A stamp, a ticket, the corner of a bread bag. If you can recognise the name there, you’ll spot it on the side of a building.')
    }, { variant: { layout: 'statement', tone: 'inverse' } }),
    b.place('features.grid', { heading: 'How we can help' }, { variant: { layout: 'large', opening: 'stepped' } }),
    close(b, 'What will your name go on?', 'Send a brief')
  ]),
  pageLayout({
    id: 'portfolio',
    name: 'Selected work',
    description: 'A project register with a large preview and a second selection of close-ups. Add project links as you write the case studies.',
    category: 'portfolio', tags: ['portfolio', 'work', 'projects', 'index', 'register', 'design']
  }, (b) => [
    register(b, title, 'h1'),
    b.place('media.gallery', {
      eyebrow: 'Details', heading: 'At arm’s length',
      images: [
        picture('fs-kettle-detail', 'A double fold above the bakery mark'),
        picture('fs-marrow-detail', 'A turn in the clinic corridor'),
        picture('fs-lowtide-detail', 'An orange wheel on the workshop shutter'),
        picture('fs-orchard-detail', 'Orchard Row in enamel')
      ]
    }, { variant: { layout: 'sheet', tone: 'muted' } }),
    close(b, 'Want to see the samples?', 'Arrange a visit', 'strip')
  ]),
  pageLayout({
    id: 'case-study',
    name: 'Packaging case study',
    description: 'A full set of packages, a project sheet, a sliding comparison between two editions and the details in close-up.',
    category: 'portfolio', tags: ['case study', 'packaging', 'process', 'comparison', 'credits', 'project']
  }, (b) => [
    b.place('intro.page', {
      eyebrow: 'Packaging', heading: title, lead: 'A family of teas, recognisable from the shelf and from the lid.',
      image: sampleImage('ar-tern-cover')
    }, { variant: { layout: 'cover' } }),
    b.place('portfolio.brief', {
      heading: 'Find the tea without reading the tin',
      body: toRichText('The tins stand shoulder to shoulder in the shop. At home, people keep them in a drawer. From the front you see a bird and a band of colour. From above you see the bird, pressed into the metal.'),
      items: [
        { label: 'Client', value: 'Tern & Co.' },
        { label: 'Scope', value: 'Mark, packaging and printed inserts' },
        { label: 'Materials', value: 'Painted steel and uncoated card' }
      ]
    }),
    tins(b),
    b.place('media.gallery', {
      eyebrow: '', heading: 'Under the lid',
      images: [picture('ar-tern-detail', 'The tern pressed into the steel'), picture('ar-tern-flatlay', 'Brewing cards and tissue seals')]
    }, { variant: { shape: 'natural', layout: 'notes' } }),
    close(b, 'What goes on your shelf?', 'Discuss a project')
  ]),
  pageLayout({
    id: 'film',
    name: 'Film treatment',
    description: 'A still with framing guides, a three-shot edit with timecodes, the production credits and the people behind the camera.',
    category: 'portfolio', tags: ['film', 'production', 'treatment', 'sequence', 'crew', 'storyboard']
  }, (b) => [
    ferryFrames(b, title, 'h1'),
    ferrySequence(b),
    b.place('portfolio.brief', {
      eyebrow: '', heading: 'Production notes',
      body: toRichText('The first boat leaves before sunrise. The sound of the ramp carries over the first cut. By the last shot the only sound left is the wash against the stern.'),
      items: [
        { label: 'Direction and edit', value: 'Ines Duarte' },
        { label: 'Production', value: 'Kofi Mensah' },
        { label: 'Camera', value: 'Lena Voss' }
      ]
    }, { variant: { layout: 'strip', tone: 'muted' } }),
    crew(b),
    close(b, 'Tell us where to meet you.', 'Send a treatment', 'line')
  ]),
  pageLayout({
    id: 'identity-guide',
    name: 'Identity guide',
    description: 'Hand over a project with pictures of the work, colour references, instructions for using the artwork and a checklist for the first run.',
    category: 'portfolio', tags: ['handover', 'guidelines', 'identity', 'brand', 'colours', 'palette', 'checklist']
  }, (b) => [
    b.place('intro.page', {
      eyebrow: 'Kettle & Fold', heading: title,
      lead: 'Keep this to hand when you order the next batch of bags, labels and boxes.',
      image: sampleImage('fs-kettle-cover')
    }, { variant: { layout: 'above' } }),
    b.place('portfolio.palette', {
      eyebrow: 'Colour references', showRgb: true,
      lead: 'The brown between the leaves comes from the bag. These are the screen colours. Match the inks to the signed samples on the same stock.',
      items: [
        ...defaultItems('portfolio.palette', 'items', ({ name }) => name === 'Plum' ? { hex: '#4C2079' } : {}),
        { name: 'Citron', hex: '#C8E239', note: 'The seal and the box corner' }
      ]
    }),
    b.place('media.compare', {
      eyebrow: 'Position', heading: 'Measure from the bottom seam.',
      lead: 'The bag folds down further for a single croissant than for a loaf. Leave the top third clear so the leaves of the K are always in view.',
      firstImage: sampleImage('fs-kettle-mark'), firstLabel: 'The artwork', firstNote: 'One ink, with a clear gap between the stem and the leaves.',
      secondImage: sampleImage('fs-kettle-detail'), secondLabel: 'The double fold', secondNote: 'Check the mark with the smallest order inside.'
    }, { variant: { layout: 'pair', shape: 'square', tone: 'muted' } }),
    b.place('content.checklist', {
      eyebrow: 'Before you print', heading: 'Sign off a folded copy.',
      lead: 'Bring the last run to the printer. Check it against the new sample in daylight.',
      items: [
        { title: 'Check the file', detail: 'Use the small stamp for labels and the full drawing for bags and boxes.' },
        { title: 'Check the paper weight', detail: 'Match the stock on the last delivery note.' },
        { title: 'Look for the gap', detail: 'Can you see paper between the stem and each leaf?' },
        { title: 'Fill a bag', detail: 'Check the top fold and the position of the plum corner.' },
        { title: 'Keep a sample', detail: 'Sign and date two copies. Leave one with the printer.' }
      ]
    }, { variant: { tone: 'inverse' } }),
    b.place('cta.banner', {
      eyebrow: '', heading: 'Need a different size?',
      lead: 'Send us the new width and height. We’ll fit the mark to the bag and send a fresh proof.',
      primaryLabel: 'Request artwork', primaryLink: pageLink('contact')
    }, { variant: { layout: 'line' } })
  ]),
  pageLayout({
    id: 'publication',
    name: 'Book designer',
    description: 'Open on a folded print, compare the covers of a series and walk through a spread, the binding and the finished books.',
    category: 'home', tags: ['designer', 'books', 'publishing', 'covers', 'print', 'independent']
  }, (b) => [
    foldedPrint(b, title),
    covers(b),
    b.place('content.steps-media', {
      eyebrow: 'Inside the series', heading: 'From the page to the shelf', lead: '',
      steps: [
        { title: 'Set the longest line', description: 'An awkward line in a poem gives me the width. I set a spread and read it at the size of the finished book.', image: sampleImage('ar-saltmarsh-spread') },
        { title: 'Wrap the spine', description: 'I fold a paper proof around a dummy book to check where the title lands when the cover bends.', image: sampleImage('ar-saltmarsh-detail') },
        { title: 'Stand them together', description: 'I put the new cover between its neighbours and walk to the other end of the room.', image: sampleImage('ar-saltmarsh-cover') }
      ]
    }, { variant: { shape: 'natural' } }),
    close(b, 'What are you publishing next?', 'Write to me', 'letter')
  ]),
  pageLayout({
    id: 'campaign',
    name: 'Campaign page',
    description: 'A cut-out subject at three scales, the work in print and a short form for the next campaign.',
    category: 'landing', tags: ['campaign', 'landing page', 'advertising', 'cutout', 'enquiry']
  }, (b) => [
    campaign(b, title, 'outline'),
    b.place('content.media', {
      eyebrow: 'On paper', heading: 'A shopping bag is a moving poster',
      body: toRichText('We cut the shape out at full size and folded it around a bag. If the fruit disappeared into a crease, we moved it. The same outline went on the cards and stickers.'),
      image: sampleImage('gm-pieces'), points: [], actionLabel: '', linkLabel: ''
    }),
    b.place('contact.form', {
      eyebrow: 'Your campaign', heading: 'Where will people see it?', lead: 'Tell us what you’re making and the first place it needs to appear.',
      formName: 'campaign', endpoint: '', accessKey: '', privacyNotice: enquiryNotice, submitLabel: 'Send the outline',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'email', label: 'Email for our reply', type: 'email', required: true },
        { name: 'outline', label: 'What are you putting out into the world?', type: 'textarea', required: true }
      ]
    }, { variant: { layout: 'form-first', tone: 'muted' }, anchor: 'outline' })
  ]),
  pageLayout({
    id: 'packages',
    name: 'Wedding packages',
    description: 'A turning first dance, planning fees in three tiers, booking questions and an invitation to check a date.',
    category: 'pricing', tags: ['wedding', 'planning', 'packages', 'pricing', 'tiers']
  }, (b) => [
    dance(b, title),
    planning(b),
    b.place('faq.list', {
      eyebrow: 'Before you book', heading: 'A few details', lead: '',
      items: [
        { question: 'Do we need a date?', answer: toRichText('A season and a rough guest count are enough for the first conversation. Tell us if you already have a venue in mind.') },
        { question: 'Can we start with the venue?', answer: toRichText('Yes. If you’ve signed for the room, bring the agreement. We’ll start with what is included and make a list of what still needs booking.') },
        { question: 'Who pays the suppliers?', answer: toRichText('You agree each quote and pay the supplier directly. We keep the dates and deposits on one shared sheet.') }
      ]
    }, { variant: { opening: 'inset', tone: 'muted' } }),
    b.place('cta.banner', {
      eyebrow: 'The first call', heading: 'Tell us about your day.', lead: '', primaryLabel: 'Check a date',
      primaryLink: pageLink('contact'), image: sampleImage('gd-courtyard')
    }, { variant: { layout: 'picture' } })
  ]),
  pageLayout({
    id: 'celebration',
    name: 'Celebration story',
    description: 'One occasion told through a wide opening, a short account, a sequence of pictures and a closing invitation.',
    category: 'portfolio', tags: ['gallery', 'wedding', 'photography', 'event', 'celebration']
  }, (b) => [
    b.place('intro.page', {
      eyebrow: 'In the orchard', heading: title, lead: 'A long supper under the trees, right where the fruit was picked.', image: sampleImage('gd-orchard')
    }, { variant: { layout: 'above' } }),
    b.place('portfolio.brief', {
      eyebrow: '', heading: 'Leave room for the branches',
      body: toRichText('We laid the table along the path so the branches made a roof. Where the boughs came down low, we left a gap for a bowl of apricots.'),
      items: [
        { label: 'Setting', value: 'A working orchard' },
        { label: 'Season', value: 'Late summer' },
        { label: 'Planning', value: 'From the first visit to the last dance' }
      ]
    }, { variant: { layout: 'margin' } }),
    b.place('media.gallery', {
      eyebrow: '', heading: 'An afternoon into evening',
      images: [
        picture('gd-orchard-portrait', 'Blossom at each place'), picture('gd-orchard-detail', 'Apricots and cream roses'),
        picture('gd-orchard-guests', 'Passing the roast vegetables'), picture('gd-orchard-evening', 'After sunset')
      ]
    }, { variant: { layout: 'paired', tone: 'muted' } }),
    close(b, 'Where would you set the table?', 'Plan a visit')
  ]),
  pageLayout({
    id: 'search',
    name: 'Search the site',
    description: 'A search field beside the page title, with numbered results below it.',
    category: 'other', tags: ['search', 'site search', 'find', 'index']
  }, (b) => [
    b.place('site.search', { heading: title, headingLevel: 'h1', label: 'Search for', lead: 'Try a name, a service or a few words from a page.' })
  ])
];
