/**
 * The Open Form Studio kit (solway-yoga-pilates): a small yoga and Pilates studio. Beginners come first: Home leads
 * with a welcoming room, a plain route in for newcomers, the five classes with their levels in words, a short list of
 * beginner-friendly sessions, three teachers and a first class unrolled on a mat. About shows the rooms and a
 * checklist, Contact shows the entrance and hours, and FAQs covers choosing, paying for and moving a class.
 *
 * The guide, roster, timetables, enquiry suggestions, price cards and drop-in fees read their own collections. A
 * session names its class by link and repeats the class title, format and level so the timetable can filter them.
 * The pass drawing and trial notes use the starter figures. Update these when changing the corresponding prices.
 * A timetable is a regular week. Only the studio confirms a place.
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

const ENQUIRY = { ...pageLink('book'), anchor: 'ask' };

const FIRST_CLASS_STEPS = [
  { when: 'Ten minutes before', title: 'Come in, shoes off', description: 'Your teacher will meet you and find you a mat. Everything you need is here.', note: '' },
  { when: 'To begin', title: 'Meet your teacher', description: 'Say it’s your first time. You can ask for a quiet word before the class starts.', note: '' },
  { when: 'For most of the class', title: 'Move at your pace', description: 'Your teacher shows a few ways to try each movement. Resting counts as joining in.', note: '' },
  { when: 'At the end', title: 'Lie down', description: 'A few quiet minutes with nothing to do. Then stay and ask us anything.', note: '' }
];

const FIRST_CLASS_FACTS = [
  { icon: 'map-pin', label: 'Where', value: `${ADDRESS_TEXT}. Step-free entrance from the yard.`, link: pageLink('contact') },
  { icon: 'clock', label: 'How long', value: 'Classes last 50 to 60 minutes. Arrive ten minutes early the first time.', link: NO_LINK },
  { icon: 'shirt', label: 'What to bring', value: 'Comfortable clothes and a water bottle. Mats, blocks and bolsters are provided.', link: NO_LINK },
  { icon: 'phone', label: 'Questions', value: PHONE_TEXT, link: PHONE_LINK }
];

const classQuery = { collectionId: CLASSES, sort: [{ field: 'entryOrder' }] };
const sessionSort = [{ field: 'field.day' }, { field: 'field.startsAt' }];
const sessionFields = {
  day: 'field.day',
  time: 'field.time',
  title: 'field.classTitle',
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
    fee: c.fee,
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
    actionLink: ENQUIRY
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
      'A beginner-friendly yoga and Pilates studio with a room tour, class guide, weekly timetable, teachers, first class checklist and pass calculator. The enquiry form suggests times from the timetable.',
    siteTypes: ['business'],
    tags: ['yoga', 'pilates', 'yoga studio', 'pilates studio', 'reformer', 'classes', 'timetable', 'beginners', 'memberships', 'instructors'],
    variation: 'first-light',
    sampleSiteName: 'Open Form Studio',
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
            'hero.sentence',
            {
              before: 'Resting counts',
              after: 'as joining in.',
              title: 'Yoga and Pilates at Linton Yard',
              lead: 'Small classes where beginners are welcome, and every class lists its level.',
              image: sampleImage('studio-rest'),
              primaryLabel: 'Enquire about your first class',
              primaryLink: pageLink('book'),
              secondaryLabel: 'See the timetable',
              secondaryLink: pageLink('timetable')
            },
            { variant: { layout: 'lying', tone: 'inverse' } }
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
                { text: 'Every class lists its level and how long it lasts' },
                { text: 'Mats, blocks, bolsters and the reformer equipment are provided' }
              ],
              image: sampleImage('studio-tea'),
              actionLabel: 'What a first class is like',
              actionLink: { type: 'anchor', target: 'first-class' },
              linkLabel: 'Look around the studio',
              link: pageLink('about')
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          );
          const classGuide = connect(
            b,
            b.place('features.grid', {
              eyebrow: 'Classes',
              heading: 'Find a class that suits your experience',
              lead: 'On the mat or the reformer. Prices are for a single drop-in class. If you’re new, look for Beginner.',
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
                fee: 'field.fee',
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
                lead: 'These sessions are open to complete beginners. See the full week for all our classes.',
                filterBy: 'format',
                allLabel: 'Any format',
                items: sessionRows((level) => level === 'Beginner'),
                note: 'Ask the studio about a place. We’ll confirm it with you.',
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
            }, { variant: { layout: 'centered' } }),
            'people',
            {
              query: { collectionId: INSTRUCTORS, sort: [{ field: 'entryOrder' }] },
              fields: { name: 'title', role: 'field.role', bio: 'excerpt', focus: 'field.specialisms', days: 'field.days', linkLabel: 'field.linkText', portrait: 'featuredImage', link: 'entryLink' }
            }
          );
          const steps = b.place(
            'content.visit',
            {
              heading: 'Your first hour on the mat',
              lead: '',
              steps: FIRST_CLASS_STEPS
            },
            { variant: { layout: 'mat', tone: 'inverse' }, anchor: 'first-class' }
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
            primaryLink: ENQUIRY,
            secondaryLabel: 'See the timetable',
            secondaryLink: pageLink('timetable'),
            facts: [
              { icon: 'map-pin', label: ADDRESS_TEXT },
              { icon: 'pound-sterling', label: `First beginner class ${PASS_LIST[0].price}` }
            ],
            altNote: 'Or talk to the desk',
            altLabel: `Call ${PHONE_TEXT}`,
            altLink: PHONE_LINK
          }, { variant: { layout: 'centered' } });
          // The beginner timetable straight after the welcome for newcomers: what a beginner can come to, and when, before the
          // full guide to every class.
          return [hero, newHere, beginnerTimes, classGuide, teachers, steps, facts, closing];
        }
      ),

      kitPage({ key: 'timetable', title: 'Timetable', route: '/timetable/', description: 'The weekly yoga and Pilates timetable at {siteName}, with each class’s level and format.' }, (b) => [
        connect(
          b,
          b.place('content.schedule', {
            eyebrow: '',
            heading: 'The weekly timetable',
            emptyMessage: 'No classes are listed this week. Ask the studio about our next dates.',
            headingLevel: 'h1',
            lead: 'Classes last 50 to 60 minutes. Look for the Beginner label if this is your first time.',
            filterBy: 'level',
            allLabel: 'All classes',
            items: sessionRows(),
            markedLevel: 'Beginner',
            note: 'This is our regular week. Ask us to check availability and confirm your place.',
            actionLabel: 'Enquire about classes',
            actionStyle: 'primary',
            actionLink: ENQUIRY
          }, { variant: { layout: 'board' } }),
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
                fee: '',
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
                fee: '',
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
                fee: '',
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
            actionLabel: 'Look around both rooms',
            actionLink: pageLink('about'),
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
          primaryLink: ENQUIRY,
          secondaryLabel: '',
          facts: [
            { icon: 'calendar', label: 'Change a class with twelve hours’ notice' }
          ],
          altNote: 'Or talk to the desk',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        }, { variant: { layout: 'centered' } })
      ]),

      kitPage({ key: 'pricing', title: 'Pricing', route: '/pricing/', description: 'Passes, memberships and single-class fees at {siteName}.' }, (b) => [
        // A reformer class uses two of a pass, which is hard to say and easy to see: ten marks, dealt again as you choose.
        b.place('pricing.pass', {
          heading: 'Ten credits, your own mix',
          headingLevel: 'h1',
          lead: 'A mat class uses one credit and a reformer class uses two. Mix them as you like over three months.',
          total: 10,
          firstOne: 'mat class',
          firstMany: 'mat classes',
          secondOne: 'reformer class',
          secondMany: 'reformer classes',
          secondCost: 2,
          secondCount: 2,
          question: 'How many on the reformer?',
          price: PASS_LIST[1].price,
          terms: PASS_LIST[1].period,
          actionLabel: PASS_LIST[1].actionLabel,
          actionLink: ENQUIRY
        }, { variant: { tone: 'opening' } }),
        connect(
          b,
          b.place('pricing.plans', {
            eyebrow: '',
            heading: 'How often would you like to come?',
            lead: 'Try a class, choose a pass or take a regular place each month. We check availability for every visit.',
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
              lead: 'Drop in without a pass. Each price is for one visit.',
              items: feeRows(),
              note: 'Using a pass or membership? Allow one credit for a mat class and two for a reformer class.'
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
          primaryLink: ENQUIRY,
          secondaryLabel: '',
          facts: [
            { icon: 'credit-card', label: 'Pay at the studio' },
            { icon: 'calendar', label: 'Change a class with twelve hours’ notice' }
          ],
          altNote: 'Or talk to the desk',
          altLabel: `Call ${PHONE_TEXT}`,
          altLink: PHONE_LINK
        }, { variant: { layout: 'centered' } })
      ]),

      kitPage({ key: 'about', title: 'About the studio', route: '/about/', description: 'Look around the two rooms at {siteName}, meet the teachers and see what to bring to Linton Yard.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About the studio',
          heading: 'We keep the last few minutes free.',
          lead: 'For lying down, for asking the question you thought of halfway through, or simply for taking your time getting up.',
          image: sampleImage('studio-hero'),
          actionLabel: 'Meet the teachers',
          actionLink: collectionLink(INSTRUCTORS)
        }, { variant: { layout: 'media-start', tone: 'opening' } }),
        b.place('content.steps-media', {
          eyebrow: 'Look around',
          heading: 'Two rooms off a little yard',
          lead: 'Freya, Daniel and Marisol teach yoga and Pilates here, in groups small enough to learn everyone’s name.',
          steps: [
            { title: 'The main studio', description: 'Yoga and mat Pilates share this room. Pick a spot by the window or stay near the door. Your teacher will help you set up.', note: 'Mats, blocks and blankets are here.', image: sampleImage('studio-space') },
            { title: 'The reformer room', description: 'A row of wooden frames with springs and sliding carriages. Daniel explains each part before anyone gets on.', note: 'Ask about Reformer foundations for a first visit.', image: sampleImage('studio-reformer') },
            { title: 'After class', description: 'We make tea. Some people stay for a chat, others roll up their mats and head straight out.', note: 'There’s time for a quiet word with your teacher, too.', image: sampleImage('studio-tea') }
          ]
        }),
        b.place('content.rest', {
          heading: 'A rest can last a whole pose.',
          text: 'Nobody’s counting how many you do. Take the time you need and join back in when you’re ready.'
        }, { variant: { tone: 'inverse' } }),
        b.place('content.checklist', {
          eyebrow: 'Your first class',
          heading: 'What to bring',
          lead: 'Tick off what you need. This list is just for you.',
          items: [
            { title: 'Your class confirmation', note: 'Check the day, time and room in our reply before you set out.' },
            { title: 'Clothes you can move in', note: 'There’s a changing room and a place to leave your things.' },
            { title: 'A water bottle', note: 'You can fill it at the studio.' },
            { title: 'Grip socks for the reformer', note: 'Bring a pair if you have them. There are pairs for sale at reception.' }
          ],
          note: 'Leave your mat at home if you like. There’s one here for you.'
        }, { anchor: 'first-class' }),
        b.place('cta.banner', {
          eyebrow: 'Linton Yard',
          heading: 'See a room before you try a class',
          lead: 'Get in touch and we’ll find a quiet time between classes to show you round.',
          primaryLabel: 'Contact the studio',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'First class questions',
          secondaryLink: pageLink('faqs'),
          facts: [{ icon: 'map-pin', label: ADDRESS_TEXT }, { icon: 'accessibility', label: 'Step-free from the yard' }],
          altNote: 'Or ring us',
          altLabel: PHONE_TEXT,
          altLink: PHONE_LINK
        }, { variant: { layout: 'centered' } })
      ]),

      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Choosing your first yoga or Pilates class, what to wear and how to enquire, use a pass or change a class at {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Studio questions',
          heading: 'Do I need to touch my toes?',
          lead: 'No. Your hands can rest on your knees, a block or a chair. The teacher will show you a few ways to begin.',
          image: sampleImage('studio-detail'),
          actionLabel: 'What to bring',
          actionLink: { ...pageLink('about'), anchor: 'first-class' }
        }, { variant: { layout: 'split' } }),
        b.place('faq.list', {
          heading: 'Before your first class',
          items: FAQ_ITEMS,
          startingState: 'first',
          actionLabel: 'Find a time',
          actionLink: pageLink('timetable')
        }),
        b.place('faq.list', {
          heading: 'Paying for classes',
          items: [
            { question: 'Can I try one class?', answer: [`Yes. Your first Beginner class is ${PASS_LIST[0].price}, including Reformer foundations. Ask us for a trial place and pay at the studio.`] },
            { question: 'How far does a pass go?', answer: ['A pass has ten credits. A mat class uses one and a reformer class uses two. For example, six mat classes and two reformer classes use all ten credits. Use them within three months.'] },
            { question: 'Can I bring a friend on my pass?', answer: ['Ask us first so we can check for two places. We’ll confirm both names and how many credits the visit will use.'] },
            { question: 'How do I pause my membership?', answer: ['Contact the desk with the dates you have in mind. We’ll confirm when your classes will resume. To stop a monthly membership, give us a month’s notice.'] }
          ],
          actionLabel: 'Work out your mix of classes',
          actionLink: pageLink('pricing')
        }, { variant: { tone: 'muted' } }),
        b.place('contact.booking', {
          heading: 'Where to start',
          items: [
            { title: 'I know my class', icon: 'calendar', heading: 'Ask for a place', text: 'Tell us which day and time you’d like. We’ll check and get back to you.', note: 'Wait for our reply before coming in.', actionLabel: 'Make an enquiry', actionLink: ENQUIRY },
            { title: 'I’d like some help', icon: 'phone', heading: 'Talk it through with the desk', text: 'Tell us what you enjoy and when you’re free. We can help you choose a class.', note: 'Open Monday to Saturday.', actionLabel: `Call ${PHONE_TEXT}`, actionLink: PHONE_LINK },
            { title: 'I’m changing a class', icon: 'mail', heading: 'Let the studio know', text: 'Send us your name, the original class and the day you’d like to move to.', note: 'Please give at least twelve hours’ notice.', actionLabel: 'Email the studio', actionLink: EMAIL_LINK }
          ]
        }, { anchor: 'start' })
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Studio hours, directions through Linton Yard and ways to reach {siteName} about a class or a visit.' }, (b) => [
        b.place('contact.details', {
          eyebrow: 'Contact',
          heading: 'Find us in Linton Yard',
          headingLevel: 'h1',
          lead: 'Look for the arch at 8 Orchard Row. Go through to the yard and take the glass door on the left.',
          items: [
            { icon: 'phone', label: 'Phone', value: PHONE_TEXT, link: PHONE_LINK },
            { icon: 'mail', label: 'Email', value: EMAIL_TEXT, link: EMAIL_LINK },
            { icon: 'map-pin', label: 'Studio', value: ADDRESS_TEXT, link: NO_LINK }
          ],
          hoursLabel: 'Studio hours',
          hours: HOURS,
          image: sampleImage('studio-space'),
          actionLabel: 'Ask for a place',
          actionLink: ENQUIRY,
          actionStyle: 'primary'
        }, { variant: { layout: 'panel' } }),
        b.place('layout.section', {}, {
          variant: { tone: 'muted' },
          slots: { content: [b.place('block.facts', {
            heading: 'When you arrive',
            items: [
              { icon: 'clock', label: 'For a first class', value: 'Come ten minutes early. We’ll show you around before everyone settles in.', link: NO_LINK },
              { icon: 'accessibility', label: 'From the street', value: 'The entrance is step-free from the yard. Call ahead if you’d like someone to meet you at the arch.', link: NO_LINK },
              { icon: 'door-open', label: 'At the desk', value: 'Tell us your name and which class you’re here for. We’ll point you to the right room.', link: NO_LINK },
              { icon: 'shirt', label: 'Before you start', value: 'There’s a changing room and space for shoes and bags inside.', link: NO_LINK }
            ]
          }, { variant: { layout: 'grid' } })] }
        }),
        b.place('cta.banner', {
          eyebrow: 'Change of plan',
          heading: 'Need to move a class?',
          lead: 'Please call or email at least twelve hours before it starts. We’ll check the other times with you.',
          primaryLabel: 'Email the studio',
          primaryLink: EMAIL_LINK,
          altLabel: PHONE_TEXT,
          altLink: PHONE_LINK,
          altNote: 'Or call the desk',
          facts: []
        }, { variant: { tone: 'default', layout: 'phone' } })
      ]),

      kitPage({ key: 'book', title: 'Enquire', route: '/book/', description: 'Enquire about a class at {siteName}, or call or visit.' }, (b) => [
        // Booking a class is knowing which one and which day, so the week is turned round: each class, and when it runs.
        connect(
          b,
          b.place('content.schedule', {
            eyebrow: '',
            heading: 'Which class, and which day?',
            emptyMessage: 'New dates are coming. Tell us which days suit you and we’ll be in touch.',
            headingLevel: 'h1',
            lead: `Choose a class and day, then ask below or call ${PHONE_TEXT}. We’ll check for a place and confirm with you.`,
            items: sessionRows(),
            markedLevel: 'Beginner',
            filterBy: 'day',
            allLabel: 'Whole week',
            note: '',
            actionLabel: 'Ask for a place',
            actionStyle: 'primary',
            actionLink: ENQUIRY
          }, { variant: { layout: 'classes', tone: 'muted' } }),
          'items',
          { query: { collectionId: SESSIONS, sort: sessionSort }, fields: sessionFields }
        ),
        // The same sessions as the board. A visitor can also type a different day or ask us to suggest a class.
        connect(
          b,
          b.place('contact.form', {
            privacyNotice: 'The studio uses your details to reply about a class and confirm a place with you.',
            offlinePhone: PHONE_TEXT,
            offlineEmail: EMAIL_TEXT,
            offlineMessage: 'Please call or email the studio for a place while the form is unavailable.',
            eyebrow: '',
            heading: 'Ask for a place',
            headingLevel: 'h2',
            lead: 'Name a class and a day, or give us a time and we’ll suggest a class. We reply by email or phone.',
            showSuggestions: true,
            suggestFor: 'session',
            suggestions: sessionRows().map(({ day, title, time }) => ({ before: day, title, after: time })),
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
              { label: 'Which class and day suit you?', name: 'session', type: 'text', required: false, hint: 'Choose a suggestion or write your own answer. A day and time are enough.' }
            ],
            submitLabel: 'Send enquiry',
            successMessage: 'Thank you. We’ll check for a place and contact you to confirm.',
            errorMessage: 'Your enquiry was not sent. Please try again, or call or email us.',
            note: 'Please do not include medical details here. Tell the teacher in person, or ask us when we reply.'
          }, { anchor: 'ask' }),
          'suggestions',
          { query: { collectionId: SESSIONS, sort: sessionSort }, fields: { before: 'field.day', title: 'field.classTitle', after: 'field.time' } }
        ),
        b.place('content.pages', {
          heading: 'Before you set out',
          items: [
            { title: 'A look inside', description: 'See the rooms and tick off what to bring.', pageLink: pageLink('about'), image: sampleImage('studio-hero') },
            { title: 'First class questions', description: 'Clothes, equipment and choosing a class.', pageLink: pageLink('faqs'), image: sampleImage('studio-detail') },
            { title: 'Getting here', description: 'Find the entrance and check studio hours.', pageLink: pageLink('contact'), image: sampleImage('studio-space') }
          ]
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: [
      {
        key: INSTRUCTORS,
        entryLayout: 'person-entry-centered',
        archiveLayout: 'person-centered',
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
        entryLayout: 'service-entry-centered',
        archiveLayout: 'service-centered',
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
            reassurance: { type: 'string', label: 'What nobody has to worry about', description: 'One sentence, set large on the class’s page.', default: '' },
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
            reassurance: c.reassurance,
            suits: c.suits,
            location: `${c.room}, Linton Yard`,
            bring: c.bring,
            practitioner: c.instructors,
            fee: c.fee,
            feeNote: c.feeQualifier,
            // The trial price is named where it applies, so a beginner can tell it from the drop-in fee.
            feeLink: { ...pageLink('pricing'), anchor: 'passes' },
            feeLinkLabel: c.level === 'Beginner' ? `First class ${PASS_LIST[0].price} · See passes` : 'See passes and memberships'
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
            classTitle: { type: 'string', label: 'Class as shown', description: 'The name visitors read in the timetable. The link below goes to the class’s page.', default: 'Class name', required: true },
            day: { type: 'enum', label: 'Day', default: '1', options: DAYS },
            startsAt: { type: 'string', label: 'Starts at (24-hour, such as 18:15)', description: 'Orders the day’s sessions.', default: '09:00' },
            time: { type: 'string', label: 'Time as shown', description: 'The time as visitors read it, such as 6:15–7:10 pm.', default: '9:00–10:00 am', required: true },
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
              classTitle: c.title,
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
            actionLink: ENQUIRY
          }
        })))
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        surface: 'opening',
        arrangement: 'center',
        siteName: '{siteName}',
        links: [
          { label: 'Classes', link: collectionLink(CLASSES), sub: false },
          { label: 'Timetable', link: pageLink('timetable'), sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
          { label: 'Teachers', link: collectionLink(INSTRUCTORS), sub: false },
          { label: 'Pricing', link: pageLink('pricing'), sub: false },
          { label: 'FAQs', link: pageLink('faqs'), sub: false },
          { label: 'Contact', link: pageLink('contact'), sub: false }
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
        linksHeading: 'Classes',
        links2Heading: 'Visiting',
        links: [
          { label: 'Class guide', link: collectionLink(CLASSES), column: '1' },
          { label: 'Timetable', link: pageLink('timetable'), column: '1' },
          { label: 'Instructors', link: collectionLink(INSTRUCTORS), column: '1' },
          { label: 'Pricing', link: pageLink('pricing'), column: '1' },
          { label: 'About the studio', link: pageLink('about'), column: '2' },
          { label: 'FAQs', link: pageLink('faqs'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' },
          { label: 'Enquire', link: pageLink('book'), column: '2' }
        ],
        contact: [
          { label: PHONE_TEXT, link: PHONE_LINK },
          { label: EMAIL_TEXT, link: EMAIL_LINK },
          { label: ADDRESS_TEXT, link: pageLink('contact') }
        ],
        hoursHeading: 'Studio hours',
        hours: HOURS.map((h) => ({ days: h.day, times: h.time })),
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
