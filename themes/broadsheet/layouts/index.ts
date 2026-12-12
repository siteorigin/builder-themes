/**
 * Broadsheet's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's, so it improves in one place),
 * `{pageTitle}` is the new page's title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`:
 * Home), or no link and no label when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name. The
 * rest are the pages a publication has: three front pages (an issue, a newsletter, a research group), the index, back
 * issues, the masthead, data, rates for sponsors, a subscription offer, a photo essay and a policy.
 *
 * A front page has one lead (REVIEW.md D11): a statement hero with no kicker, a lead story carrying its section label,
 * or a newsletter's sign-up. Every later section opens once, with one line, a heading or a label, so a component that
 * starts with a kicker over its heading has the kicker cleared here. Runs of entries stay on the page's ground, the
 * soft ground marks one section of another kind, and the dark ground is the footer's.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A page's own title over its section front, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };

/**
 * The subscription notice's button. A banner starts with one that writes to an example address; content sends it to
 * the site's Subscribe page, and a site without one shows the notice with no button.
 */
const subscribe = { primaryLink: pageLink('subscribe') };

/**
 * A signup form in a section of its own on the reading measure, not connected to any service until the author connects
 * it. It opens with one line, its heading (REVIEW.md D11). One that leads its page takes the Content width, so its
 * headline has room past the form's measure.
 */
export const signupSection = (b: ContentBuilder, props: Record<string, unknown> = {}, opts: { anchor?: string; tone?: string; width?: string; spacing?: string } = {}) => {
  const signup = b.place('block.signup', { endpoint: '', accessKey: '', ...props });
  return b.place('layout.section', {}, { variant: { width: opts.width ?? 'reading', ...(opts.tone ? { tone: opts.tone } : {}), ...(opts.spacing ? { spacing: opts.spacing } : {}) }, slots: { content: [signup] }, ...(opts.anchor ? { anchor: opts.anchor } : {}) });
};

export const BROADSHEET_LAYOUTS: PageLayout[] = [
  // The page starters the Builder asks every theme for by name.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title as a section front, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'A section front, what you offer as columns of type parted by rules, and how it works as numbered steps.', category: 'services', tags: ['services', 'what we offer', 'subscription', 'membership'] }, (b) => [
    intro(b),
    b.place('features.grid'),
    b.place('content.steps', { eyebrow: '' }, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'A section front, the editor’s letter with a drop cap, and the staff box.', category: 'about', tags: ['about', 'story', 'masthead', 'who we are'] }, (b) => [
    intro(b),
    b.place('content.text', { eyebrow: '' }),
    b.place('team.grid', { eyebrow: '' }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'A section front, the addresses for letters, tips and advertising, and a form for letters to the editor.', category: 'contact', tags: ['contact', 'letters', 'get in touch', 'form'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Subscribe', description: 'A section front, the rates box, and the questions readers ask before subscribing.', category: 'pricing', tags: ['pricing', 'subscribe', 'rates', 'plans', 'membership'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '' }),
    b.place('faq.list', {}, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'A section front and the questions readers ask, set as an interview.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' })]),

  // Front pages.
  // A statement hero, then the index it promises: no entry set larger than the section's heading.
  pageLayout({ id: 'home-issue', name: 'Home: the issue', description: 'The current issue’s cover line as a centred statement, its pieces as an index, the departments inside, and a subscription notice.', category: 'home', tags: ['home', 'magazine', 'quarterly', 'issue', 'journal'] }, (b) => [
    b.place('hero.centered', { primaryLabel: 'See the back issues', primaryLink: pageLink('issues'), secondaryLabel: 'Subscribe', secondaryLink: pageLink('subscribe') }),
    b.place('blog.posts', { count: 4 }, { variant: { layout: 'standard' } }),
    b.place('tabs.showcase', { eyebrow: '' }, muted),
    b.place('cta.banner', subscribe)
  ]),
  // The sign-up is the lead (its title, standfirst and field one opening), then the issues as a dated index, which the
  // collection keeps current.
  pageLayout({ id: 'home-newsletter', name: 'Home: newsletter', description: 'The sign-up as the page’s lead, then the issues as a dated index.', category: 'home', tags: ['home', 'newsletter', 'email', 'weekly', 'letter'] }, (b) => [
    signupSection(b, { headingLevel: 'h1', align: 'center' }, { anchor: 'signup', width: 'default' }),
    b.place('blog.posts', { heading: 'Recent issues', lead: '', count: 6 }, { variant: { layout: 'text' } })
  ]),
  // The lead story is the first section and carries its section label; more stories follow on the same ground.
  pageLayout({ id: 'home-front', name: 'Home: front page', description: 'A front page: the lead story set large over two columns of briefs, the latest from the index, and a notice.', category: 'home', tags: ['home', 'front page', 'news', 'reports', 'research'] }, (b) => [
    b.place('features.bento', { headingLevel: 'h1' }),
    b.place('blog.posts', { count: 6 }, { variant: { layout: 'grid' } }),
    b.place('cta.banner', subscribe)
  ]),

  // Other kinds of page.
  // One feed: a featured entry above an index of the latest would show the newest twice.
  pageLayout({ id: 'blog', name: 'Index', description: 'A section front, then the latest entries as an index: datelines, headlines, standfirsts and bylines.', category: 'blog', tags: ['blog', 'news', 'journal', 'essays', 'archive', 'index'] }, (b) => [
    intro(b),
    b.place('blog.posts', { eyebrow: '', heading: '', lead: '', count: 10 }, { variant: { layout: 'standard' } })
  ]),
  pageLayout({ id: 'issues', name: 'Back issues', description: 'A section front, every issue with its number, date and contents, and a subscription notice.', category: 'blog', tags: ['issues', 'archive', 'back issues', 'magazine', 'contents'] }, (b) => [
    intro(b),
    b.place('blog.issues', { eyebrow: '' }),
    b.place('cta.banner', subscribe, muted)
  ]),
  pageLayout({ id: 'team', name: 'Masthead', description: 'A section front, the staff box, and how a piece goes from pitch to print.', category: 'team', tags: ['team', 'people', 'staff', 'masthead', 'contributors'] }, (b) => [
    intro(b),
    b.place('team.grid', { eyebrow: '' }),
    b.place('content.steps', { eyebrow: '' }, muted)
  ]),
  pageLayout({ id: 'data', name: 'Data', description: 'A section front, a plain table with its source, large figures side by side, and a note on method.', category: 'other', tags: ['data', 'tables', 'figures', 'research', 'sources'] }, (b) => [
    intro(b),
    b.place('data.table', { eyebrow: '' }),
    b.place('stats.row', { eyebrow: '' }, muted),
    b.place('content.text', {
      eyebrow: '',
      heading: 'How these figures were counted',
      body: [
        'Say where each figure comes from, the period it covers and who counted it. Name anything left out, and why.',
        'Give the date the tables were last checked, and how readers can write in with a correction.'
      ]
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'sponsor', name: 'Sponsorship', description: 'A section front, the rates as a list grouped by kind, the terms in figures, and a notice to ask about a date.', category: 'pricing', tags: ['sponsor', 'advertise', 'rates', 'media kit', 'newsletter'] }, (b) => [
    intro(b),
    b.place('pricing.menu', { eyebrow: '' }),
    b.place('stats.row', { eyebrow: '' }, muted),
    b.place('cta.banner', { eyebrow: '', heading: 'Ask about a date', lead: 'Write with the issue you have in mind and a line about what you would like to say.', primaryLabel: 'Write to us', primaryLink: pageLink('contact') })
  ]),
  pageLayout({ id: 'landing', name: 'Subscription offer', description: 'A page of its own for one offer, with no shared menu: the pitch, what comes with it, the rates, questions and one closing notice.', category: 'landing', tags: ['landing', 'subscribe', 'offer', 'campaign'], showHeader: false }, (b) => [
    // A page of its own, without the shared menu: its buttons go to its rates. The closing notice is the one section on
    // the soft ground; the dark ground stays the footer's.
    b.place('hero.centered', { primaryLabel: 'See the rates', primaryLink: { type: 'anchor', target: 'rates' } }, { variant: { layout: 'start' } }),
    b.place('features.grid'),
    b.place('pricing.plans', { eyebrow: '' }, { anchor: 'rates' }),
    b.place('faq.list'),
    b.place('cta.banner', { primaryLabel: 'See the rates', primaryLink: { type: 'anchor', target: 'rates' } }, muted)
  ]),
  pageLayout({ id: 'portfolio', name: 'Photo essay', description: 'A section front, numbered plates with their captions, and the essay that goes with them.', category: 'portfolio', tags: ['photo essay', 'gallery', 'pictures', 'portfolio', 'plates'] }, (b) => [
    intro(b),
    b.place('media.gallery', { eyebrow: '' }),
    b.place('content.text', { eyebrow: '' })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text on the reading measure.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      body: [
        '### Who we are',
        'Say who publishes this website and how to reach you about this policy.',
        '### What we collect',
        'List what the site collects (the addresses readers give to subscribe, and letters sent through its forms, for example) and why.',
        '### How long we keep it',
        'Say how long you keep each kind of information, and how a reader can ask you to remove theirs.'
      ]
    }, { variant: { layout: 'stacked' } })
  ])
];
