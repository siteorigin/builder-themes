/**
 * Rondo's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They cover Rondo's own kinds of site (studios, designers, film, events) and others the theme can
 * carry, and state no proof: no clients, awards, ratings or results.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const RONDO_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-branding-studio',
    componentId: 'hero.split',
    keywords: ['hero', 'home', 'homepage', 'branding', 'brand', 'identity', 'studio', 'agency', 'design', 'landing'],
    description: 'Home opening for a brand identity studio: a big statement, a standfirst and one picture',
    props: {
      eyebrow: 'Brand identity studio',
      heading: 'Identities with a point of view',
      lead: 'We help small organisations work out what they stand for, then draw it so it holds up on a shopfront, a screen and a paper bag.',
      primaryLabel: 'Start a project',
      primaryLink: '/start/',
      secondaryLabel: 'See the work',
      secondaryLink: '/work/',
      image: NO_IMAGE
    }
  },
  {
    id: 'hero-centered-designer',
    componentId: 'hero.centered',
    keywords: ['hero', 'designer', 'freelance', 'portfolio', 'personal', 'independent', 'text', 'statement'],
    description: 'A type-only opening for an independent designer, with availability stated in plain words',
    variant: 'brand',
    props: {
      eyebrow: 'Independent designer',
      heading: 'Identity and editorial design for small publishers',
      lead: 'One designer from first call to final files.',
      primaryLabel: 'Discuss a project',
      primaryLink: '/contact/',
      secondaryLabel: 'Selected work',
      secondaryLink: '/work/',
      note: 'Taking on new projects from March.'
    }
  },
  {
    id: 'hero-screenshot-work-first',
    componentId: 'hero.screenshot',
    keywords: ['hero', 'work', 'project', 'case study', 'selected', 'portfolio', 'film', 'video', 'reel', 'poster'],
    description: 'A work-first opening: the heading over one wide selected project with a caption',
    props: {
      eyebrow: 'Film and video production',
      heading: 'Films made quietly, finished carefully',
      lead: 'A small production studio for documentary and brand films.',
      primaryLabel: 'Send a production brief',
      primaryLink: '/contact/',
      secondaryLabel: 'Watch the reel',
      secondaryLink: '/reel/',
      image: NO_IMAGE,
      frameTitle: 'The Last Ferry · documentary',
      caption: 'A still from a fictional demonstration project.'
    }
  },
  {
    id: 'features-grid-services-ruled',
    componentId: 'features.grid',
    keywords: ['services', 'offer', 'what we do', 'capabilities', 'features', 'list', 'agency', 'marketing'],
    description: 'Three services as a ruled, numbered list, each with a short line on what is delivered',
    props: {
      eyebrow: 'Services',
      heading: 'What we make',
      lead: 'Each service stands alone or sits inside a longer project.',
      items: [
        { icon: 'compass', title: 'Brand strategy', description: 'A written position, a voice and a short list of things we will not do, agreed before any drawing starts.' },
        { icon: 'pen', title: 'Identity design', description: 'A mark, type, colour and the rules for using them, drawn for the places the brand actually appears.' },
        { icon: 'layout', title: 'Websites', description: 'A site designed and built to say the same thing the identity does, with pages you can edit yourself.' }
      ]
    }
  },
  {
    id: 'steps-process-four',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'how we work', 'stages', 'method', 'timeline', 'workflow'],
    description: 'A four-stage working process, one line each',
    props: {
      eyebrow: 'How we work',
      heading: 'Four stages, each with something to look at',
      lead: 'You see work at the end of every stage and decide whether to go on.',
      steps: [
        { icon: 'search', title: 'Listen', description: 'A working session and a written brief that says what the project is for.' },
        { icon: 'compass', title: 'Decide', description: 'Two or three routes, with the reasoning, so the choice is yours.' },
        { icon: 'pen', title: 'Make', description: 'The chosen route drawn out and tried in the places it will live.' },
        { icon: 'check', title: 'Hand over', description: 'Files, guidelines and a short call so your team can carry it on.' }
      ]
    }
  },
  {
    id: 'faq-planning-practical',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'wedding', 'event', 'planning', 'practical', 'enquiry'],
    description: 'Practical questions an events planner is asked before an enquiry',
    props: {
      eyebrow: 'Practical questions',
      heading: 'Before you enquire',
      lead: 'The things people ask first.',
      items: [
        { question: 'Do you only plan weddings?', answer: 'Mostly, but we also plan anniversaries, naming days and private dinners of up to eighty guests.' },
        { question: 'Can we enquire before we have a date?', answer: 'Yes. A season and a rough guest count is enough to start a conversation.' },
        { question: 'How are your fees set?', answer: 'Each package has a starting fee. The guest count, the number of days and how much needs sourcing move it, and we say so in writing before you commit.' }
      ]
    }
  },
  {
    id: 'pricing-packages-from',
    componentId: 'pricing.plans',
    keywords: ['pricing', 'packages', 'plans', 'prices', 'fees', 'wedding', 'planner', 'from'],
    description: 'Three named packages with starting prices and what moves the price',
    props: {
      eyebrow: 'Packages',
      heading: 'Three ways to work together',
      lead: 'Prices are starting points. The guest count and the number of days move them.',
      plans: [
        { name: 'On the day', price: 'From $1,800', period: '', description: 'For couples who have planned it and want it run well.', badge: '', features: ['A planning call six weeks out', 'A written running order', 'Supplier briefing', 'Full day coordination'], actionLabel: 'Ask about this', actionLink: '/enquire/' },
        { name: 'Partly planned', price: 'From $4,200', period: '', description: 'Design and supplier guidance for the parts you want help with.', badge: 'Most asked about', features: ['Everything in On the day', 'Design direction and a mood file', 'Supplier shortlist and visits', 'Monthly check-ins'], actionLabel: 'Ask about this', actionLink: '/enquire/' },
        { name: 'Fully planned', price: 'From $7,500', period: '', description: 'We take it from first idea to the last tidy-up.', badge: '', features: ['Everything in Partly planned', 'Budget and timeline kept for you', 'Guest and travel logistics', 'Two planners on the day'], actionLabel: 'Ask about this', actionLink: '/enquire/' }
      ]
    }
  },
  {
    id: 'team-grid-studio-people',
    componentId: 'team.grid',
    keywords: ['team', 'people', 'about', 'staff', 'studio', 'who we are', 'credits'],
    description: 'Two or three people in a studio, with a plain line about what each does',
    props: {
      eyebrow: 'The studio',
      heading: 'Who you will work with',
      lead: 'A small team where the person you meet is the person doing the work.',
      people: [
        { name: 'Maya Lindqvist', role: 'Creative director', bio: 'Leads every identity project and draws most of the marks.' },
        { name: 'Tomas Adeyemi', role: 'Strategy lead', bio: 'Runs the listening sessions and writes the brief everyone works from.' }
      ]
    }
  },
  {
    id: 'cta-banner-discovery',
    componentId: 'cta.banner',
    keywords: ['cta', 'call to action', 'contact', 'discovery', 'book', 'enquire', 'closing'],
    description: 'A closing invitation with one action, for a service business',
    props: {
      eyebrow: 'Next step',
      heading: 'Tell us what you are making',
      lead: 'A twenty-minute call, no slides. We say whether we are the right studio, and if not, who might be.',
      primaryLabel: 'Book a discovery call',
      primaryLink: '/contact/',
      secondaryLabel: '',
      secondaryLink: null
    }
  },
  {
    id: 'blog-posts-selected-work',
    componentId: 'blog.posts',
    keywords: ['work', 'projects', 'portfolio', 'case studies', 'selected', 'grid', 'index'],
    description: 'Selected work as a numbered, ruled project index with no thumbnails',
    variant: 'text',
    props: { eyebrow: 'Selected work', heading: 'Recent projects', count: 4, showExcerpt: false, showAuthor: false }
  },
  {
    id: 'contact-form-brief',
    componentId: 'contact.form',
    keywords: ['contact', 'brief', 'enquiry', 'form', 'start a project', 'quote'],
    description: 'A short project brief form with the email and next step on a solid field beside it, not connected to any form service until the owner connects one',
    props: {
      eyebrow: 'Start a project',
      heading: 'Send us a short brief',
      lead: 'A few lines is enough: who you are, what you need and roughly when.',
      endpoint: '',
      accessKey: '',
      directHeading: 'Rather write directly?',
      details: [
        { label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
        { label: 'What happens next', value: 'Questions about the brief, or a suggested first call', link: { type: 'none', target: '' } }
      ],
      actionNote: 'We reply within three working days.',
      submitLabel: 'Send the brief',
      successMessage: 'Thank you. Your brief is with us and we will reply within three working days.',
      errorMessage: 'We could not confirm that your brief arrived. Try again in a moment, or email us.'
    }
  },
  {
    id: 'stats-row-sample-labels',
    componentId: 'stats.row',
    keywords: ['stats', 'numbers', 'facts', 'figures', 'about'],
    description: 'Facts about how a studio works that are true by construction, never performance claims',
    props: {
      eyebrow: 'How we work',
      heading: 'A small studio on purpose',
      items: [
        { value: '4', unit: '', label: 'Stages per project', context: 'Listen, decide, make, hand over' },
        { value: '2', unit: '', label: 'Routes shown', context: 'You choose before we draw further' },
        { value: '1', unit: '', label: 'Person you deal with', context: 'From first call to handover' }
      ],
      note: ''
    }
  },
  {
    id: 'content-media-studio-story',
    componentId: 'content.media',
    keywords: ['about', 'story', 'studio', 'values', 'media', 'text and image'],
    description: 'A short studio story beside a picture, with three plain commitments',
    variant: 'media-end',
    props: {
      eyebrow: 'The studio',
      heading: 'Small on purpose',
      body: ['We take on a handful of projects a year so the person you meet is the person who draws. We would rather say no early than do something half well.'],
      points: [{ text: 'One lead designer per project' }, { text: 'A written brief before any drawing' }, { text: 'Files you own, handed over cleanly' }],
      image: NO_IMAGE,
      actionLabel: '',
      linkLabel: ''
    }
  }
];
