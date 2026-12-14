/**
 * Foldwell Press, printers and bookbinders: Vantage's own look. A row of finished books on the bench, the sewn spine
 * brought close on its edge, and the four things the workshop makes as a directory. A visitor's first job is a quote;
 * the second is to check how to prepare a file, which the guides answer.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { faqs, field, footer, header, intro, muted, pageLink, para, sampleImage, visitorPages, direct, pairedPicture } from './shared';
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
    id: 'en_bookprinting', slug: 'book-printing', title: 'Book printing', note: 'A printed proof first', fact: '', image: 'foldwell-spine',
    price: '25 copies from $9 each', secondPrice: '100 copies from $6 each', thirdPrice: '500 copies from $4 each',
    basis: 'For a plain 120-page A5 paperback on cream paper. Ask for a separate quote for colour, cloth or special papers.',
    excerpt: 'Paperbacks and hardbacks printed from your file, checked by a person before a sheet is run.',
    body: [
      'Look at the loops of thread along the spine of a sewn book. They join folded sections so the pages can open wide. A glued paperback holds the leaves tighter at the spine. Allow more inside margin so the reader can see the whole line.',
      'We print and bind a proof from your PDF. Open it in the middle and check the inner margin. Then close it and check the trim against any pictures that run to the edge. Tell us what to change before you approve the run.',
      'Most paperback runs leave the workshop ten working days after you approve the proof.'
    ],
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
  kind: 'work',
  description: 'The trades of the workshop, each with its price and the way to ask for it.',
  entries: TRADES.map((t) => ({
    entryId: t.id,
    title: t.title,
    slug: t.slug,
    draft: false,
    excerpt: t.excerpt,
    featuredImage: sampleRef(t.image),
    // Only the kettle stitches are a close view; the other rows show their fact, or no circle (REVIEW.md R6).
    values: { note: t.note, fact: t.fact, ...(t.slug === 'book-printing' ? { closeUp: sampleRef('foldwell-spine') } : {}), price: t.price, secondPrice: t.secondPrice ?? '', thirdPrice: t.thirdPrice ?? '', basis: t.basis ?? '', carry: true, next: pageLink('quote'), nextLabel: t.nextLabel },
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
    siteDescription: 'A print workshop on Mill Lane. Talk to us about paper, finish and quantities.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Talk to the workshop on Mill Lane about your next project.' }, (b) => [
        // The bench with the finished books, and the sewn spine brought close on its edge.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Your idea.',
          turn: 'On paper.',
          lead: 'Bring a file or a rough sketch to our workshop on Mill Lane. We’ll help you choose the paper and finish.',
          primaryLabel: 'Get a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: NONE,
          ...pairedPicture('foldwell-horizon'),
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
          heading: 'From the first sketch to collection',
          lead: '',
          markerStyle: 'number',
          steps: [
            { id: 's1', icon: 'message-circle', title: 'Describe the job', description: 'What you’re making, how many you need and who it’s for.', timing: '', linkLabel: '', link: NONE },
            { id: 's2', icon: 'clipboard-check', title: 'Get a price', description: 'Paper, size and binding suggested and priced before anything is printed.', timing: '', linkLabel: '', link: { type: 'none', target: '' } },
            { id: 's3', icon: 'upload', title: 'Send the file, see a proof', description: 'Check your PDF, then send it for a proof.', timing: '', linkLabel: 'Preparing a file', link: pageLink('guides') },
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
          lead: 'Show us what you’re working on. We can talk through size, paper and finish before you decide.',
          primaryLabel: 'Get a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: { type: 'none', target: '' }
        }, muted),
        // From the workshop: the newest guide large, the rest as a dated list.
        b.place('blog.posts', { eyebrow: '', heading: 'From the workshop', lead: '', collection: 'guides', count: 4, showExcerpt: true, showDate: true, showAuthor: false, showCategories: false }, { variant: { layout: 'featured' } })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Explore materials and finishes or ask for an individual quote.' }, (b) => [
        intro(b, { heading: 'What we make,', turn: 'priced before it’s printed.', lead: 'A small edition or a single piece? Tell us about the materials and quantity and we’ll price the job before work begins.', actionLabel: 'Get a quote', actionLink: pageLink('quote') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: MAKES, visual: 'pictures' }), 'services', SERVICE_ROW, { empty: EMPTY }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you send a file',
          lead: '',
          items: faqs(
            ['What file do you need?', 'A print-ready PDF is best. See Preparing a file on Guides and news for a checklist. If you’re unsure, ask us to check it.'],
            ['How long does a job take?', 'Give us your deadline when you ask. We’ll confirm a collection or dispatch date with the quote.'],
            ['Can I see the paper first?', 'Yes. Ask for a sample pack with your quote, or come and handle the papers at the workshop.']
          )
        }, muted)
      ]),
      kitPage({ key: 'guides', title: 'Guides and news', route: '/guides/', description: 'Prepare a PDF for the workshop and check the file before sending it.' }, (b) => [
        intro(b, { heading: 'Guides and news.', turn: 'Preparing a file.', lead: 'Export a PDF at the finished size with fonts embedded. Add 3 mm of bleed on every edge. Open the exported file and check the first and last pages at full size.', actionLabel: 'Ask about your file', actionLink: pageLink('quote') }),
        b.place('blog.posts', { eyebrow: '', heading: 'Workshop notes', lead: '', collection: 'guides', count: 12, showExcerpt: true, showDate: true, showAuthor: false, showCategories: false })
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
      kitPage({ key: 'quote', title: 'Get a quote', route: '/quote/', inMenu: false, description: 'Ask the workshop for a price and a date.' }, (b) => [
        intro(b, { heading: 'Get a quote.', turn: 'A price in three working days.', lead: 'Describe the job and we’ll reply with a paper, a binding and a price. Nothing is printed until you say so.' }),
        b.place('contact.form', {
          enquiryField: 'kind',
          eyebrow: '',
          heading: 'About the job',
          lead: 'Don’t attach the file yet: when we reply, send the PDF by email, or bring it to the workshop.',
          directHeading: 'Or ring or write to us',
          direct: direct(EMAIL, PHONE),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            // The kind of job in words: a fixed list here would go on naming a service the list has renamed or withdrawn.
            field('What is it?', 'kind', 'text', { hint: 'Describe the finished piece in your own words. Include a service name if you know it.' }),
            field('How many copies?', 'copies', 'text'),
            field('Tell us about it', 'message', 'textarea', { required: true, hint: 'Size, number of pages, the paper you have in mind, and when you need it.' })
          ],
          submitLabel: 'Ask for a quote',
          successMessage: '',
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
        settings: { name: 'Guides and news', singularName: 'Guide', route: '/guides/', kind: 'editorial', pages: { detail: true, archive: false } },
        entryLayout: 'article',
        inMenu: false,
        entries: [
          {
            title: 'How to prepare a file for printing: bleed, margins and the gutter',
            slug: 'preparing-a-file',
            publishedAt: '2026-12-02',
            draft: false,
            featuredImage: sampleRef('foldwell-spine'),
            excerpt: 'The three settings that decide whether your book looks right when it’s bound, and how to check them before you send it.',
            body: ['Extend the background into the bleed so a slight shift when trimming won’t leave a white edge.', 'Margins keep words away from the trim. Leave at least 12 mm, and more on the inside of the page, where the gutter swallows some of it when the book is bound.', 'View the exported file as facing pages to see whether the text sits too close to the fold.'].join('\n\n')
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

