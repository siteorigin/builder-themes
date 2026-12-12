/**
 * What the Open Form Studio kit says once, so Home, Timetable, Pricing, the collections and the footer never disagree:
 * the studio's details, the five classes, the three instructors, the eight weekly sessions and the three passes. Each
 * collection's entries are made from these, and each page section that lists them keeps the same rows as its own
 * manual items, which a section shows only if it is disconnected from the collection (yoga-pilates.ts, `connect`).
 * Everything here is fictional and illustrative: the studio, the people, the address, the numbers and the fees.
 */
export const NO_LINK = { type: 'none', target: '' };

export const ADDRESS_LINES = ['Linton Yard, 8 Orchard Row'];
export const ADDRESS_TEXT = 'Linton Yard, 8 Orchard Row';
export const PHONE_TEXT = '01632 960 482';
export const PHONE_LINK = { type: 'tel', target: '+441632960482' };
export const EMAIL_TEXT = 'hello@example.com';
export const EMAIL_LINK = { type: 'email', target: 'hello@example.com' };

export const HOURS = [
  { day: 'Monday to Friday', time: '7:00 am – 8:00 pm' },
  { day: 'Saturday', time: '8:30 am – 12:30 pm' },
  { day: 'Sunday', time: 'Closed' }
];

// The collections' IDs, which are also the keys `@collection:` and a connected list's query name.
export const CLASSES = 'classes';
export const INSTRUCTORS = 'instructors';
export const SESSIONS = 'sessions';
export const PASSES = 'passes';

// ---------------------------------------------------------------------------------------------------------------------
// Instructors
// ---------------------------------------------------------------------------------------------------------------------

export interface Instructor {
  /** The entry's ID, which a class and a session name the instructor by. */
  id: string;
  name: string;
  role: string;
  teaches: string;
  /** The days this instructor is on the timetable (SESSION_LIST), in words. */
  days: string;
  excerpt: string;
  body: string[];
  picture: string;
}

export const INSTRUCTOR_LIST: Instructor[] = [
  {
    id: 'en_ofinstructorfreya',
    name: 'Freya Marsh',
    role: 'Yoga teacher',
    teaches: 'Foundations yoga',
    days: 'Tuesday and Saturday mornings',
    excerpt: 'Freya says what each shape is for, shows an easier and a harder way in, and leaves time to ask.',
    body: [
      'Freya started in a church hall class and still teaches the way she was taught: slowly, with the instructions said out loud and no expectation that anyone looks like a picture.',
      'Her Foundations yoga class is where most people at the studio begin. She keeps the numbers small enough that she can see everyone, and she will always show a version that asks less of you.',
      'Ask her anything before the class begins. If you have an injury or a condition, tell her at the desk and she will talk it through with you.'
    ],
    picture: 'studio-1'
  },
  {
    id: 'en_ofinstructordaniel',
    name: 'Daniel Okoro',
    role: 'Pilates instructor',
    teaches: 'Pilates foundations, Reformer foundations, Strength Pilates',
    days: 'Monday, Wednesday and Friday',
    excerpt: 'Daniel leads the Pilates classes, on the mat and on the reformers. He teaches the basics in order and builds up only when you are ready.',
    body: [
      'Daniel teaches every Pilates class at the studio, from the first mat session to the reformer and the stronger mat class. He likes a class where people can hear themselves breathe and ask a question without it being a fuss.',
      'On the reformers he sets up each person’s springs and straps before you start, and shows you how the machine moves so it feels familiar rather than clever.',
      'If you are unsure whether to begin on the mat or on a reformer, ask. Either is a good start.'
    ],
    picture: 'studio-2'
  },
  {
    id: 'en_ofinstructormarisol',
    name: 'Marisol Dean',
    role: 'Yoga and mobility teacher',
    teaches: 'Slow flow, and some Foundations yoga',
    days: 'Slow flow on Monday morning and Thursday evening',
    excerpt: 'Marisol’s classes are slow on purpose. She holds each shape for a while, offers a block or a bolster wherever one would help, and leaves time to rest.',
    body: [
      'Marisol’s classes are slow on purpose. She holds shapes for a while, offers a block, a bolster or a chair wherever one would help, and says that resting is part of the class.',
      'She teaches students of every age and enjoys the mix. Slow flow is open to everyone, whatever you have or have not tried before.',
      'If you would like to talk through a class before you come, call or write and we will pass your question on.'
    ],
    picture: 'studio-3'
  }
];

// ---------------------------------------------------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------------------------------------------------

export type Level = 'Beginner' | 'All levels' | 'Some experience';
export type Format = 'Mat' | 'Reformer';

export interface StudioClass {
  id: string;
  title: string;
  slug: string;
  icon: string;
  discipline: 'Yoga' | 'Pilates';
  format: Format;
  level: Level;
  duration: string;
  /** What nobody has to worry about in this class, in one sentence, set large on its page. */
  reassurance: string;
  suits: string;
  excerpt: string;
  room: string;
  bring: string;
  fee: string;
  feeQualifier: string;
  instructors: string[];
  body: string[];
  picture: string;
}

export const CLASS_LIST: StudioClass[] = [
  {
    id: 'en_ofclassfoundationsyoga',
    title: 'Foundations yoga',
    slug: 'foundations-yoga',
    icon: 'leaf',
    discipline: 'Yoga',
    format: 'Mat',
    level: 'Beginner',
    duration: '60 minutes',
    reassurance: 'There is no need to join in with everything.',
    suits: 'People who have never tried yoga, or who would like to go back to the basics.',
    excerpt: 'An introduction to yoga on the mat: a few shapes taught slowly, with breathing, options and time to ask questions.',
    room: 'Main studio',
    bring: 'Comfortable clothes you can stretch in. Mats and props are provided. Bare feet are normal.',
    fee: '£12',
    feeQualifier: 'per class',
    instructors: ['en_ofinstructorfreya', 'en_ofinstructormarisol'],
    body: [
      'Foundations yoga is where we suggest you begin. Each week the class takes a small handful of shapes and teaches them properly: where your feet go, what to feel, how to come out again.',
      '### What happens in a class',
      'We start sitting or lying down and settle for a few minutes. The teacher shows each shape, says what it is for, and offers an easier and a harder way in. Blocks and bolsters are part of the class, not a sign you are doing it wrong. We finish with a few minutes of rest.',
      '### Who it suits',
      'Anyone new to yoga, and anyone who wants a slower, more explained class than they have been to before. You do not need to be flexible. There is no need to join in with everything.',
      '### Before you come',
      'Tell the teacher at the desk if you have an injury or a condition you would like them to know about. We cannot give medical advice, so if you are unsure whether a class is right for you, please check with your own doctor or physiotherapist first.'
    ],
    picture: 'studio-mat'
  },
  {
    id: 'en_ofclasspilatesfoundations',
    title: 'Pilates foundations',
    slug: 'pilates-foundations',
    icon: 'wind',
    discipline: 'Pilates',
    format: 'Mat',
    level: 'Beginner',
    duration: '55 minutes',
    reassurance: 'There is always a smaller version of a movement.',
    suits: 'People new to Pilates who would like the basics explained one at a time.',
    excerpt: 'The basics of mat Pilates, taught in order: breathing, posture and a handful of steady movements, with plenty of cues.',
    room: 'Main studio',
    bring: 'Comfortable clothes that let you move and socks or bare feet. Mats and props are provided.',
    fee: '£12',
    feeQualifier: 'per class',
    instructors: ['en_ofinstructordaniel'],
    body: [
      'Pilates foundations teaches the method from the beginning. We work on a mat, with a small number of movements, in an order that builds slowly.',
      '### What happens in a class',
      'We begin lying down with a few minutes of breathing and settling, then work through a short sequence. Daniel explains each movement before you try it and comes round to adjust where it helps. Nothing is rushed, and there is always a smaller version of a movement.',
      '### Who it suits',
      'Anyone starting Pilates, or coming back to it after a break. It is also a good first step before the reformer classes.',
      '### Before you come',
      'Mention anything you would like the instructor to know, such as an injury or a recent operation, when you arrive. We cannot give medical advice, so if you are unsure, please ask your own doctor or physiotherapist first.'
    ],
    picture: 'studio-detail'
  },
  {
    id: 'en_ofclassreformerfoundations',
    title: 'Reformer foundations',
    slug: 'reformer-foundations',
    icon: 'activity',
    discipline: 'Pilates',
    format: 'Reformer',
    level: 'Beginner',
    duration: '55 minutes',
    reassurance: 'The springs are set for you, and changed as you go.',
    suits: 'People who would like to try Pilates on a reformer, with the equipment set up and explained for them.',
    excerpt: 'A first class on the reformer: the equipment explained, the springs set for you, and a gentle sequence in a small group.',
    room: 'Reformer room',
    bring: 'Fitted clothes that will not catch in the springs, and grip socks if you have them (we sell a pair at the desk). Everything else is provided.',
    fee: '£22',
    feeQualifier: 'per class',
    instructors: ['en_ofinstructordaniel'],
    body: [
      'The reformer is a wooden frame with a sliding carriage, springs and straps. It can look intimidating. In this class you are shown each part before you use it, and the springs are set for you.',
      '### What happens in a class',
      'We keep the group small so Daniel can see everyone. You begin lying down on the carriage and learn how it moves, then work through a gentle sequence for the legs, back and arms. The springs make the movements lighter or harder, and he will change them as you go.',
      '### Who it suits',
      'People new to the reformer, whether or not they have done Pilates on a mat. You do not need to have done mat Pilates first.',
      '### Before you come',
      'Reformer classes are small, so it helps to enquire first and let us know it is your first time. Mention any injury or condition when you arrive. We cannot give medical advice.'
    ],
    picture: 'studio-reformer'
  },
  {
    id: 'en_ofclassslowflow',
    title: 'Slow flow',
    slug: 'slow-flow',
    icon: 'sun',
    discipline: 'Yoga',
    format: 'Mat',
    level: 'All levels',
    duration: '60 minutes',
    reassurance: 'The last ten minutes are for resting.',
    suits: 'Anyone who likes a slower, supported class, whether you are new or have practised for years.',
    excerpt: 'A steady yoga class where shapes flow into each other slowly, with props offered throughout and time to rest.',
    room: 'Main studio',
    bring: 'Comfortable clothes you can stretch in. Mats, blocks and bolsters are provided.',
    fee: '£12',
    feeQualifier: 'per class',
    instructors: ['en_ofinstructormarisol'],
    body: [
      'Slow flow links shapes together at a gentle pace. It is open to every level, and the teacher offers different versions of each shape so the whole room can work on the same thing in different ways.',
      '### What happens in a class',
      'The class begins with a few minutes of settling, then moves through a sequence that repeats and develops so you learn it as you go. Props are offered throughout, and the last ten minutes are for resting.',
      '### Who it suits',
      'Everyone. People new to yoga often like to try Foundations yoga first, but you are welcome here from your first class if you would rather.',
      '### Before you come',
      'Tell the teacher about anything you would like them to know. We cannot give medical advice, so if you are unsure, please ask your own doctor or physiotherapist first.'
    ],
    picture: 'studio-space'
  },
  {
    id: 'en_ofclassstrengthpilates',
    title: 'Strength Pilates',
    slug: 'strength-pilates',
    icon: 'dumbbell',
    discipline: 'Pilates',
    format: 'Mat',
    level: 'Some experience',
    duration: '50 minutes',
    reassurance: 'Take the lighter weights whenever you like.',
    suits: 'People who have done some Pilates and would like a steadier, stronger class.',
    excerpt: 'A mat class at a steadier pace, with light weights and resistance bands added to the Pilates movements you already know.',
    room: 'Main studio',
    bring: 'Comfortable clothes that let you move. Mats, light weights and bands are provided.',
    fee: '£14',
    feeQualifier: 'per class',
    instructors: ['en_ofinstructordaniel'],
    body: [
      'Strength Pilates builds on the mat basics. The movements are the ones you meet in Pilates foundations, with light weights and resistance bands added and a steadier pace.',
      '### What happens in a class',
      'We warm up, work through a longer sequence with the weights and bands, and finish with stretching. Daniel suggests lighter or heavier options for each movement, so people with different amounts of experience work side by side.',
      '### Who it suits',
      'People who have already done some Pilates, perhaps in our foundations class. If you are not sure whether you are ready, ask and we will suggest a class to begin with.',
      '### Before you come',
      'Let the instructor know about anything they should be aware of when you arrive. We cannot give medical advice.'
    ],
    picture: 'studio-hero'
  }
];

export const classById = (id: string): StudioClass => CLASS_LIST.find((c) => c.id === id) ?? (() => { throw new Error(`No class ${id}`); })();

// ---------------------------------------------------------------------------------------------------------------------
// Sessions: the weekly timetable, one entry each. Informational only: no capacity, no booking state.
// ---------------------------------------------------------------------------------------------------------------------

export const DAYS = [
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
  { value: '7', label: 'Sunday' }
];
export const dayLabel = (value: string): string => DAYS.find((d) => d.value === value)?.label ?? value;

export interface Session {
  classId: string;
  day: string;
  /** 24-hour start, which orders the day's sessions. */
  startsAt: string;
  /** The time as visitors read it. */
  time: string;
  /** Teacher(s) as a line of words. */
  details: string;
}

const MAIN = 'Main studio';
const REFORMER = 'Reformer room';

export const SESSION_LIST: Session[] = [
  { classId: 'en_ofclassslowflow', day: '1', startsAt: '07:30', time: '7:30–8:30 am', details: 'With Marisol Dean' },
  { classId: 'en_ofclasspilatesfoundations', day: '1', startsAt: '18:15', time: '6:15–7:10 pm', details: 'With Daniel Okoro' },
  { classId: 'en_ofclassfoundationsyoga', day: '2', startsAt: '09:30', time: '9:30–10:30 am', details: 'With Freya Marsh' },
  { classId: 'en_ofclassstrengthpilates', day: '3', startsAt: '12:15', time: '12:15–1:05 pm', details: 'With Daniel Okoro' },
  { classId: 'en_ofclassreformerfoundations', day: '3', startsAt: '18:30', time: '6:30–7:25 pm', details: 'With Daniel Okoro' },
  { classId: 'en_ofclassslowflow', day: '4', startsAt: '18:00', time: '6:00–7:00 pm', details: 'With Marisol Dean' },
  { classId: 'en_ofclassreformerfoundations', day: '5', startsAt: '09:15', time: '9:15–10:10 am', details: 'With Daniel Okoro' },
  { classId: 'en_ofclassfoundationsyoga', day: '6', startsAt: '09:30', time: '9:30–10:30 am', details: 'With Freya Marsh' }
];

export const sessionPlace = (s: Session): string => (classById(s.classId).format === 'Reformer' ? REFORMER : MAIN);
export const sessionTitle = (s: Session): string => `${dayLabel(s.day)} ${s.time.split('–')[0].replace(/ (am|pm)$/, '')} ${classById(s.classId).title}`;

// ---------------------------------------------------------------------------------------------------------------------
// Passes: three plain options. Illustrative fees.
// ---------------------------------------------------------------------------------------------------------------------

export interface Pass {
  name: string;
  price: string;
  period: string;
  priceNote: string;
  description: string;
  features: string[];
  /** The words of its button: each option asked about by name, not "this pass". */
  actionLabel: string;
}

export const PASS_LIST: Pass[] = [
  {
    name: 'Try a class',
    price: '£10',
    period: 'one class',
    priceNote: 'Beginner classes only',
    description: 'A single class to see whether the studio suits you. Choose any beginner class on the timetable.',
    features: ['Any beginner class', 'Mat and props provided', 'No commitment to come again'],
    actionLabel: 'Ask about a trial class'
  },
  {
    name: 'Ten-class pass',
    price: '£110',
    period: 'for ten classes',
    priceNote: 'Use within three months',
    description: 'For people who come when they can, without a monthly commitment.',
    features: ['Any class on the timetable', 'A mat class counts as one, a reformer class as two', 'Share it with a friend by arrangement'],
    actionLabel: 'Ask about the ten-class pass'
  },
  {
    name: 'Monthly membership',
    price: '£68',
    period: 'per month',
    priceNote: 'Up to eight mat classes a month',
    description: 'For a regular practice. It renews each month and can be stopped with a month’s notice.',
    features: ['Up to eight mat classes each month', 'Reformer classes count as two', 'Change or pause it by letting us know'],
    actionLabel: 'Ask about membership'
  }
];

// ---------------------------------------------------------------------------------------------------------------------
// Frequently asked questions (the Book page).
// ---------------------------------------------------------------------------------------------------------------------

export const FAQ_ITEMS = [
  {
    question: 'I have never done yoga or Pilates. Where do I start?',
    answer: [
      'Start with a foundations class: Foundations yoga, Pilates foundations or Reformer foundations. Each one teaches the basics in order and the teacher explains as they go. The timetable marks every class Beginner, All levels or Some experience, in words, so you can see which suit you.'
    ]
  },
  {
    question: 'What should I wear and bring?',
    answer: [
      'Comfortable clothes that you can move in. We provide mats, blocks, straps, bolsters and, for the reformer, everything on the machine. Bring a water bottle. For the reformer, fitted clothes and grip socks work best; there is a changing room and a place to leave your things.'
    ]
  },
  {
    question: 'How do I book a class?',
    answer: [
      'Send us an enquiry on this page or call the studio, and we will suggest a class and confirm a place with you. The timetable on this site is for information: it does not show whether a class has space, so please do not rely on it as a booking.'
    ]
  },
  {
    question: 'Can I take a class if I have an injury or a health condition?',
    answer: [
      'Many people do, and teachers offer different versions of most movements. Please tell the teacher before the class, and ask your own doctor or physiotherapist if you are unsure. We cannot give medical advice or promise that a class will suit a particular condition.'
    ]
  },
  {
    question: 'What is the difference between a mat class and a reformer class?',
    answer: [
      'A mat class uses your body weight on a mat, with a few props. A reformer class uses a wooden frame with a sliding carriage and springs, which makes the same movements lighter or harder. Both are taught in small groups. If you are unsure, begin with a mat class.'
    ]
  },
  {
    question: 'What if I need to cancel or change a class?',
    answer: [
      'Let us know as early as you can, and at least twelve hours before the class, by phone or email. We will move you to another class if we can. Details of how passes and memberships work are on the Pricing page.'
    ]
  }
];
