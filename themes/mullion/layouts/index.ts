/**
 * Mullion's page layouts: whole pages of its sections, offered when a page is added. A page that shows work leads
 * with the work: pictures first, a caption under each, the words after. `{pageTitle}` is the new page's title, and
 * `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { enquiry } from '../kits/common';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };

/** The sections' buttons: each with its label and natural page, so a site without that page gets no link and no label. */
const enquire = { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' };

/** Four sample pictures and their captions, for the pages that show a gallery. */
const PICTURES = [
  { image: sampleImage('ph-estuary-1'), caption: 'First light, low tide.', action: 'image' },
  { image: sampleImage('ar-long-1'), caption: 'A long house in a meadow.', action: 'image' },
  { image: sampleImage('in-kitchen-1'), caption: 'A kitchen in oak and stone.', action: 'image' },
  { image: sampleImage('ac-tide-1'), caption: 'Gouache and linocut on paper.', action: 'image' }
];

export const MULLION_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, services on ruled rows with what each includes, and a way to ask.', category: 'services', tags: ['services', 'what we do', 'rates'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', heading: '', lead: '' }),
    b.place('cta.banner', enquire, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, a portrait beside your story, and the people.', category: 'about', tags: ['about', 'story', 'team', 'who we are'] }, (b) => [
    intro(b),
    b.place('content.media', { eyebrow: '', actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', {}, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, then the ways to write directly beside an enquiry form that asks what is wanted and when.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    // The form is not connected to any form service until the author connects it.
    enquiry(b, { heading: 'Write directly' }, { heading: 'Tell us what you have in mind' })
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, services with their prices on ruled rows, and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'rates', 'fees', 'prices'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', heading: '', lead: '' }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about fees' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '', heading: '' })]),

  // Home pages.
  pageLayout({ id: 'home-work', name: 'Home: work first', description: 'A featured project opening the page, the latest work from a collection of projects in a grid, a short note about you and a way to enquire.', category: 'home', tags: ['home', 'portfolio', 'work', 'projects', 'photography', 'architecture'] }, (b) => [
    b.place('hero.split', { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: 'See the work', secondaryLink: pageLink('work'), image: sampleImage('ph-estuary-1') }),
    b.place('blog.posts', { eyebrow: '', heading: 'Recent work', lead: '', collection: '@collection:projects', count: 6, columns: '3', imageShape: '3/2', showExcerpt: false, showDate: false, showAuthor: false }, { variant: { layout: 'grid' } }),
    b.place('content.media', { eyebrow: 'About', actionLabel: 'About', actionLink: pageLink('about'), linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('cta.banner', enquire)
  ]),
  pageLayout({ id: 'home-gallery', name: 'Home: gallery', description: 'A staggered gallery of the best pictures with captions, a short introduction and a call to action. For a site with few projects.', category: 'home', tags: ['home', 'gallery', 'photography', 'art', 'few projects'] }, (b) => [
    b.place('hero.centered', { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start' } }),
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES }, { variant: { layout: 'staggered' } }),
    b.place('cta.banner', enquire, muted)
  ]),

  // Other kinds of page.
  pageLayout({ id: 'work', name: 'Work', description: 'An introduction and the projects from a collection as a captioned grid. A site whose projects have an index of their own links to it instead.', category: 'portfolio', tags: ['work', 'portfolio', 'projects', 'index'] }, (b) => [
    intro(b, { heading: 'Work' }),
    b.place('blog.posts', { eyebrow: '', heading: '', lead: '', collection: '@collection:projects', count: 12, columns: '3', imageShape: '3/2', showExcerpt: false, showDate: false, showAuthor: false }, { variant: { layout: 'grid' } }),
    b.place('cta.banner', enquire, muted)
  ]),
  pageLayout({ id: 'project', name: 'Project', description: 'One project as a page: its title and one line, a sequence of pictures with captions, the text beside its facts, and a way to enquire. Used by hand where a project has no collection entry.', category: 'portfolio', tags: ['project', 'case study', 'portfolio', 'photography', 'architecture'] }, (b) => {
    const text = b.place('content.text', { eyebrow: '', heading: '', body: ['Say what the project was, who it was for and what you did.', 'Add a paragraph on the decisions that shaped it: the site, the brief, the materials, the light.'].join('\n\n') }, { variant: { layout: 'stacked' } });
    const facts = b.place('block.facts', {});
    return [
      intro(b, { eyebrow: 'Category', lead: 'One line about the project.' }),
      b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES.slice(0, 3) }, { variant: { layout: 'sequence' } }),
      b.place('layout.split', {}, { slots: { primary: [text], secondary: [facts] }, variant: { side: 'end', divider: 'line' } }),
      b.place('cta.banner', enquire, muted)
    ];
  }),
  pageLayout({ id: 'process', name: 'Process', description: 'An introduction, the steps of the work in order, and a call to action.', category: 'services', tags: ['process', 'how we work', 'steps', 'approach'] }, (b) => [
    intro(b, { heading: 'Process' }),
    b.place('content.steps', {}),
    b.place('cta.banner', enquire, muted)
  ]),
  pageLayout({ id: 'practice', name: 'Practice', description: 'An introduction, a passage about how you work, and the people.', category: 'team', tags: ['practice', 'studio', 'team', 'people', 'about'] }, (b) => [
    intro(b, { heading: 'Practice' }),
    b.place('content.text', { eyebrow: '', heading: '' }),
    b.place('team.grid', {}, muted),
    b.place('cta.banner', enquire)
  ]),
  pageLayout({ id: 'commissions', name: 'Commissions', description: 'An introduction, how a commission goes step by step, the questions people ask and a way to ask.', category: 'services', tags: ['commissions', 'artist', 'illustration', 'custom work'] }, (b) => [
    intro(b, { heading: 'Commissions' }),
    b.place('content.steps', {}),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', { ...enquire, primaryLabel: 'Ask about a commission' })
  ]),
  pageLayout({ id: 'landing', name: 'Landing page', description: 'A focused page for one offer: an opening, the steps, a gallery of the work and one call to action. No shared menu.', category: 'landing', tags: ['landing', 'offer', 'campaign'], showHeader: false, showFooter: false }, (b) => [
    b.place('hero.split', { primaryLabel: 'Enquire', primaryLink: { type: 'anchor', target: 'enquire' }, secondaryLabel: '', image: sampleImage('ph-salt-1') }),
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES.slice(0, 3) }, { variant: { layout: 'grid' } }),
    b.place('content.steps', {}),
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, { anchor: 'enquire' })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      body: [
        '## Who we are',
        'Say who runs this website and how to reach you about this policy.',
        '## What we collect',
        'List what the site collects (messages sent through its forms, for example) and why.',
        '## How long we keep it',
        'Say how long you keep each kind of information, and how someone can ask you to remove theirs.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'blog', name: 'Journal', description: "An introduction, then the latest entries in a list: the site's journal or news page.", category: 'blog', tags: ['blog', 'journal', 'news', 'posts', 'articles'] }, (b) => [
    intro(b, { heading: 'Journal' }),
    b.place('blog.posts', { heading: '', count: 6 }, { variant: { layout: 'standard' } })
  ])
];

