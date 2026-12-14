/**
 * Common Tongue, an evening language school, in Copybook: no photographs at all. The opening is words on cream with an
 * ink disc on its edge naming the levels taught; the courses are a directory with each one's level on the edge. The
 * week's timetable sits with the fees. A visitor's first job is to find their level; the second is to enrol or, when
 * unsure, to come to the open evening.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';
import { choices, faqs, field, footer, header, intro, muted, pageLink, visitorPages, direct } from './shared';
import { connectList, LEVEL_ROW, offerCollection } from './offers';

const EMAIL = 'hello@commontongue.example';
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
/** What a list of offers says with none published: where to ask instead. */
const EMPTY = 'No courses are listed for this term yet. Write to us from the Enrol page and we’ll send the dates when they are set.';

/**
 * This term's courses, kept once in the Courses collection: the directory on Home and on Courses lists them, and each
 * has its own page with its level, evening, room, fee and teacher and the way to enrol. Nothing else on the site names
 * a course, its evening or its level, so an edit to the entry is the whole edit: the fees are rules, the teachers say
 * which language they teach, and the enrolment form asks for the course in words. The authored rows below are what a
 * disconnected list shows.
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


export const COMMON_TONGUE_KIT: SiteKit = siteKit(
  {
    id: 'common-tongue',
    name: 'Common Tongue',
    description: 'An evening language school with courses by level, the term’s timetable, fees, the teachers and an enrolment form. Made without photographs.',
    siteTypes: ['business', 'community'],
    tags: ['language school', 'courses', 'classes', 'evening classes', 'tutoring', 'education', 'no photos', 'timetable'],
    sampleSiteName: 'Common Tongue',
    siteDescription: 'An evening language school teaching French, Spanish and Italian to adults.',
    variation: 'copybook',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Evening classes in French, Spanish and Italian for adults.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Evening classes for adults',
          heading: 'Ten evenings a term.',
          turn: 'Order dinner in Lyon.',
          lead: 'Small classes in French, Spanish and Italian, from the first word to a real conversation, in a room above the library on Chapel Street.',
          primaryLabel: 'Find your level',
          primaryLink: pageLink('courses'),
          secondaryLabel: 'Fees',
          secondaryLink: pageLink('fees'),
          image: NO_IMAGE,
          detail: NO_IMAGE,
          detailFact: 'A1 to B1'
        }, { variant: { tone: 'muted' } }),
        // The first choice straight under the opening, as Foldwell's: no heading or introduction of its own, so the first row
        // is in the first screen (app review A1-13). The rows are the page's second level, under the opening's title.
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', items: COURSES, visual: 'pictures' }, muted), 'courses', LEVEL_ROW, { empty: EMPTY }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Not sure of your level?',
          turn: 'Come to the open evening.',
          lead: 'Try ten minutes of each class and talk to the teachers before you choose. The first Monday of every term, at 6 pm.',
          primaryLabel: 'Tell us you’re coming',
          primaryLink: pageLink('enrol'),
          secondaryLabel: '',
          secondaryLink: NONE
        })
      ]),
      kitPage({ key: 'courses', title: 'Courses', route: '/courses/', description: 'French, Spanish and Italian courses, by level.' }, (b) => [
        intro(b, { heading: 'Courses by level,', turn: 'from the first word.', lead: 'The levels follow the common European scale: A1 is the first word, B1 a conversation about your week.', actionLabel: 'Enrol', actionLink: pageLink('enrol') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: COURSES, visual: 'pictures' }), 'courses', LEVEL_ROW, { empty: EMPTY }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How an evening goes',
          lead: 'Twelve places at most in every class, so everyone speaks every evening.',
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
      // The fee policy: what a fee covers, what two courses cost together and how to pay. Each course's own fee is on its
      // page alone, beside its evening and room, so a changed fee is one edit (app review A1-03).
      kitPage({ key: 'fees', title: 'Fees', route: '/fees/', description: 'What a term’s fee covers, two courses together, and how to pay.' }, (b) => [
        intro(b, { heading: 'Fees.', turn: 'Paid by the term.', lead: 'Each course’s fee is on its page, beside its evening and room. Here is what a fee covers, what two courses cost together, and how to pay.' }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 'f1', icon: 'book-open', image: NO_IMAGE, title: 'Every fee covers', note: '', fact: '', description: 'Every evening of the term, the course book, tea at the break and a certificate of attendance.', linkLabel: 'See the courses', link: pageLink('courses') },
            { id: 'f2', icon: 'languages', image: NO_IMAGE, title: 'Two courses in a term', note: '', fact: '$40 off', description: 'Take any two courses in the same term, in one language or two, and the second costs $40 less than its fee.', linkLabel: 'Enrol on two', link: pageLink('enrol') },
            { id: 'f3', icon: 'calendar', image: NO_IMAGE, title: 'The open evening', note: '', fact: 'Free', description: 'Come and try the classes before you choose. Nothing to pay and nothing to sign.', linkLabel: 'Tell us you’re coming', link: pageLink('enrol') }
          ],
          visual: 'pictures'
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
      kitPage({ key: 'teachers', title: 'Teachers', route: '/teachers/', description: 'The people who teach here.' }, (b) => [
        intro(b, { heading: 'The teachers.', turn: 'Each grew up speaking it.', lead: 'Every teacher grew up speaking the language they teach.' }),
        b.place('team.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          portraitShape: 'round',
          people: [
            { id: 't1', portrait: NO_IMAGE, name: 'Claire Moreau', role: 'French', bio: 'Grew up in Lyon. Teaches French.', link: NONE },
            { id: 't2', portrait: NO_IMAGE, name: 'Javier Ortega', role: 'Spanish', bio: 'Grew up in Valladolid. Teaches Spanish.', link: NONE },
            { id: 't3', portrait: NO_IMAGE, name: 'Giulia Ferri', role: 'Italian', bio: 'Grew up in Bologna. Teaches Italian.', link: NONE }
          ]
        }, { variant: { layout: 'directory' } })
      ]),
      kitPage({ key: 'enrol', title: 'Enrol', route: '/enrol/', inMenu: false, description: 'Enrol on a course, or on the open evening first.' }, (b) => [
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
            field('What would you like?', 'plan', 'choice', { required: true, options: choices('One course', 'Two courses', 'The open evening first: I’m not sure yet') }),
            // The course is named in words, as the course list names it: a fixed list here would go on offering a course
            // the list has renamed or withdrawn.
            field('Which course?', 'course', 'text', { hint: 'As the course list names it, or both names for two courses. Leave blank for the open evening.' }),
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
    footer: footer({ tagline: 'Say it out loud.', contact: [{ label: '12 Chapel Street, upstairs', link: { type: 'none', target: '' } }, { label: EMAIL, link: { type: 'email', target: EMAIL } }] })
  }
);

