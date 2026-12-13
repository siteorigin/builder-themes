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
import { enquiry, NO_LINK, OPENING, PEOPLE } from '../kits/common';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

/** A short account of a studio, beside a picture of where it works. */
const STORY = {
  heading: 'Two people and a long table',
  body: ['We started the studio to work on a few things at once and know each of them well. The same people who visit at the start draw the work and see it finished.', 'Most projects begin with an afternoon on site and a page of notes.'].join('\n\n'),
  points: [],
  image: sampleImage('ar-studio-2')
};

const muted = { variant: { tone: 'muted' } };

/** The sections' buttons: each with its label and natural page, so a site without that page gets no link and no label. */
const enquire = { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' };

/** Four sample pictures and their captions, for the pages that show a gallery. */
const PICTURES = [
  { image: sampleImage('ph-estuary-1'), caption: 'First light, low tide.', action: 'image' },
  { image: sampleImage('ar-long-1'), caption: 'A long house in a meadow.', action: 'image' },
  { image: sampleImage('in-kitchen-1'), caption: 'A kitchen in one oak.', action: 'image' },
  { image: sampleImage('ac-tide-1'), caption: 'Gouache and linocut on paper.', action: 'image' }
];

/** One project told in three pictures, and the facts beside its text. */
const PROJECT = [
  { image: sampleImage('ar-long-1'), caption: 'From the meadow, at dusk.', action: 'image' },
  { image: sampleImage('ar-long-2'), caption: 'The long room and its west window.', action: 'image' },
  { image: sampleImage('ar-model'), caption: 'The first study model.', action: 'image' }
];
const FACTS = [
  { id: 'f-1', label: 'Status', value: 'Concept study, unbuilt', link: NO_LINK },
  { id: 'f-2', label: 'Year', value: '2026', link: NO_LINK },
  { id: 'f-3', label: 'Site', value: 'Sloping meadow, edge of a village', link: NO_LINK },
  { id: 'f-4', label: 'Materials', value: 'Larch, lime plaster, zinc', link: NO_LINK }
];

export const MULLION_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, services on ruled rows with what each includes, and a way to ask.', category: 'services', tags: ['services', 'what we do', 'rates'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '' }),
    b.place('cta.banner', enquire, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, a portrait beside your story, and the people.', category: 'about', tags: ['about', 'story', 'team', 'who we are'] }, (b) => [
    intro(b),
    b.place('content.media', { ...STORY, eyebrow: '', actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('team.grid', { lead: '', people: PEOPLE }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, then the ways to write directly beside an enquiry form that asks what is wanted and when.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    // The form is not connected to any form service until the author connects it.
    enquiry(b, { heading: 'Write directly' }, { heading: 'Tell us what you have in mind' })
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, services with their prices on ruled rows, and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'rates', 'fees', 'prices'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '' }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about fees' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '', heading: '' })]),

  // Home pages.
  pageLayout({ id: 'home-work', name: 'Home: work first', description: 'A featured project opening the page, the latest work from a collection of projects hung by the shape of each picture, a short note about you and a way to enquire.', category: 'home', tags: ['home', 'portfolio', 'work', 'projects', 'photography', 'architecture'] }, (b) => [
    b.place('hero.split', { ...OPENING, primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: 'See the work', secondaryLink: pageLink('work') }),
    b.place('blog.posts', { eyebrow: '', heading: 'Recent work', lead: '', collection: '@collection:projects', count: 6, columns: '3', imageShape: 'auto', showExcerpt: false, showDate: false, showAuthor: false }, { variant: { layout: 'sequence' } }),
    b.place('content.media', { ...STORY, eyebrow: 'About', actionLabel: 'About', actionLink: pageLink('about'), linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('cta.banner', enquire)
  ]),
  pageLayout({ id: 'home-gallery', name: 'Home: gallery', description: 'A staggered gallery of the best pictures with captions, a short introduction and a call to action. For a site with few projects.', category: 'home', tags: ['home', 'gallery', 'photography', 'art', 'few projects'] }, (b) => [
    b.place('hero.centered', { primaryLabel: 'Enquire', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'start' } }),
    b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PICTURES }, { variant: { layout: 'staggered' } }),
    b.place('cta.banner', enquire, muted)
  ]),

  // Other kinds of page.
  pageLayout({ id: 'work', name: 'Work', description: 'An introduction and the projects from a collection in rows of one height, every picture whole. A site whose projects have an index of their own links to it instead.', category: 'portfolio', tags: ['work', 'portfolio', 'projects', 'index'] }, (b) => [
    intro(b, { heading: 'Work' }),
    b.place('blog.posts', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', collection: '@collection:projects', count: 12, columns: '3', imageShape: 'auto', showExcerpt: false, showDate: false, showAuthor: false }, { variant: { layout: 'masonry' } }),
    b.place('cta.banner', enquire, muted)
  ]),
  pageLayout({ id: 'project', name: 'Project', description: 'One project as a page: its title and one line, a sequence of pictures with captions, the text beside its facts, and a way to enquire. Used by hand where a project has no collection entry.', category: 'portfolio', tags: ['project', 'case study', 'portfolio', 'photography', 'architecture'] }, (b) => {
    const text = b.place('content.text', { eyebrow: '', heading: '', body: ['A house for a family who had walked the meadow for years before they thought of building on it. It sits low along the hedge line, so the view from the lane is still grass and trees.', 'One roof covers everything. The rooms follow the sun from the kitchen in the east to the long window in the west.'].join('\n\n') }, { variant: { layout: 'stacked' } });
    const facts = b.place('block.facts', { items: FACTS });
    return [
      intro(b, { eyebrow: 'House', lead: 'A long timber house, low in its meadow.' }),
      b.place('media.gallery', { eyebrow: '', heading: '', lead: '', images: PROJECT }, { variant: { layout: 'sequence' } }),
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
    b.place('team.grid', { lead: '', people: PEOPLE }, muted),
    b.place('cta.banner', enquire)
  ]),
  pageLayout({ id: 'commissions', name: 'Commissions', description: 'An introduction, how a commission goes step by step, the questions people ask and a way to ask.', category: 'services', tags: ['commissions', 'artist', 'illustration', 'custom work'] }, (b) => [
    intro(b, { heading: 'Commissions' }),
    b.place('content.steps', {}),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', { ...enquire, primaryLabel: 'Ask about a commission' })
  ]),
  pageLayout({ id: 'landing', name: 'Landing page', description: 'A focused page for one offer: an opening, the steps, a gallery of the work and one call to action. No shared menu.', category: 'landing', tags: ['landing', 'offer', 'campaign'], showHeader: false, showFooter: false }, (b) => [
    b.place('hero.split', { primaryLabel: 'Enquire', primaryLink: { type: 'anchor', target: 'enquire' }, secondaryLabel: '', eyebrow: 'Portrait sessions', heading: 'An afternoon where you work', lead: 'Pictures of people who make things, taken at their own bench in the light that is there.', image: sampleImage('ph-salt-1'), captionTitle: 'Salt and Flour', caption: 'A baker between batches' }),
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
        '### Who we are',
        'This website is run by the studio named at the top of the page. For any question about this policy, write to the address on the contact page.',
        '### What we collect',
        'When you send a message through a form here, we receive your name, your email address and what you wrote. We use them to reply to you.',
        '### How long we keep it',
        'We keep a message for as long as the conversation it belongs to. Write to us at any time to have yours removed.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'blog', name: 'Journal', description: "An introduction, then the latest entries in a list: the site's journal or news page.", category: 'blog', tags: ['blog', 'journal', 'news', 'posts', 'articles'] }, (b) => [
    intro(b, { heading: 'Journal' }),
    b.place('blog.posts', { heading: '', headingLevel: 'h1', count: 6 }, { variant: { layout: 'standard' } })
  ])
];

