/**
 * Foundation's patterns: one or a few of its sections arranged and filled for a purpose, offered in Insert beside its
 * components, grouped by component category. Each gives only what differs from the components' own defaults.
 */
import type { Pattern } from '@catalogue/content';
import { pageLink, pattern, sampleImage } from '@catalogue/content-dsl';
import { bookends, concertina, dovetail, fullStop, intercom, letterSlot, nested, sunrise } from './drawn';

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
  pattern({ id: 'hero-with-numbers', name: 'Hero with numbers', description: 'An opening over a morning sun, with what it costs set in the ground beneath it.', category: 'hero', tags: ['hero', 'stats', 'numbers'] }, sunrise),

  // Content.
  pattern({ id: 'services-with-call', name: 'Services and a call to action', description: 'What you do in three columns, joined to the invitation below them like a drawer.', category: 'content', tags: ['services', 'features', 'cta'] }, dovetail),
  pattern({ id: 'story-and-numbers', name: 'Story and numbers', description: 'Your story beside a picture, then the numbers behind it.', category: 'content', tags: ['story', 'about', 'stats'] }, (b) => [
    b.place('content.media', { image: sampleImage('studio'), ...mediaLinks }, { variant: { layout: 'media-end' } }),
    b.place('stats.row', {}, muted)
  ]),
  pattern({ id: 'process-and-call', name: 'Process and a call to action', description: 'The stages of the work on the folds of one long sheet, and a button to start.', category: 'content', tags: ['process', 'steps', 'how it works', 'cta'] }, concertina),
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
  pattern({ id: 'pricing-and-questions', name: 'Pricing and questions', description: 'Each package drawn inside the larger one that contains it, then the questions people ask about them.', category: 'conversion', tags: ['pricing', 'plans', 'faq'] }, nested),
  pattern({ id: 'contact-and-form', name: 'Contact details and form', description: 'The phone number as large as it goes beside a speaker by the door, then a form for a message.', category: 'conversion', tags: ['contact', 'form', 'enquiry'] }, intercom),
  pattern({ id: 'dark-call', name: 'Closing call to action', description: 'A closing line on a dark band whose full stop is the button, to end a page.', category: 'conversion', tags: ['cta', 'banner', 'closing'] }, fullStop),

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
  pattern({ id: 'facts-and-callout', name: 'Facts beside a callout', description: 'The key facts and what to do next, held between two bookends.', category: 'layout', tags: ['split', 'facts', 'callout', 'columns'] }, bookends),
  pattern({ id: 'signup-section', name: 'Newsletter sign-up', description: 'A sign-up with its one field drawn as the letter slot in a front door.', category: 'layout', tags: ['newsletter', 'signup', 'email', 'subscribe'] }, letterSlot)
];
