/**
 * Tenure's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are written for kinds of firm other than the theme's house business (a financial planner),
 * and offer no proof the owner has not supplied: no clients, results, ratings or credentials, and every regulated
 * fact a bracketed placeholder.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const TENURE_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-accountant',
    componentId: 'hero.split',
    keywords: ['hero', 'home', 'homepage', 'accountant', 'accounting', 'tax', 'practice', 'plaque', 'landing'],
    description: 'Home page plaque for a family accounting practice, standing alone on the deep ground with no picture',
    variants: { tone: 'inverse', layout: 'default' },
    props: {
      eyebrow: 'Accountants for families and small firms',
      heading: 'Your accounts, kept by people who know your name',
      lead: 'We prepare accounts and tax returns for owner-run businesses and the families behind them, and we answer the phone.',
      primaryLabel: 'Book a first meeting',
      primaryLink: '/contact/',
      secondaryLabel: 'What we do',
      secondaryLink: '/services/',
      image: NO_IMAGE,
      moreImages: []
    }
  },
  {
    id: 'hero-split-architect',
    componentId: 'hero.split',
    keywords: ['hero', 'architect', 'architecture', 'studio', 'practice', 'photograph', 'linen'],
    description: 'Opening for a small architecture practice: a photograph of a finished room with a linen plaque at the end',
    variants: { tone: 'muted', layout: 'plaque-end' },
    props: {
      eyebrow: 'Architects',
      heading: 'Houses altered with care, for the people who live in them',
      lead: 'Extensions, conversions and quiet repairs to older homes, from first sketch to the day you move back in.',
      primaryLabel: 'Arrange a site visit',
      primaryLink: '/contact/',
      secondaryLabel: 'See our process',
      secondaryLink: '/process/',
      image: NO_IMAGE,
      moreImages: []
    }
  },
  {
    id: 'content-cycle-property-manager',
    componentId: 'content.cycle',
    keywords: ['cycle', 'process', 'review', 'yearly', 'loop', 'property', 'management', 'maintenance', 'stages'],
    description: 'A yearly maintenance cycle for a property manager, returning to the start',
    variants: { tone: 'muted' },
    props: {
      eyebrow: 'Looking after your building',
      heading: 'The same care, every year',
      lead: 'Buildings need attention on a rhythm. This is the year we plan with every owner.',
      stages: [
        { title: 'Survey', timing: 'Spring', description: 'We walk the building with you and note what needs doing.' },
        { title: 'Budget', timing: 'Early summer', description: 'A written plan of the work and its cost, for owners to agree.' },
        { title: 'Repair', timing: 'Summer and autumn', description: 'We book trusted trades and check the work is done.' },
        { title: 'Report', timing: 'Winter', description: 'What was done, what it cost and what comes next.' }
      ],
      returnLabel: 'Then we walk the building again',
      actionLabel: '',
      actionLink: ''
    }
  },
  {
    id: 'team-directory-clinic',
    componentId: 'team.directory',
    keywords: ['team', 'people', 'directory', 'filter', 'clinic', 'physiotherapy', 'practitioners', 'staff', 'find'],
    description: 'A physiotherapy clinic’s practitioners, filtered by what they treat',
    props: {
      eyebrow: 'Our practitioners',
      heading: 'Find the right practitioner',
      lead: 'Choose what you need help with to see who treats it.',
      filterLabel: 'Treats',
      allLabel: 'Everyone',
      countLabel: 'Showing {count} of {total}',
      people: [
        { name: 'Ruth Okafor', role: 'Clinic lead', focus: 'Back and neck pain, and returning to work', areas: 'Back and neck, Work injuries', portrait: NO_IMAGE, link: '' },
        { name: 'Daniel Moss', role: 'Physiotherapist', focus: 'Running and sports injuries', areas: 'Sports injuries, Knees', portrait: NO_IMAGE, link: '' },
        { name: 'Aiko Tanaka', role: 'Physiotherapist', focus: 'Recovery after surgery', areas: 'After surgery, Knees', portrait: NO_IMAGE, link: '' }
      ]
    }
  },
  {
    id: 'block-disclosure-form',
    componentId: 'block.disclosure',
    keywords: ['disclosure', 'notice', 'form', 'enquiry', 'confidential', 'legal', 'solicitor', 'not a client'],
    description: 'The notice beside a law firm’s enquiry form that sending it makes no client relationship',
    props: {
      label: 'Before you send this form',
      text: 'Sending this form does not make us your solicitors. Please do not include confidential details until we have confirmed we can act for you.',
      linkLabel: 'How we use your details',
      link: '/privacy/'
    }
  },
  {
    id: 'block-disclosure-risk',
    componentId: 'block.disclosure',
    keywords: ['risk', 'warning', 'investment', 'past performance', 'disclaimer', 'notice', 'regulatory'],
    description: 'A risk warning set under a table of investment options',
    variants: { tone: 'muted' },
    props: {
      label: 'Investment risk',
      text: 'The value of investments can fall as well as rise, and you may get back less than you invest. [Replace with the wording your regulator requires.]',
      linkLabel: '',
      link: ''
    }
  },
  {
    id: 'block-registration-insurer',
    componentId: 'block.registration',
    keywords: ['registration', 'regulated', 'authorised', 'licence', 'register', 'number', 'broker', 'verify'],
    description: 'An insurance broker’s registration, with a link to check it, every detail a placeholder',
    props: {
      label: 'Regulatory information',
      statement: '[Firm legal name] is authorised and regulated by [regulator] for insurance distribution.',
      details: [
        { label: 'Register', value: '[Name of the public register]' },
        { label: 'Firm reference number', value: '[number]' }
      ],
      links: [{ label: 'Check the public register', link: '' }]
    }
  }
];
