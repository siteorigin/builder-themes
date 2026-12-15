/**
 * Mullion's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are written for the trades the theme serves (photography, architecture, interiors, art) and
 * carry no invented proof: no clients, awards or reviews.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };
const NO_LINK = { type: 'none', target: '' };
const choices = (lines: string) => lines.split('\n').map((label, i) => ({ id: `c${i + 1}`, label, value: label }));
const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];

export const MULLION_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-featured-project',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'opening', 'featured', 'portfolio', 'photographer', 'architect', 'project'],
    description: 'Home page opening for a portfolio: one picture filling the window, a short title cut into its corner and one action',
    variants: { layout: 'cover' },
    props: {
      eyebrow: 'Portrait photography',
      heading: 'Portraits by window light',
      lead: '',
      primaryLabel: 'Enquire about a portrait',
      primaryLink: { type: 'url', target: '/contact/' },
      image: NO_IMAGE,
      captionTitle: 'Project title',
      caption: 'Place, year'
    }
  },
  {
    id: 'hero-split-whole-portrait',
    componentId: 'hero.split',
    keywords: ['home', 'opening', 'hero', 'portrait', 'upright', 'tall', 'whole', 'uncropped', 'crop', 'artwork', 'print', 'caption', 'credit', 'mat'],
    description:
      'Home opening that shows an upright portrait or an artwork whole, never cut, on a mat beside a short title. The caption names the work; set its work link to that project’s entry (entry:<its ID>) so the name leads to its page. A long caption or a photo credit goes in the caption, under the picture, never on it. Keep the picture cut to the window (no mat) and move its Image focus instead when the window should be filled.',
    variants: { layout: 'cover', mat: 'mat' },
    props: {
      eyebrow: 'Portrait photography',
      heading: 'Just after the pose',
      lead: '',
      primaryLabel: 'Enquire about a session',
      primaryLink: { type: 'url', target: '/contact/' },
      image: NO_IMAGE,
      captionTitle: 'Project title',
      captionLink: NO_LINK,
      caption: 'Who or what it shows, where and when. Photograph: name'
    }
  },
  {
    id: 'intro-page-service',
    componentId: 'intro.page',
    keywords: ['intro', 'service', 'inner', 'page', 'about', 'title'],
    description: 'Opening of an inner page: a short title and one sentence',
    props: { eyebrow: '', heading: 'Single-room design', lead: 'One room, done carefully, from the first conversation to the last delivery.', showBreadcrumbs: true }
  },
  {
    id: 'blog-posts-work-grid',
    componentId: 'blog.posts',
    keywords: ['work', 'projects', 'portfolio', 'grid', 'selected', 'recent', 'index', 'six', 'three'],
    description: 'The latest projects from the Work collection as a captioned picture grid; change count to show more or fewer',
    variants: { layout: 'grid' },
    props: { eyebrow: '', heading: 'Recent work', lead: '', collection: 'work', count: 6, columns: '3', imageShape: '3/2', showExcerpt: false, showDate: false, showAuthor: false, showCategories: true, items: [] }
  },
  {
    id: 'blog-posts-three-projects',
    componentId: 'blog.posts',
    keywords: ['three', 'fewer', 'home', 'homepage', 'featured', 'projects'],
    description: 'A home page showing only the three latest projects, in a single row',
    variants: { layout: 'grid' },
    props: { eyebrow: '', heading: 'Selected work', lead: '', collection: 'projects', count: 3, columns: '3', imageShape: '3/2', showExcerpt: false, showDate: false, showAuthor: false, showCategories: true, items: [] }
  },
  {
    id: 'gallery-mixed-sequence',
    componentId: 'media.gallery',
    keywords: ['gallery', 'project', 'sequence', 'portrait', 'landscape', 'photographs', 'pictures', 'captions'],
    description: 'A project told in order: one picture to a row with its caption, portrait and landscape together as given',
    variants: { layout: 'sequence', fit: 'crop' },
    props: {
      eyebrow: '',
      heading: '',
      lead: '',
      images: [
        { id: 'shot-1', image: NO_IMAGE, caption: 'The baker at the shop window, before opening.', action: 'image', link: NO_LINK },
        { id: 'shot-2', image: NO_IMAGE, caption: 'Dough on the bench, shaped by hand.', action: 'image', link: NO_LINK }
      ]
    }
  },
  {
    id: 'gallery-artwork-contained',
    componentId: 'media.gallery',
    keywords: ['artwork', 'artist', 'illustration', 'painting', 'print', 'gallery', 'uncropped', 'whole'],
    description: 'Artwork shown whole on a quiet ground with a medium and size caption',
    variants: { layout: 'grid', fit: 'contain', tone: 'muted' },
    props: {
      eyebrow: '',
      heading: '',
      lead: '',
      images: [
        { id: 'work-1', image: NO_IMAGE, caption: 'Wading Birds, Low Tide, 2026. Gouache and linocut on paper, 42 × 30 cm.', action: 'image', link: NO_LINK },
        { id: 'work-2', image: NO_IMAGE, caption: 'Strata, 2026. Gouache and linocut on paper, 25 × 60 cm.', action: 'image', link: NO_LINK }
      ]
    }
  },
  {
    id: 'steps-process',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'how', 'work', 'approach', 'commission', 'stages'],
    description: 'Four stages of the work, each ending with something to look at and decide',
    props: {
      eyebrow: '',
      heading: 'Process',
      lead: '',
      steps: [
        { id: 'step-1', title: 'Brief', description: 'A visit and a conversation, then a short written brief.' },
        { id: 'step-2', title: 'Concept', description: 'Sketches and a study model to choose between.' },
        { id: 'step-3', title: 'Design', description: 'Drawings and a schedule of materials.' },
        { id: 'step-4', title: 'Delivery', description: 'Visits during the work, until handover.' }
      ],
      actionLabel: '',
      actionLink: NO_LINK
    }
  },
  {
    id: 'services-rows',
    componentId: 'pricing.plans',
    keywords: ['services', 'service', 'rates', 'fees', 'what we do', 'offer', 'sessions'],
    description: 'Three services on ruled rows, each with what it includes and a from-price or a note, not a card grid',
    props: {
      eyebrow: '',
      heading: '',
      lead: '',
      plans: [
        {
          id: 'service-1',
          name: 'Portrait session',
          pricePrefix: 'From',
          price: '£320',
          period: '',
          priceNote: 'Per session',
          description: 'Up to two hours at your home or workplace, for individuals, couples and families.',
          badge: '',
          features: [{ type: 'ul', items: [[{ text: 'A conversation beforehand' }], [{ text: 'Twenty edited pictures in a private gallery' }]] }],
          actionLabel: 'Enquire about a portrait session',
          actionLink: { type: 'url', target: '/contact/' }
        },
        {
          id: 'service-2',
          name: 'Commercial day',
          pricePrefix: 'From',
          price: '£780',
          period: '',
          priceNote: 'Per day',
          description: 'Pictures of your makers, your space and your products.',
          badge: '',
          features: [{ type: 'ul', items: [[{ text: 'A shot list agreed in advance' }], [{ text: 'Licensed for your own use' }]] }],
          actionLabel: 'Enquire about a commercial day',
          actionLink: { type: 'url', target: '/contact/' }
        }
      ]
    }
  },
  {
    id: 'faq-services',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'answers', 'booking', 'services'],
    description: 'The questions people ask before booking, a short heading beside a ruled list',
    props: {
      eyebrow: '',
      heading: 'Questions',
      lead: '',
      items: [
        { id: 'q-1', question: 'How far ahead should I book?', answer: answer('Usually four to six weeks. If you have a date in mind, ask and we will say honestly whether it is possible.') },
        { id: 'q-2', question: 'Where do sessions take place?', answer: answer('Wherever the light and the story are: your home, your workplace or a place that matters to you.') }
      ],
      structuredData: true
    }
  },
  {
    id: 'form-commission-enquiry',
    componentId: 'contact.form',
    keywords: ['contact', 'enquiry', 'commission', 'form', 'artist', 'ask', 'enquire'],
    description: 'A commission enquiry that asks what is wanted, which work it relates to, the size and the timing',
    props: {
      eyebrow: '',
      heading: '',
      lead: '',
      fields: [
        { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
        { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
        { id: 'f-about', label: 'What are you asking about?', name: 'about', type: 'select', required: true, options: choices('A commission\nA work that is available\nSomething else'), placeholder: '' },
        { id: 'f-work', label: 'Which work, if any?', name: 'work', type: 'text', required: false, placeholder: '' },
        { id: 'f-message', label: 'Tell me more', name: 'message', type: 'textarea', required: false, placeholder: '' }
      ],
      endpoint: '',
      accessKey: '',
      submitLabel: 'Send message'
    }
  },
  {
    id: 'cta-enquire',
    componentId: 'cta.banner',
    keywords: ['cta', 'enquire', 'contact', 'book', 'call to action', 'end', 'close'],
    description: 'The one closing band of a page: a line, a sentence and the enquiry action',
    variants: { layout: 'start' },
    props: { eyebrow: '', heading: 'Planning a session?', lead: 'Tell us who or what needs photographing, where, and roughly when.', primaryLabel: 'Enquire about a session', primaryLink: { type: 'url', target: '/contact/' }, secondaryLabel: '' }
  }
];
