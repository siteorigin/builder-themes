/**
 * The Move Well Practice kit (solway-physiotherapist): a small independent physiotherapy clinic. Home follows the
 * visitor's questions in order (what is offered, who they will see, what the first appointment is like, where it is,
 * what it costs, the common worries, how to ask), with First appointment, Fees and Location and booking behind it.
 *
 * Two collections hold what the other pages link to: Practitioners (3) and Services (5, each naming its practitioner
 * through a reference field, so Practitioners is declared first). The practice's facts (address, hours, phone, the
 * fee rows) are written once below and reused wherever a page states them, so the kit cannot disagree with itself.
 * The business, people, address and numbers are fictional (01632 960 numbers and example.com are reserved).
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

type KitEntry = KitCollection['entries'][number];

const NONE = { type: 'none', target: '' } as const;

/** The practice's own facts, stated once. */
const PHONE = '01632 960 412';
const PHONE_LINK = { type: 'tel', target: '+441632960412' } as const;
const EMAIL = 'reception@example.com';
const EMAIL_LINK = { type: 'email', target: EMAIL } as const;
const ADDRESS = 'Unit 2, The Mill Yard, Mill Lane, Brookfield BK1 4AB';
const HOURS = [
  { day: 'Monday to Thursday', time: '8:00 to 19:00' },
  { day: 'Friday', time: '8:00 to 16:00' },
  { day: 'Saturday', time: '9:00 to 13:00' },
  { day: 'Sunday', time: 'Closed' }
];
/** Where "Request an appointment" goes everywhere: the enquiry form on Location and booking. */
const REQUEST_LINK = { ...pageLink('location'), anchor: 'request' };
const REQUEST = 'Request an appointment';
const CLINIC = 'The Mill Yard, Mill Lane, Brookfield (step-free)';

/** The fee rows, shown in full on Fees and in part on Home. Illustrative figures for the sample practice. */
const FEE_ROWS = [
  {
    category: 'In the clinic',
    name: 'Initial assessment',
    description: 'Your first appointment: we talk through what has been happening, look at how you move and agree a plan together.',
    duration: '45 min',
    qualifier: '',
    price: '£65',
    tags: ''
  },
  {
    category: 'In the clinic',
    name: 'Follow-up appointment',
    description: 'A regular appointment with the same physiotherapist: treatment, exercises and a check on how things are going.',
    duration: '30 min',
    qualifier: '',
    price: '£50',
    tags: ''
  },
  {
    category: 'In the clinic',
    name: 'Extended follow-up',
    description: 'More time when there is a lot to cover, for example a new exercise programme or more than one area.',
    duration: '45 min',
    qualifier: '',
    price: '£62',
    tags: ''
  },
  {
    category: 'Online',
    name: 'Online follow-up',
    description: 'A video call to review your exercises and plan. First appointments are in the clinic, so we can see how you move.',
    duration: '30 min',
    qualifier: '',
    price: '£45',
    tags: 'Video call'
  }
];
const ONLINE = FEE_ROWS.find((row) => row.category === 'Online')!;
const minutesOf = (row: (typeof FEE_ROWS)[number]): string => row.duration.replace(' min', '');
const fee = (row: (typeof FEE_ROWS)[number]) => ({ ...row, linkLabel: '', link: NONE });

/** Entry IDs are fixed so a service can name its practitioner and a page can link to an entry. */
const ID = {
  helen: 'en_mwphelenmarsh',
  tomas: 'en_mwptomasvarga',
  meera: 'en_mwpmeerajoshi',
  back: 'en_mwpserviceback',
  joint: 'en_mwpservicejoint',
  rehab: 'en_mwpservicerehab',
  strength: 'en_mwpservicestrength',
  pain: 'en_mwpservicepain'
} as const;
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

/** An entry with its fixed ID (the Builder's entry.create takes one; the kit's entry type leaves it out). */
const entry = (entryId: string, e: Record<string, unknown>): KitEntry => ({ entryId, draft: false, ...e }) as unknown as KitEntry;

const PEOPLE = [
  {
    id: ID.helen,
    slug: 'helen-marsh',
    days: 'Monday to Thursday, and online after a first visit',
    name: 'Helen Marsh',
    role: 'Principal physiotherapist',
    specialisms: 'Back, neck and persistent pain',
    portrait: 'physio-3',
    bio: 'Helen started the practice so that appointments could be long enough to listen. She likes plans that are simple enough to fit into an ordinary week.',
    body: [
      'Helen started the practice so that appointments could be long enough to listen properly. She sees people with back and neck pain, and people whose pain has been around for a long time and who want to understand it better.',
      '## How Helen works',
      'She begins with your account of what has been happening and what you would like to be able to do. She shows you what she finds on a model, and she writes your exercises down so that you are not trying to remember them.',
      '## Seeing Helen',
      'Helen sees people from Monday to Thursday, in the clinic and online for follow-ups. If you would like to see her, say so when you ask for an appointment.'
    ].join('\n\n')
  },
  {
    id: ID.tomas,
    slug: 'tomas-varga',
    days: 'Tuesday to Saturday, and online after a first visit',
    name: 'Tomas Varga',
    role: 'Physiotherapist',
    specialisms: 'Joint and muscle injuries',
    portrait: 'physio-1',
    bio: 'Tomas works with people whose shoulder, knee, hip or ankle has stopped doing what they need. He explains with a drawing whenever he can.',
    body: [
      'Tomas works with people whose shoulder, knee, hip, ankle or back has stopped doing what they need it to, whether after a fall, a strain or a job that asks a lot of one part of the body.',
      '## How Tomas works',
      'He likes to show as well as tell: a quick drawing of what is going on, then exercises you can try in the room before you leave, so that you know they make sense at home.',
      '## Seeing Tomas',
      'Tomas sees people from Tuesday to Saturday, in the clinic and online for follow-ups. If you would like to see him, say so when you ask for an appointment.'
    ].join('\n\n')
  },
  {
    id: ID.meera,
    slug: 'meera-joshi',
    days: 'Monday and Wednesday to Friday, and online after a first visit',
    name: 'Meera Joshi',
    role: 'Physiotherapist',
    specialisms: 'Rehabilitation, strength and balance',
    portrait: 'physio-2',
    bio: 'Meera builds each plan around what you do in a normal day, from the stairs at home to the walk to the shops, and changes the exercises as you go.',
    body: [
      'Meera works with people who are getting moving again after surgery or a spell of illness, and with people who want to feel stronger and steadier in everyday life.',
      '## How Meera works',
      'She keeps each session unhurried and builds the plan around what you do in a normal day: the stairs at home, the walk to the shops, lifting a grandchild. Exercises are small and clearly explained, and she changes them as you go.',
      '## Seeing Meera',
      'Meera sees people on Monday and from Wednesday to Friday, in the clinic and online for follow-ups. If you would like to see her, say so when you ask for an appointment.'
    ].join('\n\n')
  }
] as const;

const SERVICES = [
  {
    id: ID.back,
    slug: 'back-neck-and-posture',
    icon: 'activity',
    title: 'Back, neck and posture',
    who: ID.helen,
    image: 'physio-hero',
    suits: 'Adults with back or neck pain, whether it came on suddenly or has been there a while.',
    duration: '45 min first visit, 30 min follow-ups',
    followUps: [1],
    format: 'In the clinic, with online follow-ups',
    excerpt: 'Pain or stiffness in the back or neck, including pain that comes with long hours at a desk, a car or a bench.',
    description: 'Physiotherapy for back and neck pain and stiffness at {siteName}, with the same physiotherapist each visit.',
    body: [
      'Back and neck pain are among the most common reasons people come to see us. This service is for pain or stiffness in the back or neck, including pain that builds up through a working day.',
      '### What happens in an appointment',
      'We ask what has been happening and what it stops you doing, then watch how you move and test the area. We explain what we think is going on, and agree what to try: hands-on treatment, exercises, or changes to how you sit, lift or sleep.',
      '### Before you come',
      'Wear comfortable clothes that let us see your back and neck, and bring any scan reports or referral letters you have. If sitting for long is hard, tell us and we will plan the appointment around it.'
    ].join('\n\n')
  },
  {
    id: ID.joint,
    slug: 'joint-and-muscle-injuries',
    icon: 'hand-helping',
    title: 'Joint and muscle injuries',
    who: ID.tomas,
    image: 'physio-treatment',
    suits: 'Adults with a sore shoulder, knee, hip, ankle or elbow, from a strain, a fall or day-to-day wear.',
    duration: '45 min first visit, 30 min follow-ups',
    followUps: [1],
    format: 'In the clinic, with online follow-ups',
    excerpt: 'A shoulder, knee, hip, ankle or elbow that has become painful or stopped moving as freely as it should.',
    description: 'Physiotherapy for joint and muscle injuries at {siteName}: assessment, treatment and exercises.',
    body: [
      'This service is for a joint or muscle that has become painful or stiff: a shoulder that will not lift, a knee that complains on stairs, an ankle that has not settled since a twist.',
      '### What happens in an appointment',
      'We look at the sore area and at the joints and muscles around it, and ask you to move it in the ways that matter to you. We then talk through what we found, show you exercises to try, and agree how often to come back.',
      '### Before you come',
      'Wear clothes that let us see the area, for example shorts for a knee or a vest for a shoulder. There is a private space to change, and you are welcome to bring any scan reports.'
    ].join('\n\n')
  },
  {
    id: ID.strength,
    slug: 'strength-balance-and-mobility',
    icon: 'armchair',
    title: 'Strength, balance and mobility',
    who: ID.meera,
    image: 'physio-exercise',
    suits: 'Adults of any age who want to feel stronger and steadier, including older adults.',
    duration: '45 min first visit, 30 min follow-ups',
    followUps: [1],
    format: 'In the clinic, with online follow-ups',
    excerpt: 'Supported, practical exercise for people who want to feel stronger and steadier on their feet.',
    description: 'Strength, balance and mobility physiotherapy at {siteName}: practical exercise guidance one to one.',
    body: [
      'This service is for people who want to feel stronger and steadier in everyday life: getting up from a chair, managing stairs, walking further. You do not need an injury to come.',
      '### What happens in an appointment',
      'We talk about what you would like to find easier and watch how you do a few ordinary movements. Together we choose a short exercise routine, and you practise it with us, using a wall rail, a chair or a resistance band, until it feels clear.',
      '### Before you come',
      'Wear shoes and clothes you can move in. The exercise corner has a wall rail and chairs, and all the rooms are on the ground floor with no steps.'
    ].join('\n\n')
  },
  {
    id: ID.rehab,
    slug: 'rehabilitation-after-surgery-or-illness',
    icon: 'footprints',
    title: 'Rehabilitation after surgery or illness',
    who: ID.meera,
    image: 'physio-reception',
    suits: 'Adults who are getting moving again after an operation, a hospital stay or a long spell of being unwell.',
    duration: '45 min first visit, 30 or 45 min follow-ups',
    followUps: [1, 2],
    format: 'In the clinic, with online follow-ups',
    excerpt: 'Steady, supported exercise after an operation or an illness, built around what you need to do at home.',
    description: 'Rehabilitation physiotherapy after surgery or illness at {siteName}, with a plan built around daily life.',
    body: [
      'After an operation or a long illness, the next step is often to build movement and strength back up gradually. This service gives you a physiotherapist who goes through that with you at a pace that suits you.',
      '### What happens in an appointment',
      'We start with what your surgeon, nurse or doctor has told you and what you need to be able to do at home. We then agree a small set of exercises, show you each one, and adjust them as you go.',
      '### Before you come',
      'Please bring your discharge letter or any instructions you were given, and a list of your medicines. Follow-ups are 30 or 45 minutes, depending on how much there is to cover.'
    ].join('\n\n')
  },
  {
    id: ID.pain,
    slug: 'persistent-pain-and-long-term-conditions',
    icon: 'hand-heart',
    title: 'Persistent pain and long-term conditions',
    who: ID.helen,
    image: 'physio-conversation',
    suits: 'Adults living with pain that has lasted for months, or with a long-term condition that affects movement.',
    duration: '45 min first visit, 45 min follow-ups',
    followUps: [2],
    format: 'In the clinic, with online follow-ups',
    excerpt: 'Time to talk through pain that has lasted, and to find gentle ways of moving that you can keep up.',
    description: 'Physiotherapy for persistent pain and long-term conditions at {siteName}: unhurried appointments and a plan you can keep up.',
    body: [
      'Pain that lasts for months is tiring, and it rarely has a single, simple cause. This service is for people living with persistent pain, or with a long-term condition that makes movement harder.',
      '### What happens in an appointment',
      'We start with your story, because it matters. We then look at how you move, explain what we find, and agree a plan of gentle, gradual activity that you can keep up on better and worse days.',
      '### Before you come',
      'Bring a list of your medicines and anything you have been given about your condition. Follow-ups are usually 45 minutes, so there is time to talk as well as to move.'
    ].join('\n\n')
  }
] as const;

const practitioners: KitCollection = {
  key: 'practitioners',
  settings: {
    name: 'Practitioners',
    singularName: 'Practitioner',
    kind: 'structured',
    route: '/team/',
    pages: { detail: true, archive: true },
    description: 'The physiotherapists at {siteName}: who they are, what they focus on and when they work.',
    // The fields Solway's person layouts read (collections/README.md). Qualifications are the practice's to enter.
    fields: {
      role: { type: 'string', label: 'Role', default: '' },
      specialisms: { type: 'string', label: 'Areas of focus', default: '' },
      days: { type: 'string', label: 'Days in', default: '' },
      credentials: {
        type: 'string',
        label: 'Qualifications and registration',
        description: 'Entered by the practice. Left empty it is not shown.',
        default: ''
      },
      bookingLink: { type: 'link', label: 'Next step', default: { type: 'none', target: '' } },
      bookingLabel: { type: 'string', label: 'Next step label', default: '' }
    }
  },
  entryLayout: 'person-entry-picture-first',
  archiveLayout: 'person-roster-everyday',
  inMenu: true,
  entries: PEOPLE.map((p, i) =>
    entry(p.id, {
      title: p.name,
      slug: p.slug,
      // Newest first is the collection's order, so the first person has the latest date.
      publishedAt: `2026-11-${String(20 - i).padStart(2, '0')}`,
      excerpt: p.bio,
      description: `${p.name}, ${p.role.toLowerCase()} at {siteName}: ${p.specialisms.toLowerCase()}.`,
      featuredImage: sampleRef(p.portrait),
      values: { role: p.role, specialisms: p.specialisms, days: p.days, bookingLink: REQUEST_LINK, bookingLabel: REQUEST },
      body: p.body
    })
  )
};

const services: KitCollection = {
  key: 'services',
  settings: {
    name: 'Services',
    singularName: 'Service',
    kind: 'structured',
    route: '/services/',
    pages: { detail: true, archive: true },
    description: 'What {siteName} offers: who each service suits, what an appointment involves and who you will see.',
    // The fields Solway's service layouts read (collections/README.md). The fee is the practice's own text.
    fields: {
      suits: { type: 'string', label: 'Who it suits', default: '' },
      duration: { type: 'string', label: 'Appointment length', default: '' },
      format: { type: 'string', label: 'Format', default: '' },
      location: { type: 'string', label: 'Where', default: '' },
      practitioner: {
        type: 'reference',
        label: 'Usual practitioner',
        description: 'Leave empty when any practitioner can see this.',
        collection: 'practitioners',
        default: ''
      },
      firstMinutes: { type: 'string', label: 'First visit, in minutes', default: '45', description: 'A number, drawn to length on the service’s page. Empty leaves it out.' },
      firstFee: { type: 'string', label: 'First visit fee', default: '' },
      firstNote: { type: 'string', label: 'About the first visit', default: '' },
      nextMinutes: { type: 'string', label: 'Later visits, in minutes', default: '30', description: 'A number, drawn to length beside the first. Empty leaves it out.' },
      nextFee: { type: 'string', label: 'Later visits fee', default: '' },
      nextNote: { type: 'string', label: 'About later visits', default: '' },
      fee: { type: 'string', label: 'Fee', default: '' },
      feeNote: { type: 'string', label: 'Fee note', default: '' },
      feeLink: { type: 'link', label: 'Fees link', default: { type: 'none', target: '' } },
      feeLinkLabel: { type: 'string', label: 'Fees link label', default: '' },
      bookingLink: { type: 'link', label: 'Next step', default: { type: 'none', target: '' } },
      bookingLabel: { type: 'string', label: 'Next step label', default: '' }
    }
  },
  entryLayout: 'service-entry-picture-first',
  archiveLayout: 'service-cards',
  inMenu: true,
  entries: SERVICES.map((s, i) =>
    entry(s.id, {
      title: s.title,
      slug: s.slug,
      publishedAt: `2026-11-${String(20 - i).padStart(2, '0')}`,
      excerpt: s.excerpt,
      description: s.description,
      featuredImage: sampleRef(s.image),
      values: {
        suits: s.suits,
        duration: s.duration,
        format: s.format,
        location: CLINIC,
        practitioner: s.who,
        firstMinutes: minutesOf(FEE_ROWS[0]),
        firstFee: FEE_ROWS[0].price,
        firstNote: `In the clinic, with ${PEOPLE.find((p) => p.id === s.who)?.name}.`,
        nextMinutes: minutesOf(FEE_ROWS[s.followUps[0]]),
        nextFee: FEE_ROWS[s.followUps[0]].price,
        nextNote: `With ${PEOPLE.find((p) => p.id === s.who)?.name.split(' ')[0]} again.${s.followUps[1] ? ` Or ${minutesOf(FEE_ROWS[s.followUps[1]])} minutes for ${FEE_ROWS[s.followUps[1]].price}, when there is more to cover.` : ''} By video, ${minutesOf(ONLINE)} minutes is ${ONLINE.price}.`,
        fee: `${FEE_ROWS[0].price} first appointment`,
        feeNote: `Then ${s.followUps.map((r) => `${FEE_ROWS[r].price} for a ${FEE_ROWS[r].duration.replace(' min', '-minute')}`).join(' or ')} follow-up, paid on the day. Fees are the same whichever physiotherapist you see.`,
        feeLink: pageLink('fees'),
        feeLinkLabel: 'See all fees',
        bookingLink: REQUEST_LINK,
        bookingLabel: REQUEST
      },
      body: s.body
    })
  )
};

/** Where it hurts, in the order of the body, and the service that treats it. */
const PLACES: [name: string, detail: string, service: string][] = [
  ['Neck', 'Stiff from a desk, or hard to turn', ID.back],
  ['Shoulder', 'Sore to lift or to lie on', ID.joint],
  ['Elbow', 'It aches when you grip or carry', ID.joint],
  ['Lower back', 'Sudden, or there for a while', ID.back],
  ['Hip', 'Stiff first thing, sore on the stairs', ID.joint],
  ['Knee', 'After a twist, a run or a fall', ID.joint],
  ['Ankle', 'A sprain that has not settled', ID.joint]
];

/** The reasons people come that are not one place. */
const REASONS: [name: string, detail: string, service: string][] = [
  ['After an operation', 'Building back up, or after an illness', ID.rehab],
  ['Pain that has lasted', 'For months, or with a long-term condition', ID.pain],
  ['Not as steady as before', 'Strength and balance, at any age', ID.strength]
];

/** The first appointment as an assessment sheet: what the physiotherapist does, and the patient's own part beside it. */
const STEPS = [
  {
    when: 'Before you come',
    title: 'Ask for a time',
    description: 'We reply to agree a time with you and tell you who you will see.',
    note: 'Gather any referral letters, scan reports and a list of your medicines. Tell us if you have access needs.'
  },
  {
    when: 'When you arrive',
    title: 'Settle in',
    description: 'Reception has a bench, and there is a private space to change if you need one.',
    note: 'Come a few minutes early, in clothes you can move in.'
  },
  {
    when: 'During the appointment',
    title: 'Talk, then move',
    description: 'Your physiotherapist asks what has been happening and what you want to be able to do. Then they watch and test how the area moves, explaining each test before they do it.',
    note: 'Say if anything is uncomfortable. You can stop or ask a question at any point.'
  },
  {
    when: 'Before you leave',
    title: 'Agree a plan',
    description: 'We show you what we found, talk through your options and write down any exercises for you to take home.',
    note: 'Choose what to go ahead with, and ask as many questions as you like.'
  }
];

/** The two stages people ask about most, for Home; the first-appointment page has the whole sheet. */
const HOME_STEPS = STEPS.slice(2);

/** The practical facts beside the first-appointment sequence and on Home. */
const FACTS = [
  { icon: 'map-pin', label: 'Address', value: ADDRESS, link: NONE },
  { icon: 'clock', label: 'Opening hours', value: 'Monday to Thursday 8:00 to 19:00, Friday 8:00 to 16:00, Saturday 9:00 to 13:00', link: NONE },
  { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
  { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
  { icon: 'accessibility', label: 'Access', value: 'Step-free entrance, ground-floor rooms and an accessible toilet', link: NONE }
];

const PREPARE_FACTS = [
  { icon: 'shirt', label: 'What to wear', value: 'Comfortable clothes you can move in; shorts or a vest help for a knee or shoulder', link: NONE },
  { icon: 'clipboard-list', label: 'What to bring', value: 'Referral letters, scan reports and a list of your medicines, if you have them', link: NONE },
  { icon: 'map-pin', label: 'Where', value: 'The Mill Yard, Mill Lane, with step-free access', link: NONE }
];

const FAQ = [
  {
    question: 'Do I need a referral from my doctor?',
    answer: ['No. You can ask for an appointment directly. If you have a referral letter or scan results, bring them. If your insurer needs a referral, check with them before you book.']
  },
  {
    question: 'How long is an appointment?',
    answer: ['Your first appointment lasts 45 minutes. Follow-ups are usually 30 minutes, or 45 when there is more to cover.']
  },
  {
    question: 'What should I wear?',
    answer: ['Comfortable clothes you can move in. If you have a sore knee or shoulder, shorts or a vest let us see the area. There is a private space to change.']
  },
  {
    question: 'Will it hurt?',
    answer: ['We explain each step before we do it, and you can ask us to stop at any time. Some movements and exercises can be uncomfortable; you decide how far to go.']
  },
  {
    question: 'Can I bring someone with me?',
    answer: ['Yes. A friend or relative is welcome in the room, and you can ask them to wait outside if you prefer.']
  },
  {
    question: 'Do you offer online appointments?',
    answer: ['Follow-up appointments can be by video call. First appointments are in the clinic, so that we can see how you move, unless we agree otherwise with you.']
  }
];

/** The enquiry form: who, how to reach you, what for, and an optional message. No clinical details. */
const FORM_FIELDS = [
  { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
  { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
  { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional. Add it if you would rather we called.' },
  {
    label: 'What would you like help with?',
    name: 'service',
    type: 'select',
    required: false,
    options: [
      ...SERVICES.map((s) => ({ label: s.title, value: s.slug })),
      { label: 'I am not sure yet', value: 'not-sure' }
    ]
  },
  {
    label: 'Who would you like to see?',
    name: 'practitioner',
    type: 'select',
    required: false,
    options: [
      { label: 'No preference', value: 'no-preference' },
      ...PEOPLE.map((p) => ({ label: p.name, value: p.slug }))
    ]
  },
  { label: 'Any timing or access requests?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'For example, days that suit you or any access needs.' }
];

export const PHYSIOTHERAPIST_KIT: SiteKit = siteKit(
  {
    id: 'solway-physiotherapist',
    name: 'Move Well Practice',
    description:
      'For an independent physiotherapy clinic: leads with someone getting up from a chair in three drawings and a guide by where it hurts, with a page for each service and physiotherapist, a first-appointment guide, a fees page and a location and appointment-request page.',
    siteTypes: ['business'],
    variation: 'morning-light',
    tags: ['physiotherapy', 'physio', 'physiotherapist', 'rehabilitation', 'injury', 'back pain', 'clinic', 'practitioners', 'fees'],
    sampleSiteName: 'Move Well Practice',
    siteDescription:
      '{siteName} is an independent physiotherapy practice in Brookfield: assessment, treatment and exercise guidance for adults, in the clinic or online.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Physiotherapy for adults in Brookfield: who you will see, what a first appointment involves, where we are and how to ask.' }, (b) => {
        const homeFacts = b.place('block.facts', { heading: 'Visit the practice', items: FACTS });
        const homeMap = b.place('block.map', { provider: 'google', address: ADDRESS, title: '{siteName}' });
        return [
        // What a physiotherapist asks first: to be shown, not told. Someone gets up from a chair, in the practice's own
        // quick drawings, and the sentence runs under them.
        b.place('hero.movement', {
          first: 'Show me',
          second: 'how you',
          third: 'get up.',
          title: 'Physiotherapy in Brookfield',
          lead: 'You see the same physiotherapist each time, and leave with a plan you understand.',
          primaryLabel: REQUEST,
          primaryLink: REQUEST_LINK,
          note: `Your first 45 minutes cost ${FEE_ROWS[0].price}.`
        }),
        // The services by where it hurts, down the body: each place opens the service that treats it.
        b.place('features.places', {
          heading: 'Where does it hurt?',
          lead: 'Choose the nearest place. You will see what helps and who you would see.',
          places: PLACES.map(([name, detail, service]) => ({ name, detail, link: entryLink(service) })),
          othersLabel: 'Or it is not one place',
          others: REASONS.map(([name, detail, service]) => ({ name, detail, link: entryLink(service) }))
        }),
        b.place('team.grid', {
          eyebrow: 'Practitioners',
          heading: 'The people you will see',
          lead: 'Three physiotherapists share the week. Whoever you start with is who you will usually see.',
          people: PEOPLE.map((p) => ({
            portrait: sampleImage(p.portrait, `${p.name}, ${p.role.toLowerCase()}, at the practice`),
            name: p.name,
            role: p.role,
            bio: p.bio,
            focus: p.specialisms,
            days: p.days,
            credentials: '',
            linkLabel: `About ${p.name.split(' ')[0]}`,
            link: entryLink(p.id)
          }))
        }, { variant: { layout: 'roster' } }),
        b.place('content.visit', {
          heading: 'Your first 45 minutes',
          lead: 'Half of it is ours to do, and half is yours.',
          steps: HOME_STEPS,
          textLabel: 'What we do',
          noteLabel: 'What you can do',
          actionLabel: 'See the whole appointment',
          actionLink: pageLink('first-appointment')
        }, { variant: { tone: 'muted', layout: 'sheet' } }),
        b.place('pricing.menu', {
          eyebrow: 'Fees',
          heading: 'Fees, stated up front',
          lead: 'You are told the fee before you book, and it is the same whichever physiotherapist you see.',
          items: FEE_ROWS.slice(0, 2).concat(FEE_ROWS[3]).map(fee),
          note: 'Fees are per appointment and payable on the day. The fees page has the full list, with cancellation and insurance details.',
          linkLabel: 'See all fees',
          link: pageLink('fees')
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before your first visit',
          actionLabel: 'Ask reception',
          actionLink: EMAIL_LINK,
          items: FAQ
        }),
        b.place('layout.split', {}, { slots: { primary: [homeFacts], secondary: [homeMap] } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: `${FEE_ROWS[0].price} for the first 45 minutes. You do not need a referral.`,
          lead: 'We do not need your medical history yet, just a way to reach you.',
          primaryLabel: REQUEST,
          primaryLink: REQUEST_LINK,
          facts: [{ icon: 'clock', label: 'Open Monday to Saturday' }, { icon: 'accessibility', label: 'Step-free access' }],
          altNote: 'Or call reception',
          altLabel: `Call ${PHONE}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'inverse', layout: 'strip' } })
        ];
      }),
      kitPage({ key: 'first-appointment', title: 'First appointment', route: '/first-appointment/', description: 'What happens at a first physiotherapy appointment at {siteName}, what to bring and what to wear.' }, (b) => {
        const prepareFacts = b.place('block.facts', { heading: 'Before you come', items: PREPARE_FACTS });
        const supportCallout = b.place('block.callout', {
          icon: 'hand-heart',
          heading: 'If you would like support',
          text: 'You are welcome to bring a friend or relative. Tell us about any access needs, a preferred language or anything that would make the visit easier, and we will plan for it.',
          actionLabel: 'Tell us when you ask',
          actionLink: REQUEST_LINK
        });
        return [
        // The moment it starts: one person watches, the other shows them.
        b.place('hero.watching', {
          heading: 'Can you show me?',
          answer: 'Only as far as you want to go.',
          title: `Your first appointment lasts ${minutesOf(FEE_ROWS[0])} minutes and costs ${FEE_ROWS[0].price}`,
          lead: 'You pay on the day. The clinic is step-free and on the ground floor.',
          primaryLabel: REQUEST,
          primaryLink: REQUEST_LINK
        }),
        b.place('content.visit', {
          heading: 'Our part, and yours',
          lead: 'Nothing is done to you without being explained first, and you can stop at any time.',
          steps: STEPS,
          textLabel: 'What we do',
          noteLabel: 'What you can do'
        }, { variant: { layout: 'sheet' } }),
        b.place('layout.split', {}, { slots: { primary: [prepareFacts], secondary: [supportCallout] }, variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'In the room',
          heading: 'You stay in charge of what happens',
          body: [
            'Your physiotherapist will tell you what they are about to do and why, and ask whether that is all right. You can ask them to stop, to go slower or to try something different.',
            'Some movements and exercises can be uncomfortable. You decide how far to go, and we agree on a plan that you feel able to follow.'
          ],
          points: [
            { text: 'Each step is explained before it is done' },
            { text: 'You can pause or stop whenever you like' },
            { text: 'Bring someone with you if that helps' }
          ],
          image: sampleImage('physio-treatment')
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'You do not need a referral, or to know what is wrong.',
          lead: 'Send a short request and we will get back to you to agree a time.',
          primaryLabel: REQUEST,
          primaryLink: REQUEST_LINK,
          facts: [{ icon: 'clock', label: 'Open Monday to Saturday' }, { icon: 'map-pin', label: 'Mill Lane, Brookfield' }],
          altNote: 'Or call reception',
          altLabel: `Call ${PHONE}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'inverse', layout: 'strip' } })
        ];
      }),
      kitPage({ key: 'fees', title: 'Fees', route: '/fees/', description: 'Appointment fees at {siteName}, with cancellation, payment and insurance information.' }, (b) => [
        // The first fee is the opening, and each of the four stands on a line as long as the time it buys.
        b.place('pricing.walk', {
          heading: `${FEE_ROWS[0].price} for your first ${minutesOf(FEE_ROWS[0])} minutes.`,
          lead: 'The fee is the same whichever physiotherapist you see, and you are told it before you book.',
          fees: FEE_ROWS.map((row) => ({ name: row.name, minutes: minutesOf(row), price: row.price, description: row.description, tag: row.tags })),
          note: 'Paid on the day, by card or cash. Please give 24 hours’ notice to change a time.'
        }),
        b.place('content.text', {
          eyebrow: 'Good to know',
          heading: 'Cancellations, insurance and receipts',
          body: [
            '**Changing or cancelling.** Please give us at least 24 hours’ notice if you need to change or cancel, so that someone else can have the time. Later changes may be charged in full. If you are unwell on the day, call us and we will talk it through.',
            '**Private medical insurance.** If you have insurance that covers physiotherapy, check with your insurer before you book whether they need a referral or a claim number. We give you a receipt after each appointment that you can use to claim.',
            '**Paying.** You pay at the end of each appointment. If you would like to talk about spreading the cost of a longer course, ask when you request an appointment.'
          ]
        }, { variant: { tone: 'muted' }, anchor: 'good-to-know' }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'The same fee whichever physiotherapist you see.',
          lead: 'Tell us what you would like help with and we will reply to agree a time.',
          primaryLabel: REQUEST,
          primaryLink: REQUEST_LINK,
          secondaryLabel: 'What a first appointment involves',
          secondaryLink: pageLink('first-appointment'),
          facts: [],
          altNote: 'Or call reception',
          altLabel: `Call ${PHONE}`,
          altLink: PHONE_LINK
        }, { variant: { tone: 'inverse', layout: 'strip' } })
      ]),
      kitPage({ key: 'location', title: 'Location and booking', route: '/location/', description: 'Where {siteName} is, how to get here, opening hours, and how to request an appointment.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Location and booking',
          heading: 'Find us in the Mill Yard',
          lead: 'Off Mill Lane, behind the old corn exchange. Come in through the side gate; there are no steps.',
          facts: [
            { icon: 'accessibility', label: 'Step-free from the street' },
            { icon: 'car', label: 'Three spaces in the yard' }
          ],
          actionLabel: 'Ask for an appointment',
          actionLink: REQUEST_LINK,
          image: sampleImage('physio-mill')
        }, { variant: { layout: 'media-start', facts: 'plain' } }),
        b.place('contact.details', {
          eyebrow: 'Contact',
          heading: 'Phone, email and opening hours',
          lead: 'Reception answers the phone during opening hours. Outside them, leave a message or send an email.',
          items: [
            { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
            { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
            { icon: 'map-pin', label: 'Address', value: ADDRESS, link: NONE }
          ],
          hours: HOURS
        }, { variant: { layout: 'columns' }, anchor: 'contact' }),
        b.place('media.map', {
          heading: 'Where we are',
          lead: 'Turn into The Mill Yard from Mill Lane, behind the old corn exchange.',
          caption: 'Look for the side gate next to the exercise room.',
          provider: 'google',
          address: ADDRESS,
          title: '{siteName}'
        }),
        b.place('content.media', {
          eyebrow: 'Getting here',
          heading: 'Step-free, with parking close by',
          body: [
            '**By car.** There are three spaces in the yard for patients, and a public car park on Church Street, about a five-minute walk. Tell us when you ask if you need a space close to the door.',
            '**By bus.** The Brookfield services stop on Mill Lane, about a minute from the yard.',
            '**Inside.** The entrance is at street level through the side gate, with no steps. All treatment rooms, the exercise corner and an accessible toilet are on the ground floor. Reception has a bench, and there is somewhere to leave a coat and bag.'
          ],
          points: [],
          image: sampleImage('physio-reception')
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('contact.form', {
          privacyNotice: 'We use these details to reply and arrange your appointment with the right person.',
          offlinePhone: PHONE,
          offlineEmail: EMAIL,
          offlineMessage: 'Please call or email reception to arrange a time while the form is unavailable.',
          eyebrow: REQUEST,
          heading: 'Ask for an appointment',
          lead: 'Tell us who you would like to see, or what you need help with, and how to reach you. We reply by the next working day to agree a time.',
          fields: FORM_FIELDS,
          submitLabel: 'Send request',
          successMessage: 'Thank you. We’ll get back to you by the next working day to agree a time.',
          note: 'Please leave out your medical history. Your physiotherapist will ask about it when you meet.'
        }, { anchor: 'request' })
      ])
    ],
    collections: [practitioners, services]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        surface: 'opening',
        arrangement: 'end',
        siteName: '{siteName}',
        links: [
          { label: 'Services', link: collectionLink('services'), sub: false },
          { label: 'Our team', link: collectionLink('practitioners'), sub: false },
          { label: 'First appointment', link: pageLink('first-appointment'), sub: false },
          { label: 'Fees', link: pageLink('fees'), sub: false },
          { label: 'Location', link: pageLink('location'), sub: false }
        ],
        ctaLabel: REQUEST,
        ctaShortLabel: 'Request',
        ctaLink: REQUEST_LINK,
        phoneLabel: PHONE,
        phoneLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Independent physiotherapy in Brookfield, in the clinic and online.',
        linksHeading: 'The practice',
        links2Heading: 'Visit',
        links: [
          { label: 'Services', link: collectionLink('services'), column: '1' },
          { label: 'Our team', link: collectionLink('practitioners'), column: '1' },
          { label: 'First appointment', link: pageLink('first-appointment'), column: '2' },
          { label: 'Fees', link: pageLink('fees'), column: '2' },
          { label: 'Location and booking', link: pageLink('location'), column: '2' }
        ],
        contact: [
          { label: ADDRESS, link: NONE },
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: EMAIL_LINK }
        ],
        hours: HOURS.map((h) => ({ days: h.day, times: h.time })),
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
