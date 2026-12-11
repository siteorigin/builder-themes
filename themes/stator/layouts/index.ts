/**
 * Stator's page layouts: whole pages of its sections, offered when a page is added. A placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home` is Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** Plan buttons start as an email to an example address: in a layout they go to Contact. */
const plans = (componentId: 'pricing.plans' | 'pricing.toggle') => ({ plans: defaultItems(componentId, 'plans', () => ({ actionLink: pageLink('contact') })) });

/** What the install hero's own example command (`example-cli`, as its defaults and the code block's) prints. */
const INSTALL_OUTPUT = ['$ example-cli list --assigned-to me', 'id  task                          due', '12  Review the launch checklist   Fri', '14  Update the pricing page       Mon', '15  Answer the support queue     Tue', '', '3 tasks assigned to you'].join('\n');

const ctaLinks = { primaryLabel: 'Talk to us', primaryLink: pageLink('contact'), secondaryLabel: 'See pricing', secondaryLink: pageLink('pricing') };

export const STATOR_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'Services', description: 'An introduction, a grid of what the product does and a passage of text on a soft background.', category: 'services', tags: ['services', 'features', 'what we do', 'capabilities'] }, (b) => [
    intro(b),
    b.place('features.grid'),
    b.place('content.text', {}, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture of the product, and the facts about the company.', category: 'about', tags: ['about', 'story', 'company', 'who we are'] }, (b) => [
    intro(b),
    b.place('content.media', { eyebrow: 'Our story', image: sampleImage('taskline-weekly'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('block.facts', {}, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to get in touch and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'support', 'sales'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Pricing', description: 'An introduction, the plans side by side and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'plans', 'prices', 'subscription'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', ...plans('pricing.plans') }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about pricing' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' })]),

  // Home pages, one for each kind of product.
  pageLayout({ id: 'home-product', name: 'Home: software product', description: 'A hero over the product, features in alternating rows, a tour in tabs, how a week runs, plans with a monthly and yearly switch and a call to action.', category: 'home', tags: ['home', 'saas', 'software', 'app', 'product'] }, (b) => [
    b.place('hero.screenshot', { primaryLabel: 'See pricing', primaryLink: pageLink('pricing'), secondaryLabel: 'See features', secondaryLink: pageLink('features'), image: sampleImage('taskline-hero'), frameTitle: '' }),
    b.place('features.alternating'),
    b.place('tabs.showcase', {}, muted),
    b.place('pricing.toggle', plans('pricing.toggle')),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'home-install', name: 'Home: developer tool', description: 'An install command hero beside what the tool prints, what the tool does, a worked example, how to start and a call to action.', category: 'home', tags: ['home', 'developer', 'cli', 'open source', 'tool'] }, (b) => [
    b.place('hero.install', { note: 'Example commands: replace them with your tool’s own, and say what it needs.', frameTitle: 'Sample output · ~/website', output: INSTALL_OUTPUT }),
    b.place('features.grid', {}, muted),
    b.place('demo.example'),
    b.place('content.steps', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'home-app', name: 'Home: mobile app', description: 'A hero with two phone screens and the stores it is on, a walkthrough of what it does, the facts a buyer checks, questions and a call to action.', category: 'home', tags: ['home', 'mobile', 'app', 'ios', 'android'] }, (b) => [
    b.place('hero.device', { image: sampleImage('trailnote-map'), imageSecondary: sampleImage('trailnote-note') }),
    b.place('features.alternating', {}, muted),
    b.place('block.facts', { heading: 'What you need' }, { variant: { layout: 'grid' } }),
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'features', name: 'Features', description: 'An introduction, the features in alternating rows with a picture each, a grid of the smaller ones and a call to action.', category: 'services', tags: ['features', 'capabilities', 'product tour', 'what it does'] }, (b) => [
    intro(b),
    b.place('features.alternating', { eyebrow: '' }),
    b.place('features.grid', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'how-it-works', name: 'How it works', description: 'An introduction, the steps with a screen for each, the questions people ask and a call to action.', category: 'services', tags: ['how it works', 'process', 'steps', 'getting started'] }, (b) => [
    intro(b),
    b.place('content.steps-media'),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'changelog', name: 'Changelog', description: 'An introduction, the latest release in full, and every release after it in a dated list.', category: 'blog', tags: ['changelog', 'releases', 'release notes', 'updates', 'versions'] }, (b) => [
    intro(b, { eyebrow: 'Changelog' }),
    b.place('blog.featured', { heading: 'Latest release' }),
    b.place('blog.posts', { heading: 'All releases', count: 12 }, { variant: { layout: 'text' } })
  ]),
  pageLayout({ id: 'documentation', name: 'Documentation overview', description: 'An introduction, a command to start with, and the guides and references to choose from as a list of pages.', category: 'other', tags: ['documentation', 'docs', 'guides', 'api reference', 'developer'] }, (b) => [
    intro(b, { eyebrow: 'Documentation' }),
    b.place('code.block'),
    b.place('content.pages', {}, muted)
  ]),
  pageLayout({ id: 'landing', name: 'Waitlist page', description: 'A focused page for one offer: the product, how it works, a short list of questions and a waitlist signup. No shared menu.', category: 'landing', tags: ['landing', 'waitlist', 'launch', 'signup', 'early access'], showHeader: false }, (b) => [
    b.place('hero.screenshot', { primaryLabel: 'Join the waitlist', primaryLink: { type: 'anchor', target: 'join' }, secondaryLabel: '' }),
    b.place('content.steps', {}, muted),
    b.place('faq.list'),
    b.place('block.signup', { endpoint: '', accessKey: '' }, { anchor: 'join', variant: { tone: 'inverse' } })
  ]),
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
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
  pageLayout({ id: 'blog', name: 'Blog', description: "An introduction, then the latest posts in a grid: the site's news or journal page.", category: 'blog', tags: ['blog', 'news', 'journal', 'posts', 'articles'] }, (b) => [
    intro(b),
    b.place('blog.posts', { heading: '', count: 6 })
  ])
];
