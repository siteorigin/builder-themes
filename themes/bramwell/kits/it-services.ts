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
 *   /projects/             collection `projects` (index)   three example projects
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
import { connect } from './law-firm';

const PROJECTS = '@collection:projects';

const EMAIL = 'hello@northpoint.example';
const PHONE = '+1 555 010 0100';

/** A form field's choices, each with the ID the form wants. */
const choices = (...labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

const NO_LINK = { type: 'none', target: '' };
const SERVICES_INDEX = collectionLink('services');
const CONTACT = pageLink('contact');
const NOTE = 'We reply by email.';

/** A link straight to one entry: a row that names a service opens that service. */
const entry = (entryId: string) => ({ type: 'entry', target: entryId });
/** An entry with an ID of its own, so that a row on Home can name it. The kit type leaves `entryId` out. */
type KitEntry = NonNullable<SiteKit['collections']>[number]['entries'][number];
const known = (entryId: string, fields: KitEntry): KitEntry => ({ ...fields, entryId }) as KitEntry;

export const IT_SERVICES_KIT: SiteKit = siteKit(
  {
    id: 'it-services',
    name: 'IT services',
    description:
      'For managed IT providers and technology consultancies serving small businesses: leads with a business-problem hero and a services index, with services and project examples as collections, the sectors served, a support page, FAQs and a quote request form.',
    siteTypes: ['business'],
    variation: 'slate',
    tags: ['it services', 'managed it', 'msp', 'it support', 'tech support', 'cloud migration', 'backup and recovery', 'technology consulting'],
    siteDescription: '{siteName} provides managed IT support, infrastructure and technology projects for small and mid-sized businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} provides managed IT support, network and cloud projects and technology planning for growing businesses.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Managed IT for businesses without an IT team',
          lead: 'We look after the devices, accounts, networks and backups you run on, and plan the bigger changes with you.',
          primaryLabel: 'Discuss your needs',
          primaryLink: CONTACT,
          secondaryLabel: '',
          image: sampleImage('patch-cables'),
          factsHeading: '',
          facts: [
            { label: 'Managed support', value: '', link: entry('en_managed') },
            { label: 'Networks', value: '', link: entry('en_networks') },
            { label: 'Cloud migration', value: '', link: entry('en_cloud') },
            { label: 'Backup and recovery', value: '', link: entry('en_backup') },
            { label: 'Technology planning', value: '', link: entry('en_planning') },
            { label: 'Example projects', value: '', link: collectionLink('projects') }
          ]
        }, { variant: { panel: 'index', layout: 'patch' }, overrides: { media: { base: { objectPosition: '100% 50%' } } } }),
        // How support runs, right under the index of what is supported.
        b.place(
          'content.steps',
          {
            eyebrow: '',
            heading: 'From a written inventory to a regular review',
            lead: 'Four stages, written down at the start and reviewed as we go, so nothing about how we support you is a surprise.',
            steps: [
              { title: 'We write down what you have', description: 'Devices, accounts, the network, who has access to what and what depends on what. That record is the base for everything after.', outcome: 'A written record of your setup' },
              { title: 'We agree what matters first', description: 'A short plan of what to fix, what to leave and what to watch, with the reasons, so the work follows your priorities.', outcome: 'A short plan, with the reasons' },
              { title: 'Your staff ask, we answer', description: 'People contact us by email or phone. Every request is logged and answered by someone who has your record in front of them. Urgent problems come before routine ones.', outcome: 'Every request logged and answered' },
              { title: 'We review what came up', description: 'Regularly, we go through what was asked, what went wrong and what should change, and recommend what to change.', outcome: 'A dated list of changes' }
            ],
            actionLabel: 'How we handle support',
            actionStyle: 'secondary',
            actionLink: pageLink('support')
          },
          { variant: { layout: 'stacked' } }
        ),
        b.place('logos.strip', {
          heading: 'Sectors we support',
          logos: [
            { name: 'Professional services', detail: 'Accountants, solicitors and consultancies' },
            { name: 'Healthcare practices', detail: 'Clinics, dental and physiotherapy practices' },
            { name: 'Light manufacturing and distribution', detail: 'Offices, warehouses and the floor between them' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place(
          'blog.posts',
          {
            eyebrow: '',
            heading: 'Three kinds of project, and how each one usually goes',
            lead: 'A practice moving premises, a firm moving to the cloud, a business replacing its devices: the situation, the work and what it changes.',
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
          { variant: { layout: 'grid', tone: 'muted' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: 'The people you will deal with',
            lead: 'Three people with your setup on file, so you rarely explain anything twice.',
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
            note: '',
            eyebrow: 'Talk to us',
            heading: 'Tell us what is happening in the business',
            lead: 'A slow network, a system nobody dares touch, a move to the cloud you keep putting off. Describe it and we will reply by email with a question or two.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: 'See how support works',
            secondaryLink: pageLink('support')
          },
          { variant: { tone: 'brand' } }
        )
      ]),

      kitPage({ key: 'industries', title: 'Industries', route: '/industries/', description: 'The sectors {siteName} supports: professional services, healthcare practices, and light manufacturing and distribution.' }, (b) => [
        // The three sectors are the opening: a place each, and the thing in it that cannot stop.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Three kinds of business we know well',
          lead: 'Each has something that cannot stop. We start there, and say which we have worked with so you can judge the fit.',
          primaryLabel: '',
          secondaryLabel: '',
          factsHeading: '',
          facts: [
            { label: 'Professional services', value: 'Offices with staff in, out and at home', image: sampleImage('open-office') },
            { label: 'Healthcare practices', value: 'Surgeries, clinics and dental practices', image: sampleImage('clinic-desk') },
            { label: 'Manufacturing and distribution', value: 'Workshops, warehouses and packing floors', image: sampleImage('packing-floor') }
          ]
        }, { variant: { tone: 'default', panel: 'portraits', layout: 'foot', size: 'compact' } }),
        b.place(
          'data.table',
          {
            eyebrow: '',
            heading: 'What cannot stop, and what we do about it',
            lead: 'The same services, put to different uses.',
            caption: '',
            rowHeaders: true,
            table: {
              columns: [
                { id: 'col_kind', label: 'Business' },
                { id: 'col_stop', label: 'What cannot stop' },
                { id: 'col_do', label: 'Where we concentrate' }
              ],
              rows: [
                { id: 'row_prof', cells: { col_kind: [{ text: 'Professional services' }], col_stop: [{ text: 'Confidential files, shared access and staff who work between the office and home' }], col_do: [{ text: 'Who can see what, secure sharing and backups that have been tested' }] } },
                { id: 'row_health', cells: { col_kind: [{ text: 'Healthcare practices' }], col_stop: [{ text: 'The record system, the reception desk and the rooms that all need a connection' }], col_do: [{ text: 'The network, devices and phones around the clinical systems, which stay with their own suppliers' }] } },
                { id: 'row_floor', cells: { col_kind: [{ text: 'Light manufacturing and distribution' }], col_stop: [{ text: 'Label printers, scanners and the one older system everyone relies on' }], col_do: [{ text: 'A network that reaches the warehouse, and changes made around the shift pattern' }] } }
              ]
            }
          },
          { variant: { tone: 'default' } }
        ),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Not on the list?',
            heading: 'Describe your business and what is happening',
            lead: 'If your sector is not here, say so. If another firm knows it better, we will name one.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'brand' } }
        )
      ]),

      kitPage({ key: 'support', title: 'Support approach', route: '/support/', description: 'How {siteName} handles support: what to expect, how requests are handled and answers to six common questions.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'How support works, and what you can expect from it',
          lead: 'Who answers, what gets looked at first and what is on record. Response times, where you need them, go in your service agreement.',
          image: sampleImage('support-desk')
        }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'A team that already knows your setup',
          body: [
            'When a member of your staff contacts us, the person who answers has your record in front of them: your devices, your accounts, your network and what we last changed. Nobody has to explain the office from the beginning.',
            'We keep the record up to date as things change, and we tell you when something in it is ageing, so a problem is usually dealt with before it is noticed.'
          ]
        }),
        b.place(
          'features.grid',
          {
            eyebrow: 'What to expect',
            heading: 'Four commitments about how we treat you',
            lead: 'None of these is a number. They are how the team is expected to behave.',
            items: [
              { icon: 'life-buoy', title: 'Urgent problems first', tag: 'Priority', description: 'When something is stopping people working, it is looked at before anything routine, and you are told who is on it.', linkLabel: '', link: NO_LINK },
              { icon: 'message-square', title: 'No list of codes', tag: 'Communication', description: 'We say what happened and what we did in words your staff can follow.', linkLabel: '', link: NO_LINK },
              { icon: 'check', title: 'Changes agreed first', tag: 'Control', description: 'Anything that changes how your systems work is explained and agreed before it is done.', linkLabel: '', link: NO_LINK },
              { icon: 'file-text', title: 'A written record', tag: 'Transparency', description: 'What was asked and what was done is recorded, and reviewed with you regularly.', linkLabel: '', link: NO_LINK }
            ]
          },
          { variant: { layout: 'two-columns', tone: 'muted' } }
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
            lead: 'Tell us about the business and what is happening.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'brand' } }
        )
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: a small team that looks after business technology, and the three people you will deal with.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Your IT department, down the road', lead: '{siteName} supports businesses that depend on technology but do not want to run it themselves.' }, { variant: { tone: 'field', layout: 'statement' } }),
        b.place(
          'content.media',
          {
            eyebrow: '',
            heading: 'A record that outlives anyone’s memory',
            body: [
              'Most IT problems start as things nobody wrote down. We write down what you have, why it is set up the way it is and what we changed, and we keep that record up to date. It makes support quicker and it means you are never dependent on one person’s memory, including ours.',
              'We also say no. If a project is not worth doing, or a system should be replaced rather than repaired, we tell you, with the reasons.'
            ],
            points: [{ text: 'A written record of your setup, shared with you' }, { text: 'Recommendations with reasons, including when the answer is to do nothing' }, { text: 'No hidden dependencies on us' }],
            image: sampleImage('network-cabinet'),
            actionLabel: 'Discuss your business needs',
            actionLink: CONTACT
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'data.table',
          {
            eyebrow: '',
            heading: 'What the record holds',
            lead: 'You get a copy, and it is yours if you ever leave.',
            caption: '',
            rowHeaders: true,
            table: {
              columns: [
                { id: 'col_part', label: 'Item' },
                { id: 'col_record', label: 'On file' },
                { id: 'col_keeper', label: 'Owner' }
              ],
              rows: [
                { id: 'row_machines', cells: { col_part: [{ text: 'Computers and phones' }], col_record: [{ text: 'Who has it, what is on it, when it is due to be replaced' }], col_keeper: [{ text: 'Marcus Boateng' }] } },
                { id: 'row_accounts', cells: { col_part: [{ text: 'Accounts and licences' }], col_record: [{ text: 'Who can open what, and who approved it' }], col_keeper: [{ text: 'Sofia Lindqvist' }] } },
                { id: 'row_network', cells: { col_part: [{ text: 'Network and Wi‑Fi' }], col_record: [{ text: 'What is plugged in where, with a drawing of each cabinet' }], col_keeper: [{ text: 'Marcus Boateng' }] } },
                { id: 'row_backups', cells: { col_part: [{ text: 'Backups' }], col_record: [{ text: 'What is copied, where it goes and the last restore we tried' }], col_keeper: [{ text: 'Marcus Boateng' }] } },
                { id: 'row_plans', cells: { col_part: [{ text: 'Planned changes' }], col_record: [{ text: 'What we recommend next, why, and what can wait' }], col_keeper: [{ text: 'Rahul Mehta' }] } }
              ]
            }
          },
          { variant: { tone: 'muted' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: 'People',
            heading: 'Your team',
            lead: 'The same three people from the first visit onward.',
            people: [
              { portrait: sampleImage('p-rahul-mehta', 'Rahul Mehta'), name: 'Rahul Mehta', role: 'Technical director', specialism: 'Planning, cloud and infrastructure projects', bio: 'Rahul designs the larger changes and writes the plans. He is the person to talk to when the question is what to do about a system, not how to fix it.', link: NO_LINK },
              { portrait: sampleImage('p-sofia-lindqvist', 'Sofia Lindqvist'), name: 'Sofia Lindqvist', role: 'Service delivery lead', specialism: 'Managed support', bio: 'Sofia runs the support team and the regular reviews. She makes sure what was asked, and what was done, is written down.', link: NO_LINK },
              { portrait: sampleImage('p-marcus-boateng', 'Marcus Boateng'), name: 'Marcus Boateng', role: 'Senior engineer', specialism: 'Networks, devices and backups', bio: 'Marcus builds networks, sets up devices and tests the backups. He is usually the person on site.', link: NO_LINK }
            ]
          },
          { variant: { tone: 'default', layout: 'wide' } }
        ),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Contact',
            heading: 'Tell us what is happening',
            lead: 'Describe the business and what you are dealing with.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: ''
          },
          { variant: { tone: 'brand' } }
        )
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} for a quote or a conversation about your business’s IT.' }, (b) => [
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Discuss your business needs',
          headingLevel: 'h1',
          lead: 'A few lines is enough. We will ask for more if we need it.',
          stepsHeading: '',
          steps: [
            { title: 'We read your request', text: 'With the service you chose, and anything you said about the business.' },
            { title: 'We reply by email', text: 'Usually with a question or two about the business and the systems you use now.' },
            { title: 'We call, if it would help', text: 'Some things are quicker to explain out loud.' },
            { title: 'You have a quote', text: 'Or a written proposal, if it is a project.' }
          ],
          contacts: [
            { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
            { icon: 'phone', label: 'Telephone', value: PHONE, link: { type: 'tel', target: PHONE } }
          ],
          formName: 'quote-request',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send your request',
          successMessage: 'Thank you. We will read your request and reply by email.',
          privacyNotice: ['Please do not send passwords or confidential details through this form.'],
          whatNext: 'We reply by email.',
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true },
            { label: 'Work email', name: 'email', type: 'email', required: true },
            { label: 'Company', name: 'company', type: 'text', required: true },
            { label: 'Service of interest', name: 'service', type: 'select', required: true, placeholder: 'Choose a service', options: choices('Managed IT support', 'Network and infrastructure', 'Cloud and workplace migration', 'Backup and recovery planning', 'Technology planning', 'Not sure yet') },
            { label: 'What is happening?', name: 'message', type: 'textarea', required: true, hint: 'What you are dealing with and what you would like to be different.' }
          ]
        }, { variant: { layout: 'cable' } })
      ]),

      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details sent through its form.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'What happens to the details you send', lead: 'A short, plain account of what the form on this site collects and why.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Details sent through the form',
          body: [
            'The quote form collects your name, work email, company, the service you are interested in and what is happening in your business. We use these details to reply to you and to prepare a proposal.',
            'The form does not ask for passwords, network details or client records, and you should not send them. Please leave those out until we have spoken.',
            'To ask what we hold about you, or to have it corrected or removed, email us at the address on the contact page.'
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
          description: 'The five services {siteName} provides: managed IT support, network and infrastructure, cloud migration, backup and recovery, and technology planning.',
          fields: {
            delivery: { type: 'string', label: 'How it is delivered', default: '' },
            suits: { type: 'string', label: 'Suits', default: '' },
            covers: { type: 'string', label: 'Typically covers', default: '' },
            event: { type: 'string', label: 'Everyday event', default: '' },
            first: { type: 'string', label: 'First requirement', default: '' },
            firstA: { type: 'string', label: 'First requirement · input A', default: '' },
            firstANote: { type: 'string', label: 'Input A detail', default: '' },
            firstB: { type: 'string', label: 'First requirement · input B', default: '' },
            firstBNote: { type: 'string', label: 'Input B detail', default: '' },
            second: { type: 'string', label: 'Second requirement', default: '' },
            secondA: { type: 'string', label: 'Second requirement · input C', default: '' },
            secondANote: { type: 'string', label: 'Input C detail', default: '' },
            secondB: { type: 'string', label: 'Second requirement · highlighted input', default: '' },
            secondBNote: { type: 'string', label: 'Highlighted input detail', default: '' },
            finding: { type: 'string', label: 'Question for the client', default: '' }
          },
          cardFields: ['delivery', 'covers'],
          termArchives: false,
          pageSize: 12
        },
        entryLayout: 'it-services-service-entry',
        archiveLayout: 'it-services-service-archive',
        inMenu: false,
        entries: [
          known('en_managed', {
            title: 'Managed IT support',
            slug: 'managed-it-support',
            publishedAt: '2026-11-05',
            draft: false,
            excerpt: 'We keep a record of your setup and use it to handle everyday IT requests.',
            values: {
              delivery: 'Ongoing support by phone and email',
              suits: 'Small firms with a part-time IT lead or no IT staff',
              covers: 'Staff requests, accounts, devices, updates and monitoring',
              event: 'Someone starts on Monday.',
              first: 'A laptop',
              firstA: 'Assigned hardware',
              firstANote: 'Serial number and owner',
              firstB: 'Standard build',
              firstBNote: 'Updates and work apps',
              second: 'An account',
              secondA: 'A spare licence',
              secondANote: 'Email and shared files',
              secondB: 'Access approval',
              secondBNote: 'From the folder owner',
              finding: 'Who can approve access on Friday?'
            },
            body: [
              'A job title rarely tells us which client files someone should see. When you send a start date, we check the equipment register and ask the folder owner to confirm access. We can prepare the laptop while we wait.',
              'The same record helps when someone calls about a fault. We can see which machine they use, what changed recently and who else might be affected. We log the request, deal with interruptions to work first and record the fix.',
              'Between calls we check for missed updates, failed backups and licences due to expire. Your agreement sets out the equipment we cover and the response times. We quote separately for larger changes such as an office move.'
            ].join('\n\n')
          }),
          known('en_networks', {
            title: 'Network and infrastructure',
            slug: 'network-and-infrastructure',
            publishedAt: '2026-11-04',
            draft: false,
            excerpt: 'We design and install office networks around the rooms people use and the work they do there.',
            values: {
              delivery: 'A survey and installation, with support available afterwards',
              suits: 'Teams moving office, adding desks or working around dead spots',
              covers: 'Cabling, switches, Wi-Fi, firewalls and on-site servers',
              event: 'The team joins a video call.',
              first: 'Room Wi-Fi',
              firstA: 'Signal at the table',
              firstANote: 'With the door closed',
              firstB: 'A cable run',
              firstBNote: 'Access point to switch',
              second: 'Internet service',
              secondA: 'Upload capacity',
              secondANote: 'For the other calls too',
              secondB: 'A live circuit',
              secondBNote: 'Confirmed by the carrier',
              finding: 'When will the line actually be live?'
            },
            body: [
              'The carrier’s installation date and your move date can be weeks apart. We check the order early. If the dates do not line up, we price a temporary connection and explain how much work it can carry.',
              'On site, we trace the cabling, measure coverage and ask which rooms fill up at the same time. The design marks what can stay, what needs moving and where new equipment will go. You see the costs before we order it.',
              'We agree a window for the change and test from the desks and meeting rooms. We leave a diagram and a port list so the next person can trace a cable without moving the furniture.'
            ].join('\n\n')
          }),
          known('en_cloud', {
            title: 'Cloud and workplace migration',
            slug: 'cloud-and-workplace-migration',
            publishedAt: '2026-11-03',
            draft: false,
            excerpt: 'We move mail and files to the cloud in stages. Staff test the work they normally do before we switch over.',
            values: {
              delivery: 'A staged move with help on the first working days',
              suits: 'Firms retiring a file server or changing email providers',
              covers: 'Mailboxes, calendars, shared files, permissions and staff guidance',
              event: 'Two people edit a quote.',
              first: 'One shared file',
              firstA: 'Current version',
              firstANote: 'Last edits copied across',
              firstB: 'A working link',
              firstBNote: 'In the team’s bookmarks',
              second: 'Shared access',
              secondA: 'Cloud accounts',
              secondANote: 'Both users signed in',
              secondB: 'Edit rights',
              secondBNote: 'For the sales group',
              finding: 'Can both people save a change?'
            },
            body: [
              'A folder can look complete while half the team has read-only access. We ask two people who share a document to open it, edit it and check that each can see the other’s change.',
              'First we inventory the mailboxes, calendars and folders. You confirm who owns each one and who needs access. We move a small group first, check the results with them and agree times for the remaining groups.',
              'At the switch we copy the final changes and give staff the new links. The old files stay available for reference, read-only, until the date we agree. We record the new settings and who will maintain them.'
            ].join('\n\n')
          }),
          known('en_backup', {
            title: 'Backup and recovery planning',
            slug: 'backup-and-recovery-planning',
            publishedAt: '2026-11-02',
            draft: false,
            excerpt: 'We work out which records you need back first, then time a recovery with your team.',
            values: {
              delivery: 'Initial setup followed by scheduled restore tests',
              suits: 'Businesses that have yet to try recovering a working file',
              covers: 'Backup scope, storage, retention periods and recovery tests',
              event: 'A lost folder is restored.',
              first: 'An earlier copy',
              firstA: 'Backup scope',
              firstANote: 'The folder is included',
              firstB: 'Version history',
              firstBNote: 'From before the deletion',
              second: 'A restore test',
              secondA: 'A test folder',
              secondANote: 'Clear of current work',
              secondB: 'A file check',
              secondBNote: 'By someone who uses it',
              finding: 'Is it the right version?'
            },
            body: [
              'Yesterday’s folder may be missing this morning’s orders. We restore a copy to a separate location and ask the person who entered the orders to check the last one they can see.',
              'That gives us two figures to discuss. How much work could you reasonably enter again? How long could you run without the folder? The answers determine how often we take copies, where we keep them and what we restore first.',
              'We repeat the test on an agreed schedule. You get a record of what opened, how long it took and any gaps we found. We list systems outside the plan so you can decide whether to include them.'
            ].join('\n\n')
          }),
          known('en_planning', {
            title: 'Technology planning',
            slug: 'technology-planning',
            publishedAt: '2026-11-01',
            draft: false,
            excerpt: 'We put proposed changes in order and show what each one costs, including the cost of waiting.',
            values: {
              delivery: 'A review, a written plan and a meeting to go through it',
              suits: 'Owners deciding which purchases can wait until next year',
              covers: 'Equipment life, contract dates, priorities and estimated costs',
              event: 'The team swaps laptops.',
              first: 'A decision',
              firstA: 'Equipment register',
              firstANote: 'Which laptops are leased',
              firstB: 'Renewal terms',
              firstBNote: 'Notice period and cost',
              second: 'A handover',
              secondA: 'Time to transfer',
              secondANote: 'Files and work apps',
              secondB: 'A delivery date',
              secondBNote: 'For the new laptops',
              finding: 'Which date sets the deadline?'
            },
            body: [
              'The return date on a laptop lease is a poor day to order replacements. We work back through delivery, setup and staff handovers, then check the last date you can give notice.',
              'We do the same for the rest of your equipment and software. We read the contracts with you and ask staff which tasks would stop if a system went away. Sometimes extending a lease is the least expensive way to finish another change first.',
              'The plan records what to keep, what to replace and when to decide. Each estimate has its assumptions alongside it. You can use the document to get quotes from us or any other supplier.'
            ].join('\n\n')
          })
        ]
      },
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          route: '/projects/',
          kind: 'structured',
          description: 'Examples of the work {siteName} does: the situation, the approach and what it changes.',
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
            folder: { type: 'string', label: 'The folder’s name', default: '', description: 'Every project leaves a folder behind. This is the name on its tab.' },
            ask: { type: 'string', label: 'A question it answers', default: '', description: 'Set large on the index.' },
            files: {
              type: 'list',
              label: 'What is in the folder',
              itemLabel: 'File',
              titleField: 'question',
              default: [],
              fields: { question: { type: 'string', label: 'What somebody will ask', required: true }, file: { type: 'string', label: 'The file that answers it' } }
            },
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
            values: { 
              folder: 'Network handover',
              ask: 'What does the yellow cable do?',
              files: [
                { question: 'What does the yellow cable do?', file: 'Cable labels.pdf' },
                { question: 'Which socket is the end treatment room on?', file: 'Room connections.pdf' },
                { question: 'How old is the firewall?', file: 'Equipment register.xlsx' },
                { question: 'Is it the network, or the dental software?', file: 'Who to ring about what.pdf' },
                { question: 'Did anybody test the back room?', file: 'Opening day checks.pdf' }
              ],
              client: 'A dental practice moving to larger premises', work: 'Survey, network design, cabling, Wi-Fi, firewall replacement', engagement: 'Project, then ongoing support' },
            body: [
              '## The situation',
              'The practice was moving to larger premises with twice the treatment rooms. In the old building the network had been added to over the years: a router in the reception cupboard, a few Wi-Fi extenders and a server under the front desk that everybody had learned not to touch. The back rooms lost their connection regularly, and staff rebooted the router so often that it had become part of the opening routine.',
              '## What we did',
              'We surveyed the new premises before the fit-out began, so cabling could go in with the electricians. We designed the network on paper first: a wired connection in every treatment room, Wi-Fi sited by where people actually work, and a separate network for patient visitors so that clinical devices were kept apart. We replaced the firewall, moved the practice’s server into a proper comms cabinet and labelled every cable.',
              'The practice’s clinical software stayed with its own supplier. We worked with them on the day of the move so that the system was reachable from every room when the doors opened.',
              '## What the work produced',
              'A wired connection in every treatment room, a visitor network kept apart from clinical devices, and a labelled comms cabinet. The practice manager keeps a diagram of the network, a list of what is plugged in where and a note of who to call. Support continues under a small ongoing agreement, with a first review planned to look at what staff ask about after the move.'
            ].join('\n\n')
          },
          {
            title: 'Moving a small accountancy’s email and files to the cloud',
            slug: 'moving-an-accountancy-to-the-cloud',
            terms: { categories: ['professional-services'] },
            publishedAt: '2026-10-28',
            draft: false,
            featuredImage: sampleRef('rack-technician'),
            excerpt: 'An accountancy with files on an office server and email on old hosting moved both, in stages, while the office kept working.',
            values: { 
              folder: 'Cloud handover',
              ask: 'Who said they could open that?',
              files: [
                { question: 'Who said they could open that?', file: 'Access agreed by the partners.pdf' },
                { question: 'Who reads the info@ mailbox?', file: 'Mailboxes and shared addresses.xlsx' },
                { question: 'How do I get at my files from home?', file: 'Working away from the office.pdf' },
                { question: 'Whose folder is this?', file: 'Folder owners.xlsx' },
                { question: 'Can we throw the old server away yet?', file: 'Retiring the server.pdf' }
              ],
              client: 'A small accountancy with partners and staff working between office and home', work: 'Inventory, migration plan, staged move, access review, staff guidance', engagement: 'Project' },
            body: [
              '## The situation',
              'The firm kept client files on a server in the office and reached them from home over a connection that was slow and, for some staff, unreliable. Email was on old hosting that the partners had been meaning to move for some time. Access to client folders had grown by habit rather than design, and nobody could say with confidence who could see what.',
              '## What we did',
              'We started with an inventory: every mailbox, every shared folder, who used them and which clients’ files they held. We agreed an order with the partners and moved the firm in stages over weekends, starting with the folders that mattered least. At each stage we tested access with the people who would use it, and we rebuilt the permissions on the client folders with the partners so that they matched who actually needed to see them.',
              'Staff had short, practical sessions on what was different. The old server stayed available, read-only, for a period after the move.',
              '## What the work produced',
              'One set of shared folders reachable from the office and from home, with access to client files set by group so the partners can see and change who has it. The old server was retired, and the firm was handed a written record of how everything is set up. It chose to look after the new setup with its own staff, with us on call for projects.'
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
            values: { 
              folder: 'Devices and recovery',
              ask: 'Has anyone ever tried the backup?',
              files: [
                { question: 'Has anyone ever tried the backup?', file: 'Restore test.pdf' },
                { question: 'Where are the copies?', file: 'Backup arrangements.pdf' },
                { question: 'Somebody has left. What do we switch off?', file: 'Accounts by job.xlsx' },
                { question: 'This one is dead. How do we set up another?', file: 'Standard build.pdf' },
                { question: 'Which computer is this?', file: 'Office and warehouse computers.xlsx' }
              ],
              client: 'A regional distribution business with an office and a warehouse floor', work: 'Device setup, individual accounts, backup design, restore testing', engagement: 'Project, then managed support' },
            body: [
              '## The situation',
              'The office ran PCs of every age, set up one at a time by whoever was around. The warehouse floor used a few shared PCs with a single login that everyone knew. The business had backups, copied to a drive in a cupboard, but nobody could remember when anyone had last looked at them.',
              '## What we did',
              'We set up the devices the same way, from a standard build, so any one could be replaced from the next in a short time. Each person on the floor got an account of their own, with access to what their job needed and nothing else. We designed the backups around the business’s accounting and stock systems, kept copies somewhere other than the building and restored a real copy of the accounting data to show it opened.',
              'We scheduled the work around the shift pattern, with the warehouse PCs done on the quietest afternoon of the week.',
              '## What the work produced',
              'A standard build for every PC, so a replacement follows a written routine. Individual logins for everyone. Backups with a restore tested in front of the owners, and a note of where the copies are kept. The standard build is part of the regular review under the managed support agreement that followed.'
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
        ctaStyle: 'secondary',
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
          { label: 'Support', link: pageLink('support'), column: '2' },
          { label: 'About', link: pageLink('about'), column: '3' },
          { label: 'Contact', link: CONTACT, column: '3' }
        ],
        contactHeading: 'Contact',
        contact: [
          { term: 'Email', label: EMAIL, link: { type: 'email', target: EMAIL } },
          { term: 'Phone', label: PHONE, link: { type: 'tel', target: PHONE } }
        ],
        legal: [{ label: 'Privacy', link: pageLink('privacy') }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
