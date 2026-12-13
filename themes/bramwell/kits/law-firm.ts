/**
 * The Law firm kit: Alder Practice, a small fictional firm acting for individuals, families and owner-run businesses.
 *
 * Route plan
 *   /                          Home                       static page (key `home`)
 *   /practice-areas/           Practice areas index       collection `practice-areas` (structured), archive layout
 *   /practice-areas/<slug>/    Practice area (4 entries)  collection `practice-areas`, entry layout
 *   /people/                   People index               collection `people` (structured), archive layout
 *   /people/<slug>/            Person (3 entries)         collection `people`, entry layout
 *   /our-approach/             Our approach               static page (key `our-approach`)
 *   /insights/                 Insights index             collection `insights` (editorial), archive layout
 *   /insights/<slug>/          Article (3 entries)        collection `insights`, entry layout
 *   /contact/                  Contact                    static page (key `contact`)
 *   /legal-notice/             Legal notice               static page (key `legal-notice`), footer only
 *   /privacy/                  Privacy                    static page (key `privacy`), footer only
 *
 * Linked from: the header (Practice areas, People, Our approach, Insights, and the action "Contact the firm" to
 * /contact/), the footer (the same, grouped, plus Legal notice and Privacy), Home (practice areas and people lists are connected to
 * their collections, so every entry's link goes to its own page and a new entry appears without editing Home).
 *
 * Honest content: no admissions, outcomes, win statistics, awards or superlatives; the contact form carries the chosen
 * practice area, says that sending it creates no lawyer-client relationship and asks the visitor not to send
 * confidential detail.
 */
import type { SiteKit, PackNode } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { entryTitle } from '../collections/entry';

// A collection's ID in the made project is its key. A connected list names it so (its query is carried as written).
const PRACTICE = 'practice-areas';
const PEOPLE = 'people';
const INSIGHTS = '@collection:insights';

const NO_LINK = { type: 'none', target: '' };

/** Connects one of a placement's lists to a collection: the entries it finds, each read into the item's fields. */
export function connect(b: ContentBuilder, id: string, prop: string, collectionId: string, fields: Record<string, string>): string {
  const node = b.nodes[id] as unknown as PackNode & { listSources?: Record<string, unknown> };
  node.listSources = { ...(node.listSources ?? {}), [prop]: { query: { collectionId, sort: [{ field: 'publishedAt', direction: 'desc' }] }, fields } };
  return id;
}

const CONTACT = [
  { icon: 'mail', label: 'Email', value: 'hello@alderpractice.example', link: { type: 'email', target: 'hello@alderpractice.example' } },
  { icon: 'phone', label: 'Phone', value: '+1 555 0182', link: { type: 'tel', target: '+15550182' } },
  { icon: 'map-pin', label: 'Office', value: '2 Alder Court, Millbrook', link: NO_LINK },
  { icon: 'clock', label: 'Hours', value: 'Monday to Friday, 9am to 5pm', link: NO_LINK }
];

/** The first message as the firm hopes to get it: what happened and by when, with the names left out. */
function namesLeftOut(b: ContentBuilder): string[] {
  const words = (id: string, text: string) => b.text(id, 'span', text, { name: 'Words' });
  /** A solid bar the height of the type. Its words are there to be heard, and are the colour of the bar. */
  const bar = (id: string, text: string) =>
    b.text(id, 'span', text, { name: 'Left out', styles: { background: tok('color.inverse'), color: tok('color.inverse'), customCss: 'display: inline-block; max-width: 100%; overflow: hidden; vertical-align: -0.12em; height: 0.92em; white-space: nowrap; line-height: 1' } });
  return [
    b.el('message', 'section', { name: 'A first message', styles: { base: { background: tok('color.surface'), color: tok('color.text'), paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.xl') } } }, [
      b.el('message-column', 'div', { name: 'A first message', styles: { base: { layout: 'stack', gap: tok('space.sm'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.text('message-label', 'p', 'An example of a first message, with the name and address left out', { name: 'What this is', styles: { base: { textStyle: tok('text.body'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '4' } } }),
        b.el('message-words', 'p', { name: 'An example', styles: { base: { textStyle: tok('text.h2'), customCss: 'font-size: clamp(1.5rem, 3vw, 2.5rem); line-height: 1.2; text-wrap: pretty' }, desktop: { columnSpan: '8' } } }, [
          words('message-1', 'My landlord'),
          bar('message-name', '(name withheld)'),
          words('message-2', 'wants me out of'),
          bar('message-address', '(address withheld)'),
          words('message-3', 'by the end of March. I have lived there nine years.')
        ])
      ])
    ])
  ];
}

/** The other way to reach the firm: its address as large as a sign, over its own front door. */
function theDoor(b: ContentBuilder): string[] {
  return [
    b.el('door', 'section', { name: 'The office', styles: { base: { background: tok('color.field'), color: tok('color.on-field') } } }, [
      b.el('door-words', 'div', { name: 'Where we are', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
        b.el('door-column', 'div', { name: 'Where we are', styles: { base: { layout: 'stack', gap: tok('space.md'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
          b.text('door-title', 'h2', 'Or knock at 2\u00a0Alder\u00a0Court, Millbrook', { name: 'Address', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '7' } } }),
          b.text('door-text', 'p', 'Monday to Friday, nine to five. Please arrange a time first, so the right person is in.', { name: 'When', styles: { base: { textStyle: tok('text.lead'), maxWidth: '28em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
        ])
      ]),
      b.image('door-picture', sampleImage('firm-doorway'), { name: 'The front door', styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '62% 50%' }, tablet: { aspectRatio: '16/9' }, desktop: { aspectRatio: '2/1' } } })
    ])
  ];
}

const PAGE_EDGE = 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
/**
 * An opening on one photograph whose empty start side carries the words. The ink belongs to the picture, not to the look.
 * Narrower than a desktop the words stand over it, on the page's own ground, and the picture keeps its subject's end.
 */
export function wordsOnPicture(b: ContentBuilder, id: string, o: { name: string; picture: string; ink: string; /** The picture's own ground behind the words: what they stand on when it is taken away. */ paint: string; shape: string; crop: string; frame: string; measure: string; size: string; heading: string; lead: string; action?: string; page?: string; side?: 'end'; /** The picture's shape and crop between a phone and a desktop. */ tablet?: { shape: string; crop: string }; ground: Record<string, unknown>; button?: Record<string, unknown> }): string {
  const stacked = { ...o.ground, paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), customCss: `grid-column: 1; grid-row: ${o.side === 'end' ? 2 : 1}; align-self: stretch; justify-self: stretch; width: auto; display: grid; gap: 1.25rem; justify-items: start` };
  const above = (aspectRatio: string, objectPosition = o.crop) => ({ aspectRatio, objectPosition, customCss: `display: block; grid-column: 1; grid-row: ${o.side === 'end' ? 1 : 2}` });
  return b.el(id, 'section', { name: o.name, styles: { base: { background: o.paint, customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' }, tablet: { background: 'transparent' }, phone: { background: 'transparent' } } }, [
    b.image(`${id}-picture`, sampleImage(o.picture), { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: o.shape, objectFit: 'cover', objectPosition: o.frame, customCss: 'display: block; grid-column: 1; grid-row: 1; max-height: 76rem' }, tablet: above(o.tablet?.shape ?? '2/1', o.tablet?.crop), phone: above('1/1') } }),
    b.el(`${id}-words`, 'div', { name: 'Introduction', styles: { base: { color: o.ink, customCss: `grid-column: 1; grid-row: 1; ${o.side === 'end' ? `align-self: end; justify-self: end; padding-block: clamp(2rem, 4.5vw, 5.5rem); padding-inline-end: ${PAGE_EDGE}` : `align-self: start; padding-block: clamp(2rem, 4.5vw, 5.5rem); padding-inline-start: ${PAGE_EDGE}`}; display: grid; gap: 1.5rem; justify-items: start; width: ${o.measure}` }, tablet: stacked, phone: stacked } }, [
      b.text(`${id}-title`, 'h1', o.heading, { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: `font-size: ${o.size}; line-height: 0.98; letter-spacing: -0.035em; text-wrap: balance` }, tablet: { textStyle: tok('text.display') }, phone: { textStyle: tok('text.display') } } }),
      b.text(`${id}-lead`, 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '25em', customCss: 'text-wrap: pretty' } }),
      ...(o.action && o.page ? [b.link(`${id}-action`, pageLink(o.page) as never, o.action, o.button ? 'light' : 'primary', { name: 'Action', ...(o.button ? { styles: o.button } : {}) })] : [])
    ])
  ]);
}

/** A picture over the form on phones and tablets, where the form's own drawing has no room. A wide screen keeps the drawing. */
export function pictureOverForm(b: ContentBuilder, id: string, name: string, picture: string): string {
  const shown = (aspectRatio: string, objectPosition: string) => ({ width: 'fill', aspectRatio, objectFit: 'cover', objectPosition, customCss: 'display: block' });
  return b.image(id, sampleImage(picture), { name, styles: { base: { customCss: 'display: none' }, tablet: shown('2/1', '50% 12%'), phone: shown('3/2', '50% 50%') } });
}

/** The three solicitors, each where their work is done, and each a way to their own page. */
function theThree(b: ContentBuilder): string {
  const person = (id: string, entryId: string, picture: string, name: string, work: string) =>
    b.el(id, 'div', { name, link: entry(entryId) as never, interactionGroup: true, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none' }, phone: { customCss: 'display: grid; grid-template-columns: 38vw minmax(0, 1fr); gap: 1rem; align-items: center' } } }, [
      b.image(`${id}-picture`, sampleImage(picture), { name: 'Portrait', styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '50% 20%' }, phone: { aspectRatio: '1/1' } } }),
      b.el(`${id}-words`, 'div', { name: 'Who it is', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text(`${id}-name`, 'h3', name, { name: 'Name', styles: entryTitle({ textStyle: tok('text.h2') }) }),
        b.text(`${id}-work`, 'p', work, { name: 'Work', styles: { textStyle: tok('text.body'), customCss: 'text-wrap: balance' } })
      ])
    ]);
  return b.el('three', 'section', { name: 'The three solicitors', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.2xl') } } }, [
    b.el('three-column', 'div', { name: 'The three solicitors', styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.text('three-title', 'h2', 'Ring Helen, Oluwaseun or Ingrid', { name: 'Heading', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
      b.el('three-people', 'div', { name: 'People', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--so-grid-gutter)' }, phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem' } } }, [
        person('helen', 'en_helen', 'helen-doorstep', 'Helen Marsh', 'Property, tenancy and business agreements'),
        person('oluwaseun', 'en_seun', 'bello-canteen', 'Oluwaseun Bello', 'Employment, and disputes at work'),
        person('ingrid', 'en_ingrid', 'solberg-kitchen', 'Ingrid Solberg', 'Wills, powers of attorney and estates')
      ])
    ])
  ]);
}

/** A link straight to one entry: a row that names a service opens that service. */
const entry = (entryId: string) => ({ type: 'entry', target: entryId });
/** An entry with an ID of its own, so that a row on Home can name it. The kit type leaves `entryId` out. */
type KitEntry = NonNullable<SiteKit['collections']>[number]['entries'][number];
export const known = (entryId: string, fields: KitEntry): KitEntry => ({ ...fields, entryId }) as KitEntry;

export const LAW_FIRM_KIT: SiteKit = siteKit(
  {
    id: 'law-firm',
    name: 'Law firm',
    description:
      'For small law firms and solicitors: leads with a note to ring a solicitor by name, the three solicitors and the areas of law, with practice areas and lawyer profiles as collections, how an engagement works, practical articles and an enquiry form that asks for the practice area.',
    siteTypes: ['business'],
    variation: 'paper',
    tags: ['law firm', 'lawyer', 'solicitor', 'attorney', 'legal services', 'practice areas', 'wills and estates', 'property law', 'employment law'],
    sampleSiteName: 'Alder Practice',
    siteDescription: '{siteName} is a small law firm acting for individuals, families and owner-run businesses on property, employment, estates and business agreements.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: legal advice on property, employment, estates and business agreements, from three solicitors you can name.' }, (b) => {
        const hero = wordsOnPicture(b, 'note', {
          name: 'A note on the fridge', picture: 'fridge-note', side: 'end', ink: '#2A1E1A', paint: '#DCC7A5', shape: '9/5', frame: '0% 40%', crop: '2% 45%', measure: '46vw', size: 'clamp(3.5rem, 6.6vw, 5.5rem)',
          heading: 'Know your lawyer by name',
          lead: 'Three solicitors for homes, work, families and business. The one you speak to first is the one who handles your matter.',
          action: 'Contact the firm', page: 'contact', ground: { color: tok('color.text') }
        });
        const people = theThree(b);
        // The people are the opening, so the work comes next: each practice area, opening its own page.
        const areas = connect(
          b,
          b.place(
            'features.grid',
            { eyebrow: '', heading: 'What we act on', lead: 'Four practice areas. If yours is not among them we will tell you, and who to ask instead.' },
            { variant: { layout: 'two-columns', tone: 'muted' } }
          ),
          'items',
          'practice-areas',
          { title: 'title', description: 'excerpt', link: 'entryLink' }
        );
        const steps = b.place(
          'content.steps',
          {
            eyebrow: '',
            heading: 'From first call to closing the matter',
            lead: 'Four steps from the first conversation, the same for every practice area, so you always know what comes next.',
            steps: [
              { title: 'First conversation', description: 'A short call or meeting to hear what has happened, what you want and any dates that matter. We tell you if we are not the right firm.', outcome: 'Whether we are the right firm, and your decision on going further' },
              { title: 'Your client care letter', description: 'Before work starts we agree who handles your matter, so nothing about the arrangement is a surprise.', outcome: 'What we will do and how it is charged, in writing' },
              { title: 'The work', description: 'We deal with the documents, the other side and any deadlines.', outcome: 'Each step explained before we take it' },
              { title: 'Closing the matter', description: 'We confirm what has been done, return your papers and tell you what, if anything, remains with you.', outcome: 'Your papers back, and a note of what remains' }
            ],
            actionLabel: 'More on our approach',
            actionStyle: 'secondary',
            actionLink: pageLink('our-approach')
          },
          { variant: { tone: 'muted', layout: 'stacked' } }
        );
        const article = b.place('blog.posts', { eyebrow: '', heading: 'Before you instruct anyone', lead: 'Answers to things people ask us before they instruct a firm.', collection: INSIGHTS, count: 1, showReadMore: true, readMoreLabel: 'Read the article' }, { variant: { layout: 'image-right', tone: 'default' } });
        // The contact-and-location close is the closing band: where the office is and when it is open, the intake
        // guidance and the one action. Email, phone and hours are in the footer directly below.
        const contact = b.place(
          'cta.banner',
          {
            eyebrow: '',
            heading: 'Write to us, call or visit',
            lead: 'We are at 2 Alder Court, Millbrook, Monday to Friday. The contact form lets you choose the practice area your matter falls under; please keep confidential detail for the conversation that follows.',
            primaryLabel: 'Contact the firm',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            note: ''
          },
          { variant: { tone: 'brand' } }
        );
        return [hero, people, areas, article, steps, contact];
      }),
      kitPage({ key: 'our-approach', title: 'Our approach', route: '/our-approach/', description: 'How {siteName} works with clients: the first conversation, agreeing scope and costs in writing, and keeping you informed.' }, (b) => [
        // The letter every client has had at least once, and what they wrote on it.
        wordsOnPicture(b, 'letter', {
          name: 'A letter nobody could read', picture: 'letter-meaning', ink: '#211A16', paint: '#E9E2D8', shape: '9/5', frame: '100% 40%', crop: '82% 50%', measure: '48vw', size: 'clamp(3rem, 5.6vw, 5rem)',
          heading: 'Advice you can follow without a glossary',
          lead: 'How we work with clients, what we ask of you, and what you can expect from us at each stage.',
          ground: { color: tok('color.text') }
        }),
        // The promise of the page, shown: phrases people meet in legal papers, and what the firm would write instead.
        b.place(
          'hero.split',
          {
            eyebrow: '',
            heading: 'What the papers say, and what we tell you',
            headingLevel: 'h2',
            lead: 'Three phrases that turn up in ordinary letters and contracts. General explanations, not advice on yours.',
            primaryLabel: '',
            secondaryLabel: '',
            factsHeading: 'Legal phrases in ordinary words',
            beforeLabel: 'The phrase',
            afterLabel: 'In ordinary words',
            facts: [
              { label: 'In a letter', value: '“Without prejudice”', after: 'We can talk about settling without it being held against either of us later' },
              { label: 'In a contract', value: '“Time is of the essence”', after: 'Miss this date and the other side may be able to walk away' },
              { label: 'In a lease or a loan', value: '“Jointly and severally liable”', after: 'Each of you can be asked for all of it, not only a share' }
            ]
          },
          { variant: { tone: 'default', panel: 'compare', layout: 'foot', size: 'compact' } }
        ),
        b.place('content.text', {
          eyebrow: 'Principles',
          heading: 'Say it once, then do what we said',
          body: [
            'Most people who contact a law firm are dealing with something they would rather not be dealing with: a contract to sign, a dispute, a loss. They do not need to be impressed. They need to understand where they stand and what their choices are.',
            'So we write in ordinary words, we explain the reason for each step, and we agree the shape of the work before it starts. If a matter is better handled by another firm, an adviser from another profession or by you alone, we say so.',
            'We keep the number of people on a matter small, so that the person you first spoke to is the person who knows your papers.'
          ]
        }),
        b.place(
          'content.steps',
          {
            eyebrow: 'The stages',
            heading: 'What happens, in order',
            lead: 'Five stages, the same for every practice area.',
            steps: [
              { title: 'You get in touch', description: 'Use the contact form, call or write. Tell us the practice area and, in a few lines, what the matter is about. Please leave out confidential detail.', outcome: 'A first conversation arranged' },
              { title: 'First conversation', description: 'We hear the whole story, ask what you want to happen and note any dates that matter.', outcome: 'Whether we are the right firm, and your decision on going further' },
              { title: 'Your client care letter', description: 'We confirm what we will do, who will do it, how the work is charged and what could change that.', outcome: 'What we will do and how it is charged, in writing' },
              { title: 'The work', description: 'We act on your instructions, keep you informed in writing at the points that matter and ask before taking any step that commits you.', outcome: 'Each step explained before we take it' },
              { title: 'Closing the matter', description: 'We confirm the work is complete, return your documents and say what remains for you to do or keep an eye on.', outcome: 'Your papers back, and a note of what remains' }
            ]
          },
          { variant: { tone: 'inverse' } }
        ),
        b.place(
          'content.media',
          {
            eyebrow: 'What we ask of you',
            heading: 'A little preparation makes the first call count',
            body: ['You do not need to arrive with the answer. These help us help you from the first conversation.'],
            points: [
              { text: 'Every document you have, including emails and anything you have signed' },
              { text: 'A one-page timeline of what happened and when' },
              { text: 'Any dates that cannot move, such as a completion, a notice or a deadline' },
              { text: 'What you would count as a good result, even if you are not sure it is possible' }
            ],
            image: sampleImage('working-hands'),
            actionLabel: 'Contact the firm',
            actionLink: pageLink('contact')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'Before you get in touch',
            lead: 'Short answers to what people ask before they contact a firm.',
            items: [
              { question: 'What happens after I send the contact form?', answer: ['Someone from the firm reads it and replies by email, usually to arrange a short call. Sending the form does not make us your lawyers and does not start any work.'] },
              { question: 'Should I put the details of my matter in the form?', answer: ['Please keep it to a few lines: the practice area and what the matter is about in general terms. Do not send documents, names of other people involved or anything confidential. We ask for that in the first conversation.'] },
              { question: 'Will you tell me what it will cost?', answer: ['Before work starts we explain how the work is charged and, where we can, give an estimate in writing. We do not quote a figure before we understand the matter.'] },
              { question: 'Can you act for me wherever I live?', answer: ['That depends on the matter and where it is. We say so early, and if another firm is better placed we tell you.'] },
              { question: 'What if I am not sure which practice area my matter belongs to?', answer: ['Choose the closest one, or choose “Not sure” on the form. We will sort it out in the first conversation.'] }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', { eyebrow: '', heading: 'Tell us what you are dealing with', lead: 'A short message is enough to start. We reply by email.', primaryLabel: 'Contact the firm', primaryLink: pageLink('contact'), secondaryLabel: '', note: '' }, { variant: { tone: 'brand' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}: choose a practice area and tell us briefly what the matter is about.' }, (b) => [
        ...namesLeftOut(b),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'That is enough to\u00a0start',
          headingLevel: 'h1',
          lead: 'Leave out the other person’s name, and anything confidential. We have to check that we do not already act for them before we can hear the rest.',
          stepsHeading: 'After you write to us',
          steps: [
            { title: 'We reply by email', text: 'Someone from the firm reads your message, usually to arrange a short call.' },
            { title: 'First conversation', text: 'We hear what has happened, what you want and any dates that matter. We tell you if we are not the right firm.' },
            { title: 'Your client care letter', text: 'Before work starts: what we will do, who will do it and how it is charged.' }
          ],
          contacts: CONTACT.slice(0, 2),
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Your email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'Your phone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional. Say if there is a time of day we should avoid.' },
            {
              label: 'Practice area',
              name: 'practice-area',
              type: 'select',
              required: true,
              placeholder: 'Choose a practice area',
              options: [
                { label: 'Property purchases, leases and tenancy disputes', value: 'property-and-tenancy' },
                { label: 'Employment agreements and workplace disputes', value: 'employment' },
                { label: 'Wills, powers of attorney and estate administration', value: 'wills-and-estates' },
                { label: 'Business formation, contracts and shareholder agreements', value: 'business-agreements' },
                { label: 'Not sure', value: 'not-sure' }
              ]
            },
            { label: 'Briefly, what is the matter about?', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'What happened, and any date that matters. No names but yours, please.' },
            { label: 'I understand that sending this form does not create a lawyer-client relationship', name: 'acknowledged', type: 'checkbox', required: true }
          ],
          provider: 'endpoint',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send to the firm',
          whatNext: 'We reply by email.',
          privacyNotice: ['The firm uses what you send only to reply to you. Nothing on this site is legal advice.']
        }, { overrides: { root: { desktop: { paddingBlock: tok('space.2xl') } } } }),
        ...theDoor(b)
      ]),
      kitPage({ key: 'legal-notice', title: 'Legal notice', route: '/legal-notice/', description: 'General information about this website: it is not legal advice and contact through it creates no lawyer-client relationship.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Legal notice', heading: 'About the information on this site', lead: 'What this website is, and what it is not.', showBreadcrumbs: true }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'General information, not legal advice',
          body: [
            'The pages of this website are general information about the firm and the areas it works in. They are not legal advice, and they should not be relied on as advice about your own situation. The law and the right course of action depend on the facts, and on where you are.',
            'Sending a message through this website, or reading it, does not create a lawyer-client relationship. That relationship begins only when the firm agrees to act for you and confirms the terms in writing.',
            'Please do not send confidential information, documents or the names of other people involved through the contact form. If you need to tell the firm something urgently, call during office hours.'
          ]
        })
      ]),
      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details you send through this site.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'Privacy notice', lead: 'What this website does with the details you send us.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Your enquiry',
          body: [
            'When you send an enquiry through this website, we receive the details you enter in the form. We use them to reply to you and to check whether we can act for you.',
            'Please keep confidential detail for the conversation that follows: the form is for a short description of the matter only.',
            'To ask what we hold about you, or to have it removed, email us at the address at the foot of every page.'
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'practice-areas',
        settings: {
          name: 'Practice areas',
          singularName: 'Practice area',
          kind: 'structured',
          route: '/practice-areas/',
          description: 'The practice areas of {siteName}: property and tenancy, employment, wills and estates, and business agreements.',
          fields: {
            ending: { type: 'string', label: 'How the sentence ends', description: 'On the practice areas page, the end of “I’m leaving …”: “the flat.”' },
            door: { type: 'image', label: 'The door', default: { assetId: null, alt: '' }, description: 'On the practice areas page, an upright picture of an open door with what is being left, or taken, beside it.' },
            sight: { type: 'string', label: 'What the picture shows', multiline: true, description: 'A sentence or two under the picture: an ordinary thing, and why it ends up on a solicitor’s desk.' },
            forWhom: { type: 'string', label: 'Who we act for' },
            typicalMatters: { type: 'string', label: 'Typical matters' },
            firstStep: { type: 'string', label: 'First step' }
          },
          cardFields: ['forWhom']
        },
        entryLayout: 'law-firm-practice-entry',
        archiveLayout: 'law-firm-practice-archive',
        inMenu: true,
        entries: [
          known('en_property', {
            title: 'Property purchases, leases and tenancy disputes',
            slug: 'property-and-tenancy',
            draft: false,
            publishedAt: '2026-06-04',
            excerpt: 'Help with buying or selling a home, taking or granting a lease, and disagreements between landlords and tenants.',
            featuredImage: sampleRef('side-gate'),
            values: {
              ending: 'the flat.',
              door: sampleRef('door-flat'),
              sight: 'There is one gate into the gardens. Both houses have always had a key. One of them is now for sale.',
              forWhom: 'Home owners, landlords, tenants and small businesses that rent premises',
              typicalMatters: 'Purchases and sales, residential and commercial leases, deposits, repairs, rent and service charge disagreements',
              firstStep: 'A short call to confirm what you hold or want to sign, and any dates that cannot move'
            },
            body: [
              'Property matters usually run to a calendar: a completion date, a lease start, a notice period. We start by finding out which dates are fixed and which can move, because that decides how the work is planned.',
              '## Buying and selling',
              'We read the contract and the documents behind it, raise questions with the other side, and explain in plain words what you are agreeing to before you sign. If something in the title or the terms needs a decision from you, we tell you early, not on the day.',
              '## Leases and tenancies',
              'For landlords and tenants alike, we review proposed leases, negotiate terms that are unclear or one-sided, and prepare the paperwork that follows. If you already hold a lease, we can explain what it requires of you, including repairs, rent reviews and what happens at the end of the term.',
              '## When there is a disagreement',
              'Many disagreements about deposits, repairs or service charges can be settled by a clear letter and a realistic proposal. We try that first, tell you honestly what the alternatives would involve, and take formal steps only when you have chosen to.',
              '## What we ask of you',
              'Bring every document you have, including emails and anything you have signed. A rough timeline on one page helps more than you would expect.'
            ].join('\n\n')
          }),
          known('en_employment', {
            title: 'Employment agreements and workplace disputes',
            slug: 'employment',
            draft: false,
            publishedAt: '2026-06-03',
            excerpt: 'Advice for employees and for owners of small businesses on contracts, changes to terms, and disagreements at work.',
            featuredImage: sampleRef('factory-bus-stop'),
            values: {
              ending: 'my job.',
              door: sampleRef('door-job'),
              sight: 'The new shift starts at six. The first bus gets in at ten past.',
              forWhom: 'Employees, and owners of small businesses who employ staff',
              typicalMatters: 'Employment contracts and handbooks, changes to terms, redundancy and settlement agreements, disciplinary and grievance processes',
              firstStep: 'A call to set out what has happened, what is in writing and what you would like to change'
            },
            body: [
              'Work disagreements are rarely just legal. They involve people who will still see each other on Monday. We keep that in view, and we start with the question that decides most of the advice: what do you want to happen next?',
              '## For employees',
              'We help you read a contract or offer before you sign it, understand a proposed change to your terms, and prepare for a disciplinary or grievance meeting. If you are offered a settlement agreement, we explain what you would be giving up and what you would receive, and whether there is room to ask for more.',
              '## For employers',
              'We help owners put clear contracts and policies in place, handle a difficult conversation fairly and record it properly, and follow a sensible process when a role changes or ends. Getting the steps right early is usually cheaper than correcting them later.',
              '## Agreements and settlements',
              'Where both sides want to part on agreed terms, we draft or review the agreement and make sure each term does what you think it does, including references, confidentiality and any payments.',
              '## Before you act',
              'If a deadline is running, tell us first. Some steps are time-limited, and we would rather you heard that on the first call than after it has passed.'
            ].join('\n\n')
          }),
          known('en_wills', {
            title: 'Wills, powers of attorney and estate administration',
            slug: 'wills-and-estates',
            draft: false,
            publishedAt: '2026-06-02',
            excerpt: 'Planning ahead with a will or a power of attorney, and practical help when you are dealing with the estate of someone who has died.',
            featuredImage: sampleRef('landing-piano'),
            values: {
              ending: 'the piano to Jo.',
              door: sampleRef('door-piano'),
              sight: 'The piano goes to Jo. Nobody has said who gets it down the stairs.',
              forWhom: 'Individuals and families planning ahead, and people dealing with the estate of someone who has died',
              typicalMatters: 'Wills, powers of attorney, trusts, applying for authority to deal with an estate, collecting and distributing what is left',
              firstStep: 'A conversation about who and what is involved, in your own words, without forms'
            },
            body: [
              'This work is personal, and it is rarely urgent until it suddenly is. We take it at your pace, and we write everything in language you can read back to your family.',
              '## Planning ahead',
              'A will says who receives what and who looks after it. We ask about your family, your property and any worries, such as a child with particular needs or a second marriage, then draft a will that deals with them. We explain each clause before you sign.',
              '## Powers of attorney',
              'A power of attorney lets someone you trust make decisions if you cannot. We explain the choices, help you decide whom to appoint and what limits to set, and make sure the document is completed correctly so that it can be used when needed.',
              '## When someone has died',
              'Dealing with an estate means finding out what there is, who is owed and who inherits, and then following the steps in the right order. We handle the paperwork and the correspondence, keep you informed, and tell you which decisions are yours to make.',
              '## Taking your time',
              'There is usually less hurry than it feels like. We will tell you which dates matter and leave the rest for when you are ready.'
            ].join('\n\n')
          }),
          known('en_business', {
            title: 'Business formation, contracts and shareholder agreements',
            slug: 'business-agreements',
            draft: false,
            publishedAt: '2026-06-01',
            excerpt: 'Setting up a business, agreeing terms between owners, and the contracts a small business signs with its customers and suppliers.',
            featuredImage: sampleRef('shared-van'),
            values: {
              ending: 'the business.',
              door: sampleRef('door-business'),
              sight: 'The van belongs to both of you. One of you is leaving.',
              forWhom: 'Founders, partners and owners of small and medium-sized businesses',
              typicalMatters: 'Choosing a structure, founder and shareholder agreements, customer and supplier terms, buying into, selling or leaving a business',
              firstStep: 'A call on what the business does, who owns it and what is about to change'
            },
            body: [
              'Small businesses tend to run on handshakes until a handshake is no longer enough. Our work is to put the important agreements on paper, early, while everyone still agrees what they meant.',
              '## Setting up',
              'We explain the usual ways to set up a business, what each means for your liability, tax filing and control, and help you choose. We then prepare the documents that bring it into being and the records you will need to keep.',
              '## Agreements between owners',
              'Owners should agree in writing how decisions are made, what happens if one wants to leave, and how the business is valued if someone sells. We help you talk through those questions before they are urgent, then record the answers.',
              '## Contracts with customers and suppliers',
              'We prepare and review the terms you rely on every day, so that payment, delivery, responsibility and ending the arrangement are clear to both sides. We read what you are being asked to sign as carefully as what you are sending.',
              '## Changing ownership',
              'Buying into, selling or leaving a business involves many documents and a fixed order of events. We map the steps, deal with the other side and keep you informed throughout.'
            ].join('\n\n')
          })
        ]
      },
      {
        key: 'people',
        settings: {
          name: 'People',
          singularName: 'Person',
          kind: 'structured',
          route: '/people/',
          description: 'The people of {siteName}.',
          fields: {
            role: { type: 'string', label: 'Role' },
            focus: { type: 'string', label: 'Works on' },
            meets: { type: 'string', label: 'Where people meet them', description: 'The start of a sentence their name finishes: “At the front door with”.' },
            says: { type: 'string', label: 'What they say first', multiline: true }
          },
          cardFields: ['role']
        },
        entryLayout: 'law-firm-person-entry',
        archiveLayout: 'law-firm-people-archive',
        inMenu: true,
        entries: [
          known('en_helen', {
            title: 'Helen Marsh',
            slug: 'helen-marsh',
            draft: false,
            publishedAt: '2026-06-12',
            excerpt: 'Helen leads the firm’s property work and advises owners on the agreements between them.',
            featuredImage: sampleRef('helen-survey'),
            values: { role: 'Founding partner', focus: 'Property and tenancy; business agreements', meets: 'Under the floorboards with', says: 'I’d rather find it now than after you’ve signed.' },
            body: [
              'Helen founded {siteName} to give advice that people can follow without a glossary. She leads the firm’s property work, and advises the owners of small businesses on the agreements they make with each other and with their customers.',
              'She prefers a short call to a long letter, and a plain summary to a page of caveats. Clients usually hear from her first, and again at each point where a decision is theirs to make.'
            ].join('\n\n')
          }),
          known('en_seun', {
            title: 'Oluwaseun Bello',
            slug: 'oluwaseun-bello',
            draft: false,
            publishedAt: '2026-06-11',
            excerpt: 'Oluwaseun advises employees and employers on contracts, changes to terms and disagreements at work.',
            featuredImage: sampleRef('bello-listening'),
            values: { role: 'Partner', focus: 'Employment and workplace disputes; business agreements', meets: 'On your tea break with', says: 'Don’t sign it this afternoon. Ring me first.' },
            body: [
              'Oluwaseun works with employees who have been handed a contract, a change or a settlement offer and want to understand it before responding, and with owners of small businesses who want their employment arrangements in good order.',
              'He is known inside the firm for asking one question early: what would a good outcome look like for you? The advice that follows is built around the answer, including when the honest advice is that the best route is a conversation rather than a claim.'
            ].join('\n\n')
          }),
          known('en_ingrid', {
            title: 'Ingrid Solberg',
            slug: 'ingrid-solberg',
            draft: false,
            publishedAt: '2026-06-10',
            excerpt: 'Ingrid helps people plan ahead with wills and powers of attorney, and guides families through the administration of an estate.',
            featuredImage: sampleRef('solberg-papers'),
            values: { role: 'Associate', focus: 'Wills, powers of attorney and estates', meets: 'Through the biscuit tin with', says: 'Nobody’s papers are in order. Bring them as they are.' },
            body: [
              'Ingrid works with individuals and families on the decisions people tend to put off: who should receive what, who should speak for you if you cannot, and what your family will need to know.',
              'She also helps people who are dealing with an estate for the first time. She explains the steps in order, handles the correspondence and makes it clear which decisions belong to the family and which are procedure.'
            ].join('\n\n')
          })
        ]
      },
      {
        key: 'insights',
        settings: {
          name: 'Insights',
          singularName: 'Article',
          kind: 'editorial',
          route: '/insights/',
          description: 'Explanations from {siteName} of things people ask before they instruct a firm. General information, not legal advice.',
          taxonomies: {
            categories: {
              label: 'Categories',
              terms: { preparing: { label: 'Preparing' }, property: { label: 'Property' }, estates: { label: 'Wills and estates' } }
            }
          },
          fields: {
            passage: { type: 'string', label: 'One paragraph', multiline: true, description: 'The paragraph worth having if they read no further. Set large on the insights page.' },
            object: { type: 'image', label: 'What it looks like', default: { assetId: null, alt: '' }, description: 'On the insights page, the paragraph’s picture: an ordinary thing that shows what it means.' },
            sayLead: { type: 'string', label: 'Before the words', description: 'The line that introduces them: “You can begin with this.”' },
            sayThis: { type: 'string', label: 'Something to say', multiline: true, description: 'What a reader could say to a solicitor, just as it is. Set large at the top of the article.' },
            takeThis: { type: 'string', label: 'Something to say when they ring', multiline: true, description: 'At the end of the article.' }
          },
          // Topics are labels on each row and page, not pages of their own: nothing on the site links to a topic's list.
          termArchives: false
        },
        entryLayout: 'law-firm-insight-entry',
        archiveLayout: 'law-firm-insight-archive',
        inMenu: true,
        entries: [
          {
            title: 'What to gather before your first call with a lawyer',
            slug: 'before-your-first-call',
            terms: { categories: ['preparing'] },
            publishedAt: '2026-11-18',
            draft: false,
            authors: [{ credit: 'Helen Marsh' }],
            excerpt: 'Start with the agreement and the most recent email. If something has to happen by a particular date, have that to hand too.',
            featuredImage: sampleRef('bring-papers'),
            values: {
              object: sampleRef('march-ringed'),
              passage: 'If you are not sure when something happened, say so. A rough date is useful. A precise one you have had to guess can be rather unhelpful.',
              sayLead: 'You can begin with this.',
              sayThis: '“I’ve got the agreement. I’ve got most of the emails. I’m a bit hazy about which came first.”',
              takeThis: '“The date I’m worried about is this one.”'
            },
            body: [
              'A first conversation goes further when both sides start from the same facts. You do not need to be organised or to know the law. These are the things that help most.',
              '## Gather the papers',
              'Collect everything connected to the matter, even if it seems minor:',
              '- anything you have signed, including contracts, leases and forms',
              '- emails and letters sent and received',
              '- notes of conversations, with dates if you have them',
              '- anything with a deadline on it',
              '## Write a one-page timeline',
              'List what happened and when, in the order it happened. Short lines are fine. If you are unsure of a date, say so rather than guessing, and mark anything that is your recollection rather than something written down.',
              '## Know which dates cannot move',
              'A completion, a notice period, a hearing or a deadline set by someone else can change the advice, so tell the firm about them first.',
              '## Decide what a good result would be',
              'You may not be sure it is possible, and the firm may tell you it is not. Saying what you want helps the advice fit your situation rather than a general one.',
              '## Ask about the arrangement',
              'It is reasonable to ask who will do the work, how it will be charged and what could change that. A good firm will answer before anything starts.'
            ].join('\n\n')
          },
          {
            title: 'Reading a commercial lease: five clauses worth a second look',
            slug: 'reading-a-commercial-lease',
            terms: { categories: ['property'] },
            publishedAt: '2026-10-07',
            draft: false,
            authors: [{ credit: 'Helen Marsh' }],
            excerpt: 'The rent is usually easy to find. The cost of looking after the building can take a little longer. Here are five places worth a second read.',
            values: {
              object: sampleRef('roof-lift-bins'),
              passage: 'The rent may be perfectly clear. Find out what else you are being asked to pay towards the building, and how that amount is worked out.',
              sayLead: 'You can put it this plainly.',
              sayThis: '“I know what the rent is. I don’t know what I’m paying towards the roof.”',
              takeThis: '“What could I be asked to pay for, besides the rent?”'
            },
            body: [
              'A lease can run for years and is hard to change once signed. Whatever its length, there are a few clauses that deserve a slow read. This is general information: the right answers depend on your lease and where you are.',
              '## The term and any break',
              'Check how long you are committed for and whether you can end the lease earlier, on what notice and at what cost. A break right with conditions you cannot meet is not much of a break right.',
              '## How the rent changes',
              'Look for rent reviews and how the new rent is worked out. Is there a ceiling or a floor? Who decides if you disagree?',
              '## Repairs and condition',
              'Find out what you must repair and what condition you must leave the premises in at the end. Photograph the premises when you move in.',
              '## Service charge and other costs',
              'Many leases add charges for shared services, insurance and upkeep. Ask for the figures behind them, and for the rules on how they may rise.',
              '## Passing the lease on',
              'If the business may grow, shrink or be sold, check whether you can assign the lease or sublet part of the premises, and what the landlord’s consent involves.',
              'None of these is unusual. The point is to know them before you sign, when they can still be discussed.'
            ].join('\n\n')
          },
          {
            title: 'Making a will: the decisions that take the time',
            slug: 'making-a-will',
            terms: { categories: ['estates'] },
            publishedAt: '2026-09-02',
            draft: false,
            authors: [{ credit: 'Ingrid Solberg' }],
            excerpt: 'Choosing somebody to carry out a will is a decision of its own. It is worth having the conversation before you put their name down.',
            values: {
              object: sampleRef('drawer-for-jo'),
              passage: 'Someone may be very happy to receive your piano and rather less keen to sort out your affairs. You can ask different people to do those two things.',
              sayLead: 'It is quite all right to say this.',
              sayThis: '“I know who I’d like to leave things to. I haven’t the faintest idea who’d be willing to sort it all out.”',
              takeThis: '“Who could do it, if my first choice couldn’t?”'
            },
            body: [
              'Most of the time in making a will goes on deciding, not on drafting. If you have thought about the questions below before you meet a firm, the meeting is shorter and the will fits you better.',
              '## Who looks after it',
              'The people you name to carry out your wishes need to be willing, organised and likely to be around. Consider a second choice for each role.',
              '## Who receives what',
              'Think about people, property and any particular gifts, and about what should happen if someone you name has died by the time the will is needed.',
              '## People who rely on you',
              'If a child, a partner or a relative depends on you, say so. Your wishes may need to be arranged differently so that they are looked after properly.',
              '## What you want to leave unsaid',
              'A will can be accompanied by a separate note of wishes that is not binding but helps the people you name. Ask about it if there are things you would like them to know.',
              '## Keeping it current',
              'A will is easy to forget about. Review it after a marriage, a separation, a birth, a death or a move, and say where it is kept.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        arrangement: 'centered',
        siteName: '{siteName}',
        ctaStyle: 'secondary',
        links: [
          { label: 'Practice areas', link: collectionLink('practice-areas') },
          { label: 'People', link: collectionLink('people') },
          { label: 'Our approach', link: pageLink('our-approach') },
          { label: 'Insights', link: collectionLink('insights') }
        ],
        ctaLabel: 'Contact the firm',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Solicitors for property, work, estates and business.',
        linksHeading: 'The firm',
        links2Heading: 'Our work',
        links: [
          { label: 'Our approach', link: pageLink('our-approach'), column: '1' },
          { label: 'People', link: collectionLink('people'), column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' },
          { label: 'Practice areas', link: collectionLink('practice-areas'), column: '2' },
          { label: 'Insights', link: collectionLink('insights'), column: '2' }
        ],
        contact: [
          { term: 'Email', label: 'hello@alderpractice.example', link: { type: 'email', target: 'hello@alderpractice.example' } },
          { term: 'Phone', label: '+1 555 0182', link: { type: 'tel', target: '+15550182' } },
          { term: 'Office', label: '2 Alder Court, Millbrook', link: NO_LINK },
          { term: 'Hours', label: 'Monday to Friday, 9am to 5pm', link: NO_LINK }
        ],
        noticeHeading: 'Legal notice',
        notice: ['Information on this website is general information, not legal advice. Sending a message through it does not make you a client of the firm.'],
        noticeLinkLabel: 'Read the legal notice',
        noticeLink: pageLink('legal-notice'),
        copyright: '© {year} {siteName}.',
        legal: [{ label: 'Legal notice', link: pageLink('legal-notice') }, { label: 'Privacy', link: pageLink('privacy') }]
      })
    ]
  }
);
