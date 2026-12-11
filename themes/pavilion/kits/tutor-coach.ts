/**
 * The Clear Path Learning kit: a small, independent tutor's website. It explains who the lessons are for (routes by
 * learner level), how a first conversation and the lessons work, what the formats are, and how to ask. It makes no
 * promise about grades or exam results, and states no qualifications: those are the tutor's to add.
 *
 * Route plan
 *   /                         Home            hero.split, routes.audience, content.steps, content.media (tutor),
 *                                             info.panel, faq.list, cta.banner (inverse)
 *   /programmes/              Programmes      the `programmes` collection's index (collection archive, layout
 *                                             tutor-coach-programmes)
 *   /programmes/<slug>/       Programme       one entry of `programmes` (layout tutor-coach-programme)
 *   /approach/                Approach        intro.page, content.text, features.alternating, content.steps, cta.banner
 *   /about/                   About           intro.page, content.media (portrait), info.panel, content.text, cta.banner
 *   /faqs/                    FAQs            intro.page, faq.list, cta.banner
 *   /contact/                 Contact         intro.page, contact.form (not connected), contact.details, block.callout
 *
 * Collections: `programmes` (4, entry and index pages), `instructors` (1, data only: the tutor's profile), `faqs` (6,
 * data only: the questions the Home and FAQs pages show). The process steps (4) are the content.steps placements'
 * own items. The four programmes' subject is their category and their learner level a grouping of its own, so the
 * Home routes link straight to one level's archive.
 *
 * Setup state, for the author and not the visitor: the enquiry form is not connected (no endpoint), no scheduler
 * is linked, and fees, hours, address and qualifications are placeholders the tutor replaces.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { demoDate } from './dates';

const PROGRAMMES = '@collection:programmes';
const NO_LINK = { type: 'none', target: '' };
const level = (id: string) => ({ ...collectionLink('programmes'), term: { taxonomy: 'levels', id } });

/** The four steps of working together: shown on Home and on Approach, and written once. */
const STEPS = [
  { icon: 'message-circle', title: 'You get in touch', description: 'Tell us who the learner is, what is hard at the moment and what you would like lessons to help with.' },
  { icon: 'search', title: 'An introductory conversation', description: 'We talk it through, and look at a piece of the learner’s own work if they are happy to share one. We say honestly whether lessons are likely to help.' },
  { icon: 'map', title: 'A plan you can read', description: 'If we go ahead, you get a short written plan: the first goals, the format and how often we meet.' },
  { icon: 'refresh-cw', title: 'Lessons, then a review', description: 'Each lesson ends with what to practise before the next. After a few weeks we review the plan together and change it if it is not working.' }
];

/** The six questions of the `faqs` collection; the pages show them as a list of questions and answers. */
const FAQS: Array<{ question: string; answer: string }> = [
  { question: 'Who are lessons for?', answer: 'Primary and secondary school learners, sixth-form and college students, and adults returning to maths or English. The programmes page says which level each programme is written for.' },
  { question: 'Do you guarantee better grades?', answer: 'No. Progress depends on the learner, the time and the practice between lessons, so we make no promise about marks or exam results. We agree goals together and review them as we go.' },
  { question: 'What is the difference between one-to-one, small group and online?', answer: 'One-to-one lessons are planned around a single learner. Small groups are a few learners at a similar level working on the same programme. Online lessons are held by video call, one learner at a time, with a shared screen for working through problems.' },
  { question: 'What happens in the introductory conversation?', answer: 'A short, relaxed conversation about the learner, what they find difficult and what they enjoy. It is the way to find out whether lessons are a good fit before anything is agreed.' },
  { question: 'What do lessons cost, and how often do we meet?', answer: 'Fees are explained in the introductory conversation, before anything is booked. How often to meet is agreed in the plan and can change after a review.' },
  { question: 'What should I send with my enquiry?', answer: 'Contact details, the programme you are interested in, the learner’s level and the format you prefer. Please do not send health, exam-access or other sensitive details through the form. We can talk about those in the conversation, if you choose to.' }
];

const faqItems = (count = FAQS.length) => FAQS.slice(0, count).map(({ question, answer }) => ({ question, answer: [answer] }));
const stepItems = () => STEPS.map((s) => ({ ...s }));

const FORM_FIELDS = [
  { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
  { label: 'Email address', name: 'email', type: 'email', required: true, placeholder: '' },
  { label: 'Phone number', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional.' },
  {
    label: 'Programme you are asking about',
    name: 'programme',
    type: 'select',
    required: true,
    options: ['Maths confidence', 'Reading and writing club', 'Study skills sessions', 'Adult returners: maths and English', 'Not sure yet'].map((label, i) => ({ id: `programme-${i + 1}`, label, value: label }))
  },
  {
    label: 'Learner level',
    name: 'learner-level',
    type: 'select',
    required: true,
    options: ['Primary school', 'Secondary school', 'Sixth form or college', 'Adult'].map((label, i) => ({ id: `level-${i + 1}`, label, value: label }))
  },
  {
    label: 'Preferred format',
    name: 'format',
    type: 'choice',
    required: true,
    options: ['One-to-one', 'Small group', 'Online', 'No preference'].map((label, i) => ({ id: `format-${i + 1}`, label, value: label }))
  },
  {
    label: 'Anything else we should know',
    name: 'message',
    type: 'textarea',
    required: false,
    placeholder: '',
    hint: 'A line or two is plenty. Please leave out health, exam-access and other sensitive details.'
  }
];

export const TUTOR_COACH_KIT: SiteKit = siteKit(
  {
    id: 'tutor-coach',
    name: 'Clear Path Learning',
    description:
      'An independent tutor’s website: lessons by subject and level, a four-step way of working, formats and practical details, and an enquiry form. Sample organisation; enquiry form not connected, no scheduler linked, fees and qualifications left for the tutor to add, and the tutor’s name, introduction, address and hours are samples to replace.',
    siteTypes: ['business', 'personal'],
    tags: ['tutor', 'tutoring', 'education', 'lessons', 'coach', 'learning', 'programmes', 'sample content', 'setup incomplete: enquiry form and scheduler'],
    siteDescription: '{siteName} is an independent tutor offering one-to-one, small-group and online lessons in maths, reading and writing, and study skills.',
    pages: [
      kitPage(
        { key: 'home', title: 'Home', route: '/', description: 'Independent tutoring in maths, reading and writing, and study skills: one-to-one, small group and online.' },
        (b) => [
          b.place(
            'hero.split',
            {
              eyebrow: 'Independent tutoring',
              heading: 'Lessons that start from where the learner is',
              lead: 'Maths, reading and writing, and study skills. Tell us about the learner and we will say honestly whether lessons are likely to help.',
              primaryLabel: 'Ask about lessons',
              primaryLink: pageLink('contact'),
              secondaryLabel: 'See the programmes',
              secondaryLink: collectionLink('programmes'),
              facts: [
                { label: 'Formats', value: 'One-to-one, small group or online' },
                { label: 'Levels', value: 'Primary school to adult' },
                { label: 'First step', value: 'An introductory conversation' }
              ],
              note: '',
              image: sampleImage('tutor-coach-desk')
            },
            {}
          ),
          b.place(
            'routes.audience',
            {
              eyebrow: 'Where to start',
              heading: 'Find lessons for your learner',
              lead: 'Choose the level that fits best. Each link shows the programmes written for it.',
              items: [
                { audience: 'Primary school', title: 'Reading, writing and number', description: 'Small-group lessons that build the basics and the habit of practising.', linkLabel: 'Primary programmes', link: level('primary') },
                { audience: 'Secondary school', title: 'Maths and study skills', description: 'One-to-one and online lessons for rebuilding confidence and working more steadily.', linkLabel: 'Secondary programmes', link: level('secondary') },
                { audience: 'Sixth form and college', title: 'Study routines', description: 'Planning, note-taking and revision habits, held online around a busy week.', linkLabel: 'Post-16 programmes', link: level('post-16') },
                { audience: 'Adult learners', title: 'Back to maths and English', description: 'Patient one-to-one lessons for adults returning to study or needing a refresher.', linkLabel: 'Adult programmes', link: level('adult') }
              ]
            },
            { variant: { tone: 'muted', layout: 'rows' } }
          ),
          b.place('content.steps', {
            eyebrow: 'How we work',
            heading: 'Four steps from first message to lessons',
            lead: 'There is no pressure to book. The first conversation is how we both find out whether lessons are a good fit.',
            steps: stepItems(),
            actionLabel: 'Read about the approach',
            actionLink: pageLink('approach')
          }),
          b.place(
            'content.media',
            {
              eyebrow: 'Your tutor',
              heading: 'Nadia Brennan',
              body: [
                'Nadia teaches maths, reading and writing, and study skills, to learners from primary school to adulthood. Every learner starts with a conversation about what feels hard at the moment.',
                'Lessons are patient and practical: one idea at a time, in the learner’s own words, with a small task to take away.'
              ],
              points: [],
              image: sampleImage('tutor-coach-tutor'),
              actionLabel: 'About the tutor',
              actionLink: pageLink('about')
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          ),
          b.place('info.panel', {
            eyebrow: 'Practical details',
            heading: 'Formats, places and times',
            lead: 'How, where and when lessons happen, and what comes first.',
            items: [
              { label: 'Formats', value: 'One-to-one\nSmall group\nOnline', link: NO_LINK },
              { label: 'Where', value: 'Online, or at 12 Cedar Lane', link: NO_LINK },
              { label: 'When', value: 'After school and at weekends, by arrangement', link: NO_LINK },
              { label: 'Fees', value: 'Explained in the introductory conversation, before anything is booked', link: NO_LINK },
              { label: 'First step', value: 'An introductory conversation, to decide whether lessons fit', link: NO_LINK }
            ],
            actionLabel: 'Ask about lessons',
            actionLink: pageLink('contact')
          }, { variant: { layout: 'beside' } }),
          b.place(
            'faq.list',
            { eyebrow: 'Questions', heading: 'What parents and learners ask first', lead: 'More answers are on the FAQs page.', items: faqItems(4) },
            { variant: { tone: 'muted' } }
          ),
          b.place(
            'cta.banner',
            {
              eyebrow: 'Introductory enquiry',
              heading: 'Tell us about the learner',
              lead: 'A few details are enough to start: the programme, the level and the format you prefer. We will reply with what happens next.',
              primaryLabel: 'Ask about lessons',
              primaryLink: pageLink('contact'),
              secondaryLabel: 'Read the FAQs',
              secondaryLink: pageLink('faqs')
            },
            { variant: { layout: 'band' } }
          )
        ]
      ),
      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How lessons are planned and taught, and what we do not promise.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Approach', heading: 'How lessons work', lead: 'Plain explanations, small steps and regular reviews: what to expect from the first conversation onwards.' }),
        b.place('content.text', {
          eyebrow: 'Principles',
          heading: 'What guides the lessons',
          body: [
            '**Start where the learner is.** The first lessons find out what is already secure and what is not, so time is spent on the right things.',
            '**One idea at a time.** A new idea is explained, tried, explained back in the learner’s own words, then practised.',
            '**Practice that fits.** Each lesson ends with a short task for the days between, sized to be done.',
            '**Honest progress.** We review the plan together after a few weeks and change it if it is not working. We do not promise grades or exam results.'
          ]
        }),
        b.place(
          'features.alternating',
          {
            eyebrow: 'In practice',
            lead: 'Three ways a session can go.',
            heading: 'What a lesson can look like',
            items: [
              { eyebrow: 'Working it out', title: 'Sketch the problem first', text: 'On paper or on a shared screen, we draw the problem before we solve it, so the learner can see why each step follows.', image: sampleImage('tutor-coach-tablet'), side: 'start', linkLabel: '', link: NO_LINK },
              { eyebrow: 'Small groups', title: 'A table for a few learners', text: 'Small-group sessions bring together a few learners at a similar level, with time for each to talk through their thinking.', image: sampleImage('tutor-coach-table'), side: 'end', linkLabel: 'See the programmes', link: collectionLink('programmes') },
              { eyebrow: 'Beyond the lesson', title: 'Reading and practice at home', text: 'Reading lists and short practice tasks are chosen with the learner, so that what happens between lessons is something they can do.', image: sampleImage('tutor-coach-shelf'), side: 'start', linkLabel: '', link: NO_LINK }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('content.steps', { eyebrow: 'Working together', heading: 'From first message to lessons', lead: 'The same four steps for every learner.', steps: stepItems() }, { variant: { layout: 'split' } }),
        b.place(
          'cta.banner',
          { eyebrow: 'Next step', heading: 'Ask about lessons', lead: 'Tell us who the learner is and what you hope lessons will help with.', primaryLabel: 'Ask about lessons', primaryLink: pageLink('contact') },
          { variant: { layout: 'band' } }
        )
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About the tutor behind {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'About your tutor', lead: 'Who teaches, how they teach and what to expect from the first lesson.' }),
        b.place(
          'content.media',
          {
            eyebrow: 'Nadia Brennan',
            heading: 'Patient, practical lessons',
            body: [
              'Nadia teaches maths, reading and writing, and study skills to learners from primary school to adulthood. She works best with learners who have lost confidence, and with families who want to understand the plan.',
              'Lessons are unhurried. A learner is never rushed past a question, and every session ends with something small to try before the next.'
            ],
            points: [],
            image: sampleImage('tutor-coach-tutor'),
            actionLabel: 'Ask about lessons',
            actionLink: pageLink('contact')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'info.panel',
          {
            eyebrow: 'Background',
            heading: 'Qualifications, experience and checks',
            lead: 'Families are right to ask. Ask in your enquiry, and the details are shared in full before the first lesson.',
            items: [
              // The tutor's own qualifications, experience and checks: empty, their rows stay hidden until they are added.
              { label: 'Qualifications', value: '', link: NO_LINK },
              { label: 'Teaching experience', value: '', link: NO_LINK },
              { label: 'Background and safeguarding checks', value: 'Shared before the first lesson: ask in your enquiry', link: NO_LINK }
            ]
          },
          { variant: { tone: 'muted', layout: 'stacked' } }
        ),
        b.place('content.text', {
          eyebrow: 'Working with families',
          heading: 'You are part of the plan',
          body: [
            'Parents and carers see the plan, and can ask for a review at any time. Adult learners set their own goals.',
            'Lessons take place online, or at a venue agreed with you. The practical details are on the home page and can be changed to match how you work.'
          ]
        }),
        b.place(
          'cta.banner',
          { eyebrow: 'Next step', heading: 'Start with a conversation', lead: 'Ask about lessons and we will reply with what happens next.', primaryLabel: 'Ask about lessons', primaryLink: pageLink('contact') },
          { variant: { layout: 'band' } }
        )
      ]),
      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Answers to common questions about lessons, formats and fees.' }, (b) => [
        b.place('intro.page', { eyebrow: 'FAQs', heading: 'Questions and answers', lead: 'About lessons, formats, fees and what to send. Anything missing? Ask.' }),
        b.place('faq.list', { eyebrow: '', heading: 'Common questions', lead: 'Short, honest answers.', items: faqItems() }),
        b.place(
          'cta.banner',
          { eyebrow: 'Still wondering?', heading: 'Ask us directly', lead: 'If your question is not here, send it with your enquiry.', primaryLabel: 'Ask about lessons', primaryLink: pageLink('contact') },
          { variant: { layout: 'band' } }
        )
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask about lessons with {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Ask about lessons', lead: 'Tell us who the learner is and what you would like lessons to help with.' }),
        b.place(
          'contact.form',
          {
            eyebrow: '',
            heading: 'Your enquiry',
            lead: 'Contact details, the programme, the learner’s level and your preferred format. Nothing else is needed.',
            fields: FORM_FIELDS,
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send enquiry',
            privacyNotice: ['This form is not connected to an email or form service yet, so nothing sent here reaches anyone. Use the contact details below until it is.']
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('contact.details', {
          eyebrow: 'Other ways to reach us',
          heading: 'Contact details',
          lead: 'Write, call or use the form above: whichever suits you.',
          items: [
            { icon: 'mail', label: 'Email', value: 'lessons@example.com', link: { type: 'email', target: 'lessons@example.com' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0142', link: { type: 'tel', target: '+15550142' } },
            { icon: 'map-pin', label: 'Where', value: '12 Cedar Lane, or online', link: NO_LINK },
            { icon: 'clock', label: 'Hours', value: 'After school and weekends, by arrangement', link: NO_LINK }
          ]
        }),
        b.place(
          'block.callout',
          {
            icon: 'calendar',
            heading: 'Prefer to pick a time?',
            text: 'If you use an online scheduler, add its link to this button. Until then, the form and the details above are the way to ask.'
          },
          { variant: { tone: 'muted' } }
        )
      ])
    ],
    collections: [
      {
        key: 'programmes',
        settings: {
          name: 'Programmes',
          singularName: 'Programme',
          kind: 'structured',
          route: '/programmes/',
          pages: { detail: true, archive: true },
          hasBody: true,
          taxonomies: {
            categories: { label: 'Subject', terms: { maths: { label: 'Maths' }, english: { label: 'Reading and writing' }, 'study-skills': { label: 'Study skills' } } },
            levels: { label: 'Learner level', terms: { primary: { label: 'Primary school' }, secondary: { label: 'Secondary school' }, 'post-16': { label: 'Sixth form and college' }, adult: { label: 'Adult' } } }
          },
          fields: {
            format: {
              type: 'enum',
              label: 'Format',
              default: 'one-to-one',
              options: [
                { value: 'one-to-one', label: 'One-to-one' },
                { value: 'small-group', label: 'Small group' },
                { value: 'online', label: 'Online' }
              ]
            },
            objectives: { type: 'richtext', label: 'What we work on', default: [] },
            sessionStructure: { type: 'richtext', label: 'How a session runs', default: [] },
            enquiry: { type: 'link', label: 'Enquiry destination', default: { type: 'none', target: '' } }
          },
          archiveSort: { field: 'publishedAt', direction: 'asc' }
        },
        entryLayout: 'tutor-coach-programme',
        archiveLayout: 'tutor-coach-programmes',
        inMenu: true,
        entries: [
          {
            title: 'Maths confidence',
            publishedAt: demoDate(-120),
            draft: false,
            terms: { categories: ['maths'], levels: ['secondary'] },
            excerpt: 'Secondary school learners, one-to-one. Rebuilding confidence with number and algebra, one step at a time.',
            featuredImage: sampleRef('tutor-coach-desk'),
            body: 'For learners who feel they have lost the thread in maths. We go back to the last idea that was secure and rebuild from there, so that new topics have something to stand on. Lessons are planned around the learner’s own schoolwork where they are happy to bring it.',
            values: {
              format: 'one-to-one',
              objectives: ['- Find what is already secure, and what is not', '- Work through number, fractions and early algebra at a steady pace', '- Practise explaining each step in the learner’s own words', '- Build a short routine for practice between lessons'],
              sessionStructure: ['A lesson runs for about an hour.', '1. A warm-up on something already secure.', '2. One new idea, explained and tried together.', '3. Independent practice with the tutor nearby.', '4. A short task to take away.'],
              enquiry: { type: 'page', target: '@page:contact' }
            }
          },
          {
            title: 'Reading and writing club',
            publishedAt: demoDate(-100),
            draft: false,
            terms: { categories: ['english'], levels: ['primary'] },
            excerpt: 'Primary school learners, in a small group. Reading together, talking about books and writing a little each week.',
            featuredImage: sampleRef('tutor-coach-shelf'),
            body: 'A small group of learners at a similar level, reading and writing together around a table. Books are chosen with the group, and writing is short, frequent and kind: the aim is to enjoy it enough to do it at home.',
            values: {
              format: 'small-group',
              objectives: ['- Read aloud and silently with growing ease', '- Talk about what we read, and why', '- Write short pieces, then improve them together', '- Choose books to enjoy between sessions'],
              sessionStructure: ['Sessions run weekly, after school.', '1. Settle in and share what we have read.', '2. Read a short text together.', '3. Write for ten minutes, then share.', '4. Choose something to read before next time.'],
              enquiry: { type: 'page', target: '@page:contact' }
            }
          },
          {
            title: 'Study skills sessions',
            publishedAt: demoDate(-80),
            draft: false,
            terms: { categories: ['study-skills'], levels: ['secondary', 'post-16'] },
            excerpt: 'Secondary and sixth-form learners, online. Planning a week, taking notes and revising in a way that sticks.',
            featuredImage: sampleRef('tutor-coach-tablet'),
            body: 'Online sessions for learners who want to feel more in control of their work. We look at how the week is actually spent, then try planning, note-taking and revision methods until the learner finds a few that work for them. This programme builds habits; it does not promise any grade or result.',
            values: {
              format: 'online',
              objectives: ['- Plan a week of study that fits real life', '- Try different ways to take and review notes', '- Break large tasks into steps that can be started', '- Review what is working, and drop what is not'],
              sessionStructure: ['Online by video call, one learner at a time.', '1. Review the week since last time.', '2. Try one method together on the learner’s own work.', '3. Agree what to test before the next session.'],
              enquiry: { type: 'page', target: '@page:contact' }
            }
          },
          {
            title: 'Adult returners: maths and English',
            publishedAt: demoDate(-60),
            draft: false,
            terms: { categories: ['maths', 'english'], levels: ['adult'] },
            excerpt: 'Adult learners, one-to-one. Patient lessons for returning to study or refreshing everyday maths and English.',
            featuredImage: sampleRef('tutor-coach-table'),
            body: 'For adults returning to study, preparing for a course or wanting to feel steadier with numbers and writing. Goals are the learner’s own, and so is the pace. There is no assumption about what you should already know.',
            values: {
              format: 'one-to-one',
              objectives: ['- Agree your own goals and the pace you want', '- Refresh the number and writing skills you use most', '- Work with material from your own life or course', '- Review the plan together whenever you like'],
              sessionStructure: ['Sessions are arranged around your week.', '1. Begin with what you want to get done.', '2. Work through it together.', '3. Agree one small thing to try before next time.'],
              enquiry: { type: 'page', target: '@page:contact' }
            }
          }
        ]
      },
      {
        key: 'instructors',
        settings: {
          name: 'Tutor profile',
          singularName: 'Tutor',
          kind: 'structured',
          pages: { detail: false, archive: false },
          hasBody: true,
          fields: {
            role: { type: 'string', label: 'Role', default: '' },
            subjects: { type: 'string', label: 'Subjects taught', default: '' },
            qualifications: { type: 'string', label: 'Qualifications (supplied by the tutor)', default: '' }
          }
        },
        entries: [
          {
            title: 'Nadia Brennan',
            publishedAt: demoDate(-200),
            draft: false,
            featuredImage: sampleRef('tutor-coach-tutor'),
            body: 'Teaches maths, reading and writing, and study skills, one step at a time.',
            values: { role: 'Independent tutor', subjects: 'Maths, reading and writing, study skills', qualifications: '' }
          }
        ]
      },
      {
        key: 'faqs',
        settings: {
          name: 'FAQs',
          singularName: 'Question',
          kind: 'structured',
          pages: { detail: false, archive: false },
          hasBody: true
        },
        entries: FAQS.map(({ question, answer }, i) => ({ title: question, publishedAt: demoDate(-300 + i), draft: false, body: answer }))
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Programmes', link: collectionLink('programmes'), sub: false },
          { label: 'Approach', link: pageLink('approach'), sub: false },
          { label: 'About', link: pageLink('about'), sub: false },
          { label: 'FAQs', link: pageLink('faqs'), sub: false },
          { label: 'Contact', link: pageLink('contact'), sub: false }
        ],
        ctaLabel: 'Ask about lessons',
        ctaLink: pageLink('contact'),
        noticeTag: 'Lessons',
        notice: 'After school and at weekends, online or in person.',
        noticeLabel: '',
        noticeLink: NO_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Independent tutoring in maths, reading and writing, and study skills.',
        contactHeading: 'Contact',
        contact: [
          { term: 'Where', label: '12 Cedar Lane, or online', link: NO_LINK },
          { term: 'When', label: 'After school and weekends, by arrangement', link: NO_LINK },
          { term: 'Phone', label: '+1 555 0142', link: { type: 'tel', target: '+15550142' } },
          { term: 'Email', label: 'lessons@example.com', link: { type: 'email', target: 'lessons@example.com' } }
        ],
        linksHeading: 'Lessons',
        links2Heading: 'Questions',
        links: [
          { label: 'Programmes', link: collectionLink('programmes'), column: '1' },
          { label: 'Approach', link: pageLink('approach'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'FAQs', link: pageLink('faqs'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
