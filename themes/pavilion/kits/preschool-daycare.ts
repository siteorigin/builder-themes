/**
 * The Little Oaks Early Learning kit: a preschool and daycare site for parents who are choosing childcare. Its
 * pictures are gouache and paper-cut illustrations of rooms and activities (no photographs of children), and it is
 * made in Pavilion's Learning style variation. Age groups, the typical day, the team and the questions parents ask
 * are collections; the sections that show them are connected to those collections, so adding an age group, a
 * routine entry, a team member or a question changes every page that shows it.
 *
 * Route plan
 *   /                          Home: introduction and visit action, age-group routes, a glimpse of the day, approach, team, a visit
 *   /learning-and-care/        Learning and care: what children do, hung from a mobile, then rest, meals and care
 *   /age-groups/               age-groups collection index (archive layout `preschool-age-groups`)
 *   /age-groups/<slug>/        age-group page (entry layout `preschool-age-group`)
 *   /typical-day/              Typical day: opens on the day itself (the `routine` collection, in order)
 *   /team/                     Team: opens on the portraits (the `staff` collection)
 *   /admissions/               Admissions: the four steps beside two trails of boot prints (then practical facts, the `faqs` collection)
 *   /contact/                  Contact: the entrance and the contacts, then the parent enquiry form
 * `staff`, `routine` and `faqs` are data only (no pages of their own): other pages show them.
 *
 * What is supplied by the provider and never invented here: fees, opening hours, group sizes and staffing,
 * available places, registration and inspection details, and every team member's qualifications. The pages say so
 * plainly. The enquiry form is not connected (empty endpoint) and asks for no child's record or medical detail.
 * Age ranges and times are example values for the owner to replace.
 */
import type { SiteKit } from '@catalogue/content';
import type { CollectionQuery } from '@shared/collection-query';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { demoDate } from './dates';

const ORDERED = (collectionId: string, field: string, limit?: number): CollectionQuery => ({
  collectionId,
  sort: [{ field: `field.${field}`, direction: 'asc' }],
  ...(limit ? { limit } : {})
});

/** Connect a placed section's list property to a collection: its rows are the entries the query finds. */
function connect(b: ContentBuilder, nodeId: string, prop: string, query: CollectionQuery, fields: Record<string, string>): string {
  const node = b.nodes[nodeId] as unknown as { listSources?: Record<string, unknown> };
  node.listSources = { ...node.listSources, [prop]: { query, fields } };
  return nodeId;
}

const PHONE = { type: 'tel', target: '+15550148' } as const;
const EMAIL = { type: 'email', target: 'hello@littleoaks.example' } as const;
const NO_LINK = { type: 'none', target: '' } as const;
/**
 * A fact only the setting can give (fees, hours, staffing): left empty, so its row stays hidden until the owner fills
 * it in. The section's lead says once where to find it meanwhile; nothing is invented, and no row repeats a non-answer.
 */
const SUPPLIED = '';

/** The age groups' connection to a routes section: label, name, sentence and link all come from the entries. */
const ROUTE_FIELDS = { audience: 'field.ageRange', title: 'title', description: 'excerpt', linkLabel: 'field.routeLabel', link: 'entryLink' };
const ROUTE_FALLBACK = [
  { audience: 'About 6 to 18 months', title: 'Acorns', description: 'A calm, home-like room for our youngest children.', linkLabel: 'See the Acorns group', link: collectionLink('age-groups') },
  { audience: 'About 18 months to 3 years', title: 'Saplings', description: 'A lively room for toddlers, with messy play and the garden.', linkLabel: 'See the Saplings group', link: collectionLink('age-groups') },
  { audience: 'About 3 to 5 years', title: 'Oaks', description: 'The pre-school room, getting ready for school through play.', linkLabel: 'See the Oaks group', link: collectionLink('age-groups') }
];
const TEAM_FIELDS = { name: 'title', role: 'field.role', bio: 'field.credentials', portrait: 'featuredImage' };
const DAY_FIELDS = { day: 'field.dayPart', time: 'field.timeLabel', title: 'title', details: 'excerpt', place: 'field.place' };
/** The picture book of the day: each moment with its room's picture, and no headings between the parts of the day. */
const BOOK_FIELDS = { time: 'field.timeLabel', title: 'title', details: 'excerpt', place: 'field.place', image: 'featuredImage' };
const FAQ_FIELDS = { question: 'title', answer: 'field.answer' };

const practical = (range: string, room: string, settling: string) => [
  { label: 'Age range', value: range },
  { label: 'Room', value: room },
  { label: 'Group size and staffing', value: SUPPLIED },
  { label: 'Hours and fees', value: SUPPLIED },
  { label: 'Settling in', value: settling }
];

export const PRESCHOOL_DAYCARE_KIT: SiteKit = siteKit(
  {
    id: 'preschool-daycare',
    name: 'Little Oaks Early Learning',
    description:
      'A preschool, nursery or daycare for parents choosing childcare, leading with its age groups and a typical day, with learning and care, the team, admissions steps and a visit enquiry form, in illustrated rooms.',
    siteTypes: ['business', 'community'],
    tags: ['preschool', 'daycare', 'nursery', 'childcare', 'kindergarten', 'early years', 'parents', 'school visits'],
    variation: 'learning',
    siteDescription:
      '{siteName} is an early learning and childcare setting. See the age groups, the typical day, the team and how admissions work, then arrange a visit.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Early learning and childcare: age groups, the typical day, the team and how to arrange a visit to {siteName}.' }, (b) => {
        const hero = b.place('hero.split', {
          eyebrow: 'Early learning and childcare',
          heading: 'A calm, playful place for your child to learn and grow',
          lead: 'Three age groups, each with its own room. Come and see them.',
          primaryLabel: 'Arrange a visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the age groups',
          secondaryLink: collectionLink('age-groups'),
          dateLabel: '',
          dateDay: '',
          dateTime: '',
          facts: [
            { label: 'Ages', value: 'About 6 months to 5 years' },
            { label: 'Groups', value: 'Acorns, Saplings and Oaks' },
            { label: 'Visits', value: 'By arrangement' }
          ],
          note: '',
          image: sampleImage('preschool-play')
        }, { variant: { layout: 'wide' }, overrides: { container: { base: { 'var:copyShare': 8 } } } });
        const routes = b.place(
          'routes.audience',
          {
            eyebrow: 'Age groups',
            heading: 'Find the right group for your child',
            lead: 'Each group has its own room, routine and practical details.',
            // The rows below are what the section shows if it is ever disconnected from the age groups.
            items: ROUTE_FALLBACK
          },
          { variant: { tone: 'muted' } }
        );
        connect(b, routes, 'items', ORDERED('age-groups', 'order', 4), ROUTE_FIELDS);
        const day = b.place('content.schedule', {
          eyebrow: 'A typical day',
          heading: 'What a day looks like',
          lead: 'A glimpse of the morning, from arrival to lunch. Times move a little with the children.',
          items: [],
          actionLabel: 'See the whole day',
          actionLink: pageLink('typical-day')
        });
        connect(b, day, 'items', ORDERED('routine', 'position', 4), DAY_FIELDS);
        const approach = b.place(
          'content.media',
          {
            eyebrow: 'How we care and teach',
            heading: 'Children learn through play, indoors and out',
            body: [
              'Young children learn by doing: stacking, pouring, climbing, drawing, talking and listening. Each day has a steady rhythm, so children know what comes next, and space to follow what interests them.',
              'Every child has a key adult who gets to know them and talks with you about how they are getting on.'
            ],
            points: [
              { text: 'Time in the garden every day the weather allows' },
              { text: 'Stories, songs and talking all through the day' },
              { text: 'Messy play, making and quiet rest in balance' }
            ],
            image: sampleImage('preschool-playroom'),
            actionLabel: 'Read about learning and care',
            actionLink: pageLink('learning-and-care'),
            linkLabel: ''
          },
          { variant: { tone: 'muted' } }
        );
        const team = b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'The people your child will know',
          lead: 'Every child has a key adult from this team. You can meet them when you visit.',
          people: []
        }, { variant: { tone: 'inverse' } });
        connect(b, team, 'people', ORDERED('staff', 'order'), TEAM_FIELDS);
        const visit = b.place(
          'hero.split',
          {
            eyebrow: 'Arrange a visit',
            heading: 'Hang your coat up and look around',
            headingLevel: 'h2',
            lead: 'See the rooms, meet the team and ask whatever you like. Bring your child: they may find the train first.',
            primaryLabel: 'Arrange a visit',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: NO_LINK,
            dateLabel: '',
            dateDay: '',
            dateTime: '',
            facts: [
              { label: 'Open', value: 'Monday to Friday, 8:00 to 18:00' },
              { label: 'Where', value: '12 Cedar Lane, Maplewood' },
              { label: 'Starting here', value: 'How admissions work', link: pageLink('admissions') }
            ],
            note: '',
            image: sampleImage('preschool-entrance')
          },
          { variant: { size: 'page' } }
        );
        return [hero, routes, day, approach, team, visit];
      }),

      kitPage({ key: 'learning-and-care', title: 'Learning and care', route: '/learning-and-care/', description: 'How {siteName} supports learning and looks after each child through the day.' }, (b) => [
        // What fills a day, as the mobile over the nap room's beds would carry it.
        b.place('hero.mobile', {
          eyebrow: 'Learning and care',
          heading: 'Play is how we learn. Care is in all of it',
          lead: 'Arriving, eating, resting and going home are as much a part of the day as paint and stories.',
          items: [
            { title: 'Making', text: 'A low table is always set out with paper, paint and brushes. Children choose what to make, and the process matters more than the result.', drawing: 'brush' },
            { title: 'Stories, songs and talking', text: 'Books at child height, and adults who read, sing and talk through the day, so language grows in ordinary moments.', drawing: 'book' },
            { title: 'Mud, water and the garden', text: 'A young oak, a sandpit and a mud kitchen. Children dig, pour, build and watch things grow, whatever the season.', drawing: 'can' },
            { title: 'Quiet rest', text: 'Low beds and soft light after lunch. Nobody has to sleep.', drawing: 'pillow' }
          ]
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'Care',
            heading: 'Rest, meals and looking after each child',
            body: [
              'Each child has a key adult who knows their routines, comforts and ways of letting you know what they need. Rest is part of the day, in a quiet room with low beds, and children who do not sleep rest quietly with a book.',
              'Meals, allergies and any other needs are agreed with you in person when you visit. This site does not collect health information.'
            ],
            points: [
              { text: 'A key adult for each child' },
              { text: 'A quiet room for rest' },
              { text: 'Needs and routines agreed in person with you' }
            ],
            image: sampleImage('preschool-nap-room'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { tone: 'muted', layout: 'media-end' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'See it for yourself',
          heading: 'The best way to know is to visit',
          lead: 'Look around the rooms and the garden, and ask whatever you want to know.',
          primaryLabel: 'Arrange a visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See a typical day',
          secondaryLink: pageLink('typical-day')
        }, { variant: { layout: 'peg' } })
      ]),

      kitPage({ key: 'typical-day', title: 'Typical day', route: '/typical-day/', description: 'An example day at {siteName}, from arrival to home time.' }, (b) => {
        const day = b.place('content.schedule', {
          eyebrow: 'Typical day',
          heading: 'From arrival to home time',
          headingLevel: 'h1',
          lead: 'A steady rhythm helps young children feel secure. Times move a little with each age group: younger children rest and eat on their own schedules.',
          items: []
        }, { variant: { tone: 'opening', layout: 'book' } });
        connect(b, day, 'items', ORDERED('routine', 'position'), BOOK_FIELDS);
        const facts = b.place(
          'info.panel',
          {
            eyebrow: 'Practical',
            heading: 'Arriving, collecting and what to bring',
            lead: '',
            items: [
              { label: 'Arrival and collection times', value: SUPPLIED },
              { label: 'Meals', value: 'Agreed with you when you visit, including any allergies.' },
              { label: 'What to bring', value: 'Outdoor clothes for all weathers, a spare set of clothes and anything that comforts your child.' }
            ],
            actionLabel: 'Arrange a visit',
            actionLink: pageLink('contact')
          },
          { variant: { tone: 'muted', layout: 'stacked' } }
        );
        return [day, facts];
      }),

      kitPage({ key: 'team', title: 'Team', route: '/team/', description: 'The team at {siteName}.' }, (b) => {
        const team = b.place('team.grid', {
          eyebrow: '',
          heading: 'The people who care for your child',
          headingLevel: 'h1',
          lead: 'Every child has a key adult, who gets to know them and talks with you about how they are getting on.',
          people: []
        }, { variant: { tone: 'opening', layout: 'shelf' } });
        connect(b, team, 'people', ORDERED('staff', 'order'), TEAM_FIELDS);
        const note = b.place(
          'content.text',
          {
            eyebrow: 'Qualifications and checks',
            heading: 'Ask us about the team',
            body: [
              'We are glad to talk through qualifications, training and background checks for anyone on the team, along with staffing and our registration details.',
              'Ask at your visit, or phone or email us beforehand.'
            ]
          },
          { variant: { tone: 'muted' } }
        );
        const close = b.place(
          'cta.banner',
          { eyebrow: '', heading: 'Come and meet them', lead: 'See the rooms, and talk to the person who would look after your child.', primaryLabel: 'Arrange a visit', primaryLink: pageLink('contact'), secondaryLabel: '' },
          { variant: { layout: 'peg' } }
        );
        return [team, note, close];
      }),

      kitPage({ key: 'admissions', title: 'Admissions', route: '/admissions/', description: 'How admissions work at {siteName}: the steps, the practical facts and answers to common questions.' }, (b) => {
        const steps = b.place(
          'hero.footprints',
          {
            eyebrow: 'Admissions',
            heading: 'How to start at {siteName}',
            headingLevel: 'h1',
            lead: 'Four steps, with a visit first. Nobody is asked to decide before they have seen the rooms.',
            steps: [
              { title: 'Arrange a visit', description: 'Phone or email us. Tell us the age group you are interested in and the time of year you would like to visit.' },
              { title: 'Visit and ask', description: 'Look around the rooms and garden, meet the team and ask about the day, the group and anything else.' },
              { title: 'Agree a start', description: 'We talk through hours, fees and a start date, and tell you what is available.' },
              { title: 'Settle in', description: 'A few short sessions first, so your child gets to know the place and the people before full days.' }
            ],
            actionLabel: 'Arrange a visit',
            actionLink: pageLink('contact')
          }
        );
        const facts = b.place(
          'info.panel',
          {
            eyebrow: 'Practical facts',
            heading: 'Fees, hours and places',
            lead: 'We go through all of this in person, for your child’s age group.',
            items: [
              { label: 'Fees', value: 'Explained at your visit, with what is included' },
              { label: 'Opening hours', value: 'Monday to Friday, 8:00 to 18:00' },
              { label: 'Places', value: 'Ask when you first get in touch, and we will tell you what is free' },
              { label: 'Registration', value: 'Ask to see our registration details at your visit' }
            ],
            actionLabel: '',
            actionLink: NO_LINK
          },
          { variant: { tone: 'muted' } }
        );
        const faq = b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Questions parents ask',
          lead: 'If yours is not here, phone or email us.',
          items: []
        });
        connect(b, faq, 'items', ORDERED('faqs', 'position'), FAQ_FIELDS);
        const close = b.place(
          'cta.banner',
          {
            eyebrow: 'Next step',
            heading: 'Start with a visit',
            lead: 'Tell us which group you are interested in and when you could come.',
            primaryLabel: 'Arrange a visit',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'See the age groups',
            secondaryLink: collectionLink('age-groups')
          },
          { variant: { layout: 'peg' } }
        );
        return [steps, facts, faq, close];
      }),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Arrange a visit to {siteName} or ask a question.' }, (b) => [
        b.place(
          'hero.split',
          {
            eyebrow: 'Contact',
            heading: 'Arrange a visit',
            lead: 'Tell us which group you are interested in and when you could come. We reply to arrange a time.',
            primaryLabel: '',
            primaryLink: NO_LINK,
            secondaryLabel: '',
            secondaryLink: NO_LINK,
            dateLabel: '',
            dateDay: '',
            dateTime: '',
            facts: [
            { label: 'Phone', value: '+1 555 0148', link: PHONE },
            { label: 'Email', value: 'hello@littleoaks.example', link: EMAIL },
            { label: 'Where', value: '12 Cedar Lane, Maplewood' }
            ],
            note: '',
            image: sampleImage('preschool-entrance')
          },
          { variant: { layout: 'media-start', size: 'page' }, overrides: { container: { base: { 'var:copyShare': 6 } } } }
        ),
        b.place(
          'contact.form',
          {
            eyebrow: '',
            heading: 'Request a visit',
            lead: 'Use your own contact details. We can talk about your child in person when you visit.',
            fields: [
              { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
              {
                label: 'Age group of interest',
                name: 'age-group',
                type: 'select',
                required: true,
                placeholder: 'Choose a group',
                options: [
                  { id: 'group-1', label: 'Acorns', value: 'Acorns' },
                  { id: 'group-2', label: 'Saplings', value: 'Saplings' },
                  { id: 'group-3', label: 'Oaks', value: 'Oaks' },
                  { id: 'group-4', label: 'Not sure yet', value: 'Not sure yet' }
                ]
              },
              {
                label: 'When could you visit?',
                name: 'visit-timeframe',
                type: 'select',
                required: true,
                placeholder: 'Choose a timeframe',
                options: [
                  { id: 'time-1', label: 'In the next two weeks', value: 'In the next two weeks' },
                  { id: 'time-2', label: 'In the next month', value: 'In the next month' },
                  { id: 'time-3', label: 'Later, I am looking ahead', value: 'Later, I am looking ahead' }
                ]
              },
              { label: 'Questions about the visit', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Please leave out names and health details of children.' }
            ],
            endpoint: '',
            accessKey: '',
            submitLabel: 'Request a visit',
            privacyNotice: ['The nursery team uses your details to arrange a visit and answer your questions.'],
            nextStep: 'We’ll offer a time by email or phone. Your visit is booked once you confirm.'
          },
          { variant: { tone: 'muted' } }
        )
      ])
    ],
    collections: [
      {
        key: 'age-groups',
        settings: {
          name: 'Age groups',
          singularName: 'Age group',
          kind: 'structured',
          route: '/age-groups/',
          pages: { detail: true, archive: true },
          description: 'The age groups at the setting: the age range, the room, the routine and the practical information for each.',
          archiveSort: { field: 'field.order', direction: 'asc' },
          fields: {
            ageRange: { type: 'string', label: 'Age range', default: '', maxLength: 100, description: 'The setting’s own ranges, such as "About 6 to 18 months".' },
            roomName: { type: 'string', label: 'Room', default: '', maxLength: 100 },
            routeLabel: { type: 'string', label: 'Link text', default: '', description: 'The words of the link to this group, such as "See the Acorns group".' },
            order: { type: 'number', label: 'Order', default: 0, description: 'The order the groups are listed in, smallest first.' },
            highlights: {
              type: 'list',
              label: 'What the group does',
              itemLabel: 'Highlight',
              titleField: 'text',
              fields: { text: { type: 'string', label: 'Highlight', default: '' } },
              default: []
            },
            opening: {
              type: 'enum',
              label: 'Opening',
              default: 'start',
              description: 'How the group’s page opens on its room.',
              options: [
                { value: 'start', label: 'Picture beside the name' },
                { value: 'wide', label: 'Picture across the page' },
                { value: 'edge', label: 'Picture to the page’s edge' }
              ]
            },
            storyHeading: { type: 'string', label: 'Heading of the morning or steps', default: '' },
            moments: {
              type: 'list',
              label: 'A morning',
              itemLabel: 'Moment',
              titleField: 'title',
              fields: { time: { type: 'string', label: 'Time', default: '', required: true }, title: { type: 'string', label: 'What happens', default: '', required: true }, details: { type: 'string', label: 'Details', default: '', multiline: true } },
              default: []
            },
            steps: {
              type: 'list',
              label: 'Step by step',
              itemLabel: 'Step',
              max: 6,
              titleField: 'title',
              fields: {
                time: { type: 'string', label: 'Time', default: '', maxLength: 64 },
                title: { type: 'string', label: 'Step', default: '' },
                description: { type: 'string', label: 'Description', default: '', multiline: true },
                drawing: {
                  type: 'enum',
                  label: 'Drawing',
                  default: 'two-coats',
                  options: [
                    { value: 'two-coats', label: 'Big coat and small coat' },
                    { value: 'scarf', label: 'Small coat and a scarf' },
                    { value: 'blanket', label: 'Small coat and a blanket' },
                    { value: 'bag', label: 'Small coat, bag and boots' },
                    { value: 'apron', label: 'Painting apron' },
                    { value: 'raincoat', label: 'Raincoat and boots' },
                    { value: 'towel', label: 'Hand towel' },
                    { value: 'bib', label: 'Bib' },
                    { value: 'question', label: 'Note with a question' },
                    { value: 'leaves', label: 'Bag of leaves' },
                    { value: 'prints', label: 'Leaf prints' },
                    { value: 'painting', label: 'Painting' }
                  ]
                }
              },
              default: []
            },
            practical: {
              type: 'list',
              label: 'Practical information',
              itemLabel: 'Fact',
              titleField: 'label',
              fields: { label: { type: 'string', label: 'Label', default: '' }, value: { type: 'string', label: 'Value', default: '', multiline: true } },
              default: []
            }
          }
        },
        entryLayout: 'preschool-age-group',
        archiveLayout: 'preschool-age-groups',
        inMenu: true,
        entries: [
          {
            title: 'Acorns',
            slug: 'acorns',
            // The youngest group is the newest entry, so its page's neighbours run youngest to oldest (the Builder lists
            // entries newest first: the previous one is the younger group, the next the older).
            publishedAt: demoDate(-38),
            draft: false,
            excerpt: 'A calm, home-like room for our youngest children, with a key adult for each child and time on the floor to explore.',
            featuredImage: sampleRef('preschool-reading'),
            body: [
              'The Acorn room is quiet and low to the ground. Babies spend time on the floor, in soft spaces and in arms, with books, baskets of things to hold and plenty of songs.',
              'Each child has a key adult who follows their own routines for sleeping and feeding, agreed with you.'
            ].join('\n\n'),
            values: {
              ageRange: 'About 6 to 18 months',
              roomName: 'The Acorn room',
              routeLabel: 'See the Acorns group',
              order: 1,
              opening: 'start',
              storyHeading: 'The first two weeks',
              steps: [
                { title: 'You stay, they look round', description: 'An hour on the rug together, with you beside them the whole time.', drawing: 'two-coats' },
                { title: 'You pop out for a cup of tea', description: 'Ten minutes in the entrance hall while their key adult reads to them. Your scarf stays on the peg.', drawing: 'scarf' },
                { title: 'They stay for lunch and a sleep', description: 'We follow the routine you have at home, down to the blanket.', drawing: 'blanket' },
                { title: 'A whole day', description: 'You hear how it went from their key adult at the door.', drawing: 'bag' }
              ],
              highlights: [{ text: 'Time on the floor to move and explore' }, { text: 'Songs, rhymes and picture books every day' }, { text: 'Sleep and feeding routines agreed with you' }],
              practical: practical('About 6 to 18 months', 'The Acorn room', 'Short visits first, built up at your child’s pace.')
            }
          },
          {
            title: 'Saplings',
            slug: 'saplings',
            publishedAt: demoDate(-39),
            draft: false,
            excerpt: 'A lively room for toddlers, with messy play, the garden and a steady daily rhythm.',
            featuredImage: sampleRef('preschool-mud-kitchen'),
            body: [
              'The Sapling room is for children who are on the move and keen to do things for themselves. There is water, sand and mud to play in, paint to explore and a garden to run around.',
              'The day has a steady rhythm, with time to play, eat, rest and listen to stories.'
            ].join('\n\n'),
            values: {
              ageRange: 'About 18 months to 3 years',
              roomName: 'The Sapling room',
              routeLabel: 'See the Saplings group',
              order: 2,
              opening: 'wide',
              storyHeading: 'A Saplings morning',
              steps: [
                { time: '9:00', title: 'Paint, dough or the train', description: 'Three things set out. Children choose, and change their minds.', drawing: 'apron' },
                { time: '10:00', title: 'Boots on', description: 'Out to the mud kitchen, the sandpit and the water butt.', drawing: 'raincoat' },
                { time: '11:15', title: 'Hands washed, songs', description: 'The same five songs every week, until everyone knows them.', drawing: 'towel' },
                { time: '11:45', title: 'Lunch together', description: 'Low tables, small jugs and plenty of wiping up.', drawing: 'bib' }
              ],
              highlights: [{ text: 'Water, sand and mud play in the garden' }, { text: 'Painting and making at a low table' }, { text: 'Short stories and songs through the day' }],
              practical: practical('About 18 months to 3 years', 'The Sapling room', 'Short visits first, then half days, then full days if you want them.')
            }
          },
          {
            title: 'Oaks',
            slug: 'oaks',
            publishedAt: demoDate(-40),
            draft: false,
            excerpt: 'The pre-school room, where children get ready for school through play, talk and early mark-making.',
            featuredImage: sampleRef('preschool-art-table'),
            body: [
              'The Oak room is for the oldest children. They take part in longer projects, share stories, draw and write their names, and help with small jobs around the room.',
              'Time outdoors continues every day, and there is a quiet time after lunch.'
            ].join('\n\n'),
            values: {
              ageRange: 'About 3 to 5 years',
              roomName: 'The Oak room',
              routeLabel: 'See the Oaks group',
              order: 3,
              opening: 'edge',
              storyHeading: 'A project, from a question to the wall',
              steps: [
                { title: 'Somebody asks', description: 'Why is the oak dropping its leaves? We write the question down where everyone can see it.', drawing: 'question' },
                { title: 'We go and look', description: 'Out to the garden with paper, pencils and a bag for collecting.', drawing: 'leaves' },
                { title: 'We make something of it', description: 'Leaf prints, a counting chart, a story told aloud and written up.', drawing: 'prints' },
                { title: 'It goes on the wall', description: 'Children show their families round at home time and explain it themselves.', drawing: 'painting' }
              ],
              highlights: [{ text: 'Longer projects that run over several days' }, { text: 'Early mark-making, drawing and writing names' }, { text: 'Small jobs and choices through the day' }],
              practical: practical('About 3 to 5 years', 'The Oak room', 'Visits first, and a talk with the school if your child is moving on soon.')
            }
          }
        ]
      },
      {
        key: 'staff',
        settings: {
          name: 'Team',
          singularName: 'Team member',
          kind: 'structured',
          pages: { detail: false, archive: false },
          description: 'The people who care for the children: name, role and the qualifications the provider supplies.',
          fields: {
            role: { type: 'string', label: 'Role', default: '' },
            credentials: { type: 'string', label: 'Qualifications and training', default: '', description: 'Supplied by the provider at setup. Leave empty to show none.' },
            order: { type: 'number', label: 'Order', default: 0, description: 'The order the team is listed in, smallest first.' }
          }
        },
        entries: [
          { title: 'Helen Marlow', publishedAt: demoDate(-60), draft: false, featuredImage: sampleRef('preschool-helen'), excerpt: '', values: { role: 'Setting manager', credentials: '', order: 1 } },
          { title: 'Amina Yusuf', publishedAt: demoDate(-59), draft: false, featuredImage: sampleRef('preschool-amina'), excerpt: '', values: { role: 'Room leader', credentials: '', order: 2 } },
          { title: 'Joel Ferris', publishedAt: demoDate(-58), draft: false, featuredImage: sampleRef('preschool-tom'), excerpt: '', values: { role: 'Early years practitioner', credentials: '', order: 3 } }
        ]
      },
      {
        key: 'routine',
        settings: {
          name: 'Typical day',
          singularName: 'Routine entry',
          kind: 'structured',
          pages: { detail: false, archive: false },
          description: 'The parts of an example day, in order.',
          fields: {
            position: { type: 'number', label: 'Position', default: 0, description: 'Where it falls in the day, smallest first.' },
            timeLabel: { type: 'string', label: 'Time', default: '', description: 'Written as you want it shown, such as "9:00 to 9:45".' },
            dayPart: {
              type: 'enum',
              label: 'Part of the day',
              default: 'morning',
              options: [
                { value: 'morning', label: 'Morning' },
                { value: 'midday', label: 'Midday' },
                { value: 'afternoon', label: 'Afternoon' }
              ]
            },
            place: { type: 'string', label: 'Where', default: '' }
          }
        },
        entries: [
          {
            title: 'Arrival and free play',
            featuredImage: sampleRef('preschool-entrance'),
            publishedAt: demoDate(-50),
            draft: false,
            excerpt: 'A friendly hello, a low peg for each coat and time to choose what to play with.',
            values: { position: 1, timeLabel: '8:00 to 9:00', dayPart: 'morning', place: 'Entrance hall, then playroom' }
          },
          {
            title: 'Stories, songs and talk',
            featuredImage: sampleRef('preschool-reading'),
            publishedAt: demoDate(-49),
            draft: false,
            excerpt: 'The group gathers for a story and songs, then talks about the day ahead.',
            values: { position: 2, timeLabel: '9:00 to 9:45', dayPart: 'morning', place: 'Reading corner' }
          },
          {
            title: 'Outdoor play',
            featuredImage: sampleRef('preschool-mud-kitchen'),
            publishedAt: demoDate(-48),
            draft: false,
            excerpt: 'Garden time for digging, climbing, water and mud, with coats and boots for all weathers.',
            values: { position: 3, timeLabel: '9:45 to 11:30', dayPart: 'morning', place: 'Garden' }
          },
          {
            title: 'Lunch',
            featuredImage: sampleRef('preschool-lunch'),
            publishedAt: demoDate(-47),
            draft: false,
            excerpt: 'Eating together, with children helping to lay the table and clear up.',
            values: { position: 4, timeLabel: '11:45 to 12:30', dayPart: 'midday', place: 'Dining table' }
          },
          {
            title: 'Rest and quiet time',
            featuredImage: sampleRef('preschool-nap-room'),
            publishedAt: demoDate(-46),
            draft: false,
            excerpt: 'Sleep for those who need it, and quiet books and games for those who do not.',
            values: { position: 5, timeLabel: '12:30 to 14:30', dayPart: 'afternoon', place: 'Nap room' }
          },
          {
            title: 'Painting and making',
            featuredImage: sampleRef('preschool-art-table'),
            publishedAt: demoDate(-45),
            draft: false,
            excerpt: 'Painting, clay and building, with a snack half way.',
            values: { position: 6, timeLabel: '14:30 to 17:00', dayPart: 'afternoon', place: 'Art table' }
          },
          {
            title: 'Home time',
            featuredImage: sampleRef('preschool-home-time'),
            publishedAt: demoDate(-44),
            draft: false,
            excerpt: 'Collection is as unhurried as arrival: a few words about the day, then coat, boots and the painting to carry home.',
            values: { position: 7, timeLabel: '17:00 to 18:00', dayPart: 'afternoon', place: 'Entrance hall' }
          }
        ]
      },
      {
        key: 'faqs',
        settings: {
          name: 'Questions',
          singularName: 'Question',
          kind: 'structured',
          pages: { detail: false, archive: false },
          description: 'Questions parents ask, with their answers.',
          fields: {
            answer: { type: 'richtext', label: 'Answer', default: ['Phone or email us, and we will talk it through.'], required: true, description: 'What the question opens to.' },
            position: { type: 'number', label: 'Position', default: 0, description: 'The order the questions are listed in, smallest first.' }
          }
        },
        entries: [
          {
            title: 'How do I arrange a visit?',
            publishedAt: demoDate(-30),
            draft: false,
            values: { position: 1, answer: ['Phone or email us, or send a request from the Contact page. Tell us the age group you are interested in and when you could come, and we will reply to arrange a time.'] }
          },
          {
            title: 'Which age group is right for my child?',
            publishedAt: demoDate(-29),
            draft: false,
            values: { position: 2, answer: ['Groups are based on age, and the ranges can overlap. Tell us your child’s age when you arrange a visit, and we will talk through which group is the best fit.'] }
          },
          {
            title: 'What are the fees and opening hours?',
            publishedAt: demoDate(-28),
            draft: false,
            values: { position: 3, answer: ['We are open Monday to Friday, 8:00 to 18:00. We explain fees in full at a visit, with what is included. Phone or email if you would like them before you come.'] }
          },
          {
            title: 'Are there places available?',
            publishedAt: demoDate(-27),
            draft: false,
            values: { position: 4, answer: ['Places change through the year, so we do not list them here. Ask us about places for your child’s age group when you get in touch.'] }
          },
          {
            title: 'Where can I see registration and inspection details?',
            publishedAt: demoDate(-26),
            draft: false,
            values: { position: 5, answer: ['We show you our registration and inspection details at a visit, or send them on request.'] }
          },
          {
            title: 'What if my child has allergies or other needs?',
            publishedAt: demoDate(-25),
            draft: false,
            values: { position: 6, answer: ['Tell us at your visit. This site and its form do not collect health information, so we talk about allergies and other needs in person and agree how they are met.'] }
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Learning and care', link: pageLink('learning-and-care') },
          { label: 'Age groups', link: collectionLink('age-groups') },
          { label: 'Typical day', link: pageLink('typical-day') },
          { label: 'Team', link: pageLink('team') },
          { label: 'Admissions', link: pageLink('admissions') },
          { label: 'Contact', link: pageLink('contact') }
        ],
        ctaLabel: 'Arrange a visit',
        ctaStyle: 'secondary',
        ctaLink: pageLink('contact'),
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Early learning and childcare for young children and their families.',
        linksHeading: 'Your child’s day',
        links2Heading: 'Joining',
        links: [
          { label: 'Learning and care', link: pageLink('learning-and-care'), column: '1' },
          { label: 'Age groups', link: collectionLink('age-groups'), column: '1' },
          { label: 'Typical day', link: pageLink('typical-day'), column: '1' },
          { label: 'Team', link: pageLink('team'), column: '2' },
          { label: 'Admissions', link: pageLink('admissions'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Visit and contact',
        contact: [
          { term: 'Where', label: '12 Cedar Lane, Maplewood', link: NO_LINK },
          { term: 'Visits', label: 'By arrangement', link: NO_LINK },
          { term: 'Phone', label: '+1 555 0148', link: PHONE },
          { term: 'Email', label: 'hello@littleoaks.example', link: EMAIL }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { drawing: 'boots' } })
    ]
  }
);
