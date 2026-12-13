/**
 * Pavilion's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults; their
 * sample words are plain language for no particular organisation and claim nothing (no number, rating, place left or
 * name), and none uses a picture. The newsletter sign-up is not connected to any service until its author connects it.
 */
import { tok } from '@catalogue/dsl';
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { APPLY_STEPS, JOIN_STEPS, NO_LINK, PEOPLE, START_STEPS, VOLUNTEER_STEPS, faq, feeQuestions } from '../layouts/samples';

const muted = { variant: { tone: 'muted' } };
/** How a page ends above the dark footer: the closing call to action as a full-width band in the look's closing color. */
const band = { variant: { layout: 'band' } };

/** A closing band's buttons: one primary action to Contact, and no second one (a site without the page gets no button). */
const closing = (props: Record<string, unknown> = {}) => ({ eyebrow: '', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '', ...props });

const ROUTES = [
  { audience: 'For families', title: 'Programmes', description: 'What we run each week, who each programme is for and how to join.', linkLabel: 'See programmes', link: pageLink('programmes') },
  { audience: 'For volunteers', title: 'Give your time', description: 'The roles there are, how much time they take and how to start.', linkLabel: 'Volunteer', link: pageLink('get-involved') },
  { audience: 'For everyone', title: 'Come to an event', description: 'Open gatherings, with the date, the place and what to bring.', linkLabel: 'See events', link: pageLink('events') }
];

const VISIT_ROWS = [
  { label: 'Where', value: '12 Cedar Lane\nThe door is on the garden side' },
  { label: 'When', value: 'Monday to Saturday, 9:30 to 17:00' },
  { label: 'Getting here', value: 'The bus stops at the gate. Parking is behind the hall' },
  { label: 'Access', value: 'Step-free entrance, accessible toilets and a quiet room' },
  { label: 'Cost', value: 'Free. Tea and materials are included' }
];

export const PAVILION_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'hero-with-routes', name: 'Opening with routes', description: 'A type-led opening with two buttons, then routes for each kind of visitor.', category: 'hero', tags: ['hero', 'routes', 'audiences', 'opening', 'home'] }, (b) => [
    b.place('hero.centered', { eyebrow: '', heading: 'Help and company for the people next door', lead: 'Weekly sessions, a shared lunch and a garden on Cedar Lane, open to everyone nearby.', primaryLabel: 'Get involved', primaryLink: pageLink('get-involved'), secondaryLabel: 'About us', secondaryLink: pageLink('about'), note: '' }, { variant: { layout: 'split' } }),
    b.place('routes.audience', { heading: 'Find your way in', items: ROUTES })
  ]),
  pattern({ id: 'hero-with-visit-information', name: 'Opening with practical information', description: 'A split opening with a statement and one action, then where, when and how to get there in a ruled panel.', category: 'hero', tags: ['hero', 'visit', 'practical', 'where and when', 'opening'] }, (b) => [
    b.place('hero.split', { eyebrow: '', note: '', dateDay: '', heading: 'A welcoming place to begin', lead: 'Come and look around. Someone will meet you at the door, show you the rooms and answer your questions.', primaryLabel: 'Arrange a visit', primaryLink: pageLink('contact'), secondaryLabel: '' }),
    b.place('info.panel', { heading: 'Plan your visit', lead: '', items: VISIT_ROWS.slice(0, 4) }, muted)
  ]),

  // Routes and practical information.
  pattern({ id: 'audience-routes', name: 'Audience routes', description: 'Routes for each kind of visitor in one ruled panel, each with a label, a sentence and an arrow.', category: 'content', tags: ['routes', 'audiences', 'who is it for', 'navigation', 'panel'] }, (b) => [
    b.place('routes.audience', { heading: 'Find your way in', items: ROUTES })
  ]),
  pattern({ id: 'route-rows', name: 'Routes as rows', description: 'Next steps as stacked ruled rows, each a labelled link with a sentence: for a page that ends in a choice.', category: 'content', tags: ['routes', 'next steps', 'rows', 'links'] }, (b) => [
    b.place('routes.audience', { heading: 'What would you like to do?', lead: '', items: ROUTES }, { variant: { layout: 'rows' } })
  ]),
  pattern({ id: 'practical-information', name: 'Practical information', description: 'Where, when, access and cost in one ruled panel beside its heading, with one action.', category: 'content', tags: ['practical', 'visit', 'where', 'when', 'access', 'opening hours'] }, (b) => [
    b.place('info.panel', { heading: 'Plan your visit', lead: 'Everything you need to know before you come.', items: VISIT_ROWS, actionLabel: 'Tell us you are coming', actionLink: pageLink('contact') })
  ]),
  pattern({ id: 'visit-and-questions', name: 'Practical information and questions', description: 'Where and when in a ruled panel, then the questions newcomers ask on a soft ground.', category: 'content', tags: ['visit', 'newcomers', 'faq', 'practical'] }, (b) => [
    b.place('info.panel', { heading: 'Where and when', lead: '', items: VISIT_ROWS.slice(0, 4) }),
    b.place('faq.list', {
      lead: '',
      heading: 'Questions newcomers ask',
      items: faq(
        ['Do I need to book?', 'No. Turn up at any open session and we will find you a seat.'],
        ['Is there parking or step-free access?', 'Both. The entrance is level and there are two accessible bays behind the hall.'],
        ['Can children come?', 'Yes, with an adult. There is a low table with books, paper and pencils.']
      )
    }, muted)
  ]),

  // Programmes, schedules and people.
  pattern({ id: 'programme-intro', name: 'Programme introduction', description: 'What you run and who each part is for in a ruled grid, then when and where in a panel.', category: 'content', tags: ['programme', 'classes', 'activities', 'what we run'] }, (b) => [
    b.place('features.grid', {
      heading: 'What we run',
      lead: '',
      items: [
        { icon: 'users', title: 'Coffee and company', description: 'A relaxed morning for anyone who would like to meet people. Two hours, drop in.', linkLabel: '', link: NO_LINK },
        { icon: 'book-open', title: 'Reading together', description: 'Adults and children choose a book and read side by side. One hour after school.', linkLabel: '', link: NO_LINK },
        { icon: 'leaf', title: 'In the garden', description: 'Sowing, weeding and picking in the raised beds. A morning each week, tools provided.', linkLabel: '', link: NO_LINK }
      ]
    }),
    b.place('info.panel', {
      heading: 'When and where',
      lead: '',
      items: [
        { label: 'Days', value: 'Tuesdays, Thursdays and Saturdays in term time' },
        { label: 'Times', value: '10:00 to 12:00, and 15:30 to 16:30 for reading' },
        { label: 'Where', value: 'Main hall and garden, 12 Cedar Lane' },
        { label: 'Cost', value: 'Free. Tea and materials are included' }
      ]
    }, muted)
  ]),
  pattern({ id: 'weekly-timetable', name: 'Weekly timetable', description: 'A timetable of days, times and places, with the practical information beside it.', category: 'content', tags: ['timetable', 'schedule', 'weekly', 'sessions', 'times'] }, (b) => [
    b.place('content.schedule', {
      eyebrow: '',
      heading: 'Each week',
      lead: 'Everyone is welcome at the open sessions.',
      items: [
        { day: 'Monday', time: '10:00', title: 'Open morning', details: 'Drop in; no need to book.', place: 'Main hall' },
        { day: 'Wednesday', time: '18:30', title: 'Evening group', details: 'Conversation and a hot drink after work.', place: 'Meeting room' },
        { day: 'Saturday', time: '11:00', title: 'Family session', details: 'For children with the adults who look after them.', place: 'Main hall' }
      ]
    }),
    b.place('info.panel', { heading: 'Before you come', lead: '', items: VISIT_ROWS.slice(0, 4) }, muted)
  ]),
  pattern({ id: 'event-agenda', name: 'Agenda', description: 'The sessions by day with time, title and room, then a ruled panel with the venue and how to register.', category: 'content', tags: ['agenda', 'conference', 'sessions', 'programme', 'event'] }, (b) => [
    b.place('content.schedule', {
      eyebrow: '',
      heading: 'The agenda',
      lead: '',
      filterDays: true,
      items: [
        { day: 'First day', time: '09:00', title: 'Registration and coffee', details: '', place: 'Main entrance' },
        { day: 'First day', time: '10:00', title: 'Opening session', details: 'A short welcome and the plan for the day.', place: 'Main hall' },
        { day: 'Second day', time: '09:30', title: 'Plan a busy week', details: 'Work through a real calendar in groups of four.', place: 'Room 2' }
      ]
    }),
    b.place('info.panel', {
      heading: 'Venue and registration',
      lead: '',
      items: [
        { label: 'Venue', value: 'The Quay Hall, 12 Cedar Lane' },
        { label: 'Dates', value: 'Two days, from 9:00 on the first morning' },
        { label: 'Registration', value: 'Online, until a week before the first day' }
      ],
      actionLabel: 'Register',
      actionLink: pageLink('register')
    }, muted)
  ]),
  pattern({ id: 'how-it-works', name: 'How it works', description: 'Three numbered steps from first contact to taking part, with one button.', category: 'content', tags: ['steps', 'how it works', 'process', 'join', 'getting started'] }, (b) => [
    b.place('content.steps', { eyebrow: '', heading: 'How it works', lead: '', steps: START_STEPS, actionLabel: 'Get in touch', actionLink: pageLink('contact') })
  ]),
  pattern({ id: 'how-to-apply', name: 'How to apply', description: 'Four numbered steps from the first enquiry to settling in, then the questions parents ask.', category: 'content', tags: ['admissions', 'apply', 'enrol', 'steps', 'school', 'nursery'] }, (b) => [
    b.place('content.steps', { eyebrow: '', heading: 'How to apply', lead: '', steps: APPLY_STEPS, actionLabel: 'Arrange a visit', actionLink: pageLink('contact') }),
    b.place('faq.list', {
      lead: '',
      heading: 'Questions parents ask',
      items: faq(
        ['When can my child start?', 'As soon as there is a place in the right room. We agree the date together when you visit.'],
        ['What should my child bring?', 'A change of clothes, a coat for the garden and a favourite toy. We provide the rest.'],
        ['Can we visit first?', 'Please do. Visits take about half an hour, on any weekday morning.']
      )
    }, muted)
  ]),
  pattern({ id: 'team-and-story', name: 'Story and people', description: 'A passage about who you are and how you work, then the people.', category: 'social-proof', tags: ['team', 'people', 'about', 'who we are'] }, (b) => [
    b.place('content.text', {
      eyebrow: 'Who we are',
      heading: 'A hall, a garden and a full calendar',
      body: ['We are a neighbourhood group based at the hall on Cedar Lane. We run weekly sessions, a shared lunch and a garden, and anyone who lives or works nearby can take part.']
    }),
    b.place('team.grid', { heading: 'The people behind it', lead: '', people: PEOPLE }, muted)
  ]),
  pattern({ id: 'facts-and-callout', name: 'Facts beside a note', description: 'A day in the garden, with practical details and a note for first-time visitors.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns', 'note'] }, (b) => {
    const heading = b.text('garden-heading', 'h2', 'Saturday in the garden', { name: 'Heading', styles: { textStyle: tok('text.h2') } });
    const facts = b.place('block.facts', {
      heading: 'Where to meet',
      items: [
        { label: 'Where', value: 'The raised beds beside Millbrook Community Hall, 12 Cedar Lane', link: NO_LINK },
        { label: 'When', value: 'Saturdays, 10:00–13:00', emphasis: 'accent', link: NO_LINK },
        { label: 'Bring', value: 'Gloves if you have them. We have spares.', link: NO_LINK }
      ]
    });
    const callout = b.place('block.callout', {
      heading: 'First time?', text: 'Tell us what you’d like to try. We can pair you with someone who knows the garden.',
      actionLabel: 'Ask about the garden', actionLink: pageLink('contact')
    });
    return [b.place('layout.split', {}, { variant: { tone: 'muted' }, slots: { intro: [heading], primary: [facts], secondary: [callout] } })];
  }),

  // Asking people to take part.
  pattern({ id: 'visit-invitation', name: 'Invitation to visit', description: 'A centred invitation with a direct route to the contact page.', category: 'conversion', tags: ['cta', 'banner', 'visit', 'contact', 'invitation'] }, (b) => [
    b.place('cta.banner', closing({ heading: 'Would you like to look around?', lead: 'Tell us when you’d like to visit. We’ll arrange for someone to meet you at the door.', primaryLabel: 'Arrange a visit' }), { variant: { layout: 'centered' } })
  ]),
  pattern({ id: 'volunteer-invitation', name: 'Volunteer invitation', description: 'How volunteering works in steps, then a closing call on a full-width band in the look’s closing color, above the footer.', category: 'conversion', tags: ['volunteer', 'get involved', 'help', 'charity', 'community'] }, (b) => [
    b.place('content.steps', { eyebrow: '', heading: 'How volunteering works', lead: '', steps: VOLUNTEER_STEPS }),
    b.place('cta.banner', closing({ heading: 'Ready to help?', lead: 'Tell us a little about yourself and when you are free.', primaryLabel: 'Ask about volunteering' }), band)
  ]),
  pattern({ id: 'join-steps-and-call', name: 'Joining in steps', description: 'How to join a programme in three steps, then a call to ask.', category: 'conversion', tags: ['join', 'programme', 'steps', 'enquire'] }, (b) => [
    b.place('content.steps', { eyebrow: '', heading: 'How to join', lead: '', steps: JOIN_STEPS }),
    b.place('cta.banner', closing({ heading: 'Want to know more?', lead: 'Ask us about any programme, or come to a session first.' }), muted)
  ]),
  pattern({ id: 'questions-and-call', name: 'Questions and a call to action', description: 'The questions people ask, then a closing band for the ones that are left.', category: 'conversion', tags: ['faq', 'questions', 'cta', 'help'] }, (b) => [
    b.place('faq.list', {
      lead: '',
      heading: 'Common questions',
      items: faq(
        ['Who is this for?', 'Anyone who lives or works nearby. Most sessions are drop-in, so there is no need to book.'],
        ['Where do I go?', '12 Cedar Lane. The entrance is on the garden side, under the green canopy.'],
        ['How do I ask something else?', 'Write to hello@example.com or call the office. We reply within two working days.']
      )
    }),
    b.place('cta.banner', closing({ heading: 'Still have a question?', lead: 'Write to us and a person will reply.' }), band)
  ]),
  pattern({ id: 'closing-call', name: 'Closing call to action', description: 'One calm closing call on a full-width band in the look’s closing color, to end a page above the footer.', category: 'conversion', tags: ['cta', 'banner', 'closing', 'get involved'] }, (b) => [
    b.place('cta.banner', closing({ heading: 'Take the next step', lead: 'Ask a question, arrange a visit or tell us how you would like to help.' }), band)
  ]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to get in touch with where and when, then a contact form on a soft ground.', category: 'conversion', tags: ['contact', 'form', 'enquiry', 'find us'] }, (b) => [
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', {
      eyebrow: '',
      lead: 'Ask about a session or tell us when you’d like to visit.',
      privacyNotice: ['We use your name, email and message to respond to your enquiry.'],
      endpoint: '',
      accessKey: ''
    }, muted)
  ]),
  pattern({ id: 'newsletter-signup', name: 'Newsletter sign-up', description: 'A sign-up form in a section of its own, at reading width. Not connected to any service until you connect it.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe', 'mailing list'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', {
      endpoint: '',
      accessKey: '',
      lead: 'Dates, programmes and stories from the hall, once a month.',
      privacyNotice: ['We use your email address to send this newsletter. You can leave the list at any time.']
    });
    return [b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [signup] } })];
  }),

  pattern({ id: 'fees-and-questions', name: 'Fees and questions', description: 'The options side by side with what each includes, then the questions people ask about fees.', category: 'conversion', tags: ['fees', 'pricing', 'membership', 'tickets', 'faq'] }, (b) => [
    // The plans' buttons start as an email to an example address: they go to Contact.
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLink: pageLink('contact') })) }),
    b.place('faq.list', {
      lead: '',
      heading: 'Questions about fees',
      items: feeQuestions()
    }, muted)
  ]),

  // Entries of a collection (they show the site's own, once it has some).
  pattern({ id: 'featured-story', name: 'Story from the hall', description: 'The latest entry on open ground, with its picture beside the words. Pin a story to keep it here.', category: 'content', tags: ['news', 'story', 'post', 'featured'] }, (b) => [
    b.place('blog.featured', { eyebrow: 'From the hall', moreLabel: 'Read the story', showDateChip: false }, { variant: { layout: 'image-right' } })
  ]),
  pattern({ id: 'date-rows', name: 'Dates and news', description: "The site's latest entries as ruled date rows with the date first, then a closing call.", category: 'content', tags: ['events', 'news', 'dates', 'list', 'what is on'] }, (b) => [
    b.place('blog.posts', { heading: 'What is on', count: 4 }, { variant: { layout: 'text' } }),
    b.place('cta.banner', closing({ heading: 'Do not miss the next one', lead: 'Ask to hear about new dates as soon as they are set.' }), muted)
  ]),
  pattern({ id: 'programme-cards', name: 'Programme cards', description: "The site's latest entries as cards with a picture, a label, a title and a short detail.", category: 'content', tags: ['programmes', 'cards', 'grid', 'posts', 'stories'] }, (b) => [b.place('blog.posts', { heading: 'Programmes', count: 3 })])
];
