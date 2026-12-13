/**
 * Pavilion's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are written for kinds of site other than any one kit (a charity, a preschool, a tutor, a
 * conference, a community group, a club), in plain sentence-case words with the practical detail up front, and with no
 * invented proof: no counts, ratings, awards, places left or names of real providers.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const PAVILION_EXAMPLES: AiExample[] = [
  {
    id: 'routes-audience-charity',
    componentId: 'routes.audience',
    keywords: ['routes', 'audiences', 'visitors', 'who', 'volunteer', 'donate', 'charity', 'community', 'home', 'homepage', 'get', 'involved', 'site', 'website'],
    description: 'Two to four routes, one for each kind of visitor, each with a label, a title, one sentence and a link: the first screen of an organisation with several audiences',
    props: {
      eyebrow: 'Take part',
      heading: 'Find your way in',
      lead: 'Choose the one that sounds most like you.',
      items: [
        { audience: 'For families', title: 'Join a programme', description: 'Weekly sessions for children and the adults who look after them.', linkLabel: 'See programmes', link: '/programmes/' },
        { audience: 'Volunteer', title: 'Give some time', description: 'A few hours a month, with a short welcome before you start.', linkLabel: 'Ask about volunteering', link: '/get-involved/' },
        { audience: 'Give', title: 'Support the work', description: 'One gift or a monthly one, through our giving page.', linkLabel: 'Ways to give', link: '/donate/' }
      ]
    }
  },
  {
    id: 'routes-audience-tutor-rows',
    componentId: 'routes.audience',
    keywords: ['routes', 'levels', 'subjects', 'tutor', 'tutoring', 'coach', 'lessons', 'learners', 'parents', 'rows', 'choose'],
    description: 'Next steps as stacked ruled rows, each a labelled link with a sentence: for a tutor or coach routing parents and learners by level',
    variants: { layout: 'rows' },
    props: {
      heading: 'Where would you like to start?',
      items: [
        { audience: 'Primary', title: 'Reading and number confidence', description: 'Short weekly lessons that build the basics at your child’s pace.', linkLabel: 'Primary lessons', link: '/primary/' },
        { audience: 'Secondary', title: 'Exam preparation', description: 'Subject lessons that follow the course your child is taking.', linkLabel: 'Secondary lessons', link: '/secondary/' },
        { audience: 'Adults', title: 'Evening courses', description: 'Small groups for adults returning to study, online or in person.', linkLabel: 'Adult courses', link: '/adults/' }
      ]
    }
  },
  {
    id: 'routes-audience-week',
    componentId: 'routes.audience',
    keywords: ['week', 'weekly', 'timetable', 'regular', 'groups', 'meetings', 'gatherings', 'club', 'community', 'church', 'days', 'times', 'what', 'on'],
    description: 'A week at a glance: the regular gatherings and groups as ruled rows, each led by its day and time, then who it is for, its name, one sentence and whether to just come or ask first: for a community group or club that meets on set days',
    variants: { layout: 'week' },
    props: {
      eyebrow: 'Every week',
      heading: 'What happens each week',
      lead: 'Come to any of these. Each says who it is for and whether to tell us first.',
      items: [
        { day: 'Saturdays', schedule: '10:00 am to 12:00 pm', audience: 'For everyone', title: 'Repair café', description: 'Bring something broken and fix it with a volunteer.', joining: 'Just come along', link: '/repair-cafe/' },
        { day: 'Tuesdays', schedule: '7:00 to 8:30 pm', audience: 'For adults', title: 'Walking group', description: 'An easy hour round the park, then a drink if you like.', joining: 'Meet at the gate', link: '/walking-group/' },
        { day: 'Thursdays', schedule: '1:00 to 3:00 pm', audience: 'For older neighbours', title: 'Afternoon tea', description: 'Tea, cake and company at long tables.', joining: 'Ask first, so we can plan', link: '/afternoon-tea/' }
      ]
    }
  },
  {
    id: 'info-panel-visit',
    componentId: 'info.panel',
    keywords: ['visit', 'plan', 'practical', 'information', 'where', 'when', 'opening', 'hours', 'access', 'parking', 'directions', 'community', 'church', 'hall', 'newcomers'],
    description: 'A ruled panel of label and value rows (where, when, getting there, access, cost) beside its heading, with one button: the practical information a newcomer needs before coming. A value may hold several lines; a row with no value is left out',
    props: {
      eyebrow: 'New here?',
      heading: 'Plan your visit',
      lead: 'Everything you need to know before you come.',
      items: [
        { label: 'Where', value: 'Mill Lane Community Hall\nMill Lane, Riverside' },
        { label: 'When', value: 'Sundays at 10:30\nTea and coffee from 10:00' },
        { label: 'Getting here', value: 'Buses 4 and 12 stop outside. Free parking behind the hall.' },
        { label: 'Access', value: 'Step-free entrance, accessible toilets and a quiet room.' },
        { label: 'Cost', value: 'Free. Everyone is welcome.' }
      ],
      actionLabel: 'Tell us you are coming',
      actionLink: '/contact/'
    }
  },
  {
    id: 'info-panel-registration',
    componentId: 'info.panel',
    keywords: ['registration', 'register', 'conference', 'venue', 'dates', 'facts', 'event', 'forum', 'fees', 'deadline'],
    description: 'The key facts of an event in a ruled panel stacked under its heading: venue, dates, how to register and access',
    variants: { layout: 'stacked' },
    props: {
      heading: 'Venue and registration',
      lead: '',
      items: [
        { label: 'Venue', value: 'Riverside Conference Centre\n4 Wharf Street' },
        { label: 'Dates', value: 'Thursday 8 to Friday 9 October' },
        { label: 'Registration', value: 'Open until 18 September. Registration is through our events provider.' },
        { label: 'Access', value: 'Step-free routes throughout, a quiet room and a prayer room.' }
      ],
      actionLabel: 'Register',
      actionLink: '/register/'
    }
  },
  {
    id: 'hero-split-preschool',
    componentId: 'hero.split',
    keywords: ['hero', 'preschool', 'nursery', 'daycare', 'childcare', 'school', 'parents', 'visit', 'home', 'welcome', 'picture', 'image'],
    description: 'Home opening for a preschool or nursery, under a wide illustration: one main action, two or three facts, and a date only when there is a real next one',
    variants: { layout: 'wide' },
    props: {
      eyebrow: 'Little Oaks Early Learning',
      heading: 'A calm, warm place to begin',
      lead: 'Play-based care for young children.',
      primaryLabel: 'Arrange a visit',
      primaryLink: '/contact/',
      secondaryLabel: 'A typical day',
      secondaryLink: '/a-typical-day/',
      dateDay: '',
      facts: [{ label: 'Ages', value: 'Two to five years' }, { label: 'Visits', value: 'By arrangement' }],
      image: NO_IMAGE
    }
  },
  {
    id: 'hero-bands-charity',
    componentId: 'hero.bands',
    keywords: ['hero', 'charity', 'nonprofit', 'activities', 'weekly', 'home', 'homepage', 'landing'],
    description: 'Home opening for a charity or community group: two to five activities as wide bands, each a link with a picture, and its day and time when known',
    props: {
      eyebrow: 'Open Hands Initiative',
      heading: 'Practical help for neighbours, close to home',
      primaryLabel: 'Get involved',
      primaryLink: '/get-involved/',
      bands: [
        { title: 'Food pantry', day: 'Tuesday to Saturday', time: '10:00 to 16:00', image: NO_IMAGE, link: '/pantry/' },
        { title: 'Homework club', day: 'Tuesday and Thursday', time: 'Afternoons', image: NO_IMAGE, link: '/homework/' },
        { title: 'Repair café', day: 'Saturday', time: '10:00 to 12:00', image: NO_IMAGE, link: '/repair-cafe/' }
      ]
    }
  },
  {
    id: 'cta-banner-volunteer',
    componentId: 'cta.banner',
    keywords: ['cta', 'action', 'call', 'banner', 'closing', 'volunteer', 'help', 'join', 'get', 'involved', 'register', 'enquire'],
    description: 'A calm closing call to action with one primary action, as the light band that ends a page above the footer: asks for one clear next step and says what happens after it',
    variants: { layout: 'band' },
    props: {
      eyebrow: '',
      heading: 'Ready to lend a hand?',
      lead: 'Tell us when you are free and what you enjoy doing. A volunteer coordinator will reply within a week.',
      primaryLabel: 'Ask about volunteering',
      primaryLink: '/contact/'
    }
  },
  {
    id: 'faq-admissions',
    componentId: 'faq.list',
    keywords: ['faq', 'faqs', 'questions', 'answers', 'parents', 'admissions', 'preschool', 'nursery', 'school', 'help', 'club', 'newcomers'],
    description: 'The questions parents or newcomers ask first, with short plain answers',
    props: {
      eyebrow: 'Questions',
      heading: 'Questions parents ask',
      lead: 'Not here? Write to us and a person will reply.',
      items: [
        { question: 'Can we visit before we apply?', answer: 'Yes. A visit takes about half an hour and children are welcome to come too. Contact us to arrange a time.' },
        { question: 'What should my child bring?', answer: 'A named water bottle, a change of clothes and outdoor shoes. We provide everything else.' },
        { question: 'How are fees decided?', answer: 'Fees depend on the sessions you choose. We list them on the fees page and confirm them in writing before a start date.' }
      ]
    }
  },
  {
    id: 'schedule-conference-agenda',
    componentId: 'content.schedule',
    keywords: ['schedule', 'agenda', 'programme', 'program', 'timetable', 'conference', 'forum', 'sessions', 'talks', 'workshops', 'event', 'day', 'times', 'speakers'],
    description: 'An agenda with the days side by side: each item a time with its length, a track label, a title, who leads it and a room; give items a day to list them under day headings, in time order',
    variants: { layout: 'days' },
    props: {
      eyebrow: 'Programme',
      heading: 'Two days of sessions',
      lead: 'All talks are in the main hall unless a room is named.',
      items: [
        { day: 'Thursday', time: '09:00', title: 'Registration and coffee', place: 'Main entrance' },
        { day: 'Thursday', time: '09:45', length: '45 minutes', title: 'Opening session', details: 'A welcome and the plan for the two days.', place: 'Main hall' },
        { day: 'Thursday', time: '11:00', length: '90 minutes', label: 'Workshops', title: 'Small group workshops', details: 'Choose one when you register.', place: 'Rooms 1 to 3' },
        { day: 'Friday', time: '10:00', length: '60 minutes', label: 'Panel', title: 'Working across neighbourhoods', place: 'Main hall' },
        { day: 'Friday', time: '15:30', title: 'Close' }
      ],
      actionLabel: 'Register',
      actionLink: '/register/'
    }
  },
  {
    id: 'steps-admissions',
    componentId: 'content.steps',
    keywords: ['steps', 'process', 'how', 'works', 'apply', 'admissions', 'enrol', 'join', 'volunteer', 'first', 'visit', 'next', 'preschool', 'club'],
    description: 'A numbered process a visitor follows to take part, in a few short steps, with one button at the end',
    props: {
      eyebrow: 'Joining us',
      heading: 'How to join',
      lead: 'Four steps, and you can stop after any of them.',
      steps: [
        { icon: 'mail', title: 'Ask', description: 'Tell us your child’s age and the days you would like.' },
        { icon: 'map-pin', title: 'Visit', description: 'Come and see the rooms and meet the people who will care for your child.' },
        { icon: 'file-text', title: 'Apply', description: 'Complete the registration form. We confirm in writing.' },
        { icon: 'sparkles', title: 'Settle in', description: 'Short first sessions, built up at your child’s pace.' }
      ],
      actionLabel: 'Arrange a visit',
      actionLink: '/contact/'
    }
  },
  {
    id: 'features-grid-programmes',
    componentId: 'features.grid',
    keywords: ['features', 'programmes', 'programs', 'services', 'activities', 'what', 'we', 'do', 'offer', 'grid', 'cards', 'tutor', 'club', 'community'],
    description: 'What an organisation runs, as a ruled panel of columns: an icon, a title and a sentence on who it is for and when',
    props: {
      eyebrow: 'What we run',
      heading: 'Three ways to take part',
      lead: 'Each one is free to try once.',
      items: [
        { icon: 'users', title: 'Saturday club', description: 'For ages 7 to 11. Games, cooking and making, from 10:00 to 12:00.' },
        { icon: 'book-open', title: 'Homework help', description: 'Quiet tables and a volunteer to ask, on Tuesday and Thursday afternoons.' },
        { icon: 'leaf', title: 'Garden afternoons', description: 'Growing food together, once a month, for all ages.', linkLabel: 'See the dates', link: '/events/' }
      ]
    }
  },
  {
    id: 'contact-details-club',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'email', 'address', 'hours', 'location', 'club', 'group', 'find', 'us', 'enquiries', 'reach'],
    description: 'The ways to reach a club or group, with where and when, in a ruled list',
    props: {
      eyebrow: 'Contact',
      heading: 'Talk to a person',
      lead: 'We reply to every message within three working days.',
      items: [
        { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { icon: 'phone', label: 'Phone', value: '020 7946 0123', link: { type: 'tel', target: '+442079460123' } },
        { icon: 'map-pin', label: 'Find us', value: 'Mill Lane Community Hall, Mill Lane' },
        { icon: 'clock', label: 'Office hours', value: 'Tuesday to Friday, 10:00 to 15:00' }
      ]
    }
  },
  {
    id: 'team-speakers',
    componentId: 'team.grid',
    keywords: ['team', 'people', 'staff', 'speakers', 'presenters', 'trustees', 'tutors', 'who', 'about'],
    description: 'The people behind a programme or event: a portrait (a monogram while there is none), a name, a role and one line',
    props: {
      eyebrow: 'Speakers',
      heading: 'Who is speaking',
      lead: 'Each speaker’s session is on the programme.',
      people: [
        { portrait: NO_IMAGE, name: 'Amara Osei', role: 'Opening keynote', bio: 'Works with neighbourhood groups on shared spaces.' },
        { portrait: NO_IMAGE, name: 'Tom Hargreaves', role: 'Workshop leader', bio: 'Teaches facilitation to volunteer teams.' }
      ]
    }
  },
  {
    id: 'blog-posts-events-rows',
    componentId: 'blog.posts',
    keywords: ['events', 'event', 'upcoming', 'what', 'dates', 'date', 'rows', 'list', 'news', 'gatherings', 'programmes', 'sessions'],
    description: "Ruled date rows for upcoming events or sessions (layout text): a date chip, title, category and excerpt, the whole row a link. It fills itself from a collection's published entries: never send items. Choose which with collection, category and count",
    variants: { layout: 'text' },
    props: { eyebrow: 'What is on', heading: 'Coming up', count: 5, showAuthor: false }
  }
];
