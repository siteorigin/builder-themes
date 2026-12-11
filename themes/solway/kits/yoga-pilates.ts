/**
 * The Open Form Studio kit (solway-yoga-pilates): a small yoga and Pilates studio. Beginners come first: Home leads
 * with a welcoming room, a plain route in for newcomers, the five classes with their levels in words, a short list of
 * beginner-friendly sessions, the three teachers, the pass options and the steps of a first class. Everything is
 * informational; no section shows capacity or books a place, and every action is an enquiry to the studio.
 *
 * One source for the lists. The classes, instructors, weekly sessions and passes are collections (their entries are
 * made from yoga-pilates-content.ts), and every section that lists them is connected to its collection (`connect`):
 * Home's class guide and teachers, Home's beginner timetable and the Timetable page's week, the Pricing page's passes and
 * fees. Editing a class, a session or a pass changes it everywhere it appears, and removing a session removes it from
 * every timetable. A session names its class (a reference), so a class cannot be removed while a timetable lists it.
 * Level and format are restated on each session (a connected row reads its own entry's fields, not a referenced
 * entry's), which is the one place the two can drift.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import {
  ADDRESS_TEXT,
  CLASSES,
  CLASS_LIST,
  DAYS,
  EMAIL_LINK,
  EMAIL_TEXT,
  FAQ_ITEMS,
  HOURS,
  INSTRUCTORS,
  INSTRUCTOR_LIST,
  NO_LINK,
  PASSES,
  PASS_LIST,
  PHONE_LINK,
  PHONE_TEXT,
  SESSIONS,
  SESSION_LIST,
  classById,
  dayLabel,
  sessionPlace,
  sessionTitle,
  type Pass
} from './yoga-pilates-content';

const LEVELS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'All levels', label: 'All levels' },
  { value: 'Some experience', label: 'Some experience' }
];
const FORMATS = [
  { value: 'Mat', label: 'Mat' },
  { value: 'Reformer', label: 'Reformer' }
];

type KitEntries = NonNullable<SiteKit['collections']>[number]['entries'];
/**
 * Entries as the collection's `entry.create` operation reads them. A class, an instructor and a session are given an
 * `entryId` so the entries that name them (a class's teachers, a session's class and its link) can be written down.
 */
const asEntries = (rows: unknown[]): KitEntries => rows as KitEntries;

/** Connect one of a placed section's list properties to a collection, in the section's node (builder `listSources`). */
function connect(b: ContentBuilder, id: string, prop: string, connection: Record<string, unknown>): string {
  (b.nodes[id] as unknown as { listSources?: Record<string, unknown> }).listSources = { [prop]: connection };
  return id;
}

/** Plain text rich-text rows, as a feature list. */
const checks = (rows: string[]): string => rows.map((r) => `- [x] ${r}`).join('\n');

const FIRST_CLASS_STEPS = [
  {
    icon: 'message-circle',
    when: 'Before you come',
    title: 'Tell us you are coming',
    description: 'Send an enquiry or call the studio. We will suggest a beginner class that fits your week and confirm a place with you.',
    note: 'Say if you have an injury or anything else you would like the teacher to know.'
  },
  {
    icon: 'door-open',
    when: 'On the day',
    title: 'Arrive ten minutes early',
    description: 'Say hello at the desk. We will show you the changing room and where to leave your bag, and introduce you to the teacher.',
    note: 'Wear comfortable clothes you can move in and bring a water bottle. Mats are provided.'
  },
  {
    icon: 'user',
    when: 'When the class starts',
    title: 'Settle in and ask',
    description: 'Choose a space near the teacher if you like. They explain each shape or movement before you try it, and there is always a gentler way in.',
    note: 'Bare feet or socks on the mat, whichever you prefer.'
  },
  {
    icon: 'heart-handshake',
    when: 'During the class',
    title: 'Move at your own pace',
    description: 'You choose how much to do. Resting is part of every class, and nobody checks that you keep up.',
    note: 'After class, tell us what you thought and we will suggest what to try next.'
  }
];

const FIRST_CLASS_FACTS = [
  { icon: 'map-pin', label: 'Where', value: `${ADDRESS_TEXT}. Step-free entrance from the yard.`, link: NO_LINK },
  { icon: 'clock', label: 'How long', value: 'Classes last 50 to 60 minutes. Arrive ten minutes early the first time.', link: NO_LINK },
  { icon: 'shirt', label: 'What to bring', value: 'Comfortable clothes and a water bottle. Mats, blocks and bolsters are provided.', link: NO_LINK },
  { icon: 'phone', label: 'Questions', value: PHONE_TEXT, link: PHONE_LINK }
];

const classQuery = { collectionId: CLASSES, sort: [{ field: 'entryOrder' }] };
const sessionSort = [{ field: 'field.day' }, { field: 'field.startsAt' }];
const sessionFields = {
  day: 'field.day',
  time: 'field.time',
  title: 'field.studioClass',
  details: 'field.details',
  place: 'field.place',
  level: 'field.level',
  format: 'field.format',
  linkLabel: 'field.linkText',
  link: 'field.link'
};

/** The sessions as manual rows of a timetable section: what it shows if disconnected from the collection. */
const sessionRows = (filter?: (level: string) => boolean) =>
  SESSION_LIST.filter((s) => !filter || filter(classById(s.classId).level)).map((s) => ({
    day: dayLabel(s.day),
    time: s.time,
    title: classById(s.classId).title,
    details: s.details,
    place: sessionPlace(s),
    level: classById(s.classId).level,
    format: classById(s.classId).format,
    linkLabel: 'Class details',
    link: { type: 'entry', target: s.classId }
  }));

const classRows = () =>
  CLASS_LIST.map((c) => ({
    icon: c.icon,
    title: c.title,
    description: c.excerpt,
    suits: c.suits,
    duration: c.duration,
    format: `${c.format} class, ${c.level.toLowerCase()}`,
    linkLabel: 'About this class',
    link: { type: 'entry', target: c.id }
  }));

const teacherRows = () =>
  INSTRUCTOR_LIST.map((i) => ({
    name: i.name,
    role: i.role,
    bio: i.excerpt,
    focus: i.teaches,
    days: i.days,
    credentials: '',
    linkLabel: `About ${i.name.split(' ')[0]}`,
    link: { type: 'entry', target: i.id }
  }));

const passRows = (passes: Pass[]) =>
  passes.map((p) => ({
    name: p.name,
    pricePrefix: '',
    price: p.price,
    period: p.period,
    priceNote: p.priceNote,
    description: p.description,
    badge: '',
    features: checks(p.features),
    actionLabel: p.actionLabel,
    actionLink: pageLink('book')
  }));

const feeRows = () =>
  CLASS_LIST.map((c) => ({
    category: c.format === 'Mat' ? 'Mat classes' : 'Reformer classes',
    name: c.title,
    description: c.excerpt,
    duration: c.duration,
    qualifier: '',
    unit: c.feeQualifier,
    price: c.fee,
    tags: c.level,
    linkLabel: 'About this class',
    link: { type: 'entry', target: c.id }
  }));

export const YOGA_PILATES_KIT: SiteKit = siteKit(
  {
    id: 'solway-yoga-pilates',
    name: 'Open Form Studio',
    description:
      'For a small yoga and Pilates studio: leads with a beginner’s way in, then classes with their levels in plain words, a weekly timetable, instructor profiles, passes and membership pricing and a class enquiry form (no online booking).',
    siteTypes: ['business'],
    tags: ['yoga', 'pilates', 'yoga studio', 'pilates studio', 'reformer', 'classes', 'timetable', 'beginners', 'memberships', 'instructors'],
    variation: 'warm-studio',
    siteDescription:
      '{siteName} is a small yoga and Pilates studio at Linton Yard, with beginner classes, mat and reformer sessions and teachers who explain as they go.',
    pages: [
      kitPage(
        {
          key: 'home',
          title: 'Home',
          route: '/',
          description: 'Small yoga and Pilates classes at Linton Yard, with a gentle way in for beginners. See the classes and the timetable, then enquire about your first class.'
        },
        (b) => {
          const hero = b.place(
            'hero.split',
            {
              eyebrow: 'Yoga and Pilates at Linton Yard',
              heading: 'Small yoga and Pilates classes where beginners are welcome',
              lead: '{siteName} is a neighbourhood studio. Our classes are small, the teachers explain as they go, and every class says plainly who it suits.',
              primaryLabel: 'Enquire about your first class',
              primaryLink: pageLink('book'),
              secondaryLabel: 'See the timetable',
              secondaryLink: pageLink('timetable'),
              facts: [
                { icon: 'map-pin', label: 'Linton Yard' },
                { icon: 'clock', label: '50 to 60 minute classes' },
                { icon: 'users-round', label: 'Mats provided' }
              ],
              image: sampleImage('studio-hero')
            },
            { variant: { frame: 'space', layout: 'media-start' }, overrides: { container: { base: { 'var:copyShare': 6 } }, figure: { desktop: { aspectRatio: '4/3' } } } }
          );
          const newHere = b.place(
            'content.media',
            {
              eyebrow: 'New to yoga or Pilates?',
              heading: 'Start with a foundations class',
              body: [
                'Three of our classes are made for beginners. A teacher takes you through the basics one at a time, says what each movement is for, and shows an easier and a harder way in.',
                'You do not need to be flexible, strong or fit. Come as you are, and tell the teacher anything you would like them to know.'
              ],
              points: [
                { text: 'Foundations yoga, Pilates foundations and Reformer foundations are all for beginners' },
                { text: 'Every class on the timetable is marked Beginner, All levels or Some experience' },
                { text: 'Mats, blocks, bolsters and the reformer equipment are provided' }
              ],
              image: sampleImage('studio-mat'),
              actionLabel: 'What a first class is like',
              actionLink: { type: 'anchor', target: 'first-class' },
              linkLabel: ''
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          );
          const classGuide = connect(
            b,
            b.place('features.grid', {
              eyebrow: 'Classes',
              heading: 'Find a class that suits your experience',
              lead: 'Five classes, on the mat and on the reformer. Each says who it suits, how long it is and what level it expects, in words.',
              suitsLabel: 'Who it suits',
              items: classRows()
            }, { variant: { layout: 'list', tone: 'muted' } }),
            'items',
            {
              query: classQuery,
              fields: {
                icon: 'field.icon',
                title: 'title',
                description: 'excerpt',
                suits: 'field.suits',
                duration: 'field.duration',
                format: 'field.formatLevel',
                linkLabel: 'field.linkText',
                link: 'entryLink'
              }
            }
          );
          const beginnerTimes = connect(
            b,
            b.place(
              'content.schedule',
              {
                eyebrow: 'The timetable',
                heading: 'Beginner classes this week',
                lead: 'Classes repeat every week. These are the beginner sessions; the full timetable shows every class.',
                items: sessionRows((level) => level === 'Beginner'),
                note: 'For information only: it does not show whether a class has space. Enquire through the studio and we will confirm a place with you.',
                actionLabel: 'See the full timetable',
                actionLink: pageLink('timetable')
              },
              { variant: { layout: 'week' } }
            ),
            'items',
            {
              query: { collectionId: SESSIONS, where: [{ field: 'field.level', op: 'eq', value: 'Beginner' }], sort: sessionSort },
              fields: sessionFields
            }
          );
          const teachers = connect(
            b,
            b.place('team.grid', {
              eyebrow: 'Your teachers',
              heading: 'Who you will meet',
              lead: 'Three teachers share the classes. Each one explains as they go and is happy to be asked.',
              focusLabel: 'Teaches',
              daysLabel: 'On the timetable',
              people: teacherRows()
            }),
            'people',
            {
              query: { collectionId: INSTRUCTORS, sort: [{ field: 'entryOrder' }] },
              fields: { name: 'title', role: 'field.role', bio: 'excerpt', focus: 'field.specialisms', days: 'field.days', linkLabel: 'field.linkText', portrait: 'featuredImage', link: 'entryLink' }
            }
          );
          const passes = connect(
            b,
            b.place(
              'pricing.plans',
              {
                eyebrow: 'Passes',
                heading: 'Pay in the way that suits you',
                lead: 'One class to try, ten to use when you can, or a monthly membership. Single-class fees are on the Pricing page.',
                plans: passRows(PASS_LIST)
              },
              { variant: { tone: 'muted' } }
            ),
            'plans',
            {
              query: { collectionId: PASSES, sort: [{ field: 'entryOrder' }] },
              fields: {
                name: 'title',
                price: 'field.price',
                period: 'field.period',
                priceNote: 'field.priceNote',
                description: 'excerpt',
                features: 'field.features',
                actionLabel: 'field.actionLabel',
                actionLink: 'field.actionLink'
              }
            }
          );
          const steps = b.place(
            'content.steps',
            {
              eyebrow: 'Your first class',
              heading: 'What happens when you come for the first time',
              lead: 'Knowing what to expect makes it easier to walk in. This is how a first class goes.',
              steps: FIRST_CLASS_STEPS
            },
            { variant: { layout: 'row' }, anchor: 'first-class' }
          );
          const facts = b.place(
            'layout.section',
            {},
            {
              // Standard spacing on the page's own ground: the panel joins the steps' band above, as on the counselling home.
              variant: {},
              slots: { content: [b.place('block.facts', { heading: 'The practical details', items: FIRST_CLASS_FACTS }, { variant: { layout: 'grid' } })] }
            }
          );
          const closing = b.place('cta.banner', {
            eyebrow: 'Ready when you are',
            heading: 'Ask about your first class',
            lead: 'Tell us a little about you and what you would like to try. We will suggest a class and confirm a place with you.',
            primaryLabel: 'Enquire about classes',
            primaryLink: pageLink('book'),
            secondaryLabel: 'See the timetable',
            secondaryLink: pageLink('timetable'),
            facts: [
              { icon: 'map-pin', label: 'Linton Yard, 8 Orchard Row' },
              { icon: 'clock', label: 'Open Monday to Saturday' }
            ],
            altNote: 'Prefer to talk?',
            altLabel: `Call ${PHONE_TEXT}`,
            altLink: PHONE_LINK
          });
          // The beginner timetable straight after the welcome for newcomers: what a beginner can come to, and when, before the
          // full guide to every class.
          return [hero, newHere, beginnerTimes, classGuide, teachers, passes, steps, facts, closing];
        }
      ),

      kitPage({ key: 'timetable', title: 'Timetable', route: '/timetable/', description: 'The weekly yoga and Pilates timetable at {siteName}, with each class’s level and format.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'The weekly timetable',
          lead: 'Find a day and a time that suits you, then check the level written beside it.',
          facts: [
            { icon: 'clock', label: '50 to 60 minute classes' },
            { icon: 'layers', label: 'Three levels, from complete beginner' }
          ],
          actionLabel: 'About the classes',
          actionLink: collectionLink(CLASSES)
        }),
        connect(
          b,
          b.place('content.schedule', {
            eyebrow: '',
            heading: 'Every class, every week',
            lead: 'Monday to Saturday, in the main studio and the reformer room.',
            items: sessionRows(),
            note: 'This timetable is for information and does not show whether a class has space. To book a place, enquire through the studio and we will confirm it with you.',
            actionLabel: 'Enquire about classes',
            actionStyle: 'primary',
            actionLink: pageLink('book')
          }),
          'items',
          { query: { collectionId: SESSIONS, sort: sessionSort }, fields: sessionFields }
        ),
        b.place(
          'features.grid',
          {
            eyebrow: 'Levels in words',
            heading: 'How we describe a class',
            lead: 'Every class on the timetable carries one of three levels. They mean the same thing wherever you see them.',
            suitsLabel: 'Who it suits',
            items: [
              {
                icon: 'sprout',
                title: 'Beginner',
                description: 'The basics, taught in order, with every movement explained before you try it.',
                suits: 'People who have never done it, or would like to go back to the start.',
                duration: '',
                format: '',
                linkLabel: '',
                link: NO_LINK
              },
              {
                icon: 'users-round',
                title: 'All levels',
                description: 'One class with different versions of each movement, so a mixed room can work together.',
                suits: 'Anyone, new or experienced.',
                duration: '',
                format: '',
                linkLabel: '',
                link: NO_LINK
              },
              {
                icon: 'activity',
                title: 'Some experience',
                description: 'A steadier pace that assumes you know the basics of the method.',
                suits: 'People who have done a few classes and would like more.',
                duration: '',
                format: '',
                linkLabel: '',
                link: NO_LINK
              }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'content.media',
          {
            eyebrow: 'Mat or reformer',
            heading: 'Two ways to do Pilates, one way to begin',
            body: [
              'A mat class uses your own body weight on a mat. A reformer class uses a wooden frame with a sliding carriage and springs, which makes the same movements lighter or harder. Both are taught in small groups, and both have a beginner class.',
              'Not sure which to try? Begin with the mat. Ask us and we will help you choose.'
            ],
            points: [],
            image: sampleImage('studio-reformer'),
            actionLabel: '',
            actionLink: pageLink('book'),
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        // The timetable ends as every other page does, on the one appointment panel, with the number a tap away.
        b.place('cta.banner', {
          eyebrow: 'Not sure where to start?',
          heading: 'Ask which class suits you',
          lead: 'Tell us whether you are new to it and which days suit you, and we will suggest a class to begin with.',
          primaryLabel: 'Enquire about classes',
          primaryLink: pageLink('book'),
          secondaryLabel: '',
          facts: [
            { icon: 'calendar', label: 'Change a class with twelve hours’ notice' }
          ],
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Passes, memberships and single-class fees at {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'Passes and fees',
          lead: 'What each option costs and what it includes. Fees are stated in full, and nothing here is a booking.',
          facts: [
            { icon: 'pound-sterling', label: `First beginner class ${PASS_LIST[0].price}` },
            { icon: 'layers', label: 'A reformer class counts as two on a pass' }
          ],
          // The passes start just under this card, so its next step is the enquiry, not a jump down the page.
          actionLabel: 'Ask which option suits you',
          actionLink: pageLink('book')
        }),
        connect(
          b,
          b.place('pricing.plans', {
            eyebrow: 'Passes',
            heading: 'Pay in the way that suits you',
            lead: 'Try one class, buy ten to use when you can, or join for the month.',
            plans: passRows(PASS_LIST)
          }, { anchor: 'passes' }),
          'plans',
          {
            query: { collectionId: PASSES, sort: [{ field: 'entryOrder' }] },
            fields: {
              name: 'title',
              price: 'field.price',
              period: 'field.period',
              priceNote: 'field.priceNote',
              description: 'excerpt',
              features: 'field.features',
              actionLabel: 'field.actionLabel',
              actionLink: 'field.actionLink'
            }
          }
        ),
        connect(
          b,
          b.place(
            'pricing.menu',
            {
              eyebrow: 'Single classes',
              heading: 'The fee for each class',
              lead: 'What one class costs, by class, with its length and level.',
              items: feeRows(),
              note: 'A mat class counts as one on a pass or membership, a reformer class as two.'
            },
            { variant: { tone: 'muted' } }
          ),
          'items',
          {
            query: classQuery,
            fields: {
              name: 'title',
              description: 'excerpt',
              duration: 'field.duration',
              unit: 'field.feeNote',
              price: 'field.fee',
              tags: 'field.level',
              category: 'field.formatGroup',
              linkLabel: 'field.linkText',
              link: 'entryLink'
            }
          }
        ),
        b.place('cta.banner', {
          eyebrow: 'Not sure which?',
          heading: 'Ask us which suits you',
          lead: 'Tell us how often you would like to come and whether you are new to it, and we will suggest where to begin.',
          primaryLabel: 'Enquire about classes',
          primaryLink: pageLink('book'),
          secondaryLabel: '',
          facts: [
            { icon: 'credit-card', label: 'Pay at the studio' },
            { icon: 'calendar', label: 'Change a class with twelve hours’ notice' }
          ],
          altNote: 'Prefer to talk?',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'book', title: 'Enquire', route: '/book/', description: 'Enquire about a class at {siteName}, or call or visit.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Enquire',
          heading: 'Enquire about classes',
          lead: 'Tell us what you would like to try and we will suggest a class and confirm a place with you. You can also call or call in.'
        }),
        b.place('contact.form', {
          offlinePhone: PHONE_TEXT,
          offlineEmail: EMAIL_TEXT,
          eyebrow: '',
          heading: 'Send us an enquiry',
          lead: 'A few details and we will get back to you by email or phone with a class and a time. New to it? Say so, and we will start you gently.',
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
            { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional. Add it if you would rather we called.' },
            {
              label: 'What would you like to try?',
              name: 'interest',
              type: 'choice',
              required: false,
              options: [
                { label: 'Yoga', value: 'yoga' },
                { label: 'Pilates on the mat', value: 'pilates-mat' },
                { label: 'Pilates on the reformer', value: 'pilates-reformer' },
                { label: 'Not sure, please suggest', value: 'not-sure' }
              ]
            },
            {
              label: 'Your experience',
              name: 'experience',
              type: 'choice',
              required: false,
              options: [
                { label: 'New to it', value: 'new' },
                { label: 'Some experience', value: 'some' },
                { label: 'Regular practice', value: 'regular' }
              ]
            },
            { label: 'Anything we should know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: '' }
          ],
          submitLabel: 'Send enquiry',
          successMessage: 'Thank you. We have your enquiry and will be in touch about your first class.',
          errorMessage: 'Your enquiry was not sent. Please try again, or call or email us.',
          note: 'Please do not include medical details here. Tell the teacher in person, or ask us when we reply.'
        }),
        b.place(
          'contact.details',
          {
            eyebrow: '',
            heading: 'Call, email or call in',
            lead: 'The front desk is open when classes run. Ring if you would rather talk it through.',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE_TEXT, link: PHONE_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL_TEXT, link: EMAIL_LINK },
              { icon: 'map-pin', label: 'Address', value: ADDRESS_TEXT, link: NO_LINK }
            ],
            hoursLabel: 'Opening hours',
            hours: HOURS.map((h) => ({ day: h.day, time: h.time }))
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Questions people ask before they come',
          items: FAQ_ITEMS.map((f) => ({ question: f.question, answer: f.answer }))
        })
      ])
    ],
    collections: [
      {
        key: INSTRUCTORS,
        entryLayout: 'person-entry',
        archiveLayout: 'person-archive',
        settings: {
          name: 'Instructors',
          singularName: 'Instructor',
          route: '/instructors/',
          kind: 'structured',
          pages: { detail: true, archive: true },
          termArchives: false,
          fields: {
            role: { type: 'string', label: 'Role', default: '' },
            specialisms: { type: 'string', label: 'Classes taught', default: '' },
            days: { type: 'string', label: 'Days on the timetable', default: '' },
            linkText: { type: 'string', label: 'Link words', description: 'The words of the link to this instructor, such as About Freya.', default: '' },
            credentials: { type: 'string', label: 'Qualifications', description: 'Owner-supplied. Shown only when filled in.', default: '' },
            bookingLink: { type: 'link', label: 'Next step', default: { type: 'page', target: '@page:book' } },
            bookingLabel: { type: 'string', label: 'Next step words', default: 'Enquire about classes' }
          },
          cardFields: ['role', 'specialisms']
        },
        inMenu: false,
        entries: asEntries(INSTRUCTOR_LIST.map((i, n) => ({
          entryId: i.id,
          title: i.name,
          draft: false,
          publishedAt: `2026-01-${String(20 - n).padStart(2, '0')}`,
          excerpt: i.excerpt,
          featuredImage: sampleRef(i.picture),
          values: { role: i.role, specialisms: i.teaches, days: i.days, linkText: `About ${i.name.split(' ')[0]}` },
          body: i.body.join('\n\n')
        })))
      },
      {
        key: CLASSES,
        entryLayout: 'service-entry',
        archiveLayout: 'service-archive',
        settings: {
          name: 'Classes',
          singularName: 'Class',
          route: '/classes/',
          kind: 'structured',
          pages: { detail: true, archive: true },
          termArchives: false,
          fields: {
            icon: { type: 'string', label: 'Icon', description: 'A line icon name, shown on a class panel that has no picture.', default: '' },
            discipline: { type: 'enum', label: 'Discipline', default: 'Yoga', options: [{ value: 'Yoga', label: 'Yoga' }, { value: 'Pilates', label: 'Pilates' }] },
            format: { type: 'enum', label: 'Format', default: 'Mat', options: FORMATS },
            level: { type: 'enum', label: 'Level', default: 'All levels', options: LEVELS },
            duration: { type: 'string', label: 'Duration', default: '60 minutes' },
            formatLevel: { type: 'string', label: 'Format and level in words', default: 'Mat class' },
            formatGroup: { type: 'string', label: 'Fee group', default: 'Mat classes', description: 'The heading its fee sits under on the Pricing page.' },
            suits: { type: 'string', label: 'Who it suits', default: '' },
            location: { type: 'string', label: 'Where', default: 'Main studio' },
            bring: { type: 'string', label: 'What to bring and wear', default: '' },
            practitioner: { type: 'reference', label: 'Taught by', collection: INSTRUCTORS, multiple: true, default: [] },
            fee: { type: 'string', label: 'Fee for one class', default: '' },
            feeNote: { type: 'string', label: 'Fee note', default: 'per class' },
            feeLink: { type: 'link', label: 'Fees link', default: { type: 'none', target: '' } },
            feeLinkLabel: { type: 'string', label: 'Fees link words', default: '' },
            bookingLink: { type: 'link', label: 'Next step', default: { type: 'page', target: '@page:book' } },
            bookingLabel: { type: 'string', label: 'Next step words', default: 'Enquire about this class' },
            linkText: { type: 'string', label: 'Link text on lists', default: 'About this class' }
          },
          cardFields: ['level', 'format', 'duration']
        },
        inMenu: false,
        entries: asEntries(CLASS_LIST.map((c, n) => ({
          entryId: c.id,
          title: c.title,
          draft: false,
          publishedAt: `2026-01-${String(20 - n).padStart(2, '0')}`,
          excerpt: c.excerpt,
          featuredImage: sampleRef(c.picture),
          values: {
            icon: c.icon,
            discipline: c.discipline,
            format: c.format,
            level: c.level,
            duration: c.duration,
            formatLevel: `${c.format} class, ${c.level.toLowerCase()}`,
            formatGroup: c.format === 'Mat' ? 'Mat classes' : 'Reformer classes',
            suits: c.suits,
            location: `${c.room}, Linton Yard`,
            bring: c.bring,
            practitioner: c.instructors,
            fee: c.fee,
            feeNote: c.feeQualifier,
            // The trial price is named where it applies, so a beginner can tell it from the drop-in fee.
            feeLink: pageLink('pricing'),
            feeLinkLabel: c.level === 'Beginner' ? `First class ${PASS_LIST[0].price}: see passes` : 'See passes and memberships'
          },
          body: c.body.join('\n\n')
        })))
      },
      {
        key: SESSIONS,
        settings: {
          name: 'Sessions',
          singularName: 'Session',
          kind: 'structured',
          hasBody: false,
          pages: { detail: false, archive: false },
          description: 'The weekly timetable: one entry for each time a class runs.',
          fields: {
            studioClass: { type: 'reference', label: 'Class', collection: CLASSES, default: '' },
            day: { type: 'enum', label: 'Day', default: '1', options: DAYS },
            startsAt: { type: 'string', label: 'Starts at (24-hour, such as 18:15)', description: 'Orders the day’s sessions.', default: '09:00' },
            time: { type: 'string', label: 'Time as shown', description: 'The time as visitors read it, such as 6:15–7:10 pm.', default: '9:00–10:00 am' },
            details: { type: 'string', label: 'Teacher or note', default: '' },
            place: { type: 'string', label: 'Room', default: 'Main studio' },
            level: { type: 'enum', label: 'Level', default: 'All levels', options: LEVELS },
            format: { type: 'enum', label: 'Format', default: 'Mat', options: FORMATS },
            link: { type: 'link', label: 'Link to the class', default: NO_LINK },
            linkText: { type: 'string', label: 'Link text', default: 'Class details' }
          }
        },
        inMenu: false,
        entries: asEntries(SESSION_LIST.map((s, n) => {
          const c = classById(s.classId);
          return {
            title: sessionTitle(s),
            draft: false,
            publishedAt: `2026-02-${String(20 - n).padStart(2, '0')}`,
            values: {
              studioClass: c.id,
              day: s.day,
              startsAt: s.startsAt,
              time: s.time,
              details: s.details,
              place: sessionPlace(s),
              level: c.level,
              format: c.format,
              link: { type: 'entry', target: c.id }
            }
          };
        }))
      },
      {
        key: PASSES,
        settings: {
          name: 'Passes',
          singularName: 'Pass',
          kind: 'structured',
          pages: { detail: false, archive: false },
          hasBody: false,
          description: 'The pass and membership options shown on Home and Pricing.',
          fields: {
            price: { type: 'string', label: 'Price', default: '' },
            period: { type: 'string', label: 'What the price covers', default: '' },
            priceNote: { type: 'string', label: 'Note beside the price', default: '' },
            features: { type: 'richtext', label: 'What it includes', default: [] },
            actionLabel: { type: 'string', label: 'Action label', default: 'Enquire about this option' },
            actionLink: { type: 'link', label: 'Action link', default: { type: 'page', target: '@page:book' } }
          }
        },
        inMenu: false,
        entries: asEntries(PASS_LIST.map((p, n) => ({
          title: p.name,
          draft: false,
          publishedAt: `2026-03-${String(20 - n).padStart(2, '0')}`,
          excerpt: p.description,
          values: {
            price: p.price,
            period: p.period,
            priceNote: p.priceNote,
            features: checks(p.features),
            actionLabel: p.actionLabel,
            actionLink: pageLink('book')
          }
        })))
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Classes', link: collectionLink(CLASSES), sub: false },
          { label: 'Timetable', link: pageLink('timetable'), sub: false },
          { label: 'Instructors', link: collectionLink(INSTRUCTORS), sub: false },
          { label: 'Pricing', link: pageLink('pricing'), sub: false }
        ],
        ctaLabel: 'Enquire about classes',
        ctaShortLabel: 'Enquire',
        ctaLink: pageLink('book'),
        phoneLabel: PHONE_TEXT,
        phoneLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Small yoga and Pilates classes at Linton Yard, with a gentle way in for beginners.',
        links: [
          { label: 'Classes', link: collectionLink(CLASSES), column: '1' },
          { label: 'Timetable', link: pageLink('timetable'), column: '1' },
          { label: 'Instructors', link: collectionLink(INSTRUCTORS), column: '1' },
          { label: 'Pricing', link: pageLink('pricing'), column: '1' },
          { label: 'Enquire', link: pageLink('book'), column: '1' }
        ],
        contact: [
          { label: PHONE_TEXT, link: PHONE_LINK },
          { label: EMAIL_TEXT, link: EMAIL_LINK },
          { label: ADDRESS_TEXT, link: NO_LINK }
        ],
        hours: HOURS.map((h) => ({ days: h.day, times: h.time })),
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
