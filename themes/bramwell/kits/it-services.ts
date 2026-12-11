/**
 * The IT services kit: Northpoint Technology, a fictional managed IT and technology consulting firm for small and
 * mid-sized businesses. The one purpose of the site is a new-business enquiry: a quote request.
 *
 * Route plan (a route belongs to a static page or to a collection, never both)
 *
 *   /                      page `home`          the business problem, services, sectors, how support works, projects, people
 *   /services/             collection `services` (index)   five services, one ruled row each
 *   /services/<slug>/      collection `services` (5 entries)
 *   /industries/           page `industries`     the three sectors served
 *   /support/              page `support`        the support approach, qualitative expectations only, six questions
 *   /projects/             collection `projects` (index)   three projects described as they happened
 *   /projects/<slug>/      collection `projects` (3 entries)
 *   /about/                page `about`          the firm and its three people
 *   /contact/              page `contact`        the quote form
 *   /privacy/              page `privacy`        a short notice for what the form collects (footer only)
 *
 * Linked from: the header menu (Services, Industries, Support, Projects, About) and its one action button (Discuss
 * your business needs: the quote form); the footer (everything above, grouped); Home.
 *
 * The header's action area is the quote and nothing else. An existing-client support link is deliberately not part of
 * the kit: a site that has a real support portal adds it as a header link or in the footer, and the header works
 * the same without it. Nothing here claims a vendor partnership, a security certification or an uptime or response
 * figure; response expectations are stated qualitatively and the firm's actual terms are said to be agreed in writing.
 *
 * Spelling is US-neutral.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const PROJECTS = '@collection:projects';

const EMAIL = 'hello@example.com';
const PHONE = '+1 555 010 0100';

/** A form field's choices, each with the ID the form wants. */
const choices = (...labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

const NO_LINK = { type: 'none', target: '' };
const SERVICES_INDEX = collectionLink('services');
const CONTACT = pageLink('contact');
const NOTE = 'We reply by email.';

export const IT_SERVICES_KIT: SiteKit = siteKit(
  {
    id: 'it-services',
    name: 'IT services',
    description: 'A managed IT and technology consulting firm: a business-problem opening, an index of services, the sectors it serves, how support works, project examples described without invented results, six questions and a quote request.',
    siteTypes: ['business'],
    tags: ['it-services', 'managed-services', 'technology-consulting'],
    siteDescription: '{siteName} provides managed IT support, infrastructure and technology projects for small and mid-sized businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} provides managed IT support, network and cloud projects and technology planning for growing businesses.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Managed IT and technology projects',
          heading: 'IT support and projects for businesses that depend on their technology',
          lead: '{siteName} looks after the devices, accounts, networks and backups a business runs on, and plans and delivers the bigger changes: a move to the cloud, a new office network, a system that is past its best.',
          primaryLabel: 'Discuss your business needs',
          primaryLink: CONTACT,
          secondaryLabel: 'See our services',
          secondaryLink: SERVICES_INDEX,
          factsHeading: 'How we work',
          facts: [
            { label: 'Delivered as', value: 'Ongoing support, or a defined project' },
            { label: 'Suits', value: 'Businesses with no IT team, or a small one' },
            { label: 'Starts with', value: 'A conversation about what is happening, then a written proposal' },
            { label: 'You get', value: 'A named team that has your setup written down' }
          ]
        }),
        b.place(
          'features.grid',
          {
            eyebrow: 'Services',
            heading: 'Five services, from daily support to a written plan',
            lead: 'Some are recurring, some are projects, and most businesses use more than one.',
            items: [
              { icon: 'headset', title: 'Managed IT support', tag: 'Recurring', description: 'Day-to-day help for your staff, devices and accounts, from a team that already knows how your business is set up.', linkLabel: 'Read about it', link: SERVICES_INDEX },
              { icon: 'wifi', title: 'Network and infrastructure', tag: 'Project or recurring', description: 'Office networks, Wi-Fi, servers and cabling, designed around how the building is used.', linkLabel: 'Read about it', link: SERVICES_INDEX },
              { icon: 'cloud', title: 'Cloud and workplace migration', tag: 'Project', description: 'Moving email, files and shared tools to the cloud without losing anything or stopping the day’s work.', linkLabel: 'Read about it', link: SERVICES_INDEX },
              { icon: 'database', title: 'Backup and recovery planning', tag: 'Project or recurring', description: 'Working out what must be recoverable and setting up backups that are tested, not just switched on.', linkLabel: 'Read about it', link: SERVICES_INDEX },
              { icon: 'clipboard-list', title: 'Technology planning', tag: 'Project', description: 'A written view of what you have, what is ageing and what to do next, in an order we can argue for.', linkLabel: 'Read about it', link: SERVICES_INDEX }
            ]
          },
          { variant: { layout: 'index', tone: 'muted' } }
        ),
        b.place('logos.strip', {
          heading: 'Sectors we support',
          logos: [{ name: 'Professional services' }, { name: 'Healthcare practices' }, { name: 'Light manufacturing and distribution' }]
        }),
        b.place(
          'content.steps',
          {
            eyebrow: 'How support works',
            heading: 'From a written inventory to a regular review',
            lead: 'Nothing about how we support you is a surprise: it is written down at the start and reviewed as we go.',
            steps: [
              { icon: 'clipboard-list', title: 'We write down what you have', description: 'Devices, accounts, the network, who has access to what and what depends on what. That record is the base for everything after.' },
              { icon: 'route', title: 'We agree what matters first', description: 'A short plan of what to fix, what to leave and what to watch, with the reasons, so the work follows your priorities.' },
              { icon: 'message-square', title: 'Your staff ask, we answer', description: 'People contact us by email or phone. Every request is logged and answered by someone who has your record in front of them. Urgent problems come before routine ones.' },
              { icon: 'refresh-cw', title: 'We review what came up', description: 'Regularly, we go through what was asked, what went wrong and what should change, and tell you plainly what we recommend.' }
            ],
            actionLabel: 'How we handle support',
            actionLink: pageLink('support')
          },
          { variant: { tone: 'inverse' } }
        ),
        b.place(
          'blog.posts',
          {
            eyebrow: 'Projects',
            heading: 'Recent projects, described as they happened',
            lead: 'The situation, what we did and what changed, without numbers we cannot stand behind.',
            collection: PROJECTS,
            count: 3,
            columns: '3',
            imageShape: '3/2',
            showDate: false,
            showAuthor: false,
            showCategories: true,
            showExcerpt: true,
            showReadMore: true,
            readMoreLabel: 'Read the project'
          },
          { variant: { layout: 'grid' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: 'People',
            heading: 'The people you will deal with',
            lead: 'A small team with your setup written down, so you rarely explain anything twice.',
            people: [
              { portrait: sampleImage('p-rahul-mehta', 'Rahul Mehta'), name: 'Rahul Mehta', role: 'Technical director', specialism: 'Planning, cloud and infrastructure projects', bio: 'Rahul designs the larger changes and writes the plans.', link: NO_LINK },
              { portrait: sampleImage('p-sofia-lindqvist', 'Sofia Lindqvist'), name: 'Sofia Lindqvist', role: 'Service delivery lead', specialism: 'Managed support', bio: 'Sofia runs the support team and the regular reviews.', link: NO_LINK },
              { portrait: sampleImage('p-marcus-boateng', 'Marcus Boateng'), name: 'Marcus Boateng', role: 'Senior engineer', specialism: 'Networks, devices and backups', bio: 'Marcus builds networks, sets up devices and tests the backups.', link: NO_LINK }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Talk to us',
            heading: 'Tell us what is happening in the business',
            lead: 'A slow network, a system nobody dares touch, a move to the cloud you keep putting off. Describe it and we will reply by email with a question or two.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: 'See how support works',
            secondaryLink: pageLink('support')
          },
          { variant: { tone: 'inverse', layout: 'start' } }
        )
      ]),

      kitPage({ key: 'industries', title: 'Industries', route: '/industries/', description: 'The sectors {siteName} supports: professional services, healthcare practices, and light manufacturing and distribution.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Industries',
          heading: 'Three kinds of business we know well',
          lead: 'Each has its own pressures and its own things that cannot go wrong. We say which we have worked with so you can judge the fit for yourself.'
        }),
        b.place(
          'features.alternating',
          {
            eyebrow: 'Sectors',
            heading: 'What each one needs from its IT',
            lead: 'The same services, put to different uses.',
            items: [
              {
                eyebrow: 'Professional services',
                title: 'Firms that hold other people’s documents',
                text: 'Accountants, law practices and consultancies depend on confidential files, shared access and staff who work between the office and home. We concentrate on who can see what, secure sharing, devices that are kept up to date and backups that have been tested.',
                linkLabel: '',
                link: NO_LINK
              },
              {
                eyebrow: 'Healthcare practices',
                title: 'Practices where the front desk cannot wait',
                text: 'Clinics and dental and physiotherapy practices run on a record system, a reception desk and rooms that all need a connection. We look after the network, the devices and the phones around the clinical systems, which stay with their own suppliers.',
                linkLabel: '',
                link: NO_LINK
              },
              {
                eyebrow: 'Light manufacturing and distribution',
                title: 'Businesses with an office and a floor',
                text: 'A network that reaches the warehouse, shared PCs on the floor, label printers and scanners, and one older system everyone relies on. We work around the shift pattern and treat the older systems carefully.',
                linkLabel: '',
                link: NO_LINK
              }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Not on the list?',
            heading: 'Describe your business and what is happening',
            lead: 'If your sector is not here, say so. We will tell you honestly whether we are the right firm for it.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'inverse', layout: 'start' } }
        )
      ]),

      kitPage({ key: 'support', title: 'Support approach', route: '/support/', description: 'How {siteName} handles support: what to expect, how requests are handled and answers to six common questions.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Support approach',
          heading: 'How support works, and what you can expect from it',
          lead: 'We describe expectations in plain terms. Specific response times, where a business needs them, are agreed in writing, not promised on a web page.'
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'The support team',
            heading: 'A team that already knows your setup',
            body: [
              'When a member of your staff contacts us, the person who answers has your record in front of them: your devices, your accounts, your network and what we last changed. Nobody has to explain the office from the beginning.',
              'We keep the record up to date as things change, and we tell you when something in it is ageing, so a problem is usually dealt with before it is noticed.'
            ],
            points: [{ text: 'Requests come in by email or phone and are logged' }, { text: 'Urgent problems are looked at before routine ones' }, { text: 'Changes are explained to you before they are made' }],
            image: sampleImage('support-desk'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'features.grid',
          {
            eyebrow: 'What to expect',
            heading: 'Four commitments about how we treat you',
            lead: 'None of these is a number. They are how the team is expected to behave.',
            items: [
              { icon: 'life-buoy', title: 'Urgent problems first', tag: 'Priority', description: 'When something is stopping people working, it is looked at before anything routine, and you are told who is on it.', linkLabel: '', link: NO_LINK },
              { icon: 'message-square', title: 'Plain explanations', tag: 'Communication', description: 'We say what happened and what we did in words your staff can follow, not in a list of codes.', linkLabel: '', link: NO_LINK },
              { icon: 'check', title: 'Changes agreed first', tag: 'Control', description: 'Anything that changes how your systems work is explained and agreed before it is done.', linkLabel: '', link: NO_LINK },
              { icon: 'file-text', title: 'A written record', tag: 'Transparency', description: 'What was asked and what was done is recorded, and reviewed with you regularly.', linkLabel: '', link: NO_LINK }
            ]
          },
          { variant: { layout: 'index', tone: 'muted' } }
        ),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Six questions we are asked',
          lead: 'If yours is not here, ask it in the form and we will answer by email.',
          items: [
            { question: 'What does managed IT support actually cover?', answer: ['Help for your staff when something does not work, looking after devices and accounts, keeping software up to date and watching what fails quietly, such as backups and expiring licences. The exact scope is written down at the start, and larger changes are agreed as separate projects.'] },
            { question: 'How quickly will you respond?', answer: ['Urgent problems are looked at before routine requests, and you are told who is working on them. We do not publish response times on this site. Where a business needs specific ones, they are agreed in writing in the service agreement.'] },
            { question: 'Do you work with businesses that already have someone in IT?', answer: ['Yes. Some businesses have one person who cannot be everywhere. We can work alongside them, cover leave and take on the tasks they would rather not do, with the split agreed in writing.'] },
            { question: 'Can you help with a project without ongoing support?', answer: ['Yes. Network, cloud and planning work can be done as a project. We will tell you what the business should expect to look after afterwards, and offer support if you would like it.'] },
            { question: 'What happens if something goes wrong outside working hours?', answer: ['Out-of-hours cover is not assumed. If a business needs it, we agree what that means for them, in writing, before we start.'] },
            { question: 'I am already a client. How do I get help?', answer: ['Use the support contact we gave you when you joined. This site is for new enquiries and does not take support requests.'] }
          ]
        }),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Start here',
            heading: 'Talk to us about what support you need',
            lead: 'Tell us about the business and what is happening. We will reply by email.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'inverse', layout: 'start' } }
        )
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: a small team that looks after business technology, and the three people you will deal with.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'A small team that treats your IT as part of your business',
          lead: '{siteName} supports businesses that depend on technology but do not want to run it themselves.'
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'How we think about the work',
            heading: 'Written down, explained and reviewed',
            body: [
              'Most IT problems start as things nobody wrote down. We write down what you have, why it is set up the way it is and what we changed, and we keep that record up to date. It makes support quicker and it means you are never dependent on one person’s memory, including ours.',
              'We also say no. If a project is not worth doing, or a system should be replaced rather than repaired, we tell you plainly, with the reasons.'
            ],
            points: [{ text: 'A written record of your setup, shared with you' }, { text: 'Recommendations with reasons, including when the answer is to do nothing' }, { text: 'No hidden dependencies on us' }],
            image: sampleImage('open-office'),
            actionLabel: 'Discuss your business needs',
            actionLink: CONTACT
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: 'People',
            heading: 'Your team',
            lead: 'The same small team from the first conversation onward.',
            people: [
              { portrait: sampleImage('p-rahul-mehta', 'Rahul Mehta'), name: 'Rahul Mehta', role: 'Technical director', specialism: 'Planning, cloud and infrastructure projects', bio: 'Rahul designs the larger changes and writes the plans. He is the person to talk to when the question is what to do about a system, not how to fix it.', link: NO_LINK },
              { portrait: sampleImage('p-sofia-lindqvist', 'Sofia Lindqvist'), name: 'Sofia Lindqvist', role: 'Service delivery lead', specialism: 'Managed support', bio: 'Sofia runs the support team and the regular reviews. She makes sure what was asked, and what was done, is written down.', link: NO_LINK },
              { portrait: sampleImage('p-marcus-boateng', 'Marcus Boateng'), name: 'Marcus Boateng', role: 'Senior engineer', specialism: 'Networks, devices and backups', bio: 'Marcus builds networks, sets up devices and tests the backups. He is usually the person on site.', link: NO_LINK }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Contact',
            heading: 'Tell us what is happening',
            lead: 'Describe the business and what you are dealing with. We will reply by email.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'inverse', layout: 'start' } }
        )
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} for a quote or a conversation about your business’s IT.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Discuss your business needs',
          lead: 'Tell us what is happening and which service you are interested in. We reply by email.'
        }),
        b.place('contact.form', {
          eyebrow: 'Quote request',
          heading: 'Ask for a quote or a conversation',
          lead: 'A few lines is enough. We will ask for more if we need it.',
          formName: 'quote-request',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send your request',
          successMessage: 'Thank you. We will read your request and reply by email.',
          privacyNotice: ['What happens next: we read your request, reply by email with a question or two and suggest a call if it would help. Please do not send passwords or confidential details through this form.'],
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true },
            { label: 'Work email', name: 'email', type: 'email', required: true },
            { label: 'Company', name: 'company', type: 'text', required: true },
            { label: 'Service of interest', name: 'service', type: 'select', required: true, placeholder: 'Choose a service', options: choices('Managed IT support', 'Network and infrastructure', 'Cloud and workplace migration', 'Backup and recovery planning', 'Technology planning', 'Not sure yet') },
            { label: 'What is happening?', name: 'message', type: 'textarea', required: true, hint: 'What you are dealing with and what you would like to be different.' }
          ]
        }),
        b.place(
          'contact.details',
          {
            eyebrow: 'Prefer to write or call?',
            heading: 'Contact details',
            lead: 'Write or call. Tell us briefly about the business and what is happening.',
            items: [
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
              { icon: 'phone', label: 'Telephone', value: PHONE, link: { type: 'tel', target: PHONE } }
            ]
          },
          { variant: { tone: 'muted' } }
        )
      ]),

      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details sent through its form.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'What happens to the details you send', lead: 'A short, plain account of what the form on this site collects and why.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Details sent through the form',
          body: [
            'The quote form collects your name, work email, company, the service you are interested in and what is happening in your business. We use these details to reply to you and to prepare a proposal.',
            'This page is a starting point. Replace it with the firm’s own privacy notice, including who is responsible for the data, how long it is kept and how to ask for it to be changed or deleted.'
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
          description: 'The five services Northpoint Technology provides: managed IT support, network and infrastructure, cloud migration, backup and recovery, and technology planning.',
          fields: {
            delivery: { type: 'string', label: 'How it is delivered', default: '' },
            suits: { type: 'string', label: 'Suits', default: '' },
            covers: { type: 'string', label: 'Typically covers', default: '' }
          },
          cardFields: ['delivery', 'covers'],
          termArchives: false,
          pageSize: 12
        },
        entryLayout: 'it-services-service-entry',
        archiveLayout: 'it-services-service-archive',
        inMenu: false,
        entries: [
          {
            title: 'Managed IT support',
            slug: 'managed-it-support',
            publishedAt: '2026-11-05',
            draft: false,
            excerpt: 'Day-to-day help for your staff, devices and accounts, from a team that already knows how your business is set up.',
            values: { delivery: 'Recurring service', suits: 'Businesses with no IT team, or a small one', covers: 'Staff support, devices, accounts, updates, monitoring' },
            body: [
              '## What it covers',
              'Help for staff when something does not work, setting up and removing accounts as people join and leave, looking after laptops, phones and printers, keeping software up to date, and watching the things that fail quietly: backups, disk space and expiring licences.',
              '## How it works',
              'We begin by writing down what you have: devices, accounts, the network, who has access to what and what depends on what. That record is the base for everything after. Staff contact us by email or phone; each request is logged, answered by someone with the record in front of them and closed with a note of what was done. Urgent problems are looked at before routine ones.',
              '## What we ask of you',
              'One person on your side who can say yes to changes, and who we can call. And a heads-up about anything unusual: a new system being bought, a move, a person leaving.',
              '## Where it stops',
              'Support covers the setup we have written down. Large changes, such as moving to a new system or rebuilding the network, are agreed as separate projects so you know what they involve before they start. Response expectations are agreed in writing, not assumed.'
            ].join('\n\n')
          },
          {
            title: 'Network and infrastructure',
            slug: 'network-and-infrastructure',
            publishedAt: '2026-11-04',
            draft: false,
            excerpt: 'Office networks, Wi-Fi, servers and cabling, designed around how the building is used.',
            values: { delivery: 'Project, with optional ongoing support', suits: 'New premises, growth, or a network that has been patched for years', covers: 'Survey, design, cabling, Wi-Fi, firewalls, servers' },
            body: [
              '## What it covers',
              'The network a business sits on: the cabling in the walls, the switches and Wi-Fi that serve each room, the firewall at the edge and any servers that remain on site.',
              '## How we approach it',
              'We start with a survey of how the space is used: where people sit, where the awkward rooms are, what must stay connected without a break. Then we write a design, with a plan of the building and a list of equipment, and agree it with you before anything is bought. The work is scheduled around your day, and we leave a diagram and a record of what is where.',
              '## Repair or replace',
              'We tell you plainly which parts are worth keeping. Sometimes an old network needs a few changes, and sometimes the honest answer is a new one. Either way you see the reasoning before you decide.',
              '## Afterwards',
              'We hand over the documentation and explain it. You can look after the network yourselves, or we can support it as part of a managed service.'
            ].join('\n\n')
          },
          {
            title: 'Cloud and workplace migration',
            slug: 'cloud-and-workplace-migration',
            publishedAt: '2026-11-03',
            draft: false,
            excerpt: 'Moving email, files and shared tools to the cloud without losing anything or stopping the day’s work.',
            values: { delivery: 'Project, with optional ongoing support', suits: 'Businesses with files on an old server or email on old hosting', covers: 'Email, files, sharing and access, staff guidance' },
            body: [
              '## What it covers',
              'Moving a business’s email, shared files and everyday tools from old servers and hosting to cloud services, and setting up who can see and do what.',
              '## How we approach it',
              'We begin with an inventory: every mailbox, every shared folder, who uses them and what depends on them. From that we plan the order of the move, usually in stages out of hours, and agree it with you. We test access with the people who will use it before anyone depends on it.',
              '## Keeping people working',
              'Staff get short, practical guidance on what is different, and we are on hand in the first days. The old system stays available, read-only, for a period, so that nothing is lost if something was missed.',
              '## Afterwards',
              'You receive a record of how it is set up, and a plan for who looks after it. We can do that as a managed service or leave it with you.'
            ].join('\n\n')
          },
          {
            title: 'Backup and recovery planning',
            slug: 'backup-and-recovery-planning',
            publishedAt: '2026-11-02',
            draft: false,
            excerpt: 'Working out what must be recoverable and setting up backups that are tested, not just switched on.',
            values: { delivery: 'Project, then recurring checks', suits: 'Businesses that are not sure what would happen if a system failed', covers: 'What to protect, how, where it is kept, restore tests' },
            body: [
              '## What it covers',
              'Deciding what a business could not do without, how quickly it would want it back, and setting up copies of that data kept somewhere else.',
              '## How we approach it',
              'We ask what you would need first if something went wrong: the client files, the accounting system, the email. From that we write down what must be protected and how fast you would want it back, set up the backups to match and tell you where the copies are kept.',
              '## Testing',
              'A backup you have never restored is a hope. We restore real data on a schedule, check it opens and report what happened, including what did not work.',
              '## What it does not do',
              'No backup arrangement removes every risk, and we do not promise one. We tell you what is covered, what is not and what it would take to cover more.'
            ].join('\n\n')
          },
          {
            title: 'Technology planning',
            slug: 'technology-planning',
            publishedAt: '2026-11-01',
            draft: false,
            excerpt: 'A written view of what you have, what is ageing and what to do next, in an order we can argue for.',
            values: { delivery: 'Project (consulting)', suits: 'Owners deciding what to replace, move or leave alone', covers: 'Review, written plan, priorities and costs' },
            body: [
              '## What it covers',
              'A review of the technology a business runs on and a written plan for what to do about it: what to keep, what to replace, what to move and in what order.',
              '## How we approach it',
              'We look at the systems, the devices, the network and how people use them, and we talk to the people who rely on them. We then write a plan with the reasoning for each recommendation, the order we would do things in and the costs we expect, with the assumptions behind them.',
              '## What you get',
              'A document you can read without a technical background, and a conversation to go through it. The plan belongs to you; you can carry it out with us, with someone else or yourselves.',
              '## What it is not',
              'It is not a sales document. If the right answer is to leave something alone, the plan says so.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          route: '/projects/',
          kind: 'structured',
          description: 'Examples of the work Northpoint Technology does, described as it happened: the situation, the approach and what changed.',
          taxonomies: {
            categories: {
              label: 'Sector',
              terms: {
                'professional-services': { label: 'Professional services' },
                'healthcare-practices': { label: 'Healthcare practices' },
                'light-manufacturing-and-distribution': { label: 'Light manufacturing and distribution' }
              }
            }
          },
          fields: {
            client: { type: 'string', label: 'Client', default: '' },
            work: { type: 'string', label: 'The work', default: '' },
            engagement: { type: 'string', label: 'Engagement', default: '' }
          },
          cardFields: ['client', 'work'],
          termArchives: false,
          pageSize: 12
        },
        entryLayout: 'it-services-project-entry',
        archiveLayout: 'it-services-project-archive',
        inMenu: false,
        entries: [
          {
            title: 'A new network for a growing dental practice',
            slug: 'new-network-for-a-dental-practice',
            terms: { categories: ['healthcare-practices'] },
            publishedAt: '2026-11-18',
            draft: false,
            featuredImage: sampleRef('network-cabinet'),
            excerpt: 'A practice doubling its treatment rooms needed a network that reached every room and kept patient systems apart from guest Wi-Fi.',
            values: { client: 'A dental practice moving to larger premises', work: 'Survey, network design, cabling, Wi-Fi, firewall replacement', engagement: 'Project, then ongoing support' },
            body: [
              '## The situation',
              'The practice was moving to larger premises with twice the treatment rooms. In the old building the network had been added to over the years: a router in the reception cupboard, a few Wi-Fi extenders and a server under the front desk that everybody had learned not to touch. The back rooms lost their connection regularly, and staff rebooted the router so often that it had become part of the opening routine.',
              '## What we did',
              'We surveyed the new premises before the fit-out began, so cabling could go in with the electricians. We designed the network on paper first: a wired connection in every treatment room, Wi-Fi sited by where people actually work, and a separate network for patient visitors so that clinical devices were kept apart. We replaced the firewall, moved the practice’s server into a proper comms cabinet and labelled every cable.',
              'The practice’s clinical software stayed with its own supplier. We worked with them on the day of the move so that the system was reachable from every room when the doors opened.',
              '## What changed',
              'Rooms stopped dropping their connection, and the opening routine no longer includes the router. The practice manager has a diagram of the network, a list of what is plugged in where and a note of who to call. The practice now has a small ongoing support agreement with us, and the first review looked at what the staff had asked about since the move.'
            ].join('\n\n')
          },
          {
            title: 'Moving a small accountancy’s email and files to the cloud',
            slug: 'moving-an-accountancy-to-the-cloud',
            terms: { categories: ['professional-services'] },
            publishedAt: '2026-10-28',
            draft: false,
            featuredImage: sampleRef('open-office'),
            excerpt: 'An accountancy with files on an office server and email on old hosting moved both, in stages, without a day lost.',
            values: { client: 'A small accountancy with partners and staff working between office and home', work: 'Inventory, migration plan, staged move, access review, staff guidance', engagement: 'Project' },
            body: [
              '## The situation',
              'The firm kept client files on a server in the office and reached them from home over a connection that was slow and, for some staff, unreliable. Email was on old hosting that the partners had been meaning to move for some time. Access to client folders had grown by habit rather than design, and nobody could say with confidence who could see what.',
              '## What we did',
              'We started with an inventory: every mailbox, every shared folder, who used them and which clients’ files they held. We agreed an order with the partners and moved the firm in stages over weekends, starting with the folders that mattered least. At each stage we tested access with the people who would use it, and we rebuilt the permissions on the client folders with the partners so that they matched who actually needed to see them.',
              'Staff had short, practical sessions on what was different. The old server stayed available, read-only, for a period after the move.',
              '## What changed',
              'Staff now open the same folders from the office and from home. The partners can say who has access to which client files, and change it themselves. The old server has been retired, and the firm has a written record of how everything is set up. The firm chose to look after the new setup with its own staff, with us on call for projects.'
            ].join('\n\n')
          },
          {
            title: 'New devices and tested backups for a distribution business',
            slug: 'devices-and-backups-for-a-distribution-business',
            terms: { categories: ['light-manufacturing-and-distribution'] },
            publishedAt: '2026-10-09',
            draft: false,
            featuredImage: sampleRef('device-bench'),
            excerpt: 'A distributor with mixed-age PCs, shared logins on the warehouse floor and a backup nobody had checked replaced all three.',
            values: { client: 'A regional distribution business with an office and a warehouse floor', work: 'Device setup, individual accounts, backup design, restore testing', engagement: 'Project, then managed support' },
            body: [
              '## The situation',
              'The office ran PCs of every age, set up one at a time by whoever was around. The warehouse floor used a few shared PCs with a single login that everyone knew. The business had backups, copied to a drive in a cupboard, but nobody could remember when anyone had last looked at them.',
              '## What we did',
              'We set up the devices the same way, from a standard build, so any one could be replaced from the next in a short time. Each person on the floor got an account of their own, with access to what their job needed and nothing else. We designed the backups around the business’s accounting and stock systems, kept copies somewhere other than the building and restored a real copy of the accounting data to show it opened.',
              'We scheduled the work around the shift pattern, with the warehouse PCs done on the quietest afternoon of the week.',
              '## What changed',
              'Replacing a failed PC is now a routine job rather than an afternoon of rediscovery. People have their own logins. The owners have seen their own data restored and know where the copies are. The business moved on to a managed support agreement, and the standard build is reviewed as part of the regular review.'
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
          { label: 'Services', link: SERVICES_INDEX },
          { label: 'Industries', link: pageLink('industries') },
          { label: 'Support', link: pageLink('support') },
          { label: 'Projects', link: collectionLink('projects') },
          { label: 'About', link: pageLink('about') }
        ],
        ctaLabel: 'Discuss your business needs',
        ctaLink: CONTACT
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Managed IT support, infrastructure and technology projects for small and mid-sized businesses.',
        linksHeading: 'What we do',
        links2Heading: 'How we work',
        links3Heading: 'The firm',
        links: [
          { label: 'Services', link: SERVICES_INDEX, column: '1' },
          { label: 'Projects', link: collectionLink('projects'), column: '1' },
          { label: 'Industries', link: pageLink('industries'), column: '2' },
          { label: 'Support approach', link: pageLink('support'), column: '2' },
          { label: 'About', link: pageLink('about'), column: '3' },
          { label: 'Contact', link: CONTACT, column: '3' }
        ],
        contactHeading: 'Contact',
        contact: [
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: PHONE, link: { type: 'tel', target: PHONE } }
        ],
        legal: [{ label: 'Privacy', link: pageLink('privacy') }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
