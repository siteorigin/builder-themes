/**
 * Pavilion's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults; their
 * sample words are plain language for no particular organisation and claim nothing (no number, rating, place left or
 * name), and none uses a picture. The newsletter sign-up is not connected to any service until its author connects it.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { APPLY_STEPS, JOIN_STEPS, NO_LINK, START_STEPS, VOLUNTEER_STEPS, faq } from '../layouts/samples';

const muted = { variant: { tone: 'muted' } };
/** How a page ends above the dark footer: the closing call to action as a light band, edge to edge. */
const band = { variant: { layout: 'band' } };

/** A closing band's buttons: one primary action to Contact, and no second one (a site without the page gets no button). */
const closing = (props: Record<string, unknown> = {}) => ({ eyebrow: '', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '', ...props });

const ROUTES = [
  { audience: 'For families', title: 'Programmes', description: 'What we run each week, who each programme is for and how to join.', linkLabel: 'See programmes', link: pageLink('programmes') },
  { audience: 'For volunteers', title: 'Give your time', description: 'The roles there are, how much time they take and how to start.', linkLabel: 'Volunteer', link: pageLink('get-involved') },
  { audience: 'For everyone', title: 'Come to an event', description: 'Open gatherings, with the date, the place and what to bring.', linkLabel: 'See events', link: pageLink('events') }
];

const VISIT_ROWS = [
  { label: 'Where', value: 'Address\nA line on how to find the door' },
  { label: 'When', value: 'Opening days and hours' },
  { label: 'Getting here', value: 'Nearest bus stop or station, and where to park' },
  { label: 'Access', value: 'Step-free entrance, accessible toilets, quiet spaces' },
  { label: 'Cost', value: 'What it costs, or that it is free' }
];

export const PAVILION_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'hero-with-routes', name: 'Opening with routes', description: 'A type-led opening with two buttons, then routes for each kind of visitor.', category: 'hero', tags: ['hero', 'routes', 'audiences', 'opening', 'home'] }, (b) => [
    b.place('hero.centered', { eyebrow: '', heading: 'Help and company for the people next door', lead: 'Say in a sentence who you are, who you help and where. Then point people to the one thing to do next.', primaryLabel: 'Get involved', primaryLink: pageLink('get-involved'), secondaryLabel: 'About us', secondaryLink: pageLink('about'), note: '' }, { variant: { layout: 'start' } }),
    b.place('routes.audience', { heading: 'Find your way in', items: ROUTES })
  ]),
  pattern({ id: 'hero-with-visit-information', name: 'Opening with practical information', description: 'A split opening with a statement and one action, then where, when and how to get there in a ruled panel.', category: 'hero', tags: ['hero', 'visit', 'practical', 'where and when', 'opening'] }, (b) => [
    b.place('hero.split', { eyebrow: '', note: '', dateDay: '', heading: 'A welcoming place to begin', lead: 'Say who you are for, where you are and what happens on a first visit.', primaryLabel: 'Arrange a visit', primaryLink: pageLink('contact'), secondaryLabel: '' }),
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
        ['Do I need to book?', 'Say whether people can simply turn up.'],
        ['Is there parking or step-free access?', 'Say what there is, and where the nearest alternative is.'],
        ['Can children come?', 'Say whether children are welcome, and what is planned for them.']
      )
    }, muted)
  ]),

  // Programmes, schedules and people.
  pattern({ id: 'programme-intro', name: 'Programme introduction', description: 'What you run and who each part is for in a ruled grid, then when and where in a panel.', category: 'content', tags: ['programme', 'classes', 'activities', 'what we run'] }, (b) => [
    b.place('features.grid', {
      heading: 'What we run',
      lead: '',
      items: [
        { icon: 'users', title: 'A first programme', description: 'Who it is for, what happens in a session and how long it runs.', linkLabel: '', link: NO_LINK },
        { icon: 'book-open', title: 'A second programme', description: 'Who it is for, what happens in a session and how long it runs.', linkLabel: '', link: NO_LINK },
        { icon: 'leaf', title: 'A third programme', description: 'Who it is for, what happens in a session and how long it runs.', linkLabel: '', link: NO_LINK }
      ]
    }),
    b.place('info.panel', {
      heading: 'When and where',
      lead: '',
      items: [
        { label: 'Days', value: 'Which days each programme runs' },
        { label: 'Times', value: 'Start and finish times' },
        { label: 'Where', value: 'The address or the room' },
        { label: 'Cost', value: 'What it costs, or that it is free' }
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
        { day: 'Wednesday', time: '18:30', title: 'Evening group', details: 'A named group that meets every week.', place: 'Meeting room' },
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
      items: [
        { day: 'First day', time: '09:00', title: 'Registration and coffee', details: '', place: 'Main entrance' },
        { day: 'First day', time: '10:00', title: 'Opening session', details: 'A short welcome and the plan for the day.', place: 'Main hall' },
        { day: 'Second day', time: '09:30', title: 'A workshop', details: 'What you will do, and what to bring.', place: 'Room 2' }
      ]
    }),
    b.place('info.panel', {
      heading: 'Venue and registration',
      lead: '',
      items: [
        { label: 'Venue', value: 'Name and address of the venue' },
        { label: 'Dates', value: 'The first and last day' },
        { label: 'Registration', value: 'How to register, and by when' }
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
        ['When can my child start?', 'Say when places are offered and how a start date is agreed.'],
        ['What should my child bring?', 'List the few things to bring, and what is provided.'],
        ['Can we visit first?', 'Yes: say how to arrange it and how long it takes.']
      )
    }, muted)
  ]),
  pattern({ id: 'team-and-story', name: 'Story and people', description: 'A passage about who you are and how you work, then the people.', category: 'social-proof', tags: ['team', 'people', 'about', 'who we are'] }, (b) => [
    b.place('content.text', {
      eyebrow: 'Who we are',
      heading: 'What we do, in plain words',
      body: ['Say in two or three sentences who you are, who you work with and what you do. Name the place, so a new visitor knows whether you are near them.']
    }),
    b.place('team.grid', { heading: 'The people behind it', lead: '' }, muted)
  ]),
  pattern({ id: 'facts-and-callout', name: 'Facts beside a note', description: 'Two columns: the key facts on one side, a callout with a button on the other.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns', 'note'] }, (b) => {
    const facts = b.place('block.facts', {
      heading: 'Key facts',
      items: [
        { label: 'Where', value: 'Address', link: NO_LINK },
        { label: 'When', value: 'Days and hours', link: NO_LINK },
        { label: 'Cost', value: 'What it costs, or that it is free', link: NO_LINK }
      ]
    });
    const callout = b.place('block.callout', { heading: 'Questions first?', text: 'Ask us anything before you come. We reply within a few days.', actionLabel: 'Get in touch', actionLink: pageLink('contact') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  }),

  // Asking people to take part.
  pattern({ id: 'volunteer-invitation', name: 'Volunteer invitation', description: 'How volunteering works in steps, then a closing call on a light band above the footer.', category: 'conversion', tags: ['volunteer', 'get involved', 'help', 'charity', 'community'] }, (b) => [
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
        ['Who is this for?', 'Say who is welcome, and whether anyone needs to book or bring anything first.'],
        ['Where do I go?', 'Give the address and a line on how to find the entrance.'],
        ['How do I ask something else?', 'Say who to contact and how quickly they reply.']
      )
    }),
    b.place('cta.banner', closing({ heading: 'Still have a question?', lead: 'Write to us and a person will reply.' }), band)
  ]),
  pattern({ id: 'closing-call', name: 'Closing call to action', description: 'One calm closing call on a light band, edge to edge, to end a page above the footer.', category: 'conversion', tags: ['cta', 'banner', 'closing', 'get involved'] }, (b) => [
    b.place('cta.banner', closing({ heading: 'Take the next step', lead: 'Ask a question, arrange a visit or tell us how you would like to help.' }), band)
  ]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to get in touch with where and when, then a contact form on a soft ground.', category: 'conversion', tags: ['contact', 'form', 'enquiry', 'find us'] }, (b) => [
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', lead: 'Say what you would like to ask. A person reads every message and replies within a few days.', endpoint: '', accessKey: '' }, muted)
  ]),
  pattern({ id: 'newsletter-signup', name: 'Newsletter sign-up', description: 'A sign-up form in a section of its own, at reading width. Not connected to any service until you connect it.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe', 'mailing list'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', { endpoint: '', accessKey: '', lead: 'Say what people receive, how often, and that they can leave at any time.' });
    return [b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [signup] } })];
  }),

  pattern({ id: 'fees-and-questions', name: 'Fees and questions', description: 'The options side by side with what each costs, then the questions people ask about fees.', category: 'conversion', tags: ['fees', 'pricing', 'membership', 'tickets', 'faq'] }, (b) => [
    // The plans' buttons start as an email to an example address: they go to Contact.
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLink: pageLink('contact') })) }),
    b.place('faq.list', {
      lead: '',
      heading: 'Questions about fees',
      items: faq(
        ['Is there help with the cost?', 'Say whether fees can be reduced or waived, and who to ask. Keep it short and kind.'],
        ['How do I pay?', 'Say how and when payment is taken, and what happens if a date is missed.']
      )
    }, muted)
  ]),

  // Entries of a collection (they show the site's own, once it has some).
  pattern({ id: 'date-rows', name: 'Dates and news', description: "The site's latest entries as ruled date rows with the date first, then a closing call.", category: 'content', tags: ['events', 'news', 'dates', 'list', 'what is on'] }, (b) => [
    b.place('blog.posts', { heading: 'What is on', count: 4 }, { variant: { layout: 'text' } }),
    b.place('cta.banner', closing({ heading: 'Do not miss the next one', lead: 'Ask to hear about new dates as soon as they are set.' }), muted)
  ]),
  pattern({ id: 'programme-cards', name: 'Programme cards', description: "The site's latest entries as cards with a picture, a label, a title and a short detail.", category: 'content', tags: ['programmes', 'cards', 'grid', 'posts', 'stories'] }, (b) => [b.place('blog.posts', { heading: 'Programmes', count: 3 })])
];
