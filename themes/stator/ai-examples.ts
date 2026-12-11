/**
 * Stator's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are written for software products of several kinds (a team tool, an AI assistant, a phone
 * app, a developer tool), with invented names, no invented proof and no figures presented as results.
 */
import type { AiExample } from '@catalogue/pack';

const NO_IMAGE = { assetId: null, alt: '' };

export const STATOR_EXAMPLES: AiExample[] = [
  {
    id: 'hero-screenshot-team-tool',
    componentId: 'hero.screenshot',
    keywords: ['hero', 'home', 'homepage', 'saas', 'software', 'app', 'product', 'dashboard', 'screenshot', 'landing', 'team', 'project'],
    description: 'Home page opening for a team software product, with the product in a frame under the headline',
    props: {
      eyebrow: 'Shift planning for small teams',
      heading: 'Plan the rota. See who is on.',
      lead: 'Build a week of shifts, let people swap them and see gaps before they happen.',
      primaryLabel: 'See pricing',
      primaryLink: '/pricing/',
      secondaryLabel: 'Tour the features',
      secondaryLink: '/features/',
      image: NO_IMAGE,
      frameTitle: 'Rota, week 12',
      caption: 'A rota with invented sample shifts.'
    }
  },
  {
    id: 'hero-install-cli',
    componentId: 'hero.install',
    keywords: ['hero', 'install', 'cli', 'command', 'developer', 'terminal', 'open source', 'package', 'npm', 'tool', 'home', 'landing'],
    description: 'Opening section for a command line tool: what it does and the install command to copy',
    props: {
      eyebrow: 'A command line tool',
      heading: 'Find the files you never use',
      lead: 'Scans a project and lists the files nothing imports, so you can delete them with confidence.',
      commands: [
        { label: 'npm', command: 'npm install -g example-cli' },
        { label: 'curl', command: 'curl -fsSL https://example.com/install.sh | sh' }
      ],
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      note: 'Example commands: replace them with your own.',
      primaryLabel: 'Get started',
      primaryLink: '/getting-started/',
      secondaryLabel: 'Read the docs',
      secondaryLink: '/docs/',
      image: NO_IMAGE,
      frameTitle: '',
      caption: ''
    }
  },
  {
    id: 'hero-device-notes-app',
    componentId: 'hero.device',
    keywords: ['hero', 'mobile', 'app', 'phone', 'ios', 'android', 'download', 'store', 'home', 'landing'],
    description: 'Opening section for a phone app: the app on a phone (its screens added in the editor), with store buttons for the platforms it is on',
    props: {
      eyebrow: 'A habit tracker',
      heading: 'Small habits, tracked in a tap',
      lead: 'Add a habit, tick it off each day and see the run you are on.',
      stores: [{ platform: 'ios', label: 'Download for iPhone', link: '/download/' }],
      storesNote: 'Needs iOS 16.',
      image: NO_IMAGE,
      imageSecondary: NO_IMAGE,
      caption: ''
    }
  },
  {
    id: 'features-alternating-walkthrough',
    componentId: 'features.alternating',
    keywords: ['features', 'walkthrough', 'tour', 'product', 'screens', 'benefits', 'how it works', 'saas', 'app'],
    description: 'Three product screens, each beside a short explanation',
    variant: 'default',
    props: {
      eyebrow: 'What it does',
      heading: 'Three screens you will use every day',
      lead: 'Each one answers a question the team asks all the time.',
      items: [
        { eyebrow: 'Rota', title: 'Who is working when', text: 'A week of shifts at a glance, with gaps marked.', image: NO_IMAGE, linkLabel: '', link: { type: 'none', target: '' } },
        { eyebrow: 'Swaps', title: 'Swap a shift without a message chain', text: 'Offer a shift, someone takes it, a manager approves.', image: NO_IMAGE, linkLabel: '', link: { type: 'none', target: '' } },
        { eyebrow: 'Hours', title: 'Hours ready for payroll', text: 'Totals for each person, exported as a spreadsheet.', image: NO_IMAGE, linkLabel: '', link: { type: 'none', target: '' } }
      ]
    }
  },
  {
    id: 'pricing-compare-three-plans',
    componentId: 'pricing.compare',
    keywords: ['pricing', 'plans', 'compare', 'comparison', 'table', 'features', 'tiers', 'subscription', 'saas'],
    description: 'Three plans in a comparison table with the recommended plan marked',
    variant: 'muted',
    props: {
      eyebrow: 'Compare',
      heading: 'What each plan includes',
      planOne: { name: 'Free', price: '$0', period: 'per month', actionLabel: 'Start free', actionLink: '/contact/' },
      planTwo: { name: 'Team', price: '$12', period: 'per member, per month', actionLabel: 'Start trial', actionLink: '/contact/' },
      planThree: { name: 'Business', price: '$24', period: 'per member, per month', actionLabel: 'Talk to us', actionLink: '/contact/' },
      planFour: { name: '', price: '', period: '', actionLabel: '', actionLink: { type: 'none', target: '' } },
      highlightLabel: 'Recommended',
      features: [
        { feature: 'Members', detail: '', one: 'text', oneNote: 'Up to 3', two: 'text', twoNote: 'Unlimited', three: 'text', threeNote: 'Unlimited', four: 'text', fourNote: '' },
        { feature: 'Reports', detail: '', one: 'excluded', oneNote: '', two: 'included', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' },
        { feature: 'Single sign-on', detail: '', one: 'excluded', oneNote: '', two: 'excluded', twoNote: '', three: 'included', threeNote: '', four: 'text', fourNote: '' }
      ],
      note: 'Placeholder plans and prices.'
    }
  },
  {
    id: 'demo-example-ai-output',
    componentId: 'demo.example',
    keywords: ['example', 'demo', 'ai', 'assistant', 'output', 'input', 'prompt', 'sample', 'draft', 'result'],
    description: 'A labelled static example: an input and the output it gave, with where the example comes from',
    props: {
      eyebrow: 'An example',
      heading: 'What a summary looks like',
      lead: 'The input on the left and the summary it produced on the right.',
      exampleLabel: 'Static example',
      provenance: 'Written by hand to show the format. Not a live result.',
      inputLabel: 'Input',
      input: 'Meeting notes: moved the review to Thursday. Priya shares the draft by Tuesday. Budget question still open.',
      outputLabel: 'Summary',
      output: [{ type: 'p', spans: [{ text: 'The review moves to Thursday. Priya shares the draft by Tuesday. The budget question is still open.' }] }],
      moreLabel: '',
      note: ''
    }
  },
  {
    id: 'code-block-install',
    componentId: 'code.block',
    keywords: ['code', 'command', 'terminal', 'snippet', 'install', 'config', 'developer', 'docs', 'documentation'],
    description: 'A block of code with a file name, a language label and a copy button',
    props: { title: 'config.toml', language: 'toml', code: 'name = "example"\nenabled = true', showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' }
  },
  {
    id: 'block-stores-ios-only',
    componentId: 'block.stores',
    keywords: ['download', 'app', 'store', 'ios', 'android', 'mobile', 'get the app'],
    description: 'Store buttons for the platforms an app is on: only a linked platform is shown',
    props: { stores: [{ platform: 'ios', label: 'Download for iPhone', link: '/download/' }], note: 'Needs iOS 16.' }
  },
  {
    id: 'steps-week',
    componentId: 'content.steps',
    keywords: ['steps', 'how it works', 'process', 'getting started', 'workflow', 'onboarding'],
    description: 'Three numbered steps for getting started',
    variant: 'muted',
    props: {
      eyebrow: 'Getting started',
      heading: 'From sign-up to your first report',
      steps: [
        { icon: 'users', title: 'Add your team', description: 'Invite people by email. They join in a minute.' },
        { icon: 'calendar', title: 'Build the first week', description: 'Add shifts by hand or copy last week.' },
        { icon: 'circle-check', title: 'Publish it', description: 'People are told when a shift is theirs.' }
      ]
    }
  },
  {
    id: 'faq-product',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'answers', 'help', 'pricing', 'trial', 'support'],
    description: 'Questions people ask before they start',
    props: {
      eyebrow: 'Questions',
      heading: 'Before you start',
      items: [
        { question: 'Is there a free plan?', answer: [{ type: 'p', spans: [{ text: 'Yes. It is free for up to three members.' }] }] },
        { question: 'Can I export my data?', answer: [{ type: 'p', spans: [{ text: 'Yes. Export everything as a spreadsheet at any time.' }] }] }
      ]
    }
  },
  {
    id: 'cta-banner-trial',
    componentId: 'cta.banner',
    keywords: ['cta', 'call to action', 'trial', 'signup', 'sign up', 'start', 'banner', 'footer'],
    description: 'A closing call to action on a dark ground',
    variant: 'inverse',
    props: { heading: 'Try it with your own team', lead: 'The trial includes every feature.', primaryLabel: 'Start free trial', primaryLink: '/pricing/', secondaryLabel: 'Contact us', secondaryLink: '/contact/' }
  }
];
