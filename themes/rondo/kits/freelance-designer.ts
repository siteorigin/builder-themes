/**
 * The Alex Rowan kit: the site of a fictional independent designer (identity, editorial and product design for small
 * publishers, food and drink brands and community projects). Everything here, people, clients and projects, is
 * demonstration material.
 *
 * Route plan
 *   /               Home (static page): positioning and one finished piece, three selected projects, three
 *                   services, the bench and its owner, availability (plain editable text), contact invitation
 *   /work/          Selected work: the `projects` collection's archive (titles at display size)
 *   /work/<slug>/   Project detail: the collection's entry layout `freelance-designer-case`
 *   /services/      Services (static page: three services, what each delivers and what moves its fee, questions)
 *   /about/         About (static page: full biography, profile facts, working style)
 *   /contact/       Contact (static page: the designer's stationery, then the enquiry as a job ticket)
 *
 *   /print/         Print bench: compare two tea tins, make a blank book and prepare a print enquiry
 *   /journal/       Notes behind the work, with a page for each
 *   /search/, /privacy/ Search and enquiry privacy in the footer
 *
 * Navigation: Home, Services, About, Print bench, Selected work, Journal.
 * Header action: "Discuss a project", to /contact/.
 *
 * Services are a static page rather than a collection: three services do not need entries of their own, and the page
 * can give each its suitable clients and deliverables side by side.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { tins } from '../work';
import { journal } from './journal';
import { footerLinks, notice, utilityPages } from './practical';

/** A secondary section (process, team, what you receive): its head a step down, so the work stays the page's lead. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.subhead') } } };

const PROJECTS = '@collection:projects';
const EMAIL = { type: 'email', target: 'hello@example.com' } as const;
const NO_LINK = { type: 'none', target: '' } as const;

/** One paragraph of rich text. */
const para = (text: string) => [{ type: 'p', spans: [{ text }] }];


export const FREELANCE_DESIGNER_KIT: SiteKit = siteKit(
  {
    id: 'freelance-designer',
    name: 'Alex Rowan',
    description:
      'A designer’s portfolio with a book-cover opening, three detailed projects, a print bench with interactive proofs, services, an introduction, a journal and a short job ticket.',
    variation: 'proof',
    siteTypes: ['portfolio', 'personal', 'business'],
    tags: ['freelance', 'graphic designer', 'designer portfolio', 'portfolio', 'identity', 'editorial design', 'packaging', 'case studies', 'print design', 'journal'],
    sampleSiteName: 'Alex Rowan',
    siteDescription: '{siteName} is an independent designer working on identity, editorial and product design for independent publishers, food and drink brands and community projects.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: identity, editorial and product design for independent publishers, food and drink brands and community projects.' }, (b) => [
        // One print fills the first screen, its edge folded over to the statement: the hand is the designer's own.
        b.place('hero.fold', {
          eyebrow: '',
          heading: 'Books, brands and screens, by one designer.',
          lead: 'I draw, set type and prepare artwork for independent publishers, food businesses and community groups.',
          primaryLabel: 'Discuss a project',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See selected work',
          secondaryLink: collectionLink('projects'),
          image: sampleImage('ar-book')
        }, { overrides: { media: { base: { objectPosition: '50% 94%' } } } }),
        b.place('blog.posts', {
          eyebrow: 'Selected work',
          heading: 'Three projects, with the thinking left in',
          lead: 'A book series, a tea brand and a community garden app. Each one starts with the problem it was meant to solve.',
          collection: PROJECTS,
          count: 3,
          columns: '2',
          imageShape: '3/2',
          showExcerpt: true,
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'View project'
        }, { variant: { layout: 'prints' } }),
        b.place('features.grid', {
          eyebrow: 'What I do',
          heading: 'Printed, packed or tapped',
          lead: 'Pick the closest, or describe the project and I will tell you which fits.',
          items: [
            {
              icon: 'pen-tool',
              image: { assetId: null, alt: '' },
              title: 'Identity and packaging',
              description: 'Marks, type and colour, and the rules for using them, drawn up so your team can keep them going without me.',
              linkLabel: 'What is included',
              link: pageLink('services')
            },
            {
              icon: 'book-open',
              image: { assetId: null, alt: '' },
              title: 'Editorial and book design',
              description: 'Covers, interiors and series systems for books, journals and zines, prepared for the printer and for the screen.',
              linkLabel: 'What is included',
              link: pageLink('services')
            },
            {
              icon: 'smartphone',
              image: { assetId: null, alt: '' },
              title: 'Product and interface design',
              description: 'Flows, wireframes and screens for apps and sites, handed to your developer as a working design file with notes.',
              linkLabel: 'What is included',
              link: pageLink('services')
            }
          ]
        }, { variant: { layout: 'large' } }),
        b.place('content.media', {
          eyebrow: 'About',
          heading: 'It all gets made on this bench',
          body: [
            'I design things that get printed, packed or tapped. I started in-house at a regional publisher, spent a few years in a branding studio, and went independent to stay close to the work.',
            'These days I take on a handful of projects at a time and do the design myself, with an illustrator, developer or printer brought in when a project needs one.'
          ],
          points: [],
          image: sampleImage('ar-desk'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'Read the full biography',
          link: pageLink('about')
        }, { variant: { tone: 'default', layout: 'media-end' }, overrides: { container: { base: { 'var:pictureShare': 7 } } } }),
        // Availability is an ordinary sentence the owner rewrites when the diary changes, not a live indicator.
        b.place('content.text', {
          eyebrow: 'Availability',
          heading: 'My diary, and yours',
          body: [
            'Say when you need the work and roughly how big it is, and I will tell you when I can start. I reply to every enquiry within three working days.',
            'If I cannot meet your date, I will say so in that first reply and point you to someone who can.'
          ]
        }, { overrides: SECONDARY_HEAD }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Start a conversation',
            heading: 'Tell me what you are making',
            lead: 'A few lines is plenty. I read every one myself and write back within three working days.',
            primaryLabel: 'hello@example.com',
            primaryLink: EMAIL,
            secondaryLabel: 'Or use the short form',
            secondaryLink: pageLink('contact')
          }, { variant: { layout: 'letter' } })
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Identity, editorial and product design from {siteName}: what each service suits and what you receive.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Services',
          heading: 'Books, brands and screens',
          lead: 'Three trades that share one bench. Each has a fixed fee, quoted after we have talked.'
        }, { variant: { tone: 'default', layout: 'split' } }),
        b.place('features.alternating', {
          joinPrevious: true,
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            {
              eyebrow: 'Editorial and book design',
              title: 'A cover and an interior that belong together',
              text: 'For publishers, authors bringing out their own work, and journals that have to hold up as a series. You receive the cover, an interior template and print-ready files; the fee follows the page count, the number of titles and how much is illustrated.',
              image: sampleImage('ar-saltmarsh-spread'),
              side: 'end',
              linkLabel: 'See how I proof a book',
              link: pageLink('print')
            },
            {
              eyebrow: 'Identity and packaging',
              title: 'The same name on a tin, a stall and a site',
              text: 'For food and drink brands that need to look like one thing wherever they turn up. You receive the mark, colour and type, print artwork and a usage guide; the fee follows how many items are packed or printed.',
              image: sampleImage('ar-tern-cover'),
              side: 'end',
              linkLabel: 'Ask about identity',
              link: pageLink('contact')
            },
            {
              eyebrow: 'Product and interface design',
              title: 'An app drawn with the people who will use it',
              text: 'For community groups and early products. Your developer receives flows, wireframes, finished screens and notes; the fee follows the number of journeys and how much research comes first.',
              image: sampleImage('ar-commonground-cover'),
              side: 'end',
              linkLabel: 'Ask about an app',
              link: pageLink('contact')
            }
          ]
        }, { variant: { shape: 'plates' } }),
        b.place('faq.list', {
          eyebrow: 'Before you write',
          heading: 'Questions people ask first',
          lead: '',
          items: [
            { question: 'Do you take on work outside these three areas?', answer: para('Sometimes. If it is close, such as a poster series, a menu or a one-page website, tell me about it and I will say honestly whether I am the right person.') },
            { question: 'Who handles printing and development?', answer: para('Printers and developers are separate trades, and you pay them directly. I prepare files to their specifications, talk to them when needed and can suggest people I have worked with before.') },
            { question: 'How is a project priced?', answer: para('I quote a fixed fee after our first conversation, based on the scope we agreed. If the scope changes during the work, we agree the change before I carry on.') },
            { question: 'Can you work with my existing designer or developer?', answer: para('Yes. I am used to joining other people’s teams and sharing files and notes in whatever tools they already use.') },
            { question: 'What do you need from me to start?', answer: para('A short brief: what you are making, who it is for and any dates that matter. A rough budget helps too, because it tells me which options are realistic.') }
          ]
        }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Next step',
            heading: 'Not sure which one you need?',
            lead: 'Describe the project in a few lines and I will tell you which service fits, or whether I am the right designer at all.',
            primaryLabel: 'hello@example.com',
            primaryLink: EMAIL,
            secondaryLabel: 'Or use the short form',
            secondaryLink: pageLink('contact')
          }, { variant: { layout: 'letter' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: an independent designer working with independent publishers, food and drink brands and community projects.' }, (b) => [
        // The sentence the page follows from, all the way across, then Alex with a print, whole, off the page's end edge.
        b.el('about-opening', 'header', { name: 'Opening', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl'), customCss: 'overflow-x: clip' }, phone: { paddingBlock: tok('space.lg') } } }, [
          b.el('about-grid', 'div', { name: 'Opening (content)', styles: { base: { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', containerType: 'inline-size', gridTemplateAreas: '"title title title title title title title title title title title title" "words words words picture picture picture picture picture picture picture picture picture"' }, phone: { columns: 1, gridTemplateAreas: '"title" "picture" "words"', rowGap: tok('space.lg') } } }, [
            b.text('about-title', 'h1', 'I grew up above a newsagent.', { name: 'Title', styles: { base: { gridArea: 'title', textStyle: tok('text.display'), fontSize: 'min(calc(var(--so-text-display-size) * 1.3), 7.4cqi)', textWrap: 'balance' }, phone: { gridArea: 'title', fontSize: 'min(var(--so-text-display-size), 12cqi)' } } }),
            b.el('about-picture', 'div', { name: 'Portrait', styles: { base: { gridArea: 'picture', minWidth: '0', customCss: 'margin-inline-end: calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2))' }, phone: { gridArea: 'picture', customCss: 'margin-inline: calc(-1 * var(--so-container-gutter))' } } }, [
              b.image('about-portrait', sampleImage('ar-portrait'), { name: 'Portrait', styles: { base: { width: 'fill', aspectRatio: '1268 / 800', objectFit: 'cover' }, phone: { aspectRatio: '1 / 1' } } })
            ]),
            b.text('about-lead', 'p', 'I’m Alex. Those first years probably explain why I like things that are printed, folded and handed across a counter.', { name: 'Introduction', styles: { base: { gridArea: 'words', alignSelf: 'end', textStyle: tok('text.lead') }, phone: { gridArea: 'words' } } })
          ])
        ]),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Guidebooks, tide tables, then everything else',
          body: [
            'I trained in-house at a regional publisher, where I learned guidebooks, tide tables and proofreading, then in a branding studio, which taught me how to run a project from first call to final files, and how much of the job is listening.',
            'I design everything myself instead of passing it down a chain. When a project needs an illustrator, a developer or a printer, I bring in people I have worked with before and tell you who they are.',
            'Away from the screen I walk, read slowly and collect printers’ offcuts, which end up pinned above my desk. I am happy to work in English or Portuguese.'
          ],
          points: [],
          image: sampleImage('ar-saltmarsh-spread'),
          actionLabel: 'Visit the print bench', actionLink: pageLink('print')
        }, { variant: { layout: 'media-end' } }),
        b.place('content.steps', {
          eyebrow: 'Working together',
          heading: 'Sketch, argue, make, post',
          lead: '',
          steps: [
            { icon: 'message-square', title: 'We talk', description: 'You talk to the person doing the work. I write the brief back to you, so we agree what we are solving.' },
            { icon: 'pencil', title: 'I sketch', description: 'I send rough sketches early, while we can still try a different direction in a few minutes.' },
            { icon: 'layers', title: 'I make it', description: 'One route built properly, a review halfway through and a round of changes after it.' },
            { icon: 'package', title: 'You have the files', description: 'Final artwork and a short guide for whoever looks after it next.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { layout: 'split', tone: 'inverse' } }),
        // The colophon, as a book ends on one: the plain facts in a row.
        b.place('layout.section', {}, {
          slots: {
            content: [
              b.place('block.facts', {
                heading: 'Colophon',
                headingLevel: 'h2',
                items: [
                  { label: 'Practice', value: 'Alex Rowan, one person throughout', link: NO_LINK },
                  { label: 'Disciplines', value: 'Identity, editorial and product design', link: NO_LINK },
                  { label: 'Works with', value: 'Small publishers, food and drink brands, community projects', link: NO_LINK },
                  { label: 'Languages', value: 'English and Portuguese', link: NO_LINK },
                  { label: 'Working pattern', value: 'A few projects at a time', link: NO_LINK }
                ]
              }, { variant: { layout: 'grid' } })
            ]
          }
        }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Say hello',
            heading: 'Tell me what needs printing, packing or building.',
            lead: 'If I am not the right designer I will say so and, where I can, suggest someone who is.',
            primaryLabel: 'hello@example.com',
            primaryLink: EMAIL,
            secondaryLabel: 'Or use the short form',
            secondaryLink: pageLink('contact')
          }, { variant: { layout: 'letter' } })
      ]),

      // Not in the menu: the header's action is the way here.
      kitPage({ key: 'contact', title: 'Contact', inMenu: false, route: '/contact/', description: 'Discuss a project with {siteName}: email directly or send a short enquiry.' }, (b) => [
        // The designer's own stationery, then the enquiry written on it.
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Open a job.',
          lead: 'Every project here starts as a ticket in an envelope on my desk. Fill one in and it joins the pile.',
          image: sampleImage('ar-letter')
        }, { variant: { tone: 'brand', layout: 'side' }, overrides: { heading: { base: { textStyle: tok('text.display') } } } }),
        // The enquiry is the ticket a designer pins to a job's envelope. Not connected to any form service until the owner
        // connects one.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Job ticket',
          lead: '',
          fields: [
            { label: 'The job', name: 'project', type: 'textarea', required: true, placeholder: '', hint: 'What it is, who will hold it, and what you need from a designer.' },
            { label: 'Kind of work', name: 'kind', type: 'checkboxes', required: false, options: ['Identity', 'Book or magazine', 'Packaging', 'Screens'].map((label, i) => ({ id: `kind-${i + 1}`, label, value: label })) },
            { label: 'Wanted by (optional)', name: 'timeframe', type: 'text', required: false, placeholder: '' },
            { label: 'Ticket opened by', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Reply to (email)', name: 'email', type: 'email', required: true, placeholder: '' }
          ],
          endpoint: '',
          accessKey: '',
          directHeading: '',
          details: [],
          actionNote: 'I read every ticket myself, and reply within three working days.',
          privacyNotice: notice('I use this ticket to check my diary and write back.'),
          submitLabel: 'Send the ticket',
          successMessage: 'Thank you. Your ticket is on my desk, and I will reply within three working days.',
          errorMessage: 'I could not confirm that your ticket arrived. Please try again, or email me.'
        }, { variant: { layout: 'ticket' }, overrides: {
          heading: { base: { textStyle: tok('text.display') } },
          field: { base: { textStyle: tok('text.lead') } }
        } }),
        b.place(
          'cta.banner',
          {
            eyebrow: '',
            heading: 'Or just write',
            lead: 'An email does just as well. I work remotely, and meet in person by arrangement.',
            primaryLabel: 'hello@example.com',
            primaryLink: EMAIL,
            secondaryLabel: '',
            secondaryLink: NO_LINK
          }, { variant: { layout: 'letter' } })
      ]),
      kitPage({
        key: 'print', title: 'Print bench', route: '/print/',
        description: 'Before sending work to the printer, {siteName} checks the size, ink and finish. Two sample jobs and a checklist for a quote.'
      }, (b) => {
        const spread = b.place('block.feature', {
          headingLevel: 'h3', title: 'Open it flat', badge: '', icon: 'book-open',
          image: sampleImage('ar-saltmarsh-spread'),
          description: 'A generous inside margin keeps the last word of every line clear of the binding.',
          linkLabel: 'More from the bench', link: collectionLink('journal')
        });
        return [
          b.place('intro.page', {
            eyebrow: 'Print bench', heading: 'Before the ink goes on',
            lead: 'A screen lets me zoom in as far as I like. A reader gets one size. I make a paper copy at that size before I sign off a job.',
            image: sampleImage('ar-sheet')
          }, { variant: { layout: 'side', tone: 'default' } }),
          tins(b),
          b.place('portfolio.brief', {
            eyebrow: 'Saltmarsh Press', heading: 'Make a blank book.',
            lead: 'A stack of loose sheets won’t tell you how a book opens.',
            body: [
              'I ask the printer to bind a blank copy in the paper we have chosen. I wrap the first cover around it, draw the folds in pencil and mark the width of the spine.',
              'Then I paste in a chapter opening and the most crowded spread. The editor takes it home for a night. There is always a note in the margin by morning.'
            ],
            items: [
              { label: 'On the cover', value: 'One cropped letter' },
              { label: 'On the spine', value: 'An embossed title' },
              { label: 'Inside', value: 'Essays, field notes and a memoir' }
            ]
          }, { variant: { layout: 'step' }, slots: { credits: [spread] } }),
          b.place('content.media', {
            eyebrow: 'Getting a quote', heading: 'What the printer needs',
            body: ['Tell me what you already know. I can ask for prices on two papers or two quantities if that will help you choose.'],
            image: sampleImage('ar-tern-flatlay'), crop: 'landscape', pointStyle: 'number',
            points: [
              { text: 'The size of the finished piece, folded or closed' },
              { text: 'A rough page count, or the number of labels in the set' },
              { text: 'How many copies should go to each address' },
              { text: 'A date for the first copy and a date for the whole run' }
            ],
            actionLabel: '', linkLabel: 'See design services', link: pageLink('services')
          }, { variant: { layout: 'media-end', tone: 'inverse' } }),
          b.place('cta.banner', {
            eyebrow: 'Print enquiries', heading: 'Send the rough sizes.',
            lead: 'A note in millimetres is enough to start.',
            primaryLabel: EMAIL.target, primaryLink: EMAIL,
            secondaryLabel: 'Open a job ticket', secondaryLink: pageLink('contact')
          }, { variant: { layout: 'letter' }, overrides: { root: { base: { paddingBlock: '0' } } } })
        ];
      }),
      ...utilityPages(EMAIL.target,
        'I use the job description, deadline and your contact details to check I can take on the work and send you a quote. Titles and rough sizes are plenty. You can keep the manuscript until we agree a schedule.', true)
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Selected work',
          singularName: 'Project',
          route: '/work/',
          kind: 'structured',
          description: 'Selected projects by {siteName}: a book series, tea packaging and a community garden app, each told with the problem, the decisions and what was made.',
          taxonomies: {
            categories: {
              label: 'Disciplines',
              terms: { identity: { label: 'Identity' }, editorial: { label: 'Editorial' }, packaging: { label: 'Packaging' }, product: { label: 'Product design' } }
            }
          },
          fields: {
            variants: {
              type: 'list',
              label: 'Artwork variants',
              itemLabel: 'Variant',
              titleField: 'label',
              max: 6,
              default: [],
              fields: {
                label: { type: 'string', label: 'Name', default: '' },
                image: { type: 'image', label: 'Artwork', default: { assetId: null, alt: '' } }
              }
            },
            seriesOne: { type: 'image', label: 'Index: first artwork', default: { assetId: null, alt: '' }, description: 'Three tall artworks the index sets side by side, usually from the variants. Left empty, the index shows the cover.' },
            seriesTwo: { type: 'image', label: 'Index: second artwork', default: { assetId: null, alt: '' } },
            seriesThree: { type: 'image', label: 'Index: third artwork', default: { assetId: null, alt: '' } },
            changes: { type: 'string', label: 'What changes', default: '', multiline: true },
            stays: { type: 'string', label: 'What stays', default: '', multiline: true },
            client: { type: 'string', label: 'Client (fictional demo)', default: '' },
            role: { type: 'string', label: 'Role', default: '' },
            collaborators: { type: 'string', label: 'Collaborators', default: '' },
            scope: { type: 'string', label: 'Scope', default: '' },
            year: { type: 'string', label: 'Year', default: '' },
            detailOne: { type: 'image', label: 'Detail picture, first', default: { assetId: null, alt: '' } },
            detailOneCaption: { type: 'string', label: 'Detail picture, first: caption', default: '' },
            detailTwo: { type: 'image', label: 'Detail picture, second', default: { assetId: null, alt: '' } },
            detailTwoCaption: { type: 'string', label: 'Detail picture, second: caption', default: '' }
          },
          cardFields: ['role', 'year'],
          archiveSort: { field: 'publishedAt', direction: 'desc' },
          browse: { filters: ['terms.categories'] }
        },
        entryLayout: 'freelance-designer-case',
        archiveLayout: 'freelance-designer-work',
        inMenu: true,
        entries: [
          {
            title: 'Saltmarsh Press',
            slug: 'saltmarsh-press',
            terms: { categories: ['editorial'] },
            publishedAt: '2026-09-10',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'A cover and interior system for a series of short books about the coast, built so each new title slots in without a new brief.',
            featuredImage: sampleRef('ar-saltmarsh-cover'),
            values: {
              variants: [
                { label: 'Essays', image: sampleImage('ar-saltmarsh-essays') },
                { label: 'Field notes', image: sampleImage('ar-saltmarsh-notes') },
                { label: 'The memoir', image: sampleImage('ar-saltmarsh-memoir') }
              ],
              seriesOne: sampleImage('ar-saltmarsh-essays'),
              seriesTwo: sampleImage('ar-saltmarsh-notes'),
              seriesThree: sampleImage('ar-saltmarsh-memoir'),
              changes: 'Change one letter and the colour behind it.',
              stays: 'Keep the cobalt, the lime and the trim size.',
              client: 'Saltmarsh Press (fictional demo client)',
              role: 'Lead designer',
              collaborators: 'The press’s editor, who proofed every proof; a small offset printer',
              scope: 'Series identity, three covers, interior template, print files',
              year: '2026',
              detailOne: sampleImage('ar-saltmarsh-spread'),
              detailOneCaption: 'An open spread, with the generous margins the series is built on.',
              detailTwo: sampleImage('ar-saltmarsh-detail'),
              detailTwoCaption: 'The embossed spine, set to read the same way on every title.'
            },
            body: [
              '## The problem',
              'Saltmarsh Press publishes short books about the coast: essays, field notes and one memoir. Its first covers had been made one at a time, by whoever was free, so a shelf of four looked like four different publishers. The press wanted a series system that new titles could slot into without a fresh brief each time, and one that still looked considered at thumbnail size on a phone.',
              '## Decisions',
              'Type does the work. Each cover is one letterform from the series typeface in black, cropped so large that only its curves and counters are left, running off the edge so the trim size becomes part of the picture. Colour carries the series: each title gets its own ground (marsh green, bone, rust), and the same small blocks of cobalt and lime mark every book as Saltmarsh’s, so the three look right together on a table rather than only on their own.',
              'Inside, I kept the margins generous and the running heads small, because most of these books are read slowly, outdoors, with one hand. I also fixed a rule that the spine reads in the same direction on every title, so they stack on a shelf. Small decisions like that are the series.',
              '## What was made',
              'Three paperback covers, an interior template with styles for essays, notes and captions, an embossing and spine specification for the printer, and a one-page guide that tells the press how to add the next book without me. All files were prepared for the printer, who proofed them with me.'
            ].join('\n\n')
          },
          {
            title: 'Tern & Co.',
            slug: 'tern-and-co',
            terms: { categories: ['identity', 'packaging'] },
            publishedAt: '2026-05-06',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'A bird mark, tins, pouches and inserts for a tea blender that sells at markets and through a few shops, designed to reproduce cheaply in short runs.',
            featuredImage: sampleRef('ar-tern-cover'),
            values: {
              variants: [
                { label: 'Blue tin', image: sampleImage('ar-tern-blue') },
                { label: 'Cream tin', image: sampleImage('ar-tern-cream') },
                { label: 'Red tin', image: sampleImage('ar-tern-red') }
              ],
              seriesOne: sampleImage('ar-tern-blue'),
              seriesTwo: sampleImage('ar-tern-cream'),
              seriesThree: sampleImage('ar-tern-red'),
              changes: 'Change an ink and a word.',
              stays: 'Keep the bird, the name and the slant.',
              client: 'Tern & Co. (fictional demo client)',
              role: 'Brand and packaging designer',
              collaborators: 'A tin supplier for the lids; a small print shop for the cards and wrap',
              scope: 'Identity, bird mark, tin and pouch packaging, inserts',
              year: '2025',
              detailOne: sampleImage('ar-tern-detail'),
              detailOneCaption: 'The bird mark, debossed into a tin lid.',
              detailTwo: sampleImage('ar-tern-flatlay'),
              detailTwoCaption: 'Card inserts and tissue wrap for the first blends.'
            },
            body: [
              '## The problem',
              'Tern & Co. blends and sells tea a few kilos at a time, mostly at markets and to a handful of independent shops. The packaging had been bought off the shelf and labelled by hand. They needed something that could be reproduced cheaply in short runs, that felt like one brand across tins, pouches and inserts, and that left room for new blends without a redesign.',
              '## Decisions',
              'The mark is a stylised tern drawn from a few straight cuts, so it can be debossed, stamped or printed in one colour with no loss. Each blend gets its own colours, with the mark and the name set in the same place every time, so a new flavour means changing an ink and a word.',
              'I kept each item to a few flat colours because short runs get expensive quickly, and I tested the mark at stamp size before anything else. The card inserts carry short, plain instructions for brewing rather than copy about the leaf.',
              '## What was made',
              'The bird mark and wordmark, deboss artwork for the tin lids, pouch labels, card inserts and tissue wrap for the first blends, a one-sheet colour and type guide, and print-ready files prepared to each supplier’s specification.'
            ].join('\n\n')
          },
          {
            title: 'Common Ground',
            slug: 'common-ground',
            terms: { categories: ['product'] },
            publishedAt: '2026-01-22',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'Flows, wireframes and screens for an app that helps volunteers share watering rotas and plots, drawn so one volunteer developer could build it.',
            featuredImage: sampleRef('ar-commonground-cover'),
            values: {
              variants: [
                { label: 'Mill Lane', image: sampleImage('ar-commonground-mill') },
                { label: 'Station Yard', image: sampleImage('ar-commonground-station') },
                { label: 'Chapel Field', image: sampleImage('ar-commonground-chapel') }
              ],
              seriesOne: sampleImage('ar-commonground-mill'),
              seriesTwo: sampleImage('ar-commonground-station'),
              seriesThree: sampleImage('ar-commonground-chapel'),
              changes: 'Change the garden’s name and colour.',
              stays: 'Keep the rota first and everything else one tap away.',
              client: 'Common Ground (fictional demo client)',
              role: 'Product designer',
              collaborators: 'A volunteer developer; two garden coordinators and a handful of members, interviewed at the gardens',
              scope: 'Research, user flows, wireframes, interface design, handoff notes',
              year: '2025',
              detailOne: sampleImage('ar-commonground-detail'),
              detailOneCaption: 'Wireframing the map screen on grid paper.',
              detailTwo: sampleImage('ar-commonground-flow'),
              detailTwoCaption: 'The whole app as a user flow, laid out on cards and string.'
            },
            body: [
              '## The problem',
              'Common Ground connects several community gardens. Rotas lived in group chats and on a laminated sheet in a shed, so plots changed hands by word of mouth and watering gaps went unnoticed until something wilted. The volunteers wanted an app, built by one developer in spare hours, so the design had to be easy to build as well as easy to use.',
              '## Decisions',
              'I started at the gardens, talking to the coordinators and a few members, and drew the whole thing as flows on cards and string before opening any design software. That showed that most people only did two things: check whose turn it was to water, and ask about a plot. So the app opens on the week’s rota and everything else sits one tap away.',
              'Type is large and contrast is strong, because people use it outdoors in bright light with dirty hands. I kept the component set to a handful of pieces so the developer could finish it in one go.',
              '## What was made',
              'User-flow diagrams, wireframes, the interface design for the core screens and a component library, plus notes written for the developer explaining the reasoning behind each screen.'
            ].join('\n\n')
          }
        ]
      },
      journal('Notes by {siteName} from the print bench, the bookshop and the gardens.', [
        {
          title: 'A shelf full of spines',
          author: 'Alex Rowan', date: '2026-11-12', subject: 'Books', picture: 'ar-saltmarsh-detail',
          excerpt: 'A narrow book gets very little wall space in a shop. I borrow an entire shelf to proof it.',
          body: [
            'My shelf is a biscuit tin on its side. I wrap old paperbacks in the new covers and wedge them in, between whatever I happen to be reading. Then I leave the room.',
            '## The first thing you see',
            'With the Saltmarsh proofs I came back to three handsome black stripes. I could find the press easily. To find a particular book I had to take all three down.',
            'The editor and I moved the titles to the same height, left a clear patch of colour above each one and asked a friend to pick out the memoir. This time she put a finger straight on it. That little shelf made the trip to the printer.'
          ]
        },
        {
          title: 'Drawing a bird in shadow',
          author: 'Alex Rowan', date: '2026-06-02', subject: 'Packaging', picture: 'ar-tern-detail',
          excerpt: 'The first drawing of the Tern bird needed ink. A tin lid only gave it light.',
          body: [
            'In a black drawing the thinnest cut in the tail was easy to see. Pressed into a sheet of pale metal, it came and went as I turned the sample in my hand.',
            '## Try it where the tea will sit',
            'At the market the canopy throws soft light across the counter. I took the next two samples there, put them on the bottom shelf and crouched down to have a look.',
            'The broader cut left a small triangle of shade under the tail. I drew that shape back into the paper version too. If you stand the brewing card against the tin now, the same little triangle is there.'
          ]
        },
        {
          title: 'The screen on the shed door',
          author: 'Alex Rowan', date: '2026-03-19', subject: 'Screens', picture: 'ar-commonground-flow',
          excerpt: 'I pinned a paper version of the garden rota where the old one used to hang.',
          body: [
            'A row on my first map said “Mill Lane”. Another said “Chapel Field”. The first person to try it already knew which garden she was in. She wanted to know who had the key.',
            '## A route in pencil',
            'I handed her a pencil and asked her to circle the first thing she would touch. She circled the day of the week. A second gardener did the same.',
            'We folded the map out of sight and put the next shift at the top of the page. The map kept a place of its own for people visiting another plot. A folded corner on the paper became a link on the screen.'
          ]
        }
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Discuss a project', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        legal: footerLinks(),
        siteName: '{siteName}',
        tagline: 'Books, brands and screens, designed and finished at one desk.',
        contact: [{ label: 'Discuss a project', link: pageLink('contact') }, { label: 'hello@example.com', link: EMAIL }],
        copyright: '© {year} {siteName}.'
      }, { variant: { tone: 'light' } })
    ]
  }
);
