/**
 * Foldwell Press, printers and bookbinders: Vantage's own look. A row of finished books on the bench, the sewn spine
 * brought close on its edge, and the four things the workshop makes as a directory. A visitor's first job is a quote;
 * the second is to check how to prepare a file, which the guides answer.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { bullets, collectionLink, faqs, field, footer, header, intro, muted, pageLink, para, sampleImage, visitorPages, direct } from './shared';
import { connectList, offerCollection, SERVICE_ROW } from './offers';

const EMAIL = 'hello@foldwell.example';
const PHONE = { label: '+1 555 0119', link: { type: 'tel', target: '+15550119' } };

const NONE = { type: 'none', target: '' };
/** What a list of offers says with none published: where to ask instead. */
const EMPTY = 'Nothing is listed here just now. Tell us about the job on the Get a quote page and we’ll say whether we can make it.';

/**
 * The four trades, kept once in the Services collection: the directory on Home and on Services lists them, and each
 * has its own page with its price and the way to ask. The authored rows below are what a disconnected list shows.
 */
const TRADES = [
  {
    // The run sizes and their prices are the Services page's table alone: this page says how the price is worked out and
    // sends the visitor there, so a changed price or minimum is one edit (app review A1-04).
    id: 'en_bookprinting', slug: 'book-printing', title: 'Book printing', note: 'A printed proof first', fact: '', price: 'Priced by the run', image: 'foldwell-spine',
    excerpt: 'Paperbacks and hardbacks printed from your file, checked by a person before a sheet is run.',
    body: ['Paperbacks and hardbacks printed on our digital press from your PDF, on cream or white paper, with a matte or gloss cover. Every file is checked by a person before a sheet is run, and you hold a printed, bound proof before the run is made.', 'Most paperback runs leave the workshop ten working days after you approve the proof. The price of a copy falls as the run grows; the table on the Services page gives the smallest run and the price of a plain paperback at each size.'],
    nextLabel: 'Get a quote'
  },
  {
    id: 'en_handbinding', slug: 'hand-binding', title: 'Hand binding', note: 'Cloth, leather, Coptic', fact: '1 copy', price: 'From $65 a copy', image: 'foldwell-sewing',
    excerpt: 'Single copies and small editions sewn and cased by hand: theses, journals, gifts and repairs.',
    body: ['Sewn on the frame and cased in cloth, leather or a Coptic binding with an open spine. We also repair books that are falling apart.', 'A cloth-bound thesis takes a week.'],
    nextLabel: 'Ask about a binding'
  },
  {
    id: 'en_letterpress', slug: 'letterpress', title: 'Letterpress stationery', note: 'Cards and invitations', fact: 'A6', price: 'From $140 for 100 cards', image: 'foldwell-letterpress',
    excerpt: 'Business cards, wedding stationery and notecards printed on our platen press.',
    body: ['Printed one sheet at a time, in one or two colours on thick cotton card. The price includes the plate.'],
    nextLabel: 'Ask about stationery'
  },
  {
    id: 'en_largeformat', slug: 'large-format', title: 'Large format', note: 'Posters to A0', fact: '', price: 'From $18 for an A1 poster', image: 'foldwell-large-format',
    excerpt: 'Posters, plans and exhibition prints on paper or canvas, ready the next working day.',
    body: ['Up to A0, on matte or satin paper or on canvas. Send the file by noon and collect the print the next working day.'],
    nextLabel: 'Ask about a print'
  }
];

/** The rows a disconnected directory shows: each trade, its name leading to its page. */
const MAKES = TRADES.map((t, i) => ({
  id: `make-${i + 1}`, icon: 'book-open', title: t.title, note: t.note, fact: t.fact, image: i === 0 ? sampleImage(t.image) : { assetId: null, alt: '' },
  description: t.excerpt, linkLabel: '', link: { type: 'entry', target: t.id }
}));

const SERVICES = offerCollection({
  key: 'services',
  name: 'Services',
  singularName: 'Service',
  route: '/services/',
  kind: 'service',
  description: 'The trades of the workshop, each with its price and the way to ask for it.',
  entries: TRADES.map((t) => ({
    entryId: t.id,
    title: t.title,
    slug: t.slug,
    draft: false,
    excerpt: t.excerpt,
    featuredImage: sampleRef(t.image),
    // Only the kettle stitches are a close view; the other rows show their fact, or no circle (REVIEW.md R6).
    values: { note: t.note, fact: t.fact, ...(t.slug === 'book-printing' ? { closeUp: sampleRef('foldwell-spine') } : {}), price: t.price, next: pageLink('quote'), nextLabel: t.nextLabel },
    body: t.body
  }))
});

export const FOLDWELL_KIT: SiteKit = siteKit(
  {
    id: 'foldwell-press',
    name: 'Foldwell Press',
    description: 'A print and bindery workshop: book printing, hand binding, letterpress and large format, with prices from, guides to preparing a file, workshop news and a quote form.',
    siteTypes: ['business', 'shop'],
    tags: ['printer', 'bookbinder', 'print shop', 'workshop', 'small business', 'services', 'quote'],
    sampleSiteName: 'Foldwell Press',
    siteDescription: 'Printers and bookbinders on Mill Lane: short runs of books, printed, sewn and bound.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Short-run book printing, hand binding, letterpress and large format on Mill Lane.' }, (b) => [
        // The bench with the finished books, and the sewn spine brought close on its edge.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Your PDF.',
          turn: 'A real book.',
          lead: 'Short runs of books, printed, sewn and bound on Mill Lane.',
          primaryLabel: 'Get a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: NONE,
          image: sampleImage('foldwell-horizon'),
          detail: sampleImage('foldwell-spine'),
          // Shown only when the pictures are taken away: the workshop's promise, which no price or run size depends on.
          detailFact: 'A5',
          pictureFormat: 'horizon'
        }),
        // What the workshop makes, straight under the promise: four rows, each with its one fact on the edge, and no
        // introduction of their own, so the first choice comes up in the first screen (REVIEW R6-10). The rows are the
        // page's second level, under the opening's title.
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', items: MAKES, linkStyle: 'text', visual: 'pictures' }), 'services', SERVICE_ROW, { empty: EMPTY }),
        // How a job goes, from the file to the parcel.
        b.place('content.steps', {
          eyebrow: '',
          heading: 'From your file to a box of books',
          lead: '',
          markerStyle: 'number',
          steps: [
            { id: 's1', icon: 'message-circle', title: 'Describe the job', description: 'What the book is, how many copies, and who will read it.', timing: '', linkLabel: '', link: NONE },
            { id: 's2', icon: 'clipboard-check', title: 'Get a price', description: 'Paper, size and binding suggested and priced before anything is printed.', timing: '', linkLabel: '', link: { type: 'none', target: '' } },
            { id: 's3', icon: 'upload', title: 'Send the file, see a proof', description: 'Email the PDF, then hold one printed and bound copy before the run is made.', timing: '', linkLabel: 'Preparing a file', link: collectionLink('guides') },
            { id: 's4', icon: 'package', title: 'Collect or have it sent', description: 'From the workshop on Mill Lane, or packed and posted.', timing: '', linkLabel: '', link: { type: 'none', target: '' } }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }),
        // The statement band.
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Not sure what you need?',
          turn: 'Bring the file.',
          lead: 'Tell us what the book is for and who will read it. We’ll suggest a paper, a size and a binding, and price it before anything is printed.',
          primaryLabel: 'Get a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: { type: 'none', target: '' }
        }, muted),
        // From the workshop: the newest guide large, the rest as a dated list.
        b.place('blog.posts', { eyebrow: '', heading: 'From the workshop', lead: '', collection: 'guides', count: 4, showExcerpt: true, showDate: true, showAuthor: false, showCategories: false }, { variant: { layout: 'featured' } })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Book printing, hand binding, letterpress and large format, with prices from.' }, (b) => [
        intro(b, { heading: 'What we make,', turn: 'priced before it’s printed.', lead: 'Each price below is for the plainest version; your job is quoted before anything is made.', actionLabel: 'Get a quote', actionLink: pageLink('quote') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: MAKES, visual: 'pictures' }), 'services', SERVICE_ROW, { empty: EMPTY }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'Book printing',
          lead: 'For a plain 120-page paperback, A5, on cream paper. Colour, cloth and special papers are quoted.',
          plans: [
            { id: 'p1', name: '25 copies', pricePrefix: 'from', price: '$9', period: 'a copy', priceNote: '', description: 'For a family history, a memoir or a gift.', badge: '', features: bullets('A printed proof', 'Matte or gloss cover', 'Collected or posted'), actionLabel: 'Get a quote', actionLink: pageLink('quote') },
            { id: 'p2', name: '100 copies', pricePrefix: 'from', price: '$6', period: 'a copy', priceNote: '', description: 'For a launch, a reading or a shop’s first order.', badge: '', features: bullets('A printed proof', 'Matte or gloss cover', 'Shrink-wrapped in tens'), actionLabel: 'Get a quote', actionLink: pageLink('quote') },
            { id: 'p3', name: '500 copies', pricePrefix: 'from', price: '$4', period: 'a copy', priceNote: '', description: 'For a novel or a club’s handbook.', badge: '', features: bullets('A printed proof', 'Any cover finish', 'Delivered on a pallet'), actionLabel: 'Get a quote', actionLink: pageLink('quote') }
          ]
        }, { variant: { tone: 'muted' }, anchor: 'book-printing' }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you send a file',
          lead: '',
          items: faqs(
            ['What file do you need?', 'A print-ready PDF with 3 mm of bleed on every side and the fonts embedded. Send it as it is if you’re not sure, and we’ll tell you what to change.'],
            ['How long does a job take?', 'Each service’s page says how long its work usually takes, and your quote gives the date for your job.'],
            ['Can I see the paper first?', 'Yes. Ask for a sample pack with your quote, or come and handle the papers at the workshop.']
          )
        }, muted)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The workshop on Mill Lane and the people who run it.' }, (b) => [
        intro(b, { heading: 'A workshop on Mill Lane.', turn: 'Printed, sewn and bound in one room.', lead: 'So a book is never sent away to be finished, and you can see yours being made.' }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Sewn by hand, where it matters',
          body: [para('A sewn book opens flat and lasts. We sew every hardback and every book that will be read often, on a frame by the window.'), para('The long runs are printed on a digital press and bound by machine; the short ones, and every repair, by hand.')],
          marker: 'none',
          points: [],
          image: sampleImage('foldwell-sewing'),
          caption: '',
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'See what we make',
          link: pageLink('services')
        }, { overrides: { container: { base: { 'var:pictureShare': 6 } } } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A press older than the building',
          body: [para('Our platen press prints cards and invitations one sheet at a time, with the slight bite into the paper that only letterpress gives.')],
          marker: 'none',
          points: [],
          image: sampleImage('foldwell-letterpress'),
          caption: '',
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: '',
          link: { type: 'none', target: '' }
        }, { variant: { layout: 'media-end' }, overrides: { container: { base: { 'var:pictureShare': 6 } } } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'How to reach the workshop, and when it is open.' }, (b) => [
        intro(b, { heading: 'Visit or write.', turn: '4 Mill Lane, Riverside.', lead: 'Ring before you come with a large job, and we’ll have the papers out. The opening hours are below.' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Ways to reach us',
          lead: '',
          items: [
            { id: 'c1', icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { id: 'c2', icon: 'phone', label: 'Phone', value: PHONE.label, link: PHONE.link },
            { id: 'c3', icon: 'map-pin', label: 'Workshop', value: '4 Mill Lane', link: { type: 'none', target: '' } }
          ],
          actionLabel: 'Get a quote',
          actionLink: pageLink('quote')
        }),
        b.place('contact.visit', {
          eyebrow: '',
          heading: 'Opening hours',
          lead: '',
          address: '4 Mill Lane\nRiverside',
          directionsLabel: '',
          directionsLink: { type: 'none', target: '' },
          access: 'Step-free from the yard. Parking for loading in front of the door.',
          hoursHeading: 'The workshop',
          hours: [
            { id: 'h1', day: 'Monday to Friday', time: '8 am to 5 pm', note: '' },
            { id: 'h2', day: 'Saturday and Sunday', time: 'Closed', note: '' }
          ],
          notice: '',
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }, muted)
      ]),
      kitPage({ key: 'quote', title: 'Get a quote', route: '/quote/', inMenu: false, description: 'Ask for a price for your book or print job.' }, (b) => [
        intro(b, { heading: 'Get a quote.', turn: 'A price in three working days.', lead: 'Describe the job and we’ll reply with a paper, a binding and a price. Nothing is printed until you say so.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'About the job',
          lead: 'Don’t attach the file yet: when we reply, send the PDF by email, or bring it to the workshop.',
          directHeading: 'Or ring or write to us',
          direct: direct(EMAIL, PHONE),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            // The kind of job in words: a fixed list here would go on naming a service the list has renamed or withdrawn.
            field('What is it?', 'kind', 'text', { hint: 'A book, cards, a poster, a repair: as our services name it, or in your own words.' }),
            field('How many copies?', 'copies', 'text'),
            field('Tell us about it', 'message', 'textarea', { required: true, hint: 'Size, number of pages, the paper you have in mind, and when you need it.' })
          ],
          submitLabel: 'Ask for a quote',
          successMessage: 'Thank you. We’ll reply with a price by email.',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to reply about this job. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        })
      ]),
      ...visitorPages({
        search: 'Find a service, a guide to preparing your file or a piece of workshop news.',
        purpose: 'When you ask for a quote we use the details of the job to work out a price, and your email address or phone number to send it.',
        email: EMAIL
      })
    ],
    collections: [
      SERVICES,
      {
        key: 'guides',
        settings: { name: 'Guides and news', singularName: 'Guide', route: '/guides/', kind: 'editorial', archivePreset: { layout: 'grid', show: { author: false } } },
        entryLayout: 'article',
        // The guides listed as the directory, the old circle blog; the photographic grid stays the owner's alternative.
        archiveLayout: 'directory',
        // Guides are what people come back for before they send a file: in the menu, not beside the privacy notice.
        inMenu: true,
        entries: [
          {
            title: 'How to prepare a file for printing: bleed, margins and the gutter',
            slug: 'preparing-a-file',
            publishedAt: '2026-12-02',
            draft: false,
            featuredImage: sampleRef('foldwell-spine'),
            excerpt: 'The three settings that decide whether your book looks right when it’s bound, and how to check them before you send it.',
            body: ['Bleed is the 3 mm of picture that runs past the edge of the page, so that nothing white shows when the block is trimmed.', 'Margins keep words away from the trim. Leave at least 12 mm, and more on the inside of the page, where the gutter swallows some of it when the book is bound.', 'If you’re not sure, send the file anyway. We check every one by hand before a sheet is run.'].join('\n\n')
          },
          {
            title: 'Choosing a paper for a photo book',
            slug: 'paper-for-photo-books',
            publishedAt: '2026-11-18',
            draft: false,
            featuredImage: sampleRef('foldwell-large-format'),
            excerpt: 'Silk or uncoated, heavy or light: what each does to a photograph, and which to ask for.',
            body: ['Silk paper holds colour and detail; uncoated paper softens both, which can suit a quiet book of landscapes.', 'For a book that will be handled often, choose 150 gsm or more so the pages don’t show through.'].join('\n\n')
          },
          {
            title: 'Why we sew our hardbacks',
            slug: 'why-we-sew',
            publishedAt: '2026-12-09',
            draft: false,
            featuredImage: sampleRef('foldwell-sewing'),
            excerpt: 'A sewn book opens flat and lasts. Here is what happens on the frame.',
            body: ['Each section is folded, pierced and sewn to the next with linen thread, then glued and lined.', 'It takes longer than gluing the pages alone. The book opens flat on a table and keeps its pages for a lifetime.'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: header('Printers and bookbinders, 4 Mill Lane.', 'Get a quote', 'quote'),
    footer: footer({
      tagline: 'Bring the file.',
      contact: [
        { label: '4 Mill Lane, Riverside', link: { type: 'page', target: '@page:contact' } },
        { label: EMAIL, link: { type: 'email', target: EMAIL } },
        PHONE
      ]
    })
  }
);

