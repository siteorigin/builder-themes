/** Page starters for Add page. The Builder also uses the first six IDs directly. */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { STUDIO_LAYOUTS } from './studies';
import { NO_LINK, paragraph } from '../kits/common';
import {
  askAboutSite, contact, estuary, featuredProject, gallery, invitation, meadow, muted,
  projectList, projectNotes, proofs, questions, rates
} from './sections';

const intro = (b: ContentBuilder, lead = '', showRule = true) =>
  b.place('intro.page', { heading: '{pageTitle}', lead, showRule });

const studio = (b: ContentBuilder, link = false) => b.place('content.media', {
  eyebrow: '', heading: 'Two people and a long table',
  body: [
    'We work on a few buildings at a time. We both visit the site, then we pull up a chair on either side of this table and draw what we remember.',
    'The first two sketches rarely agree. Laying them side by side tells us what to look for on the next visit.'
  ].join('\n\n'),
  points: [], image: sampleImage('ar-studio-2'),
  ...(link ? { actionLabel: 'Meet the practice', actionLink: pageLink('about') } : {})
}, { variant: { layout: 'media-end' } });

const team = (b: ContentBuilder, layout: 'list' | 'default') => b.place('team.grid', {
  eyebrow: '', heading: 'Who you’ll work with', lead: '',
  people: [
    { portrait: sampleImage('ar-person-1'), name: 'Ines Calder', role: 'Architect, founder', bio: 'Leads design and the first conversation with every client.', link: NO_LINK },
    { portrait: sampleImage('ar-person-2'), name: 'Tomas Wren', role: 'Architect', bio: 'Draws the details and works with builders on site.', link: NO_LINK }
  ]
}, { variant: { tone: 'muted', layout } });

export const MULLION_LAYOUTS: PageLayout[] = [
  pageLayout({
    id: 'intro', name: 'Page introduction', category: 'other', tags: ['blank', 'simple', 'title'],
    description: 'The page title on its own, ready for the sections you add.'
  }, (b) => [intro(b)]),
  pageLayout({
    id: 'services', name: 'Services', category: 'services', tags: ['services', 'photography', 'what we do', 'rates'],
    description: 'Three kinds of work, each with a picture, a price and a list of what’s included.'
  }, (b) => [
    intro(b, 'One bag for a portrait. A hallway full of cases for a day on location.'),
    rates(b, true),
    invitation(b, 'Have a different job in mind?', 'Tell me what the pictures are for, where you are and when you need them.', 'Ask about a shoot')
  ]),
  pageLayout({
    id: 'about', name: 'About', category: 'about', tags: ['about', 'story', 'team', 'who we are'],
    description: 'A short story beside a photograph of the studio, with portraits and short biographies below.'
  }, (b) => [intro(b), studio(b), team(b, 'default')]),
  pageLayout({
    id: 'contact', name: 'Contact', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'],
    description: 'Direct contact details and an enquiry form with a privacy note, side by side.'
  }, (b) => [intro(b), contact(b)]),
  pageLayout({
    id: 'pricing', name: 'Pricing', category: 'pricing', tags: ['pricing', 'rates', 'fees', 'prices'],
    description: 'A ruled price list followed by three open answers about expenses, estimates and usage.'
  }, (b) => [
    intro(b, 'The fee covers the shoot, editing and a private online gallery.', false),
    rates(b, false),
    b.place('faq.list', {
      eyebrow: '', heading: 'Questions about fees', lead: '',
      items: questions([
        ['What about travel?', 'I list travel and any overnight stay separately in the estimate. You see both before we book a date.'],
        ['What if we need more time?', 'We can agree an extra hour or a second visit. I’ll give you the cost before we extend the shoot.'],
        ['Can we publish the pictures?', 'Tell me where they’ll appear. I’ll include the agreed uses in the estimate and quote separately for any later ones.']
      ])
    }, { variant: { layout: 'columns', tone: 'muted' } })
  ]),
  pageLayout({
    id: 'faq', name: 'Questions', category: 'faq', tags: ['faq', 'questions', 'answers', 'help', 'sessions'],
    description: 'Questions about a portrait session beside a studio photograph. Open one answer at a time.'
  }, (b) => [
    intro(b),
    b.place('faq.list', {
      eyebrow: '', heading: '', lead: '', openFirst: true, singleOpen: true,
      image: sampleImage('ph-window'), caption: 'The chair by the studio window.'
    }, { variant: { layout: 'picture' } })
  ]),

  pageLayout({
    id: 'home-work', name: 'Home with featured work', category: 'home', tags: ['home', 'portfolio', 'work', 'projects', 'architecture'],
    description: 'One large project, a sequence from the projects collection, the studio and a way to enquire.'
  }, (b) => [
    featuredProject(b), projectList(b, 'Recent work', 'sequence'), studio(b, true), askAboutSite(b)
  ]),
  pageLayout({
    id: 'home-gallery', name: 'Home with gallery', category: 'home', tags: ['home', 'gallery', 'photography', 'art', 'few projects'],
    description: 'A short introduction and four captioned pictures arranged across the page. Works without a collection.'
  }, (b) => [
    b.place('hero.centered', {
      eyebrow: 'Photographs by {siteName}', heading: 'A day on the estuary',
      lead: 'The same stretch of water, from the first hint of light until the tide took my footprints away.',
      primaryLabel: 'See more work', primaryLink: pageLink('work'), note: ''
    }, { variant: { layout: 'start' } }),
    b.place('media.gallery', { images: estuary }, { variant: { layout: 'staggered' } }),
    invitation(b, 'A print for your wall', 'Send the caption and the space you have in mind. I’ll suggest a paper size and a border.', 'Ask about a print')
  ]),
  pageLayout({
    id: 'work', name: 'Work', category: 'portfolio', tags: ['work', 'portfolio', 'projects', 'index'],
    description: 'A collection of projects in rows of one height. Every picture keeps its proportions.'
  }, (b) => [intro(b), projectList(b, ''), askAboutSite(b)]),
  pageLayout({
    id: 'project', name: 'Project', category: 'portfolio', tags: ['project', 'case study', 'portfolio', 'architecture'],
    description: 'A single project with captioned views, a short account and a column of facts. Works without a collection.'
  }, (b) => [
    intro(b, 'A timber house one room deep, low in its meadow.'),
    b.place('media.gallery', { images: meadow }, { variant: { layout: 'sequence', fit: 'contain' } }),
    projectNotes(b), askAboutSite(b)
  ]),
  ...STUDIO_LAYOUTS,
  pageLayout({
    id: 'process', name: 'Process', category: 'services', tags: ['process', 'how we work', 'steps', 'interior design'],
    description: 'A room in progress followed by the stages of the job and an invitation to arrange a visit.'
  }, (b) => [
    b.place('intro.page', {
      heading: '{pageTitle}', lead: 'We try the room at full size before we order the first board.',
      image: sampleImage('in-wall-3'), caption: 'A shelf, a seat and a lamp in chalk and tape.'
    }, { variant: { layout: 'picture' } }),
    b.place('content.steps', { eyebrow: '', heading: 'From a visit to a finished room' }),
    invitation(b, 'Which room comes first?', 'A photograph and a few lines about what needs to stay will help us plan the visit.', 'Arrange a visit')
  ]),
  pageLayout({
    id: 'practice', name: 'Practice', category: 'team', tags: ['practice', 'studio', 'team', 'people', 'about'],
    description: 'A statement from the practice, followed by a directory of people and a project enquiry.'
  }, (b) => [
    intro(b, 'A small architecture practice working on houses, extensions and village buildings.'),
    b.place('content.text', {
      eyebrow: '', heading: 'What stays',
      body: 'We ask you to take us through the house on an ordinary day. Where do you stop? What works so well you never think about it?\n\nA view from the sink or a step wide enough to sit on can decide the position of a whole room. We mark those places on the first drawing.'
    }),
    team(b, 'list'), askAboutSite(b, 'default')
  ]),
  pageLayout({
    id: 'commissions', name: 'Commissions', category: 'services', tags: ['commissions', 'artist', 'illustration', 'custom work'],
    description: 'Follow a print through four stages, answer questions about the process and invite a brief.'
  }, (b) => [
    intro(b, 'A place you know, cut into lino and finished in gouache.'),
    proofs(b),
    b.place('faq.list', {
      eyebrow: '', heading: 'Before I cut the block', lead: '',
      items: questions([
        ['Can you work from a photograph?', 'Yes. Send a view of the whole place and one of a detail you remember. Tell me what drew you to it.'],
        ['When can I ask for changes?', 'The pencil drawing is the time to change the composition. Once I’ve cut the block I can still vary the ink and the painted details.'],
        ['Can I order two copies?', 'Let me know before I print. I can pull a second impression from the same block. The painted passages will differ a little.']
      ])
    }, muted),
    invitation(b, 'Which place would you choose?', 'Tell me what you remember about it and where the print will hang.', 'Ask about a commission', 'default')
  ]),
  pageLayout({
    id: 'landing', name: 'Portrait session', category: 'landing', tags: ['landing', 'offer', 'campaign', 'photographer', 'portraits'],
    description: 'A single offer without the site menu. The opening action leads straight to the session form.',
    showHeader: false, showFooter: false
  }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Portrait sessions', heading: 'An afternoon where you work',
      lead: 'Pictures of people who make things, taken at their own bench in the light that’s there.',
      image: sampleImage('ph-salt-1'), captionTitle: 'Salt and Flour', caption: 'Between batches',
      primaryLabel: 'Ask about a date', primaryLink: { type: 'anchor', target: 'enquire' }
    }),
    b.place('media.gallery', { images: gallery([
      ['ph-salt-2', 'The first fold at the window.'], ['ph-salt-3', 'Two loaves into the oven.']
    ]) }, { variant: { layout: 'sequence' } }),
    b.place('content.steps', {
      eyebrow: '', heading: 'How the session works', lead: '',
      steps: [
        { title: 'Choose a task', description: 'Tell me what you’ll be making. We’ll pick a time when the work and the light are both right.' },
        { title: 'Carry on working', description: 'I’ll photograph your hands, your tools and the space. We’ll pause for a portrait when there’s a natural break.' },
        { title: 'Choose the pictures', description: 'I’ll send a private gallery where you can mark your favourites and request prints.' }
      ]
    }, muted),
    b.place('contact.form', {
      eyebrow: '', heading: 'Ask about a date', lead: 'Tell me where you work and when I could join you.',
      formName: 'portrait-session', endpoint: '', accessKey: '', submitLabel: 'Send a session enquiry',
      fields: [
        { label: 'Name', name: 'name', type: 'text', required: true },
        { label: 'Email', name: 'email', type: 'email', required: true },
        { label: 'Preferred date', name: 'date', type: 'date', required: false },
        { label: 'Your work and location', name: 'message', type: 'textarea', required: true }
      ],
      privacyNotice: paragraph('I’ll use these details to reply about your portrait session and agree a date.')
    }, { anchor: 'enquire' })
  ]),
  pageLayout({
    id: 'legal', name: 'Policy', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal'],
    description: 'A policy in one reading column with short subheadings. Adapt the sample to your own practice.'
  }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '', heading: 'Privacy at {siteName}',
      body: [
        'You can write to us through the contact page with any question about this policy.',
        '### What we collect',
        'When you send an enquiry we receive your name, your email address and the details you give us. We use them to answer you.',
        '### How long we keep it',
        'We keep the message for the duration of our conversation. You can write to us to ask for a copy or to have it removed.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({
    id: 'blog', name: 'Journal', category: 'blog', tags: ['blog', 'journal', 'news', 'posts', 'articles'],
    description: 'Journal entries in a single reading column with dates and excerpts.'
  }, (b) => [
    intro(b),
    b.place('blog.posts', {
      heading: '', headingLevel: 'h1', count: 6, showExcerpt: true, imageFit: 'contain',
      emptyNote: 'Field notes, drawings and short essays from the studio will appear here.'
    }, { variant: { layout: 'standard' } })
  ])
];
