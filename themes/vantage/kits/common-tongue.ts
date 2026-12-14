/**
 * Common Tongue, an evening language school, in Copybook: no photographs at all. The opening is words on cream with an
 * ink disc on its edge naming the levels taught; the courses are a directory with each one's level on the edge. The
 * week's timetable sits with the fees. A visitor's first job is to find their level; the second is to enrol or, when
 * unsure, to come to the open evening.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';
import { bullets, choices, faqs, field, footer, header, intro, muted, pageLink, visitorPages, direct } from './shared';
import { connectList, LEVEL_ROW, offerCollection } from './offers';

const EMAIL = 'hello@commontongue.example';
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };

/**
 * This term's courses, kept once in the Courses collection: the directory on Home and on Courses lists them, and each
 * has its own page with its level, evening, room, fee and teacher (as the timetable, fees and teachers pages say) and
 * the way to enrol. The authored rows below are what a disconnected list shows.
 */
const TERM = [
  { id: 'en_frenchstart', slug: 'french-from-the-start', title: 'French from the start', day: 'Tuesdays', room: 'Room 1', level: 'A1', tutor: 'Claire Moreau', excerpt: 'For complete beginners: greetings, numbers, ordering and asking the way.' },
  { id: 'en_frenchon', slug: 'french-carrying-on', title: 'French, carrying on', day: 'Wednesdays', room: 'Room 2', level: 'A2', tutor: 'Claire Moreau', excerpt: 'For those who know the present tense and want to talk about the past.' },
  { id: 'en_spanishstart', slug: 'spanish-from-the-start', title: 'Spanish from the start', day: 'Mondays', room: 'Room 1', level: 'A1', tutor: 'Javier Ortega', excerpt: 'For complete beginners, with a week on the sounds before anything else.' },
  { id: 'en_italiantalk', slug: 'italian-conversation', title: 'Italian conversation', day: 'Thursdays', room: 'Room 2', level: 'B1', tutor: 'Giulia Ferri', excerpt: 'An evening of talk on a set subject, for those who can already hold a conversation.' }
];

const COURSES = TERM.map((c, i) => ({ id: `course-${i + 1}`, icon: 'languages', image: NO_IMAGE, title: c.title, note: `${c.day}, 10 weeks`, fact: c.level, description: c.excerpt, linkLabel: '', link: { type: 'entry', target: c.id } }));

const COURSE_LIST = offerCollection({
  key: 'courses',
  name: 'Courses',
  singularName: 'Course',
  route: '/courses/',
  kind: 'course',
  description: 'This term’s courses, each with its level, evening, fee and teacher.',
  entries: TERM.map((c) => ({
    entryId: c.id,
    title: c.title,
    slug: c.slug,
    draft: false,
    excerpt: c.excerpt,
    values: { level: c.level, when: `${c.day}, 7 to 8.30 pm`, place: `${c.room}, 12 Chapel Street`, duration: '10 weeks', fee: '$180 a term', tutor: c.tutor, next: pageLink('enrol'), nextLabel: 'Enrol' }
  }))
});

/** Every two courses that can be taken together, for the two-course fee. */
const PAIRS = COURSES.flatMap((a, i) => COURSES.slice(i + 1).map((b) => `${a.title} and ${b.title}`));

export const COMMON_TONGUE_KIT: SiteKit = siteKit(
  {
    id: 'common-tongue',
    name: 'Common Tongue',
    description: 'An evening language school with courses by level, the term’s timetable, fees, the teachers and an enrolment form. Made without photographs.',
    siteTypes: ['business', 'community'],
    tags: ['language school', 'courses', 'classes', 'evening classes', 'tutoring', 'education', 'no photos', 'timetable'],
    sampleSiteName: 'Common Tongue',
    siteDescription: '{siteName} teaches French, Spanish and Italian to adults in the evening.',
    variation: 'copybook',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: evening classes in French, Spanish and Italian for adults.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Evening classes for adults',
          heading: 'Ten Tuesday evenings.',
          turn: 'Order dinner in Lyon.',
          lead: 'Small classes in French, Spanish and Italian, from the first word to a real conversation, in a room above the library on Chapel Street.',
          primaryLabel: 'Find your level',
          primaryLink: pageLink('courses'),
          secondaryLabel: 'Timetable and fees',
          secondaryLink: pageLink('fees'),
          image: NO_IMAGE,
          detail: NO_IMAGE,
          detailFact: 'A1 to B1'
        }, { variant: { tone: 'muted' } }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: 'This term’s courses', lead: 'Every class runs from 7 to 8.30 pm on Chapel Street, with twelve places at most, so everyone speaks every evening.', items: COURSES, visual: 'pictures' }), 'courses', LEVEL_ROW),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Not sure of your level?',
          turn: 'Come to the open evening.',
          lead: 'Try ten minutes of each class and talk to the teachers before you choose. The first Monday of every term, at 6 pm, and free.',
          primaryLabel: 'Tell us you’re coming',
          primaryLink: pageLink('enrol'),
          secondaryLabel: '',
          secondaryLink: NONE
        })
      ]),
      kitPage({ key: 'courses', title: 'Courses', route: '/courses/', description: 'French, Spanish and Italian courses at {siteName}, by level.' }, (b) => [
        intro(b, { heading: 'Courses by level,', turn: 'from the first word to B1.', lead: 'The levels follow the common European scale: A1 is the first word, B1 a conversation about your week.' }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: COURSES, visual: 'pictures' }), 'courses', LEVEL_ROW),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How an evening goes',
          lead: '',
          markerStyle: 'number',
          steps: [
            { id: 's1', icon: 'message-circle', title: 'Talk', description: 'Twenty minutes in pairs on what you did this week.', timing: '', linkLabel: '', link: NONE },
            { id: 's2', icon: 'book-open', title: 'Learn', description: 'One new piece of grammar or vocabulary, on the board.', timing: '', linkLabel: '', link: NONE },
            { id: 's3', icon: 'users', title: 'Use it', description: 'A short role play: a shop, a station, a doctor’s.', timing: '', linkLabel: '', link: NONE }
          ],
          actionLabel: '',
          actionLink: NONE
        }, muted)
      ]),
      kitPage({ key: 'fees', title: 'Timetable and fees', route: '/fees/', description: 'When each course at {siteName} runs, and what a term costs.' }, (b) => [
        intro(b, { heading: 'Timetable and fees.', turn: 'Ten evenings, 7 to 8.30 pm.', lead: 'One evening a week for a term, with a break for tea.' }),
        b.place('content.schedule', {
          eyebrow: '',
          heading: 'The week',
          lead: 'Rooms 1 and 2 are upstairs at 12 Chapel Street, above the library.',
          items: [
            { id: 'w1', day: '', time: 'Monday', title: 'Spanish from the start', details: 'A1, Room 1', place: '' },
            { id: 'w2', day: '', time: 'Tuesday', title: 'French from the start', details: 'A1, Room 1', place: '' },
            { id: 'w3', day: '', time: 'Wednesday', title: 'French, carrying on', details: 'A2, Room 2', place: '' },
            { id: 'w4', day: '', time: 'Thursday', title: 'Italian conversation', details: 'B1, Room 2', place: '' }
          ],
          actionLabel: '',
          actionLink: NONE
        }),
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'A term',
          lead: 'Fees cover the ten evenings and the course book. The open evening is free.',
          plans: [
            { id: 'f1', name: 'One course', pricePrefix: '', price: '$180', period: 'a term', priceNote: '', description: 'Ten evenings of one language.', badge: '', features: bullets('The course book', 'Tea at the break', 'A certificate of attendance'), actionLabel: 'Enrol', actionLink: pageLink('enrol') },
            { id: 'f2', name: 'Two courses', pricePrefix: '', price: '$320', period: 'a term', priceNote: '', description: 'Two evenings a week, in one language or two.', badge: '', features: bullets('Both course books', 'Tea at the break', 'A certificate of attendance'), actionLabel: 'Enrol', actionLink: pageLink('enrol') }
          ]
        }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about fees',
          lead: '',
          items: faqs(
            ['Can I pay in instalments?', 'Yes: half when you enrol and half by the fifth evening.'],
            ['What if I miss an evening?', 'Each week’s notes are sent to everyone by email, so you can catch up before the next class.'],
            ['Can I change course?', 'Yes, in the first two weeks, if there is a place in the other class.']
          )
        })
      ]),
      kitPage({ key: 'teachers', title: 'Teachers', route: '/teachers/', description: 'The people who teach at {siteName}.' }, (b) => [
        intro(b, { heading: 'The teachers.', turn: 'Each grew up speaking it.', lead: 'Every teacher grew up speaking the language they teach.' }),
        b.place('team.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          portraitShape: 'round',
          people: [
            { id: 't1', portrait: NO_IMAGE, name: 'Claire Moreau', role: 'French', bio: 'Grew up in Lyon. Teaches both French courses.', link: NONE },
            { id: 't2', portrait: NO_IMAGE, name: 'Javier Ortega', role: 'Spanish', bio: 'Grew up in Valladolid. Teaches Spanish from the start.', link: NONE },
            { id: 't3', portrait: NO_IMAGE, name: 'Giulia Ferri', role: 'Italian', bio: 'Grew up in Bologna. Runs the Thursday conversation evening.', link: NONE }
          ]
        }, { variant: { layout: 'directory' } })
      ]),
      kitPage({ key: 'enrol', title: 'Enrol', route: '/enrol/', description: 'Enrol on a course at {siteName}.' }, (b) => [
        intro(b, { heading: 'Enrol.', turn: 'Nothing is paid until we confirm.', lead: 'Tell us which course you’d like, or that you’re coming to the open evening first.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Your place',
          lead: '',
          directHeading: 'Or write to us',
          direct: direct(EMAIL),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            field('What would you like?', 'course', 'select', { required: true, options: choices('The open evening first: I’m not sure yet', ...COURSES.map((c) => c.title), ...PAIRS) }),
            field('Anything we should know?', 'message', 'textarea', { hint: 'Languages you have learned before, or anything that would help in class.' })
          ],
          submitLabel: 'Send',
          successMessage: 'Thank you. We’ll reply by email within two days, with your place or the open evening’s details.',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to arrange your place. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        })
      ]),
      ...visitorPages({ search: 'Find a course, a level or an answer about fees.', purpose: 'When you enrol we use your name and email address to hold your place and send the term’s details.', email: EMAIL })
    ],
    collections: [COURSE_LIST]
  },
  {
    header: header('Evening classes in French, Spanish and Italian. Chapel Street.', 'Enrol', 'enrol'),
    footer: footer({ tagline: 'Say it on Tuesday.', contact: [{ label: '12 Chapel Street, upstairs', link: { type: 'none', target: '' } }, { label: EMAIL, link: { type: 'email', target: EMAIL } }] })
  }
);

