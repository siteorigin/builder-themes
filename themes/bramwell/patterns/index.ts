/**
 * Bramwell's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults; buttons
 * carry their natural page, so a site without it gets none.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { defaultItems, enquiryRail, teamWithPortraits } from '../defaults';

const muted = { variant: { tone: 'muted' } };
/** The page's closing ask: the green band, set apart from the navy footer under it. */
const closingBand = { variant: { tone: 'brand' as const } };

const ctaLinks = { note: '', primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: 'See our services', secondaryLink: pageLink('services') };

export const BRAMWELL_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'expertise-opening', name: 'Expertise opening', description: 'A split hero with the proposition and a ruled expertise panel, then a strip of the sectors served.', category: 'hero', tags: ['hero', 'expertise', 'panel', 'opening'] }, (b) => [
    b.place('hero.split', { primaryLabel: 'Discuss your needs', primaryLink: pageLink('contact'), secondaryLabel: 'See our services', secondaryLink: pageLink('services') }),
    b.place('logos.strip', { heading: 'Sectors we work with' }, muted)
  ]),

  // Content.
  pattern({ id: 'service-index', name: 'Service index', description: 'The services as numbered, ruled rows beside their heading, then a banner for the next step.', category: 'content', tags: ['services', 'index', 'rows', 'practice areas'] }, (b) => [
    b.place('features.grid', { items: defaultItems('features.grid', 'items', (_item, i) => (i === 0 ? { linkLabel: 'How an engagement runs', link: pageLink('services') } : {})) }),
    b.place('cta.banner', ctaLinks, closingBand)
  ]),
  pattern({ id: 'approach-steps', name: 'Approach in four steps', description: 'How the work runs as four numbered steps beside their heading, with a button to start.', category: 'content', tags: ['approach', 'process', 'steps', 'how we work'] }, (b) => [
    b.place('content.steps', { actionLabel: 'Start with a conversation', actionLink: pageLink('contact') }, { variant: { layout: 'split' } })
  ]),
  pattern({ id: 'case-study-summary', name: 'Case study summary', description: 'One project in a few lines beside a picture, with a link to the rest.', category: 'content', tags: ['case study', 'project', 'summary', 'work'] }, (b) => [
    b.place('content.media', { eyebrow: 'A selected project', image: sampleImage('strategy-desk'), actionLabel: 'Read the case study', actionLink: pageLink('case-studies'), linkLabel: '' }, { variant: { tone: 'muted', layout: 'media-end', ratio: 'three-two' } })
  ]),
  pattern({ id: 'faq-and-enquiry', name: 'Questions and an enquiry banner', description: 'The questions clients ask, then a banner for the ones that are left.', category: 'content', tags: ['faq', 'questions', 'cta'] }, (b) => [
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, closingBand)
  ]),

  // Proof, without invented proof.
  pattern({ id: 'sectors-strip', name: 'Sectors strip', description: 'The sectors the firm works in, as plain names on a soft band: no logos, no claims.', category: 'social-proof', tags: ['sectors', 'industries', 'strip', 'who we serve'] }, (b) => [b.place('logos.strip', { heading: 'Sectors we work with' }, muted)]),
  pattern({ id: 'people-directory', name: 'People directory', description: 'The people, each with a role, a specialism and a short biography, then a banner to start a conversation.', category: 'social-proof', tags: ['team', 'people', 'directory', 'profiles'] }, (b) => [
    b.place('team.grid', { people: teamWithPortraits() }),
    b.place('cta.banner', ctaLinks, closingBand)
  ]),

  // Conversion.
  pattern({ id: 'enquiry-invitation', name: 'Enquiry invitation', description: 'A closing banner on the green band that invites a considered first conversation.', category: 'conversion', tags: ['cta', 'enquiry', 'banner', 'closing'] }, (b) => [b.place('cta.banner', ctaLinks, closingBand)]),
  pattern({ id: 'contact-and-form', name: 'Contact details and enquiry form', description: 'An enquiry form with what happens next and the ways to write or call beside it.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, (b) => [
    // Not connected to any form service until the author connects it; the ways to write or call work meanwhile.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '', ...enquiryRail() })
  ]),

  // Layouts with blocks in them.
  pattern({ id: 'facts-panel', name: 'Facts panel', description: 'Two columns: a ruled panel of key facts on one side, a note with a button on the other.', category: 'layout', tags: ['facts', 'panel', 'callout', 'columns', 'at a glance'] }, (b) => {
    const facts = b.place('block.facts', { heading: 'At a glance' });
    const callout = b.place('block.callout', { actionLabel: 'Discuss your needs', actionLink: pageLink('contact') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  })
];
