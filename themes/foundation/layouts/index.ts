/**
 * Foundation's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems, teamWithPortraits } from '../defaults';
import { cardAndIndex, indexHeading, letterForm, OPEN_FACTS } from './parts';
import { tok } from '@catalogue/dsl';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };

/** What a client checks at each stage of the Process page, each with its picture. */
export const REVIEWS = [
  { title: 'The measured plan', description: 'Every wall, window and socket drawn to scale, with two ways to arrange the rooms. You mark it up and we redraw it.', image: sampleImage('studio', 'Drawings and material samples spread across a studio table') },
  { title: 'The materials board', description: 'The timber, cloth and stone for each room laid out together, to handle in your own light before anything is ordered.', image: sampleImage('samples', 'Hands laying green wool beside timber blocks and a floor plan') },
  { title: 'The finished-room checklist', description: 'We walk each room with you and write down every door, drawer and lamp that still needs attention, then put it right.', image: sampleImage('green-kitchen', 'A finished kitchen with a deep green island and oak stools') }
];
const dark = { variant: { tone: 'inverse' } };

/**
 * The sections' buttons. A component starts with none (a button needs a destination, which only the site knows), so
 * content gives each its label and its natural page ("Book a consultation": Contact, "See recent projects": Work,
 * "See our packages": Pricing); a site without that page gets no link and no label, so no button goes nowhere.
 */
const ctaLinks = { primaryLink: pageLink('contact'), secondaryLabel: 'See our packages', secondaryLink: pageLink('pricing') };
const heroLinks = { primaryLabel: 'Book a consultation', primaryLink: pageLink('contact'), secondaryLabel: 'See recent projects', secondaryLink: pageLink('work') };
const mediaLinks = { actionLabel: 'Book a first visit', actionLink: pageLink('contact'), linkLabel: 'More about us', link: pageLink('about') };
/** The plans' buttons, which start as an email to an example address, go to Contact. */
const plans = (componentId: 'pricing.plans' | 'pricing.toggle') => ({ plans: defaultItems(componentId, 'plans', () => ({ actionLink: pageLink('contact') })) });

export const FOUNDATION_LAYOUTS: PageLayout[] = [
  // The page starters every theme offered before layouts: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, a grid of services and a passage of text on a soft background.', category: 'services', tags: ['services', 'what we do', 'offer'] }, (b) => [
    intro(b),
    b.place('features.grid'),
    b.place('content.text', {}, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture, and the team.', category: 'about', tags: ['about', 'story', 'team', 'who we are'] }, (b) => [
    intro(b, { lead: 'Who we are, how we work and the people you will meet.' }),
    // Its button and link would have nowhere to go from the About page itself. A kit with its own story says it in its
    // own About page (the Studio kit does).
    b.place('content.media', {
      eyebrow: 'Our story',
      heading: 'A small studio, one designer per project',
      body: ['We started as a two-person practice working on family homes. Today three of us share one studio, and one designer leads each project from the first visit to the final handover.'],
      // The approach's checklist belongs to Home; the story stands on its own.
      points: [],
      image: sampleImage('dining'),
      actionLabel: '',
      linkLabel: ''
    }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', { people: teamWithPortraits() }, muted),
    // An invitation any kind of site can close its About page on, a journal's as much as a studio's.
    b.place('cta.banner', { eyebrow: '', heading: 'Questions, or a project in mind?', lead: 'Write to us and we will reply within two working days.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '' })
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch, and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b, { lead: 'Ask a question or tell us about a project.' }),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, the plans side by side, and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'plans', 'prices', 'packages'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', ...plans('pricing.plans') }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about pricing' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' })]),

  // Home pages.
  pageLayout({ id: 'home-studio', name: 'Home: studio', description: 'A hero that opens on the work in its frame, services, the approach beside a picture, what a client takes away and a call to action.', category: 'home', tags: ['home', 'studio', 'agency', 'business'] }, (b) => [
    // The work on the table leads: the picture first, its frame in the brand colour on the surround's own ground.
    b.place('hero.split', {
      eyebrow: 'On the table this week',
      heading: 'Every room begins at this table',
      lead: 'Walnut, oak and forest wool for a house in Millbrook: the plan, the timber and the cloth, settled side by side before anything is ordered.',
      primaryLabel: 'See the work',
      primaryLink: pageLink('work'),
      secondaryLabel: 'Book a consultation',
      secondaryLink: pageLink('contact'),
      image: sampleImage('samples')
    }, { variant: { tone: 'muted', layout: 'media-start' } }),
    b.place('features.grid'),
    b.place('content.media', { image: sampleImage('green-kitchen'), ...mediaLinks }, { variant: { layout: 'media-end' } }),
    // What the client is left holding, said plainly: a new site has no clients' words to quote yet.
    b.place('content.text', {
      eyebrow: 'What you get',
      heading: 'What you will have in hand',
      body: [
        '**A written brief.** After the first visit: the rooms, what to keep, what to change and an honest budget range.',
        '**Drawings a builder can price.** Plans, elevations and a schedule of finishes, yours to keep whoever builds it.',
        '**A note every Friday.** While the work is on: what was done, what comes next and anything that needs your say.'
      ]
    }, muted),
    b.place('cta.banner', ctaLinks, { variant: { layout: 'start' } })
  ]),
  pageLayout({ id: 'home-centered', name: 'Home: centred', description: 'A centred hero on the brand colour, the names you work with, highlights in a bento grid, the numbers, questions and a call to action.', category: 'home', tags: ['home', 'landing', 'centred', 'bold'] }, (b) => [
    b.place('hero.centered', heroLinks, { variant: { tone: 'brand' } }),
    b.place('logos.strip'),
    b.place('features.bento'),
    b.place('stats.row', {}, dark),
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pageLayout({ id: 'home-product', name: 'Home: product', description: 'A hero with a screenshot, features in alternating rows, a tour in tabs, plans with a monthly and yearly switch and a call to action.', category: 'home', tags: ['home', 'product', 'software', 'app', 'saas'] }, (b) => [
    b.place('hero.screenshot', { primaryLabel: 'Book a consultation', primaryLink: pageLink('contact') }),
    b.place('features.alternating', { items: defaultItems('features.alternating', 'items', (_item, i) => (i === 0 ? { linkLabel: 'What the visit covers', link: pageLink('services') } : {})) }),
    b.place('tabs.showcase', { tabs: defaultItems('tabs.showcase', 'tabs', (_tab, i) => (i === 0 ? { actionLabel: 'See recent projects', actionLink: pageLink('work') } : {})) }, muted),
    b.place('pricing.toggle', plans('pricing.toggle')),
    b.place('cta.banner', ctaLinks, dark)
  ]),

  // Other kinds of page.
  pageLayout({ id: 'landing', name: 'Landing page', description: 'A focused page for one offer: a centred hero, how it works, what people say, the plans, questions and one call to action. No shared menu.', category: 'landing', tags: ['landing', 'campaign', 'offer', 'launch'], showHeader: false }, (b) => [
    // A page of its own, without the shared menu: its buttons go to its plans, and the plans to Contact.
    b.place('hero.centered', { primaryLabel: 'See the plans', primaryLink: { type: 'anchor', target: 'plans' } }, { variant: { tone: 'brand' } }),
    b.place('content.steps'),
    b.place('testimonials.grid'),
    b.place('pricing.plans', plans('pricing.plans'), { anchor: 'plans' }),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', { primaryLabel: 'See the plans', primaryLink: { type: 'anchor', target: 'plans' }, secondaryLabel: '' }, dark)
  ]),
  pageLayout({ id: 'process', name: 'How we work', description: 'An introduction, the steps of the work with a picture for each, the questions people ask and a call to action.', category: 'services', tags: ['process', 'how it works', 'method', 'steps'] }, (b) => [
    intro(b, { lead: 'From the first call to the day we hand the rooms back.' }),
    b.place('content.steps', { actionLabel: 'Book a home visit', actionLink: pageLink('contact') }),
    // What the client sees at each stage, each with its picture, so it says something the four steps above do not.
    b.place('content.steps-media', {
      eyebrow: 'Along the way',
      heading: 'What you will review at each stage',
      lead: 'Three stages, each ending with something on paper or in the room for you to check.',
      steps: REVIEWS
    }, muted),
    b.place('faq.list'),
    // On the brand colour: a dark panel here would sit straight on the dark footer.
    b.place('cta.banner', ctaLinks)
  ]),
  pageLayout({ id: 'team', name: 'Team', description: 'An introduction, the people, a passage about how they work together and a call to action.', category: 'team', tags: ['team', 'people', 'staff', 'who we are'] }, (b) => [
    intro(b),
    b.place('team.grid'),
    b.place('content.text', {}, muted),
    b.place('cta.banner', ctaLinks)
  ]),
  pageLayout({ id: 'portfolio', name: 'Portfolio', description: 'An introduction, a gallery of work, projects in alternating rows and a call to action.', category: 'portfolio', tags: ['portfolio', 'work', 'projects', 'gallery', 'case studies'] }, (b) => [
    intro(b, { lead: 'Rooms we have planned, drawn and seen through to handover.' }),
    b.place('media.gallery', {
      images: [
        { image: sampleImage('kitchen'), caption: 'Kitchen', action: 'image' },
        { image: sampleImage('bedroom'), caption: 'Bedroom', action: 'image' },
        { image: sampleImage('reading'), caption: 'Reading room', action: 'image' },
        { image: sampleImage('dining'), caption: 'Dining room', action: 'image' }
      ]
    }),
    // Notes on the work itself, each beside a picture the gallery above does not already show: what the rooms show and
    // why, rather than the process, which has its own page.
    b.place('features.alternating', {
      eyebrow: 'Project notes',
      heading: 'A closer look at the choices',
      lead: 'Two of the decisions behind rooms like these, and the reasons for them.',
      items: defaultItems('features.alternating', 'items', (_item, i) => ({
        image: sampleImage(['hero', 'studio'][i] ?? 'hero', ['A bright living room with oak furniture and linen curtains', 'Drawings and material samples spread across a studio table'][i] ?? ''),
        ...[
          { eyebrow: 'Living room', title: 'Arranged around the window', text: 'The sofa faces the light rather than the wall, and linen curtains soften the sun without shutting it out. Oak and wool keep the room warm once it has gone.' },
          { eyebrow: 'Materials', title: 'Every finish chosen side by side', text: 'Fabric, tile and timber samples are laid out together before anything is ordered, so the floor, the joinery and the curtains are judged as one room rather than three decisions.' }
        ][i]
      })).slice(0, 2)
    }, muted),
    b.place('cta.banner', ctaLinks)
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    intro(b, { lead: 'What we keep when you write to us, why we keep it and how to have it removed.' }),
    // Topics are Heading 3 marks: a text section reads those, and a "## " line only an article does.
    b.place('content.text', {
      eyebrow: '',
      heading: 'Your information, and what we do with it',
      body: [
        '### Who we are',
        '{siteName} runs this website and looks after the information sent through it. For anything about this policy, write to hello@example.com or call +1 555 0134.',
        '### What we collect',
        'When you send us a message we keep your name, your email address and whatever you tell us about your project. We use them to answer you and to plan the work, and for nothing else. We never sell them or pass them to advertisers.',
        'If a project goes ahead, we share your address and the drawings with the builders and suppliers working on it, and with nobody else.',
        '### How long we keep it',
        'Messages that do not lead to a project are deleted after twelve months. Drawings, contracts and invoices stay on file for seven years, in case you need them again.',
        '### What you can ask for',
        'You can ask to see what we hold about you, to correct it or to have it removed. Write to us and we will reply within two working days.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  // One feed: a featured post above a grid of the latest would show the newest post twice.
  pageLayout({ id: 'blog', name: 'Blog', description: "An introduction, then the latest posts in a grid: the site's journal or news page.", category: 'blog', tags: ['blog', 'news', 'journal', 'posts', 'articles'] }, (b) => [
    intro(b),
    b.place('blog.posts', { heading: '', count: 6 })
  ]),
  pageLayout({ id: 'contact-visit', name: 'Contact: visit us', description: 'The place itself in the frame beside the phone number and email address, then the details and the questions people ask.', category: 'contact', tags: ['contact', 'visit', 'directions', 'phone', 'shop', 'studio'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Visit or call',
      heading: '{pageTitle}',
      lead: 'Drop in during opening hours, or call first and we will have everything ready for you.',
      primaryLabel: 'Call us',
      primaryLink: { type: 'tel', target: '+15550134' },
      secondaryLabel: 'Email us',
      secondaryLink: { type: 'email', target: 'hello@example.com' },
      image: sampleImage('shopfront')
    }, muted),
    b.place('contact.details', { eyebrow: '', heading: 'Before you come', lead: 'We reply to every message within two working days.', actionLabel: '' }),
    b.place('faq.list', {}, muted)
  ]),
  pageLayout({ id: 'contact-letters', name: 'Contact: a letter', description: 'A short form on a wide card, with email addresses in a ruled list beside it. For a publication or a writer.', category: 'contact', tags: ['contact', 'form', 'publication', 'writer', 'blog'] }, (b) => [
    cardAndIndex(b, [letterForm(b, { heading: '{pageTitle}', lead: 'Ask a question, point out a mistake or suggest something to write about.' })], [
      indexHeading(b, 'addresses', 'Or by email'),
      b.place('block.facts', { heading: '', items: [
        { label: 'Letters and questions', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { label: 'Corrections', value: 'corrections@example.com', link: { type: 'email', target: 'corrections@example.com' } }
      ] }, { variant: { layout: 'stacked' }, overrides: OPEN_FACTS })
    ])
  ]),
  pageLayout({ id: 'about-letter', name: 'About: a letter', description: 'The page title and a short letter on a wide card, with the people behind it in a ruled list beside it.', category: 'about', tags: ['about', 'publication', 'writer', 'story', 'letter'] }, (b) => [
    cardAndIndex(b, [
      b.text('letter-title', 'h1', '{pageTitle}', { styles: { base: { textStyle: tok('text.display') }, tablet: { textStyle: tok('text.h2') } } }),
      b.rich('letter', ['We started this to share what our work teaches us: the decisions that went well, and the ones we would make differently next time.', 'Each piece covers **one thing at a time**, written by the person who did the work.'], { styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } } })
    ], [
      indexHeading(b, 'people', 'Who writes'),
      b.place('block.facts', { heading: '', items: [
        { label: 'Hannah Wells', value: 'Planning, and the questions worth asking first.' },
        { label: 'Sofia Alvarez', value: 'Color, materials and cloth.' },
        { label: 'Marcus Lee', value: 'Building, budgets and dates.' }
      ] }, { variant: { layout: 'stacked' }, overrides: OPEN_FACTS })
    ])
  ])
];
