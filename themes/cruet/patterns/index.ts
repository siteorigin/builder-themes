/**
 * Cruet's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { bareVisit, counterHero, truckStop } from '../layouts';

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** The sections' buttons, each with its label and natural page, as in the page layouts: a site without the page gets none. */
const ctaLinks = { primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations'), secondaryLabel: 'See the menu', secondaryLink: pageLink('menu') };
const heroLinks = { primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations'), secondaryLabel: 'See the menu', secondaryLink: pageLink('menu') };

export const CRUET_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'masthead-and-visit', name: 'Masthead and visit strip', description: 'A hero with a picture, then the address, hours and next step in one band.', category: 'hero', tags: ['hero', 'hours', 'visit', 'opening'] }, (b) => [
    b.place('hero.split', { ...heroLinks, image: sampleImage('dining-room', 'Wooden tables set with linen napkins beside a tall window') }),
    b.place('visit.strip', { ...bareVisit, labelLevel: 'h3', primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations') })
  ]),
  pattern({ id: 'counter-opening', name: 'Counter opening', description: 'A centred hero for a café or bakery, then the visit strip.', category: 'hero', tags: ['hero', 'cafe', 'bakery', 'opening'] }, (b) => [
    b.place('hero.centered', { ...counterHero, primaryLabel: 'See the menu', primaryLink: pageLink('menu'), secondaryLabel: 'Visit us', secondaryLink: pageLink('visit') }),
    b.place('visit.strip', { ...bareVisit, labelLevel: 'h3' })
  ]),
  pattern({ id: 'next-stop', name: 'Next stop', description: 'The truck’s next stop as a headline with where, when and who to ask.', category: 'hero', tags: ['food truck', 'next stop', 'schedule', 'find us'] }, (b) => [
    b.place('visit.strip', truckStop, { variant: { layout: 'stop' } })
  ]),

  // Content.
  pattern({ id: 'signature-dishes', name: 'Signature dishes and a call to book', description: 'A few plates you are known for, then a banner to book.', category: 'content', tags: ['dishes', 'signature', 'features', 'cta'] }, (b) => [
    b.place('features.grid'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'the-menu', name: 'The menu', description: 'The menu in categories, with links to each, then a call to book.', category: 'content', tags: ['menu', 'prices', 'food'] }, (b) => [
    b.place('pricing.menu'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'story-and-kitchen', name: 'Story beside a picture', description: 'Your story beside a picture, then the questions people ask.', category: 'content', tags: ['story', 'about', 'kitchen'] }, (b) => [
    b.place('content.media', { image: sampleImage('dough-hands', 'Hands shaping dough on a floured bench'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('faq.list', {}, muted)
  ]),
  pattern({ id: 'process-and-quote', name: 'Process and a request for a quote', description: 'The steps from first message to the last plate, then a banner to ask for a quote.', category: 'content', tags: ['process', 'steps', 'catering', 'cta'] }, (b) => [
    b.place('content.steps'),
    b.place('cta.banner', { eyebrow: 'Catering enquiries', heading: 'Tell us what you have in mind', lead: 'Start with a date, a place and a rough head count. We’ll work out the rest with you.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
  ]),
  pattern({ id: 'latest-notes', name: 'Latest notes', description: "The latest notes from the site's blog, then a call to action.", category: 'content', tags: ['blog', 'news', 'notes', 'seasonal'] }, (b) => [
    b.place('blog.posts'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'questions-and-call', name: 'Questions and a call to action', description: 'The questions guests ask, then a banner for the ones that are left.', category: 'content', tags: ['faq', 'questions', 'cta'] }, (b) => [
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, dark)
  ]),

  // Proof.
  pattern({ id: 'guest-notes', name: 'Guest notes', description: 'Notes from guests, used with their permission, on a soft background.', category: 'social-proof', tags: ['testimonials', 'reviews', 'quotes', 'guests'] }, (b) => [b.place('testimonials.grid', {}, muted)]),
  pattern({ id: 'team-and-story', name: 'Team and story', description: 'A passage about how you cook, then the people who do it.', category: 'social-proof', tags: ['team', 'people', 'about', 'chefs'] }, (b) => [
    b.place('content.text'),
    b.place('team.grid', {}, muted)
  ]),

  // Conversion.
  pattern({ id: 'packages-and-questions', name: 'Packages and questions', description: 'Set menus or packages side by side, then the questions people ask about them.', category: 'conversion', tags: ['pricing', 'packages', 'set menu', 'faq'] }, (b) => [
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLabel: 'Request a quote', actionLink: pageLink('quote') })) }),
    b.place('faq.list', { heading: 'Questions about pricing' }, muted)
  ]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to reach you, then a contact form on a soft background.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, (b) => [
    b.place('contact.details'),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { endpoint: '', accessKey: '' }, muted)
  ]),
  pattern({ id: 'closing-call', name: 'Closing call to action', description: 'A call to action on a dark band, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, (b) => [b.place('cta.banner', ctaLinks, dark)]),

  // Media.
  pattern({ id: 'gallery-and-visit', name: 'Gallery and visit strip', description: 'A gallery of the food and the room, then where and when to find you.', category: 'media', tags: ['gallery', 'photos', 'visit'] }, (b) => [
    b.place('media.gallery'),
    b.place('visit.strip', { eyebrow: '', heading: '' }, muted)
  ]),

  // Layouts with blocks in them.
  pattern({ id: 'hours-and-note', name: 'Hours beside a note', description: 'Two columns: opening hours as a list on one side, a chef’s note with a button on the other.', category: 'layout', tags: ['split', 'hours', 'facts', 'callout', 'columns'] }, (b) => {
    const facts = b.place('block.facts', { heading: 'Opening hours' });
    const callout = b.place('block.callout', { actionLabel: 'Reserve a table', actionLink: pageLink('reservations') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  }),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up form in a section of its own, at reading width.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', { endpoint: '', accessKey: '' });
    return [b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [signup] } })];
  })
];
