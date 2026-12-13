/**
 * Foundation's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { cardAndIndex, indexHeading, letterForm, OPEN_FACTS } from './parts';
import { centeredHome, landingPage, productHome, studioHome } from './homes';
import { aboutPage, contactPage, letterPage, policyPage, portfolioPage, pricingPage, processPage, questionsPage, servicesPage, teamPage, visitPage } from './pages';
import { firstVisit, serviceDetail } from './guides';
import { tok } from '@catalogue/dsl';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

/** A policy's full text. Topics are Heading 3 marks: a text section reads those, and a "## " line only an article does. */
const POLICY = [
  '### Who we are',
  '{siteName} runs this website and looks after the information sent through it. For anything about this policy, write to hello@example.com or call +1 555 0134.',
  '### What we collect',
  'When you send us a message we keep your name, your email address and whatever you tell us about your project. We use them to answer you and to plan the work, and for nothing else. We never sell them or pass them to advertisers.',
  'If a project goes ahead, we share your address and the drawings with the builders and suppliers working on it, and with nobody else.',
  '### How long we keep it',
  'Messages that do not lead to a project are deleted after twelve months. Drawings, contracts and invoices stay on file for seven years, in case you need them again.',
  '### What you can ask for',
  'You can ask to see what we hold about you, to correct it or to have it removed. Write to us and we will reply within two working days.'
].join('\n\n');

export const FOUNDATION_LAYOUTS: PageLayout[] = [
  // The page starters every theme offered before layouts: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'What each service costs, in a column of the brand color down the page, with what happens and what you keep beside it.', category: 'services', tags: ['services', 'what we do', 'offer'] }, (b) => servicesPage(b)),
  pageLayout({ id: 'about', name: 'About', description: 'What has changed and what has not, on either side of a very large ampersand, and an invitation to come and see.', category: 'about', tags: ['about', 'story', 'team', 'who we are'] }, (b) => aboutPage(b)),
  pageLayout({ id: 'contact', name: 'Contact', description: 'Every way to reach you in one large sentence, the phone number and email address links in it, and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => contactPage(b)),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'The packages hang side by side in bands of color, longer the more there is in them.', category: 'pricing', tags: ['pricing', 'plans', 'prices', 'packages'] }, (b) => pricingPage(b)),
  pageLayout({ id: 'faq', name: 'Questions', description: 'The questions at the size of headlines, each opening to its answer, and a line for the question that is missing.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => questionsPage(b)),

  // Home pages.
  pageLayout({ id: 'home-studio', name: 'Home: studio', description: 'What you do, right across the page, then your introduction, services and people in columns like a front page.', category: 'home', tags: ['home', 'studio', 'agency', 'business'] }, (b) => studioHome(b)),
  pageLayout({ id: 'home-centered', name: 'Home: centred', description: 'The things a visitor might say about their own trouble, centered and very large, each one a way in, then how it starts.', category: 'home', tags: ['home', 'landing', 'centred', 'bold'] }, (b) => centeredHome(b)),
  pageLayout({ id: 'home-product', name: 'Home: product', description: 'Something you sell as its own order sheet: what is in it on one side, the price and the button on a tear-off stub.', category: 'home', tags: ['home', 'product', 'software', 'app', 'saas'] }, (b) => productHome(b)),

  // Individual services and appointments.
  pageLayout({ id: 'service-detail', name: 'Single service', description: 'An estimate with a tear-off price, a timetable of decisions and questions about the fee.', category: 'services', tags: ['service', 'package', 'design', 'project', 'quote', 'estimate', 'deliverables'] }, serviceDetail),
  pageLayout({ id: 'first-visit', name: 'Before a visit', description: 'A checklist people can print or use on a phone, with the fee, the time to set aside and how to arrange a call.', category: 'services', tags: ['appointment', 'visit', 'preparation', 'packing list', 'checklist', 'consultation'] }, firstVisit),

  // Other kinds of page.
  pageLayout({ id: 'landing', name: 'Landing page', description: 'One offer and no menu: the case for it down the page, with the price and the button staying beside it all the way.', category: 'landing', tags: ['landing', 'campaign', 'offer', 'launch'], showHeader: false }, (b) => landingPage(b)),
  pageLayout({ id: 'process', name: 'How we work', description: 'Who does what: your part on one side and ours on the other, meeting in a band at the end of each stage.', category: 'services', tags: ['process', 'how it works', 'method', 'steps'] }, (b) => processPage(b)),
  pageLayout({ id: 'team', name: 'Team', description: 'A band of color for each person, with the name very large and what to ask them.', category: 'team', tags: ['team', 'people', 'staff', 'who we are'] }, (b) => teamPage(b)),
  pageLayout({ id: 'portfolio', name: 'Portfolio', description: 'A cover for each project, edge to edge, with a large shape taken from the room. Set a photograph as its background to take the place of the shape.', category: 'portfolio', tags: ['portfolio', 'work', 'projects', 'gallery', 'case studies'] }, (b) => portfolioPage(b)),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A privacy policy or terms: the whole of it in a few large lines first, then the full text.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => policyPage(b, POLICY)),
  // One feed: a featured post above a grid of the latest would show the newest post twice.
  pageLayout({ id: 'blog', name: 'Blog', description: "The newest post large at the top, and the ones before it under it: the site's journal or news page.", category: 'blog', tags: ['blog', 'news', 'journal', 'posts', 'articles'] }, (b) => [
    b.place('blog.posts', { heading: '{pageTitle}', headingLevel: 'h1', count: 7, showEmpty: true, emptyMessage: 'There are no articles here yet.' }, { variant: { layout: 'featured' }, overrides: { heading: { base: { textStyle: tok('text.display') } } } })
  ]),
  pageLayout({ id: 'contact-visit', name: 'Contact: visit us', description: 'For somewhere people come to: the address at the size of a poster, when the door is open, and how to find it.', category: 'contact', tags: ['contact', 'visit', 'directions', 'phone', 'shop', 'studio'] }, (b) => visitPage(b)),
  pageLayout({ id: 'contact-letters', name: 'Contact: a letter', description: 'A short form on a wide card, with email addresses in a ruled list beside it. For a publication or a writer.', category: 'contact', tags: ['contact', 'form', 'publication', 'writer', 'blog'] }, (b) => [
    cardAndIndex(b, [letterForm(b, { heading: '{pageTitle}', lead: 'Ask a question, point out a mistake or suggest something to write about.' })], [
      indexHeading(b, 'addresses', 'Or by email'),
      b.place('block.facts', { heading: '', items: [
        { label: 'Letters and questions', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { label: 'Corrections', value: 'corrections@example.com', link: { type: 'email', target: 'corrections@example.com' } }
      ] }, { variant: { layout: 'stacked' }, overrides: OPEN_FACTS })
    ])
  ]),
  pageLayout({ id: 'about-letter', name: 'About: a letter', description: 'A greeting right across the page, the letter in large type under it, and the names of the people who sign it.', category: 'about', tags: ['about', 'publication', 'writer', 'story', 'letter'] }, (b) => letterPage(b))
];
