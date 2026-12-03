/**
 * Foundation's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/** The sections' buttons, each with its label and natural page, as in the page layouts: a site without the page gets none. */
const ctaLinks = { primaryLink: pageLink('contact'), secondaryLabel: 'See our packages', secondaryLink: pageLink('pricing') };
const heroLinks = { primaryLabel: 'Book a consultation', primaryLink: pageLink('contact'), secondaryLabel: 'See recent projects', secondaryLink: pageLink('work') };
const mediaLinks = { actionLabel: 'Book a first visit', actionLink: pageLink('contact'), linkLabel: 'More about us', link: pageLink('about') };

export const FOUNDATION_PATTERNS: Pattern[] = [
  // Openings.
  pattern({ id: 'hero-with-logos', name: 'Hero with logos', description: 'A split hero with a picture, then the names of the people you work with.', category: 'hero', tags: ['hero', 'logos', 'opening'] }, (b) => [
    b.place('hero.split', { ...heroLinks, image: sampleImage('hero') }),
    b.place('logos.strip')
  ]),
  pattern({ id: 'hero-with-numbers', name: 'Hero with numbers', description: 'A centred hero, then a row of the numbers that back it up on a dark band.', category: 'hero', tags: ['hero', 'stats', 'numbers'] }, (b) => [
    b.place('hero.centered', heroLinks),
    b.place('stats.row', {}, dark)
  ]),

  // Content.
  pattern({ id: 'services-with-call', name: 'Services and a call to action', description: 'A grid of services, then a banner asking the visitor to get in touch.', category: 'content', tags: ['services', 'features', 'cta'] }, (b) => [
    b.place('features.grid'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'story-and-numbers', name: 'Story and numbers', description: 'Your story beside a picture, then the numbers behind it.', category: 'content', tags: ['story', 'about', 'stats'] }, (b) => [
    b.place('content.media', { image: sampleImage('studio'), ...mediaLinks }, { variant: { layout: 'media-end' } }),
    b.place('stats.row', {}, muted)
  ]),
  pattern({ id: 'process-and-call', name: 'Process and a call to action', description: 'The steps of the work, then a banner to start.', category: 'content', tags: ['process', 'steps', 'how it works', 'cta'] }, (b) => [
    b.place('content.steps', { actionLabel: 'Book a home visit', actionLink: pageLink('contact') }),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pattern({ id: 'latest-posts', name: 'Latest posts', description: "The latest posts from the site's blog in a grid, then a call to action.", category: 'content', tags: ['blog', 'news', 'posts'] }, (b) => [
    b.place('blog.posts'),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pattern({ id: 'questions-and-call', name: 'Questions and a call to action', description: 'The questions people ask, then a banner for the ones that are left.', category: 'content', tags: ['faq', 'questions', 'cta'] }, (b) => [
    b.place('faq.list'),
    b.place('cta.banner', ctaLinks, dark)
  ]),

  // Proof.
  pattern({ id: 'testimonial-band', name: 'Testimonial band', description: 'What clients say, on a dark band.', category: 'social-proof', tags: ['testimonials', 'reviews', 'quotes'] }, (b) => [b.place('testimonials.grid', {}, dark)]),
  pattern({ id: 'team-and-story', name: 'Team and story', description: 'A passage about how you work, then the people who do it.', category: 'social-proof', tags: ['team', 'people', 'about'] }, (b) => [
    b.place('content.text'),
    b.place('team.grid', {}, muted)
  ]),
  pattern({ id: 'numbers-and-logos', name: 'Numbers and logos', description: 'The numbers that matter on a dark band, then the names you work with.', category: 'social-proof', tags: ['stats', 'logos', 'proof'] }, (b) => [
    b.place('stats.row', {}, dark),
    b.place('logos.strip')
  ]),

  // Conversion.
  pattern({ id: 'pricing-and-questions', name: 'Pricing and questions', description: 'The plans side by side, then the questions people ask about them.', category: 'conversion', tags: ['pricing', 'plans', 'faq'] }, (b) => [
    // The plans' buttons start as an email to an example address: they go to Contact.
    b.place('pricing.plans', { plans: defaultItems('pricing.plans', 'plans', () => ({ actionLink: pageLink('contact') })) }),
    b.place('faq.list', { heading: 'Questions about pricing' }, muted)
  ]),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The ways to get in touch, then a contact form on a soft background.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, (b) => [
    b.place('contact.details'),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { endpoint: '', accessKey: '' }, muted)
  ]),
  pattern({ id: 'dark-call', name: 'Closing call to action', description: 'A call to action on a dark band, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, (b) => [b.place('cta.banner', ctaLinks, dark)]),

  // Media.
  pattern({ id: 'gallery-and-quote', name: 'Gallery and a quote', description: 'A gallery of recent work, then what clients say about it.', category: 'media', tags: ['gallery', 'portfolio', 'testimonials'] }, (b) => [
    b.place('media.gallery', {
      images: [
        { image: sampleImage('kitchen'), caption: 'Kitchen', action: 'image' },
        { image: sampleImage('bedroom'), caption: 'Bedroom', action: 'image' },
        { image: sampleImage('reading'), caption: 'Reading room', action: 'image' }
      ]
    }),
    b.place('testimonials.grid')
  ]),

  // Layouts with blocks in them.
  pattern({ id: 'facts-and-callout', name: 'Facts beside a callout', description: 'Two columns: the key facts on one side, a callout with a button on the other.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns'] }, (b) => {
    const facts = b.place('block.facts');
    const callout = b.place('block.callout', { actionLabel: 'Book a call', actionLink: pageLink('contact') });
    return [b.place('layout.split', {}, { slots: { primary: [facts], secondary: [callout] } })];
  }),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up form in a section of its own, at reading width.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, (b) => {
    // Not connected to any form service until the author connects it.
    const signup = b.place('block.signup', { endpoint: '', accessKey: '' });
    return [b.place('layout.section', {}, { variant: { tone: 'muted', width: 'reading' }, slots: { content: [signup] } })];
  })
];
