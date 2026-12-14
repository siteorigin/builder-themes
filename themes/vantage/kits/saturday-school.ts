/**
 * The Saturday School, art and garden classes for children and adults, in Orchard. The art room's long table opens the
 * site with a thumb pressing a pinch pot on its edge; the classes are one directory, each row its name, its day and
 * time, and its ages, read from the class's own entry, then the term's fees. A parent's first job is to find a class
 * for their child's age and a time they can make; the second is to book.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { choices, faqs, field, footer, header, intro, muted, pageLink, para, sampleImage, visitorPages, direct } from './shared';
import { connectList, offerCollection, TIMETABLE_ROW } from './offers';

const EMAIL = 'hello@saturdayschool.example';
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
/** What the class list says with no class published: where to ask instead. */
const EMPTY = 'No classes are listed for this term yet. Write to us from the Book a place page and we’ll tell you what is coming.';

/**
 * This term's classes, kept once in the Classes collection: the directory on Home and on Classes lists them, and each
 * has its own page with who it is for, when and where it runs, what a term costs and the way to book. Nothing else on
 * the site repeats a class's name, ages or time, so an edit to the entry is the whole edit. No teacher is named: the
 * field stays empty.
 */
const TERM = [
  { id: 'en_clay', slug: 'clay', title: 'Clay', level: 'Ages 5 to 11', when: 'Saturdays, 9.30 am', place: 'The art room', fee: '$120 a term', closeUp: 'saturday-thumbprint', picture: 'saturday-pinch',
    excerpt: 'Pinch pots, coil pots and tiles, fired in our kiln and taken home at the end of term.',
    body: ['Aprons, tools and clay are provided.'] },
  { id: 'en_painting', slug: 'painting-and-drawing', title: 'Painting and drawing', level: 'Ages 7 to 14', when: 'Saturdays, 11 am', place: 'The art room', fee: '$120 a term', closeUp: '', picture: '',
    excerpt: 'Looking closely and drawing what is there, then colour, in pencil, ink and watercolour.',
    body: ['Children can make a morning of it with a second class: the Fees page says how.'] },
  { id: 'en_garden', slug: 'garden-club', title: 'Garden club', level: 'Ages 5 to 11', when: 'Saturdays, 9.30 am', place: 'The garden behind the hall', fee: '$120 a term', closeUp: '', picture: 'saturday-garden',
    excerpt: 'Sowing, planting and picking in the raised beds behind the hall, whatever the weather.',
    body: ['Garden club has six raised beds, a shed of child-sized tools and a water butt. What the children grow, they take home.', 'Bring clothes that can get muddy; we have wellies.'] },
  { id: 'en_watercolour', slug: 'evening-watercolour', title: 'Evening watercolour', level: 'Adults', when: 'Thursdays, 7 to 9 pm', place: 'The art room', fee: '$150 a term', closeUp: '', picture: 'saturday-painting',
    excerpt: 'A quiet two hours on a Thursday, for beginners and for those coming back to it.',
    body: ['With tea at the break. Paper and paints are provided.'] }
];

/** The rows a disconnected directory shows: each class, its name leading to its page. */
const CLASSES = TERM.map((c, i) => ({
  id: `class-${i + 1}`, icon: 'palette', title: c.title, note: c.level, fact: c.when,
  image: c.closeUp ? sampleImage(c.closeUp, 'A clay pinch pot with thumbprints') : NO_IMAGE, description: c.excerpt, linkLabel: '', link: { type: 'entry', target: c.id }
}));

const CLASS_LIST = offerCollection({
  key: 'classes',
  name: 'Classes',
  singularName: 'Class',
  route: '/classes/',
  kind: 'course',
  description: 'This term’s classes, each with who it is for, when it runs and what a term costs.',
  entries: TERM.map((c) => ({
    entryId: c.id,
    title: c.title,
    slug: c.slug,
    draft: false,
    excerpt: c.excerpt,
    ...(c.picture ? { featuredImage: sampleRef(c.picture) } : {}),
    values: { level: c.level, when: c.when, place: c.place, duration: '10 weeks', fee: c.fee, tutor: '', ...(c.closeUp ? { closeUp: sampleRef(c.closeUp) } : {}), next: pageLink('book'), nextLabel: 'Book a place' },
    body: c.body
  }))
});

export const SATURDAY_KIT: SiteKit = siteKit(
  {
    id: 'saturday-school',
    name: 'The Saturday School',
    description: 'Art and garden classes for children and adults: the classes by age, Saturday’s timetable, the term’s fees, what to expect on a first visit and a booking form.',
    siteTypes: ['community', 'business'],
    tags: ['classes', 'art school', 'children', 'workshops', 'community', 'education', 'booking', 'timetable'],
    sampleSiteName: 'The Saturday School',
    siteDescription: 'Art and garden classes for children and adults in St Anne’s Hall.',
    variation: 'orchard',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Clay, painting and garden classes on Saturday mornings, and watercolour for adults.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Saturday mornings,',
          turn: 'muddy hands.',
          lead: 'Clay, painting and gardening for children from five, and a quiet watercolour evening for adults, in St Anne’s Hall and its garden.',
          primaryLabel: 'Book a place',
          primaryLink: pageLink('book'),
          secondaryLabel: 'Find a class',
          secondaryLink: pageLink('classes'),
          image: sampleImage('saturday-horizon'),
          detail: sampleImage('saturday-pinch'),
          // Shown only when the pictures are taken away: who the classes are for, as the class list says.
          detailFact: 'Ages 5 to adult',
          pictureFormat: 'horizon'
        }),
        // The first choice straight under the opening, as Foldwell's: no heading or introduction of its own, so the first row
        // is in the first screen (app review A1-13). The rows are the page's second level, under the opening's title.
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', items: CLASSES, visual: 'pictures' }), 'classes', TIMETABLE_ROW, { empty: EMPTY }),
        // An offer that holds with any classes listed, or none: ask, and we suggest one (app review A1-10). The free first
        // session is said once, on the page that books it.
        b.place('cta.banner', { eyebrow: '', heading: 'Not sure which class?', turn: 'Ask us, then try one.', lead: 'Tell us who it’s for and the Saturdays you can make, and we’ll suggest a class to try before you book the term.', primaryLabel: 'Ask about a place', primaryLink: pageLink('book'), secondaryLabel: '', secondaryLink: NONE })
      ]),
      kitPage({ key: 'classes', title: 'Classes', route: '/classes/', description: 'Clay, painting, garden club and evening watercolour, with days, times and fees.' }, (b) => [
        intro(b, { heading: 'Classes,', turn: 'for children and adults.', lead: 'Small groups, with a teacher and a helper in every class. Each class’s day, time and fee are on its page.', actionLabel: 'Book a place', actionLink: pageLink('book') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: CLASSES, visual: 'pictures' }), 'classes', TIMETABLE_ROW, { empty: EMPTY }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A garden behind the hall',
          // The garden's picture and a way to Garden club; what the club does is on its own page.
          body: [para('Raised beds, a shed of child-sized tools and a water butt, behind St Anne’s Hall.')],
          marker: 'none',
          points: [],
          image: sampleImage('saturday-garden'),
          caption: '',
          actionLabel: '',
          actionLink: NONE,
          linkLabel: 'Garden club',
          link: { type: 'entry', target: 'en_garden' }
        }, { variant: { tone: 'muted' }, overrides: { container: { base: { 'var:pictureShare': 6 } } } })
      ]),
      // The fee policy: what every fee covers, two classes on one morning, and free places. Each class's own fee is on its
      // page alone, beside its day and time, so a changed fee is one edit (app review A1-03).
      kitPage({ key: 'fees', title: 'Fees', route: '/fees/', description: 'What a term’s fee covers, two classes on one morning, and free places.' }, (b) => [
        intro(b, { heading: 'Fees.', turn: 'Paid by the term.', lead: 'Each class’s fee is on its page, beside its day and time. If the cost would keep your child away, ask us about a free place.' }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 'f1', icon: 'palette', image: NO_IMAGE, title: 'Every fee covers', note: '', fact: '', description: 'All the materials, firing in our kiln, and aprons and wellies to borrow.', linkLabel: 'See the classes', link: pageLink('classes') },
            { id: 'f2', icon: 'calendar', image: NO_IMAGE, title: 'Two classes on one morning', note: 'For children', fact: '$30 off', description: 'Two classes one after the other on the same Saturday, with a supervised break between them, and the second costs $30 less than its fee.', linkLabel: 'Ask for both', link: pageLink('book') },
            { id: 'f3', icon: 'heart', image: NO_IMAGE, title: 'Free places', note: '', fact: '', description: 'Two in every class each term, no questions asked. Mention it when you book.', linkLabel: '', link: NONE }
          ],
          visual: 'pictures'
        }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before the first Saturday',
          lead: '',
          items: faqs(
            ['Do parents stay?', 'For children under seven, one grown-up stays in the hall. Older children can be dropped off.'],
            ['What should they wear?', 'Clothes that can get muddy. We have aprons, and wellies for garden club.']
          )
        }, muted)
      ]),
      kitPage({ key: 'book', title: 'Book a place', route: '/book/', inMenu: false, description: 'Ask for a place in a class, or a first session to try.' }, (b) => [
        intro(b, { heading: 'Book a place.', turn: 'The first session is free.', lead: 'Book it, or the whole term. Nothing is paid until after the first session, and we confirm every place by email.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'The class',
          lead: '',
          directHeading: 'Or write to us',
          direct: direct(EMAIL),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            // A class is named in words, as the class list names it: a fixed list here would go on offering a class the
            // list has renamed or withdrawn.
            field('Which class?', 'class', 'text', { required: true, hint: 'As the class list names it. For a two-class morning, name both.' }),
            field('What would you like?', 'booking', 'choice', { required: true, options: choices('A free first session', 'The whole term') }),
            field('Child’s first name and age', 'child', 'text', { hint: 'Leave blank for an adult class.' }),
            field('Anything we should know?', 'message', 'textarea', { hint: 'Allergies, or anything that would help your child settle in.' })
          ],
          submitLabel: 'Ask for a place',
          successMessage: 'Thank you. We’ll confirm the place by email within two days.',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use these details to arrange the place and keep your child safe in class. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        }),
        b.place('contact.visit', {
          eyebrow: '',
          heading: 'Where we are',
          lead: '',
          address: 'St Anne’s Hall\nOrchard Road',
          directionsLabel: '',
          directionsLink: NONE,
          access: 'Step-free into the hall and the garden. A changing table in the cloakroom.',
          hoursHeading: '',
          hours: [],
          notice: '',
          actionLabel: '',
          actionLink: NONE
        }, muted)
      ]),
      ...visitorPages({ search: 'Find a class, a time or an answer about fees.', purpose: 'When you book we use your details to hold the place and to contact you about your child during the term.', email: EMAIL })
    ],
    collections: [CLASS_LIST]
  },
  {
    header: header('Art and garden classes at St Anne’s Hall, Orchard Road.', 'Book a place', 'book'),
    footer: footer({ tagline: 'Muddy hands welcome.', contact: [{ label: 'St Anne’s Hall, Orchard Road', link: { type: 'page', target: '@page:book' } }, { label: EMAIL, link: { type: 'email', target: EMAIL } }] })
  }
);
