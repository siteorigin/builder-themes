/**
 * The Parkside Dental kit (solway-dental): a small independent dental practice, fictional from its address to its
 * team. Home follows the order of an anxious first-time visitor's questions (what do you do, what happens at the
 * first visit, who will I meet, where are you, what does it cost, how do I ask), and the two collections (Treatments,
 * Team) have pages of their own, so every treatment and every person has a detail page that carries scope, format,
 * who sees you, arrangements, fees guidance and one next step.
 *
 * How the facts are held: the address, telephone number and opening hours are the practice's own and are written where
 * they are shown (Home, Location and booking, the footer). The set fees are stated once (`FEE`) and read by both the
 * New patients page's fees list and the treatments that charge them; a treatment priced after an examination says so
 * in words instead. A treatment
 * names who sees you through a reference to the Team (entries have fixed IDs so one can name another), and each entry
 * carries its own appointment link to Location and booking.
 *
 * Nothing here is proof or a promise: no ratings, no registration numbers, no insurance participation, no guarantees,
 * no emergency availability. The sample fees are illustrative: the owner replaces them (nothing on the page says so, as a
 * visitor would read it).
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const PHONE = '01632 960 412';
const PHONE_LINK = { type: 'tel', target: '+441632960412' } as const;
const EMAIL = 'reception@parkside-dental.example.com';
const EMAIL_LINK = { type: 'email', target: EMAIL } as const;
const ADDRESS = '2 Parkside Terrace, Linden Green';
const NO_LINK = { type: 'none', target: '' } as const;

const REQUEST = 'Request an appointment';

/** The rows of a list, each with an ID of its own (the Builder gives new ones when the section is placed). */
const rows = <T extends object>(prefix: string, items: T[]) => items.map((item, i) => ({ id: `${prefix}-${i + 1}`, ...item }));
const choices = (prefix: string, labels: string[]) =>
  labels.map((label, i) => ({ id: `${prefix}-${i + 1}`, label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

/** A block (which has no ground of its own) set in a section of the page, in a reading-width column. */
const section = (b: ContentBuilder, tone: 'default' | 'muted', ...blocks: string[]) => b.place('layout.section', {}, { variant: { tone, width: 'reading' }, slots: { content: blocks } });

const HOURS = [
  { day: 'Monday to Thursday', time: '8:30 am to 5:30 pm' },
  { day: 'Friday', time: '8:30 am to 4:00 pm' },
  { day: 'Saturday and Sunday', time: 'Closed' }
];

/** Entry IDs are fixed so a treatment can name who sees you and a page can link to an entry. */
const ID = {
  helen: 'en_pkdhelenpark',
  samuel: 'en_pkdsamuelade',
  chloe: 'en_pkdchloebenn',
  checkup: 'en_pkdcheckups',
  hygiene: 'en_pkdhygiene',
  children: 'en_pkdchildren',
  fillings: 'en_pkdfillings',
  rootCanal: 'en_pkdrootcanal',
  crowns: 'en_pkdcrowns'
} as const;
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

type KitEntry = KitCollection['entries'][number];
/** An entry with its fixed ID (the Builder's entry.create takes one; the kit's entry type leaves it out). */
const entry = (entryId: string, e: Record<string, unknown>): KitEntry => ({ entryId, draft: false, ...e }) as unknown as KitEntry;

const BOOKING = { bookingLink: pageLink('location'), bookingLabel: REQUEST };

const PEOPLE = [
  {
    id: ID.helen,
    slug: 'helen-park',
    days: 'Monday to Thursday',
    how: 'She explains what she sees as she goes and keeps you in charge of the decisions about your own teeth.',
    name: 'Dr Helen Park',
    role: 'Principal dentist',
    specialisms: 'Adults: check-ups, fillings and longer treatment plans',
    image: 'dental-1',
    excerpt: 'Leads the practice and sees adults for check-ups, fillings and longer treatment plans.',
    body: [
      'Helen leads the practice and sees most of our adult patients. She likes appointments with room to talk: what you have noticed, what worries you, and what you would like to happen next.',
      '## How she works',
      'She explains what she sees as she goes, shows you where she can, and keeps you in charge of the decisions about your own teeth. Any treatment is explained in writing, with an estimate, before it starts.',
      '## Seeing Helen',
      'Usually in the practice Monday to Thursday. Ask for Helen when you request an appointment, or leave it to the team to find a time that suits you.'
    ]
  },
  {
    id: ID.samuel,
    slug: 'samuel-adeyemi',
    days: 'Tuesday to Friday',
    how: 'He talks to children as well as to their parents, and lets nervous patients set the pace.',
    name: 'Dr Samuel Adeyemi',
    role: 'Dentist',
    specialisms: 'Children, families and anyone taking a first visit slowly',
    image: 'dental-2',
    excerpt: 'Sees children and families, and anyone who would like to take a first visit slowly.',
    body: [
      'Samuel sees many of our younger patients, and families who like to book together. He is happy to start with a short visit that is only a chat and a look around.',
      '## How he works',
      'He talks to children as well as to their parents, and lets nervous patients set the pace. You can ask him to stop at any point.',
      '## Seeing Samuel',
      'Usually in the practice Tuesday to Friday. Mention a child’s first visit or a gentle start when you request an appointment, and the team will plan the time around it.'
    ]
  },
  {
    id: ID.chloe,
    slug: 'chloe-bennett',
    days: 'Monday, Wednesday and Friday',
    how: 'She explains what she is doing and why, and ends with advice that fits your own routine.',
    name: 'Chloe Bennett',
    role: 'Dental hygienist',
    specialisms: 'Hygiene appointments and advice for home',
    image: 'dental-3',
    excerpt: 'Cleans your teeth and shows you what works for your own mouth at home.',
    body: [
      'Chloe sees patients for hygiene appointments, working alongside the dentists. She takes the time to explain what she is doing and why.',
      '## How she works',
      'Each appointment ends with advice that fits your own mouth and your own routine, not a general lecture. Questions are welcome throughout.',
      '## Seeing Chloe',
      'Usually in the practice Monday, Wednesday and Friday. Choose Hygiene appointment on the request form, and the team will find a time with her.'
    ]
  }
] as const;


/** The set fees, stated once: the fees list on the New patients page and each treatment's panel both read them. */
const FEE = { newPatient: '£58', checkup: '£42', child: '£28', hygiene: '£62', fillingFrom: '£75' };

/** A treatment priced after an examination: written guidance, not a figure. */
const ESTIMATE = { fee: 'Written estimate first', feeNote: 'You are given an estimate in writing before any treatment starts.' };
const feesListed = (fee: string, feeNote: string) => ({ fee, feeNote, feeLink: pageLink('new-patients'), feeLinkLabel: 'See the fees list' });

const TREATMENT_LIST = [
  {
    id: ID.checkup,
    slug: 'check-ups',
    title: 'Check-ups and examinations',
    group: 'prevention',
    icon: 'calendar-check',
    excerpt: 'A look at your teeth, gums and mouth, a conversation about anything that has changed and a plan for when to come back.',
    card: 'A look at your teeth, gums and mouth, and a plan for when to come back.',
    suits: 'Adults and children. The right first appointment for anyone new.',
    duration: 'About 20 minutes, or 40 for a first visit',
    short: '20 min, 40 the first time',
    format: 'One visit, at the practice',
    who: [ID.helen, ID.samuel],
    fees: feesListed(`${FEE.newPatient} first visit`, `Then ${FEE.checkup} for a routine check-up, or ${FEE.child} for a child’s check-up.`),
    body: [
      'A check-up is the regular look at your teeth, gums and mouth that helps keep small things small.',
      '## What happens',
      'Your dentist asks about your general health, your last visit and anything you have noticed, then examines your teeth, gums and the soft tissues of your mouth. They explain what they find in plain words, and agree with you how often to come back.',
      '## What it can include',
      'X-rays are taken only when your dentist thinks they are needed, and they will say why. If something needs treatment, you are given the options and a written estimate before anything starts.',
      '## Good to know',
      'A first visit as a new patient is a little longer, because your dentist also takes time to hear about you. If you are nervous, say so when you ask for your appointment. Choose Check-up on the request form; you need bring nothing beyond the details on the New patients page.'
    ]
  },
  {
    id: ID.hygiene,
    slug: 'hygiene',
    title: 'Hygiene and gum care',
    group: 'prevention',
    icon: 'sparkles',
    excerpt: 'A longer appointment with the hygienist to clean your teeth and talk through what works for your own mouth at home.',
    card: 'A professional clean with the hygienist, and advice that fits your own mouth and routine.',
    suits: 'Adults who would like a professional clean and some practical advice',
    duration: 'About 30 minutes',
    short: 'About 30 min',
    format: 'One visit, at the practice',
    who: [ID.chloe],
    fees: feesListed(FEE.hygiene, 'For a 30-minute appointment with the hygienist.'),
    body: [
      'A hygiene appointment is time with the hygienist to have your teeth professionally cleaned and to talk about looking after them between visits.',
      '## What happens',
      'The hygienist cleans around your teeth and gums, and tells you what they are doing as they go. You can ask them to pause at any time.',
      '## What you leave with',
      'Advice that fits your own mouth and routine, including which brushing and cleaning methods suit you. There is no lecture.',
      '## Good to know',
      'Hygiene appointments are separate from your check-up. Choose Hygiene appointment on the request form, and your dentist may suggest how often to come at your check-up.'
    ]
  },
  {
    id: ID.children,
    slug: 'children',
    title: 'Children’s first visits and check-ups',
    group: 'prevention',
    icon: 'users',
    excerpt: 'Short, unhurried visits that let a child meet the team and get used to the room before anything needs doing.',
    card: 'Short, unhurried visits that let a child meet the team and get used to the room before anything needs doing.',
    suits: 'Children of any age, with a parent or carer',
    duration: 'About 20 minutes',
    short: 'About 20 min',
    format: 'One short visit, at the practice',
    who: [ID.samuel],
    fees: feesListed(FEE.child, 'For a check-up for anyone under 18.'),
    body: [
      'A child’s first visit is mostly about getting to know the practice. Nothing is done that your child is not comfortable with.',
      '## What happens',
      'Your child meets Samuel, sits in the chair if they would like to, and has a gentle look at their teeth. He explains what he is doing in words a child can follow.',
      '## For parents and carers',
      'You stay with your child throughout. Tell us beforehand if there is anything that would help, and the team will plan around it. Choose Child’s first visit on the request form.',
      '## Good to know',
      'Children can be seen at a family appointment, one after the other, when you ask the team to book them together.'
    ]
  },
  {
    id: ID.fillings,
    slug: 'fillings',
    title: 'Fillings',
    group: 'repairs',
    icon: 'clipboard-list',
    excerpt: 'Repairing a tooth that has a cavity or a chip, so that it works and looks like the tooth beside it.',
    card: 'Repairing a tooth that has a cavity or a chip, so that it works like the tooth beside it.',
    suits: 'Anyone whose dentist has found a cavity or a chipped tooth',
    duration: '30 to 60 minutes',
    short: '30 to 60 min',
    format: 'Usually one visit',
    who: [ID.helen, ID.samuel],
    fees: feesListed(`From ${FEE.fillingFrom}`, 'Priced by the size and place of the filling, with an estimate before it starts.'),
    body: [
      'A filling repairs a tooth that has been damaged by decay or by a chip, restoring its shape so that you can use it comfortably.',
      '## What happens',
      'Your dentist numbs the area, takes away the damaged part of the tooth and fills the space. They check that your bite feels right before you leave.',
      '## Choosing a material',
      'Your dentist explains the options for your tooth and what each involves, and you decide together.',
      '## Good to know',
      'Your dentist usually recommends a filling at a check-up and offers to book it then. The numbness wears off over a few hours, and your dentist will tell you what to expect afterwards and how to reach the practice if you have a question.'
    ]
  },
  {
    id: ID.rootCanal,
    slug: 'root-canal',
    title: 'Root canal treatment',
    group: 'repairs',
    icon: 'clipboard-check',
    excerpt: 'Treatment for the inside of a tooth when the nerve is infected or injured, usually over one or two visits.',
    card: 'Treatment for the inside of a tooth when the nerve is infected or injured, usually over one or two visits.',
    suits: 'Anyone whose dentist has recommended root canal treatment',
    duration: '60 to 90 minutes a visit',
    short: '60 to 90 min a visit',
    format: 'One or two visits',
    who: [ID.helen],
    fees: ESTIMATE,
    body: [
      'Root canal treatment is for the inside of a tooth, where the nerve and blood supply sit, when it has become infected or injured.',
      '## What happens',
      'Your dentist numbs the tooth, cleans the inside and seals it. Often a final filling or a crown is needed afterwards, and they will explain which.',
      '## Before you decide',
      'Your dentist describes what is involved, the other options and what each would mean for the tooth, and answers your questions. The decision is yours.',
      '## Good to know',
      'This treatment is planned after an examination, so the team books it with you once your dentist has recommended it. The visit is longer than a routine appointment, so say if you would like a break at any point.'
    ]
  },
  {
    id: ID.crowns,
    slug: 'crowns-bridges-dentures',
    title: 'Crowns, bridges and dentures',
    group: 'replacing',
    icon: 'badge-check',
    excerpt: 'Ways to protect a weakened tooth or replace missing ones. Your dentist goes through the options with you first.',
    card: 'Ways to protect a weakened tooth or replace missing ones. Your dentist goes through the options with you first.',
    suits: 'Anyone with a weakened, damaged or missing tooth',
    duration: 'Planned over two or more visits',
    // Not a length, so it is not set beside the clock: the visits are the format.
    short: '',
    format: 'Two or more visits: planning, then fitting',
    who: [ID.helen],
    fees: ESTIMATE,
    body: [
      'Crowns, bridges and dentures are the ways a dentist can protect a weakened tooth or replace one that is missing.',
      '## The options',
      'A crown covers a tooth to protect it. A bridge joins a replacement tooth to its neighbours. A denture replaces several teeth and can be taken out. Your dentist explains which could suit your mouth, and what each involves.',
      '## What happens',
      'The first visit is an examination and a conversation. Later visits take impressions and fit the finished work, with time between them. Your dentist explains each stage beforehand.',
      '## Good to know',
      'Nothing is started until you have the options and an estimate in writing, and have decided. The team books each appointment with you as you go.'
    ]
  }
] as const;

const TEAM: KitCollection = {
  key: 'team',
  settings: {
    name: 'Team',
    singularName: 'Team member',
    route: '/team/',
    kind: 'structured',
    pages: { detail: true, archive: true },
    description: 'The dentists and hygienist at {siteName}, and who sees what.',
    fields: {
      role: { type: 'string', label: 'Role', default: '' },
      specialisms: { type: 'string', label: 'Areas of focus', default: '' },
      days: { type: 'string', label: 'Days in', default: '' },
      credentials: { type: 'string', label: 'Qualifications', default: '', description: 'Written by the practice. Left empty until it is supplied.' },
      bookingLink: { type: 'link', label: 'Appointment link', default: { type: 'none', target: '' } },
      bookingLabel: { type: 'string', label: 'Appointment link words', default: '' },
      order: { type: 'number', label: 'Order', default: 0 }
    },
    archiveSort: { field: 'field.order', direction: 'asc' },
    cardFields: ['role', 'specialisms']
  },
  entryLayout: 'person-entry',
  archiveLayout: 'person-archive',
  entries: PEOPLE.map((p, i) =>
    entry(p.id, {
      title: p.name,
      slug: p.slug,
      excerpt: p.excerpt,
      featuredImage: sampleRef(p.image),
      values: { role: p.role, specialisms: p.specialisms, days: p.days, ...BOOKING, order: i + 1 },
      body: p.body.join('\n\n')
    })
  )
};

const TREATMENTS: KitCollection = {
  key: 'treatments',
  settings: {
    name: 'Treatments',
    singularName: 'Treatment',
    route: '/treatments/',
    kind: 'structured',
    pages: { detail: true, archive: true },
    description: 'The treatments offered at {siteName}: what each involves, how long it takes and who will see you.',
    taxonomies: {
      categories: {
        label: 'Type of care',
        terms: {
          prevention: { label: 'Check-ups and prevention' },
          repairs: { label: 'Repairing teeth' },
          replacing: { label: 'Crowns, bridges and dentures' }
        }
      }
    },
    fields: {
      suits: { type: 'string', label: 'Who it suits', default: '' },
      duration: { type: 'string', label: 'How long it takes', default: '' },
      format: { type: 'string', label: 'Format', default: '' },
      location: { type: 'string', label: 'Where', default: '' },
      practitioner: { type: 'reference', label: 'Who will see you', collection: 'team', multiple: true, default: [], description: 'The dentist or hygienist, from the Team.' },
      fee: { type: 'string', label: 'Fee', default: '', description: 'The fee, or how it is set when it depends on the treatment.' },
      feeNote: { type: 'string', label: 'Fee note', default: '' },
      feeLink: { type: 'link', label: 'Fees list link', default: { type: 'none', target: '' } },
      feeLinkLabel: { type: 'string', label: 'Fees list link words', default: '' },
      bookingLink: { type: 'link', label: 'Appointment link', default: { type: 'none', target: '' } },
      bookingLabel: { type: 'string', label: 'Appointment link words', default: '' },
      order: { type: 'number', label: 'Order', default: 0 }
    },
    archiveSort: { field: 'field.order', direction: 'asc' },
    cardFields: ['duration', 'practitioner']
  },
  entryLayout: 'service-entry',
  archiveLayout: 'service-archive',
  entries: TREATMENT_LIST.map((t, i) =>
    entry(t.id, {
      title: t.title,
      slug: t.slug,
      terms: { categories: [t.group] },
      excerpt: t.excerpt,
      // No picture: the practice has no photograph that tells one treatment from another (the same room down every
      // row would only push the words aside), so the index reads as a list and each page opens straight on the facts.
      values: {
        suits: t.suits,
        duration: t.duration,
        format: t.format,
        location: 'Ground floor, step-free',
        practitioner: [...t.who],
        ...t.fees,
        ...BOOKING,
        order: i + 1
      },
      body: t.body.join('\n\n')
    })
  )
};

export const DENTAL_KIT: SiteKit = siteKit(
  {
    id: 'solway-dental',
    name: 'Parkside Dental',
    description:
      'For an independent dental practice: leads with new-patient check-ups and a treatment guide, with a page for each treatment and dentist, a new-patients page with fees, and location, hours and an appointment request form.',
    siteTypes: ['business'],
    variation: 'clear-clinic',
    tags: ['dentist', 'dental', 'dental practice', 'dental clinic', 'new patients', 'check-ups', 'hygienist', 'family dentist', 'fees'],
    siteDescription: '{siteName} is an independent dental practice in Linden Green offering check-ups, hygiene visits and dental care for adults and children.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Check-ups and dental care for adults and children at {siteName}, Linden Green.' }, (b) => [
        // 1. The practice, who it is for, where, and the one action: a clean, picture-free opening, the visit card
        //    hanging from the tinted panel. The rooms are shown further down, with the practice.
        b.place(
          'hero.split',
          {
            eyebrow: 'Independent dental practice',
            heading: 'Dental care for adults and children in Linden Green',
            lead: 'New patients start with a check-up at {siteName}, a small practice beside Parkside Gardens. Send a request and the team will get back to you to agree a time.',
            primaryLabel: REQUEST,
            primaryLink: pageLink('location'),
            secondaryLabel: 'What a first visit involves',
            secondaryLink: pageLink('new-patients'),
            facts: rows('fact', [
              { icon: 'map-pin', label: '2 Parkside Terrace' },
              { icon: 'clock', label: '40-minute first visit, 20 for children' },
              { icon: 'accessibility', label: 'Step-free entrance' }
            ]),
            image: sampleImage('dental-welcome')
          },
          { variant: { layout: 'upright' }, overrides: { container: { base: { 'var:copyShare': 6 } } } }
        ),
        // 2. The people who will see you, straight after the opening.
        b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'The people you will see',
          lead: 'Three people look after most visits. You will usually see the same faces each time.',
          focusLabel: 'Sees people for',
          daysLabel: 'In the practice',
          people: PEOPLE.map((p) => ({ id: `person-${p.slug}`, portrait: sampleImage(p.image, `${p.name}, ${p.role.toLowerCase()}, at the practice`), name: p.name, role: p.role, bio: p.how, focus: p.specialisms, days: p.days, credentials: '', linkLabel: `About ${p.name.replace(/^Dr /, '').split(' ')[0]}`, link: entryLink(p.id) }))
        }, { variant: { tone: 'muted' } }),
        // 3. Treatment navigation: the six treatments, each to its own page.
        b.place(
          'features.grid',
          {
            eyebrow: 'Treatments',
            heading: 'Find the care you are looking for',
            lead: 'Each treatment has a page that explains what is involved, how long it takes and who will see you.',
            items: TREATMENT_LIST.map((t) => ({
              id: `care-${t.slug}`,
              icon: t.icon,
              title: t.title,
              description: t.card,
              // The one row a new patient starts from says so, in the field a visitor reads to choose.
              suits: t.id === ID.checkup ? 'Start here if you are new: the first appointment for adults and children.' : '',
              duration: t.short,
              format: t.format,
              linkLabel: 'Read about this treatment',
              link: entryLink(t.id)
            }))
          },
          { variant: { layout: 'list' } }
        ),
        // 4. The new-patient route, as steps, with the facts that go with it.
        b.place(
          'content.steps',
          {
            eyebrow: 'New patients',
            heading: 'What to expect at your first appointment',
            lead: 'Knowing what happens makes the first visit easier. This is how it works here.',
            steps: rows('step', [
              {
                icon: 'send',
                when: 'Before your visit',
                title: 'Send a request',
                description: 'Tell us who the appointment is for and what kind of visit you would like. You do not need to describe symptoms.',
                note: 'Prefer to talk? Call the team.'
              },
              {
                icon: 'calendar-check',
                when: 'When we reply',
                title: 'We agree a time with you',
                description: 'The team gets back to you to agree a time. Nothing is booked until you have heard from us.',
                note: ''
              },
              {
                icon: 'door-open',
                when: 'On the day',
                title: 'Your first visit',
                description: 'You meet your dentist, talk through your teeth and your general health, and have your examination. It is a little longer than a regular check-up.',
                note: 'Allow about 40 minutes, or 20 for a child, and arrive five minutes early.'
              },
              {
                icon: 'clipboard-list',
                when: 'Before you leave',
                title: 'Your plan, explained',
                description: 'Your dentist explains what they found and what the options are, and gives you a written estimate before any treatment starts.',
                note: ''
              }
            ]),
            actionLabel: 'Read the new patient guide',
            actionLink: pageLink('new-patients')
          },
          { variant: { tone: 'muted' } }
        ),
        // 5. The environment: a quiet look at the rooms.
        b.place(
          'content.media',
          {
            eyebrow: 'The practice',
            heading: 'Daylight, plants and no rush',
            body: [
              '{siteName} is on the ground floor of a converted house, with a small waiting area by the window and treatment rooms off a single corridor.',
              'Appointments are booked with time to talk, so you are never hurried out of the chair.'
            ],
            points: rows('point', [{ text: 'Step-free entrance and ground-floor treatment rooms' }, { text: 'A quiet waiting area with a window onto the street' }, { text: 'Appointments planned around the time you need' }]),
            image: sampleImage('dental-surgery'),
            actionLabel: 'How to find us',
            actionLink: pageLink('location'),
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        // 6. Practical visit details: facts beside the map.
        b.place(
          'layout.split',
          {},
          {
            variant: { tone: 'muted', divider: 'none' },
            slots: {
              primary: [
                b.place('block.facts', {
                  heading: 'Visiting the practice',
                  items: rows('detail', [
                    { icon: 'map-pin', label: 'Address', value: `${ADDRESS}`, link: NO_LINK },
                    { icon: 'phone', label: 'Telephone', value: PHONE, link: PHONE_LINK },
                    { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
                    { icon: 'clock', label: 'Opening hours', value: 'Mon to Thu 8:30 am to 5:30 pm, Fri 8:30 am to 4:00 pm', link: NO_LINK },
                    { icon: 'accessibility', label: 'Access', value: 'Step-free entrance and ground-floor rooms', link: NO_LINK }
                  ])
                })
              ],
              secondary: [
                b.place('block.feature', {
                  icon: 'map-pin',
                  image: sampleImage('dental-reception'),
                  title: 'Getting here',
                  badge: '',
                  description: 'Parkside Gardens bus stop is a two-minute walk away, and there is street parking on Parkside Terrace. Arriving five minutes early is plenty.',
                  linkLabel: 'Directions and opening hours',
                  link: pageLink('location')
                })
              ]
            }
          }
        ),
        // 7. The questions people ask first.
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Questions people ask before they come',
          items: rows('faq', [
            {
              question: 'How do I ask for an appointment?',
              answer: [
                'Use the request form on the Location and booking page, or call the practice. Either way, nothing is booked until the team has agreed a time with you.'
              ]
            },
            {
              question: 'Are you taking on new patients?',
              answer: ['Send us a request and say it is for a new patient. The team will tell you what they can offer and when.']
            },
            {
              question: 'What should I bring to my first appointment?',
              answer: ['The new patients page has the full list. In short: your contact details, a list of any medicines you take, and any recent dental letters or X-rays you have.']
            },
            {
              question: 'How much will my treatment cost?',
              answer: [
                'Fees for check-ups and hygiene visits are on the new patients page. For any treatment, your dentist explains the options and gives you a written estimate before work starts.'
              ]
            },
            {
              question: 'I am nervous about the dentist. Can you help?',
              answer: [
                'Tell us when you request your appointment. A first visit can be just a conversation and a look around, and you can ask your dentist to stop at any point.'
              ]
            },
            {
              question: 'What if I need to change or cancel an appointment?',
              answer: ['Please tell us as early as you can, by phone or email, so the time can be offered to someone else.']
            }
          ]),
          structuredData: true
        }),
        // 8. The one action, with the real alternatives beside it.
        b.place(
          'cta.banner',
          {
            eyebrow: 'Appointments',
            heading: 'Ask for an appointment',
            lead: 'Tell us who it is for and what kind of visit you would like. We will get back to you to agree a time.',
            primaryLabel: REQUEST,
            primaryLink: pageLink('location'),
            secondaryLabel: 'Read the new patient guide',
            secondaryLink: pageLink('new-patients'),
            facts: rows('fact', [
              { icon: 'clock', label: 'Monday to Friday' },
              { icon: 'map-pin', label: ADDRESS }
            ]),
            altNote: 'Prefer to talk?',
            altLabel: `Call ${PHONE}`,
            altLink: PHONE_LINK
          }
        )
      ]),

      kitPage({ key: 'new-patients', title: 'New patients', route: '/new-patients/', description: 'What to expect, what to bring and what appointments cost at {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'New patients',
          heading: 'New to {siteName}?',
          lead: 'A short guide to your first visit: how to ask, what happens, what to bring and what appointments cost.',
          facts: [
            { icon: 'clock', label: '40-minute first visit, 20 for children' },
            { icon: 'pound-sterling', label: `${FEE.newPatient} new patient examination` }
          ],
          actionLabel: REQUEST,
          actionLink: pageLink('location')
        }),
        b.place('content.steps', {
          heading: 'How your first visit works',
          lead: 'Four steps, from your request to your plan.',
          steps: rows('step', [
            {
              icon: 'send',
              when: 'Before your visit',
              title: 'Send a request',
              description: 'Use the form on the Location and booking page, or call the practice. Say who the appointment is for and which kind of visit you would like.',
              note: 'There is no need to describe symptoms in the form.'
            },
            {
              icon: 'calendar-check',
              when: 'When we reply',
              title: 'We agree a time with you',
              description: 'The team gets back to you by phone or email. Nothing is booked until you have a confirmed time.',
              note: ''
            },
            {
              icon: 'door-open',
              when: 'On the day',
              title: 'Your first visit',
              description: 'Your dentist asks about your teeth, your general health and anything you would like help with, then examines your teeth, gums and mouth.',
              note: 'Allow about 40 minutes, or 20 for a child. Arrive five minutes early to say hello.'
            },
            {
              icon: 'clipboard-list',
              when: 'Before you leave',
              title: 'Your plan, explained',
              description: 'You are told what was found, what the options are and what each would involve. Any treatment is explained in writing, with an estimate, before it starts.',
              note: ''
            }
          ])
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'Before you come',
            heading: 'What to bring',
            body: ['Not everything is essential, but these help your dentist look after you well from the first visit.'],
            points: rows('point', [
              { text: 'Your name, address, date of birth and a telephone number' },
              { text: 'A list of any medicines you take, and anything you are allergic to' },
              { text: 'Any recent X-rays or letters from your previous dentist' },
              { text: 'Your questions, written down if that helps' }
            ]),
            image: sampleImage('dental-hero'),
            actionLabel: '',
            actionLink: NO_LINK,
            linkLabel: ''
          },
          { variant: { tone: 'muted', layout: 'media-end' } }
        ),
        b.place('pricing.menu', {
          eyebrow: 'Fees',
          heading: 'What appointments cost',
          lead: 'Fees for the visits most people start with. For any treatment, you are given a written estimate before it starts.',
          items: rows('fee', [
            { category: 'Examinations', name: 'New patient examination', description: 'Your first visit, with time to talk.', duration: '40 minutes', qualifier: '', price: FEE.newPatient, tags: '', linkLabel: '', link: NO_LINK },
            { category: 'Examinations', name: 'Routine check-up', description: 'For existing patients.', duration: '20 minutes', qualifier: '', price: FEE.checkup, tags: '', linkLabel: '', link: NO_LINK },
            { category: 'Examinations', name: 'Child’s check-up', description: 'For children under 18.', duration: '20 minutes', qualifier: '', price: FEE.child, tags: '', linkLabel: '', link: NO_LINK },
            { category: 'Hygiene', name: 'Hygiene appointment', description: 'A clean with the hygienist, and advice for home.', duration: '30 minutes', qualifier: '', price: FEE.hygiene, tags: '', linkLabel: '', link: NO_LINK },
            { category: 'Treatment', name: 'Filling', description: 'Priced by the size and place of the filling.', duration: '30 to 60 minutes', qualifier: 'from', price: FEE.fillingFrom, tags: '', linkLabel: '', link: NO_LINK },
            { category: 'Treatment', name: 'Crowns, bridges and dentures', description: 'Quoted in writing after your examination.', duration: '', qualifier: '', price: 'Estimate given', tags: '', linkLabel: '', link: NO_LINK }
          ]),
          note: 'Fees are paid at the end of each visit, by card or cash.'
        }),
        // On the page's own ground, so the note reads as part of the fees above rather than a half-empty band of its own.
        section(
          b,
          'default',
          b.place('block.callout', {
            icon: 'info',
            eyebrow: '',
            heading: 'Tell us what would help',
            text: 'If you are nervous, need step-free access, are bringing a child or would like longer to talk, say so when you ask for your appointment, and the team will plan around it.',
            actionLabel: '',
            actionLink: NO_LINK
          })
        ),
        b.place('cta.banner', {
          eyebrow: 'Ready when you are',
          heading: 'Ask for your first appointment',
          lead: 'Choose the kind of visit you would like and how to reach you. We will get back to you to agree a time.',
          primaryLabel: REQUEST,
          primaryLink: pageLink('location'),
          secondaryLabel: 'See treatments',
          secondaryLink: collectionLink('treatments'),
          facts: rows('fact', [{ icon: 'clock', label: 'Open Monday to Friday' }]),
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'location', title: 'Location and booking', route: '/location/', description: 'Where to find {siteName}, how to get here and how to request an appointment.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Location and booking',
          heading: 'Find us and ask for an appointment',
          lead: 'Send a request and the team will get back to you to agree a time. Prefer to talk? The telephone number and opening hours are just below.',
          actionLabel: 'See opening hours and contact details',
          actionLink: { ...pageLink('location'), anchor: 'contact' }
        }),
        b.place('contact.form', {
          offlinePhone: PHONE,
          offlineEmail: EMAIL,
          heading: 'Request an appointment',
          lead: 'Tell us who the appointment is for and how to reach you. Nothing is booked until we have agreed a time with you.',
          fields: [
            { id: 'field-1', label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
            { id: 'field-2', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
            { id: 'field-3', label: 'Telephone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional. Add it if you would rather we called.' },
            {
              id: 'field-4',
              label: 'Are you already a patient here?',
              name: 'patient-status',
              type: 'choice',
              required: true,
              options: choices('status', ['I am a new patient', 'I am already a patient', 'Not sure'])
            },
            {
              id: 'field-5',
              label: 'What is the appointment for?',
              name: 'appointment-for',
              type: 'select',
              required: true,
              options: choices('kind', [
                'Check-up',
                'Hygiene appointment',
                'Child’s first visit',
                'Filling or repair',
                'Root canal treatment',
                'Crown, bridge or denture',
                'Not sure'
              ])
            },
            {
              id: 'field-6',
              label: 'When suits you best?',
              name: 'preferred-times',
              type: 'checkboxes',
              required: false,
              options: choices('time', ['Weekday mornings', 'Weekday afternoons', 'No preference']),
              hint: ''
            },
            {
              id: 'field-7',
              label: 'Anything the team should know?',
              name: 'message',
              type: 'textarea',
              required: false,
              placeholder: '',
              hint: 'For example, if you would like a longer first visit or need step-free access.'
            }
          ],
          submitLabel: REQUEST,
          note: 'Please do not include symptoms or medical history in this form. The team will ask for what they need when they reply.'
        }),
        b.place(
          'contact.details',
          {
            eyebrow: 'Contact',
            heading: 'Call, email or call in',
            lead: 'The telephone and email are always an alternative to the form.',
            items: rows('method', [
              { icon: 'phone', label: 'Telephone', value: PHONE, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: EMAIL_LINK },
              { icon: 'map-pin', label: 'Address', value: ADDRESS, link: NO_LINK }
            ]),
            hoursLabel: 'Opening hours',
            hours: rows('hours', HOURS),
            directionsLabel: '',
            directionsLink: NO_LINK,
            actionLabel: '',
            actionLink: NO_LINK
          },
          { variant: { tone: 'muted' }, anchor: 'contact' }
        ),
        b.place('layout.split', {}, {
          variant: { divider: 'none' },
          slots: { primary: [b.place(
            'block.facts',
            {
              heading: 'Getting here',
              items: rows('route', [
                { icon: 'accessibility', label: 'Step-free access', value: 'The entrance and treatment rooms are on the ground floor, with a ramp at the front door.', link: NO_LINK },
                { icon: 'bus', label: 'By bus', value: 'Routes stop at Parkside Gardens, a two-minute walk away.', link: NO_LINK },
                { icon: 'car', label: 'By car', value: 'Street parking on Parkside Terrace and in the gardens car park.', link: NO_LINK },
                { icon: 'door-open', label: 'When you arrive', value: 'Come in and say hello at the desk. Arriving five minutes early is plenty.', link: NO_LINK }
              ])
            },
            { variant: { layout: 'grid', tone: 'muted' } }
          )], secondary: [b.place('block.callout', {
            icon: 'info',
            eyebrow: '',
            heading: 'Between appointments',
            text: `If you have a problem between appointments, call the practice during opening hours on ${PHONE} and tell the team it is urgent. Outside opening hours, listen to the answerphone message for what to do. For anything that feels like a medical emergency, contact your local emergency services.`,
            actionLabel: '',
            actionLink: NO_LINK
          })] }
        })
      ])
    ],
    collections: [TEAM, TREATMENTS]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        arrangement: 'below',
        siteName: '{siteName}',
        links: rows('nav', [
          { label: 'Treatments', link: collectionLink('treatments'), sub: false },
          { label: 'New patients', link: pageLink('new-patients'), sub: false },
          { label: 'Team', link: collectionLink('team'), sub: false },
          { label: 'Location and booking', link: pageLink('location'), sub: false }
        ]),
        ctaLabel: REQUEST,
        ctaShortLabel: 'Request',
        ctaLink: pageLink('location'),
        phoneLabel: PHONE,
        phoneLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'An independent dental practice in Linden Green, for adults and children.',
        linksHeading: 'The practice',
        links: rows('link', [
          { label: 'Treatments', link: collectionLink('treatments'), column: '1' },
          { label: 'Team', link: collectionLink('team'), column: '1' },
          { label: 'New patients', link: pageLink('new-patients'), column: '1' },
          { label: 'Location and booking', link: pageLink('location'), column: '1' }
        ]),
        contact: rows('contact', [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: EMAIL_LINK },
          { label: ADDRESS, link: NO_LINK }
        ]),
        hours: rows('hours', [
          { days: 'Monday to Thursday', times: '8:30 am to 5:30 pm' },
          { days: 'Friday', times: '8:30 am to 4:00 pm' },
          { days: 'Saturday and Sunday', times: 'Closed' }
        ]),
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
