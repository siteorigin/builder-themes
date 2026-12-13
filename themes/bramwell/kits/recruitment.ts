/**
 * The Recruitment kit: Bridgefield Talent, a fictional specialist recruitment firm with two audiences, employers who
 * are hiring and candidates who are looking, and a different route for each.
 *
 * Route plan (a route belongs to a static page or to a collection, never both)
 *
 *   /                          page `home`          the two-door opening, then both routes, sectors, process, roles, people
 *   /employers/                page `employers`      how the firm works with hiring teams; links to the vacancy form
 *   /candidates/               page `candidates`     how it works with candidates; open roles; links to the details form
 *   /specialisms/              collection `specialisms` (index)   the four sectors, one ruled row each
 *   /specialisms/<slug>/       collection `specialisms` (4 entries)
 *   /opportunities/            collection `opportunities` (index)  the open roles; a plain empty state with a contact path
 *   /opportunities/<slug>/     collection `opportunities` (5 entries, one closed, one with no application destination)
 *   /about/                    page `about`          the firm and its two consultants
 *   /contact/                  page `contact`        two enquiry forms (#employers, #candidates)
 *   /privacy/                  page `privacy`        a short notice for what the forms collect (footer only)
 *
 * Linked from: the header menu (For employers, For candidates, Specialisms, Opportunities, About) and its action
 * button (Get in touch: the contact page with both forms); the footer (everything above, grouped by audience); Home.
 *
 * The decision on the enquiry forms: two distinct forms, not one form with an "I am..." select. An employer's
 * vacancy and a candidate's details ask for different things, are read by different people and must be told apart
 * on delivery, so each is its own form with its own name, its own fields and a hidden `enquiry` value, and each
 * has its own anchor on the contact page. There is no file upload anywhere: a candidate gives a link to an online
 * profile or a shared document, or emails their CV, and an opportunity names where to apply: an external page, an email
 * address, or (as the sample roles do, so no demo button goes to a page that is not there) the candidates' form on the
 * contact page.
 *
 * Spelling is British: the business is a UK-flavoured recruitment firm.
 */
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

const COLUMN = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };

/** Who has the CV, at each of three moments: the same sheet, on the candidate's side of the line until they say yes. */
function notSent(b: ContentBuilder): string[] {
  /** The sheets run from the window's edge; what is on the near side of the line starts where the page does. */
  const EDGE = 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
  const moment = (id: string, when: string, word: string, sent: boolean) =>
    b.el(id, 'li', { name: word, styles: { base: { layout: 'grid', customCss: 'grid-template-columns: repeat(2, minmax(0, 1fr))' } } }, [
      b.el(`${id}-sheet`, 'div', { name: 'Your CV', styles: { base: { background: sent ? tok('color.accent') : tok('color.background'), color: sent ? tok('color.inverse') : tok('color.text'), layout: 'stack', justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.sm'), paddingInline: tok('space.sm'), customCss: `grid-row: 1; grid-column: ${sent ? 2 : 1}; min-height: clamp(9rem, 19vw, 17rem)` }, desktop: { paddingBlock: tok('space.md'), paddingInlineStart: sent ? tok('container.gutter') : EDGE } } }, [
        b.text(`${id}-cv`, 'span', 'Your CV', { name: 'What it is', styles: { textStyle: tok('text.lead'), fontWeight: '600' } }),
        b.text(`${id}-word`, 'span', word, { name: 'Where it is', styles: { fontWeight: '700', customCss: 'font-size: clamp(2rem, 7.4vw, 6rem); line-height: 0.9; letter-spacing: -0.045em; text-wrap: balance' } })
      ]),
      b.text(`${id}-when`, 'p', when, { name: 'What has happened', styles: { base: { textStyle: tok('text.lead'), paddingBlock: tok('space.sm'), paddingInline: tok('space.sm'), customCss: `grid-row: 1; grid-column: ${sent ? 1 : 2}; align-self: end; max-width: 24em; text-wrap: pretty` }, desktop: { textStyle: tok('text.h3'), paddingBlock: tok('space.md'), paddingInlineStart: sent ? EDGE : tok('container.gutter'), paddingInlineEnd: tok('container.gutter'), customCss: `grid-row: 1; grid-column: ${sent ? 1 : 2}; align-self: end; max-width: none; text-wrap: balance` } } })
    ]);
  const side = (id: string, text: string, start: unknown) => b.text(id, 'p', text, { name: 'Side', styles: { base: { textStyle: tok('text.h3'), paddingBlockEnd: tok('space.sm'), paddingInline: tok('space.sm') }, desktop: { paddingInlineStart: start } } } as never);
  return [
    b.el('cv', 'section', { name: 'Who sees your CV', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
      b.el('cv-head', 'div', { name: 'Introduction', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('cv-column', 'div', { name: 'Introduction', styles: { base: { ...COLUMN, gap: tok('space.md') } } }, [
          b.text('cv-title', 'h1', 'You decide who sees your CV', { name: 'Heading', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
          b.link('cv-roles', { type: 'anchor', target: 'open-roles' } as never, 'Roles open now', 'text', { name: 'To the open roles', icon: 'arrow-down', styles: { color: tok('color.on-inverse') } })
        ])
      ]),
      b.el('cv-sides', 'div', { name: 'Two sides', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))' } } }, [side('cv-you', 'You and us', EDGE), side('cv-them', 'The employer', tok('container.gutter'))]),
      b.el('cv-moments', 'ol', { name: 'Three moments', styles: { base: { layout: 'stack', gap: '3px', customCss: 'list-style-type: none; padding-inline-start: 0' } } }, [
        moment('cv-read', 'We have read it, and talked about what you want next.', 'Not sent', false),
        moment('cv-told', 'We have told you about a job, and who it is with.', 'Still not sent', false),
        moment('cv-yes', 'You have said yes to this one.', 'Sent', true)
      ])
    ])
  ];
}

/** A first morning by the clock, with the waits between its moments as long as they feel, and the two people who ask about it. */
function firstMorning(b: ContentBuilder): string[] {
  const at = (id: string, time: string, text: string, wait: string) =>
    b.el(id, 'li', { name: time, styles: { base: { customCss: `display: grid; grid-template-columns: 3.1em minmax(0, 1fr); align-items: baseline; padding-block-start: ${wait}` } } }, [
      b.text(`${id}-time`, 'span', time, { name: 'Time', styles: { fontWeight: '400' } }),
      b.text(`${id}-text`, 'span', text, { name: 'What happens', styles: { customCss: 'text-wrap: balance' } })
    ]);
  return [
    b.el('morning', 'section', { name: 'A first morning', styles: { base: { background: tok('color.field'), color: tok('color.on-field'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('morning-column', 'div', { name: 'A first morning', styles: { base: { ...COLUMN, gap: tok('space.md') } } }, [
        b.text('morning-title', 'h1', 'Imagine your first morning', { name: 'Heading', styles: { textStyle: tok('text.h1') } }),
        b.el('morning-clock', 'ol', { name: 'By the clock', styles: { base: { fontWeight: '600', customCss: 'list-style-type: none; padding-inline-start: 0; font-size: clamp(1.875rem, 6.6vw, 6rem); line-height: 1.04; letter-spacing: -0.035em' } } }, [
          at('morning-early', '8:50', 'You are ten minutes early.', '0.3em'),
          at('morning-desk', '8:55', 'Reception was not expecting you.', '0.35em'),
          at('morning-wait', '9:20', 'You are still holding your coat.', '1.75em')
        ])
      ])
    ]),
    b.el('monday', 'section', { name: 'What we ask', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('monday-column', 'div', { name: 'What we ask', styles: { base: { ...COLUMN, gap: tok('space.md') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
        b.text('monday-title', 'h2', '“Who is expecting them on Monday?”', { name: 'The question', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '7' } } }),
        b.text('monday-text', 'p', 'We ask the employer that before you accept. One of these two asks it, and it is the same one you have been talking to all along.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '32em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ])
  ];
}

const SPECIALISMS = '@collection:specialisms';

const EMAIL = 'talent@bridgefield.example';
const PHONE = '+44 20 7946 0100';
/** The ways to write or call, beside each form on the contact page. */
const DIRECT = [
  { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
  { icon: 'phone', label: 'Telephone', value: PHONE, link: { type: 'tel', target: PHONE } }
];

/** The two enquiry routes on the contact page. */
const EMPLOYERS_ROUTE = { ...pageLink('contact'), anchor: 'employers' };
const CANDIDATES_ROUTE = { ...pageLink('contact'), anchor: 'candidates' };

/** A form field's choices, each with the ID the form wants. */
const choices = (...labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

/**
 * The open roles, newest first: a services index connected to the Opportunities collection and filtered on its status,
 * so a role leaves every list the moment it is marked closed, and the section leaves the page while none is open.
 */
function openRoles(b: ContentBuilder, intro: Record<string, string>, limit: number): string {
  // The list's own item, shown only if the connection is ever removed: the way to every open role, not sample services.
  const fallback = { icon: 'arrow-right', title: 'All open roles', tag: '', description: 'Each role says where it is, how it is worked and how to apply.', linkLabel: '', link: collectionLink('opportunities') };
  const id = b.place('features.grid', { ...intro, items: [fallback], hideEmpty: true }, { variant: { layout: 'index' } });
  Object.assign(b.nodes[id], {
    listSources: {
      items: {
        query: { collectionId: 'opportunities', where: [{ field: 'field.status', op: 'eq', value: 'open' }], sort: [{ field: 'publishedAt', direction: 'desc' }], limit },
        fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }
      }
    }
  });
  return id;
}

const SECTORS = ['Finance and operations', 'Technology', 'Engineering', 'Healthcare administration'];

export const RECRUITMENT_KIT: SiteKit = siteKit(
  {
    id: 'recruitment',
    name: 'Recruitment',
    description:
      'For recruitment agencies with two audiences: leads with separate routes for employers and candidates, with specialisms and job listings as collections (a closed role drops out of every list), an employer process, the consultants and separate vacancy and candidate forms.',
    siteTypes: ['business'],
    variation: 'signal',
    tags: ['recruitment agency', 'recruiter', 'staffing agency', 'job listings', 'vacancies', 'jobs', 'careers', 'hiring'],
    siteDescription: '{siteName} is a specialist recruitment firm for finance and operations, technology, engineering and healthcare administration roles.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} recruits for finance and operations, technology, engineering and healthcare administration. Employers register a vacancy; candidates send their details.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Recruiters for finance, technology, engineering and healthcare offices',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          factsHeading: '',
          // The opening is its two doors and nothing else: everyone who arrives is on one side of the hire or the other.
          facts: [
            { label: 'I’m hiring', value: 'Brief us on the role, and we send a shortlist with our notes.', link: pageLink('employers') },
            { label: 'I’m looking', value: 'Send your details. We introduce you only with your agreement.', link: pageLink('candidates') }
          ]
        }, { variant: { tone: 'inverse', panel: 'routes', layout: 'doors' } }),
        openRoles(b, {
          eyebrow: '',
          heading: 'Roles we are recruiting for now',
          lead: 'A few of the roles on our desks. Each says where it is, how it is worked and how to apply.'
        }, 4),
        b.place(
          'blog.posts',
          {
            eyebrow: '',
            heading: 'Four sectors, recruited by people who work in them',
            lead: 'Each consultant keeps to one or two sectors, so the first conversation starts from the work, not from a job title.',
            collection: SPECIALISMS,
            count: 4,
            showDate: false,
            showAuthor: false,
            showCategories: false,
            showExcerpt: true,
            showReadMore: true,
            readMoreLabel: 'See the specialism',
            columns: '2'
          },
          { variant: { layout: 'grid', tone: 'muted' } }
        ),
        b.place(
          'content.steps',
          {
            eyebrow: 'For employers',
            heading: 'How a vacancy becomes a hire',
            lead: 'Four stages, each with something you can see before we move to the next.',
            steps: [
              { title: 'Briefing', description: 'We take the brief by phone or in person: the role, the team it sits in, the pay range and what a good first year looks like.', outcome: 'An agreed brief: the role, the team and the pay range' },
              { title: 'Search and screening', description: 'We search our own network and approach people who are not looking. Everyone on the shortlist has spoken to a consultant first.', outcome: 'Candidates who have each spoken to a consultant' },
              { title: 'Shortlist and interviews', description: 'You receive a shortlist with our notes on each person, not a pile of CVs. We arrange the interviews and collect feedback from both sides.', outcome: 'A shortlist with notes on each person' },
              { title: 'Offer and first weeks', description: 'We help with the offer conversation and check in with you and the new starter through the first weeks.', outcome: 'Check-ins with you and the new starter' }
            ],
            actionLabel: 'Register a vacancy',
            actionLink: EMPLOYERS_ROUTE
          },
          { variant: { tone: 'inverse', layout: 'across' } }
        ),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: 'The consultants you will talk to',
            lead: 'You deal with the same named consultant from the first call to the offer.',
            people: [
              {
                portrait: sampleImage('w-anita-sharma', 'Anita Sharma'),
                name: 'Anita Sharma',
                role: 'Managing consultant',
                specialism: 'Finance and operations, healthcare administration',
                bio: 'Anita leads the finance and operations desk and the healthcare administration work.'
              },
              {
                portrait: sampleImage('w-yusuf-kaya', 'Yusuf Kaya'),
                name: 'Yusuf Kaya',
                role: 'Senior consultant',
                specialism: 'Technology, engineering',
                bio: 'Yusuf recruits for technology teams and for engineering and operations roles.'
              }
            ]
          },
          { variant: { tone: 'default', layout: 'wide' } }
        ),
        b.place(
          'cta.banner',
          {
            note: '',
            eyebrow: 'Talk to us',
            heading: 'Hiring, or looking for the next role?',
            lead: 'Employers register a vacancy; candidates send their details. Either way, a consultant reads it and replies by email.',
            primaryLabel: 'Register a vacancy',
            primaryLink: EMPLOYERS_ROUTE,
            secondaryLabel: 'Send your details',
            secondaryLink: CANDIDATES_ROUTE
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'employers', title: 'For employers', route: '/employers/', description: 'How {siteName} works with hiring teams: the briefing, the search, the shortlist and the offer.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Hire well, not just fast',
          lead: 'It starts with the brief. This is what one of ours looks like before we approach anyone.',
          primaryLabel: 'Register a vacancy',
          primaryLink: EMPLOYERS_ROUTE,
          secondaryLabel: '',
          factsHeading: 'An example brief: finance manager, growing distributor',
          facts: [
            { label: 'Why the role exists', value: 'The finance director is doing two jobs' },
            { label: 'A good first year', value: 'Month end closes without the director' },
            { label: 'Must have', value: 'Has run a month end alone; can explain it to a warehouse manager' },
            { label: 'Can be taught', value: 'The sector, the software, our way of reporting' },
            { label: 'Who decides', value: 'The finance director and the managing director, in two conversations' }
          ]
        }, { variant: { tone: 'inverse', panel: 'ledger', layout: 'column', size: 'compact' } }),
        b.place(
          'content.media',
          {
            eyebrow: '',
            heading: 'We start with the role, not the CV database',
            body: [
              'A good brief decides most of a search. Before we approach anyone we want to understand what the role does, who it works with, what is hard about it and what you would be happy to teach.',
              'Then we search. Some of the people we introduce are already on our books; many are not looking until someone they respect calls. Every person on a shortlist has spoken to a consultant, so our notes come from a conversation, not from a profile.'
            ],
            points: [
              { text: 'Permanent hires, fixed-term contracts and interim cover' },
              { text: 'One named consultant who knows your team' },
              { text: 'The terms of our work are agreed and written down before any search begins' }
            ],
            image: sampleImage('advert-corrected'),
            pictureAction: 'image',
            caption: 'A job advert in draft. The red pen comes out for any line that could fit a hundred different roles.',
            actionLabel: 'Register a vacancy',
            actionLink: EMPLOYERS_ROUTE
          },
          { variant: { layout: 'media-end', ratio: 'original' } }
        ),
        b.place(
          'features.grid',
          {
            eyebrow: 'What we take on',
            heading: 'Three kinds of engagement',
            lead: 'Most briefs fit one of these. If yours does not, tell us and we will say so.',
            items: [
              { icon: 'briefcase', title: 'A single permanent hire', tag: 'Permanent', description: 'One role, one consultant. We brief, search, shortlist and support the offer.', linkLabel: '', link: { type: 'none', target: '' } },
              { icon: 'calendar', title: 'Contract and interim cover', tag: 'Contract', description: 'Someone to cover a gap or carry a project, found and introduced on terms you can plan around.', linkLabel: '', link: { type: 'none', target: '' } },
              { icon: 'layers', title: 'A run of related hires', tag: 'Several roles', description: 'When a team is growing, we agree one brief for the whole run so each hire fits the one before it.', linkLabel: '', link: { type: 'none', target: '' } }
            ]
          },
          { variant: { layout: 'index', tone: 'muted' } }
        ),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'What employers ask before they start',
          lead: 'Straight answers about the first conversation, our terms and what we do and do not recruit.',
          items: [
            { question: 'What do you need from us for a briefing?', answer: ['A conversation of about half an hour is enough to begin. It helps to have a draft of the role, the reporting line and the pay range, but we will help you shape those if you do not.'] },
            { question: 'How do you charge?', answer: ['Our terms depend on the kind of engagement and are agreed in writing before any search begins. Ask for them when you register a vacancy; you will not be asked to commit to anything by the form.'] },
            { question: 'Can you recruit for contract and interim roles?', answer: ['Yes. We fill fixed-term and interim roles in every sector we cover, and we will say plainly if a contract is hard to fill at the rate you have in mind.'] },
            { question: 'What if the role is not in your sectors?', answer: ['We will tell you straight away, and where we can we will say who might be a better fit than us.'] }
          ]
        }),
        b.place(
          'cta.banner',
          {
            note: '',
            eyebrow: 'Start here',
            heading: 'Register a vacancy',
            lead: 'Tell us about the role. A consultant reads every vacancy and replies by email.',
            primaryLabel: 'Register a vacancy',
            primaryLink: EMPLOYERS_ROUTE,
            secondaryLabel: 'Our specialisms',
            secondaryLink: collectionLink('specialisms')
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'candidates', title: 'For candidates', route: '/candidates/', description: 'How {siteName} works with candidates, the roles open now and how to send your details.' }, (b) => [
        ...notSent(b),
        b.el('open-roles', 'div', { name: 'Open roles', anchor: 'open-roles' }, [
        openRoles(b, {
          eyebrow: '',
          heading: 'Roles open now',
          lead: 'Each role names where it is, how it is worked and how to apply. A role leaves this list when it closes.'
        }, 6)
        ]),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'What candidates ask before they get in touch',
          lead: 'What happens to your details, and what it does and does not cost you.',
          items: [
            { question: 'Do I need to upload a CV?', answer: ['No. There is no upload on this site. Send a link to an online profile or a shared document in the form, or email your CV to the address on the contact page.'] },
            { question: 'Will you send my details to employers without asking?', answer: ['No. We introduce you to an employer only for a role we have discussed with you, and only when you have agreed.'] },
            { question: 'What if there is no role that suits me yet?', answer: ['Send your details anyway. Many roles are filled before they are advertised, and a consultant will write when one fits.'] },
            { question: 'Does it cost me anything?', answer: ['No. Employers pay for recruitment; candidates are never charged for finding a role.'] }
          ]
        }),
        b.place(
          'cta.banner',
          {
            note: '',
            eyebrow: 'Not seeing the right role?',
            heading: 'Send your details',
            lead: 'Tell us what you are looking for. A consultant reads it and replies by email.',
            primaryLabel: 'Send your details',
            primaryLink: CANDIDATES_ROUTE,
            secondaryLabel: 'All opportunities',
            secondaryLink: collectionLink('opportunities')
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: a small specialist recruitment firm, and the two consultants you will talk to.' }, (b) => [
        ...firstMorning(b),
        b.place(
          'team.grid',
          {
            eyebrow: '',
            heading: '',
            lead: '',
            people: [
              {
                portrait: sampleImage('p-anita-sharma', 'Anita Sharma'),
                name: 'Anita Sharma',
                role: 'Managing consultant',
                specialism: 'Finance and operations, healthcare administration',
                bio: 'Anita leads the finance and operations desk and the healthcare administration work. She recruits for finance teams, practice and clinic management and the roles that keep both running.'
              },
              {
                portrait: sampleImage('p-yusuf-kaya', 'Yusuf Kaya'),
                name: 'Yusuf Kaya',
                role: 'Senior consultant',
                specialism: 'Technology, engineering',
                bio: 'Yusuf recruits for software, platform and data teams, and for engineering and operations roles in manufacturing and utilities.'
              }
            ]
          },
          { variant: { tone: 'muted', layout: 'rows' } }
        ),
        b.place(
          'cta.banner',
          {
            note: '',
            eyebrow: '',
            heading: 'Talk to the person who would take your brief',
            lead: 'Employers register a vacancy; candidates send their details. A consultant reads it and replies by email.',
            primaryLabel: 'Register a vacancy',
            primaryLink: EMPLOYERS_ROUTE,
            secondaryLabel: 'Send your details',
            secondaryLink: CANDIDATES_ROUTE
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Register a vacancy or send your details to {siteName}. Two forms, one for employers and one for candidates.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Two forms. Choose your side.',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          factsHeading: '',
          facts: [
            { label: 'Employers', value: 'Register a vacancy', link: EMPLOYERS_ROUTE },
            { label: 'Candidates', value: 'Send your details', link: CANDIDATES_ROUTE }
          ]
        }, { variant: { tone: 'inverse', panel: 'routes', layout: 'doors', size: 'compact' } }),
        b.place(
          'contact.form',
          {
            eyebrow: 'For employers',
            heading: 'Register a vacancy',
            lead: 'Have the role’s title, its sector and the hiring type to hand. A few lines about the rest is enough.',
            stepsHeading: 'After you register',
            steps: [
              { title: 'A consultant reads it', text: 'And replies by email, usually to arrange the briefing.' },
              { title: 'Briefing', text: 'By phone or in person: the role, the team it sits in, the pay range and what a good first year looks like.' },
              { title: 'A shortlist with our notes', text: 'Everyone on it has spoken to a consultant first.' }
            ],
            contacts: DIRECT,
            formName: 'employer-vacancy',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Register a vacancy',
            successMessage: 'Thank you. A consultant will read your vacancy and reply by email.',
            whatNext: 'We reply by email.',
            privacyNotice: ['We use these details only to reply to you and to take your enquiry forward. We introduce a candidate to an employer only with the candidate’s agreement. Our privacy page, linked in the footer, says more.'],
            fields: [
              { group: 'Your details', label: 'Your name', name: 'name', type: 'text', required: true },
              { label: 'Work email', name: 'email', type: 'email', required: true },
              { label: 'Company', name: 'company', type: 'text', required: true },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, hint: 'Optional, if you would rather talk first.' },
              { group: 'The role', label: 'Sector', name: 'sector', type: 'select', required: true, placeholder: 'Choose a sector', options: choices(...SECTORS, 'Not sure yet') },
              { label: 'Hiring type', name: 'hiring_type', type: 'choice', required: true, options: choices('Permanent', 'Contract', 'Interim cover', 'Not decided') },
              { label: 'About the role', name: 'role', type: 'textarea', required: true, hint: 'What the role does, where it sits and when you need someone. No personal details of staff, please.' },
              { label: 'Enquiry', name: 'enquiry', type: 'hidden', value: 'Employer: register a vacancy' }
            ]
          },
          { anchor: 'employers' }
        ),
        b.place(
          'contact.form',
          {
            eyebrow: 'For candidates',
            heading: 'Send your details',
            lead: 'Tell us about your last role and what you want next. There is no file upload here: give us a link to your CV, or email it to us.',
            stepsHeading: 'After you send your details',
            steps: [
              { title: 'A consultant reads it', text: 'And replies by email.' },
              { title: 'We talk it through', text: 'What you want, and what the market is paying for it.' },
              { title: 'Introductions, with your agreement', text: 'Nothing goes to an employer until you say so.' }
            ],
            contacts: DIRECT,
            formName: 'candidate-details',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send your details',
            successMessage: 'Thank you. A consultant will read your details and reply by email.',
            whatNext: 'We reply by email.',
            privacyNotice: ['We use these details only to reply to you and to take your enquiry forward. We introduce a candidate to an employer only with the candidate’s agreement. Our privacy page, linked in the footer, says more.'],
            fields: [
              { group: 'Your details', label: 'Your name', name: 'name', type: 'text', required: true },
              { label: 'Email', name: 'email', type: 'email', required: true },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, hint: 'Optional.' },
              { group: 'Your work', label: 'Sector', name: 'sector', type: 'select', required: true, placeholder: 'Choose a sector', options: choices(...SECTORS, 'Another sector') },
              { label: 'Applying for', name: 'applying_for', type: 'text', required: false, hint: 'The title of an advertised role, if you are applying for one. Optional.' },
              { label: 'Current or most recent role', name: 'current_role', type: 'text', required: true },
              { label: 'Link to your profile or CV', name: 'profile', type: 'url', required: false, placeholder: 'https://', hint: 'An online profile or a shared document. Optional.' },
              { label: 'What are you looking for next?', name: 'looking_for', type: 'textarea', required: true, hint: 'The kind of role, where you would work and when you could start.' },
              { label: 'Enquiry', name: 'enquiry', type: 'hidden', value: 'Candidate: send your details' }
            ]
          },
          { anchor: 'candidates', variant: { tone: 'muted', layout: 'letter' } }
        )
      ]),

      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details sent through its forms.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'What happens to the details you send', lead: 'A short, plain account of what the two forms on this site collect and why.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Details sent through the forms',
          body: [
            'The vacancy form collects your name, work email, company and the details of the role. The candidate form collects your name, email, your last role, what you are looking for and, if you give them, a phone number and a link to a profile.',
            'We use these details to reply to you and to consider you for roles, or to take a vacancy forward. We introduce a candidate to an employer only with the candidate’s agreement.',
            'To ask what we hold about you, or to have it corrected or removed, email us at the address on the contact page.'
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'specialisms',
        settings: {
          name: 'Specialisms',
          singularName: 'Specialism',
          route: '/specialisms/',
          kind: 'structured',
          description: 'The four sectors {siteName} recruits in: finance and operations, technology, engineering and healthcare administration.',
          fields: {
            jobTitle: { type: 'string', label: 'A job title', default: '', description: 'A title employers here use for several different jobs. The page sets it large beside each of them.' },
            jobs: {
              type: 'list',
              label: 'The jobs behind that title',
              itemLabel: 'Job',
              titleField: 'brief',
              default: [],
              fields: { brief: { type: 'string', label: 'What the job is', required: true, multiline: true } }
            },
            people: { type: 'image', label: 'The people behind the title', default: { assetId: null, alt: '' }, description: 'A wide picture under the titles: how different the people who do those jobs are.' },
            roles: { type: 'string', label: 'Typical roles', default: '' },
            contracts: { type: 'string', label: 'Hiring types', default: '' }
          },
          cardFields: ['roles'],
          termArchives: false,
          pageSize: 12
        },
        entryLayout: 'recruitment-specialism-entry',
        archiveLayout: 'recruitment-specialism-archive',
        inMenu: false,
        entries: [
          {
            title: 'Finance and operations',
            slug: 'finance-and-operations',
            publishedAt: '2026-11-04',
            draft: false,
            excerpt: 'Finance, accounting and operations roles for growing companies, from the ledger to the leadership of a team.',
            featuredImage: sampleRef('chair-finance'),
            values: {
              people: sampleRef('shoes-finance'),
              jobTitle: 'Financial controller',
              jobs: [
                { brief: 'The books are late every month. Find out where the close gets stuck.' },
                { brief: 'The owner wants to know which orders are worth taking. Build the costing from nothing.' },
                { brief: 'We have just bought another company. Get two sets of accounts to agree.' }
              ],
              roles: 'Financial controller, finance business partner, management accountant, payroll manager, operations manager, office manager',
              contracts: 'Permanent, contract and interim cover'
            },
            body: [
              '## What we recruit',
              'Finance and operations roles in owner-managed and mid-sized companies: the people who keep the books straight, run payroll, report to the board and make the office work. Our placements range from a first management accountant to a financial controller who will own the close for a group of companies.',
              '## How we search',
              'We begin with the problem the role is meant to solve. A controller hired to clean up a close needs different strengths from one hired to build a forecast, and the brief says which. We search through our own network and by approaching people in post who are not looking, and every person on a shortlist has talked to a consultant first.',
              'Interim and contract cover is a regular part of the work: month-end resource, a payroll manager on leave, a project that needs a finance lead for a season.',
              '## For candidates',
              'If you work in finance or operations and are thinking about your next move, tell us what you want to change: the size of the company, the amount of reporting or the amount of people to look after. We will say honestly which roles on our desk are worth your time, and which are not.'
            ].join('\n\n')
          },
          {
            title: 'Technology',
            slug: 'technology',
            publishedAt: '2026-11-03',
            draft: false,
            excerpt: 'Software, platform and data roles, and the IT roles that keep a company running, found by people who can read the work.',
            featuredImage: sampleRef('chair-technology'),
            values: {
              people: sampleRef('shoes-technology'),
              jobTitle: 'Platform engineer',
              jobs: [
                { brief: 'The developers wait all morning for a build. Find out why.' },
                { brief: 'Every team releases its own way. Give them one they will use.' },
                { brief: 'It works beautifully. Only one person understands it, and they are leaving.' }
              ],
              roles: 'Software engineer, platform engineer, data analyst, IT support lead, systems administrator, product owner',
              contracts: 'Permanent and contract'
            },
            body: [
              '## What we recruit',
              'Engineers and analysts for product and platform teams, and the support and systems people who keep a business online. We recruit for teams of every size, from a first engineer in a small company to a platform hire in an established one.',
              '## How we search',
              'Technology hiring fails when the brief reads like a list of tools. We ask what the team is building, what is slow, what the new person will own in the first three months and what they would be asked to leave alone. Then we look for people whose work answers that, and say so in the notes that go with each introduction.',
              'We recruit both permanent staff and contractors, and we tell you honestly when a contract role is likely to be hard to fill at the rate offered.',
              '## For candidates',
              'We would rather understand what you want to work on than match you to a list of keywords. Send us your details and a link to anything you have built or written, and tell us what you want next. You will talk to a consultant who reads the work.'
            ].join('\n\n')
          },
          {
            title: 'Engineering',
            slug: 'engineering',
            publishedAt: '2026-11-02',
            draft: false,
            excerpt: 'Engineering and technical operations roles in manufacturing, utilities and construction support.',
            featuredImage: sampleRef('chair-engineering'),
            values: {
              people: sampleRef('shoes-engineering'),
              jobTitle: 'Maintenance planner',
              jobs: [
                { brief: 'The week goes on breakdowns. Make room for the planned work.' },
                { brief: 'The shutdown is in August. Get the contractors, the spares and production to agree.' },
                { brief: 'The system is full of jobs nobody recognises. Walk the plant and start again.' }
              ],
              roles: 'Maintenance planner, project engineer, quality engineer, production supervisor, design engineer, health and safety advisor',
              contracts: 'Permanent, contract and fixed-term'
            },
            body: [
              '## What we recruit',
              'Engineers and technical managers for factories, plant and utilities: the people who plan maintenance, keep production moving, check quality and run projects on site. Many of these roles are hard to fill because the best people are in post and settled.',
              '## How we search',
              'We ask what a day in the role looks like: the plant, the shift pattern, who the person reports to and which problems they will inherit. We approach people in post directly, and we are plain with employers about what the local market will bear, and with candidates about what a site is really like.',
              'Fixed-term and contract roles are common here, for shutdowns, commissioning and project work, and we fill them as carefully as the permanent ones.',
              '## For candidates',
              'If you work in engineering or technical operations, tell us about the sites and kit you know, how far you will travel and what you would change about your current role. We will tell you honestly which of our roles suit you.'
            ].join('\n\n')
          },
          {
            title: 'Healthcare administration',
            slug: 'healthcare-administration',
            publishedAt: '2026-11-01',
            draft: false,
            excerpt: 'Management and administrative roles in clinics, practices and care organisations: the people who run the place around the care.',
            featuredImage: sampleRef('chair-clinic'),
            values: {
              people: sampleRef('shoes-clinic'),
              jobTitle: 'Practice manager',
              jobs: [
                { brief: 'We are opening a second site. Decide what the two front desks should share.' },
                { brief: 'Referrals arrive and nobody books them. Follow them through.' },
                { brief: 'The partners still do the rota themselves. Take it off them.' }
              ],
              roles: 'Practice manager, clinic operations coordinator, patient services supervisor, referrals coordinator, medical secretary, records administrator',
              contracts: 'Permanent, contract and interim cover'
            },
            body: [
              '## What we recruit',
              'Non-clinical roles in healthcare settings: practice and clinic managers, patient services teams, referrals and records administrators. These are the people who make appointments, letters, records and rotas work, and a vacancy in one of them is felt by everyone in the building.',
              '## How we search',
              'We ask about the setting: its size, its systems, who the person leads and what the busiest hour looks like. We introduce people who have run similar places, and we are straightforward about the pace and the pay that the local market supports.',
              'Interim cover is common here, for leave and for periods of change, and we can find someone who can step in quickly and leave things in order.',
              '## For candidates',
              'We recruit for administrative and management roles only, not clinical ones. If you run or support the work around care, tell us about the settings you know and what you want next, and we will say honestly what is open.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'opportunities',
        settings: {
          name: 'Opportunities',
          singularName: 'Opportunity',
          route: '/opportunities/',
          kind: 'structured',
          description: 'Roles {siteName} is recruiting for: where each is, how it is worked and how to apply.',
          taxonomies: {
            categories: {
              label: 'Sector',
              terms: {
                'finance-and-operations': { label: 'Finance and operations' },
                technology: { label: 'Technology' },
                engineering: { label: 'Engineering' },
                'healthcare-administration': { label: 'Healthcare administration' }
              }
            }
          },
          fields: {
            location: { type: 'string', label: 'Location', default: '' },
            arrangement: {
              type: 'enum',
              label: 'Work arrangement',
              default: 'on-site',
              options: [
                { value: 'on-site', label: 'On-site' },
                { value: 'hybrid', label: 'Hybrid' },
                { value: 'remote', label: 'Remote' }
              ]
            },
            contract: {
              type: 'enum',
              label: 'Contract type',
              default: 'permanent',
              options: [
                { value: 'permanent', label: 'Permanent' },
                { value: 'contract', label: 'Contract' },
                { value: 'fixed-term', label: 'Fixed-term' }
              ]
            },
            summary: { type: 'string', label: 'Role summary', default: '', multiline: true },
            question: { type: 'string', label: 'A question the job will ask', default: '', description: 'Set large over the role’s picture: something they will be asked in the first week.' },
            day: {
              type: 'list',
              label: 'The first day',
              itemLabel: 'Hour',
              titleField: 'what',
              default: [],
              fields: { time: { type: 'string', label: 'Time' }, what: { type: 'string', label: 'What happens', required: true } }
            },
            status: {
              type: 'enum',
              label: 'Status',
              default: 'open',
              options: [
                { value: 'open', label: 'Open' },
                { value: 'closed', label: 'Closed' }
              ]
            },
            apply: { type: 'link', label: 'Application destination', default: { type: 'none', target: '' }, description: 'An external page, an email address or the candidates\' form. Leave it empty and the role asks visitors to get in touch instead.' }
          },
          cardFields: ['location', 'arrangement', 'contract'],
          termArchives: false,
          pageSize: 12
        },
        entryLayout: 'recruitment-opportunity-entry',
        archiveLayout: 'recruitment-opportunity-archive',
        inMenu: false,
        entries: [
          {
            title: 'Financial controller',
            slug: 'financial-controller',
            terms: { categories: ['finance-and-operations'] },
            publishedAt: '2026-12-04',
            draft: false,
            excerpt: 'Leeds, hybrid, permanent. Own the month-end close for a group of three companies and report to the finance director.',
            featuredImage: sampleRef('month-end'),
            values: {
              question: 'Can we close by the fifth working day?',
              day: [
                { time: '09:00', what: 'Coffee with the finance director, and a key to the stationery cupboard.' },
                { time: '09:30', what: 'Meet the three people who do the ledgers. Ask what slows them down.' },
                { time: '11:00', what: 'Last month’s pack, page by page.' },
                { time: '14:00', what: 'The intercompany balances. They will not agree. That is the job.' },
                { time: '17:00', what: 'Go home. Month end is three weeks away.' }
              ],
              location: 'Leeds',
              arrangement: 'hybrid',
              contract: 'permanent',
              summary: 'A group of three owner-managed companies needs a financial controller to own the month-end close, the management accounts and a small finance team.',
              status: 'open',
              apply: { type: 'page', target: '@page:contact', anchor: 'candidates' }
            },
            body: [
              '## The role',
              'You would own the close across three companies that share a finance function: the ledgers, the intercompany balances, the management accounts and the monthly pack for the directors. You would lead a team of three and report to the finance director.',
              '## What we are looking for',
              'A qualified accountant who has run a close, not just contributed to one, and who is comfortable explaining the numbers to people who are not accountants. Experience of a group with more than one entity helps; so does having improved a process rather than only keeping it going.',
              '## The working pattern',
              'Hybrid, with two or three days a week in the Leeds office. The pay range and the benefits are shared in the first conversation.'
            ].join('\n\n')
          },
          {
            title: 'Platform engineer',
            slug: 'platform-engineer',
            terms: { categories: ['technology'] },
            publishedAt: '2026-12-02',
            draft: false,
            excerpt: 'Remote within the UK, contract. Build and look after the delivery platform for a team of product engineers.',
            featuredImage: sampleRef('home-desk'),
            values: {
              question: 'Why does a one-line change take an hour to ship?',
              day: [
                { time: '09:00', what: 'A laptop that arrived last week, and a login that works.' },
                { time: '10:00', what: 'Call with the product team. They tell you what annoys them.' },
                { time: '11:00', what: 'Make a one-line change and watch how long it takes.' },
                { time: '14:00', what: 'Write down every step you did not understand.' },
                { time: '16:30', what: 'Tell the team what you found. Nobody minds.' }
              ],
              location: 'Remote within the UK',
              arrangement: 'remote',
              contract: 'contract',
              summary: 'A product company needs a platform engineer on a contract to improve how its engineers build, test and release software.',
              status: 'open',
              apply: { type: 'email', target: EMAIL }
            },
            body: [
              '## The role',
              'The product team releases often, and the path from a change to a release has grown by accretion. You would simplify it: the build, the tests, the environments and the release process, working alongside the engineers who use it every day.',
              '## What we are looking for',
              'Someone who has looked after a delivery platform for a team of engineers and can explain the trade-offs they made. You will be comfortable owning the work without a large team around you and writing down what you did so others can carry it on.',
              '## The working pattern',
              'Remote, within the UK, on a contract of several months with the possibility of extension. Days and rate are shared in the first conversation. To apply, email a short summary of your recent work to the address given on this page.'
            ].join('\n\n')
          },
          {
            title: 'Maintenance planner',
            slug: 'maintenance-planner',
            terms: { categories: ['engineering'] },
            publishedAt: '2026-11-26',
            draft: false,
            excerpt: 'Bristol, on-site, permanent. Plan planned maintenance and shutdowns for a food manufacturing site.',
            featuredImage: sampleRef('bakery-line'),
            values: {
              question: 'When can we stop this line for two hours?',
              day: [
                { time: '07:15', what: 'Boots, blue coat, hair net. Someone meets you at the gatehouse.' },
                { time: '07:30', what: 'Walk the lines with the engineering manager before they start.' },
                { time: '10:00', what: 'The downtime meeting. Production wants none of it.' },
                { time: '13:00', what: 'The parts store, and what is actually on the shelves.' },
                { time: '15:30', what: 'Home. The early shift goes when it goes.' }
              ],
              location: 'Bristol',
              arrangement: 'on-site',
              contract: 'permanent',
              summary: 'A food manufacturer needs a maintenance planner to schedule planned maintenance, order parts and plan the annual shutdown.',
              status: 'open',
              apply: { type: 'page', target: '@page:contact', anchor: 'candidates' }
            },
            body: [
              '## The role',
              'You would plan the maintenance programme for a food manufacturing site: scheduling the planned work, making sure parts and people are there when needed and planning the annual shutdown with the engineering team and production.',
              '## What we are looking for',
              'Experience planning maintenance in a manufacturing or process environment, and a working knowledge of a maintenance management system. You will be comfortable negotiating downtime with production and keeping a clear record of what was done.',
              '## The working pattern',
              'On-site at the Bristol factory, on days with occasional shutdown work. The pay range is shared in the first conversation.'
            ].join('\n\n')
          },
          {
            title: 'Clinic operations coordinator',
            slug: 'clinic-operations-coordinator',
            terms: { categories: ['healthcare-administration'] },
            publishedAt: '2026-11-20',
            draft: false,
            excerpt: 'Manchester, on-site, permanent. Run the front of house, rotas and records for a multi-room private clinic.',
            featuredImage: sampleRef('clinic-opening'),
            values: {
              question: 'Who is on the desk at eight tomorrow?',
              day: [
                { time: '07:45', what: 'Blinds up, phones on, with the person who does it now.' },
                { time: '08:00', what: 'First appointments. Watch one go well and one go badly.' },
                { time: '11:00', what: 'The rota, with the practice manager and a pencil.' },
                { time: '14:00', what: 'The record system, and what must never be left open.' },
                { time: '16:30', what: 'Close the book. Tomorrow is already in it.' }
              ],
              location: 'Manchester',
              arrangement: 'on-site',
              contract: 'permanent',
              summary: 'A private clinic is looking for an operations coordinator to run reception, rotas and records and to support the practice manager.',
              status: 'open'
            },
            body: [
              '## The role',
              'You would run the front of house of a multi-room clinic: the reception team, the appointment book, the rotas and the records, and support the practice manager with the day-to-day running of the building.',
              '## What we are looking for',
              'Experience in a clinic, surgery or similar setting, comfort with a patient record system and the kind of calm that keeps a busy front desk friendly. Leading a small team is part of the job.',
              '## The working pattern',
              'On-site in Manchester, five days a week on a rota. The clinic has not yet set up an online application, so tell us you are interested through the contact page and a consultant will take your details.'
            ].join('\n\n')
          },
          {
            title: 'Payroll manager',
            slug: 'payroll-manager',
            terms: { categories: ['finance-and-operations'] },
            publishedAt: '2026-10-21',
            draft: false,
            excerpt: 'Birmingham, hybrid, contract. Cover a payroll manager’s leave for a services company. This role is now closed.',
            values: {
              location: 'Birmingham',
              arrangement: 'hybrid',
              contract: 'contract',
              summary: 'A services company needed interim cover for its payroll manager. The role has been filled.',
              status: 'closed',
              apply: { type: 'page', target: '@page:contact', anchor: 'candidates' }
            },
            body: [
              '## The role',
              'This was a contract role covering a payroll manager’s leave for a services company in Birmingham: running the monthly payroll, answering queries from staff and keeping the records in order.',
              '## Why it is still here',
              'We keep closed roles on their own pages so that a link from an old advert or an email still lands somewhere that says what happened. It takes no more applications. If you do payroll and want to hear when something like it opens, send your details and a consultant will write.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        arrangement: 'block',
        siteName: '{siteName}',
        surface: 'inverse',
        ctaStyle: 'secondary',
        links: [
          { label: 'For employers', link: pageLink('employers') },
          { label: 'For candidates', link: pageLink('candidates') },
          { label: 'Specialisms', link: collectionLink('specialisms') },
          { label: 'Opportunities', link: collectionLink('opportunities') },
          { label: 'About', link: pageLink('about') }
        ],
        // Both audiences read every page, so the header's one action is the contact page, which holds both forms.
        ctaLabel: 'Get in touch',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Specialist recruitment for finance and operations, technology, engineering and healthcare administration.',
        linksHeading: 'Employers',
        links2Heading: 'Candidates',
        links3Heading: 'The firm',
        links: [
          { label: 'For employers', link: pageLink('employers'), column: '1' },
          { label: 'Register a vacancy', link: EMPLOYERS_ROUTE, column: '1' },
          { label: 'Specialisms', link: collectionLink('specialisms'), column: '1' },
          { label: 'For candidates', link: pageLink('candidates'), column: '2' },
          { label: 'Opportunities', link: collectionLink('opportunities'), column: '2' },
          { label: 'Send your details', link: CANDIDATES_ROUTE, column: '2' },
          { label: 'About', link: pageLink('about'), column: '3' },
          { label: 'Contact', link: pageLink('contact'), column: '3' }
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
