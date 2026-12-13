/**
 * Solway's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * Every page keeps Solway's pace: a short explanation, a person or a service to choose, the practical details, then one
 * appointment action. The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask
 * for them by name. Every button's label says what it does ("Request an appointment" goes to an enquiry), and what
 * the placeholder words describe (a town, a session length) is plainly a sample for the owner to replace.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import { clinicTeam, defaultItems, salonMenu, salonTeam, soloPractitioner, studioClasses, studioTeam } from '../defaults';
import { clinicFacts, enquiryLinks, heroLinks, intro, muted, salonFacts, soloFacts, studioFacts } from './parts';

/** The plans' buttons (they start as an email to an example address) go to Contact. */
const passes = defaultItems('pricing.plans', 'plans', () => ({ actionLabel: 'Ask about this pass', actionLink: pageLink('contact') }));

export const SOLWAY_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers by these names: the Builder asks for them.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, a guide to each service (what it is, who it suits, how long and in what form) and a note on how to choose.', category: 'services', tags: ['services', 'treatments', 'what we offer', 'classes'] }, (b) => [
    intro(b),
    b.place('features.grid', { eyebrow: '' }),
    b.place('content.text', { eyebrow: 'Choosing', heading: 'Not sure which to choose?', body: ['Tell us a little about what you are hoping for and we will suggest where to start. A first conversation costs nothing and commits you to nothing.'] }, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, how the practice works beside a picture, and the people you will meet.', category: 'about', tags: ['about', 'story', 'approach', 'who we are'] }, (b) => [
    intro(b),
    // Its buttons would have nowhere to go from the About page itself, so it carries none.
    b.place('content.media', {
      eyebrow: 'How we work',
      heading: 'Unhurried appointments, in plain words',
      body: ['Say here how the practice works and what matters to the people in it: how long an appointment lasts, who you will see and how decisions are made together.'],
      points: [{ text: 'Time to talk, never rushed' }, { text: 'Plain-spoken explanations' }, { text: 'A plan you have agreed to' }],
      image: sampleImage('therapist-room'),
      actionLabel: '',
      linkLabel: ''
    }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', { people: clinicTeam() }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch with opening hours, and an enquiry form that does not ask for medical details.', category: 'contact', tags: ['contact', 'get in touch', 'enquiry', 'form', 'find us'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the owner connects it: the form says so rather than pretending.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: 'We use your details to reply to your enquiry.', submitLabel: 'Send enquiry' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, the fee for each kind of appointment with its length kept beside it, and the questions people ask about paying.', category: 'pricing', tags: ['pricing', 'prices', 'fees', 'passes', 'memberships'] }, (b) => [
    intro(b),
    b.place('pricing.menu', { eyebrow: '' }),
    b.place('faq.list', {
      eyebrow: '',
      heading: 'Questions about fees and payment',
      startingState: 'first',
      items: [
        { question: 'When do I pay?', answer: ['You can pay at reception at the end of your visit.'] },
        { question: 'Can I have a receipt?', answer: ['Yes. We can print a copy for you or send it by email.'] },
        { question: 'How do I check the fee before I book?', answer: ['Ask the team which visit to choose. We will confirm the length and cost before you decide.'] }
      ]
    }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and the questions people ask before a first visit, each answered in a plain line or two.', category: 'faq', tags: ['faq', 'questions', 'answers', 'before you come'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '', startingState: 'first' }, { variant: { layout: 'column' } })]),

  // Home pages, one for each kind of business: each is a service proposition and its visit card, then who, then how.
  pageLayout({ id: 'home-clinic', name: 'Home: clinic', description: 'For a practice with several practitioners: a hero with where, how long and how, the services, the team, the first visit, questions and an appointment panel.', category: 'home', tags: ['home', 'clinic', 'physiotherapy', 'dental', 'practice', 'team'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Your clinic, in your neighbourhood',
      heading: 'Clear, unhurried care from a team you will get to know',
      lead: 'Appointments are one to one, with the time to explain what we find and agree a plan with you.',
      ...heroLinks,
      facts: clinicFacts,
      image: sampleImage('physio-hero')
    }),
    b.place('features.grid', {}, muted),
    b.place('team.grid', { eyebrow: '', people: clinicTeam() }),
    b.place('content.steps', { actionLabel: 'Full first-visit guide', actionLink: pageLink('first-visit') }, muted),
    b.place('faq.list', { eyebrow: '' }),
    b.place('cta.banner', { ...enquiryLinks }, muted)
  ]),
  pageLayout({ id: 'home-solo', name: 'Home: solo practice', description: 'For one practitioner: the proposition beside a picture of the room, how the work goes, the practitioner in full, the first session and an enquiry panel. Nothing in it needs a team.', category: 'home', tags: ['home', 'therapist', 'counsellor', 'solo', 'independent', 'practitioner'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Individual sessions',
      heading: 'A quiet room, and time to think things through',
      lead: 'One-to-one sessions at your own pace, in person or online. Start with a short introductory conversation.',
      ...heroLinks,
      facts: soloFacts,
      image: sampleImage('therapist-room')
    }, { variant: { frame: 'space' } }),
    b.place('content.media', {
      eyebrow: 'How sessions work',
      heading: 'In the room or on a screen, at your pace',
      body: ['Sessions are one to one and last as long as you have agreed. You can meet in person or online, and change your mind about which suits you.'],
      points: [{ text: 'One person, every session' }, { text: 'Plain words, never rushed' }, { text: 'Online or in person' }],
      image: sampleImage('therapist-online'),
      actionLabel: '',
      linkLabel: ''
    }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', { eyebrow: '', heading: 'Who you will meet', people: soloPractitioner() }, { variant: { layout: 'profile', tone: 'muted' } }),
    b.place('content.steps', { actionLabel: 'More about the first session', actionLink: pageLink('first-visit') }),
    b.place('faq.list', { eyebrow: '' }, muted),
    b.place('cta.banner', { ...enquiryLinks })
  ]),
  pageLayout({ id: 'home-studio', name: 'Home: studio', description: 'For a yoga, Pilates or fitness studio: a hero with the space, a gentle way in for beginners, the classes, the week, the people, passes and an enquiry panel.', category: 'home', tags: ['home', 'studio', 'yoga', 'pilates', 'classes', 'fitness', 'trainer'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Classes for every experience',
      heading: 'Find a class that suits your experience',
      lead: 'Small groups, clear teaching and a friendly welcome, whether it is your first class or your five-hundredth.',
      primaryLabel: 'See the timetable',
      primaryLink: pageLink('timetable'),
      secondaryLabel: 'Ask about classes',
      secondaryLink: pageLink('contact'),
      facts: studioFacts,
      image: sampleImage('studio-hero')
    }, { variant: { frame: 'space' } }),
    b.place('content.media', {
      eyebrow: 'New to this?',
      heading: 'Your first class, without the guesswork',
      body: ['Come as you are. The teacher will say hello before the class begins, show you where everything is and offer a simpler or a stronger version of each movement, so you can find your own level.'],
      points: [{ text: 'No experience needed for beginner classes' }, { text: 'Mats and props are ready for you' }, { text: 'Small groups, so everyone gets attention' }],
      actionLabel: 'Ask about a first class',
      actionStyle: 'primary',
      actionLink: pageLink('contact'),
      linkLabel: '',
      image: sampleImage('studio-mat')
    }, { variant: { layout: 'media-end', tone: 'muted' } }),
    b.place('features.grid', { eyebrow: '', heading: 'Our classes', lead: 'Each class says what it is, who it suits and how long it lasts.', items: studioClasses() }),
    b.place('content.schedule', { filterBy: 'level', allLabel: 'All classes', actionLabel: 'Ask about booking', actionLink: pageLink('contact'), actionStyle: 'primary' }, muted),
    b.place('team.grid', { eyebrow: '', heading: 'Your teachers', people: studioTeam() }),
    b.place('pricing.plans', { eyebrow: '', plans: passes }, muted),
    b.place('cta.banner', { ...enquiryLinks, primaryLabel: 'Ask about classes', eyebrow: 'Come and try one', heading: 'Ask us anything before your first class', lead: 'Tell us what you have done before, if anything, and we will suggest a class to start with.', secondaryLabel: '' })
  ]),
  pageLayout({ id: 'home-salon', name: 'Home: salon', description: 'For a hair or beauty salon: a hero with the salon, the service menu with prices, the stylists, the work in pictures, where and when, and a booking panel.', category: 'home', tags: ['home', 'salon', 'hair', 'beauty', 'stylist', 'barber'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Hair, cut and coloured with care',
      heading: 'A salon where you are listened to first',
      lead: 'Come in for a consultation, a cut or a colour. We talk it through before we begin.',
      primaryLabel: 'Request an appointment',
      primaryLink: pageLink('contact'),
      secondaryLabel: 'Services and prices',
      secondaryLink: pageLink('services'),
      facts: salonFacts,
      image: sampleImage('salon-hero')
    }, { variant: { frame: 'space' } }),
    b.place('pricing.menu', { eyebrow: '', heading: 'Services and prices', lead: 'Prices start from the figure shown; your stylist confirms the total at your consultation.', items: salonMenu(), note: 'The services and prices here are examples to replace with your own.' }, muted),
    b.place('team.grid', { eyebrow: '', heading: 'Your stylists', people: salonTeam() }),
    b.place('media.gallery', {
      eyebrow: 'Our work',
      images: ['salon-work-1', 'salon-work-2', 'salon-work-3', 'salon-work-4', 'salon-work-6', 'salon-work-8'].map((id) => ({ image: sampleImage(id), action: 'image' }))
    }, muted),
    b.place('contact.details', { eyebrow: '', heading: 'Where and when' }),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '', eyebrow: 'Book in', lead: 'Tell us what you would like done and when suits you. We will confirm a time with you.' }, muted)
  ]),

  // Pages a care or appointment site needs.
  pageLayout({ id: 'first-visit', name: 'First visit', description: 'What to expect at a first appointment: the steps with a note on preparation for each, the practical facts below them, the questions people ask and an appointment panel.', category: 'services', tags: ['first visit', 'first appointment', 'what to expect', 'new patients', 'new clients'] }, (b) => [
    intro(b, { lead: 'What happens at a first appointment, how long it takes and what to bring, so there are no surprises on the day.' }),
    b.place('content.steps', { eyebrow: '', heading: 'How your first appointment goes', actionLabel: '', actionLink: { type: 'none', target: '' } }),
    b.place('layout.section', {}, { slots: { content: [b.place('block.facts', {}, { variant: { layout: 'grid', tone: 'muted' } })] }, variant: { spacing: 'compact' } }),
    b.place('faq.list', { eyebrow: '' }),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' }, muted)
  ]),
  pageLayout({ id: 'team', name: 'Team', description: 'An introduction, the people you will meet with their roles and any qualifications they supply, a passage on how they work together and an appointment panel.', category: 'team', tags: ['team', 'practitioners', 'staff', 'instructors', 'stylists', 'who we are'] }, (b) => [
    intro(b),
    b.place('team.grid', { eyebrow: '', people: clinicTeam() }),
    b.place('content.text', { eyebrow: 'How we work', heading: 'One practice, one standard', body: ['Whoever you see, you can expect the same things: time to explain, plain words and a plan you have agreed to. If you would like to see a particular person, say so when you ask for an appointment.'] }, muted),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' })
  ]),
  pageLayout({ id: 'fees', name: 'Fees and practical information', description: 'An introduction, each appointment with its length and fee, what the fee covers and the cancellation arrangements, and an enquiry panel. All of it is for the owner to complete.', category: 'pricing', tags: ['fees', 'prices', 'costs', 'cancellation', 'payment', 'practical information'] }, (b) => [
    intro(b),
    b.place('pricing.menu', { eyebrow: '' }),
    b.place('layout.section', {}, { slots: { content: [b.place('block.callout', { icon: 'info', heading: 'What the fee covers', text: 'Say what is included in each appointment, and anything that is charged separately, so there are no surprises on the day.' })] }, variant: { width: 'reading', spacing: 'compact' } }),
    b.place('content.text', { eyebrow: 'Practical information', heading: 'Cancelling and changing appointments', body: ['Say what notice you ask for, how a late cancellation is charged, and how you take payment. Plain words work best: people read this page when they are deciding whether to ask.'] }, muted),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' })
  ]),
  pageLayout({ id: 'location', name: 'Location and booking', description: 'Where to find the practice: the practical facts beside a map, how to reach it, opening hours, and a way to ask for an appointment. The contact details stay on the page if a booking provider fails.', category: 'contact', tags: ['location', 'directions', 'find us', 'opening hours', 'parking', 'booking'] }, (b) => {
    const facts = b.place('block.facts', { heading: 'Getting here' }, { variant: { layout: 'default' } });
    const map = b.place('block.map', { provider: 'google', address: '1 Example Street, Example Town', title: 'Our location' }, { variant: { tone: 'card' } });
    return [
      intro(b),
      b.place('layout.split', {}, { slots: { primary: [facts], secondary: [map] }, variant: { tone: 'default' } }),
      b.place('contact.details', { eyebrow: '', heading: 'Opening hours and contact' }, muted),
      b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' })
    ];
  }),
  pageLayout({ id: 'timetable', name: 'Timetable', description: 'A weekly timetable with a day filter, passes and common questions about booking. The studio confirms availability.', category: 'services', tags: ['timetable', 'schedule', 'classes', 'week', 'sessions'] }, (b) => [
    intro(b),
    b.place('content.schedule', { eyebrow: '', filterBy: 'day', allLabel: 'Whole week', actionLabel: 'Ask about booking', actionLink: pageLink('contact'), actionStyle: 'primary' }),
    b.place('pricing.plans', { eyebrow: '', plans: passes }, muted),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about classes' }),
    b.place('cta.banner', { ...enquiryLinks, primaryLabel: 'Ask about classes', secondaryLabel: '' }, muted)
  ]),
  pageLayout({ id: 'book', name: 'Request an appointment', description: 'One page for the one next step: the practical facts first, then an enquiry form that asks no medical history, then the real alternatives (call, email). Never a pretend booking.', category: 'contact', tags: ['book', 'booking', 'appointment', 'enquiry', 'request', 'form'] }, (b) => {
    const facts = b.place('block.facts', { heading: 'Before you ask' }, { variant: { layout: 'grid', tone: 'muted' } });
    return [
      intro(b),
      b.place('layout.section', {}, { slots: { content: [facts] }, variant: { spacing: 'compact' } }),
      b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', privacyNotice: 'We use your details to reply to your enquiry.', submitLabel: 'Send request' }),
      b.place('contact.details', { eyebrow: '', heading: 'Prefer to talk?' }, muted)
    ];
  }),
  pageLayout({ id: 'gallery', name: 'The space', description: 'An introduction and a quiet gallery of the rooms and the space, each with a description, then how to visit.', category: 'portfolio', tags: ['gallery', 'space', 'rooms', 'photos', 'the practice'] }, (b) => [
    intro(b),
    b.place('media.gallery', {
      images: [
        { image: sampleImage('therapist-room'), caption: 'A consulting room, with two chairs angled towards each other', action: 'image' },
        { image: sampleImage('dental-reception'), caption: 'The waiting area by the window', action: 'image' },
        { image: sampleImage('studio-space'), caption: 'The studio, with mats and blocks ready', action: 'image' },
        { image: sampleImage('physio-reception'), caption: 'The entrance and reception', action: 'image' },
        { image: sampleImage('trainer-space'), caption: 'The training studio in daylight', action: 'image' },
        { image: sampleImage('salon-interior'), caption: 'The salon, with its chairs and mirrors', action: 'image' }
      ]
    }),
    b.place('cta.banner', { ...enquiryLinks, secondaryLabel: '' }, muted)
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms, cancellation policy or accessibility statement: the title and the text in one reading column, for the owner to complete.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'cookies', 'accessibility statement'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: 'Your policy',
      body: [
        'Write this page in your own words. A good policy says what you collect, why, how long you keep it and who to ask about it.',
        'Say plainly what you do not do, too: if you never share details without permission, say so here.'
      ]
    })
  ])
];
