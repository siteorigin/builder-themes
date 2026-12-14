/**
 * The Saturday School, art and garden classes for children and adults, in Orchard. The art room's long table opens the
 * site with a thumb pressing a pinch pot on its edge; the classes are a directory with their ages on the edge, then Saturday's
 * timetable and the term's fees. A parent's first job is to find a class for their child's age; the second is to book.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { bullets, choices, faqs, field, footer, header, intro, muted, pageLink, para, sampleImage, visitorPages, direct } from './shared';
import { connectList, COURSE_ROW, offerCollection } from './offers';

const EMAIL = 'hello@saturdayschool.example';
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };

/**
 * This term's classes, kept once in the Classes collection: the directory on Home and on Classes lists them, and each
 * has its own page with who it is for, when and where it runs, what a term costs and the way to book. The times are
 * the class timetable's, the fees the Fees page's. No teacher is named: the field stays empty.
 */
const TERM = [
  { id: 'en_clay', slug: 'clay', title: 'Clay', level: 'Ages 5 to 11', when: 'Saturdays, 9.30 am', place: 'The art room', fee: '$120 a term', closeUp: 'saturday-thumbprint', picture: 'saturday-pinch',
    excerpt: 'Pinch pots, coil pots and tiles, fired in our kiln and taken home at the end of term.',
    body: ['Aprons, tools and clay are provided.'] },
  { id: 'en_painting', slug: 'painting-and-drawing', title: 'Painting and drawing', level: 'Ages 7 to 14', when: 'Saturdays, 11 am', place: 'The art room', fee: '$120 a term', closeUp: '', picture: '',
    excerpt: 'Looking closely and drawing what is there, then colour, in pencil, ink and watercolour.',
    body: ['Children aged 7 to 11 can stay on after clay or garden club for the two-class morning, at $210 a term.'] },
  { id: 'en_garden', slug: 'garden-club', title: 'Garden club', level: 'Ages 5 to 11', when: 'Saturdays, 9.30 am', place: 'The garden behind the hall', fee: '$120 a term', closeUp: '', picture: 'saturday-garden',
    excerpt: 'Sowing, planting and picking in the raised beds behind the hall, whatever the weather.',
    body: ['Garden club has six raised beds, a shed of child-sized tools and a water butt. What the children grow, they take home.', 'Bring clothes that can get muddy; we have wellies.'] },
  { id: 'en_watercolour', slug: 'evening-watercolour', title: 'Evening watercolour', level: 'Adults', when: 'Thursdays, 7 to 9 pm', place: 'The art room', fee: '$150 a term', closeUp: '', picture: 'saturday-painting',
    excerpt: 'A quiet two hours on a Thursday, for beginners and for those coming back to it.',
    body: ['With tea at the break. Paper and paints are provided.'] }
];

/** The rows a disconnected directory shows: each class, its name leading to its page. */
const CLASSES = TERM.map((c, i) => ({
  id: `class-${i + 1}`, icon: 'palette', title: c.title, note: c.level, fact: '',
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
    siteDescription: '{siteName} runs art and garden classes for children and adults in St Anne’s Hall.',
    variation: 'orchard',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: clay, painting and garden classes on Saturday mornings.' }, (b) => [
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
        connectList(b, b.place('features.grid', { eyebrow: '', heading: 'Classes this term', lead: 'Small groups, a teacher and a helper in every class.', items: CLASSES, visual: 'pictures' }), 'classes', COURSE_ROW),
        b.place('content.schedule', {
          eyebrow: '',
          heading: 'Class times',
          lead: 'Saturday mornings, and one evening for adults. Doors open ten minutes before each class.',
          items: [
            { id: 'd1', day: 'Saturday', time: '9.30 am', title: 'Clay', details: 'Ages 5 to 11', place: 'The art room' },
            { id: 'd2', day: 'Saturday', time: '9.30 am', title: 'Garden club', details: 'Ages 5 to 11', place: 'The garden' },
            { id: 'd3', day: 'Saturday', time: '11 am', title: 'Painting and drawing', details: 'Ages 7 to 14', place: 'The art room' },
            { id: 'd4', day: 'Thursday', time: '7 pm', title: 'Evening watercolour', details: 'Adults', place: 'The art room' }
          ],
          actionLabel: 'Book a place',
          actionLink: pageLink('book')
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Not sure which class?', turn: 'Come and try one.', lead: 'The first session of any class is free, so your child can see whether they like it before you book the term.', primaryLabel: 'Book a free session', primaryLink: pageLink('book'), secondaryLabel: '', secondaryLink: NONE })
      ]),
      kitPage({ key: 'classes', title: 'Classes', route: '/classes/', description: 'Clay, painting, garden club and evening watercolour at {siteName}.' }, (b) => [
        intro(b, { heading: 'Classes,', turn: 'from age 5 to adult.', lead: 'Each class runs for ten weeks of the term. Aprons, tools and materials are provided.' }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: CLASSES, visual: 'pictures' }), 'classes', COURSE_ROW),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A garden behind the hall',
          body: [para('Garden club has six raised beds, a shed of child-sized tools and a water butt. What the children grow, they take home.')],
          marker: 'none',
          points: [],
          image: sampleImage('saturday-garden'),
          caption: '',
          actionLabel: '',
          actionLink: NONE,
          linkLabel: '',
          link: NONE
        }, { variant: { tone: 'muted' }, overrides: { container: { base: { 'var:pictureShare': 6 } } } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Thursday evenings, for grown-ups',
          body: [para('Two hours of watercolour with tea, for beginners and for those picking up a brush again.')],
          marker: 'none',
          points: [],
          image: sampleImage('saturday-painting'),
          caption: '',
          actionLabel: '',
          actionLink: NONE,
          linkLabel: 'Book a place',
          link: pageLink('book')
        }, { variant: { layout: 'media-end' }, overrides: { container: { base: { 'var:pictureShare': 6 } } } })
      ]),
      kitPage({ key: 'fees', title: 'Fees', route: '/fees/', description: 'What a term at {siteName} costs.' }, (b) => [
        intro(b, { heading: 'Fees.', turn: 'Paid by the term.', lead: 'If the cost would keep your child away, ask us about a free place.' }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'A term of ten weeks',
          lead: '',
          plans: [
            { id: 'f1', name: 'One class', pricePrefix: '', price: '$120', period: 'a term', priceNote: '', description: 'Ten Saturday sessions of one class.', badge: '', features: bullets('All materials', 'Firing in our kiln', 'A free first session'), actionLabel: 'Book a place', actionLink: pageLink('book') },
            { id: 'f2', name: 'Two classes', pricePrefix: '', price: '$210', period: 'a term', priceNote: '', description: 'Stay for the morning: clay or garden club at 9.30, then painting at 11, for ages 7 to 11.', badge: '', features: bullets('All materials', 'Supervised break between classes', 'A free first session'), actionLabel: 'Book a place', actionLink: pageLink('book') },
            { id: 'f3', name: 'Evening watercolour', pricePrefix: '', price: '$150', period: 'a term', priceNote: '', description: 'Ten Thursday evenings, for adults.', badge: '', features: bullets('Paper and paints', 'Tea', 'A free first evening'), actionLabel: 'Book a place', actionLink: pageLink('book') }
          ]
        }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before the first Saturday',
          lead: '',
          items: faqs(
            ['Do parents stay?', 'For children under seven, one grown-up stays in the hall. Older children can be dropped off.'],
            ['What should they wear?', 'Clothes that can get muddy. We have aprons, and wellies for garden club.'],
            ['Is there a free place?', 'Yes: two in every class each term, no questions asked. Mention it when you book.']
          )
        }, muted)
      ]),
      kitPage({ key: 'book', title: 'Book a place', route: '/book/', description: 'Book a place in a class at {siteName}.' }, (b) => [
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
            field('Class', 'class', 'select', { required: true, hint: 'The two-class mornings are for ages 7 to 11.', options: choices(...CLASSES.map((c) => c.title), 'Clay, then painting (two classes)', 'Garden club, then painting (two classes)') }),
            field('What would you like?', 'booking', 'choice', { required: true, options: choices('A free first session', 'The whole term') }),
            field('Child’s first name and age', 'child', 'text', { hint: 'Leave blank for evening watercolour.' }),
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
          hoursHeading: 'Classes',
          hours: [
            { id: 'h1', day: 'Saturday', time: '9.30 am to 12.30 pm', note: '' },
            { id: 'h2', day: 'Thursday', time: '7 to 9 pm', note: 'Adults' }
          ],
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
    header: header('Art and garden classes, St Anne’s Hall. Saturdays from 9.30.', 'Book a place', 'book'),
    footer: footer({ tagline: 'Muddy hands welcome.', contact: [{ label: 'St Anne’s Hall, Orchard Road', link: { type: 'page', target: '@page:book' } }, { label: EMAIL, link: { type: 'email', target: EMAIL } }] })
  }
);
