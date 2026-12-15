/**
 * Stator's patterns: one or a few of its sections arranged for a purpose, offered in Insert beside its components.
 * Each gives only what differs from the components' own defaults, and every button's destination is a page a site
 * may not have, so a site without it gets no button.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { INSTALL_OUTPUT, rows } from '../layouts';

const NO_LINK = { type: 'none', target: '' };
const muted = { variant: { tone: 'muted' } };
/** A plan as a comparison under plan cards names it: no amount of its own, its action to the Contact page. */
const namesOnly = (name: string, actionLabel: string) => ({ name, price: '', period: '', actionLabel, actionLink: pageLink('contact') });

export const STATOR_PATTERNS: Pattern[] = [
  pattern({ id: 'screenshot-with-proof-points', name: 'Product screen and what it shows', description: 'A hero with a framed product screen, then a row of plain product facts.', category: 'hero', tags: ['hero', 'screenshot', 'product', 'stats'] }, (b) => [
    b.place('hero.screenshot', { image: sampleImage('taskline-hero'), imagePhone: sampleImage('taskline-hero-phone'), frameTitle: '', primaryLink: pageLink('pricing'), secondaryLink: pageLink('features') }),
    b.place('stats.row', {}, muted)
  ]),
  pattern({ id: 'install-and-requirements', name: 'Install command and requirements', description: 'A hero with a copyable install command, then the requirements it needs.', category: 'hero', tags: ['hero', 'install', 'command', 'requirements', 'developer'] }, (b) => [
    b.place('hero.install', { note: 'Example commands, for macOS, Linux and Windows.', frameTitle: 'Sample output from ~/website', output: INSTALL_OUTPUT, primaryLink: pageLink('docs'), secondaryLink: pageLink('features') }),
    b.place('layout.section', {}, { variant: { tone: 'default', spacing: 'compact' }, slots: { content: [b.place('block.facts', { heading: 'What it needs', items: [
      { label: 'Systems', value: 'macOS, Linux and Windows', link: NO_LINK },
      { label: 'Installs with', value: 'npm, Homebrew or curl', link: NO_LINK },
      { label: 'Disk space', value: 'About 20 MB', link: NO_LINK },
      { label: 'Account', value: 'Only to share a list', link: NO_LINK }
    ] }, { variant: { layout: 'grid' } })] } })
  ]),
  pattern({ id: 'app-hero-with-stores', name: 'App hero with store buttons', description: 'A phone-screen hero with a store button for each platform the app supports.', category: 'hero', tags: ['hero', 'app', 'mobile', 'download', 'stores'] }, (b) => [
    b.place('hero.device', { eyebrow: 'A notes app for walks', heading: 'Pin a note where you found it', lead: 'Write a note, add a photo and drop it on the map. It keeps your walks, with their notes, on your phone.', storesNote: 'Needs iOS 16 or Android 10.', image: sampleImage('trailnote-map'), imageSecondary: sampleImage('trailnote-note') })
  ]),
  pattern({ id: 'feature-walkthrough', name: 'Feature walkthrough', description: 'Features as alternating rows, each beside the screen it describes, then a call to action.', category: 'content', tags: ['features', 'walkthrough', 'screenshots'] }, (b) => [
    b.place('features.alternating', rows()),
    b.place('cta.banner', { primaryLabel: 'See pricing', primaryLink: pageLink('pricing') }, { variant: { tone: 'stage', frame: 'band' } })
  ]),
  pattern({ id: 'labelled-example', name: 'Labelled static example', description: 'A hand-written input and output, labelled as an example, with its source stated.', category: 'content', tags: ['example', 'demo', 'input', 'output', 'ai'] }, (b) => [
    b.place('demo.example', {})
  ]),
  pattern({ id: 'steps-and-limits', name: 'Steps and limits', description: 'A short workflow in steps, then a facts sheet of what the product will not do.', category: 'content', tags: ['workflow', 'steps', 'limits', 'facts'] }, (b) => [
    b.place('content.steps', {}),
    b.place('layout.section', {}, { variant: { tone: 'default', spacing: 'compact' }, slots: { content: [b.place('block.facts', {})] } })
  ]),
  pattern({ id: 'plans-and-comparison', name: 'Plans, then the comparison', description: 'Pricing with a billing switch, then a feature-by-feature comparison of the same plans and a closing question list.', category: 'conversion', tags: ['pricing', 'plans', 'compare', 'faq'] }, (b) => [
    b.place('pricing.toggle', {}),
    // The plans above carry the prices, so the comparison names its plans and leaves the amounts to them.
    b.place('pricing.compare', { planOne: namesOnly('Starter', 'Start free'), planTwo: namesOnly('Team', 'Try Team'), planThree: namesOnly('Business', 'Talk to us'), note: '' }, muted),
    b.place('faq.list', { lead: '' })
  ]),
  pattern({ id: 'latest-releases', name: 'Latest releases', description: 'The newest entries of a releases collection as a dated list.', category: 'content', tags: ['changelog', 'releases', 'updates', 'list'] }, (b) => [
    b.place('blog.posts', { heading: 'Latest updates' }, { variant: { layout: 'text' } })
  ])
];
