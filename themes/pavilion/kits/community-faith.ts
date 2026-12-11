/**
 * The Cedar Community kit: a local organisation with a regular gathering, small groups and events. It reads as a secular
 * or a faith community alike: it states no belief, names no tradition and shows no symbol, so an owner who has one adds
 * it in their own words (the purpose paragraph on About, the gathering's "what to expect"). The place, times, phone and
 * email are fictional placeholders to replace.
 *
 * Route plan (every kit page has an explicit route; a collection archive and a page never share one):
 *
 *   key           route                    what it is
 *   home          /                        hero.split (Sunday), info.panel (your first visit), routes.audience (the week:
 *                                          gathering, meal and groups by day), the next three events (a query of those
 *                                          still to come, as the Events index's rows), team.grid (who to ask),
 *                                          cta.banner (closing band)
 *   about         /about/                  intro.page, content.media, content.pages, faq.list (5 newcomer questions), cta.banner
 *   gatherings    /gatherings/             intro.page, blog.posts (gathering cards), info.panel, content.steps, cta.banner
 *   (events)      /events/, /events/<slug>/     collection: archive (upcoming only, soonest first) and detail
 *   (groups)      /groups/, /groups/<slug>/     collection: archive (community-faith-groups) and detail
 *   get-involved  /get-involved/           intro.page, routes.audience (rows), content.steps, content.media, cta.banner
 *   contact       /contact/                intro.page, contact.details, contact.form (not connected), info.panel
 *
 * Collections: gatherings (2, detail pages under /gatherings/<slug>/, no archive: the Gatherings page is its index),
 * events (4: 3 upcoming, 1 past), groups (3), contacts (2, data only; a group's optional leader), faqs (5, data only).
 *
 * Two things the Builder does not do yet, worked around and listed in the handoff report:
 * - A kit entry cannot name another entry, so the entries that are referred to (the groups the routes link to, the
 *   leaders a group names) are given a stable `entryId`, the operation's own field for a batch that links entries.
 * - No component reads a data-only collection's records in place of its own items unless connected: Home's people are
 *   connected to `contacts` (so an owner's edit to a contact reaches Home), and About's questions are written out
 *   beside the `faqs` records they mirror.
 *
 * Dates are all `demoDate(n)` days from the demo anchor (kits/dates.ts). The Events archive lists upcoming events only,
 * which is worked out when the site is generated (`archiveDates`): the past event keeps its own page, which says it
 * has taken place because its `past` field is ticked (the owner ticks it; nothing is worked out from the date).
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { ROW, TAP_TARGET, agendaPanel, linkedTitle, phoneOrder } from '../collections/dated';
import { demoDate, demoDateTime } from './dates';

const NO_LINK = { type: 'none', target: '' };
const email = (address: string) => ({ type: 'email', target: address });
const tel = (number: string) => ({ type: 'tel', target: number });
const entryLink = (id: string) => ({ type: 'entry', target: id });

/** Fictional placeholders the owner replaces. */
const ADDRESS = 'Cedar Hall, 12 Cedar Lane';
const PHONE = '+1 555 0142';
const PHONE_LINK = '+15550142';
const EMAIL = 'hello@cedarcommunity.example';
const WELCOME_EMAIL = 'welcome@cedarcommunity.example';
const GROUPS_EMAIL = 'groups@cedarcommunity.example';

const DESCRIPTION = '{siteName} is a local community: a weekly gathering, small groups and shared events, open to everyone.';

/** The entries other content refers to are given fixed IDs (see the header). */
const ID = {
  weekly: 'en_cfgatheringweekly',
  meal: 'en_cfgatheringmeal',
  families: 'en_cfgroupfamilies',
  lunch: 'en_cfgrouplunch',
  circle: 'en_cfgroupcircle',
  elena: 'en_cfcontactelena',
  david: 'en_cfcontactdavid'
} as const;

type Entry = KitCollection['entries'][number];
/** An entry as the kit writes it: the operation's `entryId` is allowed where a later entry or a page names it. */
const entry = (e: Entry & { entryId?: string }): Entry => e;

const paragraphs = (...p: string[]) => p.join('\n\n');
const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];

const FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Do I need to book before I come?',
    answer: 'No. For the weekly gathering and most events you can simply turn up. Where an event needs a booking, its page says so.'
  },
  {
    question: 'What happens on my first visit?',
    answer:
      'A welcomer says hello at the door and shows you where to sit and where the tea is. You never have to join in with anything you are not comfortable with, and you can leave whenever you like.'
  },
  {
    question: 'Do I need to be a member?',
    answer: 'No. Everyone is welcome at a gathering or an event, and nothing needs signing up for. Some groups ask you to tell them you are coming so they can plan.'
  },
  {
    question: 'Is the hall accessible?',
    answer: 'The main entrance is step-free and there is an accessible toilet. If you have other access needs, tell us beforehand and we will help you plan your visit.'
  },
  {
    question: 'Can I bring my children?',
    answer: 'Yes. Children are welcome at the weekly gathering and at the Families together group. Children stay with a parent or carer throughout.'
  }
];

const CATEGORIES = (terms: Record<string, string>) => ({
  categories: { label: 'Categories', terms: Object.fromEntries(Object.entries(terms).map(([id, label]) => [id, { label }])) }
});

const gatherings: KitCollection = {
  key: 'gatherings',
  settings: {
    name: 'Gatherings',
    singularName: 'Gathering',
    route: '/gatherings/',
    kind: 'structured',
    // Detail pages only: the Gatherings page is the index, so the collection owns no archive at /gatherings/.
    pages: { detail: true, archive: false },
    description: 'When and where {siteName} meets each week, and what to expect.',
    fields: {
      schedule: { type: 'string', label: 'When' },
      venue: { type: 'string', label: 'Where' },
      audience: { type: 'string', label: 'Who it is for' },
      expect: { type: 'string', label: 'What to expect', multiline: true },
      access: { type: 'string', label: 'Getting in', multiline: true },
      cost: { type: 'string', label: 'Cost' },
      contact: { type: 'string', label: 'Ask first', multiline: true }
    }
  },
  entryLayout: 'community-faith-gathering',
  entries: [
    entry({
      entryId: ID.weekly,
      title: 'Weekly gathering',
      slug: 'weekly-gathering',
      publishedAt: demoDate(-119),
      draft: false,
      excerpt: 'Sundays, 10:30 am to 11:45 am at Cedar Hall. Everyone is welcome and no booking is needed.',
      featuredImage: sampleRef('community-faith-hall'),
      values: {
        schedule: 'Every Sunday, 10:30 am to 11:45 am',
        venue: `${ADDRESS}, main hall`,
        audience: 'Everyone, of any age. Children are welcome throughout.',
        expect:
          'A welcome at the door, a shared time together led by a volunteer, then tea and coffee. The first time, you can sit at the back and simply watch.',
        access: 'Step-free entrance from the car park, an accessible toilet and a quiet seat on request.',
        contact: `If you would like someone to meet you at the door, email ${EMAIL} or call ${PHONE}.`
      },
      body: paragraphs(
        'The weekly gathering is the heart of the community. We meet in the main hall, sit in rows or at tables as the week calls for, and finish with tea, coffee and time to talk.',
        'Nothing is asked of you when you arrive. Take a seat, join in as much or as little as you like, and stay for a drink if you can.'
      )
    }),
    entry({
      entryId: ID.meal,
      title: 'Midweek shared meal',
      slug: 'midweek-shared-meal',
      publishedAt: demoDate(-120),
      draft: false,
      excerpt: 'Wednesdays, 6:30 pm to 8:00 pm. A simple meal at long tables, with time to talk. Nobody needs to bring anything.',
      featuredImage: sampleRef('community-faith-table'),
      values: {
        schedule: 'Every Wednesday, 6:30 pm to 8:00 pm',
        venue: `${ADDRESS}, hall and kitchen`,
        audience: 'Everyone, including people who live alone and families with children.',
        expect: 'A simple meal served at long tables, with plenty of time to talk. Tell a welcomer about any allergies when you arrive.',
        access: 'Same step-free entrance as the weekly gathering.',
        contact: `Ask a question first on ${PHONE}.`
      },
      body: 'A simple meal, made by volunteers and shared at long tables. It is a good way to meet people before you try a group.'
    })
  ]
};

const contacts: KitCollection = {
  key: 'contacts',
  settings: {
    name: 'Contacts',
    singularName: 'Contact',
    kind: 'structured',
    // Data only: groups name a contact as their leader, and Home's people are read from here.
    pages: { detail: false, archive: false },
    fields: {
      role: { type: 'string', label: 'Role' },
      email: { type: 'link', label: 'Email', default: NO_LINK, description: 'Where their name goes when it is clicked: usually their email address.' }
    }
  },
  entries: [
    entry({
      entryId: ID.elena,
      title: 'Elena Marsh',
      publishedAt: demoDate(-200),
      draft: false,
      excerpt: 'Meets newcomers at the door and answers first questions.',
      featuredImage: sampleRef('community-faith-portrait-1'),
      values: { role: 'Welcome team coordinator', email: email(WELCOME_EMAIL) }
    } as Entry),
    entry({
      entryId: ID.david,
      title: 'David Cole',
      publishedAt: demoDate(-199),
      draft: false,
      excerpt: 'Coordinates the groups and helps new people find one that suits them.',
      featuredImage: sampleRef('community-faith-portrait-2'),
      values: { role: 'Groups coordinator', email: email(GROUPS_EMAIL) }
    } as Entry)
  ]
};

const groups: KitCollection = {
  key: 'groups',
  settings: {
    name: 'Groups',
    singularName: 'Group',
    route: '/groups/',
    kind: 'structured',
    description: 'The small groups of {siteName}: who each is for, when and where it meets, and how to join.',
    taxonomies: CATEGORIES({ families: 'Families', older: 'Older neighbours', everyone: 'Everyone' }),
    fields: {
      audience: { type: 'string', label: 'Who it is for' },
      meets: { type: 'string', label: 'When it meets' },
      place: { type: 'string', label: 'Where' },
      cost: { type: 'string', label: 'Cost' },
      howToJoin: { type: 'string', label: 'How to join', multiline: true },
      // Optional: a group without a leader, or whose leader has been removed, keeps all its other information.
      leader: { type: 'reference', label: 'Led by', collection: 'contacts' }
    },
    archiveSort: { field: 'title', direction: 'asc' },
    // Groups carry no date, so the preset leaves it off its rows.
    archivePreset: { layout: 'text', show: { excerpt: true, date: false, author: false, categories: true, readMore: false } }
  },
  entryLayout: 'community-faith-group',
  archiveLayout: 'community-faith-groups',
  inMenu: true,
  entries: [
    entry({
      entryId: ID.families,
      title: 'Families together',
      slug: 'families-together',
      publishedAt: demoDate(-150),
      draft: false,
      terms: { categories: ['families'] },
      excerpt: 'A relaxed weekday morning for parents, carers and young children, with tea and toys.',
      featuredImage: sampleRef('community-faith-families'),
      values: {
        audience: 'Parents, carers and children from birth to school age',
        meets: 'Tuesdays, 10:00 am to 11:30 am, in term time',
        place: 'Family room, Cedar Hall',
        howToJoin: 'Just turn up. There is no need to book, and you can come as often or as rarely as you like.',
        leader: ID.elena
      },
      body: paragraphs(
        'A calm morning with a mat to play on, books to share and a hot drink for the grown-ups. It is a good way to meet other families who live nearby.',
        'Children stay with a parent or carer throughout.'
      )
    } as Entry),
    entry({
      entryId: ID.lunch,
      title: 'Friendship lunch',
      slug: 'friendship-lunch',
      publishedAt: demoDate(-149),
      draft: false,
      terms: { categories: ['older'] },
      excerpt: 'A weekly lunch with company, for older neighbours and anyone who would like a table to join.',
      values: {
        audience: 'Older neighbours, and anyone who would like company at lunchtime',
        meets: 'Thursdays, 12:00 pm to 1:30 pm',
        place: 'Hall and kitchen, Cedar Hall',
        cost: '',
        howToJoin: `Ask first so we can plan the meal: call ${PHONE}, email ${GROUPS_EMAIL} or tell a welcomer on Sunday.`
        // No leader named: this group's page stands complete without one.
      },
      body: 'Soup, a main course and pudding, served at tables of six. Volunteers cook and clear up, and lifts can sometimes be arranged: ask when you book.'
    } as Entry),
    entry({
      entryId: ID.circle,
      title: 'Conversation circle',
      slug: 'conversation-circle',
      publishedAt: demoDate(-148),
      draft: false,
      terms: { categories: ['everyone'] },
      excerpt: 'An evening group for talking things through, around a theme the group chooses together.',
      featuredImage: sampleRef('community-faith-circle'),
      values: {
        audience: 'Adults who enjoy talking things through, with no preparation needed',
        meets: 'First and third Monday of each month, 7:30 pm to 9:00 pm',
        place: 'The quiet room, Cedar Hall',
        howToJoin: 'Come to the next meeting. The group welcomes new people at any time, and you can listen first.',
        leader: ID.david
      },
      body: paragraphs(
        'Each evening starts from a theme the group agrees at the previous meeting: a book, a question, an everyday problem. Everyone gets a turn to speak and nobody is pushed to.',
        'The circle makes no assumptions about what people think. It is for listening as much as for talking.'
      )
    } as Entry)
  ]
};

const events: KitCollection = {
  key: 'events',
  settings: {
    name: 'Events',
    singularName: 'Event',
    route: '/events/',
    kind: 'structured',
    description: 'What is coming up at {siteName}: dates, places and how to take part.',
    taxonomies: CATEGORIES({ social: 'Social', volunteering: 'Volunteering', welcome: 'Welcome' }),
    fields: {
      // The event's own date and time. The entry's publication date is set to the same day, which is what feeds and
      // archive rows show in their date chip.
      starts: { type: 'date', label: 'Starts', time: true },
      ends: { type: 'date', label: 'Finishes', time: true },
      place: { type: 'string', label: 'Where' },
      audience: { type: 'string', label: 'Who it is for' },
      registration: { type: 'string', label: 'Taking part' },
      // Optional: an owner's real registration page. Without one the event page shows no button, and says so above.
      destination: { type: 'link', label: 'Registration link' },
      // Ticked once the event is over: its page then says so beside the date and leads to the events still to come
      // instead of the ways to take part. Nothing works this out on its own (a published site is not re-dated).
      past: {
        type: 'boolean',
        label: 'Has taken place',
        description: 'Tick once the event is over: its page then says so and points to the events still to come. Republish the site after ticking it.',
        default: false
      }
    },
    // Both are evaluated when the site is generated: the index lists events dated today or later, soonest first, and an
    // event that has passed drops off the list while keeping its own page. Change `show` to "past" for a record of them.
    archiveSort: { field: 'field.starts', direction: 'asc' },
    archiveDates: { field: 'field.starts', show: 'upcoming' }
  },
  entryLayout: 'community-faith-event',
  archiveLayout: 'community-faith-events',
  inMenu: true,
  entries: [
    entry({
      title: 'Shared supper: bring a dish',
      slug: 'shared-supper',
      publishedAt: demoDate(6),
      draft: false,
      terms: { categories: ['social'] },
      excerpt: 'A relaxed supper where everyone brings something to share. Please label what is in your dish.',
      featuredImage: sampleRef('community-faith-table'),
      values: {
        starts: demoDateTime(6, '18:30'),
        ends: demoDateTime(6, '20:30'),
        place: `${ADDRESS}, main hall`,
        audience: 'Everyone. Children are welcome with a parent or carer.',
        registration: 'Free, and no registration needed: just come along.'
      },
      body: paragraphs(
        'Bring one dish to share, as big or as small as suits you. We provide plates, cutlery, tea and a long table.',
        'Please write what is in your dish on a card so that people with allergies can choose safely.'
      )
    }),
    entry({
      title: 'Garden volunteer morning',
      slug: 'garden-volunteer-morning',
      publishedAt: demoDate(29),
      draft: false,
      terms: { categories: ['volunteering'] },
      excerpt: 'A morning of tidying and planting in the community garden behind the hall. No experience needed.',
      featuredImage: sampleRef('community-faith-garden'),
      values: {
        starts: demoDateTime(29, '10:00'),
        ends: demoDateTime(29, '12:00'),
        place: 'Cedar Garden, behind Cedar Hall',
        audience: 'Anyone who would like to help. Children are welcome with an adult.',
        registration: `Free. Please tell us you are coming (call ${PHONE} or use the contact page), so that we bring enough tools and tea.`
      },
      body: paragraphs(
        'We will weed the beds, prune the herbs and plan what to plant in spring. Tools and gloves are provided, and there is tea at the end.',
        'Wear clothes that can get muddy and shoes that you can stand in for a couple of hours.'
      )
    }),
    entry({
      title: 'Open morning for newcomers',
      slug: 'open-morning-for-newcomers',
      publishedAt: demoDate(37),
      draft: false,
      terms: { categories: ['welcome'] },
      excerpt: 'A short tour, tea and a chance to ask questions before the weekly gathering.',
      // No picture and no registration link: the page is still complete.
      values: {
        starts: demoDateTime(37, '09:45'),
        ends: demoDateTime(37, '10:30'),
        place: `${ADDRESS}, entrance hall`,
        audience: 'Anyone new here, or thinking about coming.',
        registration: 'Free, and no registration needed: just come along.'
      },
      body: 'Arrive a little early, meet a welcomer and have a look around before the weekly gathering begins. Stay for the gathering if you like, or leave afterwards.'
    }),
    entry({
      title: 'Autumn community lunch',
      slug: 'autumn-community-lunch',
      publishedAt: demoDate(-35),
      draft: false,
      terms: { categories: ['social'] },
      excerpt: 'A shared lunch for neighbours in the hall, with soup, bread and a long table.',
      values: {
        starts: demoDateTime(-35, '12:30'),
        ends: demoDateTime(-35, '14:30'),
        place: `${ADDRESS}, main hall`,
        audience: 'Everyone',
        registration: 'No registration was needed.',
        past: true
      },
      body: 'The next community lunch will be added to the events list when the date is set.'
    })
  ]
};

const faqs: KitCollection = {
  key: 'faqs',
  settings: {
    name: 'Newcomer questions',
    singularName: 'Question',
    kind: 'structured',
    // Data only: the questions are written out in the FAQ section on About, beside these records.
    pages: { detail: false, archive: false }
  },
  entries: FAQS.map((f, i) => entry({ title: f.question, slug: `question-${i + 1}`, publishedAt: demoDate(-300 + i), draft: false, body: f.answer }))
};

/**
 * Home's next few events, in the rows of the Events index: the events still to come, soonest first, at most three.
 * The query is worked out again with each visitor's own date in the exported site, so an event that has passed drops
 * off without anyone editing the page, and the section says so plainly when nothing is planned.
 */
/**
 * Home's people, read from the contacts collection (welcome coordinator first), so a contact an owner edits, adds or
 * removes changes here too. The placement's own people are the same two, for previews.
 */
function connectContacts(b: ContentBuilder, id: string): string {
  (b.nodes[id] as unknown as { listSources: unknown }).listSources = {
    people: {
      query: { collectionId: 'contacts', sort: [{ field: 'publishedAt', direction: 'asc' }], limit: 4 },
      fields: { name: 'title', role: 'field.role', bio: 'excerpt', portrait: 'featuredImage', link: 'field.email' },
      empty: `Call ${PHONE} with any question before you come.`
    }
  };
  return id;
}

function comingUp(b: ContentBuilder): string {
  const upcoming = {
    collectionId: 'events',
    // From today on (a query compares whole days), leaving out any event the owner has marked as over.
    where: [
      { field: 'field.starts', op: 'gte', value: 'today' },
      { field: 'field.past', op: 'ne', value: true }
    ],
    sort: [{ field: 'field.starts', direction: 'asc' }],
    limit: 3
  };
  return b.el(
    'events',
    'section',
    { name: 'Coming up', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt') } } },
    [
      b.el('events-width', 'div', { name: 'Coming up width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'stack', gap: tok('space.xl') } } }, [
        b.el('events-intro', 'div', { name: 'Introduction', styles: { base: { layout: 'stack', gap: tok('space.sm'), maxWidth: '40rem' } } }, [
          b.text('events-eyebrow', 'p', 'Events', { name: 'Eyebrow', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('events-heading', 'h2', 'Dates for your diary', { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
          b.text('events-lead', 'p', 'The next events from today on, soonest first.', {
            name: 'Supporting text',
            styles: { textStyle: tok('text.lead'), color: tok('color.muted') }
          })
        ]),
        agendaPanel(b, {
          prefix: 'events-',
          name: 'Upcoming events',
          source: { $query: upcoming },
          empty: 'Nothing is planned just now. New dates are added to the events page as soon as they are set.',
          rail: [
            b.text('events-when', 'p', { $item: 'field.starts' }, { name: 'Starts', datetime: { $item: 'field.starts' }, when: { $item: 'field.starts' }, styles: { base: { fontWeight: 650, color: tok('color.text') }, ...phoneOrder(ROW.date, true) } }),
            b.text('events-where', 'p', { $item: 'field.place' }, { name: 'Where', when: { $item: 'field.place' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') }, ...phoneOrder(ROW.place, true) } })
          ],
          entry: [
            b.text('events-category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }, ...phoneOrder(ROW.label, true) } }),
            linkedTitle(b, 'events-title', ROW.title, 'h3'),
            b.text('events-summary', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted'), maxWidth: '66ch' }, ...phoneOrder(ROW.summary, true) } }),
            // Each event's own answer to whether to book, so the section promises nothing a later event may not keep.
            b.text('events-taking-part', 'p', { $item: 'field.registration' }, { name: 'Taking part', when: { $item: 'field.registration' }, styles: { base: { textStyle: tok('text.small'), fontWeight: 650, color: tok('color.text'), maxWidth: tok('container.reading') }, ...phoneOrder(ROW.closing, true) } })
          ]
        }),
        b.link('events-all', collectionLink('events') as never, 'See all upcoming events', 'plain', {
          name: 'Every event',
          icon: 'arrow-right',
          iconPosition: 'end',
          styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, customCss: TAP_TARGET }
        } as never)
      ])
    ]
  );
}

export const COMMUNITY_FAITH_KIT: SiteKit = siteKit(
  {
    id: 'community-faith',
    name: 'Cedar Community',
    description:
      'A church, faith or neighbourhood community that leads with its Sunday gathering and a week of groups and meals by day and time, with an events calendar, a first-visit guide, ways to help and a contact form. Neutral wording suits a secular or a faith group; the contact form needs connecting.',
    siteTypes: ['community'],
    tags: ['church', 'faith', 'congregation', 'community centre', 'neighbourhood', 'events calendar', 'small groups', 'volunteers'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: a weekly gathering, small groups and events. Everyone is welcome.' }, (b) => [
        // The opening is Sunday: when, where and that nothing needs booking, beside people at tea after a gathering.
        // The header holds the one filled action (Plan your visit); the hero's link goes to what happens on arrival.
        b.place('hero.split', {
          eyebrow: 'Everyone welcome',
          heading: 'Join us on a Sunday morning',
          lead: 'Come on your own or bring someone along. Nobody expects you to know anyone.',
          primaryLabel: '',
          secondaryLabel: 'What happens on a first visit',
          secondaryLink: { type: 'anchor', target: 'first-visit' },
          facts: [
            { label: 'Every Sunday', value: '10:30 to 11:45 am' },
            // Non-breaking spaces keep the street number with its street.
            { label: 'Where', value: 'Cedar Hall, 12\u00a0Cedar\u00a0Lane' },
            { label: 'Booking', value: 'Not needed' }
          ],
          note: '',
          image: sampleImage('community-faith-tea')
        }),
        // Newcomer information that the opening does not already give: arriving, access, children and who to ask.
        b.place(
          'info.panel',
          {
            eyebrow: 'Your first visit',
            heading: 'What happens when you arrive',
            lead: 'Come a few minutes early if you can. Nothing is asked of you, and you can leave whenever you like.',
            items: [
              { label: 'At the door', value: 'A welcomer says hello and shows you where to sit and where the tea is.', link: NO_LINK },
              { label: 'The gathering', value: 'A shared time together, led by a volunteer. The first time, you can sit at the back and simply watch.', link: NO_LINK },
              { label: 'Afterwards', value: 'Tea, coffee and time to talk. Stay as long as you like.', link: NO_LINK },
              { label: 'Getting in', value: 'Step-free entrance from the car park, an accessible toilet and a quiet seat on request.', link: NO_LINK },
              { label: 'Children', value: 'Welcome throughout, staying with a parent or carer.', link: NO_LINK },
              { label: 'Questions first', value: `Call ${PHONE}`, link: tel(PHONE_LINK) }
            ],
            actionLabel: ''
          },
          { anchor: 'first-visit', variant: { tone: 'muted', layout: 'beside' } }
        ),
        // The week at a glance: the gathering, the shared meal and the groups, each led by its day and time, who it is
        // for and whether to just come. Each row opens its own page.
        b.place(
          'routes.audience',
          {
            eyebrow: 'Every week',
            heading: 'A week at Cedar Hall',
            lead: '',
            items: [
              { day: 'Sundays', schedule: '10:30 to 11:45 am', audience: 'For everyone', title: 'Weekly gathering', description: 'A shared time together, then tea and coffee.', joining: 'Just come along', linkLabel: '', link: entryLink(ID.weekly) },
              { day: 'First and third Mondays', schedule: '7:30 to 9:00 pm', audience: 'For adults', title: 'Conversation circle', description: 'Talking things through, around a theme the group chooses.', joining: 'Just come along', linkLabel: '', link: entryLink(ID.circle) },
              { day: 'Tuesdays', schedule: '10:00 to 11:30 am, in term time', audience: 'For families', title: 'Families together', description: 'Tea and toys for parents, carers and young children.', joining: 'Just come along', linkLabel: '', link: entryLink(ID.families) },
              { day: 'Wednesdays', schedule: '6:30 to 8:00 pm', audience: 'For everyone', title: 'Midweek shared meal', description: 'A simple meal at long tables. Nobody needs to bring anything.', joining: 'Just come along', linkLabel: '', link: entryLink(ID.meal) },
              { day: 'Thursdays', schedule: '12:00 to 1:30 pm', audience: 'For older neighbours', title: 'Friendship lunch', description: 'A cooked lunch and company, for anyone who would like a table to join.', joining: 'Ask first, so we can plan the meal', linkLabel: '', link: entryLink(ID.lunch) }
            ]
          },
          { variant: { layout: 'week' } }
        ),
        comingUp(b),
        connectContacts(b, b.place('team.grid', {
          eyebrow: 'People to ask',
          heading: 'Who to talk to before you come',
          lead: 'Volunteers who are glad to answer questions about visiting or joining a group. Each name with an address opens an email.',
          people: [
            { portrait: sampleImage('community-faith-portrait-1'), name: 'Elena Marsh', role: 'Welcome team coordinator', bio: 'Meets newcomers at the door and answers first questions.', link: email(WELCOME_EMAIL) },
            { portrait: sampleImage('community-faith-portrait-2'), name: 'David Cole', role: 'Groups coordinator', bio: 'Coordinates the groups and helps new people find one that suits them.', link: email(GROUPS_EMAIL) }
          ]
        })),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Take part',
            heading: 'Lend a hand at Cedar Hall',
            lead: 'Setting out chairs, making the tea, tending the garden or welcoming newcomers: tell us what you would like to try.',
            // The header owns the filled action; this one is the band's quieter second action.
            primaryLabel: '',
            secondaryLabel: 'See ways to help',
            secondaryLink: pageLink('get-involved')
          },
          { variant: { layout: 'band' } }
        )
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who {siteName} is, what we do and answers to common first-time questions.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'A local community, run by its neighbours',
          lead: '{siteName} brings people together through a weekly gathering, small groups and shared events.'
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'Who we are',
            heading: 'Open to everyone who lives, works or passes by',
            body: [
              'We began as a handful of neighbours who wanted somewhere to meet. Today we share a hall, a garden and a calendar, and everything is run by volunteers with a small team of coordinators.',
              'Everyone is welcome, whatever brings you. We meet to share a meal, talk, learn something new and look out for one another.'
            ],
            points: [{ text: 'Everyone is welcome, whatever brings you' }, { text: 'Run by volunteers and coordinators' }, { text: 'Most things need no booking' }],
            image: sampleImage('community-faith-table'),
            actionLabel: 'Plan your visit',
            actionLink: pageLink('gatherings')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'content.pages',
          {
            eyebrow: 'What we do',
            heading: 'Three ways to be part of it',
            lead: 'Where we meet, who we meet with and what is coming up.',
            items: [
              { pageLink: pageLink('gatherings'), title: 'Gatherings', description: 'Where and when we meet every week, and what to expect.', group: '' },
              { pageLink: collectionLink('groups'), title: 'Groups', description: 'Small groups for families, older neighbours and anyone who likes a good conversation.', group: '' },
              { pageLink: collectionLink('events'), title: 'Events', description: 'Suppers, volunteer mornings and open days, with dates and places.', group: '' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'Before your first visit',
            lead: 'Short answers to what newcomers ask most. If yours is not here, ask us.',
            items: FAQS.map((f) => ({ question: f.question, answer: answer(f.answer) }))
          }
        ),
        b.place('cta.banner', { eyebrow: 'Still wondering?', heading: 'Ask us anything before you come', lead: 'A friendly volunteer will reply.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'band' } })
      ]),
      kitPage({ key: 'gatherings', title: 'Gatherings', route: '/gatherings/', description: 'When and where {siteName} meets each week, and what to expect on a first visit.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Gatherings',
          heading: 'Our regular gatherings',
          lead: 'Where and when we meet each week, and what to expect when you arrive. Nobody needs to book.'
        }),
        b.place(
          'blog.posts',
          {
            eyebrow: 'Every week',
            heading: 'When we meet',
            collection: '@collection:gatherings',
            count: 4,
            columns: '2',
            imageShape: '3/2',
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: false,
            showReadMore: true,
            readMoreLabel: 'Gathering details'
          },
          { variant: { tone: 'default', layout: 'grid' } }
        ),
        b.place(
          'info.panel',
          {
            eyebrow: 'Your first visit',
            heading: 'Arriving at Cedar Hall',
            lead: 'The practical details, so that nothing is a surprise on the day.',
            items: [
              { label: 'Address', value: `${ADDRESS}`, link: NO_LINK },
              { label: 'Doors open', value: '15 minutes before each gathering. A welcomer will greet you.', link: NO_LINK },
              { label: 'Access', value: 'Step-free entrance, an accessible toilet and a quiet seat on request.', link: NO_LINK },
              { label: 'Children', value: 'Welcome throughout. They stay with a parent or carer.', link: NO_LINK },
              { label: 'Phone', value: PHONE, link: tel(PHONE_LINK) }
            ],
            actionLabel: 'Ask a question',
            actionLink: pageLink('contact')
          },
          { variant: { tone: 'muted', layout: 'stacked' } }
        ),
        b.place(
          'content.steps',
          {
            eyebrow: 'What to expect',
            heading: 'What happens when you arrive',
            lead: 'Four small steps, and none of them is compulsory.',
            steps: [
              { icon: 'smile', title: 'Say hello', description: 'A welcomer at the door will greet you and answer any questions.' },
              { icon: 'armchair', title: 'Find a seat', description: 'Sit wherever you like. The back rows are popular with first-timers.' },
              { icon: 'users', title: 'Take part as you wish', description: 'Join in as much or as little as feels right. Listening is fine.' },
              { icon: 'coffee', title: 'Stay for tea', description: 'Most people stay afterwards for a drink and a chat.' }
            ]
          },
          { anchor: 'what-to-expect', variant: { layout: 'split' } }
        ),
        b.place('cta.banner', { eyebrow: 'Not sure yet?', heading: 'Send us your question first', lead: 'Ask about access, children or anything else. A volunteer will reply.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'band' } })
      ]),
      kitPage({ key: 'get-involved', title: 'Get involved', route: '/get-involved/', description: 'Ways to take part in {siteName}: come along, join a group or lend a hand.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Get involved',
          heading: 'Ways to take part',
          lead: 'Come along for an hour, join a group, or give a little time to help things run.'
        }),
        b.place(
          'routes.audience',
          {
            eyebrow: 'Choose a way in',
            heading: 'Start wherever feels comfortable',
            items: [
              { audience: 'Come along', title: 'Visit a gathering', description: 'The easiest first step. Sit at the back if you like.', linkLabel: 'Plan your visit', link: pageLink('gatherings') },
              { audience: 'Meet people', title: 'Join a group', description: 'Small groups for families, older neighbours and conversation.', linkLabel: 'See the groups', link: collectionLink('groups') },
              { audience: 'Help out', title: 'Lend a hand', description: 'Set up the hall, make tea, tend the garden or welcome newcomers.', linkLabel: 'Tell us what you enjoy', link: pageLink('contact') },
              { audience: 'Suggest', title: 'Share an idea', description: 'Tell us about an event or group you would like to see.', linkLabel: 'Get in touch', link: pageLink('contact') }
            ]
          },
          { variant: { tone: 'default', layout: 'rows' } }
        ),
        b.place(
          'content.steps',
          {
            eyebrow: 'How it works',
            heading: 'Getting started takes four steps',
            lead: 'There is nothing to sign and nothing to prepare.',
            steps: [
              { icon: 'message-circle', title: 'Say hello', description: 'Come to a gathering or send us a message. Either is fine.' },
              { icon: 'handshake', title: 'Meet a welcomer', description: 'Someone will show you around and answer your questions.' },
              { icon: 'sprout', title: 'Try a group or a job', description: 'Come to a group once, or help at an event, and see how it feels.' },
              { icon: 'calendar', title: 'Come back when you like', description: 'There is no membership. Take part as often as suits you.' }
            ],
            actionLabel: 'Ask us a question',
            actionLink: pageLink('contact')
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'content.media',
          {
            eyebrow: 'Volunteering',
            heading: 'Lend a hand',
            body: [
              'Volunteers set up the hall, make tea, tend the garden and welcome newcomers at the door. Tell us what you enjoy and we will match it to a team.',
              'You can give an hour once or a few hours each month. No experience is needed.'
            ],
            points: [{ text: 'Set up and tidy the hall' }, { text: 'Cook, serve or wash up' }, { text: 'Garden on the first Saturday of the month' }],
            image: sampleImage('community-faith-garden'),
            actionLabel: 'Tell us you would like to help',
            actionLink: pageLink('contact')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'cta.banner',
          { eyebrow: 'Ready when you are', heading: 'Come to the next gathering', lead: 'It is the simplest way to see whether this is for you.', primaryLabel: 'Plan your visit', primaryLink: pageLink('gatherings'), secondaryLabel: 'Contact us', secondaryLink: pageLink('contact') },
          { variant: { layout: 'band' } }
        )
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}: ask a question, tell us you are coming, or offer to help.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Talk to us',
          lead: 'Ask a question before your first visit, tell us you are coming to an event, or offer to help.'
        }),
        b.place('contact.details', {
          heading: 'How to reach us',
          lead: 'A volunteer answers messages in the evenings, usually within two days.',
          items: [
            { icon: 'phone', label: 'Phone', value: PHONE, link: tel(PHONE_LINK) },
            { icon: 'mail', label: 'Email', value: EMAIL, link: email(EMAIL) },
            { icon: 'map-pin', label: 'Visit', value: ADDRESS, link: NO_LINK },
            { icon: 'clock', label: 'Gatherings', value: 'Sundays, 10:30 am to 11:45 am', link: NO_LINK }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place(
          'contact.form',
          {
            eyebrow: 'Send a message',
            heading: 'Prefer to write?',
            lead: 'Prefer to write it down? Send us a note, or use the phone number and email address above.',
            fields: [
              { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email address', name: 'email', type: 'email', required: true, placeholder: '' },
              {
                label: 'What is it about?',
                name: 'topic',
                type: 'select',
                required: false,
                options: [
                  { id: 'topic-1', label: 'A first visit', value: 'a-first-visit' },
                  { id: 'topic-2', label: 'A group', value: 'a-group' },
                  { id: 'topic-3', label: 'An event', value: 'an-event' },
                  { id: 'topic-4', label: 'Volunteering', value: 'volunteering' },
                  { id: 'topic-5', label: 'Something else', value: 'something-else' }
                ]
              },
              { label: 'Your message', name: 'message', type: 'textarea', required: true, placeholder: '' }
            ],
            endpoint: '',
            accessKey: ''
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'info.panel',
          {
            eyebrow: 'Finding us',
            heading: 'Getting here',
            lead: 'Cedar Hall is a short walk from the bus stop on Cedar Lane.',
            items: [
              { label: 'Address', value: ADDRESS, link: NO_LINK },
              { label: 'Arriving', value: 'Step-free entrance from the car park, with a ramp beside the steps.', link: NO_LINK },
              { label: 'Event registration', value: 'Where an event needs registering, its page says how. Most need nothing.', link: NO_LINK }
            ],
            actionLabel: 'See upcoming events',
            actionLink: collectionLink('events')
          },
          { variant: { layout: 'beside' } }
        )
      ])
    ],
    collections: [gatherings, contacts, groups, events, faqs]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Gatherings', link: pageLink('gatherings'), sub: false },
          { label: 'Events', link: collectionLink('events'), sub: false },
          { label: 'Groups', link: collectionLink('groups'), sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
          { label: 'Get involved', link: pageLink('get-involved'), sub: false },
          { label: 'Contact', link: pageLink('contact'), sub: false }
        ],
        ctaLabel: 'Plan your visit',
        ctaLink: pageLink('gatherings'),
        // The hero carries Sunday's time and place; the notice carries the week's other regular meal, so they never repeat.
        noticeTag: 'Wednesdays',
        notice: 'Midweek shared meal, 6:30 pm at Cedar Hall. Nobody needs to bring anything.',
        noticeLabel: 'About the meal',
        noticeLink: entryLink(ID.meal)
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'A friendly local community: a weekly gathering, small groups and shared events.',
        contactHeading: 'Visit and contact',
        contact: [
          { term: 'Where', label: ADDRESS, link: NO_LINK },
          { term: 'Gathering', label: 'Sundays, 10:30 to 11:45 am', link: NO_LINK },
          { term: 'Phone', label: PHONE, link: tel(PHONE_LINK) },
          { term: 'Email', label: EMAIL, link: email(EMAIL) }
        ],
        linksHeading: 'Explore',
        links2Heading: 'Take part',
        links: [
          { label: 'Gatherings', link: pageLink('gatherings'), column: '1' },
          { label: 'Events', link: collectionLink('events'), column: '1' },
          { label: 'Groups', link: collectionLink('groups'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Get involved', link: pageLink('get-involved'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        copyright: '© {year} {siteName}. All rights reserved.'
      })
    ]
  }
);
