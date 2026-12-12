/**
 * The Consultant kit: Northline Advisory, a small advisory practice for owner-led and mid-sized businesses.
 *
 * Route plan
 *   /                    Home                  static page (kit page `home`)
 *   /services/           Services index        collection `services` (archive layout consultant-service-archive)
 *   /services/<slug>/    Service detail        collection `services` (entry layout consultant-service-entry)
 *   /approach/           Approach              static page (`approach`)
 *   /case-studies/       Case studies index    collection `case-studies` (archive layout consultant-case-archive)
 *   /case-studies/<slug>/ Case study detail    collection `case-studies` (entry layout consultant-case-entry)
 *   /about/              About                 static page (`about`); the two people are a static team.grid, not a collection
 *   /contact/            Contact               static page (`contact`), the enquiry form
 *   /privacy/            Privacy               static page (`privacy`), footer only
 *
 * Links to each route: the header menu (Services, Approach, Case studies, About) and its action button
 * (Contact); the footer (the same, plus Privacy); Home links to Services (hero), Contact (hero, closing banner) and Case
 * studies (the selected case study). Every service and case-study page links back to Contact and across to its siblings.
 *
 * Sample entries are illustrative: a fictional practice, services described by scope, case studies described by the
 * situation and the work, with no figures, clients or endorsements.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

/** The index rows of a collection, each linking to its page. */
const ROWS = { title: 'title', description: 'excerpt', link: 'entryLink' };

/** Places a component whose `items` list shows a collection's published entries, so a new entry reaches the page by itself. */
function connected(b: ContentBuilder, componentId: string, props: Record<string, unknown>, opts: Parameters<ContentBuilder['place']>[2], collectionId: string, direction: 'asc' | 'desc' = 'asc'): string {
  const id = b.place(componentId, props, opts);
  Object.assign(b.nodes[id], { listSources: { items: { query: { collectionId, sort: [{ field: 'publishedAt', direction }] }, fields: ROWS } } });
  return id;
}

const SERVICE_FIELDS = {
  facts: {
    type: 'list',
    label: 'At a glance',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } }
  },
  deliverables: {
    type: 'list',
    label: 'What the client receives',
    itemLabel: 'Deliverable',
    titleField: 'title',
    fields: { title: { type: 'string', label: 'Title' }, detail: { type: 'string', label: 'Detail', multiline: true } }
  }
};

const CASE_FIELDS = {
  sector: { type: 'string', label: 'Sector' },
  facts: {
    type: 'list',
    label: 'The engagement',
    itemLabel: 'Fact',
    titleField: 'label',
    fields: { label: { type: 'string', label: 'Label', required: true }, value: { type: 'string', label: 'Value' } }
  },
  changes: {
    type: 'list',
    label: 'What changed',
    itemLabel: 'Change',
    titleField: 'what',
    fields: {
      what: { type: 'string', label: 'What it concerns', required: true },
      before: { type: 'string', label: 'How it was', multiline: true },
      after: { type: 'string', label: 'How it runs now', multiline: true }
    }
  }
};

export const CONSULTANT_KIT: SiteKit = siteKit(
  {
    id: 'consultant',
    name: 'Consultant',
    description:
      'For business consultants and small advisory practices: leads with an expertise-led hero and an example engagement, then a numbered services index, with services and case studies as collections of their own pages, a four-step approach page, the advisers and an enquiry form.',
    siteTypes: ['business'],
    tags: ['consultant', 'consulting', 'management consulting', 'business adviser', 'strategy', 'operations', 'case studies', 'professional services'],
    siteDescription:
      '{siteName} advises owners and leadership teams of small and mid-sized businesses on operations, planning and process.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} advises owners and leadership teams on how their business runs, what to change and how to make the change stick.' }, (b) => [
        b.place(
          'hero.split',
          {
            eyebrow: '',
            heading: 'Operations advice for growing businesses',
            lead: 'One example: a regional installer’s quotes used to wait for the owner. Now only the exceptions do.',
            primaryLabel: 'Discuss your needs',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'See the case studies',
            secondaryLink: collectionLink('case-studies'),
            // The kit opens on a piece of its work, drawn as the work runs: where a quote waited, and the same line without the
            // wait. The stage with nothing after it is the one that is gone.
            factsHeading: '',
            beforeLabel: 'A quote, as it was',
            afterLabel: 'The same quote now',
            facts: [
              { label: 'Enquiry', value: 'Retyped in three places', after: 'Entered once' },
              { label: 'Price', value: 'A sheet for every estimator', after: 'One shared sheet' },
              { label: 'Sign-off', value: 'Waits for the owner', after: '' },
              { label: 'Quote', value: 'Sent', after: 'Sent' }
            ]
          },
          { variant: { tone: 'inverse', panel: 'compare', layout: 'foot' } }
        ),
        connected(
          b,
          'features.grid',
          { eyebrow: '', heading: 'Three ways we work with you', lead: 'Each is a defined piece of work. Most clients start with one.' },
          { variant: { layout: 'default' } },
          'services'
        ),
        b.place(
          'logos.strip',
          {
            heading: 'Sectors we work in',
            logos: ['Construction and trades', 'Professional services', 'Creative and design agencies', 'Wholesale and distribution', 'Light manufacturing', 'Health and care providers'].map((name) => ({ name }))
          },
          { variant: { layout: 'wrap', tone: 'muted' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: 'Two advisers, each leading their own engagements',
            lead: 'You deal with the person doing the work, from the first call to the readout.',
            people: [
              { portrait: sampleImage('p-nadia-okafor'), name: 'Nadia Okafor', role: 'Principal, operations and strategy', bio: 'Leads operating model reviews and growth planning. Earlier work was in operations roles inside owner-led manufacturing and distribution firms.' },
              { portrait: sampleImage('p-tom-ashby'), name: 'Tom Ashby', role: 'Senior adviser, process and systems', bio: 'Leads process and systems work. Starts by watching how the work is really done, then helps the team redesign it.' }
            ]
          },
          { variant: { tone: 'muted', layout: 'wide' } }
        ),
        b.place(
          'blog.posts',
          { eyebrow: '', heading: 'Two engagements, start to finish', lead: 'What was going wrong, what we did about it and what the business kept.', collection: 'case-studies', count: 2, columns: '2', showReadMore: true, readMoreLabel: 'Read the case study' },
          { variant: { layout: 'grid', tone: 'default' } }
        ),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you get in touch',
          lead: '',
          items: [
            { question: 'What size of business do you work with?', answer: 'Mostly owner-led firms and mid-sized businesses with a leadership team, where no single person sees every part of the operation. If we think another kind of adviser would serve you better, we will say so.' },
            { question: 'How does an engagement start?', answer: 'With a conversation about the problem. If there is a useful piece of work to do, we write a short brief with the scope, the people involved and what you will receive. Nothing starts until you have approved it.' },
            { question: 'Do you work on site or remotely?', answer: 'Both. Observation and workshops usually happen on site. Interviews, analysis and writing can be done remotely, and some engagements are entirely remote.' },
            { question: 'What do you need from us?', answer: 'A named person to coordinate, access to the people and documents we need, and some time from your leadership team at the start and at the readout.' },
            { question: 'Do you help carry out the changes?', answer: 'When you want us to, as a separate piece of work agreed once the plan exists. Many clients prefer to carry out the plan themselves, and the plan is written so they can.' }
          ]
        }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Get in touch',
            heading: 'Start with a conversation',
            lead: 'Tell us where work is getting stuck. We will arrange an hour to talk it through, and tell you at the end of it whether we can help.',
            primaryLabel: 'Discuss your needs',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            note: 'We reply by email.'
          },
          { variant: { tone: 'brand' } }
        )
      ]),
      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How a {siteName} engagement runs, from the first conversation to the handover.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'How an engagement runs', lead: 'The shape is the same whatever the problem: listen, agree the scope, work alongside your people, then hand over something you can use without us.', image: sampleImage('process-wall') }, { variant: { tone: 'inverse', layout: 'split' } }),
        // What an engagement is, before how it runs: what each stage takes from the client, and what it leaves with them.
        b.place(
          'hero.split',
          {
            eyebrow: '',
            heading: 'What you bring, and what you keep',
            headingLevel: 'h2',
            lead: 'Four stages. Each one takes a little from you and leaves something you can use without us.',
            primaryLabel: '',
            secondaryLabel: '',
            factsHeading: 'What each stage takes and leaves',
            beforeLabel: 'You bring',
            afterLabel: 'You keep',
            facts: [
              { label: 'Introductory conversation', value: 'The problem, as you see it', after: 'A straight view on it' },
              { label: 'Scope and brief', value: 'The questions you want answered', after: 'A brief you approve' },
              { label: 'Working together', value: 'Your people’s own account of the work', after: 'Findings they have checked' },
              { label: 'Handover', value: 'An hour with your leadership team', after: 'A report, a plan and the working papers' }
            ]
          },
          { variant: { tone: 'muted', panel: 'compare', layout: 'foot' } }
        ),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How the work happens',
          lead: 'Who does what at each stage.',
          steps: [
            { title: 'Introductory conversation', description: 'Usually by video. You describe the problem and what has been tried. We ask questions, and say whether we think an engagement would help. If it would not, we say that too.', duration: 'About an hour' },
            { title: 'Scope and brief', description: 'We write a short brief: the questions to answer, who we will talk to, how long it will take, what you will receive and what is outside the scope. Nothing starts until you have approved it.' },
            { title: 'Working together', description: 'We interview people at every level, observe the work as it is done and read the documents people actually use. Findings are shared as we go and checked with the people who described them, so the report holds no surprises.' },
            { title: 'Handover', description: 'A readout session with your leadership team. If you want help carrying out the changes, we agree that as a separate piece of work.' }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }, { variant: { layout: 'across' } }),
        b.place('content.text', {
          eyebrow: 'How we work',
          heading: 'Three habits we keep',
          body: [
            '**We write things down.** Scopes, findings and plans are written for the people who use them, so anyone who was not in the room can use them.',
            '**We work with your people.** The people who do the work know most about it. Their account is the starting point, and they see the findings before anyone else does.',
            '**We say when we cannot help.** Some problems need a lawyer, an accountant or a technical specialist. If that is what you need, we will tell you and leave the appointment to you.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Ready to talk it through?', lead: 'Tell us what is going on and roughly when you would like help.', primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The two advisers behind {siteName}, and why the practice works the way it does.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Two advisers, by design', lead: '{siteName} is two advisers who would rather do the work themselves than hand it down.' }, { variant: { tone: 'inverse', layout: 'statement' } }),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: 'Whoever scopes it, runs it',
            lead: '',
            people: [
              { portrait: sampleImage('p-nadia-okafor'), name: 'Nadia Okafor', role: 'Principal, operations and strategy', bio: 'Leads operating model reviews and growth planning. Earlier work was in operations roles inside owner-led manufacturing and distribution firms.' },
              { portrait: sampleImage('p-tom-ashby'), name: 'Tom Ashby', role: 'Senior adviser, process and systems', bio: 'Leads process and systems work. Starts by watching how the work is really done, then helps the team redesign it.' }
            ]
          },
          { variant: { tone: 'default', layout: 'rows' } }
        ),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Advice from the people who do the work',
          body: [
            '{siteName} began because the founders kept seeing the same pattern in the businesses they worked for: a firm grows, its habits do not change, and the owner ends up as the bottleneck in every decision.',
            'Each engagement is led by one of us, start to finish. Scopes, findings and plans are set down so that people who were not in the room can use them, and when another specialist would serve you better we tell you who.'
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Start with a conversation', lead: 'Tell us about the business and what is getting in its way.', primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: '', note: 'We reply by email.' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Tell {siteName} what you need help with and roughly when.' }, (b) => [
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Discuss your needs',
          headingLevel: 'h1',
          lead: 'Tell us what is going on and roughly when you would like help. Please leave out confidential detail until we have spoken.',
          stepsHeading: 'How your enquiry travels',
          steps: [
            { title: 'An adviser reads it', text: 'The person who would lead the work reads your enquiry and replies by email.' },
            { title: 'An introductory conversation', text: 'We listen to the problem as you see it and agree whether there is a useful engagement to scope.' },
            { title: 'A written brief', text: 'If there is, a short brief sets out the questions, the timetable and what you will receive. You approve it before work starts.' }
          ],
          contacts: [
            { icon: 'mail', label: 'Email', value: 'hello@northline.example', link: { type: 'email', target: 'hello@northline.example' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0148', link: { type: 'tel', target: '+15550148' } }
          ],
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true },
            { label: 'Work email', name: 'email', type: 'email', required: true },
            { label: 'Organisation', name: 'organisation', type: 'text', required: false },
            { label: 'Phone', name: 'phone', type: 'tel', required: false },
            { label: 'What do you need help with?', name: 'need', type: 'textarea', required: true, hint: 'The problem as you see it, and what has been tried.' },
            {
              label: 'Closest area',
              name: 'area',
              type: 'select',
              required: false,
              placeholder: 'Choose one',
              options: [
                { label: 'Operating model review', value: 'operating-model-review' },
                { label: 'Growth planning', value: 'growth-planning' },
                { label: 'Process and systems improvement', value: 'process-and-systems' },
                { label: 'Not sure yet', value: 'not-sure' }
              ]
            },
            {
              label: 'Roughly when would you like to start?',
              name: 'timing',
              type: 'select',
              required: true,
              placeholder: 'Choose one',
              options: [
                { label: 'As soon as possible', value: 'asap' },
                { label: 'In the next few months', value: 'next-months' },
                { label: 'Later this year', value: 'later-this-year' },
                { label: 'Just exploring', value: 'exploring' }
              ]
            }
          ],
          provider: 'endpoint',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry',
          whatNext: 'We reply by email.',
          successMessage: 'Thank you. We have your enquiry and will reply by email.',
          errorMessage: 'Your enquiry did not send. Please try again, or email us directly.',
          privacyNotice: ['We use these details only to reply to your enquiry. Our privacy notice, linked in the footer, says more.']
        }, { variant: { layout: 'desk' } })
      ]),
      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details you send through this site.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'Privacy notice', lead: 'What this website does with the details you send us.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Your enquiry',
          body: [
            'When you send an enquiry through this website, we receive the details you enter in the form. We use them to reply to you and to decide whether and how we can help.',
            'The form does not ask for passwords, identity numbers or financial records, and you should not send them. Please also leave out confidential detail until we have spoken.',
            'To ask what we hold about you, or to have it removed, email us at the address on the contact page.'
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/services/',
          kind: 'structured',
          hasBody: true,
          pageSize: 24,
          fields: SERVICE_FIELDS as never,
          description: 'The advisory services {siteName} offers: operating model review, growth planning, and process and systems improvement.',
          // The index lists the services in the order the Home page numbers them.
          archiveSort: { field: 'publishedAt', direction: 'asc' }
        },
        entryLayout: 'consultant-service-entry',
        archiveLayout: 'consultant-service-archive',
        inMenu: false,
        entries: [
          {
            title: 'Operating model review',
            slug: 'operating-model-review',
            draft: false,
            publishedAt: '2026-09-01',
            excerpt: 'A structured look at how decisions, work and responsibilities move through your business, ending in a clear list of what to change first.',
            values: {
              facts: [
                { label: 'Suited to', value: 'Owner-led firms whose structure has not kept up with their growth' },
                { label: 'Format', value: 'Interviews, observation and working sessions, then a written report' },
                { label: 'Starts with', value: 'A scoping conversation and a short written brief' },
                { label: 'You keep', value: 'The findings, the working papers and the change plan' }
              ],
              deliverables: [
                { title: 'Current-state map', detail: 'One page showing how work and decisions flow today, checked with the people who do the work.' },
                { title: 'Findings report', detail: 'What is working, what is not, and the evidence behind each point.' },
                { title: 'Prioritized change plan', detail: 'Changes ordered by effort and effect, with owners and a sensible sequence.' },
                { title: 'Readout session', detail: 'A working session with your leadership team to agree what happens next.' }
              ]
            },
            body: [
              '## When this fits',
              'You run a business that has grown past the way it was set up. Decisions queue behind two or three people, the same problems come back under different names, and nobody can say with confidence who owns what. An operating model review is for owners and leadership teams who want an unhurried outside look before they hire, reorganize or buy another tool.',
              '## How the work runs',
              'We start with a scoping conversation and agree a short written brief: the questions to answer, the people to talk to, and what you will see at the end. Then we spend three to six weeks alongside your team. We interview people at every level, sit in on the meetings where decisions are made, and read the documents that actually get used rather than the ones that exist. Everything is checked back with the people who described it.',
              '## What we look at',
              '- How work and decisions move between roles, teams and tools',
              '- Where responsibility is unclear, or held by one person out of habit',
              '- Which meetings, reports and approvals earn their place, and which do not',
              '- How the structure fits the business you are now, and the one you intend to run',
              '## What stays out of scope',
              'We do not audit finances, assess individuals or recommend software before we understand the process it would support. If the review shows that you need legal, tax or technical specialists, we say so and leave the appointment to you.',
              '## What happens next',
              'The review ends with a readout for your leadership team and a plan you can act on without us. Some clients ask us to stay on to help with the first changes. That is a separate, agreed piece of work, not an assumption built into the first.'
            ].join('\n\n')
          },
          {
            title: 'Growth planning',
            slug: 'growth-planning',
            draft: false,
            publishedAt: '2026-09-02',
            excerpt: 'A one-to-three-year plan built from your own numbers, customers and capacity, with the choices and trade-offs written down.',
            values: {
              facts: [
                { label: 'Suited to', value: 'Leadership teams choosing between several directions' },
                { label: 'Format', value: 'Working sessions over a few weeks, then a written plan' },
                { label: 'Starts with', value: 'A review of what you already know about customers and capacity' },
                { label: 'You keep', value: 'The plan, the options considered and the reasons for each choice' }
              ],
              deliverables: [
                { title: 'Options paper', detail: 'The realistic directions open to you, and what each would ask of people, cash and attention.' },
                { title: 'Growth plan', detail: 'A few priorities, what stops to make room for them, and the first ninety days of work.' },
                { title: 'Review points', detail: 'When to revisit the plan, and which signals should prompt it.' }
              ]
            },
            body: [
              '## When this fits',
              'You know the business could grow, and you have more ideas than capacity. Perhaps two service lines compete for the same people, or an opportunity has arrived and you are unsure whether to say yes. Growth planning gives the leadership team one shared picture to decide from.',
              '## How the work runs',
              'We work from what you already have: sales records, capacity, customer conversations and the plans people carry in their heads. Over a series of working sessions we set out the options, say what each would ask of the business, and test them against the people and cash you actually have.',
              '## What you end up with',
              'A written plan that names a small number of priorities, what you will stop or delay to make room for them, and the first ninety days of work. It is meant to be read by your whole management team and revised, not framed.',
              '## What it is not',
              'We do not produce market forecasts or financial projections for lenders or investors. Where the plan depends on numbers we have not seen checked, it says so.'
            ].join('\n\n')
          },
          {
            title: 'Process and systems improvement',
            slug: 'process-and-systems',
            draft: false,
            publishedAt: '2026-09-03',
            excerpt: 'Redesigning one process that matters, such as quoting, onboarding or handover, with the people who run it, and helping the team adopt the change.',
            values: {
              facts: [
                { label: 'Suited to', value: 'A single process that crosses two or more teams' },
                { label: 'Format', value: 'Mapping sessions, a redesign and a trial on live work' },
                { label: 'Starts with', value: 'Walking through the process with the people who run it' },
                { label: 'You keep', value: 'The new process, its documentation and the briefing material' }
              ],
              deliverables: [
                { title: 'Process map', detail: 'The process as it runs today and as it will run, drawn with the people who do it.' },
                { title: 'Working instructions', detail: 'Instructions that a new colleague could follow.' },
                { title: 'Team briefing', detail: 'A session and a one-page summary for everyone the change touches.' }
              ]
            },
            body: [
              '## When this fits',
              'One process keeps causing trouble: quotes that take too long, handovers that drop information, onboarding that depends on whoever is free. It costs time and goodwill every week, and the fix keeps getting postponed.',
              '## How the work runs',
              'We map the process as it runs today, with the people who do it. Then we redesign it together, test the new version on live work, and adjust before it becomes the standard. Tools come last: we help you choose or configure them to fit the process, not the other way round.',
              '## Support for the change',
              'A better process fails if only its designer understands it. We write the working instructions, run short sessions with the team and stay in touch through the first weeks of use.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'case-studies',
        settings: {
          name: 'Case studies',
          singularName: 'Case study',
          route: '/case-studies/',
          kind: 'structured',
          hasBody: true,
          pageSize: 24,
          fields: CASE_FIELDS as never,
          description: 'Example engagements of the kind {siteName} takes on: the situation, what we did and what changed.'
        },
        entryLayout: 'consultant-case-entry',
        archiveLayout: 'consultant-case-archive',
        inMenu: false,
        entries: [
          {
            title: 'Rebuilding the quoting process for a regional installer',
            slug: 'regional-installer-quoting',
            draft: false,
            publishedAt: '2026-10-12',
            excerpt: 'A regional installation firm was losing days between enquiry and quote. We rebuilt the process around the way its estimators actually worked.',
            featuredImage: sampleRef('workshop-table'),
            values: {
              sector: 'Construction and trades',
              facts: [
                { label: 'Example client', value: 'A regional heating and ventilation installer' },
                { label: 'Service', value: 'Process and systems improvement' },
                { label: 'Length', value: 'Ten weeks' },
                { label: 'Worked with', value: 'The owner, the estimating team and the office administrator' }
              ],
              changes: [
                { what: 'Prices', before: 'Each estimator kept a spreadsheet of their own, and two could price one job differently', after: 'One set of pricing assumptions for everyone' },
                { what: 'Approval', before: 'The owner approved most quotes himself', after: 'The owner sees only the quotes outside agreed limits' },
                { what: 'Enquiries', before: 'Phone, email and a web form, retyped in three places', after: 'One place, and a name against each the same day' }
              ]
            },
            body: [
              '## The situation',
              'The firm installs heating and ventilation systems in commercial buildings. Enquiries arrived by phone, email and a web form, and each estimator kept a personal spreadsheet for pricing. Quotes took longer than customers expected, two estimators priced the same job differently, and the owner approved most quotes himself because he did not trust the numbers.',
              '## What we did',
              'We spent the first two weeks shadowing the estimators and the office administrator, following recent enquiries from first contact to sent quote. The map we drew showed three places where information was retyped, and one approval step that existed only because a quote had once been lost.',
              'With the team we then redesigned the process in working sessions. We agreed one set of pricing assumptions, a short checklist for site-visit notes, and clear rules for which quotes the owner needs to see. We trialled the new process on live enquiries for three weeks, and changed the checklist twice after estimators pointed out what it missed.',
              '## What the work produced',
              'One place for enquiries, with a rule that each is assigned the same day. A shared set of pricing assumptions for the estimators, and limits outside which the owner reviews a quote. A checklist for site-visit notes, so the administrator receives information in one consistent form.',
              'Nothing in the process needs new software. If the firm chooses a quoting tool later, the process is written down for the tool to be set up to match.',
              '## What stayed the same',
              'The estimators still make the commercial judgments, and the owner still decides the unusual jobs. We changed the route the information travels, not who is trusted to decide.',
              '## What the team keeps doing',
              'The checklist and pricing assumptions are reviewed together each quarter. When an estimator finds a gap, it is added to the shared version rather than to a private spreadsheet.'
            ].join('\n\n')
          },
          {
            title: 'Agreeing who decides what at a growing design agency',
            slug: 'design-agency-decisions',
            draft: false,
            publishedAt: '2026-09-22',
            excerpt: 'As a design agency grew past its founders, decisions stalled. We helped the leadership team write down who decides what, and how they review.',
            featuredImage: sampleRef('meeting-room'),
            values: {
              sector: 'Creative and design agencies',
              facts: [
                { label: 'Example client', value: 'A design agency' },
                { label: 'Service', value: 'Operating model review' },
                { label: 'Length', value: 'Six weeks' }
              ],
              changes: [
                { what: 'Decisions', before: 'Most things waited for the founders', after: 'A one-page statement of who decides what' },
                { what: 'Project leads', before: 'Unsure how far their own authority went', after: 'Their own decisions, named in writing' },
                { what: 'Approvals', before: 'One to one, whenever a founder was free', after: 'One weekly review for the whole team' }
              ]
            },
            body: [
              '## The situation',
              'The agency had grown from a founding pair into a team with several project leads. The founders were still deciding most things, and projects waited on their calendars. The project leads were unsure how far their own authority went.',
              '## What we did',
              'We interviewed everyone in the leadership team and several project leads, and sat in on a week of project reviews. We then ran two working sessions with the leadership team to set out which decisions belong to whom, and which need two people to agree.',
              '## What the work produced',
              'A one-page statement of who decides what, and a weekly review to replace most of the one-to-one approvals, so the founders keep only the decisions only they can make.'
            ].join('\n\n')
          },
          {
            title: 'Choosing which service line to grow at a family distributor',
            slug: 'family-distributor-growth',
            draft: false,
            publishedAt: '2026-08-18',
            excerpt: 'A family-owned distributor had three possible directions and capacity for one. We helped the owners compare them and choose.',
            featuredImage: sampleRef('strategy-desk'),
            values: {
              sector: 'Wholesale and distribution',
              facts: [
                { label: 'Example client', value: 'A family-owned distributor' },
                { label: 'Service', value: 'Growth planning' },
                { label: 'Length', value: 'Eight weeks' }
              ],
              changes: [
                { what: 'The choice', before: 'Three directions, each of them plausible', after: 'One recommended, with the reasons written down' },
                { what: 'The other two', before: 'Open, and raised again by every customer who asked', after: 'Set aside, with dates to look at them again' },
                { what: 'The cost', before: 'Not set out', after: 'What each would ask of staff, stock and cash' }
              ]
            },
            body: [
              '## The situation',
              'The owners had been approached by customers asking for three different things: a wider range, a faster delivery service and a small own-brand line. Each was plausible, and the warehouse team could realistically take on one of them.',
              '## What we did',
              'We worked from the firm’s own records and from conversations with its larger customers. In four working sessions we set out what each direction would ask of staff, stock and cash, and what the firm would have to stop doing to make room.',
              '## What the work produced',
              'A written comparison of the three directions, a recommendation for one, and reasons and dates to revisit the other two, in a form the owners can take to the bank and to the warehouse team.'
            ].join('\n\n')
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
          { label: 'Services', link: collectionLink('services') },
          { label: 'Approach', link: pageLink('approach') },
          { label: 'Case studies', link: collectionLink('case-studies') },
          { label: 'About', link: pageLink('about') }
        ],
        ctaLabel: 'Discuss your needs',
        ctaLink: pageLink('contact'),
        ctaStyle: 'secondary'
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Operations, planning and process advice for owner-led and mid-sized businesses.',
        linksHeading: 'Work',
        links2Heading: 'Firm',
        links: [
          { label: 'Services', link: collectionLink('services'), column: '1' },
          { label: 'Approach', link: pageLink('approach'), column: '1' },
          { label: 'Case studies', link: collectionLink('case-studies'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [
          { term: 'Email', label: 'hello@northline.example', link: { type: 'email', target: 'hello@northline.example' } },
          { term: 'Phone', label: '+1 555 0148', link: { type: 'tel', target: '+15550148' } }
        ],
        copyright: '© {year} {siteName}.',
        legal: [{ label: 'Privacy', link: pageLink('privacy') }]
      })
    ]
  }
);
