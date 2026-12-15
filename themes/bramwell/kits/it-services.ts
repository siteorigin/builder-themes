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
 *   /changing-providers/   page `changing-providers`    a handover plan and sample scope
 *   /projects/             collection `projects` (index)   three example projects
 *   /projects/<slug>/      collection `projects` (3 entries)
 *   /about/                page `about`          the firm and its three profiles (#rahul, #sofia, #marcus)
 *   /contact/              page `contact`        the quote form
 *   /privacy/              page `privacy`        a short notice for what the form collects (footer only)
 *
 * Linked from: the header menu (Services, Industries, Support, Projects, About) and its one action button (Discuss
 * your business needs: the quote form). Support opens onto Changing providers. Home links to the three profiles.
 * Each sector links to a project, each project back to the services. The footer includes the full set of pages.
 *
 * The header's action area is the quote and nothing else. An existing-client support link is deliberately not part of
 * the kit: a site that has a real support portal adds it as a header link or in the footer, and the header works
 * the same without it. Nothing here claims a vendor partnership, a security certification or an uptime or response
 * figure; response expectations are stated qualitatively and the firm's actual terms are said to be agreed in writing.
 *
 * Spelling is US-neutral.
 */
import { privacyNotice, privacyPage } from './privacy';
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { entry, known } from './entries';
import { pictureOverForm, wordsOnPicture } from './openings';

const PROJECTS = '@collection:projects';

const COLUMN = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };

const ACTION = { background: tok('color.accent'), color: tok('color.inverse'), borderColor: tok('color.accent') };

/** The services and the example projects, each a way in, two rows of three. */
function whatWeLookAfter(b: ContentBuilder): string {
  const way = (id: string, title: string, link: unknown) =>
    b.link(id, link as never, title, 'text', { name: title, icon: 'arrow-right', styles: { textStyle: tok('text.h3'), customCss: 'justify-self: start' } });
  return b.el('ways', 'section', { name: 'What we look after', styles: { base: { background: tok('color.surface'), color: tok('color.text'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('ways-column', 'div', { name: 'What we look after', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', customCss: 'display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); row-gap: 1.25rem' }, tablet: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 1rem' }, phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr); row-gap: 0.5rem' } } }, [
      way('way-managed', 'Managed support', entry('en_managed')),
      way('way-networks', 'Networks', entry('en_networks')),
      way('way-cloud', 'Cloud migration', entry('en_cloud')),
      way('way-backup', 'Backup and recovery', entry('en_backup')),
      way('way-planning', 'Technology planning', entry('en_planning')),
      way('way-projects', 'Example projects', collectionLink('projects'))
    ])
  ]);
}

/** A queue drawn as four bands across the page: last in, the one that stops people working rises to the top. */
function theQueue(b: ContentBuilder): string[] {
  const URGENT = 'The warehouse cannot print labels';
  const ROUTINE = ['A second screen', 'A new starter’s email', 'A software quote'];
  /** The bands run from the window's edge; their words start where the page's do. */
  const EDGE = 'padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
  const tint = (i: number) => (i % 2 ? tok('color.surface-alt') : tok('color.surface'));
  const request = (id: string, words: string, row: number, side: 'came' | 'taken', urgent: boolean, i: number) =>
    b.el(id, 'li', { name: words, styles: { base: { background: urgent ? tok('color.accent') : tint(i), color: urgent ? tok('color.inverse') : tok('color.text'), layout: 'stack', justify: 'center', paddingInline: tok('space.sm'), minWidth: '0', customCss: `grid-row: ${row}; grid-column: 1` }, desktop: side === 'came' ? { customCss: `grid-row: ${row}; grid-column: 1; ${EDGE}` } : { paddingInline: tok('space.lg') } } }, [
      b.text(`${id}-words`, 'p', words, { name: 'Request', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.body'), fontWeight: '600', customCss: 'line-height: 1.25' } } })
    ]);
  const rows = { base: { layout: 'stack', minWidth: '0', customCss: 'display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 0; list-style-type: none; padding: 0; margin: 0' } };
  // Each band on its way across: the four shapes lie in one cell, the urgent one over the rest, each a hair over its neighbours so no seam shows.
  const crossing = (id: string, shape: string, background: ReturnType<typeof tok>) =>
    b.el(id, 'div', { name: 'Band', styles: { base: { background, customCss: `grid-row: 1; grid-column: 1; margin-inline: -1px; clip-path: polygon(${shape})` } } }, []);
  const head = (id: string, words: string, side: 'came' | 'taken') =>
    b.text(id, 'h3', words, { name: 'Heading', styles: { base: { textStyle: tok('text.h3'), paddingInline: tok('space.sm'), customCss: `grid-column: ${side === 'came' ? 1 : 3}; text-wrap: balance` }, desktop: side === 'came' ? { customCss: `grid-column: 1; text-wrap: balance; ${EDGE}` } : { paddingInline: tok('space.lg') } } });
  const COLUMNS = 'display: grid; grid-template-columns: minmax(0, 43fr) minmax(0, 14fr) minmax(0, 43fr)';
  const answer = (id: string, title: string, words: string) =>
    b.el(id, 'article', { name: title, styles: { base: { layout: 'stack', gap: tok('space.xs') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
      b.text(`${id}-title`, 'h3', title, { name: 'Request', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '5' } } }),
      b.text(`${id}-text`, 'p', words, { name: 'What happens', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '7', customCss: 'padding-block-start: 0.35em; text-wrap: pretty' } } })
    ]);
  return [
    b.el('queue', 'section', { name: 'The queue', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), layout: 'stack', gap: tok('space.xl'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl') }, desktop: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('queue-words', 'div', { name: 'Introduction', styles: { base: { paddingInline: tok('container.gutter') } } }, [
        b.el('queue-column', 'div', { name: 'Introduction', styles: { base: { ...COLUMN, gap: tok('space.sm') } } }, [
          b.text('queue-title', 'h2', 'When work stops, the queue changes', { name: 'Heading', styles: { base: { textStyle: tok('text.h1'), maxWidth: '15em', customCss: 'text-wrap: balance' } } }),
          b.text('queue-lead', 'p', 'An example. Three requests are waiting when the warehouse calls, and nothing can leave the building without a label.', { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' } } })
        ])
      ]),
      b.el('queue-drawing', 'div', { name: 'The queue', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
        b.el('queue-heads', 'div', { name: 'Headings', styles: { base: { align: 'end', customCss: COLUMNS } } }, [head('queue-came', 'As they came in', 'came'), head('queue-taken', 'As we take them', 'taken')]),
        b.el('queue-bands', 'div', { name: 'Requests', styles: { base: { customCss: `${COLUMNS}; height: clamp(22rem, 46vw, 34rem)` } } }, [
          b.el('came', 'ol', { name: 'As they came in', styles: rows }, [...ROUTINE.map((words, i) => request(`came-${i + 1}`, words, i + 1, 'came', false, i)), request('came-4', URGENT, 4, 'came', true, 3)]),
          b.el('queue-crossing', 'div', { name: 'Bands', styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr)' } } }, [
            crossing('cross-1', '0 0, 100% 25%, 100% 51%, 0 26%', tint(0)),
            crossing('cross-2', '0 25%, 100% 50%, 100% 76%, 0 51%', tint(1)),
            crossing('cross-3', '0 50%, 100% 75%, 100% 100%, 0 75%', tint(2)),
            crossing('cross-4', '0 75%, 100% 0, 100% 25%, 0 100%', tok('color.accent'))
          ]),
          b.el('taken', 'ol', { name: 'As we take them', styles: rows }, [request('taken-1', URGENT, 1, 'taken', true, 0), ...ROUTINE.map((words, i) => request(`taken-${i + 2}`, words, i + 2, 'taken', false, i))])
        ])
      ])
    ]),
    b.el('answers', 'section', { name: 'What happens to each', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('answers-column', 'div', { name: 'What happens to each', styles: { base: { ...COLUMN, gap: tok('space.xl') } } }, [
        b.text('answers-title', 'h2', 'And nobody is forgotten', { name: 'Heading', styles: { textStyle: tok('text.h1') } }),
        answer('answer-labels', URGENT, 'Somebody starts on it, and the warehouse is told who. The person who answers already has your record open: the printer, the network it sits on and what we last changed. Nobody has to explain the building from the beginning.'),
        answer('answer-screen', ROUTINE[0], 'You see the cost first. Anything that spends money or changes how your systems work is agreed with you before it is done.'),
        answer('answer-email', ROUTINE[1], 'Set up from your record, with the access that job needs and no more, then written down for the day they leave.'),
        answer('answer-quote', ROUTINE[2], 'Answered in words, not product names. If something you already pay for does the same job, we say so.')
      ])
    ])
  ];
}

/** Three things a working day waits on, each as large as the page: two people writing one clause, a name on a waiting-room screen, a dispatch label. */
function whatCannotStop(b: ContentBuilder): string[] {
  const words = (id: string, title: string, text: string, projectId: string, project: string, more: Record<string, unknown> = {}) =>
    b.el(`${id}-words`, 'div', { name: title, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start', maxWidth: '40rem' }, ...more } }, [
      b.text(`${id}-title`, 'h2', title, { name: 'Kind of business', styles: { textStyle: tok('text.h2') } }),
      b.text(`${id}-text`, 'p', text, { name: 'What we do', styles: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } }),
      b.link(`${id}-project`, entry(projectId), project, 'text', { name: 'Example project', icon: 'arrow-right', styles: { customCss: 'color: inherit' } })
    ]);
  const band = (id: string, name: string, styles: Record<string, unknown>, children: string[]) =>
    b.el(id, 'section', { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), ...styles }, desktop: { paddingBlock: tok('space.3xl') } } }, [b.el(`${id}-column`, 'div', { name, styles: { base: { ...COLUMN, gap: tok('space.xl') } } }, children)]);
  // Somebody at work, over a band of the colour that marks the words they are typing.
  const person = (id: string, picture: string, who: string, background: ReturnType<typeof tok>, color: ReturnType<typeof tok>) =>
    b.el(id, 'div', { name: who, styles: { base: { layout: 'stack' } } }, [
      b.image(`${id}-picture`, sampleImage(picture), { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', objectPosition: '50% 40%', customCss: 'display: block' }, desktop: { aspectRatio: '3/2' } } }),
      b.text(`${id}-name`, 'p', who, { name: 'Who and where', styles: { base: { textStyle: tok('text.body'), fontWeight: '600', background, color, paddingBlock: tok('space.xs'), paddingInline: tok('space.sm'), customCss: 'flex-grow: 1' }, desktop: { textStyle: tok('text.h3'), paddingInline: tok('container.gutter') } } })
    ]);
  const theirs = (id: string, text: string, color: 'brand' | 'accent') =>
    b.text(id, 'span', text, { name: 'Their words', styles: { base: { customCss: `text-decoration-line: underline; text-decoration-color: var(--so-color-${color}); text-decoration-thickness: 0.12em; text-underline-offset: 0.2em` } } });
  const line = (id: string, text: string) => b.text(id, 'span', text, { name: 'Words' });
  return [
    b.el('stop', 'section', { name: 'Introduction', styles: { base: { background: tok('color.intro'), color: tok('color.on-intro'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('stop-column', 'div', { name: 'Introduction', styles: { base: { ...COLUMN, gap: tok('space.sm') } } }, [
        b.text('stop-title', 'h1', 'What can’t stop where you work?', { name: 'Heading', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
        b.text('stop-lead', 'p', 'One example from each of the three kinds of business we know well.', { name: 'Lead', styles: { textStyle: tok('text.lead') } })
      ])
    ]),
    b.el('pair', 'section', { name: 'Two people, one document', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))' } } }, [
      person('pair-asha', 'pair-asha', 'Asha, at the office', tok('color.brand'), tok('color.on-brand')),
      person('pair-tom', 'pair-tom', 'Tom, at his kitchen table', tok('color.accent'), tok('color.inverse'))
    ]),
    band('clause', 'Professional services', { background: tok('color.surface'), color: tok('color.text') }, [
      b.el('clause-paper', 'p', { name: 'The clause they are both writing', styles: { base: { textStyle: tok('text.display'), fontWeight: '400', customCss: 'line-height: 1.3; text-wrap: pretty' }, phone: { textStyle: tok('text.h1'), fontWeight: '400', customCss: 'line-height: 1.4' } } }, [
        theirs('clause-1', 'The tenant shall keep the garden in good order', 'brand'),
        line('clause-2', ' '),
        theirs('clause-3', 'and shall not cut down the pear tree without asking first.', 'accent')
      ]),
      words('clause-about', 'Professional services', 'Two people in one document at the same moment. We look after who can open what, keep both of them in it, and test the backup that would bring it back.', 'en_accountancy', 'Moving the accountancy online', { desktop: { maxWidth: '40rem', customCss: 'margin-inline-start: auto' } })
    ]),
    band('screen', 'Healthcare practices', { background: tok('color.inverse'), color: tok('color.on-inverse') }, [
      b.el('screen-call', 'p', { name: 'The waiting-room screen', styles: { base: { layout: 'stack', fontWeight: '600', customCss: 'font-size: clamp(3.5rem, 15.5vw, 14rem); line-height: 0.94; letter-spacing: -0.045em' } } }, [
        b.text('screen-name', 'span', 'Mrs Lund', { name: 'Who is called', styles: { customCss: 'display: block' } }),
        b.text('screen-room', 'span', 'Room 3', { name: 'Where to', styles: { color: tok('color.accent'), customCss: 'display: block' } })
      ]),
      words('screen-about', 'Healthcare practices', 'Before that can appear in the waiting room, the front desk, the patient’s record and room 3 all have to agree. We look after the network, the devices and the phones around the clinical system, which stays with its own supplier.', 'en_dental', 'A network for the new treatment rooms')
    ]),
    band('label', 'Manufacturing and distribution', { background: tok('color.background'), color: tok('color.text'), overflow: 'hidden' }, [
      words('label-about', 'Manufacturing and distribution', 'Until this prints, the lorry waits. We look after the printers, the scanners and the wireless between the racks, and make our changes around your shifts.', 'en_distribution', 'New devices for a distributor'),
      b.el('label-paper', 'div', { name: 'A dispatch label', styles: { base: { background: tok('color.surface'), color: tok('color.text'), layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.md'), paddingInline: tok('space.md'), customCss: 'border-radius: 0.75rem; box-shadow: 0 0 0 1px var(--so-color-border)' }, desktop: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') } } }, [
        b.el('label-head', 'div', { name: 'Where it is going', styles: { base: { customCss: 'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 1.5rem' } } }, [
          b.text('label-bay', 'p', 'Bay 4', { name: 'Bay', styles: { fontWeight: '700', customCss: 'font-size: clamp(3rem, 11vw, 9.5rem); line-height: 0.95; letter-spacing: -0.04em' } }),
          b.text('label-pallet', 'p', 'Pallet 2 of 3', { name: 'Pallet', styles: { textStyle: tok('text.h2') } })
        ]),
        b.el('label-bars', 'div', { name: 'Barcode', styles: { base: { customCss: 'height: clamp(7rem, 17vw, 15rem); background-image: repeating-linear-gradient(90deg, var(--so-color-text) 0 0.5rem, transparent 0.5rem 0.75rem, var(--so-color-text) 0.75rem 0.875rem, transparent 0.875rem 1.375rem, var(--so-color-text) 1.375rem 2.125rem, transparent 2.125rem 2.375rem), repeating-linear-gradient(90deg, var(--so-color-text) 0 0.125rem, transparent 0.125rem 1.75rem, var(--so-color-text) 1.75rem 2rem, transparent 2rem 3.5rem)' } } }, [])
      ])
    ])
  ];
}

/** One page of the record, about the least of the things in the building, in words for whoever opens the cupboard. */
function theGreyBox(b: ContentBuilder): string[] {
  const line = (id: string, text: string) => b.text(id, 'p', text, { name: 'What the record says', styles: { base: { textStyle: tok('text.h1'), fontWeight: '400', customCss: 'line-height: 1.2; text-wrap: balance' } } });
  return [
    b.el('box', 'section', { name: 'The grey box', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
      b.el('box-head', 'div', { name: 'Introduction', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('box-head-column', 'div', { name: 'Introduction', styles: { base: COLUMN } }, [
          b.text('box-title', 'h1', 'The grey box in the cupboard under the stairs', { name: 'Heading', styles: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.75rem, 7.4vw, 6.5rem); line-height: 0.98; text-wrap: balance' } })
        ])
      ]),
      b.image('box-picture', sampleImage('grey-box'), { name: 'The cupboard', styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', objectPosition: '62% 50%' }, tablet: { aspectRatio: '16/9' }, desktop: { aspectRatio: '2/1' } } })
    ]),
    b.el('entry', 'section', { name: 'What the record says', styles: { base: { background: tok('color.surface'), color: tok('color.text'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('entry-column', 'div', { name: 'What the record says', styles: { base: { ...COLUMN, gap: tok('space.lg') } } }, [
        line('entry-does', 'It runs the Wi‑Fi upstairs.'),
        line('entry-who', 'We fitted it when the upstairs rooms became offices.'),
        line('entry-unplug', 'Unplug it to use the vacuum cleaner and everyone up there goes offline.'),
        b.text('entry-note', 'p', 'An example of one entry in a client’s record.', { name: 'Whose record', styles: { textStyle: tok('text.lead') } })
      ])
    ]),
    b.el('known', 'section', { name: 'Why we write it down', styles: { base: { background: tok('color.accent'), color: tok('color.inverse'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('known-column', 'div', { name: 'Why we write it down', styles: { base: { ...COLUMN, gap: tok('space.md') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'end' } } }, [
        b.text('known-title', 'h2', 'Nobody has to guess', { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '7' } } }),
        b.text('known-text', 'p', 'Every machine, account, cable and backup you have is written down like that: what it is for, who looks after it and what we last changed. You hold a copy, and it stays yours if you ever leave us.', { name: 'Text', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ])
  ];
}

const EMAIL = 'hello@northpoint.example';
const PHONE = '+1 555 010 0100';

/** A form field's choices, each with the ID the form wants. */
const choices = (...labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));

const SWITCH = pageLink('changing-providers');
const personLink = (anchor: string) => ({ ...pageLink('about'), anchor });
const SERVICES_INDEX = collectionLink('services');
const CONTACT = pageLink('contact');
const NOTE = 'We reply by email.';

export const IT_SERVICES_KIT: SiteKit = siteKit(
  {
    id: 'it-services',
    name: 'IT services',
    description:
      'A small IT firm that shows how it handles support, plans a handover and records the work. Follow a project from an industry page to the services involved, meet the team or request a quote.',
    siteTypes: ['business'],
    variation: 'slate',
    tags: ['it services', 'managed it', 'msp', 'it support', 'tech support', 'cloud migration', 'backup and recovery', 'technology consulting'],
    sampleSiteName: 'Northpoint Technology',
    siteDescription: '{siteName} provides managed IT support, infrastructure and technology projects for small and mid-sized businesses.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName} provides managed IT support, network and cloud projects and technology planning for growing businesses.' }, (b) => [
        // The business without an IT team: whoever is nearest goes under the desk.
        wordsOnPicture(b, 'desk', {
          name: 'Under the desk', picture: 'under-desk', ink: '#F4F8FC', paint: '#0B1F37', shape: '9/5', frame: '100% 50%', crop: '86% 50%', measure: '47vw', size: 'clamp(2.75rem, 4.7vw, 5rem)',
          heading: 'Managed IT for businesses without an IT team',
          lead: 'We look after the devices, accounts, networks and backups you run on, so nobody in the office has to.',
          action: 'Discuss your needs', page: 'contact', ground: { background: tok('color.inverse'), color: tok('color.on-inverse') },
          // On the picture the button is the ochre of the socks and the cable, whatever the look.
          button: { base: { background: '#E7A33A', color: '#0B1F37', borderColor: '#E7A33A' }, tablet: ACTION, phone: ACTION }
        }),
        whatWeLookAfter(b),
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
            lead: 'See what we leave behind when a practice expands, a firm moves to the cloud or a distributor replaces its computers.',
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
              { portrait: sampleImage('w-rahul-mehta', 'Rahul Mehta'), name: 'Rahul Mehta', role: 'Technical director', specialism: 'Planning, cloud and infrastructure projects', bio: 'Rahul designs the larger changes and writes the plans.', link: personLink('rahul') },
              { portrait: sampleImage('w-sofia-lindqvist', 'Sofia Lindqvist'), name: 'Sofia Lindqvist', role: 'Service delivery lead', specialism: 'Managed support', bio: 'Sofia runs the support team and the regular reviews.', link: personLink('sofia') },
              { portrait: sampleImage('w-marcus-boateng', 'Marcus Boateng'), name: 'Marcus Boateng', role: 'Senior engineer', specialism: 'Networks, devices and backups', bio: 'Marcus builds networks, sets up devices and tests the backups.', link: personLink('marcus') }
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
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'industries', title: 'Industries', route: '/industries/', description: 'The sectors {siteName} supports: professional services, healthcare practices, and light manufacturing and distribution.' }, (b) => [
        ...whatCannotStop(b),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Not on the list?',
            heading: 'Describe your business and what is happening',
            lead: 'If your sector is not here, say so. If another firm knows it better, we will name one.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: 'How to change providers', secondaryLink: SWITCH
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'support', title: 'Support approach', route: '/support/', description: 'How {siteName} handles support: what to expect, how requests are handled and answers to six common questions.' }, (b) => [
        wordsOnPicture(b, 'printer', {
          name: 'A printer nobody may touch', picture: 'printer-note', ink: '#0B1F37', paint: '#DCE6EE', shape: '9/5', frame: '100% 80%', crop: '92% 60%', measure: '52vw', size: 'clamp(3.25rem, 6.4vw, 5.75rem)',
          heading: 'Tell us before it needs a note',
          lead: 'Support for everybody on your staff, by phone or email. The small things too: they are usually how the big ones start.',
          ground: { color: tok('color.text') }
        }),
        ...theQueue(b),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Questions about support',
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
            secondaryLabel: 'How to change providers', secondaryLink: SWITCH
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'changing-providers', title: 'Changing providers', route: '/changing-providers/', description: 'How {siteName} would take over support, agree the changeover with your current team and keep staff informed.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Changing IT providers',
          heading: 'Who do I call on Monday?',
          lead: 'At 8:45 someone will have that question. We agree the answer with your current team and put it in everyone’s hands before the switch.',
          factsHeading: 'One example of a handover',
          facts: [
            { label: 'Friday afternoon', value: 'An open request about a printer, still with the old team' },
            { label: 'Before the switch', value: 'Both teams agree who will see it through' },
            { label: 'Monday morning', value: 'One name and number for the person waiting to print' },
            { label: 'After the call', value: 'A check that the labels are coming out at the right desk' }
          ]
        }, { variant: { size: 'compact', panel: 'ledger', tone: 'inverse' } }),
        b.place('content.guide', {
          indexLabel: 'The handover plan', backLabel: 'Back to the plan',
          note: 'A guide for the person organizing the move',
          sections: [
            { title: 'Choose a date around the business', body: [
              'Which week is payroll? When do orders have to leave the warehouse? We start with dates you want to avoid and work back from a quieter day.',
              'You choose one person who can agree the timing. We put that person, our lead and the outgoing team on the same call.'
            ] },
            { title: 'Agree who will finish each job', body: [
              'A change of provider can leave a small job unfinished. We make one list of the requests still open, with the name of the person taking each one and when the next update is due.',
              'Your team can check it with us before the change. A request stays on that list until somebody has told the person waiting what happens next.'
            ] },
            { title: 'Tell staff where to go', body: [
              'Together we prepare a short note with the changeover date, the new contact details and what to do about work already in progress. The night shift gets it too.',
              { type: 'p', spans: [{ text: 'See ' }, { text: 'how we handle the support queue', link: pageLink('support') }, { text: ' when several things need attention at once.' }] }
            ] },
            { title: 'Walk through an ordinary day', body: [
              'We ask the people who do the work to show us what a normal morning looks like. Can reception book an appointment? Does a dispatch label come out at the right bay?',
              'At the first review we go back to the list, look at what people had to ask about and amend the notes the next person will need.'
            ] }
          ]
        }),
        b.place('pricing.scope', {
          eyebrow: 'Agreeing the work', heading: 'What goes in the quote?',
          lead: 'A changeover and a month of support are different pieces of work. The proposal sets them out separately.',
          feeLabel: 'Handover', fee: 'Quoted as a project',
          basis: 'The number of locations, the work already in progress and the time you want us on site all affect the quote.',
          includedHeading: 'For the changeover',
          included: [
            { text: 'A plan agreed with both teams' },
            { text: 'A named owner for each open request' },
            { text: 'A staff announcement and a review of the first few days' }
          ],
          extrasHeading: 'Agreed separately',
          extras: [
            { text: 'Ongoing support and hours of cover' },
            { text: 'Equipment orders or other projects you decide to bring forward' }
          ],
          note: 'We confirm the work and the dates with you in writing before we start.',
          actionLabel: 'What ongoing support covers', actionLink: entry('en_managed')
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'New business', heading: 'When does your current arrangement end?',
          lead: 'An approximate month and the number of people we would look after are enough for a first conversation. Please keep account details and documents out of the form.',
          primaryLabel: 'Discuss a handover', primaryLink: CONTACT,
          secondaryLabel: 'Meet our support lead', secondaryLink: personLink('sofia'), note: NOTE
        }, { variant: { tone: 'close' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: a small team that looks after business technology, and the three people you will deal with.' }, (b) => [
        ...theGreyBox(b),
        b.place('team.profile', {
          eyebrow: '01 / What will we need next?',
          name: 'Rahul Mehta', role: 'Technical director',
          portrait: sampleImage('p-rahul-mehta'), crop: 'square',
          bio: 'Rahul writes the plans for larger changes. If a business is taking on a second floor, he wants to know who will sit there, what they need to do and the first day they need to do it.',
          details: [
            { label: 'Service', value: 'Technology planning', link: entry('en_planning') },
            { label: 'Project', value: 'Moving an accountancy firm to the cloud', link: entry('en_accountancy') }
          ]
        }, { name: 'Rahul Mehta', anchor: 'rahul', variant: { size: 'compact' } }),
        b.place('team.profile', {
          eyebrow: '02 / Who has my request?',
          name: 'Sofia Lindqvist', role: 'Service delivery lead',
          portrait: sampleImage('p-sofia-lindqvist'), crop: 'square',
          bio: 'Sofia runs support. At the regular review she brings the record of what people asked for, which problems came back and what we can change to prevent a repeat.',
          details: [
            { label: 'Service', value: 'Managed IT support', link: entry('en_managed') },
            { label: 'Guide', value: 'Changing providers', link: SWITCH }
          ]
        }, { name: 'Sofia Lindqvist', anchor: 'sofia', variant: { size: 'compact', tone: 'muted' } }),
        b.place('team.profile', {
          eyebrow: '03 / What does this cable do?',
          name: 'Marcus Boateng', role: 'Senior engineer',
          portrait: sampleImage('p-marcus-boateng'), crop: 'square',
          bio: 'Marcus is usually the person on site. When he fits something, he labels it and writes down what it serves. Ask him about the grey box under the stairs.',
          details: [
            { label: 'Service', value: 'Networks and infrastructure', link: entry('en_networks') },
            { label: 'Project', value: 'A new network for a dental practice', link: entry('en_dental') }
          ]
        }, { name: 'Marcus Boateng', anchor: 'marcus', variant: { size: 'compact' } }),
        b.place(
          'cta.banner',
          {
            note: NOTE,
            eyebrow: 'Contact',
            heading: 'Tell us what is happening',
            lead: 'Describe the business and what you are dealing with.',
            primaryLabel: 'Discuss your business needs',
            primaryLink: CONTACT,
            secondaryLabel: 'How to change providers', secondaryLink: SWITCH
          },
          { variant: { tone: 'close' } }
        )
      ]),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} for a quote or a conversation about your business’s IT.' }, (b) => [
        pictureOverForm(b, 'improvised', 'The internet, for now', 'router-fan'),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Discuss your business needs',
          headingLevel: 'h1',
          lead: 'A few lines are enough to start a quote. If you already work with us and need help, use your usual support number.',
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
          privacyNotice: privacyNotice('We use your details to reply and prepare a proposal. Please leave out passwords and confidential information.'),
          whatNext: 'We reply by email.',
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true },
            { label: 'Work email', name: 'email', type: 'email', required: true },
            { label: 'Company', name: 'company', type: 'text', required: true },
            { label: 'Service of interest', name: 'service', type: 'select', required: true, placeholder: 'Choose a service', options: choices('Managed IT support', 'Network and infrastructure', 'Cloud and workplace migration', 'Backup and recovery planning', 'Technology planning', 'Changing providers', 'Not sure yet') },
            { label: 'What is happening?', name: 'message', type: 'textarea', required: true, hint: 'How many people need support? Is there a date to plan around? Leave out passwords, system details and client records.' }
          ]
        }, { variant: { layout: 'cable' } })
      ]),

      privacyPage(EMAIL, 'How we handle a request for a proposal and what to leave out of the form.', [
        { title: 'Your quote request', body: ['We ask for your name, work email, company, the service you are interested in and a description of what is happening. We use this information to reply and prepare a proposal.'] },
        { title: 'System details', body: ['A short description of the issue is enough. Keep passwords, network details and client records out of your message.'] }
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
            moment: { type: 'image', label: 'What it looks like', default: { assetId: null, alt: '' }, description: 'A wide picture of the everyday event, beside its words.' },
            first: { type: 'string', label: 'First requirement', default: '' },
            firstA: { type: 'string', label: 'Input A for the first requirement', default: '' },
            firstANote: { type: 'string', label: 'Input A detail', default: '' },
            firstB: { type: 'string', label: 'Input B for the first requirement', default: '' },
            firstBNote: { type: 'string', label: 'Input B detail', default: '' },
            second: { type: 'string', label: 'Second requirement', default: '' },
            secondA: { type: 'string', label: 'Input C for the second requirement', default: '' },
            secondANote: { type: 'string', label: 'Input C detail', default: '' },
            secondB: { type: 'string', label: 'Highlighted input for the second requirement', default: '' },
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
              moment: sampleRef('monday-desk'),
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
              moment: sampleRef('call-ladder'),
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
              moment: sampleRef('two-pens'),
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
              moment: sampleRef('lost-property'),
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
              moment: sampleRef('laptop-leg'),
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
            services: { type: 'reference', label: 'Services involved', collection: 'services', multiple: true, default: [] },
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
          known('en_dental', {
            title: 'A new network for a growing dental practice',
            slug: 'new-network-for-a-dental-practice',
            terms: { categories: ['healthcare-practices'] },
            publishedAt: '2026-11-18',
            draft: false,
            featuredImage: sampleRef('network-cabinet'),
            excerpt: 'A practice doubling its treatment rooms needed a network that reached every room and kept patient systems apart from guest Wi-Fi.',
            values: {
              services: ['en_networks'],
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
          }),
          known('en_accountancy', {
            title: 'Moving a small accountancy’s email and files to the cloud',
            slug: 'moving-an-accountancy-to-the-cloud',
            terms: { categories: ['professional-services'] },
            publishedAt: '2026-10-28',
            draft: false,
            featuredImage: sampleRef('rack-technician'),
            excerpt: 'An accountancy with files on an office server and email on old hosting moved both, in stages, while the office kept working.',
            values: {
              services: ['en_cloud', 'en_planning'],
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
          }),
          known('en_distribution', {
            title: 'New devices and tested backups for a distribution business',
            slug: 'devices-and-backups-for-a-distribution-business',
            terms: { categories: ['light-manufacturing-and-distribution'] },
            publishedAt: '2026-10-09',
            draft: false,
            featuredImage: sampleRef('device-bench'),
            excerpt: 'A distributor with mixed-age PCs, shared logins on the warehouse floor and a backup nobody had checked replaced all three.',
            values: {
              services: ['en_managed', 'en_backup'],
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
          })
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
          { label: 'Changing providers', link: SWITCH, sub: true },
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
          { label: 'Changing providers', link: SWITCH, column: '2' },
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
