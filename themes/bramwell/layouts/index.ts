/**
 * Bramwell's page layouts: whole pages of its sections, offered when a page is added, for a professional-services site.
 * Each placement gives only what differs from the component's own defaults (its sample copy stays the component's),
 * `{pageTitle}` is the new page's title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home),
 * or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 * The rest are Bramwell's own recipes (home, service detail, approach, team, case study, resources, landing). Pictures
 * are used sparingly and every page works without them; nothing here states a figure, a client or a credential.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems, enquiryRail, teamWithPortraits } from '../defaults';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };
/** The page's closing ask: the closing band, set apart from the dark footer under it. */
const closingBand = { variant: { tone: 'close' as const } };

/**
 * The sections' buttons. A component starts with none (a button needs a destination, which only the site knows), so
 * content gives each its label and its natural page; a site without that page gets no link and no label.
 */
const ctaLinks = { note: '', primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: 'See our services', secondaryLink: pageLink('services') };
const heroLinks = { primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: 'See our services', secondaryLink: pageLink('services') };

/** The plans' buttons, which start as an email to an example address, go to Contact. */
const plans = () => ({ plans: defaultItems('pricing.plans', 'plans', () => ({ actionLink: pageLink('contact') })) });

export const BRAMWELL_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, the services as a numbered index, and a passage of text on a soft background.', category: 'services', tags: ['services', 'what we do', 'offer', 'practice areas'] }, (b) => [
    intro(b),
    b.place('features.grid', { eyebrow: '' }),
    b.place('content.text', {}, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture, and the people.', category: 'about', tags: ['about', 'story', 'team', 'who we are', 'firm'] }, (b) => [
    intro(b),
    // Its button and link would have nowhere to go from the About page itself.
    b.place('content.media', { eyebrow: 'The firm', image: sampleImage('meeting-room'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', { people: teamWithPortraits() }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, then an enquiry form with what happens next and the ways to write or call beside it.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    // Not connected to any form service until the author connects it; the ways to write or call work meanwhile.
    b.place('contact.form', { eyebrow: '', heading: 'Your enquiry', endpoint: '', accessKey: '', ...enquiryRail() })
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, the fee options side by side, and the questions people ask about fees.', category: 'pricing', tags: ['pricing', 'fees', 'plans', 'packages'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', ...plans() }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about fees' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' })]),

  // The headings double as a linked index. A short notice needs only the document.
  pageLayout(
    { id: 'legal', name: 'Policy or terms', description: 'A document with linked contents beside the text. Adapt the example sections to your own practices before publishing.', category: 'legal', tags: ['legal', 'privacy', 'notice', 'terms', 'policy', 'contents'] },
    (b) => [
      intro(b, { eyebrow: 'Website enquiries', lead: 'How we use the information you send us and who to contact with questions.' }),
      b.place('content.guide', {
        indexLabel: 'In this notice',
        sections: [
          { title: 'Your enquiry', body: ['We use your contact details and message to reply to your enquiry and arrange a first conversation.'] },
          { title: 'What to leave out', body: ['A short description is enough for a first enquiry. Keep passwords, personal records and confidential documents out of the form.'] },
          { title: 'Questions and corrections', body: ['Write to us if you want to know what we hold about you or to request a correction or removal. Include the date of your enquiry so we can find it.'] }
        ]
      })
    ]
  ),

  // A home page: proposition and expertise panel, services, approach, people, questions, enquiry.
  pageLayout(
    { id: 'home', name: 'Home', description: 'A split hero with an expertise panel, the services as a numbered index, the approach in steps, the people, the questions clients ask and an enquiry banner.', category: 'home', tags: ['home', 'professional services', 'firm', 'consultancy'] },
    (b) => [
      b.place('hero.split', heroLinks),
      b.place('features.grid', { items: defaultItems('features.grid', 'items', (_item, i) => (i === 0 ? { linkLabel: 'How an engagement runs', link: pageLink('services') } : {})) }),
      b.place('content.steps', { actionLabel: 'Start with a conversation', actionLink: pageLink('contact') }, { variant: { tone: 'muted' } }),
      b.place('team.grid', { people: teamWithPortraits() }),
      b.place('faq.list', {}, muted),
      b.place('cta.banner', ctaLinks, closingBand)
    ]
  ),

  // A service in detail: what it covers, how it runs, the facts, the questions, the next step.
  pageLayout(
    { id: 'service-detail', name: 'Service detail', description: 'One service in full: what it covers beside a picture, how it runs in steps, its key facts beside a note, the questions and an enquiry banner.', category: 'services', tags: ['service', 'detail', 'practice area', 'scope'] },
    (b) => {
      const facts = b.place('block.facts', { heading: 'At a glance' });
      const callout = b.place('block.callout', { actionLabel: 'Discuss your needs', actionLink: pageLink('contact') });
      return [
        intro(b, { eyebrow: 'Service' }),
        b.place('content.media', { eyebrow: 'What it covers', actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
        b.place('content.steps', { eyebrow: 'How it runs' }, { variant: { tone: 'muted' } }),
        b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } }),
        b.place('faq.list', { heading: 'Questions about this service' }, muted),
        b.place('cta.banner', ctaLinks, closingBand)
      ];
    }
  ),

  // The way the firm works, step by step.
  pageLayout(
    { id: 'approach', name: 'Our approach', description: 'An introduction, the approach as numbered steps with what the client has at the end of each, what clients provide, and an enquiry banner.', category: 'services', tags: ['approach', 'process', 'method', 'how we work', 'steps'] },
    (b) => [
      intro(b),
      b.place('content.steps', { eyebrow: 'The approach', actionLabel: 'Start with a conversation', actionLink: pageLink('contact') }),
      b.place('content.text', { eyebrow: 'What we ask of you', heading: 'A little preparation, early' }),
      b.place('cta.banner', ctaLinks, closingBand)
    ]
  ),

  pageLayout({ id: 'team', name: 'Team', description: 'An introduction, the people with their specialisms, a passage about how they work together and an enquiry banner.', category: 'team', tags: ['team', 'people', 'staff', 'who we are', 'profiles'] }, (b) => [
    intro(b),
    b.place('team.grid', { eyebrow: '', people: teamWithPortraits() }),
    b.place('content.text', {}, muted),
    b.place('cta.banner', ctaLinks, closingBand)
  ]),

  // One piece of work, told as the situation, the work and what changed: no figures, no named client.
  pageLayout(
    { id: 'case-study', name: 'Case study', description: 'One project told as the situation, the work and what changed: a summary beside a picture, the account in a reading column, and an enquiry banner.', category: 'portfolio', tags: ['case study', 'project', 'work', 'portfolio', 'example'] },
    (b) => {
      return [
        intro(b, { eyebrow: 'Case study' }),
        b.place('content.media', { eyebrow: 'Summary', heading: 'From enquiry to quote in one place', image: sampleImage('strategy-desk'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end', ratio: 'three-two' } }),
        b.place(
          'content.text',
          {
            eyebrow: '',
            heading: 'How the work went',
            body: [
              'The firm priced every job from memory and three spreadsheets. Quotes went out late, two people could price the same work differently, and the owner checked each one before it left.',
              'We followed recent enquiries from first call to sent quote, then agreed one set of prices and a short checklist for site visits with the people who use them. The team tried both on live enquiries and we changed what did not work.',
              'Estimators now price from the same sheet, every enquiry has a name against it, and the owner sees only the quotes that fall outside agreed limits.'
            ]
          },
          muted
        ),
        b.place('cta.banner', { ...ctaLinks, secondaryLabel: 'See more work', secondaryLink: pageLink('case-studies') }, closingBand)
      ];
    }
  ),

  // One feed keeps the lead article out of the grid below it as new stories appear.
  pageLayout(
    { id: 'blog', name: 'Articles', description: 'A lead article and a grid of recent writing from one collection. Choose the collection in Posts or add your own selection of links.', category: 'blog', tags: ['blog', 'insights', 'articles', 'publications', 'news', 'updates'] },
    (b) => [
      intro(b, { eyebrow: 'From the practice', lead: 'Short guides and answers to questions that often come up in a first meeting.' }),
      b.place(
        'blog.posts',
        { heading: '', count: 7, columns: '3', showReadMore: true, readMoreLabel: 'Read the article' },
        { variant: { layout: 'featured' } }
      )
    ]
  ),

  // Guides, notes and documents clients ask for.
  pageLayout(
    { id: 'resources', name: 'Resources', description: 'An introduction, a ruled list of guides and notes, downloads, and a banner for what is not covered.', category: 'other', tags: ['resources', 'guides', 'downloads', 'library', 'insights'] },
    (b) => [
      intro(b),
      b.place('features.grid', {
        eyebrow: '',
        heading: 'Guides and notes',
        lead: '',
        items: [
          { icon: 'file-text', title: 'A guide to working with us', description: 'What a first conversation covers, what we ask you to bring and what you receive afterwards.', tag: 'Guide' },
          { icon: 'file-text', title: 'A short glossary', description: 'The terms we use most, in plain words.', tag: 'Note' },
          { icon: 'check', title: 'Preparing for a review', description: 'A checklist of what to gather so the first meeting is spent on decisions.', tag: 'Checklist' }
        ]
      }),
      b.place('layout.section', {}, { ...muted, slots: { content: [b.place('block.download', {})] } }),
      b.place('cta.banner', { ...ctaLinks, heading: 'Cannot find what you need?', lead: 'Tell us what you are looking for and we will point you to it, or write it.', secondaryLabel: '' }, closingBand)
    ]
  ),

  // A single offer, with no shared menu: its buttons go to its own enquiry form.
  pageLayout(
    { id: 'landing', name: 'Landing page', description: 'A focused page for one offer: a split hero, what it covers, how it runs, the questions and one enquiry form. No shared menu.', category: 'landing', tags: ['landing', 'campaign', 'offer', 'enquiry'], showHeader: false },
    (b) => [
      b.place('hero.split', { primaryLabel: 'Enquire now', primaryLink: { type: 'anchor', target: 'enquire' }, secondaryLabel: '' }),
      b.place('content.media', { eyebrow: 'What it covers', actionLabel: '', linkLabel: '' }, { variant: { tone: 'muted', layout: 'media-end' } }),
      b.place('content.steps', {}),
      b.place('faq.list', {}, muted),
      // Not connected to any form service until the author connects it.
      b.place('contact.form', { eyebrow: 'Enquire', heading: 'Tell us what you need', privacyNotice: ['We use your details to reply to this enquiry. Please leave out confidential information.'], endpoint: '', accessKey: '' }, { anchor: 'enquire' })
    ]
  )
];
