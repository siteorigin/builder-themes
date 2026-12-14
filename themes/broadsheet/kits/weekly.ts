/**
 * The Weekly kit: a reader-funded local paper for one town (The Ashgrove Bulletin), in Broadsheet's base look as the
 * theme was first published: ink on cool paper with one red, space between sections, and the lead story set in type at
 * a page title's size beside a short note from the desk (blog.featured's quiet text layout), with no drop initial, no
 * cover and no drawing. It is the quiet, minimal option beside the Review's spread.
 *
 * Home is this week's paper: its front-page story, two stories from around town, the last two editions with what was in
 * them, the Monday email, the newsroom's notebook and how readers pay for it. Every list on Home is held to this week's
 * edition by its tag, so a story filed for next week waits until the editor turns the page: each Thursday, once the new
 * edition's stories carry its tag (its lead under Front page), the issue line and the desk's note, the edition tag on Home's three lists, the edition rows, and the masthead's and footer's This
 * week move on together (THIS_WEEK and LAST_WEEK below seed them). About is who reports and how a correction is made;
 * Support the rates; Tips the form and the desks; Search the stories.
 */
import type { LinkValue } from '@shared/types';
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, siteKit } from '@catalogue/content-dsl';
import { signupSection } from '../layouts';

const STORIES = '@collection:stories';
const NO_LINK: LinkValue = { type: 'none', target: '' };
const email = (target: string): LinkValue => ({ type: 'email', target });
/** An edition's stories: its tag's archive, which the generator lists as they are published. */
const edition = (id: string): LinkValue => ({ ...collectionLink('stories'), term: { taxonomy: 'tags', id } });

/** This week's paper and last week's: their numbers, dates and tags. */
const THIS_WEEK = { tag: 'no-412', number: '412', date: '10 December 2026', line: 'No. 412, Thursday 10 December 2026' };
const LAST_WEEK = { tag: 'no-411', number: '411', date: '3 December 2026' };

const SUPPORT = pageLink('support');
const MEMBERS_DESK = email('members@example.com');
const NEWS_DESK = email('news@example.com');

/** A line of an edition's contents: the story, a comma, and who reported it in italics. */
const piece = (title: string, writer: string) => [{ text: `${title}, ` }, { text: writer, em: true }];

/** The quiet look's story headlines: a step below a section's heading, two to a row. */
const QUIET_TITLES = { cardTitle: { base: { textStyle: tok('text.h3') } } };
/** A section's opening on the page's axis from tablet up, and on the one start edge on a phone. */
const CENTRED = { base: { textAlign: 'center', marginInline: 'auto' }, phone: { textAlign: 'start', marginInline: '0' } };

export const WEEKLY_KIT: SiteKit = siteKit(
  {
    id: 'weekly',
    name: 'Weekly',
    description: 'The quiet, minimal option: Broadsheet as it was first published, in ink on cool paper with one red and nothing drawn. For a local weekly paper or newsroom paid for by its readers: Home leads with the week’s front-page story in type beside a note from the desk, then the stories by section, the printed editions, a free Monday email, membership rates, a tip line and search.',
    tags: ['local news', 'newspaper', 'weekly paper', 'community news', 'newsroom', 'reader-funded', 'membership', 'minimal', 'quiet', 'text-only'],
    siteTypes: ['publication'],
    sampleSiteName: 'The Ashgrove Bulletin',
    siteDescription: '{siteName} is a weekly paper for the town of Ashgrove, paid for by its readers: the council, the schools, the buses and the high street, reported by three people who live here.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The front page: this week's issue line, this week's front-page story set in type as the page's h1, and across
        // the column rule the desk's short note on the rest of the paper. No picture, no initial (the quiet layout).
        b.place('blog.featured', {
          eyebrow: THIS_WEEK.line,
          heading: 'Also this week',
          headingLevel: 'h2',
          titleLevel: 'h1',
          lead: 'The 14 bus leaves Market Square for six weeks, Ashgrove Primary gets its crossing guard, and the bridge on Mill Lane closes for two nights. The planning committee meets again on the 17th.',
          showCategory: false,
          collection: STORIES,
          category: 'front',
          tag: THIS_WEEK.tag
        }, { variant: { layout: 'text-brief' } }),
        // This week's two from around town, two to a row, their headlines a step below the section's.
        b.place('blog.posts', { collection: STORIES, category: 'town', tag: THIS_WEEK.tag, showCategories: false, heading: 'Around town', lead: '', count: 2, columns: '2' }, { variant: { layout: 'grid' }, overrides: QUIET_TITLES }),
        // The printed paper: this week's and last week's, each by its number and date with what was in it, each title
        // leading to that edition's stories online.
        b.place('blog.issues', {
          eyebrow: '',
          heading: 'In print',
          headingLevel: 'h2',
          lead: 'Sixteen pages every Thursday: $1.50 in the shops on the high street, or posted to members on the yearly rate.',
          items: [
            {
              number: THIS_WEEK.number,
              date: THIS_WEEK.date,
              title: 'This week’s paper',
              link: edition(THIS_WEEK.tag),
              contents: [{ type: 'ul', items: [
                piece('The library will open on Sundays from January', 'Nadia Okoro'),
                piece('The 14 bus leaves Market Square while the road is relaid', 'Tom Reid'),
                piece('Ashgrove Primary gets a crossing guard after a year of asking', 'Ellen Marsh'),
                piece('Mill Lane bridge closes for two nights', 'Tom Reid'),
                piece('The bakery on Station Road changes hands', 'Ellen Marsh')
              ] }],
              cover: { assetId: null, alt: '' }
            },
            {
              number: LAST_WEEK.number,
              date: LAST_WEEK.date,
              title: 'Last week’s paper',
              link: edition(LAST_WEEK.tag),
              contents: [{ type: 'ul', items: [
                piece('The planning committee puts off a vote on the Mill Lane flats', 'Nadia Okoro'),
                piece('What the new parking charges pay for', 'Tom Reid'),
                piece('The swimming pool’s winter hours', 'Ellen Marsh')
              ] }],
              cover: { assetId: null, alt: '' }
            }
          ]
          // The section opens once, centred on the masthead's axis as every other section's opening does (REVIEW.md
          // D11); on a phone it shares the page's one start edge.
        }, { overrides: { heading: CENTRED, lead: CENTRED } }),
        // The free email, on the soft ground: for a reader not ready to pay, the week's meetings and closures.
        signupSection(b, {
          heading: 'The Monday briefing',
          headingLevel: 'h2',
          lead: 'One short email each Monday at seven: the week’s meetings, closures and deadlines in Ashgrove. Free.',
          submitLabel: 'Sign up',
          alternativeLabel: 'Or ask for it at news@example.com',
          alternativeLink: NEWS_DESK,
          align: 'center'
        }, { tone: 'muted' }),
        // The short items, by date, in type.
        b.place('blog.posts', { collection: STORIES, category: 'notes', tag: THIS_WEEK.tag, showCategories: false, heading: 'Notebook', lead: '', count: 2 }, { variant: { layout: 'standard' } }),
        b.place('cta.banner', {
          heading: 'Ashgrove has one newsroom, and its readers pay for it',
          lead: 'Members pay $5 a month, or $80 a year with the paper posted. Every story stays free to read.',
          note: 'Cancel any time.',
          primaryLabel: 'Become a member from $5 a month',
          primaryLink: SUPPORT
        }, { variant: { layout: 'default', tone: 'muted' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'Who reports for {siteName}, who pays for it and how it corrects its mistakes.' }, (b) => [
        // What the paper is and who owns it, said once, as the page's title over the reading column.
        b.place('content.text', {
          eyebrow: '',
          heading: 'Three reporters, one town, and no owner but its readers',
          headingLevel: 'h1',
          body: [
            'The Bulletin has covered Ashgrove every week since 1974. When its last owner closed it in 2021, three of the people who wrote it started it again, as a nonprofit paid for by the town that reads it.',
            'We go to the meetings nobody else sits through: the council, the planning committee, the school board and the bus operator’s public hearings. We print what was decided, who voted for it and when it starts.',
            'Members pay for almost all of it. A few local shops buy the advertisements in the printed paper, and none of them sees a story before it is published.',
            'Every story online is free to read, whether you pay or not. Membership pays for the reporting, so that nobody in Ashgrove has to.'
          ]
        }, { variant: { layout: 'stacked' }, overrides: { root: { base: { paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl') } } } }),
        b.place('team.grid', {
          eyebrow: '',
          heading: 'The newsroom',
          headingLevel: 'h2',
          lead: 'We work from the back room of the old post office on Station Road. Come in on Tuesday mornings.',
          showPortraits: false,
          people: [
            { name: 'Nadia Okoro', role: 'Editor', bio: 'Covers the council and the planning committee, and edits everything else.', link: NO_LINK, contact: 'news@example.com', contactLink: NEWS_DESK },
            { name: 'Tom Reid', role: 'Reporter', bio: 'Covers roads, buses and the high street. Rides the 14 most mornings.', link: NO_LINK, contact: '', contactLink: NO_LINK },
            { name: 'Ellen Marsh', role: 'Reporter', bio: 'Covers the schools, the pool and the library, writes the Notebook and looks after the members.', link: NO_LINK, contact: 'members@example.com', contactLink: MEMBERS_DESK }
          ]
        }, { variant: { tone: 'muted' } }),
        // How a mistake is put right, step by step, and where to report one.
        b.place('content.steps', {
          eyebrow: '',
          heading: 'When we get something wrong',
          headingLevel: 'h2',
          lead: 'Tell us, and we will put it right where everyone can see it.',
          stepLabel: 'Step',
          steps: [
            { icon: 'circle-check', label: '', title: 'You tell us', description: 'Use the form on the Tips page or write to news@example.com. Say which story and what it should say.', linkLabel: '', link: NO_LINK, showIcon: false },
            { icon: 'circle-check', label: '', title: 'We check it', description: 'The editor checks it against our notes and recordings, usually the same day.', linkLabel: '', link: NO_LINK, showIcon: false },
            { icon: 'circle-check', label: '', title: 'We correct the story', description: 'The story online is corrected, with a note at its foot saying what changed and when.', linkLabel: '', link: NO_LINK, showIcon: false },
            { icon: 'circle-check', label: '', title: 'We say so in print', description: 'The next Thursday’s paper prints the correction on page two.', linkLabel: '', link: NO_LINK, showIcon: false }
          ],
          actionLabel: 'Report a mistake',
          actionLink: pageLink('tips')
        })
      ]),
      kitPage({ key: 'support', title: 'Support', route: '/support/', description: 'Become a member of {siteName}, have the paper posted or give a year to someone in town.' }, (b) => [
        // The page opens on its business: the rates, under their own title.
        b.place('pricing.plans', {
          eyebrow: '',
          heading: 'Keep a newsroom in Ashgrove',
          headingLevel: 'h1',
          lead: 'Every story stays free to read. Members pay for the reporting. The printed paper is posted free to an Ashgrove address.',
          // Each rate is taken by email to the members desk until the author connects a shop, and says so.
          plans: [
            {
              name: 'Member',
              pricePrefix: '',
              price: '$5',
              period: 'a month',
              priceNote: '',
              description: 'Pays for the reporting, so the stories stay free for the whole town.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'Every story free for everyone' }], [{ text: 'A note each spring on what your money paid for' }], [{ text: 'Cancel any month' }]] }],
              actionLabel: 'Join by email',
              actionLink: MEMBERS_DESK
            },
            {
              name: 'Member with the paper',
              pricePrefix: '',
              price: '$80',
              period: 'a year',
              priceNote: 'Outside Ashgrove, postage is $20 a year more',
              description: 'The printed paper posted to you every Thursday, as well as everything a member has.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'Fifty-two printed papers a year' }], [{ text: 'Everything a member has' }], [{ text: 'Pause the post while you are away' }]] }],
              actionLabel: 'Join with the paper by email',
              actionLink: MEMBERS_DESK
            },
            {
              name: 'A year as a gift',
              pricePrefix: '',
              price: '$80',
              period: 'once',
              priceNote: 'Outside Ashgrove, postage is $20 more',
              description: 'A year of the printed paper for someone else, starting the Thursday you choose.',
              badge: '',
              features: [{ type: 'check', items: [[{ text: 'Fifty-two printed papers' }], [{ text: 'A card with your note in the first post' }], [{ text: 'Ends after a year, with no renewal' }]] }],
              actionLabel: 'Give a year by email',
              actionLink: MEMBERS_DESK
            }
          ],
          note: [{ type: 'p', spans: [{ text: 'Write to members@example.com with the rate you want and your address. We confirm the first post date before we take any payment.' }] }]
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl') } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions about membership',
          headingLevel: 'h2',
          lead: 'If yours is not here, write to members@example.com.',
          items: [
            { question: 'Do I have to pay to read the stories?', answer: [{ type: 'p', spans: [{ text: 'No. Every story is free to read online, whether you are a member or not. Members pay so that it stays that way.' }] }] },
            { question: 'Where does the money go?', answer: [{ type: 'p', spans: [{ text: 'Almost all of it goes on the three people who report and edit the paper. The rest pays for printing and the post. Each spring we send members a note on what the year cost.' }] }] },
            { question: 'Can I pick the paper up instead of having it posted?', answer: [{ type: 'p', spans: [{ text: 'Yes. Members on the monthly rate can collect a copy from the newsroom on Station Road on Thursdays, or buy one for $1.50 in the shops on the high street.' }] }] },
            { question: 'How do I cancel?', answer: [{ type: 'p', spans: [{ text: 'Write to members@example.com. A monthly membership ends at the end of the month. A yearly one runs to the end of its year, and we stop the post that week.' }] }] }
          ]
        })
      ]),
      kitPage({ key: 'tips', title: 'Tips', route: '/tips/', description: 'Send {siteName} a tip, a correction or a letter.' }, (b) => [
        // What people write to a local paper about. Not connected to any form service until the author connects it, and
        // says where to write meanwhile.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Tell us what is happening in Ashgrove',
          headingLevel: 'h1',
          lead: 'A meeting we should sit in on, a road that keeps flooding, a story we got wrong. We read everything, and we never name you without asking.',
          fields: [
            { label: 'What is happening?', name: 'tip', type: 'textarea', required: true, placeholder: '', options: [] },
            { label: 'Where', name: 'where', type: 'text', required: false, placeholder: 'A street, a school or a building', options: [] },
            { label: 'Your name', name: 'name', type: 'text', required: false, placeholder: '', options: [] },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', options: [] }
          ],
          submitLabel: 'Send the tip',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your email only to reply. You can also write to ' }, { text: 'news@example.com', link: NEWS_DESK }, { text: '.' }] }],
          endpoint: '',
          accessKey: ''
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl') } } } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Or write to a desk',
          headingLevel: 'h2',
          lead: 'Each address is read by a person, usually the same day.',
          items: [
            { icon: 'mail', label: 'News and tips', note: 'Say where and when, and how we can reach you.', value: 'news@example.com', link: NEWS_DESK },
            { icon: 'file-text', label: 'Corrections', note: 'Name the story and what it should say.', value: 'corrections@example.com', link: email('corrections@example.com') },
            { icon: 'mail', label: 'Letters', note: 'Under three hundred words, with your name and street.', value: 'letters@example.com', link: email('letters@example.com') },
            { icon: 'map', label: 'Newsroom', note: 'Open to visitors on Tuesday mornings.', value: 'The old post office, Station Road, Ashgrove', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } })
      ]),
      // The search page the masthead's start side links to (REVIEW.md D13); it is not in the menu.
      kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Search {siteName}.' }, (b) => [
        b.place('site.search', {
          eyebrow: '',
          heading: 'Search the Bulletin',
          headingLevel: 'h1',
          lead: 'Every story we have published online. Search by a street, a name or a word from a headline.',
          placeholder: 'A street, a name or a headline',
          suggestions: [{ term: 'Library' }, { term: 'Market Square' }, { term: 'Mill Lane' }]
        }),
        // Before a search is made, the newest stories to read, by date.
        b.place('blog.posts', { collection: STORIES, heading: 'The latest', lead: '', count: 4, showCategories: true }, { variant: { layout: 'standard' } })
      ])
    ],
    collections: [
      {
        key: 'stories',
        settings: {
          name: 'Stories',
          singularName: 'Story',
          route: '/stories/',
          kind: 'editorial',
          // Each story is filed under its section and the printed edition it ran in; the edition's tag archive is what
          // the edition rows on Home link to.
          taxonomies: {
            categories: { label: 'Sections', terms: { front: { label: 'Front page' }, town: { label: 'Around town' }, notes: { label: 'Notebook' } } },
            tags: {
              label: 'Tags',
              terms: {
                [THIS_WEEK.tag]: { label: `No. ${THIS_WEEK.number}` },
                [LAST_WEEK.tag]: { label: `No. ${LAST_WEEK.number}` },
                council: { label: 'The council' },
                planning: { label: 'Planning' },
                roads: { label: 'Roads and buses' },
                schools: { label: 'Schools' },
                'high-street': { label: 'The high street' }
              }
            }
          }
        },
        entryLayout: 'article',
        archiveLayout: 'index',
        inMenu: true,
        entries: [
          {
            title: 'The library will open on Sundays from January',
            terms: { categories: ['front'], tags: [THIS_WEEK.tag, 'council'] },
            publishedAt: '2026-12-10',
            draft: false,
            authors: [{ credit: 'Nadia Okoro' }],
            excerpt: 'The council voted six to three on Wednesday to open the Market Square library from noon to five on Sundays, paid for by closing an hour earlier on Mondays.',
            body: [
              'From Sunday 10 January the library on Market Square will open from noon to five, the first Sunday hours it has had since 2011. The council voted for the change six to three on Wednesday night, after an hour and a half of public comment.',
              'The hours cost nothing extra. The library will close at six on Mondays instead of seven, and the two staff who work the Monday evening will move to Sunday afternoon. Both told the meeting they had asked for the change.',
              '## Why Sunday',
              'The library counted its visitors for a year. Monday after six was the quietest hour of its week, with eleven people on an average evening. A petition for Sunday hours, started by the parents of the Saturday story club, had 640 names.',
              '“It is the one day most people in this town are not at work,” said Councillor Ruth Pell, who proposed the change. “It was strange that the library was not open on it.”',
              '## Who voted against',
              'The three councillors who voted against said they supported Sunday opening but wanted a six-month trial first. The change can be reviewed at any council meeting.',
              'The library’s new hours are on its door and on the council’s website. The Bulletin will print them on page two each week until March.'
            ].join('\n\n')
          },
          {
            title: 'The 14 bus leaves Market Square while the road is relaid',
            terms: { categories: ['town'], tags: [THIS_WEEK.tag, 'roads'] },
            publishedAt: '2026-12-09',
            draft: false,
            authors: [{ credit: 'Tom Reid' }],
            excerpt: 'For six weeks from Monday the 14 will stop on Bell Street instead of the square. The nearest stop for the library is now four minutes’ walk away.',
            body: [
              'From Monday 14 December the 14 bus will not go through Market Square while the road is dug up and relaid. It will run along Bell Street and stop outside the fire station, about four minutes’ walk from the square.',
              'The operator says the work should take six weeks. The timetable does not change. If you need step-free help between the stop and the square, the operator asks you to call its office the day before.'
            ].join('\n\n')
          },
          {
            title: 'Ashgrove Primary gets a crossing guard after a year of asking',
            terms: { categories: ['town'], tags: [THIS_WEEK.tag, 'schools'] },
            publishedAt: '2026-12-08',
            draft: false,
            authors: [{ credit: 'Ellen Marsh' }],
            excerpt: 'Parents asked for a guard on Orchard Road after two near misses last winter. From January there will be one, mornings and afternoons.',
            body: [
              'There will be a crossing guard on Orchard Road outside Ashgrove Primary from the first day of the spring term, mornings from 8:15 and afternoons from 3:00.',
              'Parents first asked for one in January, after two children were nearly hit by cars on the same week. The county agreed in November to pay for the post, and the school has hired a guard who lives on Orchard Road.'
            ].join('\n\n')
          },
          {
            title: 'Mill Lane bridge closes for two nights',
            terms: { categories: ['notes'], tags: [THIS_WEEK.tag, 'roads'] },
            publishedAt: '2026-12-07',
            draft: false,
            authors: [{ credit: 'Tom Reid' }],
            excerpt: 'The bridge closes to cars from ten at night to six in the morning on 15 and 16 December while its railings are repaired. People on foot can still cross.',
            body: 'The Mill Lane bridge will be closed to cars from 10 p.m. to 6 a.m. on Tuesday 15 and Wednesday 16 December while its railings are repaired. People on foot and on bicycles can still cross. The diversion is signed along Ferry Road.'
          },
          {
            title: 'The bakery on Station Road changes hands',
            terms: { categories: ['notes'], tags: [THIS_WEEK.tag, 'high-street'] },
            publishedAt: '2026-12-06',
            draft: false,
            authors: [{ credit: 'Ellen Marsh' }],
            excerpt: 'After thirty-one years the Hollands are retiring. Their head baker is taking over, with the same recipes and the same hours.',
            body: 'After thirty-one years, Jim and Pat Holland are retiring from the bakery on Station Road. Their head baker, Leila Haddad, who has worked there for nine years, is taking it over on 1 January. She says the bread, the recipes and the hours will stay the same.'
          },
          {
            title: 'The planning committee puts off a vote on the Mill Lane flats',
            terms: { categories: ['front'], tags: [LAST_WEEK.tag, 'planning'] },
            publishedAt: '2026-12-03',
            draft: false,
            authors: [{ credit: 'Nadia Okoro' }],
            excerpt: 'The committee wants a new flood report before it decides on forty flats beside the river. The next meeting is on 17 December.',
            body: [
              'The planning committee put off its decision on forty flats on the old dairy site on Mill Lane on Tuesday, and asked the developer for a new report on flooding before it meets again on 17 December.',
              'The site floods about once every five years. The developer’s report said the flats would stand on raised ground and add no water to the river. Residents of Ferry Road told the committee their gardens flooded in February for the first time.',
              'Anyone can speak at the next meeting. Ask the council’s planning office by 14 December to be put on the list.'
            ].join('\n\n')
          },
          {
            title: 'What the new parking charges pay for',
            terms: { categories: ['town'], tags: [LAST_WEEK.tag, 'council', 'high-street'] },
            publishedAt: '2026-12-02',
            draft: false,
            authors: [{ credit: 'Tom Reid' }],
            excerpt: 'Parking on the high street will cost $1 an hour from February. The council says the money will repair the town’s two car parks.',
            body: [
              'From 1 February, parking on the high street will cost $1 an hour between nine and five, Monday to Saturday. The first half hour stays free.',
              'The council expects the charges to raise about $60,000 a year, and says all of it will go on resurfacing the Bell Street and Station Road car parks, which have not been repaired since 2009.'
            ].join('\n\n')
          },
          {
            title: 'The swimming pool’s winter hours',
            terms: { categories: ['notes'], tags: [LAST_WEEK.tag, 'schools'] },
            publishedAt: '2026-12-01',
            draft: false,
            authors: [{ credit: 'Ellen Marsh' }],
            excerpt: 'Early swims start at seven instead of six until March, and the pool closes for the week after Christmas.',
            body: 'Until the end of February the pool on Orchard Road opens at 7 a.m. instead of 6 on weekdays, to save on heating. It closes from 26 December to 1 January. Lessons for schools carry on as usual.'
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
          { label: 'Stories', link: collectionLink('stories') },
          { label: 'About', link: pageLink('about') },
          { label: 'Tips', link: pageLink('tips') }
        ],
        // The nameplate's sides (REVIEW.md D13), each for a task the section row does not offer: search and this week's
        // stories (the edition's tag, where the row's Stories is all of them) at the start; the outlined action at the
        // end. Search shows once the site has a search page.
        showSearch: true,
        startLabel: 'This week',
        startLink: edition(THIS_WEEK.tag),
        ctaLabel: 'Support',
        ctaLink: SUPPORT
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Ashgrove’s weekly paper since 1974. Printed on Thursdays.',
        linksHeading: 'Read',
        links2Heading: 'The paper',
        links: [
          { label: 'Stories', link: collectionLink('stories'), column: '1' },
          { label: 'This week', link: edition(THIS_WEEK.tag), column: '1' },
          { label: 'Search', link: pageLink('search'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '2' },
          { label: 'Support', link: SUPPORT, column: '2' },
          { label: 'Tips', link: pageLink('tips'), column: '2' }
        ],
        contact: [
          { label: 'news@example.com', link: NEWS_DESK },
          { label: 'members@example.com', link: MEMBERS_DESK },
          { label: 'The old post office, Station Road', link: NO_LINK }
        ],
        copyright: '© {year} {siteName}. A nonprofit weekly paper, paid for by its readers.'
      })
    ]
  }
);
