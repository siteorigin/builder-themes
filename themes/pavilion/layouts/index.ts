/**
 * Pavilion's page layouts: whole pages built from its ruled panels, routes and date rows, offered when a page is added.
 * Each placement gives only what differs from the component's own defaults, `{pageTitle}` is the new page's title, and
 * `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link, and no label with it, when
 * the site has no such page.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 * The rest are the pages an organisation with several kinds of visitor needs. Their words are sample words in plain
 * language, written for no particular organisation; none of them claims a number, a rating, or a place left, and the
 * people in them are fictional.
 * No layout draws on a collection's entries (a feed needs the collection a kit makes), and none uses a picture.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { APPLY_STEPS, JOIN_STEPS, NO_LINK, PEOPLE, SPEAKERS, START_STEPS, VOLUNTEER_STEPS, faq, planWords } from './samples';


/** A page's own title over its introduction. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };
/** How a page ends above the dark footer: the closing call to action as a full-width band in the look's closing color. */
const band = { variant: { layout: 'band' } };

/** The closing band's buttons: its natural page, and a second way to ask (a site without the page gets no button). */
const closing = (props: Record<string, unknown> = {}) => ({ primaryLink: pageLink('contact'), secondaryLabel: '', ...props });

/** The plans' buttons, which start as an email to an example address, go to Contact. */
const plans = () => ({ plans: defaultItems('pricing.plans', 'plans', (_plan, i) => ({ ...planWords(i), actionLink: pageLink('contact') })) });

export const PAVILION_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers by these IDs (shared/builder-requirements.ts).
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, what you offer as a ruled grid, how to start, and a closing call to action.', category: 'services', tags: ['services', 'what we do', 'offer', 'support'] }, (b) => [
    intro(b, { lead: 'What we offer, who each part is for and how to take part.' }),
    b.place('features.grid', {
      heading: 'What we offer',
      lead: '',
      items: [
        { icon: 'users', title: 'Groups and sessions', description: 'Regular sessions for a named group of people, with a day, a time and a place.', linkLabel: '', link: NO_LINK },
        { icon: 'book-open', title: 'One-to-one support', description: 'Time with one person who knows the subject, arranged around what you need.', linkLabel: '', link: NO_LINK },
        { icon: 'calendar', title: 'Events and open days', description: 'Occasional gatherings that anyone can come to, with the date and the details beforehand.', linkLabel: '', link: NO_LINK }
      ]
    }),
    b.place('content.steps', { eyebrow: '', heading: 'How to get started', lead: '', steps: START_STEPS, actionLabel: 'Ask a question', actionLink: pageLink('contact') }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Not sure which fits?', lead: 'Tell us what you are looking for and we will point you to the right place.', primaryLabel: 'Get in touch' }))
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, who you are and what you do in plain words, the people, and a call to take part.', category: 'about', tags: ['about', 'story', 'team', 'who we are', 'mission'] }, (b) => [
    intro(b, { lead: 'Who runs the hall, what happens here and how it started.' }),
    b.place('content.text', {
      eyebrow: 'Who we are',
      heading: 'A hall, a garden and a full calendar',
      body: [
        'We are a neighbourhood group based at the hall on Cedar Lane. We run weekly sessions, a shared lunch and a garden, and anyone who lives or works nearby can take part.',
        'It began with a handful of neighbours and a borrowed kettle. Today volunteers and a part-time coordinator keep the doors open and the calendar full.'
      ]
    }),
    b.place('features.grid', {
      heading: 'How we work',
      lead: '',
      items: [
        { icon: 'handshake', title: 'Open to everyone', description: 'Come as you are. There is nothing to join and nothing to bring on a first visit.', linkLabel: '', link: NO_LINK },
        { icon: 'clock', title: 'Clear about times', description: 'Dates, times and places are always on the page, not behind an enquiry.', linkLabel: '', link: NO_LINK },
        { icon: 'mail', title: 'Easy to reach', description: 'Write or call, and the coordinator replies within two working days.', linkLabel: '', link: NO_LINK }
      ]
    }, muted),
    b.place('team.grid', { heading: 'The people behind it', lead: '', people: PEOPLE }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Come and meet us', lead: 'The easiest way to find out what we are like is to visit.', primaryLabel: 'Get in touch' }), band)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch with where and when, and a contact form that says what happens next.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry', 'find us'] }, (b) => [
    intro(b, { lead: 'The quickest ways to reach us, and where to find us.' }),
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
  pageLayout({ id: 'pricing', name: 'Fees', description: 'An introduction, the options side by side with what each costs, and the questions people ask about fees.', category: 'pricing', tags: ['pricing', 'fees', 'costs', 'plans', 'membership', 'tickets'] }, (b) => [
    intro(b, { lead: 'What each option costs and what it includes.' }),
    b.place('pricing.plans', { eyebrow: '', lead: 'Ask for a fee and we will explain what it covers.', ...plans() }),
    b.place('faq.list', { lead: '', eyebrow: '', heading: 'Questions about fees', items: faq(
      ['Is there help with the cost?', 'Yes. Tell us what you can manage and we will agree a fee that works. You do not need to explain why.'],
      ['How do I pay?', 'By card or bank transfer at the start of each month. If a payment is missed we write to you before doing anything else.'],
      ['Can I change my mind?', 'Yes. Tell us a week ahead and we refund the sessions you have not used.']
    ) }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and the questions people ask, in a list.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    intro(b, { lead: 'Short answers to what people ask first.' }),
    b.place('faq.list', { lead: '', eyebrow: '', heading: 'Common questions', items: faq(
      ['Who is this for?', 'Anyone who lives or works nearby. Most sessions are drop-in, so there is no need to book.'],
      ['Where do I go?', '12 Cedar Lane. The entrance is on the garden side, under the green canopy.'],
      ['How do I ask something else?', 'Write to hello@example.com or call the office. We reply within two working days.']
    ) })
  ]),

  // Home pages.
  pageLayout({ id: 'home-routes', name: 'Home: routes', description: 'A type-led opening with two buttons, routes for each kind of visitor, what you do, the practical information and a closing call.', category: 'home', tags: ['home', 'routes', 'audiences', 'charity', 'community', 'organisation'] }, (b) => [
    b.place('hero.centered', { eyebrow: '', heading: 'Help and company for the people next door', lead: 'Weekly sessions, a shared lunch and a garden on Cedar Lane, open to everyone nearby.', primaryLabel: 'Get involved', primaryLink: pageLink('get-involved'), secondaryLabel: 'About us', secondaryLink: pageLink('about'), note: '' }, { variant: { layout: 'split' } }),
    b.place('routes.audience', {
      heading: 'Find your way in',
      lead: 'Choose the one that sounds most like you.',
      items: [
        { audience: 'For families', title: 'Programmes', description: 'What we run each week, who each programme is for and how to join.', linkLabel: 'See programmes', link: pageLink('programmes') },
        { audience: 'For volunteers', title: 'Give your time', description: 'The roles there are, how much time they take and how to start.', linkLabel: 'Volunteer', link: pageLink('get-involved') },
        { audience: 'For everyone', title: 'Come to an event', description: 'Open gatherings, with the date, the place and what to bring.', linkLabel: 'See events', link: pageLink('events') }
      ]
    }),
    b.place('features.grid', { heading: 'What we do', lead: '' }, muted),
    b.place('info.panel', {
      heading: 'Where and when',
      lead: '',
      items: [
        { label: 'Where', value: '12 Cedar Lane, on the garden side of the hall' },
        { label: 'When', value: 'Monday to Saturday, 9:30 to 17:00' },
        { label: 'Contact', value: 'hello@example.com' }
      ]
    }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Take the next step', lead: 'Ask a question, arrange a visit or tell us how you would like to help.', primaryLabel: 'Get in touch' }), band)
  ]),
  pageLayout({ id: 'home-welcome', name: 'Home: welcome', description: 'A split opening with a statement and one action, the practical information in a ruled panel, how to take part in steps, and the questions people ask.', category: 'home', tags: ['home', 'welcome', 'school', 'nursery', 'club', 'visit'] }, (b) => [
    b.place('hero.split', { eyebrow: '', note: '', dateDay: '', heading: 'A welcoming place to begin', lead: 'Come and look around. Someone will meet you at the door, show you the rooms and answer your questions.', primaryLabel: 'Arrange a visit', primaryLink: pageLink('contact'), secondaryLabel: 'Questions', secondaryLink: pageLink('faq') }),
    b.place('info.panel', {
      heading: 'Plan your visit',
      lead: 'Everything you need to know before you come.',
      items: [
        { label: 'Where', value: '12 Cedar Lane, on the garden side of the hall' },
        { label: 'When', value: 'Monday to Saturday, 9:30 to 17:00' },
        { label: 'Who for', value: 'All ages, with children staying beside their adult' },
        { label: 'Access', value: 'Step-free entrance, two accessible parking bays, bus stop at the gate' }
      ]
    }, muted),
    b.place('content.steps', { eyebrow: '', heading: 'How it works', lead: '', steps: START_STEPS }),
    b.place('faq.list', { lead: '', heading: 'Questions we are asked', items: faq(
      ['Do I need to book?', 'A day’s notice is enough, so that somebody is free to show you round.'],
      ['Can I bring someone with me?', 'Of course. Bring a friend, a relative or a support worker.'],
      ['What if I cannot get there?', 'Call the office. We can meet you at the bus stop or talk by video instead.']
    ) }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Come and see for yourself', lead: 'A short visit answers more than a long page.', primaryLabel: 'Arrange a visit' }), band)
  ]),

  // Pages an organisation with several kinds of visitor needs.
  pageLayout({ id: 'programmes', name: 'Programmes', description: 'An introduction, what you run and who each programme is for, when and where in a ruled panel, how to join, and a call to ask.', category: 'services', tags: ['programmes', 'classes', 'courses', 'activities', 'what we run'] }, (b) => [
    intro(b, { lead: 'What we run, who it is for and how to take part.' }),
    b.place('features.grid', {
      heading: 'What we run',
      lead: '',
      items: [
        { icon: 'users', title: 'Coffee and company', description: 'A relaxed morning for anyone who would like to meet people. Two hours, drop in.', linkLabel: '', link: NO_LINK },
        { icon: 'book-open', title: 'Reading together', description: 'Adults and children choose a book and read side by side. One hour after school.', linkLabel: '', link: NO_LINK },
        { icon: 'leaf', title: 'In the garden', description: 'Sowing, weeding and picking in the raised beds. A morning each week, tools provided.', linkLabel: '', link: NO_LINK },
        { icon: 'compass', title: 'Something new each term', description: 'A short course chosen by the people who come, from bike repair to bread.', linkLabel: '', link: NO_LINK }
      ]
    }, { variant: { layout: 'two-columns' } }),
    b.place('info.panel', {
      heading: 'When and where',
      lead: '',
      items: [
        { label: 'Days', value: 'Tuesdays, Thursdays and Saturdays in term time' },
        { label: 'Times', value: '10:00 to 12:00, and 15:30 to 16:30 for reading' },
        { label: 'Where', value: 'Main hall and garden, 12 Cedar Lane' },
        { label: 'Cost', value: 'Free. Tea and materials are included' }
      ]
    }, muted),
    b.place('content.steps', { eyebrow: '', heading: 'How to join', lead: '', steps: JOIN_STEPS, actionLabel: 'Ask about a place', actionLink: pageLink('contact') }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Want to know more?', lead: 'Ask us about any programme, or come to a session first.', primaryLabel: 'Get in touch' }), band)
  ]),
  pageLayout({ id: 'events', name: 'Events', description: 'An introduction, a regular timetable of days and times with places, the practical information, and a call to ask.', category: 'services', tags: ['events', 'timetable', 'what is on', 'gatherings', 'services', 'calendar'] }, (b) => [
    intro(b, { lead: 'What happens each week, with the time and the place.' }),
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
    b.place('info.panel', {
      heading: 'Before you come',
      lead: '',
      items: [
        { label: 'Where', value: '12 Cedar Lane, on the garden side of the hall' },
        { label: 'Access', value: 'Step-free entrance, accessible toilets and two parking bays' },
        { label: 'Cost', value: 'Free. Tea and materials are included' },
        { label: 'Questions', value: 'hello@example.com' }
      ]
    }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'First time?', lead: 'Tell us you are coming and we will keep an eye out for you.', primaryLabel: 'Say hello' }))
  ]),
  pageLayout({ id: 'get-involved', name: 'Get involved', description: 'An introduction, ways to take part as routes, how volunteering works in steps, the questions people ask, and a call to start.', category: 'other', tags: ['get involved', 'volunteer', 'donate', 'support', 'join', 'charity'] }, (b) => [
    intro(b, { lead: 'There are several ways to help, and each starts with one step.' }),
    b.place('routes.audience', {
      heading: 'Ways to take part',
      lead: '',
      items: [
        { audience: 'Volunteer', title: 'Give some time', description: 'Roles for a few hours a month or a regular slot, with a short welcome first.', linkLabel: 'Ask about volunteering', link: pageLink('contact') },
        { audience: 'Give', title: 'Support our work', description: 'A gift pays for ingredients, seeds and the heating in the hall.', linkLabel: 'Ways to give', link: pageLink('donate') },
        { audience: 'Partner', title: 'Work with us', description: 'For schools, businesses and other groups who want to help.', linkLabel: 'Talk to us', link: pageLink('contact') }
      ]
    }),
    b.place('content.steps', { eyebrow: '', heading: 'How volunteering works', lead: '', steps: VOLUNTEER_STEPS, actionLabel: 'Ask about volunteering', actionLink: pageLink('contact') }, muted),
    b.place('faq.list', { lead: '', heading: 'Questions about volunteering', items: faq(
      ['How much time does it take?', 'From two hours a month to a regular weekly slot. You can change it whenever you need to.'],
      ['Do I need experience?', 'No. Somebody experienced works beside you until you feel at home.'],
      ['Are there checks?', 'Only for roles with children or with adults at risk. We arrange them, and they usually take a few weeks.']
    ) }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Ready to help?', lead: 'Tell us a little about yourself and when you are free.', primaryLabel: 'Get in touch' }), band)
  ]),
  pageLayout({ id: 'donate', name: 'Ways to give', description: 'An introduction, the ways to give as plain rows, where a gift goes in your own words, and the questions about giving.', category: 'other', tags: ['donate', 'give', 'giving', 'support', 'fundraise', 'charity'] }, (b) => [
    intro(b, { lead: 'Every way to give, and what happens to a gift.' }),
    b.place('routes.audience', {
      heading: 'Choose how to give',
      lead: '',
      items: [
        { audience: 'One-off', title: 'Give once', description: 'A single gift through our secure giving page.', linkLabel: '', link: NO_LINK },
        { audience: 'Regular', title: 'Give each month', description: 'A monthly gift you can change or stop at any time.', linkLabel: '', link: NO_LINK },
        { audience: 'In your will', title: 'Leave a gift', description: 'Ask us how, and take advice from your own solicitor.', linkLabel: 'Ask us', link: pageLink('contact') }
      ]
    }, { variant: { layout: 'rows' } }),
    b.place('content.text', {
      eyebrow: 'Where a gift goes',
      heading: 'What your gift pays for',
      body: [
        'Ingredients for the shared lunch, seeds and tools for the garden, and the heating that keeps the hall open through the winter.',
        'The office can tell you about tax relief, and can change or stop a regular gift the same day you ask.'
      ]
    }, muted),
    b.place('faq.list', { lead: '', heading: 'Questions about giving', items: faq(
      ['Where does my gift go?', 'Into the day-to-day costs of the hall, the lunch and the garden.'],
      ['Can I stop a regular gift?', 'Yes, at any time. One email or call is enough.'],
      ['Can I give in another way?', 'Yes. Post a cheque to the hall, or hand a gift in at the office.']
    ) }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Prefer to talk first?', lead: 'We are glad to answer questions before you give.', primaryLabel: 'Get in touch' }), band)
  ]),
  pageLayout({ id: 'plan-your-visit', name: 'Plan your visit', description: 'An introduction, the practical information in a ruled panel (where, when, access, cost), what to expect, and the questions newcomers ask.', category: 'other', tags: ['visit', 'plan your visit', 'new here', 'find us', 'directions', 'access', 'newcomers'] }, (b) => [
    intro(b, { lead: 'Everything you need to know before your first visit.' }),
    b.place('info.panel', {
      heading: 'Where and when',
      lead: '',
      items: [
        { label: 'Where', value: '12 Cedar Lane\nThe door is on the garden side' },
        { label: 'When', value: 'Monday to Saturday, 9:30 to 17:00' },
        { label: 'Getting here', value: 'The bus stops at the gate. Parking is behind the hall' },
        { label: 'Access', value: 'Step-free entrance, accessible toilets and a quiet room' },
        { label: 'Cost', value: 'Free. Tea and materials are included' }
      ],
      actionLabel: 'Tell us you are coming',
      actionLink: pageLink('contact')
    }),
    b.place('features.grid', {
      heading: 'What to expect',
      lead: '',
      items: [
        { icon: 'handshake', title: 'A welcome', description: 'A volunteer in a green apron meets you at the door.', linkLabel: '', link: NO_LINK },
        { icon: 'clock', title: 'How long it takes', description: 'Sessions last about two hours. Arrive late or leave early if you need to.', linkLabel: '', link: NO_LINK },
        { icon: 'coffee', title: 'What is provided', description: 'Tea, coffee and everything you need to join in. Just bring yourself.', linkLabel: '', link: NO_LINK }
      ]
    }, muted),
    b.place('faq.list', { lead: '', heading: 'Questions newcomers ask', items: faq(
      ['Do I need to book?', 'No. Turn up at any open session and we will find you a seat.'],
      ['Is there parking or step-free access?', 'Both. The entrance is level and there are two accessible bays behind the hall.'],
      ['Can children come?', 'Yes, with an adult. There is a low table with books, paper and pencils.']
    ) })
  ]),
  pageLayout({ id: 'admissions', name: 'Admissions', description: 'An introduction, how to apply in steps, the key facts in a ruled panel, the questions parents ask, and a call to arrange a visit.', category: 'services', tags: ['admissions', 'enrol', 'apply', 'join', 'school', 'nursery', 'parents', 'registration'] }, (b) => [
    intro(b, { lead: 'From a first visit to a first day, and how long each part takes.' }),
    b.place('content.steps', { eyebrow: '', heading: 'How to apply', lead: '', steps: APPLY_STEPS, actionLabel: 'Arrange a visit', actionLink: pageLink('contact') }),
    b.place('info.panel', {
      heading: 'The key facts',
      lead: 'Check the details that apply to your child.',
      items: [
        { label: 'Ages', value: 'From 1 to 5 years' },
        { label: 'Sessions', value: 'Mornings, afternoons or full days, Monday to Friday' },
        { label: 'Fees', value: 'Explained at your visit. Meals and nappies are included' },
        { label: 'Start dates', value: 'At the start of any month' }
      ]
    }, muted),
    b.place('faq.list', { lead: '', heading: 'Questions parents ask', items: faq(
      ['When can my child start?', 'As soon as there is a place in the right room. We agree the date together when you visit.'],
      ['What should my child bring?', 'A change of clothes, a coat for the garden and a favourite toy. We provide the rest.'],
      ['Can we visit first?', 'Please do. Visits take about half an hour, on any weekday morning.']
    ) }),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Come and see us', lead: 'A visit takes about half an hour, and children are welcome to come too.', primaryLabel: 'Arrange a visit' }), band)
  ]),
  pageLayout({ id: 'agenda', name: 'Agenda', description: 'An introduction, the agenda by day with time, title and room, the venue and registration facts in a ruled panel, and a call to register.', category: 'services', tags: ['agenda', 'programme', 'schedule', 'conference', 'sessions', 'timetable', 'event'] }, (b) => [
    intro(b, { lead: 'The sessions, in time order, with the room for each.' }),
    b.place('content.schedule', {
      eyebrow: '',
      heading: 'The agenda',
      lead: '',
      filterDays: true,
      items: [
        { day: 'First day', time: '09:00', title: 'Registration and coffee', details: '', place: 'Main entrance' },
        { day: 'First day', time: '10:00', title: 'Opening session', details: 'A short welcome and the plan for the day.', place: 'Main hall' },
        { day: 'First day', time: '11:00', title: 'Keeping the doors open', details: 'How a small team keeps a shared building open all week.', place: 'Main hall' },
        { day: 'Second day', time: '09:30', title: 'Plan a busy week', details: 'Work through a real calendar in groups of four.', place: 'Room 2' },
        { day: 'Second day', time: '12:00', title: 'Closing session', details: '', place: 'Main hall' }
      ]
    }),
    b.place('info.panel', {
      heading: 'Venue and registration',
      lead: '',
      items: [
        { label: 'Venue', value: 'The Quay Hall, 12 Cedar Lane' },
        { label: 'Dates', value: 'Two days, from 9:00 on the first morning' },
        { label: 'Registration', value: 'Online, until a week before the first day' },
        { label: 'Access', value: 'Step-free routes and a quiet room' }
      ],
      actionLabel: 'Register',
      actionLink: pageLink('register')
    }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Plan your days', lead: 'Register to take part in the sessions you choose.', primaryLabel: 'Register', primaryLink: pageLink('register') }), band)
  ]),
  pageLayout({ id: 'speakers', name: 'Speakers', description: 'An introduction, the people who will speak with their roles, a note on the sessions, and a call to see the agenda.', category: 'team', tags: ['speakers', 'people', 'presenters', 'faculty', 'conference', 'tutors'] }, (b) => [
    intro(b, { lead: 'Who is speaking, and what they will talk about.' }),
    b.place('team.grid', { heading: 'The speakers', lead: '', people: SPEAKERS }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How the sessions run',
      body: ['Talks last thirty minutes, with fifteen more for questions from the floor. Sessions in the main hall are recorded and shared with everyone who registered.']
    }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'See when each person speaks', lead: 'The agenda lists every session by day, time and room.', primaryLabel: 'See the agenda', primaryLink: pageLink('agenda') }))
  ]),
  pageLayout({ id: 'team', name: 'Team', description: 'An introduction, the people with their roles, a passage about how they work together, and a call to get in touch.', category: 'team', tags: ['team', 'people', 'staff', 'trustees', 'who we are'] }, (b) => [
    intro(b, { lead: 'The people you will meet, and what each of them does.' }),
    b.place('team.grid', { heading: 'Our people', lead: '', people: PEOPLE }),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How we work together',
      body: ['The coordinator plans the week, volunteers lead the sessions and everybody takes a turn at the front desk. If you are not sure who to ask, ask whoever opens the door.']
    }, muted),
    b.place('cta.banner', closing({ eyebrow: '', heading: 'Say hello', lead: 'Anyone here will be glad to hear from you.', primaryLabel: 'Get in touch' }))
  ]),
  pageLayout({ id: 'news', name: 'News', description: 'An introduction, then the latest news in a list of dated rows.', category: 'blog', tags: ['news', 'updates', 'stories', 'blog', 'posts'] }, (b) => [
    intro(b, { lead: 'What has happened lately, newest first.' }),
    b.place('blog.posts', { heading: '', count: 6 }, { variant: { layout: 'text' } })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies', 'safeguarding'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      body: [
        '### Who we are',
        'This website is run by the hall on Cedar Lane. Write to hello@example.com about anything on this page.',
        '### What we collect',
        'The name, email address and message you send through a form on this site. We use them to reply to you and for nothing else.',
        '### How long we keep it',
        'Messages are deleted a year after we last wrote to each other. Ask us at any time and we will remove yours sooner.'
      ]
    }, { variant: { layout: 'stacked' } })
  ])
];
